const Desk=require('./desk'), View=require('./view'), G=require('./guide'), {svg}=require('./icons')
const d=new Desk(),$=s=>document.querySelector(s),map=$('#map')
const mobile=()=>innerWidth<=740
const icon=(n,cls='')=>`<i aria-hidden="true" class="ico ${cls}">${svg(n)}</i>`
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
const btn=(act,title,content,cls='',id='')=>`<button type="button" title="${esc(title)}" aria-label="${esc(title)}" data-act="${act}" data-id="${esc(id)}" class="${cls}">${content}</button>`
const ib=(act,title,n,cls='')=>btn(act,title,icon(n),cls)
const v=new View(map,(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv},d.c,innerWidth,innerHeight,devicePixelRatio,mobile())
let stream=null,cameraToken=0,toastTimer,pending=0,drawKey=''
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
function paint(moving=false){
 v.render(moving)
 const marks=v.markers()
 $('#markers').innerHTML=marks.map(m=>`<button class="marker ${m.small?'small':''} ${m.active?'active':''} ${m.start?'start':''} ${m.down?'reverse':''}" data-act="${m.start?'origin':'select'}" data-id="${m.id}" aria-label="${m.name}" style="left:${m.x}px;top:${m.y}px;--dx:${m.dx}px">${icon(m.icon)}<b>${m.name}</b></button>`).join('')
 if($('#scale')){const m=v.k/d.c.scale,units=[20,50,100,200,500].find(n=>n*m>44)||500;$('#scale').innerHTML=`<span style="width:${Math.round(units*m)}px"></span> ${units} 米`}
}
function frame(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;paint(true)})}
function refHTML(sources){
 return `<div class="refs">${sources.map(s=>`<div class="refRow"><a href="${s.url}" target="_blank" rel="noopener noreferrer">${icon('link')}${s.label}</a>${btn("qr","查看二维码",icon("qr"),"qrBtn",s.id)}</div>`).join('')}</div>`
}
function tools(){
 const home=d.page==='home',title=d.c.title
 $('#chrome').innerHTML=`<div class="topbar">${btn('schools','切换学校',icon(d.c.school==='zua'?'flight':'logo','brandMark')+'<span><strong>'+title+'</strong><small>'+d.c.name+' · '+d.c.campus+'</small></span>'+icon('down','drop'),'brand panel')}
 <div class="mode panel">${btn('tilt','立体地图',icon('layers')+'3D',v.dim?'chosen':'','3d')}${btn('tilt','平面地图',icon('map')+'2D',v.dim?'':'chosen','2d')}</div>${ib('about','地图说明','info','about panel')}</div>
 <div class="buttons">
 ${btn('reset','回到全图','<small>北</small><span style="transform:rotate('+Math.atan2(v.pr.si,v.pr.co*v.pr.sy)+'rad)"></span>','compass panel')}
 <div class="panel zoom">${ib('plus','放大地图','plus')}${ib('minus','缩小地图','minus')}</div>${ib('reset','重置视野','target','target panel')}
 </div>
 <div class="legend"><div id="scale"></div><span>${d.c.school==='zua'?'龙子湖校区示意图 · 距离粗估':'校园示意图 · 距离为估算'}</span></div>`
 document.title=title+' · '+d.c.campus+'导览'
}
function searchbar(input,assistant=false){
 const prompt=assistant?'继续问'+d.agent+'…':'搜地点、问政策'
 return `<form class="searchbar ${assistant?'chatbar':''}">${icon(assistant?'spark':'search')}
 ${input?`<input autocomplete="off" maxlength="150" id="query" aria-label="${prompt}" placeholder="${prompt}" value="${esc(d.query)}" enterkeyhint="search">`:btn('list','搜索地点或政策','<span>搜地点、问政策</span><kbd>/</kbd>','placeholder')}
 ${input?`<button class="primary send" type="submit" aria-label="提交问题">${icon('arrow')}</button>`:btn('ask','问'+d.agent,icon('spark')+'问'+d.agent,'primary askBtn')}</form>`
}
function recs(suggestions,cls=''){
 return `<div class="recs ${cls}">${suggestions.map(t=>btn('topic',t.q,t.q+icon('right'),'rec',t.id)).join('')}</div>`
}
function listBody(){
 const data=d.data(),list=data.places.filter(p=>d.page!=='origin'||p.id!==d.dest)
 return `<div class="categories">${data.categories.map(s=>btn('category',s,s,s===d.category?'selected':'',s)).join('')}</div>
 <div class="items">${list.map(p=>btn('select',p.name,icon(p.icon,'rowIcon')+'<span><b>'+p.name+'</b><small>'+p.addr+'</small></span>'+icon('right'),'item',p.id)).join('')||`<div class="empty">${d.page==='origin'?'没有找到这个起点，请换个名称':'没有匹配地点，可提交问题查询办事指南'}</div>`}</div>`
}
let photoIndex=0,photoTouch=null
const gallery=$('#gallery')
function photoCover(g){
 const first=g.images[0]
 return btn('photo','展开照片 · '+first.title,
  '<img src="'+photoData[first.key]+'" alt="'+esc(first.title)+'"><span class="photoLabel">'+icon('camera')+g.kind+' · '+g.images.length+' 张</span><span class="photoZoom">查看大图</span>','photoCover'+(first.key==='b102'?' clinicCover':''))
}
function showPhoto(index){
 const {gallery:g,place}=d.data()
 if(!g)return
 const n=g.images.length
 photoIndex=(index+n)%n
 const pic=g.images[photoIndex], multi=n>1
 const extra=/参考|周边|地标/.test(g.kind)?'<div class="photoHint">用于辨认周边环境，未确认是所选地点的正面或入口。</div>':''
 gallery.innerHTML='<header><strong>'+place.name+' · '+g.kind+'</strong>'+ib('closePhoto','关闭照片','close','round')+'</header>'+
 '<div class="photoStage"><img src="'+photoData[pic.key]+'" alt="'+esc(pic.title)+'">'+
 (multi?ib('prevPhoto','上一张','back','photoPrev')+ib('nextPhoto','下一张','right','photoNext'):'')+'</div>'+
 '<section class="photoInfo" aria-live="polite"><div class="photoLine"><strong>'+esc(pic.title)+'</strong><span>'+ (photoIndex+1)+' / '+n+'</span></div>'+
 extra+'<a href="'+pic.source+'" target="_blank" rel="noopener noreferrer">'+icon('link')+'图片来源 · '+esc(pic.credit)+'</a></section>'
 if(!gallery.open)gallery.showModal()
 else gallery.querySelector('[data-act="closePhoto"]').focus({preventScroll:true})
}
gallery.addEventListener('click',e=>{
 if(e.target!==gallery)return
 const b=gallery.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)gallery.close()
})
gallery.addEventListener('touchstart',e=>{photoTouch=e.touches.length===1?e.touches[0]:null},{passive:true})
gallery.addEventListener('touchend',e=>{
 if(!photoTouch||!gallery.open)return
 const dx=e.changedTouches[0].clientX-photoTouch.clientX,dy=e.changedTouches[0].clientY-photoTouch.clientY
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))showPhoto(photoIndex+(dx<0?1:-1))
 photoTouch=null
},{passive:true})
gallery.addEventListener('close',()=>{gallery.innerHTML=''})
function routes(rt){
 return `<div class="trip">${btn('origin','更换起点','<i></i>'+rt.from.name+icon('down'),'origin')}${icon('walk')}<b>约 ${rt.meters} 米</b><b>约 ${rt.mins} 分钟</b></div><div class="estimate">路线示意 · 距离和时间未经实地测量</div>`
}
function call(p){
 return p&&p.phone?`<a class="call" href="tel:${p.phone}">${icon('phone')}${p.phone}</a>`:''
}
function content(){
 const s=d.data(),{place:p,rt,page}=s
 if(page==='home')return `<section class="dock panel">${searchbar(false)}<div class="quick">${s.quick.map(k=>btn('select',k.name,icon(k.icon)+k.name,'',k.id)).join('')}${btn('list','全部地点',icon('all')+'全部','all')}</div></section>`
 let title='',body='',foot='',back=false
 const navButton=()=>btn('route','查看步行路线',icon('nav')+'步行路线','primary wide')
 const header=p?`<div class="placeTitle">${icon(p.icon,'rowIcon')}<h2>${p.name}</h2></div>`:''
 if(page==='place'){
  title=header
  body=`<p class="addr">${icon('pin')}${p.addr}</p>${s.gallery?photoCover(s.gallery):''}${routes(rt)}
  ${s.fieldNote?'<div class="fieldNote">'+s.fieldNote+'</div>':''}
  ${s.peers.length?'<div class="peers">'+s.peers.map(k=>btn('select',k.name,k.name+icon('right'),'',k.id)).join('')+'</div>':''}
  <div class="prompt">${icon('spark')}<b>${d.agent}</b><span>${p.prompt}</span></div>${recs(s.topics)}
  ${p.phone?'<div class="contact">咨询电话 '+call(p)+'</div>':''}`
  foot=navButton()+ib('ask','继续提问','spark','secondary square')
 }else if(page==='list'||page==='origin'){
  back=!!p;title=page==='origin'?'选择起点':'查找地点与服务'
  body=`${searchbar(true)}<section id="results">${listBody()}</section>`
 }else if(page==='ask'){
  back=!!p;title=`<span class="assistant">${icon('spark')}问${d.agent}</span>`
  body=s.history.length?s.history.map(({doc,text},i)=>`<div class="qa ${i===s.history.length-1?'last':''}"><p class="bubble">${esc(text)}</p>
   <article><h3>${doc.q}</h3><p>${doc.answer}</p>${refHTML(doc.sources)}<div class="reviewStamp">${s.review}</div></article></div>`).join(''):
   `<div class="intro"><h3>${p?'想了解'+p.name+'的什么信息？':'你好，我是'+d.agent}</h3><p>可以问我怎么走、要带什么，或者从下面选一个问题。</p></div>`
  if(s.history.length&&p){
   const destination=s.answer.id==='zfirst'?'去咨询窗口':'去'+p.name
   body+=`<div class="inlineActions">${btn('route',destination,icon('nav')+destination,'mini')+call(p)}</div>`
   if(s.channels)body+=btn('copy','复制公众号名称','复制公众号名 · '+s.channels,'copy',s.channels)
  }
  body+=`<h4>${s.history.length?'继续问':'常见问题'}</h4>${recs(s.suggestions.slice(0,5),'follow')}`
  foot=searchbar(true,true)
 }else if(page==='route'){
  back=true;title='步行路线'
  body=`<div class="routePair">${btn('origin','更换起点','<i></i>'+rt.from.name+icon('down'),'origin')}${ib('swap','交换起终点','swap')}<span>${icon('pin')}${p.name}</span></div>
  <div class="metrics">${icon('walk')}约 ${rt.mins} 分钟 <span>${rt.meters} 米</span></div>
  <div class="estimate">路线示意 · 未实测，不跟踪当前位置</div>
  ${s.fieldNote?'<div class="fieldNote">'+s.fieldNote+'</div>':''}
  <div class="steps">${rt.steps.map((a,i)=>`<p><b>${i+1}</b>${a.text}</p>`).join('')}</div>
  <div class="note">${d.c.school==='zua'?'距离按校工会公布的 2.13 公里环线估算，步速按每分钟 75 米计算。请以现场指示为准。':'依据校园平面图估算，未使用实时定位。请以现场标识和通行情况为准。'}</div>
  ${d.c.school==='zua'?refHTML(rt.from.id==='zstudy'||rt.to.id==='zstudy'?[G.refs.zpath,G.refs.zloop]:s.fieldNote?[G.refs.zmap,G.refs.zloop]:[G.refs.zloop]):''}
  ${s.answer?'<article><h3>'+s.answer.q+'</h3><p>'+s.answer.answer+'</p>'+refHTML(s.answer.sources)+'</article>':''}
  ${recs(s.topics.slice(0,2))}`
  foot=(rt.meters>0?btn('ar','AR 方向示意',icon('camera')+'AR 方向示意','primary wide'):'')+btn('ask','问'+d.agent,icon('spark')+'问'+d.agent,'secondary')
 }else if(page==='schools'){
  title='切换学校'
  body=Object.values(G.schools).map(c=>btn('school',c.name,icon('school','rowIcon')+'<span><b>'+c.name+'</b><small>'+c.campus+'</small></span>'+icon(d.c===c?'check':'right'),'item',c.school)).join('')
 }else if(page==='about'){
  title='地图说明'
  body=`<article><h3>${d.c.title} · 非官方演示版</h3><p>${d.c.school==='zua'?'根据郑航《2026 级本科生入学手册》第 24 页校园平面图和后勤手册绘制。楼体高度、入口、路线与里程为示意，原图未标比例尺。':'依据所提供的河南财经政法大学郑东校区平面图绘制。楼体高度、入口、部分服务位置和路线均为示意，待建区域及校内变化以现场为准。'}</p></article>${d.c.school==='zua'?refHTML([G.refs.zentry,G.refs.zmap,G.refs.zloop,G.refs.zpath]):''}
  <h4>怎样找路？</h4><p>点击建筑或地点标记，选择步行路线。起点默认为${d.c.by[d.c.origin].name}，可手动更换。拖动地图平移，双指或滚轮缩放。点指北针恢复视野。</p>
  <h4>怎样查政策？</h4><p>问${d.agent}会检索本地整理的官方资料。请按答案标注的年份核对适用范围，以学校最新通知为准。外部链接需联网。</p>
  <div class="reviewStamp">${s.review}</div>
  <h4>隐私说明</h4><p>不读取定位和学号。只有主动开启实景示意才会申请摄像头权限，画面仅在本机显示，不保存、不上传。</p>`
 }
 return `<section class="sheet panel ${page}" aria-label="校园服务"><header>${back?ib('back','返回','back','round'):''}<div class="heading">${title}</div>${ib('home','关闭','close','round')}</header><div class="scroll">${body}</div>${foot?'<footer>'+foot+'</footer>':''}</section>`
}
function show(fit=true,focus=false){
 document.documentElement.dataset.school=d.c.school
 const ar=d.page==='ar'
 if(!ar)stopCamera()
 $('#app').className=d.page==='home'?'home':'open '+d.page
 if(ar){$('#sheet').innerHTML='';$('#markers').innerHTML='';$('#chrome').innerHTML='';showAR();return}
 tools()
 $('#sheet').innerHTML=content()
 const sheet=$('.sheet')
 if(fit){
  v.fit(d.rt,sheet?(mobile()?sheet.offsetHeight:sheet.offsetWidth+40):0,d.page)
 }
 paint()
 if(focus&&$('#query'))$('#query').focus({preventScroll:true})
 if(d.page==='ask'&&$('.last'))$('.scroll').scrollTop=$('.last').offsetTop-12
}
function stopCamera(){
 cameraToken++
 if(stream)stream.getTracks().forEach(t=>t.stop())
 stream=null;$('#ar').innerHTML=''
}
async function showAR(){
 const rt=d.rt
 if(!$('#ar video')){
  $('#ar').innerHTML=`<video muted autoplay playsinline></video><div class="arTop">${ib('back','退出实景','close','round')}<strong>实景示意</strong><span>手动切换 · 无实时定位</span></div><div id="arLeg"></div><div id="cameraStatus">正在请求相机权限… 箭头仅作示意</div>`
  activateCamera()
 }
 const a=rt.steps[d.step],last=d.step===rt.steps.length-1
 $('#arLeg').innerHTML=`<div class="arWay">${icon('arrow')}<b>${a.tip} · 向${a.dir} ${a.m} 米</b></div><div class="arCard panel"><b>${icon('pin')}${rt.to.name}</b><p>第 ${d.step+1} / ${rt.steps.length} 段　${a.text}</p><div>${d.step?btn('prev','上一步','上一步','secondary'):''}${btn('next','下一步',last?'结束示意':'下一步','primary wide')}</div></div>`
 $('.arWay .ico').style.transform='rotate('+a.turn*45+'deg)'
}
async function activateCamera(){
 const token=++cameraToken
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
  if(token!==cameraToken){s.getTracks().forEach(t=>t.stop());return}
  stream=s;$('#ar video').srcObject=s;$('#cameraStatus').textContent='相机仅作背景，箭头不随位置或朝向更新'
 }catch(err){if(token===cameraToken)$('#cameraStatus').textContent='未开启相机，已切换为箭头示意 · 无定位'}
}
function action(act,id){
 switch(act){
  case 'photo':showPhoto(0);return
  case 'nextPhoto':showPhoto(photoIndex+1);return
  case 'prevPhoto':showPhoto(photoIndex-1);return
  case 'closePhoto':gallery.close();return
  case 'select':d.select(id);break
  case 'home':d.home();break
  case 'back':d.back();break
  case 'plus':case 'minus':v.zoom(act==='plus'?1.27:1/1.27);paint();return
  case 'reset':show(true);return
  case 'tilt':v.dim=id==='3d';v.reload();break
  case 'list':case 'origin':d.list(act);break
  case 'category':d.category=id;$('#results').innerHTML=listBody();return
  case 'ask':d.page='ask';break
  case 'topic':d.reply(G.docs[id]);break
  case 'route':d.page='route';d.step=0;break
  case 'swap':{const prev=d.origin;d.origin=d.dest;d.dest=prev;d.answer=null;d.history=[];break}
  case 'ar':d.page='ar';d.step=0;break
  case 'prev':d.step--;break
  case 'next':if(d.step===d.rt.steps.length-1)d.back();else d.step++;break
  case 'schools':case 'about':d.home();d.page=act;break
  case 'school':d.switch(id);v.c=d.c;v.reload();break
  case 'qr':{
   const ref=G.refs[id],el=$('#qr')
   el.innerHTML='<header><b>'+ref.label+'</b>'+ib('hideQr','关闭二维码','close','round')+'</header><img class="code" alt="官方链接二维码" src="'+qrs[id]+'"><p>用手机扫码查看，或 <a href="'+ref.url+'" target="_blank" rel="noopener noreferrer">打开原文</a></p>'
   el.showModal();return}
  case 'hideQr':$('#qr').close();return
  case 'copy':navigator.clipboard.writeText(id).then(()=>toast('已复制公众号名称')).catch(()=>toast(id));return
 }
 show(true,act==='list'||act==='ask')
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el)action(el.dataset.act,el.dataset.id)})
document.addEventListener('input',e=>{if(e.target.id==='query'){d.query=e.target.value;if($('#results'))$('#results').innerHTML=listBody()}})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const q=$('#query').value.trim()
 if(!q)return toast('请输入地点或问题')
 if(d.page==='origin'){const p=d.places().find(p=>p.id!==d.dest);if(!p)return toast('换个起点试试');d.select(p.id)}
 else d.submit(q)
 show()
})
document.addEventListener('keydown',e=>{
 if(gallery.open){
  if(e.key==='ArrowLeft')showPhoto(photoIndex-1)
  if(e.key==='ArrowRight')showPhoto(photoIndex+1)
  return
 }
 if($('#qr').open)return
 if(e.key==='Escape')return action('back')
 if(e.target.tagName==='INPUT')return
 if(d.page==='ar')return
 if(e.key==='/'){e.preventDefault();action('list')}
 if(e.target===map){
  if(e.key==='+'||e.key==='=')action('plus')
  if(e.key==='-')action('minus')
  if(e.key.startsWith('Arrow')){e.preventDefault();v.move(({ArrowLeft:50,ArrowRight:-50})[e.key]||0,({ArrowUp:50,ArrowDown:-50})[e.key]||0);paint()}
 }
})
const fingers=new Map()
let moved=false,startPt=null,timer
const gap=()=>{const [a,b]=[...fingers.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0}
map.addEventListener('pointerdown',e=>{
 map.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=fingers.size>1;startPt=[e.clientX,e.clientY]
})
map.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return
 const prev=fingers.get(e.pointerId),old=gap()
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(Math.hypot(e.clientX-startPt[0],e.clientY-startPt[1])>4)moved=true
 if(!moved)return
 if(fingers.size===2&&old>0){
  const [a,b]=[...fingers.values()]
  v.zoom(gap()/old,(a.x+b.x)/2,(a.y+b.y)/2)
 }else v.move(e.clientX-prev.x,e.clientY-prev.y)
 frame()
})
function finish(e){
 fingers.delete(e.pointerId)
 if(fingers.size)return
 if(pending){cancelAnimationFrame(pending);pending=0}
 if(!moved&&e.type==='pointerup'){
  const id=v.hit(e.clientX,e.clientY)
  if(id)return action('select',id)
  if(d.page!=='home')return action('home')
 }
 paint()
}
map.addEventListener('pointerup',finish);map.addEventListener('pointercancel',finish)
map.addEventListener('wheel',e=>{
 e.preventDefault();v.zoom(Math.exp(-limitWheel(e.deltaY)*.002),e.clientX,e.clientY);frame()
 clearTimeout(timer);timer=setTimeout(()=>paint(),120)
},{passive:false})
function limitWheel(y){return Math.max(-180,Math.min(180,y))}
window.addEventListener('resize',()=>{
 if(mobile()&&document.activeElement&&document.activeElement.id==='query')return
 v.resize(innerWidth,innerHeight,devicePixelRatio,mobile());show()
})
window.addEventListener('pagehide',stopCamera)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.page==='ar')action('back')})
show()
