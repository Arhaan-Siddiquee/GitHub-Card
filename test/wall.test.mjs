import {test} from 'node:test'
import assert from 'node:assert/strict'
import {markdown,page} from '../lib/wall.mjs'
import handler from '../netlify/functions/wall.mjs'
import {render} from '../public/card.mjs'
import {read} from '../public/model.mjs'
import sample from '../public/example.mjs'

test('arbitrary profile Markdown stays real text with one copy of the links and art',()=>{
  const md='### Title\n\nHello **world**\n\n<picture><img src="https://gitcommitcard.netlify.app/api?card=atlas"></picture>\n\n[link](https://example.com)\n\n---\n\n<a href="https://example.com"><img src="https://github.com/logo.png" alt="logo"></a>'
  const {intro,body}=markdown(md,'example')
  assert.match(intro,/<h3>Title<\/h3>/)
  assert.match(intro,/<strong>world<\/strong>/)
  assert.match(intro,/href="https:\/\/example.com\/"/)
  assert.doesNotMatch(intro,/picture|api\?card/)
  assert.match(body,/href="https:\/\/example.com\/"><img src="https:\/\/github.com\/logo.png"/)
  assert.match(page(md,'example','a'.repeat(40),''),/live=a{40}&#38;layout=overlay/)
})
test('reader restricts markup, URLs, and repository access',async t=>{
  const s=markdown('<script>oops()</script>\n\n[bad](javascript:alert)\n\n<img onload="alert()" src="data:text/xml,bad">','example')
  assert.doesNotMatch(s.intro,/<script|javascript:|onload=|data:text/)
  t.mock.method(globalThis,'fetch',async()=>Response.json({data:{repository:{isPrivate:true,object:{text:'hidden'}}}}))
  const result=await handler(new Request('https://example.org/wall?user=test'))
  assert.equal(result.status,404)
  assert.doesNotMatch(await result.text(),/hidden/)
})
test('transparent overlay contains the planets but never duplicates the text or photo',()=>{
  const c=read(new URLSearchParams(),sample)
  const svg=render({...c,side:true,overlay:true},sample)
  assert.doesNotMatch(svg,/data:image|cs undergrad|leetc[o]de hard/)
  assert.match(svg,/Enigma/)
})
