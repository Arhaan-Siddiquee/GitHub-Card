// Rebuild the static, no-JavaScript mirror from the published Markdown example.
import {readFile,writeFile} from 'node:fs/promises'
import {page} from '../lib/wall.mjs'
import sky from '../public/sky.mjs'
import {owner} from '../public/model.mjs'
import {installedMap} from '../public/fast.mjs'

const md=await readFile('public/fast.md','utf8')
const css=await Promise.all(['wallpaper','reader'].map(k=>readFile('public/'+k+'.css','utf8')))
const html=page(md,owner,null,sky,installedMap(md,owner))
  .replace(/<link rel="stylesheet".*\n/g,'')
  .replace('<style>:root','<style>\n'+css.join('\n')+'\n:root')
  .replace('<title>'+owner+' · README</title>','<title>Arhaan Siddiquee · Projects</title>')
  .replace('Rendered from the public README','<a href="/wall?user='+owner+'&amp;map=1">Read current profile ↗</a>')
await writeFile('public/galaxy/index.html',html)
