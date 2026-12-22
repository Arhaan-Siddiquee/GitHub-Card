import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {marked} from 'marked'
import {exampleMap,fastEmbed,rightPanel,installedMap,splitNative,slots} from '../public/fast.mjs'
import {coverSource,profileDraft} from '../lib/cover.mjs'
import {page} from '../lib/wall.mjs'
import getTile from '../netlify/functions/tile.mjs'
import wall from '../netlify/functions/wall.mjs'

const file=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const md=file('public/fast.md')
const c=exampleMap()
test('GitHub sample has ordinary Markdown and six independent static project links',()=>{
  const html=marked.parse(md)
  assert.match(html,/<h3>arhaan siddiquee<\/h3>/)
  assert.match(html,/<li>poking at web3/)
  assert.doesNotMatch(md,/mermaid|<script|<iframe|\/api\?|\/tile\?/)
  assert.equal((html.match(/align="middle" width="50%"/g)||[]).length,6)
  const {intro,after}=splitNative(md)
  assert.equal(md.trim(),fastEmbed(c,intro)+'\n\n'+after.trim())
  assert.equal(coverSource(md),intro)
  assert.deepEqual(profileDraft(md),{intro,after})
  assert.deepEqual(installedMap(md,c.user),c.planets)
  let size=0
  for(const [i,index] of slots.entries()){
    const {name}=c.planets[index]
    const svg=file('public/galaxy/'+(i+1)+'.svg')
    size+=Buffer.byteLength(svg)
    assert.ok(svg.includes('>'+name+'</text>'))
    assert.doesNotMatch(svg,/<script|<foreignObject|<a |href="https?:/i)
    assert.ok(html.includes('<a href="https://github.com/'+c.user+'/'+name+'"><img'))
  }
  assert.ok(size<230000)
})
test('static page is script-free with no extra card fetch and six labelled links',()=>{
  const html=file('public/galaxy/index.html')
  assert.doesNotMatch(html,/<script|<iframe|mermaid|<link rel="stylesheet"|src="\/api/)
  assert.match(html,/data:image\/jpeg;base64,/)
  assert.match(html,/<h3>arhaan siddiquee<\/h3>/)
  assert.equal((html.match(/class="world"/g)||[]).length,6)
  for(const {name} of c.planets)assert.ok(html.includes('href="https://github.com/'+c.user+'/'+name+'"'))
  assert.ok(Buffer.byteLength(html)<210000)
})
test('public reader shows a changed bio over the same linked map',async t=>{
  const text=md.replace('cs undergrad','new intro')
  t.mock.method(globalThis,'fetch',async()=>Response.json({data:{repository:{isPrivate:false,object:{text}}}}))
  const response=await wall(new Request('https://example.com/wall?user='+c.user+'&map=1'))
  assert.equal(response.status,200)
  const html=await response.text()
  assert.match(html,/new intro/)
  assert.equal((html.match(/class="world"/g)||[]).length,6)
  assert.doesNotMatch(html,/orbit:split|public\/galaxy\/1.svg/)
  assert.match(html,/mailto:/)
  assert.match(html,/arhaan-dev/)
  assert.doesNotMatch(page(md,c.user,null,'',c.planets),/orbit:split/)
})
test('custom fast cards map each tile back to the project and keep the reader URL public',async()=>{
  const custom={...c,user:'sample',planets:[{...c.planets[0],name:'Test-1',color:'a5fa29',size:20,style:'ring'}]}
  const embed=fastEmbed(custom,'## Bio\n\nChange me', 'a'.repeat(40))
  assert.equal(installedMap(embed,'sample')[0].name,'Test-1')
  assert.ok(embed.includes('live='+'a'.repeat(40)))
  assert.ok(!embed.includes('key='))
  assert.ok(!embed.includes('Arhaan-Siddiquee'))
  for(const [i,m] of [...embed.matchAll(/src="([^"]+)"/g)].entries()){
    const res=await getTile(new Request(m[1].replaceAll('&amp;','&')))
    assert.equal(res.status,200)
    const svg=await res.text()
    assert.match(svg,/data:image\/jpeg/)
    if(i===0){assert.match(svg,/Test-1/);assert.match(svg,/#a5fa29/)}
    else assert.doesNotMatch(svg,/<text/)
  }
  assert.throws(()=>fastEmbed({...c,planets:[]}))
  assert.throws(()=>fastEmbed({...c,planets:[{name:'../bad'}]}))
  assert.equal((await getTile(new Request('https://example.org/tile?slot=10'))).status,400)
})
test('all fixed editor element references exist',()=>{
  const markup=file('public/index.html')
  for(const m of file('public/studio.mjs').matchAll(/\$\('([\w-]+)'\)/g))assert.ok(markup.includes('id="'+m[1]+'"'),m[1])
})

test('right-only export is a single aligned map with no extra page or bio',()=>{
  const panel=file('public/right.md').trim()
  assert.equal(rightPanel(c),panel)
  assert.doesNotMatch(panel,/<table|<td|<tr>|<br>/)
  assert.equal(panel.match(/<a href=/g).length,6)
  assert.doesNotMatch(panel,/mermaid|wall\?|netlify|cs undergrad/)
  for(const p of c.planets)assert.ok(panel.includes('/'+p.name+'"><img align="right" width="49%" alt="'+p.name+'"'))
  assert.throws(()=>rightPanel({...c,user:'invalid/name'}))
})
test('right-only artwork uses six separate transparent backgrounds for the linked planets',async()=>{
  const panel=rightPanel(c)
  let height=0
  for(const [i,m] of [...panel.matchAll(/<img align="right" width="49%" alt="([^"]+)" src="([^"]+)"/g)].entries()){
    const svg=file('public/galaxy/orbit-'+(i+1)+'.svg')
    assert.ok(m[2].includes('/orbit-'+(i+1)+'.svg'))
    assert.ok(svg.includes('>'+m[1]+'</text>'))
    height+=Number(svg.match(/viewBox="0 0 600 (\d+)"/)[1])
    const image=Buffer.from(svg.match(/data:image\/webp;base64,([^"]+)/)[1],'base64')
    assert.equal(image.toString('ascii',8,12),'WEBP')
    assert.ok(image.includes(Buffer.from('ALPH')))
  }
  assert.equal(height,504)
  const custom=rightPanel({...c,user:'test',planets:[{...c.planets[0],name:'custom-one'}]})
  const url=custom.match(/alt="custom-one" src="([^"]+)"/)[1].replaceAll('&amp;','&')
  const res=await getTile(new Request(url))
  const svg=await res.text()
  assert.match(svg,/data:image\/webp;base64,/)
  assert.match(svg,/>custom-one<\/text>/)
  assert.equal(res.status,200)
})
