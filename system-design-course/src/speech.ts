export const normalizeSpeech = (s: string) => s.replace(/\bp99\b/gi,'ninety ninth percentile').replace(/\bp95\b/gi,'ninety fifth percentile').replace(/\bRPS\b/g,'requests per second').replace(/\bSQL\b/g,'sequel').replace(/\bNoSQL\b/g,'no sequel').replace(/\bAPI\b/g,'A P I').replace(/\bAPIs\b/g,'A P I s').replace(/\bCDN\b/g,'C D N').replace(/\bDNS\b/g,'D N S').replace(/\bTCP\b/g,'T C P').replace(/\bUDP\b/g,'U D P').replace(/\bHTTP\b/g,'H T T P').replace(/\bTLS\b/g,'T L S').replace(/\bSLO\b/g,'S L O').replace(/\bTTL\b/g,'T T L').replace(/\bLRU\b/g,'L R U').replace(/\bCRDTs?\b/g,'C R D T').replace(/\bGC\b/g,'garbage collection');
export function splitSentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+(?:[”"']|$)?|[^.!?]+$/g)?.map(x=>x.trim()).filter(Boolean) ?? [text];
}
