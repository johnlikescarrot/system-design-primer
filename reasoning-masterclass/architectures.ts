import { escape } from './scene.js';
type Node = [string, number, number];
type Edge = [number, number, string];
const diagrams: Record<string,{ nodes: Node[]; edges: Edge[] }> = {
  'Pastebin: begin with the contract': { nodes: [['Client',80,220],['API pool',350,220],['Metadata DB',670,170],['Object store',670,350],['Public CDN',350,420],['Analytics queue',960,270]], edges:[[0,1,'create / resolve'],[1,2,'code + policy'],[1,3,'content body'],[0,4,'cached read'],[4,3,'origin fetch'],[1,5,'async events']] },
  'Feed: write path and data ownership': { nodes:[['Publish API',70,210],['Post DB',350,150],['Outbox / log',350,330],['Fan-out workers',650,330],['Inbox cache',960,330],['Read + hydrate',960,150]], edges:[[0,1,'durable post'],[1,2,'same transaction'],[2,3,'post event'],[3,4,'follower IDs'],[4,5,'candidates'],[5,1,'batch lookup']] },
  'Crawler: frontier, fetching and politeness': { nodes:[['URL frontier',70,190],['Host scheduler',350,190],['Fetcher pool',650,190],['Raw content',960,190],['Parse + dedup',650,420],['Search index',960,420]], edges:[[0,1,'priority + lease'],[1,2,'polite quota'],[2,3,'page bytes'],[3,4,'parse job'],[4,0,'discovered URLs'],[4,5,'terms + snippets']] },
  'Financial aggregation: a trust boundary': { nodes:[['Consent API',70,190],['Token vault',350,130],['Import queue',350,350],['Connector',650,350],['Normalized DB',960,350],['Budget + alerts',960,130]], edges:[[0,1,'scoped token'],[0,2,'import request'],[2,3,'leased job'],[3,1,'authorized access'],[3,4,'idempotent upsert'],[4,5,'derived totals']] },
  'Graph data: local algorithm, distributed cost': { nodes:[['Search API',70,230],['Graph service',350,230],['Shard router',650,150],['Person shard A',960,120],['Person shard B',960,340],['Request state',350,430]], edges:[[0,1,'source + target'],[1,2,'batch IDs'],[2,3,'adjacency'],[2,4,'adjacency'],[1,5,'visited + parents']] },
  'Search cache: the key defines equivalence': { nodes:[['Query API',70,230],['Normalize + auth',350,230],['Cache shards',650,130],['Search index',650,380],['Document store',960,380],['Result + cursor',960,130]], edges:[[0,1,'query + scope'],[1,2,'versioned key'],[1,3,'miss only'],[3,4,'hydrate hits'],[2,5,'cached result'],[4,5,'fill cache']] },
  'Sales ranking is a windowed aggregate': { nodes:[['Order events',70,230],['Retained log',350,230],['Window totals',650,130],['Batch rebuild',650,390],['Versioned top K',960,230],['Ranking API',960,440]], edges:[[0,1,'dedup identity'],[1,2,'incremental'],[1,3,'replay'],[2,4,'provisional view'],[3,4,'reconcile + publish'],[4,5,'bounded reads']] },
  'Scale in measured stages': { nodes:[['DNS + CDN',70,220],['Load balancer',350,220],['App pool',650,220],['Database',960,130],['Cache',960,310],['Queue + workers',650,440]], edges:[[0,1,'dynamic requests'],[1,2,'healthy instances'],[2,3,'durable state'],[2,4,'hot reads'],[2,5,'slow work'],[5,3,'durable results']] },
};
export function architecture(title: string, index: number, total: number): string | undefined {
  const d = diagrams[title]; if (!d) return;
  const text = (s:string,x:number,y:number,size=18,fill='#edf3fa')=>`<text x="${x}" y="${y}" font-family="DejaVu Sans" font-size="${size}" fill="${fill}">${escape(s)}</text>`;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#81b4fc"/></marker></defs><rect width="1280" height="720" fill="#0b101b"/>`;
  svg += text('ARCHITECTURE LAB / '+String(index+1).padStart(2,'0')+' OF '+total,48,55,16,'#ffbd73');
  svg += text(title,48,112,32);
  d.edges.forEach(([a,b,label],i)=>{
    const [_,ax,ay]=d.nodes[a], [__,bx,by]=d.nodes[b];
    const sameRow = Math.abs(ay-by)<80;
    const x1 = sameRow ? ax+185 : ax+92, y1 = sameRow ? ay+29 : ay+(by>ay?58:0);
    const x2 = sameRow ? bx : bx+92, y2 = sameRow ? by+29 : by+(by>ay?0:58);
    svg += `<path d="M${x1},${y1} L${x2},${y2}" stroke="#81b4fc" stroke-width="2" fill="none" marker-end="url(#arrow)"/>`;
    const tx = (x1+x2)/2, ty=(y1+y2)/2-(sameRow?45:9);
    svg += `<rect x="${tx-label.length*3.6-5}" y="${ty-16}" width="${label.length*7.2+10}" height="22" rx="3" fill="#0b101b"/>`;
    svg += `<text x="${tx}" y="${ty}" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="#b9cce8">${escape(label)}</text>`;
  });
  d.nodes.forEach(([name,x,y])=>{
    svg += `<rect x="${x}" y="${y}" width="185" height="58" rx="11" fill="#172b45" stroke="#81b4fc"/>`;
    svg += `<text x="${x+92}" y="${y+35}" text-anchor="middle" font-family="DejaVu Sans" font-size="17" font-weight="bold" fill="#edf3fa">${escape(name)}</text>`;
  });
  svg += text('TRACE IT: acceptance → durable state → derived work → read path → failure recovery',48,600,22,'#ffbd73');
  svg += text('Conceptual logical flows; replication, authorization and error paths are discussed in narration.',48,640,16,'#97a8c1');
  svg += text('SYSTEM DESIGN / ORIGINAL TEACHING DIAGRAM',48,688,12,'#97a8c1');
  return svg+'</svg>';
}
