/**
 * Kokoro-82M text-to-speech engine in pure TypeScript.
 *
 * Port of the reference inference contract used by `kokoro-onnx` (Apache-2.0)
 * and `kokoro-js` (Apache-2.0): espeak-ng (via the WASM `phonemizer` package)
 * produces IPA phonemes, which are mapped through the Kokoro vocabulary into
 * token ids, then run through the quantized ONNX graph with `onnxruntime-node`.
 *
 * Model weights are NOT committed to Git. `scripts/setup-assets.mjs` (see
 * README) fetches the q8 ONNX export and voice packs into `.cache/kokoro/`.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { phonemize as espeakPhonemize } from 'phonemizer';
import * as ort from 'onnxruntime-node';
import { KOKORO_VOCAB, KOKORO_SAMPLE_RATE, KOKORO_MAX_PHONEMES } from './kokoro-vocab.js';

export { KOKORO_SAMPLE_RATE, KOKORO_MAX_PHONEMES };

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CACHE_DIR = path.resolve(HERE, '../../.cache/kokoro');
export const MODEL_PATH = path.join(CACHE_DIR, 'model_quantized.onnx');
export const VOICES_DIR = path.join(CACHE_DIR, 'voices');

export type KokoroVoice =
  | 'af_heart' | 'af_bella' | 'af_nova' | 'af_sky' | 'af_sarah'
  | 'am_adam' | 'am_michael' | 'am_fenrir' | 'am_puck' | 'am_onyx'
  | 'bf_emma' | 'bf_isabella' | 'bm_george' | 'bm_lewis' | 'bm_fable'
  | 'bm_daniel';

// ---------------------------------------------------------------------------
// Text normalisation (numbers, money, years) — mirrors kokoro-js/phonemize.js
// ---------------------------------------------------------------------------

function splitNumber(match: string): string {
  if (match.includes('.')) return match;
  if (match.includes(':')) {
    const [hours, minutes] = match.split(':').map(Number);
    if (minutes === 0) return `${hours} o'clock`;
    if (minutes < 10) return `${hours} oh ${minutes}`;
    return `${hours} ${minutes}`;
  }
  const year = Number.parseInt(match.slice(0, 4), 10);
  if (year < 1100 || year % 1000 < 10) return match;
  const left = match.slice(0, 2);
  const right = Number.parseInt(match.slice(2, 4), 10);
  const suffix = match.endsWith('s') ? 's' : '';
  if (year % 1000 >= 100 && year % 1000 <= 999) {
    if (right === 0) return `${left} hundred${suffix}`;
    if (right < 10) return `${left} oh ${right}${suffix}`;
  }
  return `${left} ${right}${suffix}`;
}

function flipMoney(match: string): string {
  const bill = match[0] === '$' ? 'dollar' : 'pound';
  if (Number.isNaN(Number(match.slice(1)))) return `${match.slice(1)} ${bill}s`;
  if (!match.includes('.')) {
    return `${match.slice(1)} ${bill}${match.slice(1) === '1' ? '' : 's'}`;
  }
  const [whole, cents = ''] = match.slice(1).split('.');
  const amount = Number.parseInt(cents.padEnd(2, '0'), 10);
  const coins = match[0] === '$' ? (amount === 1 ? 'cent' : 'cents') : amount === 1 ? 'penny' : 'pence';
  return `${whole} ${bill}${whole === '1' ? '' : 's'} and ${amount} ${coins}`;
}

function pointNumber(match: string): string {
  const [whole, fraction = ''] = match.split('.');
  return `${whole} point ${fraction.split('').join(' ')}`;
}

export function normalizeText(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/«/g, '“')
    .replace(/»/g, '”')
    .replace(/[“”]/g, '"')
    .replace(/\(/g, '«')
    .replace(/\)/g, '»')
    .replace(/、/g, ', ')
    .replace(/。/g, '. ')
    .replace(/！/g, '! ')
    .replace(/，/g, ', ')
    .replace(/：/g, ': ')
    .replace(/；/g, '; ')
    .replace(/？/g, '? ')
    .replace(/[^\S \n]/g, ' ')
    .replace(/ {2,}/g, ' ')
    .replace(/(?<=\n) +(?=\n)/g, '')
    .replace(/\bD[Rr]\.(?= [A-Z])/g, 'Doctor')
    .replace(/\b(?:Mr\.|MR\.(?= [A-Z]))/g, 'Mister')
    .replace(/\b(?:Ms\.|MS\.(?= [A-Z]))/g, 'Miss')
    .replace(/\b(?:Mrs\.|MRS\.(?= [A-Z]))/g, 'Mrs')
    .replace(/\betc\.(?! [A-Z])/gi, 'etc')
    .replace(/\b(y)eah?\b/gi, "$1e'a")
    .replace(/\d*\.\d+|\b\d{4}s?\b|(?<!:)\b(?:[1-9]|1[0-2]):[0-5]\d\b(?!:)/g, splitNumber)
    .replace(/(?<=\d),(?=\d)/g, '')
    .replace(/[$£]\d+(?:\.\d+)?(?: hundred| thousand| (?:[bm]|tr)illion)*\b|[$£]\d+\.\d\d?\b/gi, flipMoney)
    .replace(/\d*\.\d+/g, pointNumber)
    .replace(/(?<=\d)-(?=\d)/g, ' to ')
    .replace(/(?<=\d)S/g, ' S')
    .replace(/(?<=[BCDFGHJ-NP-TV-Z])'?s\b/g, "'S")
    .replace(/(?<=X')S\b/g, 's')
    .replace(/(?:[A-Za-z]\.){2,} [a-z]/g, (match) => match.replace(/\./g, '-'))
    .replace(/(?<=[A-Z])\.(?=[A-Z])/gi, '-')
    .trim();
}

// ---------------------------------------------------------------------------
// Phonemisation (espeak-ng via WASM) + Kokoro post-processing
// ---------------------------------------------------------------------------

const PUNCTUATION = ';:,.!?¡¿—…"«»“”(){}[]';
const PUNCT_RE = new RegExp(`(\\s*[${PUNCTUATION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]+\\s*)+`, 'g');

function splitPunctuated(text: string): { match: boolean; text: string }[] {
  const result: { match: boolean; text: string }[] = [];
  let previous = 0;
  for (const m of text.matchAll(PUNCT_RE)) {
    const full = m[0];
    const index = m.index ?? 0;
    if (previous < index) result.push({ match: false, text: text.slice(previous, index) });
    if (full.length > 0) result.push({ match: true, text: full });
    previous = index + full.length;
  }
  if (previous < text.length) result.push({ match: false, text: text.slice(previous) });
  return result;
}

export async function phonemize(text: string, language: 'a' | 'b' = 'a'): Promise<string> {
  const normalized = normalizeText(text);
  const sections = splitPunctuated(normalized);
  const locale = language === 'a' ? 'en-us' : 'en';
  const pieces = await Promise.all(
    sections.map(async (section) => {
      if (section.match) return section.text;
      const out = await espeakPhonemize(section.text, locale as 'en-us' | 'en');
      return out.join(' ');
    }),
  );
  let phonemes = pieces.join('');
  phonemes = phonemes
    .replace(/kəkˈoːɹoʊ/g, 'kˈoʊkəɹoʊ')
    .replace(/kəkˈɔːɹəʊ/g, 'kˈəʊkəɹəʊ')
    .replace(/ʲ/g, 'j')
    .replace(/r/g, 'ɹ')
    .replace(/x/g, 'k')
    .replace(/ɬ/g, 'l')
    .replace(/(?<=[a-zɹː])(?=hˈʌndɹɪd)/g, ' ')
    .replace(/ z(?=[;:,.!?¡¿—…"«»“” ]|$)/g, 'z');
  if (language === 'a') phonemes = phonemes.replace(/(?<=nˈaɪn)ti(?!ː)/g, 'di');
  return phonemes.trim();
}

export function phonemesToTokens(phonemes: string): number[] {
  const ids: number[] = [];
  for (const ch of phonemes) {
    const id = KOKORO_VOCAB[ch];
    if (id !== undefined) ids.push(id);
  }
  return ids;
}

/** Split long phoneme strings at punctuation or word boundaries. */
export function splitPhonemes(phonemes: string, limit = KOKORO_MAX_PHONEMES): string[] {
  if (phonemes.length <= limit) return [phonemes];
  const out: string[] = [];
  let rest = phonemes;
  while (rest.length > limit) {
    const window = rest.slice(0, limit + 1);
    let cut = -1;
    for (let i = window.length - 1; i > limit * 0.5; i--) {
      if (';:,.!?¡¿—…"«»“”'.includes(window[i])) { cut = i + 1; break; }
    }
    if (cut < 0) {
      for (let i = window.length - 1; i > limit * 0.5; i--) {
        if (window[i] === ' ') { cut = i + 1; break; }
      }
    }
    if (cut < 0) cut = limit;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest.length > 0) out.push(rest);
  return out;
}

// ---------------------------------------------------------------------------
// ONNX session + voice banks
// ---------------------------------------------------------------------------

const voiceCache = new Map<string, Float32Array>();

export function loadVoice(voice: KokoroVoice): Float32Array {
  const cached = voiceCache.get(voice);
  if (cached) return cached;
  const file = path.join(VOICES_DIR, `${voice}.bin`);
  if (!existsSync(file)) {
    throw new Error(
      `Kokoro voice "${voice}" not found at ${file}. Run "npm run setup:assets" in masterclass/ first.`,
    );
  }
  const buf = readFileSync(file);
  const copy = new Uint8Array(buf.byteLength);
  copy.set(buf);
  const floats = new Float32Array(copy.buffer, 0, copy.byteLength / 4);
  voiceCache.set(voice, floats);
  return floats;
}

export interface KokoroOptions {
  /** 0.6–1.5; 0.95 is the tutorial default. */
  speed?: number;
  /** Defaults to af_heart (warm female) for the main narrator. */
  voice?: KokoroVoice;
  threads?: number;
}

export class KokoroEngine {
  private session: ort.InferenceSession;
  private speed: number;
  private defaultVoice: KokoroVoice;

  private constructor(session: ort.InferenceSession, options: KokoroOptions) {
    this.session = session;
    this.speed = options.speed ?? 0.95;
    this.defaultVoice = options.voice ?? 'af_heart';
  }

  static async create(options: KokoroOptions = {}): Promise<KokoroEngine> {
    if (!existsSync(MODEL_PATH)) {
      throw new Error(
        `Kokoro model not found at ${MODEL_PATH}. Run "npm run setup:assets" in masterclass/ first.`,
      );
    }
    const threads = options.threads ?? 2;
    const session = await ort.InferenceSession.create(MODEL_PATH, {
      executionProviders: ['cpu'],
      intraOpNumThreads: threads,
      interOpNumThreads: 1,
      graphOptimizationLevel: 'all',
    });
    return new KokoroEngine(session, options);
  }

  /** Synthesize raw PCM (24 kHz mono Float32) for the provided text. */
  async synthesize(text: string, voice: KokoroVoice = this.defaultVoice, speed = this.speed): Promise<Float32Array> {
    const language: 'a' | 'b' = voice.startsWith('a') ? 'a' : 'b';
    const phonemes = await phonemize(text, language);
    const chunks = splitPhonemes(phonemes, KOKORO_MAX_PHONEMES);
    const voiceBank = loadVoice(voice);
    const pieces: Float32Array[] = [];
    for (const chunk of chunks) {
      const tokens = phonemesToTokens(chunk);
      if (tokens.length === 0) continue;
      const styleOffset = 256 * Math.min(Math.max(tokens.length - 1, 0), 509);
      const style = voiceBank.subarray(styleOffset, styleOffset + 256);
      const inputIds = new ort.Tensor('int64', BigInt64Array.from([0n, ...tokens.map((t) => BigInt(t)), 0n]), [1, tokens.length + 2]);
      const styleTensor = new ort.Tensor('float32', Float32Array.from(style), [1, 256]);
      const speedTensor = new ort.Tensor('float32', Float32Array.from([speed]), [1]);
      const outputs = await this.session.run({
        input_ids: inputIds,
        style: styleTensor,
        speed: speedTensor,
      });
      const waveform = outputs.waveform ?? Object.values(outputs)[0];
      const data = waveform.data as Float32Array;
      pieces.push(Float32Array.from(data));
    }
    const total = pieces.reduce((sum, p) => sum + p.length, 0);
    const merged = new Float32Array(total);
    let offset = 0;
    for (const p of pieces) {
      merged.set(p, offset);
      offset += p.length;
    }
    return merged;
  }

  async dispose(): Promise<void> {
    await this.session.release?.();
  }
}
