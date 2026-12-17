const $=id=>document.getElementById(id)
function add(parent,tag,text,cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e}
for(let i=0;i<24;i++){let b=add($('sky'),'i','');b.style.cssText='left:'+((i*37)%100)+'%;width:'+(12+i%6*10)+'px;aspect-ratio:1;animation-delay:-'+i*7+'s;animation-duration:'+(17+i%8*2)+'s'}
const grad=(id,a,b)=>'<linearGradient id="'+id+'" x2=".7" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
let art='<defs>'+grad('top','#f7ffff','#78deff')+grad('front','#62caff','#075ced')+grad('side','#2b92f8','#05389e')+grad('aqua','#63f7ef','#019cb9')+grad('sea','#22c6dd','#036d98')+'<filter id="sh" x="-60%" y="-60%" width="220%" height="250%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#1166cc" flood-opacity=".23"/></filter></defs>'
function cube(x,y,s,h,teal=false){
return '<g transform="translate('+x+' '+y+') scale('+s+')" stroke="#e9ffff" stroke-width="1.5" stroke-linejoin="round"><path fill="url(#'+(teal?'aqua':'front')+')" d="M-70 0L0 37v'+h+'l-70 -37Z"/><path fill="url(#'+(teal?'sea':'side')+')" d="M70 0L0 37v'+h+'l70 -37Z"/><path fill="url(#top)" d="M-70 0L0 -37L70 0L0 37Z"/></g>'}
const lines=['M20 233L292 383L585 227','M17 154L300 308L582 155','M74 98L502 330','M106 326L518 102','M300 59V400','M66 207L300 80L535 207L300 334Z']
for(let d of lines)art+='<path d="'+d+'" stroke="#83bfec" fill="none" stroke-width="1.4"/><path class="trace" d="'+d+'" stroke="#1475e8" fill="none" stroke-width="2.7"/>'
for(let [x,y] of [[74,98],[518,102],[106,326],[502,330],[300,59],[300,398],[20,233],[585,227]])art+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#1682e8" stroke="white" stroke-width="2"/>'
for(let [i,[x,y,s]] of [[122,183,.55],[458,115,.45],[493,241,.66],[184,315,.4],[370,352,.27],[206,78,.24],[90,263,.23]].entries())art+='<g><g class="float" style="animation-delay:-'+i*1.3+'s">'+cube(x,y,s,72,i%2===1)+'</g></g>'
art+='<g filter="url(#sh)">'+cube(300,259,1.58,15)+cube(300,231,1.58,15,true)+cube(300,203,1.58,15)+'</g><g class="float">'+cube(300,135,1.58,40)+'<g transform="translate(300 134) scale(1 .56) rotate(-30)" stroke="#0666c6" stroke-width="5" fill="white"><path d="M-35 -22L32 20M-35 -22L-28 35L32 20L24 -36Z" fill="none"/><circle cx="-35" cy="-22" r="11"/><circle cx="32" cy="20" r="11"/><circle cx="-28" cy="35" r="9"/><circle cx="24" cy="-36" r="9"/></g></g>'
$('art').innerHTML=art
for(const name of ['M.Sc. Yashrajsinh Chudasama','M.Sc. Enrique Iglesias','Dr. Disha Purohit','Prof. Dr. Maria-Esther Vidal']){
 const row=add(document.querySelector('.team'),'div','','card');add(row,'strong',name.split(' ').slice(-2).map(x=>x[0]).join('')).style.margin='0';add(row,'h3',name)
}
function route(){
 let page=location.hash.slice(1)||'home'
 if(!['home','how','organization','team','agents','metadata','graph','recommendation'].includes(page))page='home'
 let work=['metadata','graph','recommendation'].includes(page)
 for(let id of ['home','how','organization','team','workspace','metadata','graph','recommendation'])$(id).hidden=!(page===id||id==='workspace'&&work||page==='agents'&&id==='home')
 document.querySelectorAll('nav a,.tabs a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page))
 if(page==='agents')$('agents').scrollIntoView();else window.scrollTo(0,0)
}
window.onhashchange=route;route()
async function post(name,body){
 const res=await fetch('/api/'+name,{method:'POST',headers:{'X-LDM':'1',...(typeof body==='string'?{'Content-Type':'application/json'}:{})},body})
 const data=await res.json().catch(()=>({}))
 if(!res.ok)throw Error(typeof data.detail==='string'?data.detail:'Request failed. Check the input size and try again.')
 return data
}
let record,historyLog=[]
for(const prompt of ['Extract all datasets mentioned in this publication.','Show the datasets used for training and evaluation.','Extract dataset descriptions, tasks, and available URLs.']){
 const preset=add($('presets'),'button',prompt);preset.type='button';preset.onclick=()=>{$('request').value=prompt;$('request').focus()}
}
function clearOutput(){
 record=null;$('output').hidden=$('network').hidden=$('tools').hidden=true;$('network').removeAttribute('srcdoc');$('record').replaceChildren();$('raw').textContent=$('ms').textContent='';$('empty').hidden=false
}
$('extract').onreset=clearOutput
$('paper').onchange=()=>{clearOutput();if($('paper').files.length)$('source').value=''}
$('source').oninput=()=>{clearOutput();$('paper').value=''}
$('extract').onsubmit=async e=>{
 e.preventDefault();const file=$('paper').files[0],form=new FormData()
 if(file)form.append('publication',file);else form.append('text',$('source').value)
 form.append('question',$('request').value);form.append('profile_id',$('profile').value)
 clearOutput();for(const el of e.target.elements)el.disabled=true
 $('ms').textContent='Reading publication…'
 try{
  const data=await post('metadata',form);record=data;$('raw').textContent=data.raw;$('output').hidden=false
  $('count').textContent=data.error?'Review raw output':data.records.length+' dataset record(s) · '+data.profile
  if(data.error)throw Error(data.error)
  $('ms').textContent='Analyzed '+data.source_characters_used+' of '+data.source_characters_total+' characters.'
  $('tools').hidden=false;$('transfer').hidden=!data.records.length
  if(!data.records.length){$('record').textContent='No datasets identified in the analyzed text.';return}
  const keys=[...new Set(data.records.flatMap(r=>Object.keys(r)))],table=add($('record'),'table',''),head=add(table,'tr','')
  for(const key of [...keys,'Source excerpt'])add(head,'th',key)
  data.records.forEach((r,i)=>{
   const row=add(table,'tr','')
   for(const k of keys)add(row,'td',r[k]==null?'—':typeof r[k]==='object'?JSON.stringify(r[k]):r[k])
   add(row,'td',data.matches[i]||'No exact title match')
  })
  $('empty').hidden=true;$('network').hidden=false;$('network').srcdoc=data.graph
 }catch(err){$('ms').textContent=err.message}finally{for(const el of e.target.elements)el.disabled=false}
}
function download(record){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...record,graph:undefined},null,2)],{type:'application/json'}));a.download='datasets.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('save').onclick=()=>download(record)
$('transfer').onclick=()=>discuss(record)
function discuss(record){let draft='Help me map these datasets to RDF with SDM-RDFizer.\n'+JSON.stringify(record.records);$('question').value=draft.slice(0,4000);$('gs').textContent=draft.length>4000?'Draft shortened to 4,000 characters. Edit before sending.':'';location.hash='graph'}
$('reset').onclick=()=>{historyLog=[];$('log').replaceChildren();$('question').value='';$('gs').textContent='';$('example').hidden=false}
$('example').onclick=()=>{$('question').value=$('example').textContent;$('question').focus()}
$('chat').onsubmit=async e=>{
 e.preventDefault();let question=$('question').value.trim(),button=e.target.querySelector('button')
 if(!question||button.disabled)return
 button.disabled=$('reset').disabled=$('question').disabled=true;$('example').hidden=true;$('gs').textContent=' Thinking…'
 const log=$('log'),row=add(log,'div',question,'bubble user');log.scrollTop=log.scrollHeight
 try{
  let {answer}=await post('graph',JSON.stringify({question,history:historyLog.slice(-8)}))
  add(log,'div',answer,'bubble');historyLog.push({role:'user',content:question},{role:'assistant',content:answer})
  log.scrollTop=log.scrollHeight;if($('question').value.trim()===question)$('question').value='';$('gs').textContent=''
 }catch(err){row.remove();$('gs').textContent=err.message}finally{button.disabled=$('reset').disabled=$('question').disabled=false}
}

// Carry small blocks along the existing network tracks.
const svgNS='http://www.w3.org/2000/svg';
const packets=lines.map((d,i)=>{
 const path=$('art').querySelectorAll('.trace')[i];
 const carrier=document.createElementNS(svgNS,'g');
 carrier.innerHTML=cube(0,0,.108+i%3*.024,65,i%2===0);
 $('art').insertBefore(carrier,$('art').querySelector('g[filter]'));
 return {carrier,path,length:path.getTotalLength(),duration:4900+i*540,offset:i*.231};
});
let clock=0,previous=0,frameId;
function positionBlocks(){
 for(const p of packets){
  const u=(clock/p.duration+p.offset)%1;
  const point=p.path.getPointAtLength(p.length*u);
  p.carrier.setAttribute('transform','translate('+point.x+' '+point.y+')');
  p.carrier.setAttribute('opacity',Math.min(1,u*12,(1-u)*12));
 }
}
function refreshMotion(){
 cancelAnimationFrame(frameId);previous=0;
 const stop=document.hidden||$('home').hidden;
 document.body.classList.toggle('still',stop);
 function move(now){
  if(previous)clock+=Math.min(80,now-previous);
  previous=now;positionBlocks();frameId=requestAnimationFrame(move);
 }
 if(!stop)frameId=requestAnimationFrame(move);
}
document.addEventListener('visibilitychange',refreshMotion);
window.addEventListener('hashchange',refreshMotion);
positionBlocks();refreshMotion();

let recHistory=[],latest=null
$('perspective').innerHTML=$('profile').innerHTML
for(const text of ['Recommend datasets for knowledge graph link prediction.','Find datasets for molecular toxicity prediction.','Suggest datasets for scientific document classification.']){
 const b=add($('starters'),'button',text);b.type='button';b.onclick=()=>{$('problem').value=text;$('problem').focus()}
}
function resetRec(){
 latest=null;recHistory=[];$('problem').value='';$('starters').hidden=false
 $('conversation').replaceChildren();$('recStatus').textContent='';$('recRaw').textContent=''
 $('recOutput').hidden=$('recGraph').hidden=true;$('recGraph').removeAttribute('srcdoc');$('recTable').replaceChildren();$('recEmpty').hidden=false
}
$('restart').onclick=$('perspective').onchange=resetRec
$('recSave').onclick=()=>download(latest)
$('recTransfer').onclick=()=>discuss(latest)
$('recommend').onsubmit=async e=>{
 e.preventDefault()
 const question=$('problem').value.trim(),log=$('conversation')
 if(!question||$('sendRec').disabled)return
 const controls=[...e.target.elements,$('restart')]
 controls.forEach(el=>el.disabled=true)
 $('recStatus').textContent='Looking for candidate datasets…'
 $('starters').hidden=true
 const row=add(log,'div',question,'bubble user');log.scrollTop=log.scrollHeight
 try{
  const data=await post('recommendation',JSON.stringify({question,profile_id:$('perspective').value,history:recHistory.slice(-6)}))
  if(data.error){
   const details=add(log,'details','');add(details,'summary',data.error);add(details,'pre',data.raw);details.open=true
   $('recStatus').textContent=latest?'The previous results are still displayed.':'Try a shorter question.'
   return
  }
  latest=data;const records=data.records
  const titles=records.map(r=>r['dcterms:title'])
  add(log,'div',titles.join(' · ')||'No candidates identified. Try broadening the question.','bubble')
  recHistory.push({role:'user',content:question},{role:'assistant',content:JSON.stringify(records)})
  $('problem').value='';$('problem').placeholder='Refine these results or ask a follow-up…'
  $('recOutput').hidden=false;$('recCount').textContent=records.length+' suggested datasets · '+data.profile
  $('recGraph').hidden=$('recTransfer').hidden=!records.length;$('recEmpty').hidden=!!records.length
  $('recGraph').srcdoc=data.graph;$('recRaw').textContent=data.raw
  $('recTable').replaceChildren()
  if(records.length){
   const table=add($('recTable'),'table',''),head=add(table,'tr','')
   const keys=[...new Set(['dcterms:title',...records.flatMap(r=>Object.keys(r))])].filter(k=>!['reason','limitations','dcat:landing','dcat:landingpage'].includes(k.toLowerCase()))
   for(const k of keys)add(head,'th',k)
   for(const r of records){
    const tr=add(table,'tr','')
    for(const k of keys)add(tr,'td',r[k]==null?'—':typeof r[k]==='object'?JSON.stringify(r[k]):r[k])
   }
  }
  $('recStatus').textContent=''
  if(records.length){const link=add($('recStatus'),'button','View comparison ↓');link.type='button';link.onclick=()=>$('recOutput').scrollIntoView()}
 }catch(err){row.remove();$('recStatus').textContent=err.message;$('starters').hidden=!!latest}
 finally{controls.forEach(el=>el.disabled=false);log.scrollTop=log.scrollHeight}
}
