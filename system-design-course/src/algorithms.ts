/** Original, runnable reference code. MIT. Not a distributed production library. */
import { createHash } from 'node:crypto';
interface Link<K,V> { key: K; value: V; prev?: Link<K,V>; next?: Link<K,V> }
export class LruCache<K,V> {
  private nodes = new Map<K,Link<K,V>>();
  private head?: Link<K,V>;
  private tail?: Link<K,V>;
  constructor(readonly capacity: number) { if(!Number.isSafeInteger(capacity)||capacity<0)throw new RangeError('capacity must be a nonnegative safe integer'); }
  get size() { return this.nodes.size; }
  has(key: K) { return this.nodes.has(key); }
  private detach(n: Link<K,V>) {
    if(n.prev)n.prev.next=n.next;else this.head=n.next;
    if(n.next)n.next.prev=n.prev;else this.tail=n.prev;
    n.prev=undefined;n.next=undefined;
  }
  private prepend(n: Link<K,V>) {
    n.next=this.head;n.prev=undefined;
    if(this.head)this.head.prev=n;else this.tail=n;
    this.head=n;
  }
  get(key: K): V|undefined { const n=this.nodes.get(key);if(!n)return undefined;this.detach(n);this.prepend(n);return n.value; }
  set(key: K,value: V): void {
    if(this.capacity===0)return;
    const found=this.nodes.get(key);
    if(found){found.value=value;this.detach(found);this.prepend(found);return;}
    const n:Link<K,V>={key,value};this.nodes.set(key,n);this.prepend(n);
    if(this.nodes.size>this.capacity){const old=this.tail!;this.detach(old);this.nodes.delete(old.key);}
  }
  keys(): K[] { const out:K[]=[];for(let n=this.head;n;n=n.next)out.push(n.key);return out; }
  assertInvariants(): void {
    const seen=new Set<Link<K,V>>();let prev:Link<K,V>|undefined;
    for(let n=this.head;n;n=n.next){if(seen.has(n)||n.prev!==prev||this.nodes.get(n.key)!==n)throw new Error('broken LRU links');seen.add(n);prev=n;}
    if(prev!==this.tail||seen.size!==this.nodes.size||seen.size>this.capacity)throw new Error('broken LRU ownership');
  }
}
export class TokenBucket {
  private tokens:number; private lastMs:number;
  constructor(readonly capacity:number,readonly rate:number,nowMs:number) {
    if(![capacity,rate,nowMs].every(Number.isFinite)||capacity<0||rate<0)throw new RangeError('invalid bucket');
    this.tokens=capacity;this.lastMs=nowMs;
  }
  consume(nowMs:number,cost=1):boolean {
    if(!Number.isFinite(nowMs)||nowMs<this.lastMs||!Number.isFinite(cost)||cost<0)throw new RangeError('invalid time or cost');
    this.tokens=Math.min(this.capacity,this.tokens+(nowMs-this.lastMs)/1000*this.rate);this.lastMs=nowMs;
    if(this.tokens<cost)return false;this.tokens-=cost;return true;
  }
}
export const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function base62(n:bigint):string {
  if(n<0n)throw new RangeError('negative identifier');if(n===0n)return '0';
  let out='';for(;n>0n;n/=62n)out=alphabet[Number(n%62n)]+out;return out;
}
export function fromBase62(s:string):bigint {
  if(!s||[...s].some(c=>!alphabet.includes(c)))throw new RangeError('invalid base62');
  let n=0n;for(const c of s)n=n*62n+BigInt(alphabet.indexOf(c));return n;
}
export function shortestPath(graph:ReadonlyMap<string,readonly string[]>,source:string,target:string):string[]|null {
  if(!graph.has(source)||!graph.has(target))return null;
  const prev=new Map<string,string|null>([[source,null]]),queue=[source];
  for(let at=0;at<queue.length;at++){
    const u=queue[at];if(u===target){const path:string[]=[];for(let p:string|null=target;p!==null;p=prev.get(p)!)path.push(p);return path.reverse();}
    for(const v of graph.get(u)??[])if(graph.has(v)&&!prev.has(v)){prev.set(v,u);queue.push(v);}
  }return null;
}
export function rendezvousOwner(key:string,nodes:readonly string[]):string {
  if(!nodes.length)throw new RangeError('no owners');
  let owner='',best=-1n;
  for(const n of nodes){const score=BigInt('0x'+createHash('sha256').update(JSON.stringify([key,n])).digest('hex'));if(score>best){best=score;owner=n;}}
  return owner;
}
export function requestsPerSecond(events:number,days:number):number {
  if(!Number.isFinite(events)||events<0||!Number.isFinite(days)||days<=0)throw new RangeError('invalid workload');
  return events/(days*86400);
}
export function requiredNodes(peak:number,safePerNode:number,failures:number):number {
  if(!Number.isFinite(peak)||peak<0||!Number.isFinite(safePerNode)||safePerNode<=0||!Number.isSafeInteger(failures)||failures<0)throw new RangeError('invalid capacity');
  return Math.ceil(peak/safePerNode)+failures;
}
