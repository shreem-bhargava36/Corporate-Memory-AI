import { useEffect, useState } from 'react';

type Node = {id:string; kind:string; label:string; source_id?:string; description?:string; attributes?:Record<string,string>};
type Edge = {source:string; target:string; relation:string};
type GraphData = {nodes:Node[]; edges:Edge[]};

export default function KnowledgeGraph({load,onPreview}:{load:()=>Promise<Response>;onPreview:(id:string)=>void}) {
  const [graph,setGraph]=useState<GraphData|null>(null);
  const [selected,setSelected]=useState('');
  const [search,setSearch]=useState('');
  const [kind,setKind]=useState('all');
  const [error,setError]=useState('');
  useEffect(()=>{load().then(r=>{if(!r.ok)throw new Error('Graph could not be loaded');return r.json()}).then(setGraph).catch(e=>setError(e.message))},[]);
  const nodes=graph?.nodes||[], edges=graph?.edges||[];
  const matches=nodes.filter(n=>(kind==='all'||n.kind===kind)&&n.label.toLowerCase().includes(search.toLowerCase()));
  const active=nodes.find(n=>n.id===selected)||matches[0];
  const related=active?edges.filter(e=>e.source===active.id||e.target===active.id):[];
  const neighbors=related.map(e=>nodes.find(n=>n.id===(e.source===active?.id?e.target:e.source)))
    .filter((n):n is Node=>Boolean(n)).filter((n,i,a)=>a.findIndex(x=>x.id===n.id)===i).slice(0,16);
  const placed=active?[{...active,x:440,y:225},...neighbors.map((n,i)=>({...n,
    x:440+Math.cos(i*2*Math.PI/Math.max(1,neighbors.length))*305,
    y:225+Math.sin(i*2*Math.PI/Math.max(1,neighbors.length))*170}))]:[];
  return <>
    <div className="page-heading"><div><div className="eyebrow">EXPLORE CONNECTED KNOWLEDGE</div><h1>Knowledge Graph</h1><p>Explore connections extracted from stored records and their metadata.</p></div></div>
    <div className="card section-card">
      <div className="graph-controls">
        <input className="filter-input" placeholder="Search entities" value={search} onChange={e=>{setSearch(e.target.value);setSelected('')}}/>
        <select value={kind} onChange={e=>{setKind(e.target.value);setSelected('')}} aria-label="Entity type">
          <option value="all">All entity types</option>
          {['project','document','department','tag','decision'].map(k=><option key={k} value={k}>{k}</option>)}
        </select>
      </div>
      {error?<p role="alert">{error}</p>:!graph?<p>Loading graph…</p>:matches.length===0?<p>No matching entities. Add documents or change your search.</p>:
      <div className="graph-results">{matches.slice(0,40).map(n=><button key={n.id} className={active?.id===n.id?'selected':''} onClick={()=>setSelected(n.id)}>{n.kind} · {n.label}</button>)}</div>}
    </div>
    {active&&<>
      <div className="card graph-wrap"><svg viewBox="0 0 880 460" aria-label="Connections for selected entity">
        {placed.slice(1).map(n=><line key={n.id} x1={440} y1={225} x2={n.x} y2={n.y} className="graph-edge"/>)}
        {placed.map((n,i)=><g key={n.id} className="graph-node" role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')setSelected(n.id)}} onClick={()=>setSelected(n.id)}>
          <circle cx={n.x} cy={n.y} r={i?14:23} fill={i?'#45a99a':'#6c98f3'}/>
          <text x={n.x} y={n.y+32}>{n.label.length>28?n.label.slice(0,27)+'…':n.label}</text>
        </g>)}
      </svg></div>
      <div className="card section-card"><h2>{active.label}</h2><p>{active.kind} · {active.description||'No description recorded.'}</p>
        {active.kind==='decision'&&<div className="decision-fields"><h3>Decision details</h3>
          {['Date','Owner','Reason','Alternatives','Consequences'].map(field=><p key={field}><b>{field}</b> · {active.attributes?.[field]||'Not recorded in this passage'}</p>)}
        </div>}
        {active.source_id&&<button className="source-chip" onClick={()=>onPreview(active.source_id!)}>Open source document</button>}
        {related.map((e,i)=>{const n=nodes.find(x=>x.id===(e.source===active.id?e.target:e.source));return n&&
          <div className="project" key={i}><small>{e.relation}</small><button className="source-chip" onClick={()=>setSelected(n.id)}>{n.label}</button></div>})}
      </div>
    </>}
  </>;
}
