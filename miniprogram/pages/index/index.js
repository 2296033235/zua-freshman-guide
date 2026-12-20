const Desk=require('../../shared/desk')
const View=require('../../shared/view')
const G=require('../../shared/guide')
const icons=require('./icons')
const info=()=>wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
const pinch=pts=>pts.length>1?Math.hypot(pts[0].clientX-pts[1].clientX,pts[0].clientY-pts[1].clientY):0
Page({
 data:{albumOpen:false,photoIndex:0,i:icons,page:'home',marks:[],quick:[],menuTop:36,safe:10,tilted:true,leg:null,place:null,rt:null,category:'全部',query:'',answer:null,schoolOptions:Object.values(G.schools).map(({school,name,campus})=>({school,name,campus}))},
 onLoad(){this.desk=new Desk();this.layout()},
 layout(){
  const sys=info(),menu=wx.getMenuButtonBoundingClientRect()
  this.setData({menuTop:menu.top||sys.statusBarHeight+6,menuBottom:menu.bottom+12,
   safe:Math.max(10,sys.screenHeight-(sys.safeArea||{bottom:sys.screenHeight}).bottom),
   H:sys.windowHeight,W:sys.windowWidth})
 },
 onReady(){
  this.createSelectorQuery().select('#campus').fields({node:true,size:true}).exec(result=>{
   if(!result[0]||!result[0].node){wx.showToast({title:'当前版本未提供画布',icon:'none'});return}
   const canvas=result[0].node
   const make=wx.createOffscreenCanvas?((width,height)=>wx.createOffscreenCanvas({type:'2d',width,height})):null
   this.view=new View(canvas,make,this.desk.c,this.data.W,this.data.H,info().pixelRatio,true)
   this.update()
  })
 },
 onResize(){
  this.layout()
  if(!this.view)return
  this.view.resize(this.data.W,this.data.H,info().pixelRatio,true);this.update()
 },
 onHide(){if(this.desk.page==='ar'){this.desk.back();this.update()}},
 onUnload(){clearTimeout(this.redrawTimer)},
 update(keep=false){
  const d=this.desk,s=d.data()
  const {H,menuBottom,W}=this.data
  const large=['list','origin','ask','about'].includes(s.page)
  const height=Math.floor(Math.min(H-menuBottom-6,s.page==='schools'?245:H*(large ? .78 : .52)))
  const state=Object.assign({},s,{height,tilted:this.view?this.view.dim:true,scrollTo:'',cameraFailed:false})
  if(s.school!==this.data.school)state['i.red']=s.school==='zua'?icons.blue:icons.red
  this.setData(state,()=>{
   if(s.page==='ask'&&s.history.length)this.setData({scrollTo:'qa'+(s.history.length-1)})
  })
  const v=this.view
  if(!v||s.page==='ar')return
  if(!keep)v.fit(s.rt,s.page==='home'?0:height,s.page)
  this.render()
 },
 render(fast=false){
  const v=this.view
  if(!v)return
  v.render(fast)
  this.setData({marks:v.markers().map(m=>Object.assign({},m,{x:m.x-m.w/2,dx:m.dx+m.w/2-5})),north:Math.round(180*Math.atan2(v.pr.si,v.pr.co*v.pr.sy)/Math.PI)})
 },
 act(e){
  const {a,id}=e.currentTarget.dataset,d=this.desk,v=this.view
  if(!v)return
  switch(a){
   case 'photo':this.setData({albumOpen:true,photoIndex:0});return
   case 'closePhoto':this.setData({albumOpen:false});return
   case 'photoSource':wx.setClipboardData({data:this.data.gallery.images[this.data.photoIndex].source});return
   case 'home':d.home();break
   case 'back':d.back();break
   case 'select':d.select(id);break
   case 'topic':d.reply(G.docs[id]);break
   case 'ask':d.page='ask';break
   case 'route':d.page='route';d.step=0;break
   case 'list':case 'origin':d.list(a);break
   case 'filter':d.category=id;this.setData({category:id,places:d.places()});return
   case 'schools':case 'about':d.home();d.page=a;break
   case 'school':d.switch(id);v.c=d.c;v.reload();break
   case 'swap':{const from=d.origin;d.origin=d.dest;d.dest=from;d.history=[];d.answer=null;break}
   case 'source':wx.navigateTo({url:'/pages/source/source?id='+id+'&school='+d.c.school});return
   case 'channel':wx.setClipboardData({data:this.data.channels});return
   case 'tel':wx.makePhoneCall({phoneNumber:d.place.phone});return
   case 'zoom':v.zoom(id==='in'?1.3:1/1.3);this.render();return
   case 'tilt':v.dim=!v.dim;v.reload();break
   case 'reset':break
   case 'ar':d.page='ar';d.step=0;break
   case 'prev':d.step=Math.max(0,d.step-1);this.setData({step:d.step,leg:d.rt.steps[d.step]});return
   case 'next':if(d.step+1<d.rt.steps.length){d.step++;this.setData({step:d.step,leg:d.rt.steps[d.step]});return}
    d.back();break
  }
  this.update()
 },
 photoChange(e){this.setData({photoIndex:e.detail.current})},
 photoStep(e){
  const count=this.data.gallery.images.length
  this.setData({photoIndex:(this.data.photoIndex+Number(e.currentTarget.dataset.step)+count)%count})
 },
 input(e){
  const d=this.desk
  d.query=e.detail.value
  this.setData({query:d.query,places:d.places()})
 },
 submit(e){
  const d=this.desk,q=(e.detail.value||d.query).trim()
  if(!q){wx.showToast({title:'请输入地点或问题',icon:'none'});return}
  if(d.page==='origin'){
   const p=d.places().find(o=>o.id!==d.dest)
   if(!p){wx.showToast({title:'换个起点试试',icon:'none'});return}
   d.select(p.id)
  }else d.submit(q)
  wx.hideKeyboard();this.update()
 },
 touchStart(e){
  const a=e.touches[0]
  this.touch={x:a.clientX,y:a.clientY,gap:pinch(e.touches),drag:e.touches.length>1}
 },
 touchMove(e){
  const v=this.view,t=this.touch,a=e.touches[0]
  if(!v||!t||!a)return
  const dx=a.clientX-t.x,dy=a.clientY-t.y,gap=pinch(e.touches)
  if(Math.hypot(dx,dy)>4||gap)t.drag=true
  if(!t.drag)return
  if(gap&&t.gap)v.zoom(gap/t.gap,(a.clientX+e.touches[1].clientX)/2,(a.clientY+e.touches[1].clientY)/2)
  else if(!gap&&!t.gap)v.move(dx,dy)
  t.gap=gap;t.x=a.clientX;t.y=a.clientY
  if(!this.redrawTimer)this.redrawTimer=setTimeout(()=>{this.redrawTimer=null;this.render(true)},30)
 },
 touchEnd(e){
  if(!this.view||!this.touch)return
  if(e.touches.length){this.touchStart(e);this.touch.drag=true;return}
  const t=this.touch;this.touch=null
  clearTimeout(this.redrawTimer);this.redrawTimer=null
  if(t.drag){this.render();return}
  const id=this.view.hit(t.x,t.y)
  if(id)this.desk.select(id)
  else if(this.desk.page!=='home')this.desk.home()
  else return
  this.update()
 },
 cameraError(){this.setData({cameraFailed:true})}
})
