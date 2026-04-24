import { useState } from "react";

const NODES = [
  {id:"M1",label:"F. prausnitzii",type:"Microbe",x:300,y:90},
  {id:"M2",label:"B. longum",type:"Microbe",x:100,y:170},
  {id:"M3",label:"E. coli",type:"Microbe",x:500,y:170},
  {id:"M4",label:"A. muciniphila",type:"Microbe",x:100,y:320},
  {id:"M5",label:"H. pylori",type:"Microbe",x:680,y:320},
  {id:"M6",label:"C. difficile",type:"Microbe",x:680,y:470},

  {id:"D1",label:"Crohn's Disease",type:"Disease",x:300,y:250},
  {id:"D2",label:"Ulcerative Colitis",type:"Disease",x:500,y:320},
  {id:"D3",label:"Type 2 Diabetes",type:"Disease",x:100,y:470},
  {id:"D4",label:"Obesity",type:"Disease",x:280,y:420},
  {id:"D5",label:"Gastric Ulcer",type:"Disease",x:680,y:170},
  {id:"D6",label:"C. diff Infection",type:"Disease",x:520,y:530},

  {id:"R1",label:"Mesalamine",type:"Drug",x:490,y:90},
  {id:"R2",label:"Metformin",type:"Drug",x:280,y:560},
  {id:"R3",label:"Vancomycin",type:"Drug",x:520,y:470},
  {id:"R4",label:"Omeprazole",type:"Drug",x:830,y:240},

  {id:"T1",label:"Butyrate",type:"Metabolite",x:140,y:90},
  {id:"T2",label:"Propionate",type:"Metabolite",x:460,y:250},
  {id:"T3",label:"Indole",type:"Metabolite",x:650,y:90},

  {id:"G1",label:"NOD2",type:"Gene",x:430,y:400},
  {id:"G2",label:"FFAR2",type:"Gene",x:60,y:560},
  {id:"G3",label:"IL10",type:"Gene",x:140,y:420},

  {id:"P1",label:"SCFA Pathway",type:"Pathway",x:60,y:250},
  {id:"P2",label:"NF-kB Signaling",type:"Pathway",x:400,y:560},

  {id:"B1",label:"Gut",type:"BodySite",x:830,y:90},
  {id:"B2",label:"Stomach",type:"BodySite",x:830,y:400},

  {id:"F1",label:"Dietary Fiber",type:"Food",x:60,y:420},
];

const EDGES = [
  {s:"M1",t:"D1",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M1",t:"D2",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M2",t:"D1",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M3",t:"D2",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M4",t:"D4",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M4",t:"D3",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M5",t:"D5",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"M6",t:"D6",label:"associated_with",type:"ASSOCIATED_WITH"},

  {s:"M1",t:"T1",label:"produces",type:"PRODUCES"},
  {s:"M1",t:"T2",label:"produces",type:"PRODUCES"},
  {s:"M3",t:"T3",label:"produces",type:"PRODUCES"},

  {s:"R1",t:"D1",label:"treats",type:"TREATS"},
  {s:"R1",t:"D2",label:"treats",type:"TREATS"},
  {s:"R2",t:"D3",label:"treats",type:"TREATS"},
  {s:"R3",t:"D6",label:"treats",type:"TREATS"},
  {s:"R4",t:"D5",label:"treats",type:"TREATS"},

  {s:"R3",t:"M6",label:"targets",type:"TARGETS"},

  {s:"T1",t:"G2",label:"modulates",type:"MODULATES"},
  {s:"T1",t:"G3",label:"modulates",type:"MODULATES"},

  {s:"G1",t:"D1",label:"associated_with",type:"ASSOCIATED_WITH"},
  {s:"G2",t:"P1",label:"participates_in",type:"PARTICIPATES_IN"},
  {s:"G1",t:"P2",label:"participates_in",type:"PARTICIPATES_IN"},
  {s:"T1",t:"P1",label:"participates_in",type:"PARTICIPATES_IN"},

  {s:"M1",t:"B1",label:"colonizes",type:"COLONIZES"},
  {s:"M3",t:"B1",label:"colonizes",type:"COLONIZES"},
  {s:"M5",t:"B2",label:"colonizes",type:"COLONIZES"},

  {s:"F1",t:"M4",label:"influences",type:"INFLUENCES"},
  {s:"F1",t:"M2",label:"influences",type:"INFLUENCES"},
  {s:"R2",t:"M4",label:"influences",type:"INFLUENCES"},
];

const COLORS = {
  Microbe:    {fill:"#dcfce7",stroke:"#16a34a",text:"#15803d"},
  Disease:    {fill:"#fee2e2",stroke:"#dc2626",text:"#b91c1c"},
  Drug:       {fill:"#dbeafe",stroke:"#2563eb",text:"#1d4ed8"},
  Metabolite: {fill:"#fef3c7",stroke:"#d97706",text:"#b45309"},
  Gene:       {fill:"#ede9fe",stroke:"#7c3aed",text:"#6d28d9"},
  Pathway:    {fill:"#fce7f3",stroke:"#db2777",text:"#be185d"},
  BodySite:   {fill:"#ccfbf1",stroke:"#0d9488",text:"#0f766e"},
  Food:       {fill:"#ffedd5",stroke:"#ea580c",text:"#c2410c"},
};

const EDGE_STYLE = {
  ASSOCIATED_WITH:  {color:"#dc2626",dash:""},
  PRODUCES:         {color:"#16a34a",dash:""},
  TREATS:           {color:"#2563eb",dash:""},
  TARGETS:          {color:"#ea580c",dash:"4,3"},
  MODULATES:        {color:"#7c3aed",dash:""},
  PARTICIPATES_IN:  {color:"#db2777",dash:"6,3"},
  COLONIZES:        {color:"#0d9488",dash:""},
  INFLUENCES:       {color:"#d97706",dash:"4,3"},
};

function getNode(id) { return NODES.find(n=>n.id===id); }

export default function KnowledgeGraph() {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);

  const highlightEdges = hovered || selected;
  const connEdges = highlightEdges
    ? EDGES.filter(e => e.s === highlightEdges || e.t === highlightEdges)
    : [];
  const connNodeIds = new Set();
  if (highlightEdges) {
    connNodeIds.add(highlightEdges);
    connEdges.forEach(e => { connNodeIds.add(e.s); connNodeIds.add(e.t); });
  }

  const selNode = selected ? getNode(selected) : null;
  const selEdges = selected ? EDGES.filter(e => e.s === selected || e.t === selected) : [];

  return (
    <div style={{fontFamily:"'Segoe UI',sans-serif",background:"#fff",minHeight:"100vh"}}>
      {/* Header */}
      <div style={{padding:"16px 20px",borderBottom:"2px solid #e5e7eb"}}>
        <h1 style={{margin:0,fontSize:20,color:"#111827"}}>🦠 MicroBioMedKG — Knowledge Graph</h1>
        <p style={{margin:"4px 0 0",color:"#6b7280",fontSize:13}}>Human Microbiome-Medicine Knowledge Graph (Alternative to PrimeKG)</p>
        <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
          {Object.entries(COLORS).map(([type,c])=>(
            <span key={type} style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,padding:"3px 10px",borderRadius:12,background:c.fill,color:c.text,border:`1px solid ${c.stroke}`,fontWeight:600}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:c.stroke}}/>
              {type}
            </span>
          ))}
        </div>
      </div>

      <div style={{display:"flex",flexWrap:"wrap"}}>
        {/* Graph */}
        <div style={{flex:"1 1 600px",overflow:"auto"}}>
          <svg viewBox="0 0 900 620" style={{width:"100%",height:"auto",display:"block",background:"#fafafa"}}>
            <defs>
              <marker id="ah" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10Z" fill="#9ca3af"/>
              </marker>
              {Object.entries(EDGE_STYLE).map(([type,s])=>(
                <marker key={type} id={`ah-${type}`} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0L10 5L0 10Z" fill={s.color}/>
                </marker>
              ))}
            </defs>

            {/* Edges */}
            {EDGES.map((e,i)=>{
              const sn = getNode(e.s), tn = getNode(e.t);
              if(!sn||!tn) return null;
              const isConn = highlightEdges && (e.s===highlightEdges||e.t===highlightEdges);
              const dim = highlightEdges && !isConn;
              const es = EDGE_STYLE[e.type]||{color:"#9ca3af",dash:""};

              const dx=tn.x-sn.x, dy=tn.y-sn.y;
              const dist=Math.sqrt(dx*dx+dy*dy)||1;
              const nx=dx/dist, ny=dy/dist;
              const x1=sn.x+nx*42, y1=sn.y+ny*20;
              const x2=tn.x-nx*42, y2=tn.y-ny*20;
              const mx=(x1+x2)/2, my=(y1+y2)/2;

              return (
                <g key={i} opacity={dim?0.08:1} style={{transition:"opacity 0.2s"}}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={isConn?es.color:"#d1d5db"} strokeWidth={isConn?2:1}
                    strokeDasharray={es.dash}
                    markerEnd={isConn?`url(#ah-${e.type})`:"url(#ah)"}
                  />
                  {isConn && (
                    <text x={mx} y={my-6} textAnchor="middle" fontSize={9}
                      fill={es.color} fontWeight="600" fontFamily="monospace"
                    >{e.label}</text>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {NODES.map(n=>{
              const c = COLORS[n.type];
              const isConn = !highlightEdges || connNodeIds.has(n.id);
              const isSel = selected===n.id;
              const isHov = hovered===n.id;
              return (
                <g key={n.id} opacity={isConn?1:0.12}
                  style={{cursor:"pointer",transition:"opacity 0.2s"}}
                  onMouseEnter={()=>setHovered(n.id)}
                  onMouseLeave={()=>setHovered(null)}
                  onClick={()=>setSelected(selected===n.id?null:n.id)}
                >
                  {isSel && <ellipse cx={n.x} cy={n.y} rx={48} ry={26} fill="none" stroke={c.stroke} strokeWidth={2} strokeDasharray="4 2"/>}
                  <ellipse cx={n.x} cy={n.y} rx={isHov?44:40} ry={isHov?22:20}
                    fill={c.fill} stroke={c.stroke}
                    strokeWidth={isSel||isHov?2:1.2}
                  />
                  <text x={n.x} y={n.y+1} textAnchor="middle" dominantBaseline="central"
                    fontSize={10} fontWeight="600" fill={c.text} fontFamily="sans-serif"
                  >{n.label}</text>
                  <text x={n.x} y={n.y+30} textAnchor="middle"
                    fontSize={8} fill="#9ca3af" fontFamily="monospace"
                  >{n.type}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Side Panel */}
        <div style={{flex:"0 0 240px",borderLeft:"1px solid #e5e7eb",padding:16,background:"#f9fafb",minHeight:300}}>
          {selNode ? (
            <div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
                <span style={{width:10,height:10,borderRadius:"50%",background:COLORS[selNode.type].stroke}}/>
                <span style={{fontSize:11,fontWeight:700,color:COLORS[selNode.type].text,textTransform:"uppercase"}}>{selNode.type}</span>
              </div>
              <div style={{fontSize:16,fontWeight:700,color:"#111827",marginBottom:4}}>{selNode.label}</div>
              <div style={{fontSize:11,color:"#9ca3af",marginBottom:16}}>ID: {selNode.id}</div>

              <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:8}}>
                Connections ({selEdges.length})
              </div>
              {selEdges.map((e,i)=>{
                const otherId = e.s===selected?e.t:e.s;
                const other = getNode(otherId);
                const isOut = e.s===selected;
                const es = EDGE_STYLE[e.type];
                return (
                  <div key={i} style={{padding:"5px 0",borderBottom:"1px solid #f3f4f6",fontSize:11}}>
                    <div style={{color:es?.color||"#666",fontFamily:"monospace",fontWeight:600,fontSize:10}}>{e.label}</div>
                    <div style={{marginTop:2}}>
                      <span style={{color:"#9ca3af"}}>{isOut?"→":"←"} </span>
                      <span style={{color:COLORS[other?.type]?.text||"#333",fontWeight:600,cursor:"pointer"}}
                        onClick={()=>setSelected(otherId)}
                      >{other?.label}</span>
                      <span style={{color:"#d1d5db"}}> ({other?.type})</span>
                    </div>
                  </div>
                );
              })}
              <button onClick={()=>setSelected(null)}
                style={{marginTop:12,padding:"6px 12px",fontSize:11,border:"1px solid #d1d5db",borderRadius:6,background:"#fff",cursor:"pointer",color:"#6b7280"}}>
                Clear Selection
              </button>
            </div>
          ) : (
            <div style={{color:"#9ca3af",fontSize:12,textAlign:"center",paddingTop:60}}>
              Click any node<br/>to see connections
            </div>
          )}

          {/* Edge Legend */}
          <div style={{marginTop:24,paddingTop:16,borderTop:"1px solid #e5e7eb"}}>
            <div style={{fontSize:11,fontWeight:700,color:"#374151",marginBottom:8}}>Edge Types</div>
            {Object.entries(EDGE_STYLE).map(([type,s])=>(
              <div key={type} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                <svg width={24} height={8}><line x1={0} y1={4} x2={24} y2={4} stroke={s.color} strokeWidth={2} strokeDasharray={s.dash}/></svg>
                <span style={{fontSize:10,color:"#6b7280",fontFamily:"monospace"}}>{type.toLowerCase()}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div style={{marginTop:16,paddingTop:12,borderTop:"1px solid #e5e7eb"}}>
            <div style={{fontSize:11,fontWeight:700,color:"#374151",marginBottom:6}}>Graph Stats</div>
            <div style={{fontSize:11,color:"#6b7280"}}>Nodes: {NODES.length}</div>
            <div style={{fontSize:11,color:"#6b7280"}}>Edges: {EDGES.length}</div>
            <div style={{fontSize:11,color:"#6b7280"}}>Node Types: {Object.keys(COLORS).length}</div>
            <div style={{fontSize:11,color:"#6b7280"}}>Edge Types: {Object.keys(EDGE_STYLE).length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
