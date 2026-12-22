import {clean,limits} from './model.mjs'

const inline=s=>s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|\`/g,'').trim()

// Parse just the opt-in comment in the public profile. Do not render arbitrary HTML.
export function parseBio(md){
  const block=/<!--\s*orbit:bio[ \t]*\r?\n([\s\S]*?)-->/.exec(md||'')
  if(!block)return null
  const fields={name:'',bio:'',line:'',lately:'',stack:'',note:''}
  const paragraphs=[],bullets=[]
  let end=false,part=''
  const flush=()=>{if(part)paragraphs.push(part);part=''}
  for(const raw of block[1].split(/\r?\n/)){
    const line=inline(raw)
    if(!line){flush();continue}
    if(/^#{1,6} /.test(line)){flush();fields.name=line.replace(/^#+\s+/,'');continue}
    if(/^lately:?$/i.test(line)){flush();end=true;continue}
    if(/^[-*+] /.test(line)){flush();bullets.push(line.slice(2));end=true;continue}
    if(/^stack:/i.test(line)){flush();fields.stack=line.slice(6).trim();end=true;continue}
    if(end){fields.note=(fields.note+' '+line).trim();continue}
    part=(part+' '+line).trim()
  }
  flush()
  fields.bio=paragraphs[0]||''
  fields.line=paragraphs.slice(1).join(' ')
  fields.lately=bullets.slice(0,3).join('\n')
  for(const [k,max] of Object.entries(limits))fields[k]=clean(fields[k],max)
  return fields
}

export function bioBlock(c){
  const lines=['<!-- orbit:bio','### '+(c.name||c.user),'',c.bio,'',c.line,'','**lately**',
    ...c.lately.split('\n').filter(Boolean).slice(0,3).map(s=>'- '+s),
    '','**stack:** '+c.stack,'',c.note]
  return lines.join('\n').replaceAll('-->','—>').replaceAll('\r','')+'\n-->'
}
