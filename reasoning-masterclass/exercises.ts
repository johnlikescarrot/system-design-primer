/** Educational in-process components. These are not distributed implementations. */
export class LruCache<K,V> {
  private readonly entries = new Map<K,V>();
  constructor(readonly capacity: number) {
    if (!Number.isInteger(capacity)||capacity<0) throw new RangeError('capacity must be a nonnegative integer');
  }
  get size() { return this.entries.size; }
  get(key: K): V | undefined {
    if(!this.entries.has(key)) return undefined;
    const value=this.entries.get(key)!;
    this.entries.delete(key); this.entries.set(key,value); return value;
  }
  set(key: K,value: V): void {
    if(this.capacity===0) return;
    this.entries.delete(key); this.entries.set(key,value);
    if(this.entries.size>this.capacity) this.entries.delete(this.entries.keys().next().value!);
  }
}
export class TokenBucket {
  private tokens:number; private last:number;
  constructor(readonly capacity:number,readonly ratePerSecond:number,nowSeconds:number) {
    if(!Number.isFinite(capacity)||!Number.isFinite(ratePerSecond)||!Number.isFinite(nowSeconds)||capacity<=0||ratePerSecond<=0) throw new RangeError('finite positive capacity/rate required');
    this.tokens=capacity; this.last=nowSeconds;
  }
  allow(nowSeconds:number,cost=1):boolean {
    if(!Number.isFinite(nowSeconds)||!Number.isFinite(cost)||cost<=0) throw new RangeError('finite time and positive cost required');
    // Clamp a backward clock; production systems should use a monotonic clock.
    const now=Math.max(nowSeconds,this.last);
    this.tokens=Math.min(this.capacity,this.tokens+(now-this.last)*this.ratePerSecond);
    this.last=now;
    if(this.tokens<cost) return false;
    this.tokens-=cost;return true;
  }
}
export function uniqueUrls(urls:Iterable<string>):string[] { return [...new Set(urls)]; }
const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function base62(n:bigint):string {
  if(n<0n) throw new RangeError('negative IDs unsupported');
  if(n===0n) return '0';
  let out=''; for(;n>0n;n/=62n) out=alphabet[Number(n%62n)]+out;return out;
}
export interface Sale { id:string; product:string; category:string; eventTime:number; quantity:bigint }
/** Exact half-open event-time window [start,end), with event ID deduplication.
 * Returns/corrections are signed quantities with their own unique IDs.
 * Real streams need persistent dedup, lateness, retention and rebuild policies. */
export function rankSales(sales:Iterable<Sale>,start:number,end:number) {
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start) throw new RangeError('invalid window');
  const seen=new Set<string>(), sums=new Map<string,{category:string;product:string;quantity:bigint}>();
  for(const s of sales) {
    if(seen.has(s.id)) continue;
    seen.add(s.id);
    if(s.eventTime<start||s.eventTime>=end) continue;
    const key=JSON.stringify([s.category,s.product]);
    const old=sums.get(key)?.quantity??0n;
    sums.set(key,{category:s.category,product:s.product,quantity:old+s.quantity});
  }
  const cmp=(a:string,b:string)=>a<b?-1:a>b?1:0;
  return [...sums.values()].sort((a,b)=>cmp(a.category,b.category)||(a.quantity>b.quantity?-1:a.quantity<b.quantity?1:cmp(a.product,b.product)));
}
