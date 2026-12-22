import {splitPlanets} from '../public/projects.mjs'
import {marked} from 'marked'
import {clean} from '../public/model.mjs'

// Only an explicitly marked block or the existing public introduction is used.
// Strip previous card embeds before parsing to avoid drawing a second copy.
export function coverSource(file) {
  const linked=splitPlanets(file)
  if(linked)return linked.intro
  const block=/<!--\s*orbit:(?:markdown|bio)[ \t]*\r?\n([\s\S]*?)-->/i.exec(file)
  if(block)return block[1].trim()
  const prose=file.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi,'')
    .replace(/<br\s+clear=["']both["']\s*\/?>/gi,'')
    .split(/^\s*(?:---+|\*\*\*+)\s*$/m)[0]
  return prose.split(/\n\s*\n/).filter(p=>!p.trim().match(/^\[.*\]\(https?:\/\//)).join('\n\n').trim()
}
const xml=s=>clean(s,6000).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
// Approximate Arial advances so short inline runs don't drift apart.
function unit(c){
  if(/[ijlI'|]/.test(c))return .23
  if(/[ft.,:;! ()-]/.test(c))return /[()\-]/.test(c)?.334:.28
  if(/[r]/.test(c))return .34
  if(/[kscvxyzJ]/.test(c))return .505
  if(/[mwMW@%&]/.test(c))return c==='w'?.73:c==='W'?.95:.84
  if(/[A-Z]/.test(c))return .68
  return c.codePointAt(0)>255?1.05:.558
}
const length=(s,size,mono,bold)=>[...s].reduce((n,c)=>n+(mono?.61:unit(c)),0)*size*(bold?1.04:1)
const flags={strong:'bold',em:'italic',del:'strike',codespan:'mono',link:'link'}

function inline(tokens,style={},out=[]){
  for(const t of tokens||[]){
    if(t.type==='space')continue
    if(t.type==='html'&&!/^<br\b/i.test(t.raw))continue
    if(t.type==='br'||t.type==='html'){out.push({br:true});continue}
    const next=Object.hasOwn(flags,t.type)?{...style,[flags[t.type]]:true}:style
    if(t.type==='checkbox'){out.push({...style,text:t.checked?'[x] ':'[ ] '});continue}
    if(t.tokens&&t.type!=='image')inline(t.tokens,next,out)
    else if(t.text)out.push({...next,text:t.text})
  }
  return out
}

// Native SVG text nodes keep the card usable in GitHub's external image proxy.
export function coverText(source,compact=false) {
  const raw=clean(source,6000)
  const tokens=marked.lexer(raw,{gfm:true})
  const left=35
  let top=34,draw='',rows=0
  function paragraph(runs,{indent=0,size=18.5,gap=16,prefix='',quote=false}={}){
    let row=[],cursor=0,space=0,first=true
    const line=Math.round(size*1.4),start=left+indent
    const available=()=>compact?479-indent:top<565?472-indent:1000-indent
    function flush(){
      if(!row.length||rows>=96)return
      const y=top+Math.ceil(size)
      if(first&&prefix)draw+=`<text x="${start-9}" y="${y}" text-anchor="end" fill="#b7d9ff" font-size="${size}">${xml(prefix)}</text>`
      if(quote)draw+=`<rect x="${start-15}" y="${top}" width="3" height="${line}" fill="#adbef4"/>`
      for(const item of row){
        const {run:r,x,s,w,fs}=item
        if(r.mono)draw+=`<rect x="${x}" y="${y-fs-2}" width="${w}" height="${fs+8}" rx="4" fill="#263047" stroke="#8294bd" stroke-opacity=".36"/>`
        const fit=!r.mono&&s.length>5?`textLength="${Math.round(w)}" lengthAdjust="spacingAndGlyphs"`:''
        const attrs=[fit,r.bold?'font-weight="700"':'',r.italic?'font-style="italic"':'',r.mono?'font-family="Consolas,monospace"':'',r.link?'fill="#acd6ff" text-decoration="underline"':'',r.strike&&!r.link?'text-decoration="line-through"':''].join(' ')
        draw+=`<text x="${x+(r.mono?6:0)}" y="${y}" font-size="${fs}" ${attrs}>${xml(s)}</text>`
      }
      top+=line
      first=false
      row=[]
      space=cursor=0
      rows++
    }
    for(const r of runs){
      if(rows>=96)break
      if(r.br){flush();continue}
      const fs=r.mono?Math.round(size*.86):size
      const limit=()=>Math.max(100,available()-6)
      const push=(s,w)=>{
        if(cursor+space+w>limit())flush()
        if(rows>=96)return
        if(cursor)cursor+=space+(row.at(-1)?.run?.mono?2:0)
        const prev=row.at(-1)
        if(prev?.run===r&&!r.mono){
          prev.s+=(space?' ':'')+s
          prev.w=cursor+w-(prev.x-start)
        }else row.push({s,x:start+Math.round(cursor),w:Math.ceil(w),run:r,fs})
        cursor+=w
        space=0
      }
      for(const word of r.text.split(/(\s+)/).filter(Boolean)){
        if(/^\s+$/.test(word)){space=size*.29;continue}
        let chunk='',width=r.mono?12:0
        for(const ch of word){
          const n=length(ch,fs,r.mono,r.bold)
          if(chunk&&width+n>limit()){
            push(chunk,width);flush()
            chunk='';width=r.mono?12:0
          }
          chunk+=ch
          width+=n
        }
        if(chunk)push(chunk,width)
      }
    }
    flush()
    if(!first)top+=gap
  }
  function blocks(items,indent=0){
    for(const t of items){
      if(rows>=96)break
      if(t.type==='heading'){
        const size=rows===0?35:([0,29,25,22,20,19,18][t.depth]||20)
        paragraph(inline(t.tokens,{bold:true}),{size,indent,gap:15})
      }else if(t.type==='list'){
        t.items.forEach((item,i)=>{
          const nested=item.tokens.filter(n=>n.type==='list')
          const parts=inline(item.tokens.filter(n=>n.type!=='list'))
          paragraph(parts,{indent:indent+25,prefix:t.ordered?String(t.start+i)+'.':'•',gap:5,size:18})
          blocks(nested,Math.min(140,indent+20))
        })
        top+=9
      }else if(t.type==='blockquote'){
        paragraph(inline(t.tokens,{italic:true}),{indent:indent+18,quote:true})
      }else if(t.type==='code'){
        for(const l of t.text.split('\n'))paragraph([{text:l,mono:true}],{indent,gap:3,size:17})
        top+=12
      }else if(t.type==='hr'){
        draw+=`<path d="M35 ${top}h435" stroke="#7785a5" stroke-opacity=".5"/>`
        top+=16
      }else if(t.type==='table'){
        for(const cells of [t.header,...t.rows])paragraph([{text:cells.map(cell=>cell.text).join('  |  '),bold:cells===t.header}],{size:17,gap:6,indent})
        top+=9
      }else if(t.type==='paragraph'||t.type==='text')paragraph(inline(t.tokens||[t]),{indent})
    }
  }
  blocks(tokens)
  if(!rows)return null
  if(rows>=96||source.length>6000){
    draw+=`<text x="35" y="${top+20}" font-size="16">…</text>`
    top+=32
  }
  return {draw,bottom:Math.max(compact?300:560,top+14),description:raw}
}


// Prepare a one-time migration. Keep material outside the intro intact. Only
// offer a full replacement for layouts we can recognize unambiguously.
export function profileDraft(raw) {
  if(!raw || raw.length>100000)return null
  const linked=splitPlanets(raw)
  if(linked)return linked
  const file=raw.replace(/\r\n/g,'\n')
  const saved=/^\s*<!--\s*orbit:(?:bio|markdown)[ \t]*\n([\s\S]*?)-->\s*(?:<a href="https:\/\/gitcommitcard\.netlify\.app\/wall\?[^"]+">\s*)?<picture>[\s\S]*?<\/picture>(?:\s*<\/a>)?/.exec(file)
  let intro,after
  if(saved && saved[0].includes('gitcommitcard.netlify.app/api?')) {
    intro=saved[1].trim()
    after=file.slice(saved[0].length).trimStart()
  } else {
    const cut=file.search(/^(?:-{3,}|\*{3,})[ \t]*$/m)
    const head=cut<0?file:file.slice(0,cut)
    const old=head.match(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi)||[]
    if(old.length!==1 || !old[0].includes('gitcommitcard.netlify.app/api?'))return null
    const cleanHead=head.replace(old[0],'').replace(/<br\s+clear=["']both["']\s*\/?>/gi,'').trim()
    const contact=cleanHead.search(/^\[[^\]\n]+\]\(https?:\/\//m)
    intro=(contact<0?cleanHead:cleanHead.slice(0,contact)).trim().replace(/\n{3,}/g,'\n\n')
    after=[contact<0?'':cleanHead.slice(contact),cut<0?'':file.slice(cut)].filter(Boolean).join('\n\n')
    if(/<[a-z!/]|!\[/i.test(intro))return null
  }
  if(!intro||intro.length>6000||intro.includes('-->')||intro.includes('<!--'))return null
  return {intro,after}
}
