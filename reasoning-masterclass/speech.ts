import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
// eSpeak's Emscripten Node loader expects CommonJS globals.
// @ts-ignore espeak-ng ships no declarations
import ESpeakNG from 'espeak-ng';
const require = createRequire(import.meta.url);
const [textFile, wavFile] = process.argv.slice(2);
if (!textFile || !wavFile) throw new Error('Usage: tsx speech.ts text.txt narration.wav');
if (!existsSync(wavFile)) {
  const wasm = readFileSync(require.resolve('espeak-ng').replace(/\.js$/, '.wasm'));
  const engine = await ESpeakNG({ wasmBinary: wasm, arguments: ['-w', 'speech.wav', '-v', 'en-us', '-s', '150', '-p', '42', '-a', '150', readFileSync(textFile,'utf8')], print:()=>{}, printErr:()=>{} });
  writeFileSync(wavFile, engine.FS.readFile('speech.wav'));
}
