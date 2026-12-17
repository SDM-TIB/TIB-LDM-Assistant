
const data=JSON.parse(document.getElementById('payload').textContent);
const ns='http://www.w3.org/2000/svg', stage=document.querySelector('#stage'), viewport=document.querySelector('#viewport'), detail=document.querySelector('#details');
function make(tag,attrs={},text){const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;}
let width=stage.clientWidth||600,height=stage.clientHeight,scale=1,tx=width/2,ty=height/2,paused=false,showLabels=false,selected=null,drag=null,steps=0;
const nodes=data.nodes.map((n,i)=>({...n,x:i===0?0:Math.cos((i-1)*2*Math.PI/Math.max(1,data.nodes.length-1))*150,y:i===0?0:Math.sin((i-1)*2*Math.PI/Math.max(1,data.nodes.length-1))*150,vx:0,vy:0,pinned:false}));
const byId=new Map(nodes.map(n=>[n.id,n]));const edges=data.edges.map(e=>({...e,a:byId.get(e.a),b:byId.get(e.b)}));
document.querySelector('#count').textContent=`${nodes.length} nodes · ${edges.length} links`;
function transform(){viewport.setAttribute('transform',`translate(${tx},${ty}) scale(${scale})`);}
function point(e){const b=stage.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top};}
const style = document.createElement('style');
style.textContent = `
body{display:flex;flex-direction:column;height:100dvh;background:#f4faff}
.toolbar{padding:10px 12px}.hint{margin:4px 0}.row{margin-top:5px}
#stage{flex:1;min-height:180px;background-image:radial-gradient(#c6e0ee 1px,transparent 1px)}
.details{max-height:23vh;flex:none;padding:11px 14px;line-height:1.55}
.node,.edge{transition:opacity .16s}.muted{opacity:.41}.edge.muted{opacity:.23}
.node text{font-weight:600;stroke:#f4faff}.edge-label{display:none;stroke-width:5px}
.relations .edge-label{display:block}.edge{cursor:pointer}.edge.hot .track{stroke-width:3}
.node.hot circle{stroke:#ffb331;stroke-width:4}.node.hot text{fill:#053f93}
#tip{position:fixed;pointer-events:none;z-index:3;background:#102e50f5;color:#fff;padding:11px 14px;border-radius:12px;width:max-content;max-width:min(260px,85vw);overflow-wrap:anywhere;box-shadow:0 6px 24px #06285230;line-height:1.45}
#tip b{display:block;color:#89edff;margin-bottom:4px}.particle{pointer-events:none}
@media(max-width:370px){.node text{font-size:17px}.edge-label{font-size:13px}button,input{padding:5px 7px;font-size:12px}.toolbar{padding:6px}#count{float:none;display:block}}
`;
document.head.append(style);
stage.setAttribute('role','group');
document.querySelector('.toolbar .hint:last-child').textContent='Hover to preview · Click to pin · Drag to move · Scroll to zoom · Esc to clear';
const tip=document.createElement('div');
tip.id='tip';tip.hidden=true;document.body.append(tip);
const labels=document.querySelector('#labels');
labels.textContent='Show relations';
const initial=detail.textContent;
const datasets=nodes.filter(n=>n.kind==='Dataset candidate');
const branch=n=>n.id==='root'?null:n.id.replace(/^q/,'');
function highlight(item){
 const n=item?.b||item;
 const key=n&&branch(n);
 for(const m of nodes){
  m.el.classList.toggle('muted',!!key&&m.id!=='root'&&branch(m)!==key);
  m.el.classList.toggle('hot',m===n);
 }
 for(const edge of edges){
  const active=!!n&&(!key||branch(edge.b)===key);
  edge.el.classList.toggle('muted',!!n&&!active);
  edge.el.classList.toggle('hot',active);
 }
}
function info(item){
 if(nodes[0].kind==='Question'){
  if(item.b)return [item.label+' → '+item.b.label,JSON.parse(item.b.detail).reason||'Suggested by TIB-LDM Assistant. Verify suitability against the dataset source.'];
  if(item.id==='root')return [item.label,item.detail];
 }
 if(item.b)return [item.a.label+' → '+item.b.label,item.label+'\n'+(item.b.kind==='Exact text match'?item.b.detail:item.verified?'The dataset name occurs in the publication.':'No exact name match in the analyzed text.')];
 if(item.id==='root')return [item.label,datasets.length+' datasets shown · '+edges.filter(e=>e.a===item&&e.verified).length+' names matched'];
 if(item.kind==='Exact text match')return [byId.get(branch(item)).label+' · excerpt',item.detail];
 const r=JSON.parse(item.detail);
 return [item.label,[r.reason,r['mls:task'],r['dcterms:description'],r['dcat:keyword']].filter(Boolean).join(' · ')||'Select to inspect the extracted fields.'];
}
function select(item){
 selected=item;tip.hidden=true;highlight(item);
 const [title,description]=info(item);
 detail.textContent=title+'\n'+(item.b?description:item.detail);
 detail.scrollTop=0;
}
function clearSelection(){selected=null;tip.hidden=true;highlight(null);detail.textContent=initial}
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearSelection()});
function bind(item){
 const g=item.el;
 g.addEventListener('pointerenter',ev=>{
  if(drag||ev.pointerType==='touch')return;
  highlight(item);
  const [title,desc]=info(item),heading=document.createElement('b');
  heading.textContent=title.slice(0,100);
  tip.replaceChildren(heading,document.createTextNode(desc.length>165?desc.slice(0,162)+'…':desc));
  tip.hidden=false;position(ev);
 });
 function position(e){
  if(tip.hidden)return;
  tip.style.left=Math.max(5,e.clientX+tip.offsetWidth+20>innerWidth?e.clientX-tip.offsetWidth-20:e.clientX+18)+'px';
  tip.style.top=Math.max(5,e.clientY>innerHeight/2?stage.getBoundingClientRect().top-tip.offsetHeight-5:innerHeight-tip.offsetHeight-6)+'px';
 }
 g.addEventListener('pointermove',position);
 g.addEventListener('pointerleave',()=>{tip.hidden=true;highlight(selected)});
 g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(item)}});
 g.addEventListener('pointerdown',e=>{
  e.stopPropagation();select(item);
  if(!item.b){drag={n:item,start:point(e),moved:false};stage.setPointerCapture(e.pointerId)}
 });
}
for(const e of edges){
 const g=make('g',{class:'edge',tabindex:0,role:'button','aria-label':e.a.label+' → '+e.b.label+' · '+e.label});
 e.hit=make('line',{stroke:'transparent','stroke-width':18});
 e.line=make('line',{class:'track',stroke:e.verified?'#2a9b91':'#7892cc','stroke-width':1.9,'stroke-dasharray':e.verified?'none':'5 5'});
 e.dot=make('circle',{class:'particle',r:3.7,fill:e.verified?'#007f87':'#4359de',stroke:'white','stroke-width':1.5});
 e.labelEl=make('text',{'text-anchor':'middle',class:'edge-label'},e.label);
 g.append(e.hit,e.line,e.dot,e.labelEl);e.el=g;document.querySelector('#edges').append(g);bind(e);
}
for(const n of nodes){
 const root=n.id==='root',quote=n.kind==='Exact text match';
 const g=make('g',{class:'node',tabindex:0,role:'button','aria-label':quote?'Excerpt for '+byId.get(branch(n)).label:n.label});
 g.append(make('circle',{r:root?18:quote?8:12,fill:root?'#4165e5':quote?'#35ac77':'#00989d',stroke:'white','stroke-width':2.5}));
 const label=quote?'Excerpt':n.label;
 const limit=root?26:datasets.length>7?13:19;
 g.append(make('text',{y:root?34:quote?22:28,'text-anchor':'middle'},label.length>limit?label.slice(0,limit-1)+'…':label));
 n.el=g;document.querySelector('#nodes').append(g);bind(n);
}
stage.addEventListener('pointerdown',e=>{if(drag)return;clearSelection();drag={start:point(e),tx,ty,moved:false};stage.classList.add('dragging');stage.setPointerCapture(e.pointerId);});
stage.addEventListener('pointermove',e=>{if(!drag)return;const p=point(e);drag.moved=true;if(drag.n){drag.n.x=(p.x-tx)/scale;drag.n.y=(p.y-ty)/scale;drag.n.vx=drag.n.vy=0;}else{tx=drag.tx+p.x-drag.start.x;ty=drag.ty+p.y-drag.start.y;transform();}draw();});
function release(){drag=null;stage.classList.remove('dragging');}stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
function zoom(f,p={x:width/2,y:height/2}){const next=Math.max(.2,Math.min(4,scale*f));tx=p.x-(p.x-tx)*next/scale;ty=p.y-(p.y-ty)*next/scale;scale=next;transform();}
stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001),point(e));},{passive:false});
function fit(){if(!nodes.length)return;const minx=Math.min(...nodes.map(n=>n.x))-68,maxx=Math.max(...nodes.map(n=>n.x))+68,miny=Math.min(...nodes.map(n=>n.y))-45,maxy=Math.max(...nodes.map(n=>n.y))+55;scale=Math.min(1.4,width/(maxx-minx),height/(maxy-miny));tx=width/2-(minx+maxx)*scale/2;ty=height/2-(miny+maxy)*scale/2;transform();}
document.querySelector('#fit').onclick=fit;document.querySelector('#plus').onclick=()=>zoom(1.2);document.querySelector('#minus').onclick=()=>zoom(1/1.2);
document.querySelector('#pause').onclick=()=>{paused=!paused;startFlow();document.querySelector('#pause').textContent=paused?'Resume motion':'Pause motion';};
function find(){const q=document.querySelector('#search').value.trim().toLowerCase();const n=nodes.find(n=>n.label.toLowerCase().includes(q));if(q&&n){select(n);tx=width/2-n.x*scale;ty=height/2-n.y*scale;transform();}else if(q)detail.textContent='No matching node.';}
document.querySelector('#find').onclick=find;document.querySelector('#search').onkeydown=e=>{if(e.key==='Enter')find();};
function draw(){
 for(const n of nodes)n.el.setAttribute('transform',`translate(${n.x},${n.y})`);
 for(const e of edges){
  for(const [k,v] of Object.entries({x1:e.a.x,y1:e.a.y,x2:e.b.x,y2:e.b.y})){
   e.line.setAttribute(k,v);e.hit.setAttribute(k,v);
  }
  e.labelEl.setAttribute('x',(e.a.x+e.b.x)/2);e.labelEl.setAttribute('y',(e.a.y+e.b.y)/2-5);
 }
 particles();
}
let elapsed=0,frame,last=0;
function particles(){
 for(const [i,e] of edges.entries()){
  const progress=(elapsed/2150+Number(branch(e.b))*.217+(e.a.id==='root'?0:.5))%1;
  e.dot.setAttribute('cx',e.a.x+(e.b.x-e.a.x)*progress);
  e.dot.setAttribute('cy',e.a.y+(e.b.y-e.a.y)*progress);
 }
}
function startFlow(){
 cancelAnimationFrame(frame);last=0;
 function animate(now){
  if(last)elapsed+=Math.min(now-last,80);
  last=now;particles();frame=requestAnimationFrame(animate);
 }
 if(!paused&&!document.hidden)frame=requestAnimationFrame(animate);
}
document.addEventListener('visibilitychange',startFlow);
for(const [i,n] of datasets.entries()){
 const t=(i+.5)*Math.PI*2/datasets.length;
 const r=datasets.length>8?165:128;
 n.x=r*Math.cos(t);n.y=r*Math.sin(t);
 const quote=byId.get('q'+n.id);
 if(quote){quote.x=(r+92)*Math.cos(t);quote.y=(r+92)*Math.sin(t)}
}
new ResizeObserver(()=>{width=stage.clientWidth||600;height=stage.clientHeight||410;fit()}).observe(stage);
labels.onclick=()=>{showLabels=!showLabels;stage.classList.toggle('relations',showLabels);labels.textContent=showLabels?'Hide relations':'Show relations'};
if(matchMedia('(prefers-reduced-motion: reduce)').matches){paused=true;document.querySelector('#pause').textContent='Resume motion'}
draw();fit();startFlow();
