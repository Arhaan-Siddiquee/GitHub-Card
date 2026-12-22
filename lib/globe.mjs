import {clamp,hex,repoOK,userOK} from '../public/model.mjs'

const coords=[[142,97],[101,61],[99,99],[181,53],[175,94],[107,49]]
function safe(p){
  return !!p&&repoOK.test(p.name)&&!/^\.{1,2}$/.test(p.name)&&hex.test(p.color)
}
// Shared vector model. The HTML version places a native link and text around the globe.
function globe(p,index){
  const col='#'+p.color, sun=p.style==='sun', ring=p.style==='ring'
  const r=clamp(p.size,8,24)+5
  const id='s'+index
  return `<defs>
    <radialGradient id="${id}h"><stop stop-color="${col}" stop-opacity=".85"/><stop offset=".42" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}" cx=".23" cy=".17" r=".92"><stop stop-color="#fff"/><stop stop-color="${col}" offset=".46"/><stop stop-color="${sun?'#ff9822':'#172349'}" offset=".86"/><stop stop-color="${sun?'#ffe67e':'#080d1a'}" offset="1"/></radialGradient>
    <clipPath id="${id}c"><circle r="20"/></clipPath>
  </defs><g transform="scale(${r/20}) rotate(-22)">
    <circle r="54" fill="url(#${id}h)"/>
    ${ring?`<ellipse rx="39" ry="8" stroke="${col}" stroke-width="2.4" fill="none"/>`:`<circle r="26.5" fill="none" stroke="${col}" opacity=".44"/>`}
    <circle r="20" stroke="${col}" fill="url(#${id})"/>
    ${ring||p.style==='bands'?`<g clip-path="url(#${id}c)" stroke="#fff" opacity=".22" fill="none"><path d="M-23 -11Q0 -3 23 -11M-23 -6Q0 3 23 -6M-23 9Q0 18 23 9" stroke-width="3"/><path d="M-23 -3Q0 7 23 -3M-23 4Q0 13 23 4"/></g>`:''}
    ${ring?'<path d="M-39 0A39 8 0 0 0 39 0" fill="none" stroke="#fff5de" stroke-width="2.5"/>':''}
  </g>`
}
export function tile(slot,jpeg,p){
  const [cx,y]=coords[slot]
  if(p&&!safe(p))throw Error('Invalid project')
  const label=p?.name.length>17?p.name.slice(0,16)+'…':p?.name||''
  const width=Math.min(244,Math.round(22+[...label].reduce((n,c)=>n+(/[ilj.-]/.test(c)?5.8:/[MW]/.test(c)?16:11.2),0)))
  const x=clamp(cx,width/2+5,265-width/2)
  const base=clamp(p?.size,8,24)+31
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 270 180" width="270" height="180">
  <image width="270" height="180" preserveAspectRatio="none" xlink:href="data:image/jpeg;base64,${jpeg}"/>
  ${p?`<g transform="translate(${x},${y})">${globe(p,slot)}
    <rect x="${-width/2}" y="${base-20}" width="${width}" height="28" rx="7" fill="#05091a" opacity=".86"/>
    <text fill="#fff" y="${base}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="19" font-weight="600">${label}</text>
  </g>`:''}</svg>`
}
export function mapLinks(user,planets){
  if(!userOK.test(user))throw Error('Invalid username')
  const anchors=planets.filter(safe).slice(0,6).map((p,i)=>{
    const x=(clamp(p.x,601,994)-520)/5.6,y=clamp(p.y,52,431)/5.18
    const title=p.name.length>18?p.name.slice(0,17)+'…':p.name
    return `<a class="world" href="https://github.com/${user}/${p.name}" title="${p.name}" aria-label="${p.name}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%"><svg aria-hidden="true" viewBox="-60 -40 120 80" width="120" height="80">${globe(p,i)}</svg><span>${title}</span></a>`
  })
  return '<nav class="orbit-map" aria-label="Project repositories">'+anchors.join('\n')+'</nav>'
}
