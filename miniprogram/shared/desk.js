const G=require('./guide')
const {groups}=require('./photos')
const checked='2026-12-20'
function reviewNote(){
 const due=Date.now()>=Date.parse(checked+'T00:00:00+08:00')+30*86400000
 return '资料核对日期 '+checked+(due?'，已超过 30 天，请先查看最新通知。':'。临时调整请查看官网。')
}
const iconNames={hospital:'校医院',card:'一卡通',lib:'图书馆',jw:'教务处',student:'学生处',zstudent:'学生处',zhospital:'校医院',zcard:'一卡通',zlib:'图书馆',zjw:'教务处'}
class Desk{
 constructor(){this.switch('zua')}
 switch(code){
  this.c=G.schools[code];this.agent=code==='zua'?'小航':'小财';this.origin=this.c.origin
  this.category='全部';this.home()
 }
 home(){this.page='home';this.dest=null;this.answer=null;this.query='';this.history=[];this.step=0;this.backPage='home';this.askText=''}
 list(type='list',q=''){
  this.backPage=this.dest?'place':'home';this.page=type;this.query=q;this.category='全部'
 }
 get place(){return this.c.by[this.dest]}
 get rt(){return this.place?G.route(this.c,this.origin,this.dest):null}
 get related(){return this.place?G.topics(this.dest):[]}
 places(){return G.search(this.c,this.query,this.category)}
 get suggestions(){return (this.place?this.related.map(d=>d.id):this.c.school==='huel'?['medical','replace','hours','major','repair']:['zfirst','zloss','zhours','zmed','zrepair']).filter(id=>!this.answer||id!==this.answer.id).map(id=>G.docs[id])}
 select(id){
  if(this.page==='origin'){this.origin=id;this.page='route';this.step=0;this.query='';return}
  if(id!==this.dest){this.answer=null;this.history=[];this.askText=''}
  this.dest=id;this.page='place';this.step=0;this.query=''
 }
 reply(doc,typed){
  if(!this.dest||!this.related.some(d=>d.id===doc.id)&&doc.id!=='unknown')this.dest=doc.place||null
  this.page='ask';this.answer=doc;this.askText=typed||doc.q;this.query=''
  this.history.push({text:this.askText,doc})
  if(this.history.length>8)this.history.shift()
 }
 submit(str){
  const q=str.trim()
  if(!q)return
  const a=G.ask(this.c,q,this.dest,this.answer&&this.answer.id)
  if(a.start)this.origin=a.start.id
  if(a.category){this.list();this.category=a.category;return}
  if(a.place&&this.dest!==a.place.id){
   this.dest=a.place.id
   if(!a.doc){this.answer=null;this.history=[];this.askText=''}
  }
  if(a.doc)this.reply(a.doc,q)
  if(a.route&&this.place)this.page='route'
  this.query='';this.step=0
 }
 back(){
  if(this.page==='ar'){this.page='route';return}
  if(this.page==='origin'){this.page='route';this.query='';return}
  if(this.page==='route'||this.page==='ask'&&this.dest){this.page='place';return}
  if(this.page==='list'&&this.dest){this.page='place';return}
  this.home()
 }
 data(){
  const c=this.c,p=this.place,rt=this.rt
  const fieldNote=rt&&[rt.from.id,rt.to.id].sort().join('/')==='zgate/zhospital'
    ?'后勤手册标注校医院在南门西侧约 200 米，与图上估算有差异。请认准行政楼 A 楼。':''
  const places=this.places()
  return {fieldNote,gallery:p?groups[p.id]:null,review:reviewNote(),page:this.page,title:c.title,agent:this.agent,school:c.school,schoolName:c.name,campus:c.campus,origin:c.by[this.origin],place:p||null,
   quick:c.quick.map(id=>({id,icon:c.by[id].icon,name:iconNames[id]||c.by[id].name})),
   categories:['全部',...new Set(c.places.map(p=>p.group))],category:this.category,
   query:this.query,places,rt,answer:this.answer,askText:this.askText,suggestions:this.suggestions,
   topics:this.related,step:this.step,leg:rt&&rt.steps[this.step],history:this.history,
   peers:p?c.places.filter(k=>p.node===k.node&&p.id!==k.id):[],
   channels:p&&p.id==='zcard'?'完美校园':p&&p.id==='card'?'河南财经政法大学计划财务处':p&&p.id==='lib'?'河南财经政法大学图书馆':'',
   samples:c.school==='huel'?['校园卡丢了怎么补办？','图书馆几点闭馆？','校医院医保能报多少？','从南门到一教怎么走？']:['校园卡丢了怎么办？','图书馆几点关门？','从南门到02实验楼怎么走？','宿舍怎么报修？']}
 }
}
module.exports=Desk
