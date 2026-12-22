export const owner = 'Arhaan-Siddiquee'
export const example = {
  user:owner, lc:'ArhaanSiddiquee', name:'arhaan siddiquee',
  bio:"cs undergrad at srmist ('27), building backend systems, developer tools, and interfaces.",
  line:"i build things across the stack, and i'll happily lose an evening to a leetcode hard.",
  lately:'building something, a tool or a magic potion\npoking at web3 and ML when something looks fun\nlooking for job I probably should',
  stack:'Go, C++, TypeScript, React, Next.js, MongoDB, MySQL, Docker',
  note:'open to SDE roles or something like that'
}
export const limits = {name:42,bio:125,line:110,lately:170,stack:90,note:60}
export const userOK = /^[a-zA-Z0-9-]{1,39}$/
export const lcOK = /^[\w-]{0,39}$/
export const repoOK = /^[\w.-]{1,100}$/
export const hex = /^[a-f0-9]{6}$/i
export const positions = [[661,148],[855,100],[982,211],[903,352],[744,410],[605,300]]
const colors = ['76bcff','a1eafa','ffe296','65efd8','ffb484','d8aeff']
export function planet(name,i) {
  const [x,y]=positions[i]
  return {name,x,y,color:colors[i],size:[14,18,12,16,13,12][i],style:['ice','ring','sun','bands','ice','ring'][i]}
}
export const clamp = (n,min,max) => Math.min(max,Math.max(min,Math.round(+n)||min))
export const clean = (s,n) => Array.from(String(s??'').replace(/[\u0000-\u0009\u000b-\u001f\u007f\ufffe\uffff]/g,' ')).slice(0,n).join('')
export function read(q,data={}) {
  const user=q.get('user')||owner
  const defaults=user.toLowerCase()===owner.toLowerCase()?example:{name:data.name||user,bio:data.bio||''}
  const cfg={user,lc:q.get('lc')??defaults.lc??'',motion:q.get('motion')!=='0',
    ink:q.get('ink')==='1',compact:q.get('layout')==='compact',fixed:q.has('p')}
  for(const [key,max] of Object.entries(limits)) cfg[key]=clean(q.get(key)??defaults[key],max)
  if(!cfg.fixed) cfg.planets=(data.pins?.length?data.pins:data.repos||[]).slice(0,6).map(planet)
  else cfg.planets=q.getAll('p').slice(0,6).flatMap((s,i)=>{
    const [name,color,size,style,x,y]=s.split(',')
    if(!repoOK.test(name))return []
    const p=planet(name,i)
    return [{name,color:hex.test(color)?color:p.color,size:clamp(size||p.size,8,24),
      style:['ring','ice','sun','bands'].includes(style)?style:p.style,
      x:clamp(x||p.x,601,994),y:clamp(y||p.y,48,431)}]
  })
  return cfg
}
export function params(c) {
  const q=new URLSearchParams({card:'atlas',user:c.user})
  const defaults=c.user.toLowerCase()===owner.toLowerCase()?example:{}
  for(const key of ['lc',...Object.keys(limits)]) {
    if(c[key]!==defaults[key] && (c[key] || defaults[key] || ['name','bio'].includes(key)))q.set(key,c[key])
  }
  if(!c.motion)q.set('motion','0')
  if(c.ink)q.set('ink','1')
  if(c.compact)q.set('layout','compact')
  if(c.fixed){
    if(!c.planets.length)q.set('p','')
    for(const p of c.planets)q.append('p',[p.name,p.color,p.size,p.style,p.x,p.y].join(','))
  }
  return q
}
