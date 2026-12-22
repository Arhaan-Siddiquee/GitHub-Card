import {page} from '../../lib/wall.mjs'
import {installedMap,splitNative,exampleMap} from '../../public/fast.mjs'
import {userOK,owner,read} from '../../public/model.mjs'
import {liveStore,validId} from '../../lib/storage.mjs'
import sky from '../../public/sky.mjs'

const headers={
  'Content-Type':'text/html; charset=utf-8',
  'Content-Security-Policy':"default-src 'none'; style-src 'self' 'unsafe-inline'; img-src https: data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'",
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Cache-Control':'no-cache, max-age=0, must-revalidate',
  'Netlify-CDN-Cache-Control':'public, s-maxage=60'
}

export async function readProfile(user){
  const response=await fetch('https://api.github.com/graphql',{
    method:'POST',signal:AbortSignal.timeout(7500),
    headers:{Authorization:'bearer '+process.env.GH_TOKEN,'User-Agent':'orbit-readme','Content-Type':'application/json'},
    body:JSON.stringify({variables:{user},query:`query($user:String!){
      repository(owner:$user,name:$user){
        isPrivate object(expression:"HEAD:README.md"){... on Blob {isBinary byteSize text}}
      }
    }`})
  })
  if(!response.ok)throw Error('GitHub unavailable')
  const {data}=await response.json()
  const repo=data?.repository
  const file=repo?.object
  if(repo?.isPrivate!==false||file?.isBinary||file?.byteSize>100000||!file?.text)return null
  return file.text
}

export default async req=>{
  try{
    const query=new URL(req.url).searchParams
    const id=query.get('live')
    let settings
    let user=query.get('user')||owner
    if(id){
      if(!validId(id))return new Response('Invalid live ID',{status:400})
      const config=await (await liveStore()).get(id,{type:'json'})
      if(!config)return new Response('Card not found',{status:404})
      settings=new URLSearchParams(config.query)
      user=settings.get('user')
    }
    if(!user||!userOK.test(user))return new Response('Invalid username',{status:400})
    const md=await readProfile(user)
    if(!md)return new Response('A public profile README.md under 100 KB is required.',{status:404})
    let planets=[]
    if(query.get('map')==='1'||splitNative(md)){
      if(settings?.has('p'))planets=read(settings).planets
      else planets=installedMap(md,user)??(user===owner?exampleMap().planets:[])
    }
    return new Response(page(md,user,id,sky,planets),{headers})
  }catch{
    return new Response('Could not read this profile. Try again shortly.',{status:503})
  }
}
export const config={path:'/wall',rateLimit:{windowLimit:45,windowSize:60,aggregateBy:['ip','domain']}}
