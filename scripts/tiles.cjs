// Run only when the bundled artwork changes. Use Sharp 0.34+ as a local dev tool.
const sharp=require('sharp')
const fs=require('node:fs/promises')
async function build(){
  const {default:sky}=await import('../public/sky.mjs')
  const {exampleMap,slots}=await import('../public/fast.mjs')
  const {tile}=await import('../lib/globe.mjs')
  const data=Buffer.from(sky.split(',')[1],'base64')
  const map=exampleMap()
  for(const [i,index] of slots.entries()){
    const x=660+(i%2)*420,y=2+Math.floor(i/2)*280
    const jpg=await sharp(data).extract({left:x,top:y,width:420,height:280}).jpeg({quality:84,mozjpeg:true}).toBuffer()
    await fs.writeFile('public/galaxy/'+(i+1)+'.svg',tile(i,jpg.toString('base64'),map.planets[index]))
  }
}
build().catch(err=>{console.error(err);process.exitCode=1})
