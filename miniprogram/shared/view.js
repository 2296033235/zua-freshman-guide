const {projection,paint}=require('./landscape')
const limit=(n,a,b)=>Math.max(a,Math.min(n,b))
function inside(x,y,pts){
 let hit=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[i],[u,v]=pts[j]
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)hit=!hit
 }
 return hit
}
class View {
 constructor(canvas,offscreen,school,w,h,dpr,mobile){
  this.canvas=canvas;this.make=offscreen;this.c=school;this.dim=true
  this.resize(w,h,dpr,mobile)
 }
 resize(w,h,dpr,mobile){
  this.w=w;this.h=h;this.mobile=mobile;this.dpr=Math.min(2.5,dpr||1)
  this.canvas.width=Math.floor(w*this.dpr);this.canvas.height=Math.floor(h*this.dpr)
  this.g=this.canvas.getContext('2d')
  this.reload()
 }
 reload(){
  this.pr=projection(this.dim,this.mobile)
  
  this.cache=null;this.fit()
 }
 fit(rt,panel=0,mode='home'){
  this.focusOnly=this.mobile&&['ask','list','origin','about','schools'].includes(mode)
  this.rt=rt
  const compact=this.mobile,isZ=this.c.school==='zua'
  const pad=compact?15:62
  const left=compact?0:panel,right=this.w-(compact?0:24),top=compact?86:44,bottom=this.h-(compact?(panel||145):(mode==='home'?142:32))
  const w=right-left,h=Math.max(108,bottom-top)
  if(this.focusOnly){
   const p=rt?rt.to:{x:400,y:666}
   const [x,y]=this.pr.xy(p.x,p.y)
   this.base=this.k=rt?1.1:.72
   this.cx=this.w/2-x*this.k;this.cy=(top+bottom)/2+22-y*this.k
   return
  }
  const pts=rt?[...rt.path,[rt.to.x,rt.to.y],[rt.from.x,rt.from.y]]:isZ?[[149,264],[357,264],[785,323],[789,683],[239,976],[150,803],[155,589],[790,515]]:compact?[[146,210],[738,308],[636,979],[405,1042],[160,346],[182,735],[742,479]]:[[170,220],[763,300],[817,345],[140,355],[85,525],[586,1025],[256,1025]]
  const xy=pts.map(v=>this.pr.xy(...v)),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1])
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
  let k=Math.min((w-pad*2)/(r-l+1),(h-12)/(b-t+1))
  if(isZ&&compact&&mode==='home'&&!rt&&this.dim)k=Math.min((h-6)/(b-t+1),k*1.065)
  if(rt)k=Math.min(compact?1.35:2.6,(w-(compact?94:204))/(r-l+1),(h-(compact?73:135))/(b-t+1))
  if(!this.dim&&!rt&&!compact)k*=1.03
  if(!rt&&mode!=='home')k=Math.max(k,this.mobile ? .62 : 1.02)
  this.k=limit(k,compact&&rt ? .13 : .24,3.2)
  this.cx=(left+right)/2-this.k*(l+r)/2;this.cy=(top+bottom)/2-this.k*(t+b)/2+(rt?21:0)
  this.base=this.k
 }
 zoom(f,x=this.w/2,y=this.h/2){
  const k=limit(f*this.k,Math.min(.5,this.base*.8),5)
  this.cx=x+(this.cx-x)*k/this.k;this.cy=y+(this.cy-y)*k/this.k;this.k=k;this.clamp()
 }
 move(x,y){this.cx+=x;this.cy+=y;this.clamp()}
 clamp(){
  this.cx=limit(this.cx,-340*this.k,this.w+370*this.k)
  this.cy=limit(this.cy,-430*this.k*this.pr.sy,this.h+435*this.k*this.pr.sy)
 }
 screen(a,b,z=0){
  const [x,y]=this.pr.xy(a,b,z)
  return [this.cx+x*this.k,this.cy+y*this.k]
 }
 render(moving=false){
  const {g,w,h,dpr,k,cx,cy}=this
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#e9efec';g.fillRect(0,0,this.canvas.width,this.canvas.height)
  const key=[this.dim,this.c.school,this.mobile].join()
  if(this.make&&(!this.cache||key!==this.key)){
   try{
    const x=this.mobile?720:1190,y=this.mobile?1080:Math.ceil(1220*this.pr.sy)
    const factor=this.mobile?1.34:Math.min(1.6,3600/(2*Math.max(x,y)))
    const cv=this.make(Math.round(2*x*factor),Math.round(2*y*factor))
    this.buildings=paint(cv.getContext('2d'),this.c,this.pr,factor,x*factor,y*factor)
    this.cache={cv,x,y};this.key=key
   }catch(e){this.make=null;this.cache=null}
  }
  if(this.cache&&(moving||this.mobile&&k*dpr<1.2)&&cx-this.cache.x*k<=0&&cy-this.cache.y*k<=0&&cx+this.cache.x*k>=w&&cy+this.cache.y*k>=h){
   const {cv,x,y}=this.cache
   g.setTransform(dpr,0,0,dpr,0,0)
   g.drawImage(cv,cx-x*k,cy-y*k,x*k*2,y*k*2)
  }else{
   this.buildings=paint(g,this.c,this.pr,dpr*k,dpr*cx,dpr*cy)
  }
  g.setTransform(dpr,0,0,dpr,0,0)
  if(this.rt&&!this.focusOnly)this.drawRoute(g)
 }
 drawRoute(g){
  const a=this.rt.path.map(p=>this.screen(...p))
  g.lineJoin='round';g.lineCap='round'
  function path(color,w){
   g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
   g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  path('#26345645',12);path('#fff',10);path(this.c.school==='zua'?'#0063c4':'#c8102e',6)
  for(let i=1;i<a.length;i++){
   const [x,y]=a[i-1],dx=a[i][0]-x,dy=a[i][1]-y,len=Math.hypot(dx,dy)
   if(len<28)continue
   for(let j=0;j<Math.ceil(len/64);j++){
    const t=(j+.5)/Math.ceil(len/64)
    g.save();g.translate(x+t*dx,y+t*dy);g.rotate(Math.atan2(dy,dx))
    g.strokeStyle='white';g.lineWidth=1.7;g.beginPath();g.moveTo(-2,-2.4);g.lineTo(1,0);g.lineTo(-2,2.4);g.stroke();g.restore()
   }
  }
  for(const [i,color] of [[0,'#197861'],[a.length-1,this.c.school==='zua'?'#06447f':'#ac0824']]){
   g.beginPath();g.arc(...a[i],6.5,0,Math.PI*2);g.fillStyle=color;g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke()
  }
 }
 hit(x,y){
  const u=(x-this.cx)/this.k,v=(y-this.cy)/this.k
  for(const b of this.buildings.slice().reverse()){
   if(!b.id)continue
   if(inside(u,v,b.roof)||inside(u,v,b.foot))return b.id
   for(let j=0;j<4;j++)if(inside(u,v,[b.roof[j],b.roof[(j+1)%4],b.foot[(j+1)%4],b.foot[j]]))return b.id
  }
  if(this.c.school==='zua'){
   for(const id of ['zsport','zfield','zmoon','zqin','zplaza','zalley','zcourt','zwestcourt','zwest','zeast','znorth','zgate']){
    const q=this.c.by[id],[a,b]=this.screen(q.x,q.y)
    const r=['zsport','zfield','zqin','zcourt'].includes(id)?40:25
    if(Math.hypot(x-a,(y-b)/this.pr.sy)<r*this.k)return id
   }
  }
  if(this.c.school==='huel'){
   if(u||v){
    for(const [px,py,id] of [[725,475,'stadium'],[181,475,'westField']]){
     let [cx,cy]=this.screen(px,py)
     if(Math.hypot(x-cx,(y-cy)/this.pr.sy)<this.k*45)return id
    }
   }
  }
 }
 markers(){
  const {rt,mobile,k,w,h}=this,by=this.c.by
  const z=this.c.school==='zua'
  let ids=z?['zlib','zcard','zhospital','zmain','zwfood','zfood','zstudy','zsport','z07','z06','zwest','zgate','zfield','zservice','z05','zeast','z03','z08','z09','zdrone','zgym','znorth','zexpress','zwestexp','zadmin','zmuseum','zcourt','zwestcourt',...this.c.places.filter(p=>p.group==='住宿').map(p=>p.id)]:
    ['hospital','lib','card','dorm','c2','t1','admin','c3','t2','nDorm','c1','south','eastGate','quiet','west']
  if(rt)ids=rt.to.node===rt.from.node?[rt.to.id]:[rt.to.id,rt.from.id]
  if(this.focusOnly)ids=rt?[rt.to.id]:[]
  const result=[],small=mobile||w<930
  for(let i=0;i<ids.length;i++){
   let p=by[ids[i]],start=rt&&i===1
   if(!rt&&z){
    if(k<.86&&i>11&&p.id!=='zfield')continue
    if(k<1.65&&i>=15)continue
    if(p.group==='住宿'&&k<1.95)continue
   }
   if(!rt&&this.c.school==='huel'&&k<.85&&i>7&&p.id!=='south'&&p.id!=='t2')continue
   if(!rt&&p.id==='west'&&k<1.9)continue
   const name=start?'起点 · '+p.name:(!rt&&p.id==='admin'?'行政楼':!rt&&p.id==='t1'&&k<1.05?'教学楼':p.name)
   if(!rt&&p.id==='t2'&&k<1.05)continue
   const mw=(small?12:14)*name.length+(small?38:47),mh=small?28:34
   const anchor=rt&&!this.focusOnly?this.screen(...this.c.nodes[p.node]):this.screen(p.x,p.y,12)
   let [x,y]=anchor
   if(x<-20||x>w+20||y<8||y>h+44)continue
   let X=limit(x,mw/2+6,w-mw/2-6)
   let Y=y-mh-11
   if(!rt&&z){
    if(p.id==='zhospital'&&small){Y+=5;X-=9}
    if(p.id==='zgate'){Y=y+11;X+=8}
    if(p.id==='zfood'){X+=small?22:17;Y+=small?14:3}
    if(p.id==='zwfood'&&small){X-=10;Y+=9}
    if(p.id==='zstudy'&&small){X-=Math.max(0,Math.min(32,91-k*118));Y-=3}
    if(p.id==='zmain'&&small)Y-=8
    X=limit(X,mw/2+6,w-mw/2-6)
   }
   if(!rt&&p.id==='card'){
    const lib=result.find(m=>m.id==='lib')
    if(lib&&Math.abs(lib.y-Y)<mh+9){
     X=Math.min(w-mw/2-6,Math.max(X,lib.x+(lib.w+mw)/2+9))
     if(X-lib.x<(lib.w+mw)/2+6)lib.x=Math.round(X-(lib.w+mw)/2-8)
    }
   }
   if(!rt&&small&&p.id==='admin')Y-=3
   if(!rt&&small&&p.id==='south')Y+=8
   if(!rt&&i>2&&result.some(m=>Math.abs(X-m.x)<(mw+m.w)/2+6&&Math.abs(Y-m.y)<mh+9))continue
   if(start&&result.length){
    const t=result[0],gap=(mw+t.w)/2+8
    if(Math.abs(X-t.x)<gap&&Math.abs(Y-t.y)<mh+9){
     const shift=X<t.x?-1:1,needed=gap-Math.abs(X-t.x)
     if(needed<54&&X+shift*needed/2>mw/2+5&&X+shift*needed/2<w-mw/2-5){
      const dx=Math.ceil(needed/2)
      X+=shift*dx;t.x-=shift*dx;t.dx+=shift*dx
     }else Y=Math.max(y+12,t.y+mh+10)
    }
   }
   result.push({id:p.id,name,icon:p.icon,x:Math.round(X),y:Math.round(Y),w:mw,h:mh,small,dx:Math.round(x-X),start:!!start,down:Y>y,active:!!rt&&!start})
  }
  return result
 }
}
module.exports=View
