import {readFile} from 'node:fs/promises'
import {tile} from '../../lib/globe.mjs'
import {read} from '../../public/model.mjs'

const sky=new Map()
async function fragment(n){
  if(!sky.has(n)){
    const original=await readFile('public/galaxy/'+n+'.svg','utf8')
    const jpeg=/data:image\/(?:jpeg|webp);base64,([^"]+)/.exec(original)?.[1]
    if(!jpeg)throw Error('No background available')
    sky.set(n,jpeg)
  }
  return sky.get(n)
}
export default async req=>{
  const q=new URL(req.url).searchParams,n=Number(q.get('slot'))
  if(!Number.isInteger(n)||n<1||n>6)return new Response('Unknown tile',{status:400})
  const name=q.get('name')
  if(name&&(!/^[\w.-]{1,100}$/.test(name)||/^\.{1,2}$/.test(name)))return new Response('Invalid name',{status:400})
  const data=[name,q.get('color'),q.get('size'),q.get('style')].join(',')
  const p=name?read(new URLSearchParams({p:data})).planets[0]:null
  const strip=q.get('strip')==='1'
  const svg=tile(n-1,await fragment(strip?'orbit-'+n:n),p,strip)
  return new Response(svg,{headers:{'Content-Type':'image/svg+xml; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; img-src data:",'X-Content-Type-Options':'nosniff',
    'Cache-Control':'public, max-age=86400, stale-while-revalidate=604800'}})
}
export const config={path:'/tile',rateLimit:{windowLimit:240,windowSize:60,aggregateBy:['ip','domain']}}
