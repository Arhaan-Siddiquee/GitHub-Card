import test from 'node:test'
import assert from 'node:assert/strict'
import {parseBio,bioBlock} from '../public/readme.mjs'
import {read,example} from '../public/model.mjs'
import {connect,publicId,randomKey} from '../public/live.mjs'
import {saveCard} from '../lib/storage.mjs'
import {liveImage} from '../netlify/functions/api.mjs'
import {render} from '../public/card.mjs'
import sample from '../public/example.mjs'

function memory(){
  const records=new Map()
  return {
    getWithMetadata:id=>records.get(id),
    get:id=>records.get(id)?.data,
    setJSON(id,data,options){
      const old=records.get(id)
      if(options.onlyIfNew?!!old:old?.etag!==options.onlyIfMatch)return {modified:false}
      const etag=String(Number(old?.etag||0)+1)
      records.set(id,{etag,data})
      return {modified:true,etag}
    }
  }
}
const post=(key,body)=>new Request('https://example.net/live',{method:'POST',headers:{'x-orbit-key':key},body:JSON.stringify(body)})

test('only the public opt-in block supplies profile text',()=>{
  const {lc,user,...fields}=example
  assert.deepEqual(parseBio('extra\\n'+bioBlock(example)+'\\nignored'),fields)
  assert.equal(parseBio('### just Markdown'),null)
  assert.equal(parseBio('<!-- orbit:bio\n### Name\n\n[hello](https://example.org)\n-->').bio,'hello')
  assert.equal(parseBio(bioBlock({...example,bio:'x --> injected'})).bio,'x —> injected')
  const side=render({...read(new URLSearchParams(),sample),side:true},sample)
  assert.doesNotMatch(side,/cs undergrad/)
  assert.match(side,/Enigma/)
  assert.match(side,/560 722/)
})

test('public id cannot update a design, and stale revisions cannot overwrite it',async()=>{
  const store=memory(),key=randomKey(),id=await publicId(key)
  const query='card=atlas&user=test&name=original&source=readme'
  const create=await saveCard(post(key,{id,query,action:'create'}),store)
  const result=await create.json()
  assert.equal(create.status,200)
  assert.ok(!JSON.stringify(result).includes(key))
  const args={id,action:'save',query:query+'&ink=1',revision:result.revision}
  assert.equal((await saveCard(post(randomKey(),args),store)).status,403)
  assert.equal((await saveCard(post(key,args),store)).status,200)
  assert.equal((await saveCard(post(key,args),store)).status,409)
  assert.equal((await saveCard(post(key,{id,query,action:'create'}),store)).status,409)
})

test('create, autosave, reopen and render the same URL from README',async t=>{
  const store=memory()
  let markdown=bioBlock({...example,bio:'first bio'}), isPrivate=false
  t.mock.method(globalThis,'fetch',async(url,opt)=>{
    if(url==='/live')return saveCard(new Request('https://example.net/live',opt),store)
    const {query}=JSON.parse(opt.body)
    if(query.includes('HEAD:README.md'))return Response.json({data:{repository:{isPrivate,object:{text:markdown}}}})
    return Response.json({})
  })
  const key=randomKey(),id=await publicId(key)
  globalThis.location={origin:'https://example.net'}
  const query='card=atlas&user=someone&source=readme&name=fallback'
  const errors=[]
  const show=(msg,err)=>{if(err)errors.push(msg)}
  const card=await connect({id:undefined,query},show)
  const editKey=card.privateURL().split('#key=')[1]
  const url=new URLSearchParams({live:card.id})
  const first=await liveImage(url,store)
  assert.match(first.headers.get('Cache-Control'),/no-cache/)
  assert.match(await first.text(),/first bio/)
  card.update(query+'&p=NewProject,123456,14,ice,820,210')
  await card.flush()
  const reopened=await connect({id:card.id,key:editKey},show)
  assert.match(reopened.query,/NewProject/)
  await assert.rejects(connect({id:card.id,key},show))
  markdown=bioBlock({...example,bio:'second bio'})
  const next=await (await liveImage(url,store)).text()
  assert.match(next,/second bio/)
  assert.match(next,/NewProject/)
  assert.ok(!next.includes(editKey))
  isPrivate=true
  assert.doesNotMatch(await (await liveImage(url,store)).text(),/second bio/)
  assert.deepEqual(errors,[])
  delete globalThis.location
})