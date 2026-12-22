import {createHash} from 'node:crypto'
import {read, params, userOK, lcOK} from '../public/model.mjs'

export async function liveStore(){
  const {getStore}=await import('@netlify/blobs')
  return getStore({name:'orbit-cards-v1',consistency:'strong'})
}
export const validId = id=>/^[a-f0-9]{40}$/.test(id)
const reply=(status,body)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})

// The public ID is derived from a random per-card edit key. Never store the key.
export async function saveCard(req,store){
  if(req.method!=='POST')return reply(405,{error:'POST required'})
  const key=req.headers.get('x-orbit-key')
  if(!/^[a-f0-9]{64}$/.test(key||''))return reply(403,{error:'Missing edit key'})
  const id=createHash('sha256').update(key).digest('hex').slice(0,40)
  const raw=await req.text()
  if(raw.length>12000)return reply(413,{error:'Card too large'})
  let body
  try{body=JSON.parse(raw)}catch{return reply(400,{error:'Invalid request'})}
  if(!body||body.id!==id)return reply(403,{error:'This edit key does not match the card.'})
  if(body.action==='open'){
    const record=await store.getWithMetadata(id,{type:'json'})
    return record?reply(200,{id,query:record.data.query,revision:record.etag}):reply(404,{error:'Card not found.'})
  }
  if(typeof body.query!=='string')return reply(400,{error:'Missing card'})
  const q=new URLSearchParams(body.query)
  const c=read(q)
  if(!q.has('user')||!userOK.test(c.user)||!lcOK.test(c.lc))return reply(400,{error:'Invalid user'})
  const config=params({...c,compact:false})
  if(['side','readme'].includes(q.get('source')))config.set('source',q.get('source'))
  const query=config.toString()
  const create=body.action==='create'
  if(!create&&(body.action!=='save'||typeof body.revision!=='string'||!body.revision||body.revision.length>180))
    return reply(400,{error:'Invalid revision'})
  const result=await store.setJSON(id,{query},create?{onlyIfNew:true}:{onlyIfMatch:body.revision})
  if(!result.modified)return reply(409,{error:'Card changed elsewhere. Reload before editing.'})
  return reply(200,{id,revision:result.etag})
}
