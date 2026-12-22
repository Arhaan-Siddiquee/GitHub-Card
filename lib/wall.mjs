import {mapLinks} from './globe.mjs'
import {splitPlanets} from '../public/projects.mjs'
import {marked} from 'marked'
import {userOK} from '../public/model.mjs'
import {validId} from './storage.mjs'

const escape=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const wrap=(tag,inner)=>'<'+tag+'>'+inner+'</'+tag+'>'
const link=(url,body)=>url?'<a rel="noopener noreferrer nofollow" href="'+escape(url)+'">'+body+'</a>':body
const pic=(url,alt)=>url?'<img src="'+escape(url)+'" loading="lazy" alt="'+escape(alt)+'">':escape(alt)
const attr=(tag,key)=>[...tag.matchAll(/\s+(href|src|alt)\s*=\s*(["'])(.*?)\2/gi)].find(m=>m[1].toLowerCase()===key)?.[3]||''

// Construct our own tags. Raw Markdown HTML never goes straight into the response.
export function markdown(md,user){
  const linked=splitPlanets(md)
  if(linked)md=linked.intro+'\n\n'+linked.after
  const base=`https://github.com/${user}/${user}`
  function address(input,image=false){
    try{
      if(!input)return ''
      const root=image?`https://raw.githubusercontent.com/${user}/${user}/HEAD/`:base+'/blob/HEAD/'
      const url=new URL(input,root)
      if(!image&&url.protocol==='mailto:')return url.href
      if(url.protocol!=='https:'||url.username||url.password)return ''
      if(image&&url.hostname==='gitcommitcard.netlify.app'&&url.pathname==='/api')return ''
      return url.href
    }catch{return ''}
  }
  function html(value){
    const v=value.trim()
    if(/^<br(?:\s|\/|>)/i.test(v))return '<br>'
    const img=v.match(/<img\b[^>]*>/i)?.[0]
    if(!img)return ''
    const src=address(attr(img,'src'),true)
    if(!src)return ''
    const body=pic(src,attr(img,'alt'))
    const a=v.match(/^<a\b[^>]*>/i)?.[0]
    return a?link(address(attr(a,'href')),body):body
  }
  function sequence(tokens=[]){
    let parts=[],target=null,children=[]
    for(const t of tokens){
      if(t.type==='html'&&/^<a\s+[^>]*>$/i.test(t.text)){
        if(target!==null)parts.push(children.join(''))
        target=address(attr(t.text,'href'))
        children=[]
      }else if(t.type==='html'&&/^<\/a>$/i.test(t.text)&&target!==null){
        parts.push(link(target,children.join('')))
        target=null;children=[]
      }else (target!==null?children:parts).push(token(t))
    }
    return parts.join('')+children.join('')
  }
  function token(t){
    switch(t.type){
      case 'space':return ''
      case 'html':return html(t.text)
      case 'br':return '<br>'
      case 'hr':return '<hr>'
      case 'heading':return wrap('h'+t.depth,sequence(t.tokens))
      case 'paragraph':return wrap('p',sequence(t.tokens))
      case 'strong':case 'em':case 'del':case 'blockquote':return wrap(t.type,sequence(t.tokens))
      case 'code':return wrap('pre',wrap('code',escape(t.text)))
      case 'codespan':return wrap('code',escape(t.text))
      case 'link':return link(address(t.href),sequence(t.tokens))
      case 'image':return pic(address(t.href,true),t.text)
      case 'list':return wrap(t.ordered?'ol':'ul',sequence(t.items))
      case 'list_item':return wrap('li',sequence(t.tokens))
      case 'checkbox':return t.checked?'☑ ':'☐ '
      case 'table':{
        const row=(cells,tag)=>wrap('tr',cells.map(c=>wrap(tag,sequence(c.tokens))).join(''))
        return wrap('table',wrap('thead',row(t.header,'th'))+wrap('tbody',t.rows.map(r=>row(r,'td')).join('')))
      }
      default:return t.tokens?sequence(t.tokens):escape(t.text)
    }
  }
  // Ignore only previous Orbit Press illustrations, leaving other images alone.
  const visible=md.replace(/<!--\s*orbit:(?:bio|markdown)[ \t]*\r?\n([\s\S]*?)-->/i,(_,source)=>md.split('<!--')[0].trim()?'':source)
  const source=visible.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi,p=>p.includes('gitcommitcard.netlify.app/api?')?'':p)
    .replace(/<a\s+href="https:\/\/gitcommitcard\.netlify\.app\/wall[^"]*">\s*<\/a>/gi,'')
    .replace(/<br\s+clear=["']both["']\s*\/?>/gi,'')
  const tokens=marked.lexer(source,{gfm:true})
  let cut=tokens.findIndex(t=>t.type==='hr')
  if(cut<0)cut=tokens.length
  return {intro:sequence(tokens.slice(0,cut)),body:sequence(tokens.slice(cut+1))}
}

export function page(md,user,id,sky,planets=[]) {
  if(!userOK.test(user)||id&&!validId(id))throw Error('Invalid profile')
  const {intro,body}=markdown(md,user)
  const url='https://github.com/'+user
  const params=new URLSearchParams(id?{live:id,layout:'overlay'}:{card:'atlas',user,layout:'overlay'})
  const projects=planets.length?mapLinks(user,planets):`<a class="projects" href="${url}?tab=repositories" aria-label="Browse ${user}'s repositories"><img width="560" height="722" src="/api?${escape(params)}" alt="Projects, GitHub statistics and languages"></a>`
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${user} · README</title>
<link rel="stylesheet" href="/wallpaper.css">
<link rel="stylesheet" href="/reader.css">
<style>:root{--orbit-sky:url("${sky}")}</style>
</head><body>
<main>
  <header><span class="mark" aria-hidden="true"></span><a href="${url}/${user}/blob/HEAD/README.md">${user} <span>/ README.md</span></a>
  <a class="github" href="${url}">GitHub ↗</a></header>
  <article data-orbit-wall>
    <section class="hero${planets.length?' with-map':''}">
      <div class="prose">${intro}</div>
      ${projects}
    </section>
    ${body?'<section class="more prose">'+body+'</section>':''}
  </article>
  <footer>Rendered from the public README <a href="/">Orbit Press ↗</a></footer>
</main>
</body></html>`
}
