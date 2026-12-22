export function randomKey(){
  return hex(crypto.getRandomValues(new Uint8Array(32)))
}
const hex=arr=>Array.from(arr,n=>n.toString(16).padStart(2,'0')).join('')
export async function publicId(key){
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))
  return hex(new Uint8Array(digest)).slice(0,40)
}
const inBrowser={
  load(id){try{return localStorage.getItem('orbit:'+id)}catch{return null}},
  save(id,k){try{localStorage.setItem('orbit:'+id,k);localStorage.setItem('orbit:last',id)}catch{}}
}
export function recent(){
  try{return localStorage.getItem('orbit:last')}catch{return null}
}
export async function connect({id,key,query},onStatus){
  const creating=!id
  if(creating){key=randomKey();id=await publicId(key)}
  else if(!key)key=inBrowser.load(id)
  if(!/^[a-f0-9]{64}$/.test(key||'')||await publicId(key)!==id)
    throw Error('Open the private edit link or use the browser that created this card.')
  let revision,queued,saved,timer,working,conflict=false
  async function send(action,value){
    const response=await fetch('/live',{
      method:'POST',headers:{'Content-Type':'application/json','X-Orbit-Key':key},
      body:JSON.stringify({id,action,query:value,revision}),signal:AbortSignal.timeout(12000)
    })
    if(response.status===409)conflict=true
    const result=await response.json().catch(()=>null)
    if(!response.ok||!result?.revision)throw Error(result?.error||'Could not reach card storage. Please retry.')
    revision=result.revision
    return result
  }
  const result=await send(creating?'create':'open',creating?query:undefined)
  saved=queued=creating?query:result.query
  inBrowser.save(id,key)
  async function flush(){
    clearTimeout(timer)
    if(working)return working
    if(conflict||queued===saved)return
    working=(async()=>{
      while(queued!==saved){
        const next=queued
        onStatus('Saving…')
        await send('save',next)
        saved=next
      }
      onStatus('Saved · live')
    })().catch(err=>onStatus(err.message,true)).finally(()=>{working=null})
    return working
  }
  return {
    id,query:saved,flush,
    privateURL:()=>location.origin+'/?edit='+id+'#key='+key,
    pending:()=>queued!==saved||!!working,
    update(next){
      if(next===queued||conflict)return
      queued=next
      clearTimeout(timer)
      if(queued===saved&&!working){onStatus('Saved · live');return}
      onStatus('Unsaved changes…')
      timer=setTimeout(flush,1050)
    }
  }
}
