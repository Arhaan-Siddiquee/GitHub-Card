import test from 'node:test'
import assert from 'node:assert/strict'
import {coverText,coverSource} from '../lib/cover.mjs'
import {markdown} from '../lib/wall.mjs'
import {render} from '../public/card.mjs'
import {read} from '../public/model.mjs'
import sample from '../public/example.mjs'
import {liveImage} from '../netlify/functions/api.mjs'

const source='## a title\n\nanything **bold**\n\n- one\n- two\n- three\n- four\n\nMore words\n\n> Blockquote\n\n\x60inline\x60'
const file=md=>'<!-- orbit:markdown\n'+md+'\n-->\n\n<a href="https://gitcommitcard.netlify.app/wall?user=someone"><picture><img src="https://gitcommitcard.netlify.app/api?card=atlas"></picture></a>\n\n[contact](https://example.com)'
test('freeform Markdown uses just the marked block',()=>{
  assert.equal(coverSource(file(source)),source)
  const result=coverText(source)
  assert.match(result.draw,/four/)
  assert.match(result.draw,/bold/)
  assert.match(result.draw,/Blockquote/)
  assert.match(result.draw,/inline/)
  const web=markdown(file(source),'someone').intro
  assert.match(web,/a title/)
  assert.match(web,/contact/)
  assert.doesNotMatch(web,/orbit:markdown|<picture|gitcommitcard.netlify.app/)
})
test('old public intro, untrusted HTML, non-ASCII and longer text',()=>{
  assert.equal(coverSource('# Me\n\n<picture>test</picture>\n\nStuff\n\n---\n\n## Portfolio'),'# Me\n\nStuff')
  assert.doesNotMatch(coverText('Hello 🌈\n\n<script>alert(1)</script>').draw,/<script|alert\(/)
  for(const compact of [false,true]){
    const result=coverText('hello\n\n'+'Text that wraps. '.repeat(160),compact)
    assert.ok(result.bottom>800)
    const c={...read(new URLSearchParams(),sample),compact}
    const svg=render(c,sample,result)
    assert.match(svg,new RegExp('height="'+(result.bottom+(compact?722:92))+'"'))
    assert.doesNotMatch(svg,/undefined|Infinity|NaN/)
  }
})
test('same public card URL follows commits to the profile README',async t=>{
  const q=new URLSearchParams({live:'b'.repeat(40),text:'markdown'})
  const store={get:async()=>({query:'card=atlas&user=reader&p=TestProject'})}
  let bio=source
  t.mock.method(globalThis,'fetch',async(url,opt)=>{
    if(JSON.parse(opt.body).query.includes('HEAD:README.md'))
      return Response.json({data:{repository:{isPrivate:false,object:{text:file(bio)}}}})
    return Response.json({})
  })
  const first=await liveImage(q,store)
  assert.match(first.headers.get('content-type'),/image\/svg/)
  assert.match(await first.text(),/four/)
  bio='### My changed heading'
  const next=await (await liveImage(q,store)).text()
  assert.match(next,/My changed heading/)
  assert.match(next,/TestProject/)
  assert.doesNotMatch(next,/Blockquote/)
})

import {profileDraft} from '../lib/cover.mjs'
test('setup retains the original links and portfolio, without keeping the old image',()=>{
  const end='[work](https://example.com) · email@address.com\n\n---\n\n### Portfolio\n\n![work](image.jpg)'
  const old='## Me\n\n<picture>\n<img src="https://gitcommitcard.netlify.app/api?card=galaxy">\n</picture>\n\nAbout me\n\n'+end.replace('---','<br clear="both"/>\n\n---')
  assert.deepEqual(profileDraft(old),{intro:'## Me\n\nAbout me',after:end})
  assert.deepEqual(profileDraft(file(source)),{intro:source,after:'[contact](https://example.com)'})
  assert.equal(profileDraft(old.replace('gitcommitcard.netlify.app','example.com')),null)
  assert.equal(profileDraft(old.replace('About me','<!-- unrelated comment -->')),null)
  assert.equal(profileDraft('arbitrary README without a known illustration'),null)
})
