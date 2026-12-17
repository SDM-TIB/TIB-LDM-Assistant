const $=id=>document.getElementById(id)
function add(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
const figures=[
 ['Platform architecture','../arch.png','../ArchiTIBLDMAssistantWWW.pdf','Follow publications from the interaction layer through metadata extraction and graph construction. The diagram describes the broader platform.'],
 ['Assistant interface','interface.png','interface.pdf','The three entry points for dataset discovery, publication metadata extraction and knowledge graph guidance.'],
 ['Extraction benchmarks','models.webp','models.webp','The original field gains, time versus F1 plot and baseline table from the ACM panel.'],
 ['Human evaluation','human.webp','human.webp','The four panels cover time, prior approval, workload and validation.'],
 ['Annotation time','time.png','time.pdf','Median annotation time was 6.4 minutes per assignment.'],
 ['Lifetime approval','approval.png','approval.pdf','The median worker lifetime approval rate was 100%. This measures prior accepted work, not accuracy on this study.'],
 ['Worker workload','workload.png','workload.pdf','Twenty annotators contributed. Ten completed 26 or more assignments each.'],
 ['Metadata validation','validation.png','validation.pdf','Green represents correct judgments and orange represents incorrect judgments.'],
 ['Agreement · supplement','agreement.png','agreement.pdf','Only two complete multi-worker tasks per property appear in this supplementary analysis. Interpret these results cautiously.'],
 ['Fleiss’ κ · supplement','kappa.png','kappa.pdf','This supplementary figure shows undefined values as N/A. These are not zero scores.']
]
function openFigure(i){
 const [title,img,source,desc]=figures[i]
 $('caption').textContent=title;$('description').textContent=desc;$('original').href=source
 for(const el of [$('image'),$('large')]){el.src=img;el.alt=title}
 Array.from($('choices').children).forEach((el,j)=>el.classList.toggle('active',i===j))
}
figures.forEach(([title],i)=>add($('choices'),'button',title).onclick=()=>openFigure(i))
openFigure(0)
$('enlarge').onclick=()=>document.querySelector('dialog').showModal()
if(location.pathname.startsWith('/static/'))$('back').href='/'
function render({models,gains,validation,votes}){
 let metric=3,selected=0
 const names=['','Precision','Recall','F1']
 function plot(){
  const chart=$('plot');chart.replaceChildren()
  for(let n=0;n<=4;n++){
   const tick=add(chart,'span',(n/4).toFixed(2));tick.style.left='-21px';tick.style.bottom=n*25+'%'
   const time=add(chart,'span',n*35);time.style.left=n*25+'%';time.style.bottom='-13px'
  }
  const axis=add(chart,'span','Seconds per paper');axis.style.left='50%';axis.style.bottom='-32px'
  const groups=new Map()
  models.forEach((m,i)=>{
   const key=m[4]+'-'+m[metric];if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(i)
  })
  for(const ids of groups.values()){
   const m=models[ids[0]],point=add(chart,'button',ids.map(i=>i||'A').join('/'))
   point.title=ids.map(i=>models[i][0]).join(' / ')+' · '+names[metric]+' '+m[metric]+' · '+m[4]+' s'
   point.setAttribute('aria-label',point.title)
   point.style.left=m[4]/140*100+'%';point.style.bottom=m[metric]*100+'%'
   point.dataset.ids=ids.join(',')
   point.onclick=()=>choose(ids[(ids.indexOf(selected)+1)%ids.length])
   point.onmouseenter=()=>choose(ids[0])
  }
  Array.from($('metrics').children).forEach((el,i)=>el.classList.toggle('active',metric===i+1))
  choose(selected)
 }
 function choose(i){
  selected=i;const m=models[i]
  $('focus').textContent=m[0]+' · '+names[metric]+' '+m[metric].toFixed(2)+' · '+m[4]+' s/paper'
  document.querySelectorAll('tbody tr').forEach((row,j)=>row.classList.toggle('active',j===i))
  document.querySelectorAll('#plot button').forEach(b=>b.classList.toggle('active',b.dataset.ids.split(',').includes(String(i))))
 }
 names.slice(1).forEach((n,i)=>add($('metrics'),'button',n).onclick=()=>{metric=i+1;plot()})
 models.forEach((m,i)=>{
  const row=add(document.querySelector('tbody'),'tr')
  add(add(row,'td'),'button',(i||'A')+' · '+m[0]).onclick=()=>choose(i)
  for(const x of m.slice(1))add(row,'td',x<1?x.toFixed(2):x)
 })
 plot()
 function fieldChart(){
  $('gains').replaceChildren()
  const order=$('order').selectedIndex
  for(const [name,v] of [...gains].sort((a,b)=>order===1?a[0].localeCompare(b[0]):(order===2?1:-1)*(a[1]-b[1]))){
   const row=add($('gains'),'div','','bar');add(row,'span',name)
   const bar=add(add(row,'div','','track'),'i','',v<0?'neg':'')
   bar.style.width=Math.abs(v)*250+'%';bar.style.left=20+Math.min(v,0)*250+'%'
   add(row,'b',(v>0?'+':'')+v.toFixed(2))
  }
 }
 $('order').onchange=fieldChart;fieldChart()
 function voteChart(){
  $('votes').replaceChildren()
  const rows=[...validation];if($('sort').selectedIndex)rows.sort((a,b)=>a[1]-b[1])
  for(const [name,n] of rows){
   const row=add($('votes'),'button','','bar');add(row,'span',name)
   const percent=100*n/votes
   add(add(row,'div','','track'),'i').style.width=percent+'%'
   add(row,'b',percent.toFixed(2)+'%','good');add(row,'b',(100-percent).toFixed(2)+'%','bad')
   row.onclick=()=>{for(const r of $('votes').children)r.classList.toggle('active',r===row)
    $('voteInfo').textContent=name+' · '+n.toLocaleString('en-US')+' correct · '+(votes-n).toLocaleString('en-US')+' incorrect'}
  }
  $('votes').firstChild.click()
 }
 $('sort').onchange=voteChart;voteChart()
}
fetch('data.json').then(r=>r.json()).then(render).catch(()=>{$('focus').textContent='Data unavailable. Serve this directory over HTTP to load the charts.'})
