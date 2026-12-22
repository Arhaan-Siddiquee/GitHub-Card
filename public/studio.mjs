import {render} from './card.mjs'
import {read,params,owner,userOK,lcOK,repoOK,planet,limits,positions,clamp} from './model.mjs'
import sample from './example.mjs'
const $=id=>document.getElementById(id)
const initial=new URLSearchParams(location.search)
if(!userOK.test(initial.get('user')||''))initial.set('user',owner)
let data=initial.get('user')===owner?sample:{}, c=read(initial,data),selected=0,ready=false
let svg,previous,frame,timer
function paint(){
  svg=render(c,data)
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
  $('preview').src=url
  if(previous)URL.revokeObjectURL(previous)
  previous=url
  $('art').classList.toggle('phone',c.compact)
  $('wide').setAttribute('aria-pressed',!c.compact)
  $('narrow').setAttribute('aria-pressed',c.compact)
  for(const [i,p] of c.planets.entries()){
    const h=$('handles').children[i]
    h.style.left=(c.compact?(p.x-520)/560:p.x/1080)*100+'%'
    h.style.top=(c.compact?(p.y+540)/1262:p.y/652)*100+'%'
    h.setAttribute('aria-label','Move '+p.name)
    const b=$('slots').children[i]
    b.lastChild.textContent=p.name
    b.firstChild.style.background='#'+p.color
  }
  clearTimeout(paint.pending)
  if(location.protocol.startsWith('http'))paint.pending=setTimeout(()=>{
    try{history.replaceState(null,'','?'+params(c))}catch{}
  },150)
}
function redraw(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(paint)
}
function show(id){
  document.querySelectorAll('[data-tab]').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.tab===id)
    $(b.dataset.tab).hidden=b.dataset.tab!==id
  })
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>show(b.dataset.tab))
function select(i){
  selected=i
  const p=c.planets[i]
  $('edit').hidden=!p
  Array.from($('slots').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  if(!p)return
  $('repo').value=p.name
  $('repo').setCustomValidity('')
  $('color').value='#'+p.color
  $('size').value=$('radius').value=p.size
  $('style').value=p.style
}
function move(i,x,y){
  const p=c.planets[i]
  p.x=clamp(x,601,994)
  p.y=clamp(y,48,431)
  c.fixed=true
  redraw()
}
function build(){
  $('slots').replaceChildren()
  $('handles').replaceChildren()
  $('count').textContent=c.planets.length+' / 6 PROJECTS'
  $('add').hidden=c.planets.length>=6
  c.planets.forEach((p,i)=>{
    const b=document.createElement('button')
    b.append(document.createElement('span'),document.createTextNode(p.name))
    b.onclick=()=>select(i)
    $('slots').append(b)
    const h=document.createElement('button')
    h.className='handle'
    $('handles').append(h)
    let drag
    h.onpointerdown=e=>{
      show('projects')
      select(i)
      h.setPointerCapture(e.pointerId)
      drag={x:p.x,y:p.y,cx:e.clientX,cy:e.clientY}
    }
    h.onlostpointercapture=()=>{drag=null}
    h.onpointermove=e=>{
      if(!drag||!h.hasPointerCapture(e.pointerId))return
      const scale=(c.compact?560:1080)/$('art').getBoundingClientRect().width
      move(i,drag.x+(e.clientX-drag.cx)*scale,drag.y+(e.clientY-drag.cy)*scale)
    }
    h.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return
      e.preventDefault()
      show('projects')
      select(i)
      const n=e.shiftKey?10:2
      move(i,p.x+n*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),p.y+n*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
    }
    h.onclick=()=>{show('projects');select(i)}
  })
  select(Math.max(0,Math.min(selected,c.planets.length-1)))
  paint()
}
function sync(){
  $('user').value=c.user
  $('lc').value=c.lc
  $('motion').checked=c.motion
  $('ink').value=+c.ink
  for(const k in limits)$(k).value=c[k]
  $('repos').replaceChildren(...[...new Set([...(data.pins||[]),...(data.repos||[])])].map(n=>new Option(n,n)))
  build()
}
function notice(message){
  if($('export').open){$('feedback').textContent=message;return}
  $('toast').textContent=message
  clearTimeout(timer)
  timer=setTimeout(()=>$('toast').textContent='',3200)
}
function ensure(){
  if(c.user!==$('user').value.trim()||c.lc!==$('lc').value.trim()){
    notice('Load the new profile before exporting.');return false
  }
  if(!$('edit').hidden&&!$('repo').reportValidity())return false
  if(!ready)notice('Preview only. Live data is currently unavailable.')
  return true
}
async function load(first=false){
  const user=$('user').value.trim(),lc=$('lc').value.trim()
  if(!userOK.test(user)||!lcOK.test(lc))return notice('Check the usernames.')
  $('status').className=''
  $('status').textContent='Loading @'+user+'…'
  $('load').disabled=true
  $('hint').textContent=''
  try{
    const res=await fetch('/api?'+new URLSearchParams({card:'data',user,lc}),{signal:AbortSignal.timeout(12000)})
    const result=await res.json()
    if(!res.ok||!Array.isArray(result.repos))throw Error()
    const next=user!==c.user||first&&!initial.has('name')&&!initial.has('bio')&&user!==owner
    data=result
    if(next){
      const q=first?initial:new URLSearchParams({user,lc})
      if(first)for(const key of Object.keys(limits))if($(key).value!==read(initial)[key])q.set(key,$(key).value)
      const fresh=read(q,result)
      if(first){c.name=fresh.name;c.bio=fresh.bio}
      else {c=fresh;selected=0}
    }
    c.lc=lc
    if(!c.fixed)c.planets=read(new URLSearchParams({user}),result).planets
    ready=true
    $('status').textContent='@'+user+' · GitHub data loaded'
    $('status').className='good'
    if(lc&&result.solved==null)$('hint').textContent='LeetCode unavailable. The card will omit solved problems for now.'
    sync()
  }catch{
    $('status').textContent=ready?'Showing last loaded profile':data===sample?'Sample data · offline':'No public data'
    $('hint').textContent='Could not load this profile. Check the username and retry. You can still design your card.'
  }finally{$('load').disabled=false}
}
$('lookup').onsubmit=e=>{e.preventDefault();load()}
$('reset').onclick=()=>{
  c.fixed=false
  c.planets=read(new URLSearchParams({user:c.user}),data).planets
  selected=0
  build()
}
$('add').onclick=()=>{
  const i=c.planets.length
  if(i>=6)return
  const name=(data.repos||[]).find(n=>!c.planets.some(p=>p.name===n))||'my-project'
  const p=planet(name,i)
  const pos=positions.find(([x,y])=>!c.planets.some(other=>Math.abs(other.x-x)<100&&Math.abs(other.y-y)<60))
  if(pos)[p.x,p.y]=pos
  c.planets.push(p)
  c.fixed=true
  selected=i
  build()
  $('repo').select()
}
$('remove').onclick=()=>{c.planets.splice(selected,1);c.fixed=true;build()}
$('align').onclick=()=>move(selected,...positions[selected])
$('repo').oninput=e=>{
  const name=e.target.value.trim()
  const valid=repoOK.test(name)
  e.target.setCustomValidity(valid?'':'Enter a repository name without its owner or URL.')
  if(valid){c.planets[selected].name=name;c.fixed=true;redraw()}
}
for(const k of ['size','color','style'])$(k).oninput=e=>{
  const v=e.target.value
  c.planets[selected][k]=k==='size'?+v:k==='color'?v.slice(1):v
  $('radius').value=$('size').value
  c.fixed=true
  redraw()
}
for(const k in limits){
  $(k).maxLength=limits[k]
  $(k).oninput=()=>{c[k]=$(k).value;redraw()}
}
$('motion').onchange=()=>{c.motion=$('motion').checked;redraw()}
$('ink').onchange=()=>{c.ink=$('ink').value==='1';redraw()}
$('wide').onclick=()=>{c.compact=false;paint()}
$('narrow').onclick=()=>{c.compact=true;paint()}
const origin=location.protocol==='file:'?'https://gitcommitcard.netlify.app':location.origin
const url=compact=>origin+'/api?'+params({...c,compact})
async function copy(value){
  try{await navigator.clipboard.writeText(value);notice('Copied to clipboard.')}
  catch{window.prompt('Copy this text',value)}
}
$('share').onclick=()=>{if(ensure())copy(origin+'/?'+params(c))}
$('get').onclick=()=>{
  if(!ensure())return
  $('feedback').textContent=ready?'':'Preview only. Check the live SVG before embedding.'
  const src=compact=>url(compact).replaceAll('&','&amp;')
  $('snippet').value=`<picture>
  <source media="(max-width: 700px)" srcset="${src(true)}">
  <img width="100%" alt="${c.user} — GitHub profile and projects" src="${src(false)}">
</picture>`
  $('open').href=url(c.compact)
  $('export').showModal()
}
$('close').onclick=()=>$('export').close()
$('copy').onclick=()=>copy($('snippet').value)
$('link').onclick=()=>copy(url(c.compact))
$('save').onclick=()=>{
  paint()
  const a=document.createElement('a')
  a.href=previous;a.download=c.user+'-profile.svg';a.click()
}
sync()
load(true)
