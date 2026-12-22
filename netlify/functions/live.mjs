import {liveStore,saveCard} from '../../lib/storage.mjs'

export default async req=>{
  try{return await saveCard(req,await liveStore())}
  catch{return Response.json({error:'Storage unavailable. Retry shortly.'},{status:503})}
}
export const config={path:'/live',rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip','domain']}}
