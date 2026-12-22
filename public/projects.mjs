import {splitNative} from "./fast.mjs"
import {clamp,positions,hex,repoOK,userOK} from './model.mjs'

// Make a plain text label. Keep links outside the diagram as native Markdown.
function plain(text){
  return text.replace(/!?(?:\[([^\]]*)\])\([^)]*\)/g,'$1')
    .replace(/^#{1,6}\s+/gm,'').replace(/^[*-] /gm,'• ')
    .replace(/\*\*|`/g,'').replace(/\r/g,'')
    .replaceAll('"','”').replaceAll('<','‹').replaceAll('>','›')
    .replaceAll('%%','％％').replaceAll('#','＃').trim().slice(0,2200)
    .replace(/\n/g,'<br/>')
}
export function planetEmbed(template,c,markdown=''){
  if(!userOK.test(c.user)||!c.planets.length)throw Error('Load your profile and choose at least one project.')
  const end=template.indexOf('\n---\nflowchart LR\n')
  if(!template.startsWith('```mermaid\n')||end<0)throw Error('Unable to load the planet template. Retry.')
  let config=template.slice(0,end)
  const projects=c.planets.slice(0,6).map((p,i)=>{
    if(!repoOK.test(p.name)||/^\.{1,2}$/.test(p.name)||!hex.test(p.color))throw Error('Check the project name and color.')
    const name=p.name.length>17?p.name.slice(0,16)+'…':p.name
    // Adapt the editor canvas to the Mermaid layout while keeping labels on screen.
    const [bx,by]=positions[i]
    const selector='    .nodes a:nth-of-type('+(i+1)+') { transform:translate('
    config=config.split('\n').map(line=>{
      if(!line.startsWith(selector))return line
      const [x,y]=line.slice(selector.length).split(',').map(s=>parseInt(s,10))
      const xx=clamp(x+(p.x-bx)*.8,577,889),yy=clamp(y+(p.y-by)*1.08,78,515)
      return selector+xx+'px,'+yy+'px); --tint:#'+p.color+'; }'
    }).join('\n')
    return '  p'+i+'["'+name+'"]\n  click p'+i+' href "https://github.com/'+c.user+'/'+p.name+'" "Open '+p.name+'" _blank'
  })
  const bio=plain(markdown||[c.name||c.user,c.bio,c.line,
    c.lately&&'lately\n'+c.lately.split('\n').map(s=>'• '+s).join('\n'),
    c.stack&&'stack: '+c.stack,c.note].filter(Boolean).join('\n\n'))
  return config+'\n---\nflowchart LR\n  bio["'+bio+'"]:::about\n'+projects.join('\n')+'\n```'
}

// A newly installed card is also a source of bio text for the public reader.
// Only recognize our own standalone fenced diagram, never arbitrary Mermaid.
export function splitPlanets(source){
  const native=splitNative(source)
  if(native)return native
  const file=source.trimStart().replace(/\r\n/g,'\n')
  if(!file.startsWith('```mermaid\n'))return null
  const end=file.indexOf('\n```')
  if(end<0)return null
  const block=file.slice(0,end)
  const match=block.match(/^  bio\["([^"\n]+)"\]:::about$/m)
  if(!match||!block.includes('.about .nodeLabel')||!block.includes('  click p0 href '))return null
  return {intro:'### '+match[1].replaceAll('<br/>','\n').replace(/^• /gm,'- '),after:file.slice(end+4).trimStart()}
}
