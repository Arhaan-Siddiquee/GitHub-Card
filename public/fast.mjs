import {userOK,repoOK,hex,clamp,read,planet} from './model.mjs'
import sample from './example.mjs'

const site='https://gitcommitcard.netlify.app'
const files='https://raw.githubusercontent.com/Arhaan-Siddiquee/GitHub-Card/main/public/galaxy'
export const stripOrder=[1,0,2,5,3,4]
export const slots=[0,1,5,2,4,3]
export function exampleMap(){
  const config=read(new URLSearchParams(),sample)
  const palette=['65adff','88daff','ffe169','34e3fc','ffe57c','ffd473']
  config.planets.forEach((p,i)=>{p.color=palette[i]})
  return config
}
const allowed=name=>repoOK.test(name)&&!/^\.{1,2}$/.test(name)
function tileURL(p,slot,strip=false){
  const original=exampleMap().planets[(strip?stripOrder:slots)[slot]]
  if(p&&['name','size','style','color'].every(k=>p[k]===original[k]))return files+'/'+(strip?'orbit-':'')+(slot+1)+'.svg?v='+(strip?3:2)
  const q=new URLSearchParams({slot:slot+1})
  if(strip)q.set('strip',1)
  if(p){
    q.set('name',p.name)
    if(hex.test(p.color))q.set('color',p.color)
    q.set('size',clamp(p.size,8,24))
    if(['ice','ring','sun','bands'].includes(p.style))q.set('style',p.style)
  }
  return site+'/tile?'+q.toString().replaceAll('&','&amp;')
}
function plain(s){
  return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replace(/([\\`*_[\]])/g,'\\$1')
}
export function fastEmbed(c,markdown='',liveId=''){
  if(!userOK.test(c.user)||!c.planets.length||c.planets.some(p=>!allowed(p.name)))throw Error('Choose at least one project and check each repository name.')
  const text=markdown.trim()||['### '+plain(c.name||c.user),plain(c.bio),plain(c.line),
    c.lately&&'**lately**\n'+c.lately.split('\n').filter(Boolean).map(s=>'- '+plain(s)).join('\n'),
    c.stack&&'**stack:** '+plain(c.stack),plain(c.note)].filter(Boolean).join('\n\n')
  if(/<\/?(?:table|tr|td)\b|<!--\s*orbit:split/i.test(text))throw Error('Remove nested layout tags before exporting.')
  const live=/^[a-f0-9]{40}$/.test(liveId)?['','[live map ↗]('+site+'/wall?live='+liveId+'&map=1)']:[]
  const map=tileRows(c)
  return ['<!-- orbit:split -->','<table><tr><td width="52%" valign="middle">','',text,'',
    '</td><td width="48%" valign="middle" align="center">'+map+'</td></tr></table>',
    ...live,'', '<!-- orbit:split-end -->'].join('\n')
}
function tileRows(c){
  const pieces=slots.map((index,slot)=>{
    const p=c.planets[index]
    const img='<img align="middle" width="50%" alt="'+(p?p.name:'')+'" src="'+tileURL(p,slot)+'">'
    return p?'<a href="https://github.com/'+c.user+'/'+p.name+'">'+img+'</a>':img
  })
  // Keep each pair adjacent. Even one space between half-width images wraps the row.
  return [0,2,4].map(i=>pieces[i]+pieces[i+1]).join('<br>')
}
// Existing profile owners can paste just this floating panel above their Markdown.
export function rightPanel(c){
  if(!userOK.test(c.user)||!c.planets.length||c.planets.some(p=>!allowed(p.name)))throw Error('Choose a valid project.')
  // GitHub adds 20px left padding to right-aligned images. At 49% width
  // each image floats onto its own line throughout the profile width range.
  return stripOrder.map((index,slot)=>{
    const p=c.planets[index]
    const img='<img align="right" width="49%" alt="'+(p?p.name:'')+'" src="'+tileURL(p,slot,true)+'">'
    return p?'<a href="https://github.com/'+c.user+'/'+p.name+'">'+img+'</a>':img
  }).join('')
}
export function splitNative(source){
  const file=source.trimStart().replaceAll('\r\n','\n')
  if(!file.startsWith('<!-- orbit:split -->'))return null
  const end='<!-- orbit:split-end -->',cut=file.indexOf(end)
  const start=file.indexOf('\n\n'), stop=file.indexOf('</td>')
  if(start<0||stop<=start||cut<=stop)return null
  return {intro:file.slice(start,stop).trim(),after:file.slice(cut+end.length).trimStart()}
}
export function installedMap(file,user){
  if(!splitNative(file))return null
  const map=file.slice(file.indexOf('</td>'),file.indexOf('<!-- orbit:split-end -->'))
  const planets=[]
  for(const m of map.matchAll(/<a href="https:\/\/github\.com\/([\w-]+)\/([\w.-]+)"><img [^>]*src="([^"]+)">/g)){
    if(m[1]!==user||!allowed(m[2]))continue
    const index=slots.findIndex((_,i)=>m[3].split('?')[0]===files+'/'+(i+1)+'.svg')
    const q=new URLSearchParams(m[3].split('?')[1]?.replaceAll('&amp;','&'))
    const slot=index>=0?index:Number(q.get('slot'))-1
    if(!Number.isInteger(slot)||slot<0||slot>5)continue
    const i=slots[slot],p=planet(m[2],i)
    if(index>=0)p.color=exampleMap().planets[i].color
    if(hex.test(q.get('color')))p.color=q.get('color')
    if(q.has('size'))p.size=clamp(q.get('size'),8,24)
    if(['ice','ring','bands','sun'].includes(q.get('style')))p.style=q.get('style')
    planets[i]=p
  }
  return planets.filter(Boolean)
}
