import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../netlify/functions/api.mjs'
import {read,params} from '../public/model.mjs'
import {render} from '../public/card.mjs'
import sample from '../public/example.mjs'

test('custom planets, text, finish and positions round trip',()=>{
  const c=read(new URLSearchParams(),sample)
  assert.equal(c.planets.length,6)
  c.fixed=true
  c.name='My name + & < >'
  c.lc=''
  c.ink=true
  c.compact=true
  c.motion=false
  Object.assign(c.planets[1],{name:'R.I.C.E',x:840,y:340,color:'ab1234',size:22,style:'ring'})
  assert.deepEqual(read(new URLSearchParams(params(c).toString()),sample),c)
  const svg=render(c,sample)
  assert.match(svg,/560 1262/)
  assert.match(svg,/R.I.C.E/)
  assert.ok(!svg.includes('@keyframes'))
  assert.ok(!svg.includes('< >'))
  assert.ok(svg.includes('data:image/jpeg;base64,'))
})
test('limits and empty projects',()=>{
  const q=new URLSearchParams({user:'another',name:'"><script>alert(1)</script>',p:'abc,abcdef,777,ring,9000,99999'})
  const c=read(q,sample)
  assert.equal(c.planets[0].x,994)
  assert.equal(c.planets[0].size,24)
  assert.ok(!render(c,sample).includes('<script>'))
  assert.equal(c.note,'')
  c.planets=[]
  assert.deepEqual(read(params(c),sample).planets,[])
})
test('live server paths use public data, skip missing LeetCode and preserve old cards',async t=>{
  const gh={createdAt:new Date().toISOString(),bio:'test',name:'Ada',y:{totalCommitContributions:72},contributionsCollection:{totalCommitContributions:72,restrictedContributionsCount:0},pinnedItems:{nodes:[{name:'Public',isPrivate:false},{name:'Secret',isPrivate:true}]},repositories:{totalCount:2,nodes:[{name:'Public',languages:{edges:[{size:90,node:{name:'C++'}},{size:10,node:{name:'Go'}}]}}]}}
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    if(url.includes('leetcode'))return Response.json({})
    const {query}=JSON.parse(options.body)
    assert.equal(query.split('{').length,query.split('}').length)
    return Response.json({data:{user:query.includes('y'+new Date().getUTCFullYear()+':')?{y:gh.y}:gh}})
  })
  const call=mode=>handler(new Request('https://example.com/api?user=tester&lc=missing&card='+mode))
  const d=await (await call('data')).json()
  assert.deepEqual(d.pins,['Public'])
  assert.equal(d.commits,72)
  assert.equal(d.langs[0].pct,90)
  const art=await (await call('atlas')).text()
  assert.match(art,/72 commits/)
  assert.doesNotMatch(art,/Secret|solved|arhaan siddiquee/)
  assert.match(await (await call('profile')).text(),/width="800"/)
  assert.match(await (await call('galaxy')).text(),/width="440"/)
})
