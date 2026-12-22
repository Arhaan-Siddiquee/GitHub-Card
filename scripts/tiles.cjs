// Offline atlas build. Draw the entire sky once so both sides of every cut line up.
const sharp=require('sharp')
const fs=require('node:fs/promises')
const width=600,height=504,scale=2
const tracks=[
  ['#95d9ff','M188 115C248 80 334 75 389 88C475 106 513 157 493 211C456 322 272 364 134 339C-6 313 53 191 188 115Z'],
  ['#ffda88','M134 257C171 181 324 134 419 147C477 155 505 176 493 211C461 294 226 346 149 304Q118 289 134 257Z'],
  ['#81c9ff','M206 386C289 401 363 398 426 374C556 319 601 169 524 130C458 96 287 132 203 188C72 274 75 373 206 386Z']
]
const lines=[
  [[52,172],[82,128],[78,67],[114,45],[165,58],[204,37],[238,49],[271,31],[308,32]],
  [[78,67],[131,83],[165,58],[188,115],[236,97],[238,49]],
  [[389,88],[444,61],[475,75],[510,43],[553,62],[568,91]],
  [[444,61],[426,30],[392,21]],
  [[39,370],[80,357],[95,384],[150,410],[168,465],[235,480],[267,454],[310,470]],
  [[95,384],[88,423],[150,410],[206,386]],
  [[426,374],[498,341],[554,307],[567,350],[535,384],[554,421]],
  [[387,436],[442,457],[470,433],[520,453],[554,421],[585,435]],
  [[442,457],[433,419],[470,433]]
]
function atlas(strip=false){
  let seed=1731
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
  let content=''
  for(const [i,[ink,pathData]] of tracks.entries()){
    const d=strip?[
      'M167 140C229 91 330 56 390 70C459 86 520 154 485 212C425 317 248 365 122 331C32 306 54 228 167 140Z',
      'M122 282C125 206 294 126 413 146C474 156 502 180 485 212C439 290 259 348 149 315Q122 306 122 282Z',
      'M208 423C276 423 354 397 424 351C564 268 592 161 518 126C454 96 289 127 193 195C54 302 91 423 208 423Z'
    ][i]:pathData
    const path=(w,a,extra='')=>'<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-width="'+w+'" opacity="'+a+'" '+extra+'/>'
    content+=path(7,.045)+path(3,.13)+path(1.05,i===1?.93:.74)+path(.8,.46,'transform="translate(1 4)" stroke-dasharray="1 6"')
  }
  const star=(x,y,r,color='#d7edff')=>{
    const ray=r>1.65?'<path d="M-7 0L0 -.55L7 0L0 .55ZM0 -8L.5 0L0 8L-.5 0Z" fill="#ebf9ff" opacity=".8"/>':''
    return '<g transform="translate('+x+' '+y+')"><circle r="'+r*4.6+'" fill="url(#aura)"/><circle r="'+r+'" fill="'+color+'"/>'+ray+'</g>'
  }
  const stars=new Set()
  for(const line of lines){
    const points=strip?line.map(([x,y])=>({188:[167,140],389:[390,70],426:y===374?[424,351]:[x,y],206:[208,423]})[x]||[x,y]):line
    content+='<polyline stroke="#92b7ee" stroke-width=".8" opacity=".44" fill="none" points="'+points.join(' ')+'"/>'
    for(const [x,y] of points)if(!stars.has(x+','+y)){
      stars.add(x+','+y)
      content+=star(x,y,.65+rand()*1.35)
    }
  }
  for(let i=0;i<270;i++)content+=star(rand()*width,rand()*height,.24+rand()**4*1.12,rand()<.12?'#ffe9ae':'#fff')
  for(const [x,y] of [[76,458],[515,115],[291,56]])content+='<g transform="translate('+x+' '+y+') rotate(-34)"><path d="M0 0L87 -1L87 1Z" fill="url(#tail)"/><path d="M0 0L65 0" stroke="url(#tail)" stroke-width="1.6"/></g>'+star(x,y,2.4)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width*scale}" height="${height*scale}" viewBox="0 0 600 504">
    <defs>
      <radialGradient id="aura"><stop stop-color="#f1faff"/><stop offset=".23" stop-color="#91ccff" stop-opacity=".45"/><stop offset="1" stop-color="#5090ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="tail"><stop stop-color="white"/><stop offset="1" stop-color="#92c8ff" stop-opacity="0"/></linearGradient>
      <radialGradient id="edge"><stop stop-color="#0a1020" stop-opacity="0"/><stop offset=".59" stop-color="#050c22" stop-opacity=".23"/><stop offset="1" stop-color="#060c1a" stop-opacity=".62"/></radialGradient>
    </defs><rect width="600" height="504" fill="url(#edge)" opacity="${strip?0:1}"/>${content}</svg>`)
}
async function floating(data,map){
  const {cuts,tile}=await import('../lib/globe.mjs')
  const {stripOrder}=await import('../public/fast.mjs')
  const w=width*scale,h=height*scale
  const pixels=await sharp(data).extract({left:702,top:0,width:790,height:840})
    .resize(w,h,{fit:'fill'}).modulate({saturation:1.22}).ensureAlpha().raw().toBuffer()
  // Feather the tilted disc, retaining bright spiral arms beyond the core.
  const smooth=v=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,dx=x/scale-303,dy=y/scale-245
    const distance=Math.hypot((.925*dx-.38*dy)/308,(.38*dx+.925*dy)/173)
    const light=smooth((pixels[i+1]-28)/95)
    const fade=smooth((1.13-distance)/.71)
    const edge=smooth(Math.min(x,w-1-x,y,h-1-y)/(scale*64))
    pixels[i+3]=Math.round(255*edge*Math.max(fade,.9*light*smooth((1.28-distance)/.33)))
  }
  const canvas=await sharp(pixels,{raw:{width:w,height:h,channels:4}})
    .composite([{input:atlas(true)}]).png().toBuffer()
  for(const [i,index] of stripOrder.entries()){
    const band=await sharp(canvas).extract({left:0,top:cuts[i]*scale,width:w,height:(cuts[i+1]-cuts[i])*scale})
      .resize(900).webp({quality:82,alphaQuality:74,effort:5}).toBuffer()
    await fs.writeFile('public/galaxy/orbit-'+(i+1)+'.svg',tile(i,band.toString('base64'),map.planets[index],true))
  }
}
async function build(){
  const {default:sky}=await import('../public/sky.mjs')
  const {exampleMap,slots}=await import('../public/fast.mjs')
  const {tile}=await import('../lib/globe.mjs')
  const data=Buffer.from(sky.split(',')[1],'base64')
  const map=exampleMap()
  await floating(data,map)
  if(process.argv.includes('--right-only'))return
  const canvas=await sharp(data).extract({left:702,top:0,width:790,height:840})
    .resize(width*scale,height*scale,{fit:'fill'}).modulate({saturation:1.13})
    .composite([{input:atlas()}]).png().toBuffer()
  for(const [i,index] of slots.entries()){
    const w=width*scale/2,h=height*scale/3
    const jpg=await sharp(canvas).extract({left:(i%2)*w,top:Math.floor(i/2)*h,width:w,height:h})
      .jpeg({quality:83,mozjpeg:true}).toBuffer()
    await fs.writeFile('public/galaxy/'+(i+1)+'.svg',tile(i,jpg.toString('base64'),map.planets[index]))
  }
}
build().catch(err=>{console.error(err);process.exitCode=1})
