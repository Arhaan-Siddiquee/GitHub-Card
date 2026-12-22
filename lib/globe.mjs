import {clamp,hex,repoOK,userOK} from '../public/model.mjs'

const coords=[[188,115],[89,88],[134,89],[193,43],[206,50],[126,38]]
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
// Horizontal bands give each planet its own link without a bordered table.
export const cuts=[0,113,185,256,325,397,504]
const centers=[[390,70],[167,140],[485,212],[122,282],[424,351],[208,423]]
export function tile(slot,jpeg,p,strip=false){
  if(p&&!safe(p))throw Error('Invalid project')
  const [x,y]=strip?[centers[slot][0],centers[slot][1]-cuts[slot]]:coords[slot]
  const width=strip?600:300,height=strip?cuts[slot+1]-cuts[slot]:168
  const label=p?.name.length>18?p.name.slice(0,17)+'…':p?.name||''
  const tint=p?'#'+p.color:'#fff'
  const rad=strip?clamp(p?.size,8,24)*.44+4.5:clamp(p?.size,8,24)*.54+3.7
  const labelWidth=Math.min(268,Math.round(23+[...label].reduce((n,c)=>n+(/[ilj.-]/.test(c)?5.5:/[MW]/.test(c)?16:11.2),0)))
  const tx=clamp(x,labelWidth/2+6,width-6-labelWidth/2)-x
  const base=Math.round(rad+(strip?23:25))
  const ring=p?.style==='ring',bands=p?.style==='bands'
  const arc='M-1.95 0A1.95 .48 0 0 0 1.95 0'
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
  <defs>
    <radialGradient id="light"><stop stop-color="white"/><stop offset=".34" stop-color="${tint}" stop-opacity=".65"/><stop offset=".66" stop-color="${tint}" stop-opacity=".2"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient>
    <radialGradient id="orb" cx=".35" cy=".29" r=".77"><stop stop-color="#fff"/><stop offset=".31" stop-color="#fff" stop-opacity=".7"/><stop offset=".63" stop-color="${tint}" stop-opacity=".25"/><stop offset=".92" stop-color="#0b2262" stop-opacity=".54"/><stop offset="1" stop-color="white"/></radialGradient>
    <radialGradient id="veil"><stop stop-color="#020717" stop-opacity=".92"/><stop offset=".66" stop-color="#050a19" stop-opacity=".72"/><stop offset="1" stop-color="#070e20" stop-opacity="0"/></radialGradient>
    <clipPath id="round"><rect x="${-300*(slot%2)}" y="${-168*Math.floor(slot/2)}" width="600" height="504" rx="13"/></clipPath>
  </defs>
  <image width="${width}" height="${height}" preserveAspectRatio="none" ${strip?'':'clip-path="url(#round)"'} xlink:href="data:image/${strip?'webp':'jpeg'};base64,${jpeg}"/>
  ${p?`<g transform="translate(${x},${y})">
    <ellipse cx="${tx}" cy="${base-7}" rx="${labelWidth*.62}" ry="23" opacity="${strip?0:1}" fill="url(#veil)"/>
    <g transform="rotate(-24) scale(${rad})">
      <circle r="${strip?2.35:3.55}" fill="url(#light)"/>
      <circle r="1.66" stroke="${tint}" stroke-width=".065" stroke-opacity=".74" fill="${tint}" fill-opacity=".16"/>
      <circle r="1.92" stroke="${tint}" stroke-width=".035" opacity=".42" fill="none"/>
      ${ring?'<ellipse rx="1.95" ry=".48" stroke="#fff" stroke-width=".12" fill="none" opacity=".68"/>':''}
      <circle r="1" fill="${tint}"/><circle r="1" fill="url(#orb)" stroke="#fff" stroke-width=".055"/>
      ${bands?'<path d="M-.8 -.5Q0 -.15 .8 -.5M-.95 -.1Q0 .21 .95 -.1M-.86 .42Q0 .75 .86 .42" stroke="white" stroke-width=".11" opacity=".55" fill="none"/>':''}
      ${ring?'<path d="'+arc+'" fill="none" stroke="#fffef6" stroke-width=".13"/>':''}
    </g>
    <text x="${tx}" y="${base}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="18" font-weight="600" fill="#f5f9ff" stroke="#060d1c" stroke-width="${strip?3.5:2.6}" stroke-linejoin="round" paint-order="stroke">${label}</text>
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
