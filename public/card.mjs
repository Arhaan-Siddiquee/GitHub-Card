import sky from './sky.mjs'
import {clean} from './model.mjs'
const esc = s => clean(s,500).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const mono = "Consolas,'Liberation Mono',monospace"
const serif = "Georgia,'Times New Roman',serif"
const text=(x,y,s,size=19,attr='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attr}>${esc(s)}</text>`
const small=(x,y,s,extra='')=>text(x,y,s,13,`font-family="${mono}" letter-spacing="1.6" ${extra}`)
const units=s=>Array.from(s).reduce((a,c)=>a+(/[MW@%]/.test(c)?.92:/[ilj.,!' |:]/.test(c)?.29:/[A-Z]/.test(c)?.7:c.codePointAt(0)>255?1:.56),0)
function fit(s,width,size){
  return units(s)*size>width?`textLength="${width}" lengthAdjust="spacingAndGlyphs"`:''
}
function lines(s,width,limit){
  const out=[]
  let line=''
  for(const word of s.trim().split(/\s+/)){
    if(line&&units(line+' '+word)>width){out.push(line);line=''}
    line+=(line?' ':'')+word
  }
  if(line)out.push(line)
  if(out.length>limit)out.splice(limit-1,Infinity,out.slice(limit-1).join(' '))
  return out
}
function intro(c){
  let y=68
  let out=text(36,y,c.name||c.user,39,`font-weight="600" letter-spacing="-1.4" ${fit(c.name||c.user,454,39)}`)
  y+=45
  for(const s of [c.bio,c.line]){
    if(!s.trim())continue
    for(const l of lines(s,24.4,3)){
      out+=text(37,y,l,18.5,fit(l,454,18.5))
      y+=25
    }
    y+=13
  }
  if(c.lately.trim()){
    out+=small(37,y+2,'LATELY','fill="#b8caff"')
    y+=28
    for(const l of c.lately.split('\n').map(l=>l.trim()).filter(Boolean).slice(0,3)){
      out+=`<circle cx="41" cy="${y-6}" r="2.7" fill="#c5d8ff"/>`+text(55,y,l,17.5,fit(l,435,17.5))
      y+=26
    }
    y+=15
  }
  let x=37
  if(c.stack.trim()){
    for(const t of c.stack.split(',').map(s=>s.trim()).filter(Boolean).slice(0,12)){
      const w=Math.min(445,Array.from(t).length*9.1+19)
      if(x+w>492){x=37;y+=32}
      if(y>485)break
      out+=`<rect x="${x}" y="${y-17}" width="${w}" height="25" rx="5" fill="#e6eeff" fill-opacity=".1" stroke="#dbeaff" stroke-opacity=".16"/>`+text(x+9,y+1,t,15,`font-family="${mono}" ${w===445?'textLength="426" lengthAdjust="spacingAndGlyphs"':''}`)
      x+=w+7
    }
    y+=47
  }
  if(c.note)out+=text(37,Math.min(y,532),c.note,19,`font-family="${serif}" font-style="italic" fill="#f4e6d9" ${fit(c.note,455,19)}`)
  return out
}
function world(p,i){
  const r=p.size, col='#'+p.color, ring=p.style==='ring', sun=p.style==='sun'
  const title=Array.from(p.name).length>21?clean(p.name,20)+'…':p.name
  const labelWidth=Math.min(155,Math.max(38,units(title)*16.3+12))
  const band=p.style==='bands'||ring
  const ringAttr=`rx="${r*1.92}" ry="${r*.43}" transform="rotate(-22)" fill="none" stroke="${col}" stroke-width="2.8"`
  return `<g transform="translate(${p.x} ${p.y})"><title>${esc(p.name)}</title>
    <defs>
      <radialGradient id="halo${i}"><stop stop-color="${col}" stop-opacity=".85"/><stop offset=".4" stop-color="${col}" stop-opacity=".24"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
      <radialGradient id="sphere${i}" cx=".28" cy=".24" r=".84"><stop stop-color="#fff"/><stop offset=".38" stop-color="${col}"/><stop offset=".83" stop-color="${sun?col:'#192342'}"/><stop offset="1" stop-color="${sun?'#ffeba4':'#060919'}"/></radialGradient>
      <clipPath id="clip${i}"><circle r="${r}"/></clipPath>
    </defs>
    <g class="float" style="animation-delay:-${i*1.6}s">
      <circle r="${r*3.5}" fill="url(#halo${i})" class="pulse"/>
      ${ring?`<ellipse ${ringAttr} opacity=".76"/>`:`<circle r="${r+8}" stroke="${col}" opacity=".37" fill="none"/>`}
      <circle r="${r}" fill="url(#sphere${i})" stroke="${col}"/>
      ${band?`<g clip-path="url(#clip${i})"><path transform="rotate(-22) scale(${r/20})" d="M-23 -15Q0 -5 23 -15M-22 -9Q0 1 22 -9M-22 7Q0 15 22 7M-22 11Q0 22 22 11" fill="none" stroke="#fff" stroke-width="2.3" opacity=".23"/></g>`:''}
      ${ring?`<path transform="rotate(-22) scale(${r})" d="M-1.92 0A1.92 .43 0 0 0 1.92 0" stroke="#fff1dd" stroke-width=".1" fill="none"/>`:''}
    </g>
    <rect x="${-labelWidth/2}" y="${r+10}" width="${labelWidth}" height="23" rx="7" fill="#030717" opacity=".69"/>
    ${text(0,r+27,title,15.5,`font-weight="600" text-anchor="middle" ${fit(title,140,16.3)}`)}
  </g>`
}
function swatches(c,data){
  const dark=c.ink, ink=dark?'#efece1':'#201f1e', bg=dark?'#17181b':'#f1eee6'
  const inks=['#467bdc','#e35734','#c39421','#41836f']
  const marks=['<path d="M0 0V8" stroke-width="4"/>','<circle cx="3" cy="3" r="1.3"/>','<path d="M0 3H6M3 0V6" stroke-width="1.7"/>','<path d="M0 0L6 6M0 6L6 0" stroke-width="1.3"/>']
  const langs=data.langs||[]
  const width=c.compact?560:1080, cols=c.compact?2:4, dx=c.compact?268:221
  let out=`<rect width="${width}" height="${c.compact?162:92}" fill="${bg}"/><g fill="${ink}">`
  if(!c.compact)out+=small(32,34,'CODE BYTES')+text(31,66,'Languages',26,`font-family="${serif}" font-style="italic"`)
  if(!langs.length)out+=text(c.compact?32:218,53,'No public language data available',17)
  langs.slice(0,4).forEach(({name,pct},i)=>{
    const x=(c.compact?19:190)+dx*(i%cols),y=c.compact?13+76*Math.floor(i/2):16
    const label=clean(name,17)
    out+=`<g transform="translate(${x} ${y})">
      <pattern id="print${i}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(${i?0:35})" stroke="${inks[i]}" fill="${inks[i]}">${marks[i]}</pattern>
      <path d="M0 0V60" stroke="${ink}" opacity=".22"/>
      <rect x="20" y="7" width="46" height="46" rx="${i===1?23:0}" fill="url(#print${i})"/>
      ${text(82,23,label,16,`font-weight="600" ${fit(label,dx-94,16)}`)}
      ${text(82,51,pct+'%',25,`font-family="${serif}"`)}
    </g>`
  })
  return out+'</g>'
}
export function render(c,data,cover=null){
  const bottom=cover?.bottom??(c.compact?540:560)
  const side=!!c.side, mob=c.compact||side,w=mob?560:1080,h=side?722:mob?bottom+722:bottom+92
  const stats=[[data.commits,'commits'],[data.count,'public repos'],[data.solved,'solved']].filter(([v])=>v!=null).map(([v,label])=>Number(v).toLocaleString('en-US')+' '+label).join('   ·   ')
  const scene=c.overlay?'':`<image width="1080" height="560" preserveAspectRatio="none" xlink:href="${sky}"/>`
  const noise=Array.from({length:32},(_,i)=>`<circle cx="${(53+i*163)%1074}" cy="${(17+i*i*23)%510}" r="${i%4===0?1.65:1}" class="spark" style="animation-delay:-${i*.42}s"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial,Helvetica,sans-serif" fill="#f8f9ff" role="img">
    <title>${esc(c.name||c.user)} — GitHub profile</title>
    <desc>${esc(cover?.description||[...(side?[]:[c.bio,c.line,c.lately,c.stack,c.note]),...c.planets.map(p=>p.name),stats].join(' '))}</desc>
    <style>
      ${c.motion?`@keyframes rise{50%{transform:translateY(-4px)}}@keyframes shine{50%{opacity:.24}}@keyframes fall{0%,74%{opacity:0;transform:translate(0,0)}76%{opacity:1}87%,100%{opacity:0;transform:translate(-185px,94px)}}
      .float{animation:rise 7s ease-in-out infinite}.pulse,.spark{animation:shine 4.8s ease-in-out infinite}.comet{animation:fall 12s linear infinite}
      @media(prefers-reduced-motion:reduce){*{animation:none!important}}`:''}
    </style>
    <defs>
      <g id="photo">${scene}</g>
      <linearGradient id="shade"><stop stop-color="#05081a" stop-opacity=".42"/><stop offset=".43" stop-color="#04071b" stop-opacity=".38"/><stop offset=".62" stop-color="#05081a" stop-opacity="0"/></linearGradient>
      <linearGradient id="tail"><stop stop-color="#d9faff"/><stop offset="1" stop-color="#759cff" stop-opacity="0"/></linearGradient>
      <linearGradient id="fade" x2="0" y2="1"><stop stop-color="#050817" stop-opacity="0"/><stop offset="1" stop-color="#050817"/></linearGradient>
    </defs>
    ${c.overlay?'':'<rect width="100%" height="100%" fill="#050817"/>'}
    ${side?'':'<use xlink:href="#photo"/><rect width="1080" height="560" fill="url(#shade)"/>'}
    ${!side&&(mob||bottom>560)?`<rect y="${Math.min(bottom,560)-140}" width="1080" height="140" fill="url(#fade)"/>`:''}
    <g transform="translate(${mob?14:0} 0)">${side?'':cover?.draw||intro(c)}</g>
    <g transform="translate(${side?'-520 0':mob?'-520 '+bottom:'0 0'})">
      ${mob&&!c.overlay?'<use xlink:href="#photo"/><rect width="1080" height="100" transform="translate(1080 100) rotate(180)" fill="url(#fade)"/>':''}
      ${noise}
      <path class="comet" opacity="0" stroke="url(#tail)" stroke-width="2" d="M975 25l92 -47"/>
      ${c.planets.map(world).join('')}
      ${text(795,525,stats,18,`text-anchor="middle" fill="#e6ebff" font-weight="500" xml:space="preserve" ${fit(stats,494,18)}`)}
    </g>
    <g transform="translate(0 ${h-(mob?162:92)})">${swatches({...c,compact:mob},data)}</g>
  </svg>`
}
