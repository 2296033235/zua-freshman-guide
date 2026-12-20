const {paint,projection}=require('../miniprogram/shared/landscape')
const {schools,route}=require('../miniprogram/shared/guide')
const assert=require('node:assert/strict')
const ctx=new Proxy({},{get:()=>()=>{}})
const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
function intersects(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0}
for(const c of Object.values(schools)){
 const buildings=paint(ctx,c,projection(false,false),1,0,0)
 let hits=0,count=0
 for(const path of c.paths)path.slice(1).forEach((v,i)=>{
  const u=path[i],a=c.nodes[u],b=c.nodes[v]
  buildings.forEach(({id,ground:p})=>{
   if(p.some((pt,j)=>intersects(a,b,pt,p[(j+1)%4]))){console.log('cross',u,v,id,p[0]);hits++}
  })
 })
 for(const a of c.places)for(const b of c.places){
  const x=route(c,a.id,b.id),y=route(c,b.id,a.id)
  assert.equal(x.meters,y.meters)
  assert.ok(Number.isFinite(x.meters)&&x.steps.length>0)
  assert.equal(x.path[0],c.nodes[a.node]);assert.equal(x.path.at(-1),c.nodes[b.node])
  count++
 }
 console.log(c.school,count,'routes;',hits,'building crossings')
 if(hits)process.exitCode=1
}

const {nodes,scale,paths,referenceLoop}=require('../miniprogram/shared/zua')
let total=0
for(let i=1;i<referenceLoop.length;i++){
 const a=referenceLoop[i-1],b=referenceLoop[i]
 assert.ok(paths.some(p=>p.includes(a+' '+b)||p.includes(b+' '+a)),a+' to '+b)
 total+=Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1])
}
assert.equal(Math.round(total*scale),2130)
console.log('Reference loop matches 2,130 m. No field measurements inferred.')
