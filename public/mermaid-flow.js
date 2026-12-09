// Offline Mermaid flowchart subset; returns native Scalidraw objects.
export function convertFlow(source, uid=()=>crypto.randomUUID()) {
 const rows=source.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('%%'));
 const header=rows.shift()?.match(/^(?:flowchart|graph)\s+(TD|TB|BT|LR|RL)\s*;?$/i);
 if(!header)throw Error('Use flowchart TD, TB, BT, LR ou RL.');
 const dir=header[1].toUpperCase(), nodes=new Map(), edges=[];
 const node=/^([\w-]+)(?:\[([^\]]*)\]|\(([^)]*)\)|\{([^}]*)\})?/u;
 function read(s){const m=s.match(node);if(!m)throw Error('Nó inválido: '+s);const label=m[2]??m[3]??m[4];if(!nodes.has(m[1])||label!==undefined)nodes.set(m[1],{id:m[1],label:(label??m[1]).replace(/^"|"$/g,'').replace(/<br\s*\/?\s*>/gi,' '),type:m[4]!==undefined?'diamond':m[3]!==undefined?'ellipse':'rect'});return [m[1],s.slice(m[0].length).trim()];}
 for(const row of rows){for(let s of row.split(/;(?=(?:[^"\n]*"[^"\n]*")*[^"\n]*$)/).map(x=>x.trim()).filter(Boolean)){let a;[a,s]=read(s);while(s){const m=s.match(/^(-->|---|-\.->|==>)\s*(?:\|([^|]*)\|\s*)?/);if(!m)throw Error('Sintaxe não suportada: '+s);let b;[b,s]=read(s.slice(m[0].length));edges.push({a,b,label:m[2]||'',arrow:m[1]!=='---'});a=b;}}}
 if(!nodes.size||nodes.size>150||edges.length>400)throw Error('Use entre 1 e 150 nós e até 400 conexões.');
 const rank=new Map([...nodes.keys()].map(k=>[k,0])); const indeg=new Map([...nodes.keys()].map(k=>[k,0]));for(const e of edges)indeg.set(e.b,indeg.get(e.b)+1);const q=[...nodes.keys()].filter(k=>!indeg.get(k));const seen=new Set();while(q.length){const a=q.shift();seen.add(a);for(const e of edges.filter(e=>e.a===a)){rank.set(e.b,Math.max(rank.get(e.b),rank.get(a)+1));indeg.set(e.b,indeg.get(e.b)-1);if(!indeg.get(e.b))q.push(e.b)}}
 const groups=new Map();for(const n of nodes.values()){const r=rank.get(n.id);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(n)}
 const horizontal=['LR','RL'].includes(dir), reverse=['BT','RL'].includes(dir), maxRank=Math.max(...rank.values()), maxCount=Math.max(...[...groups.values()].map(g=>g.length));const w=Math.max(160,...[...nodes.values()].map(n=>n.label.length*11+40)),h=76;
 for(const [r,g] of groups)g.forEach((n,i)=>{const major=reverse?maxRank-r:r,minor=i+(maxCount-g.length)/2;n.x=40+(horizontal?major:minor)*(w+85);n.y=40+(horizontal?minor:major)*(h+85);n.w=w;n.h=h});
 const color='#343a46', items=[];const add=(type,x,y,x2,y2,extra={})=>items.push({id:uid(),type,color,x,y,x2,y2,...extra});
 function boundary(n,dx,dy){const k=n.type==='ellipse'?1/Math.sqrt((dx/(w/2))**2+(dy/(h/2))**2):n.type==='diamond'?1/(Math.abs(dx)/(w/2)+Math.abs(dy)/(h/2)):1/Math.max(Math.abs(dx)/(w/2),Math.abs(dy)/(h/2));return [n.x+w/2+dx*k,n.y+h/2+dy*k]}
 for(const e of edges){const a=nodes.get(e.a),b=nodes.get(e.b),dx=b.x-a.x,dy=b.y-a.y;if(!dx&&!dy){add(e.arrow?'arrow':'line',a.x+w,a.y+h/2,a.x+w+45,a.y-25);continue}const p=boundary(a,dx,dy),t=boundary(b,-dx,-dy);add(e.arrow?'arrow':'line',...p,...t);if(e.label)add('text',(p[0]+t[0])/2,(p[1]+t[1])/2-7,(p[0]+t[0])/2,(p[1]+t[1])/2-7,{text:e.label,anchor:'middle',fontSize:15});}
 for(const n of nodes.values()){add(n.type,n.x,n.y,n.x+w,n.y+h);add('text',n.x+w/2,n.y+h/2+6,n.x+w/2,n.y+h/2+6,{text:n.label,anchor:'middle',fontSize:18});}return items;
}
