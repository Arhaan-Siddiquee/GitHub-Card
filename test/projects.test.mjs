import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {planetEmbed,splitPlanets} from '../public/projects.mjs'
import {read} from '../public/model.mjs'
import {coverSource,profileDraft} from '../lib/cover.mjs'
import {markdown} from '../lib/wall.mjs'
import sample from '../public/example.mjs'
const file=readFileSync(new URL('../public/planets.md', import.meta.url),'utf8')
const demo=()=>read(new URLSearchParams(),sample)
test('every named planet points to its own repository without duplicating the intro',()=>{
  const d=demo()
  assert.equal(d.planets.length,6)
  const md=planetEmbed(file,d)
  for(const [i,p] of d.planets.entries()){
    const node='  p'+i+'["'+p.name+'"]\n  click p'+i+' href "https://github.com/'+d.user+'/'+p.name+'"'
    assert.ok(file.includes(node)&&md.includes(node))
  }
  assert.equal(md.split('arhaan siddiquee').length,2)
  assert.ok(!md.includes('mailto:'))
})
test('export changes links and colors and keeps user data inside the label',()=>{
  const d=read(new URLSearchParams({user:'test-user',p:'test-one,ad9010,15,ring,800,290'}))
  const md=planetEmbed(file,d,'# Title\n\nHello "]\nclick bad \n```\n<script>')
  assert.match(md,/github.com\/test-user\/test-one/)
  assert.doesNotMatch(md,/Arhaan|\nclick bad|<script>/)
  assert.equal(md.match(/\n  click /g).length,1)
  assert.match(md,/--tint:#ad9010/)
  assert.throws(()=>planetEmbed(file,{...d,planets:[]}))
  d.planets[0].name='../test'
  assert.throws(()=>planetEmbed(file,d))
})
test('the existing SVG cover, editor and reader understand the new README',()=>{
  const split=splitPlanets(file)
  assert.equal(coverSource(file),split.intro)
  assert.deepEqual(profileDraft(file),split)
  assert.match(split.after,/linkedin/)
  assert.match(split.after,/arhaan-dev/)
  const {intro,body}=markdown(file,'Arhaan-Siddiquee')
  assert.match(intro,/arhaan siddiquee/)
  assert.match(body,/arhaan-dev/)
  assert.doesNotMatch(intro,/themeCSS|mermaid|click p0/)
  assert.equal(splitPlanets('```mermaid\nflowchart LR\nA-->B\n```'),null)
})
