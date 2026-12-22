import {fastEmbed,rightPanel} from './fast.mjs'
import {planetEmbed} from './projects.mjs'
import {render} from './card.mjs'
import {read,params,owner,userOK,lcOK,repoOK,planet,limits,positions,clamp} from './model.mjs'
import sample from './example.mjs'
const $=id=>document.getElementById(id)
import {connect,recent} from './live.mjs'
import {bioBlock} from './readme.mjs'
const request=new URLSearchParams(location.search)
const setupProfile=request.get('setup')==='profile'
const editorId=request.get('edit')
let live=null,booting=true,initial=request,source='studio'
function status(message,error=false){
  $('syncState').textContent=message
  $('syncState').dataset.error=String(error)
  $('retry').hidden=!error||!live
}
const settings=()=>{
  const q=params({...c,compact:false})
  if(source!=='studio')q.set('source',source)
  return q.toString()
}
const view=()=>source==='readme'&&data.readme?{...c,...data.readme}:c
function updateSource(){
  $('source').value=source
  const file=source==='readme',side=source==='side'
  const synced=file&&(data.readme||data.markdown)
  $('explain').textContent=side?'Keep your existing Markdown. Replace only the old card image. GitHub displays the text beside it.':
    file?(synced?(data.markdown?'Free-form Markdown loaded. Use View SVG in Get card for exact typography. This studio preview shows the planet layout.':'Using the orbit:bio block in your public README. Edit that block on GitHub to update the image.'):
      'Get card includes a hidden Markdown block. Edit that block in README.md to update the text over the galaxy. Keep clickable links below the image.'):
    'Edit the Bio tab here. Your saved text appears inside the card.'
  $('bioHelp').textContent=synced||side?'Edit your text in README.md. Switch to Editor to write it here.':file?'Set the starting text here. Your README block takes priority once published.':''
  for(const k in limits){
    $(k).disabled=!!synced||side
    $(k).value=view()[k]
  }
  $('wide').disabled=$('narrow').disabled=side
}
$('source').onchange=()=>{source=$('source').value;updateSource();paint()}
if(!userOK.test(initial.get('user')||''))initial.set('user',owner)
let data=initial.get('user')===owner?sample:{}, c=read(initial,data),selected=0,ready=false
let svg,previous,frame,timer
function paint(){
  $('wall').href='/wall?'+new URLSearchParams(live?{live:live.id}:{user:c.user})
  const side=source==='side'
  svg=render({...view(),side},data)
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
  $('preview').src=url
  if(previous)URL.revokeObjectURL(previous)
  previous=url
  $('art').classList.toggle('phone',c.compact&&!side)
  $('art').classList.toggle('side',side)
  $('wide').setAttribute('aria-pressed',!c.compact)
  $('narrow').setAttribute('aria-pressed',c.compact)
  for(const [i,p] of c.planets.entries()){
    const h=$('handles').children[i]
    h.style.left=(side||c.compact?(p.x-520)/560:p.x/1080)*100+'%'
    h.style.top=(side?p.y/722:c.compact?(p.y+540)/1262:p.y/652)*100+'%'
    h.setAttribute('aria-label','Move '+p.name)
    const b=$('slots').children[i]
    b.lastChild.textContent=p.name
    b.firstChild.style.background='#'+p.color
  }
  if(booting)return
  if(live){live.update(settings());return}
  if(setupProfile||request.has('example')&&$('export').open)return
  clearTimeout(paint.pending)
  if(location.protocol.startsWith('http'))paint.pending=setTimeout(()=>{
    try{history.replaceState(null,'','?'+settings()+(c.compact?'&layout=compact':''))}catch{}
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
      const scale=(source==='side'||c.compact?560:1080)/$('art').getBoundingClientRect().width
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
  updateSource()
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
    const res=await fetch('/api?'+new URLSearchParams({card:'data',user,lc,text:'readme',...(setupProfile?{setup:'profile'}:{})}),{signal:AbortSignal.timeout(12000)})
    const result=await res.json()
    if(!res.ok||!Array.isArray(result.repos))throw Error()
    const next=user!==c.user||!live&&first&&!initial.has('name')&&!initial.has('bio')&&user!==owner
    data=result
    if(result.markdown||setupProfile)$('flex').checked=true
    if(result.draft)result.markdown=result.draft.intro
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
  }finally{$('load').disabled=false;if(setupProfile)$('share').disabled=$('get').disabled=false}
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
function url(compact){
  const q=live?new URLSearchParams({live:live.id}):params({...c,compact:false})
  if(source==='side')q.set('layout','side')
  else if(compact)q.set('layout','compact')
  if(!live&&source==='readme')q.set('text','readme')
  if(source==='readme'&&$('flex').checked)q.set('text','markdown')
  return origin+'/api?'+q
}
async function copy(value){
  try{await navigator.clipboard.writeText(value);notice('Copied to clipboard.')}
  catch{window.prompt('Copy this text',value)}
}
function activate(){
  clearTimeout(paint.pending)
  history.replaceState(null,'','/?edit='+live.id)
  $('wall').href='/wall?live='+live.id
  $('resume').hidden=false
  $('resume').textContent='New draft ↗'
  $('resume').href='/?draft=1'
  $('share').textContent='Private link'
  $('livehelp').textContent='Autosave is on. Save your private edit link. Changing between native and full-width layouts requires changing the embed.'
  $('user').readOnly=true
  status('Saved · live')
}
async function startLive(){
  if(!ensure()||booting)return
  if(live){$('format').value='svg';exportCard();return}
  $('share').disabled=$('enable').disabled=true
  try{
    status('Creating live link…')
    live=await connect({query:settings()},status)
    activate()
    $('format').value='svg'
    live.update(settings())
    exportCard()
  }catch(err){
    status(err.message,true)
    notice(err.message)
  }finally{$('share').disabled=$('enable').disabled=false}
}
$('share').onclick=$('enable').onclick=startLive
$('private').onclick=()=>{if(live)copy(live.privateURL())}
$('retry').onclick=()=>live?.flush()
const planetDemo='https://github.com/Arhaan-Siddiquee/GitHub-Card/blob/main/public/planets.md'
let exportRevision=0,template=''
async function exportCard(example=false){
  if(example!==true&&!ensure())return
  const revision=++exportRevision
  const format=$('format').value
  const planets=format==='mermaid'
  const right=format==='right'
  const fast=right||format==='fast'
  $('download').hidden=!fast
  $('download').disabled=true
  $('copy').disabled=false
  $('open').textContent=planets?'See GitHub example ↗':'View SVG ↗'
  $('link').hidden=planets||fast
  if(fast){
    for(const id of ['flexChoice','privateBox','enable'])$(id).hidden=true
    $('open').textContent='GitHub example ↗'
    $('open').href=planetDemo.replace('planets.md',right?'example-right.md':'fast.md')
    $('feedback').textContent=''
    const complete=!right&&(example===true||!!(source==='readme'&&setupProfile&&data.draft))
    $('instructions').textContent=right?'Paste the block above your bio with a blank line after it, or replace just your old right-aligned picture. Keep your text and links.':complete?'This file includes your introduction, six image slots and the sections below. Review it before replacing your README.':'Replace your intro and old card with this block. Keep contacts and portfolio links below it. You can edit the bio as normal Markdown.'
    $('exportHint').textContent='Each planet links to its repository. Keep the images together. Copy again after changing repositories or styling.'
    $('copy').disabled=true
    $('copy').textContent=right?'Copy galaxy':complete?'Copy full README':'Copy README'
    $('snippet').value=''
    if(!$('export').open)$('export').showModal()
    try{
      let output
      if(example===true){
        const res=await fetch(right?'./right.md':'./fast.md',{signal:AbortSignal.timeout(8000)})
        if(!res.ok)throw Error('Could not load the example. Open GitHub example and choose Code.')
        output=await res.text()
        if(!output.startsWith(right?'<table align="right">':'<!-- orbit:split -->'))throw Error('Example unavailable. Open GitHub example and choose Code.')
      }else{
        output=right?rightPanel(view()):fastEmbed(view(),source==='readme'?data.markdown:'',live?.id)
        if(complete)output+='\n\n'+data.draft.after
      }
      if(revision!==exportRevision)return
      $('snippet').value=output
      $('copy').disabled=$('download').disabled=false
    }catch(err){
      if(revision===exportRevision)$('feedback').textContent=err.message
    }
    return
  }
  if(planets){
    for(const id of ['flexChoice','privateBox','enable'])$(id).hidden=true
    $('open').href=planetDemo
    $('copy').disabled=true
    $('feedback').textContent=''
    $('instructions').textContent=example===true?'This complete profile includes Arhaan’s six projects, contacts and portfolio. Replace the old file once.':'Copy this block over your old intro. Keep your contact links and portfolio below it. Repository names, positions and colors come from the studio.'
    $('exportHint').textContent='This is a Markdown snapshot. Recopy after changing the map. GitHub’s editor preview can hang on Mermaid. Open the saved file to check it.'
    $('snippet').value=''
    $('copy').textContent=example===true?'Copy full README':'Copy README'
    if(!$('export').open)$('export').showModal()
    try{
      if(!template){
        const response=await fetch('./planets.md',{signal:AbortSignal.timeout(12000)})
        if(!response.ok)throw Error('Could not load the planet template.')
        const content=await response.text()
        if(!content.startsWith('```mermaid'))throw Error('The planet template is unavailable.')
        template=content
      }
      if(revision!==exportRevision)return
      $('snippet').value=example===true?template:planetEmbed(template,view(),source==='readme'?data.markdown:'')
      $('copy').disabled=false
    }catch(err){
      if(revision===exportRevision)$('feedback').textContent=err.message
    }
    return
  }
  const file=source==='readme',side=source==='side'
  $('flexChoice').hidden=!file
  const flex=file&&$('flex').checked
  $('privateBox').hidden=!live
  $('enable').hidden=!!live
  $('feedback').textContent=ready?'':'Preview only. Check the live SVG before embedding.'
  $('instructions').textContent=side?'Replace your old card image with this tag. Keep all existing Markdown text.':
    file?'Replace the intro and old picture with this block once. Edit the text inside the comment in README.md. Keep your clickable contact links underneath.':
    'Paste this picture into your profile README. Keep clickable contacts underneath.'
  if(flex)$('instructions').textContent='Replace the original intro and picture once. Write your Markdown inside the comment. GitHub displays one image after you commit. Keep clickable links below it.'
  const src=compact=>url(compact).replaceAll('&','&amp;')
  const image=`<picture>
  <source media="(max-width: 700px)" srcset="${src(true)}">
  <img width="100%" alt="${c.user} — GitHub profile and projects" src="${src(false)}">
</picture>`
  $('snippet').value=side?`<img align="right" width="410" alt="${c.user} projects and languages" src="${src(false)}">`:
    (file?bioBlock(view())+'\n\n':'')+image
  if(flex){
    const wall=$('wall').href.replaceAll('&','&amp;')
    const block=data.markdown?'<!-- orbit:markdown\n'+data.markdown+'\n-->':bioBlock(view()).replace('orbit:bio','orbit:markdown')
    $('snippet').value=block+'\n\n<a href="'+wall+'">\n'+image+'\n</a>'
  }
  const complete=!!(setupProfile&&flex&&data.draft&&live)
  $('copy').textContent=complete?'Copy full README':'Copy README'
  if(complete){
    $('snippet').value+='\n\n'+data.draft.after
    $('instructions').textContent='Review the complete file below. Replace your profile README once. Edit the intro between the comment markers on GitHub and the planets here.'
  }else if(setupProfile&&flex&&!data.draft){
    $('instructions').textContent='Intro only. I could not safely separate the original sections. Keep the rest of your README below this snippet.'
  }
  $('exportHint').textContent=live?'Public URL stays the same. GitHub may cache the image. Only share public information.':
    'This is a snapshot link. Create a live link before copying to enable autosave.'
  $('open').href=url(c.compact)
  if(!$('export').open)$('export').showModal()
}
$('format').onchange=()=>exportCard()
$('flex').onchange=exportCard
$('get').onclick=exportCard
$('close').onclick=()=>$('export').close()
$('copy').onclick=()=>{
  $('snippet').select()
  copy($('snippet').value)
}
$('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([$('snippet').value],{type:'text/markdown;charset=utf-8'}))
  a.download=$('format').value==='right'?'galaxy.md':'README.md'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('link').onclick=()=>copy(url(c.compact))
$('save').onclick=()=>{
  paint()
  const a=document.createElement('a')
  a.href=previous;a.download=c.user+'-profile.svg';a.click()
}
async function boot(){
  if(setupProfile){
    $('share').disabled=$('get').disabled=true
    $('livehelp').textContent='Choose Create live link to make your own copy. Your profile will stay unchanged until you paste and commit the README.'
  }
  if(editorId){
    const key=new URLSearchParams(location.hash.slice(1)).get('key')
    history.replaceState(null,'',location.pathname+location.search)
    try{
      live=await connect({id:editorId,key},status)
      initial=new URLSearchParams(live.query)
      data=initial.get('user')===owner?sample:{}
      c=read(initial,data)
      activate()
    }catch(err){
      status(err.message,true)
      $('livehelp').textContent='This draft is disconnected. Reload with your private link to edit the live card.'
      history.replaceState(null,'','/?draft=1')
    }
  }
  if(!live&&recent()){
    $('resume').hidden=false
    $('resume').href='/?edit='+encodeURIComponent(recent())
  }
  source=['readme','side','studio'].includes(initial.get('source'))?initial.get('source'):
    live||initial.has('card')?'studio':'readme'
  sync()
  booting=false
  paint()
  const loading=load(true)
  if((setupProfile||editorId)&&!request.has('example'))$('format').value='svg'
  if(['planets','fast','right'].includes(request.get('example'))&&!editorId){
    clearTimeout(paint.pending)
    $('format').value=request.get('example')==='planets'?'mermaid':request.get('example')
    exportCard(true)
  }
  await loading
}
window.addEventListener('beforeunload',e=>{
  if(live?.pending()){e.preventDefault();e.returnValue=''}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)live?.flush()})
boot()
