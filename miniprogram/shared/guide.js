const {docs,topics}=require('./knowledge')
const refs=require('./sources')
const schools=require('./campus')
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const clean=s=>String(s||'').toLowerCase().replace(/[\s，。、！？,.!?「」“”]/g,'')
const normalize=s=>clean(s).replace(/（|）/g,'').replace(/饭卡|学生卡/g,'校园卡').replace(/丢啦|弄丢|遗失|丢失/g,'丢了').replace(/报消/g,'报销').replace(/医疗保险/g,'医保').replace(/找不到了/g,'丢了').replace(/带啥/g,'带什么').replace(/补(?:一?张|个)(?:新)?(?:校园卡|一卡通|卡)/g,'补卡').replace(/补了卡|补完卡|补过卡/g,'补卡后').replace(/办卡的地方|办卡处/g,'一卡通中心').replace(/下班/g,'上班时间').replace(/赔付/g,'报销').replace(/报多少/g,'报销比例').replace(/闭门|几点关/g,'关门').replace(/看医生/g,'看病').replace(/教室空着/g,'空闲教室')
function input(c,q){
 const s=normalize(q)
 if(c.school!=='zua')return s
 return s.replace(/(\d{1,2})栋(?:宿舍|公寓|寝室)(?:楼)?/g,'$1号公寓')
   .replace(/0?([12356789])号(教学楼|实验楼)/g,'0$1$2').replace(/0([12356789])号楼/g,'0$1楼').replace(/第?(\d{1,2})号(学生)?(宿舍楼|公寓楼|宿舍|寝室楼|寝室|公寓|楼)/g,'$1号公寓')
   .replace(/(宿舍|公寓|寝室)(\d{1,2})(号公寓|栋|号)?/g,'$2号公寓')
   .replace(/(\d{1,2})号公寓(教学楼|实验楼)/g,'$1$2')
}
function containsName(s,n){
 if(/^\d/.test(n)){
  const i=s.indexOf(n)
  if(i<0)return false
  if(i>0&&/\d/.test(s[i-1]))return false
  return !/^\d+$/.test(n)||!/\d/.test(s[i+n.length]||'')
 }
 return s.includes(n)
}
function names(p){return [p.name,...p.alias].map(clean)}
function search(c,q,category='全部'){
 const s=input(c,q)
 return c.places.filter(p=>category==='全部'||p.group===category).map(p=>{
  let score=!s?1:0
  for(const n of names(p)){
   if(s===n)score=Math.max(score,100+n.length)
   else if(containsName(s,n)) score=Math.max(score,20+n.length)
   else if(n.includes(s)&&s)score=Math.max(score,10)
  }
  if(s&&(p.addr.includes(s)||p.group.includes(s)))score=Math.max(score,5)
  return {p,score}
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).map(d=>d.p)
}
function match(c,s){
 let best,score=0
 for(const p of c.places)for(const n of names(p)){
  if(containsName(s,n)&&n.length>score){best=p;score=n.length}
 }
 return best
}
// Sparse character n-gram TF-IDF index, local per school. Only retrieved, authored answers can be returned.
function parts(t){
 let a=[]
 for(let k=1;k<=3;k++)for(let i=0;i<=t.length-k;i++)a.push(t.slice(i,i+k))
 return a
}
const indexes={}
function index(c){
 if(indexes[c.school])return indexes[c.school]
 const rows=Object.values(docs).filter(d=>c.by[d.place])
 const df=new Map()
 const texts=rows.map(d=>[d.q,...d.tags].reduce((v,s)=>v.concat(parts(normalize(s))),[]))
 texts.forEach(tokens=>new Set(tokens).forEach(t=>df.set(t,(df.get(t)||0)+1)))
 function vector(tokens){
  const freq=new Map()
  tokens.forEach(t=>freq.set(t,1+(freq.get(t)||0)))
  let l2=0
  freq.forEach((v,t)=>{let w=(1+Math.log(v))*Math.log(1+rows.length/(df.get(t)||1))*Math.sqrt(t.length);freq.set(t,w);l2+=w*w})
  if(l2)freq.forEach((v,t)=>freq.set(t,v/Math.sqrt(l2)))
  return freq
 }
 const vs=texts.map(vector)
 return indexes[c.school]=s=>{
  const query=vector(parts(s))
  return rows.map((d,i)=>{
   let v=0
   query.forEach((w,t)=>{v+=w*(vs[i].get(t)||0)})
   return {d,v}
  })
 }
}
function fallback(c,p){
 return {id:'unknown',place:p&&p.id,q:'还没有可靠的答复',answer:'没有查到能回答这个问题的官方依据。请以学校最新通知为准，或向相关部门核实。',sources:p?topics(p.id)[0].sources.slice(0,1):[refs[c.school==='huel'?'school':'zua']]}
}
// First issue, replacement, and loss are separate services. Do not route a
// freshman to the replacement counter just because the question has “在哪”.
function newCardIntent(s,context,last){
 const other=/坏了|损坏|能否代办|代领|哪天开学|转账|补办|补领|补发|补卡|换卡|重办|重新办|重新申|丢|遗失|挂失|解挂|不见了|掉了|充值|缴费|改密|密码|激活|绑定|延期|工本费|医保|医疗卡|社保|银行|电话卡|校园网|流量卡|教职工|临时卡|教工|邮政卡|公交|手机卡|借书卡|水卡|电卡|储蓄|门禁卡|信用卡|借书|进馆|请假|报修|转专业/
 if(other.test(s))return false
 if(/身份证/.test(s)&&!/(校园卡|一卡通|领卡|首次|首张)/.test(s)&&last!=='zfirst')return false
 if(last==='zfirst'&&/^(那|还|我|请问)*(要带|带什么|需要什么|需要哪些|用什么|有没有|需不需要|需要带|需要|领卡|去哪|到哪|在哪|几号|几点|什么时候|时间|地点|材料|证件|没领到|漏领|怎么领|怎么拿|谁发|要不要|免费|多少钱|没收到)/.test(s)&&!/(医院|图书馆|报销|食堂|选课|贷款|资助|宿舍|课程|教学楼|报到|窗口|咨询|大厅)/.test(s))return true
 const campusCard=/校园卡|一卡通|餐卡|校园通|新生卡/.test(s)
 if(campusCard&&/办|申请|申领|发放|发卡|领|拿到|怎么拿|去哪拿|要去哪里拿|开通|怎么弄|初次|首次|第一张|首张|新生|制作|制卡|什么时候发|几号发|怎么发|在哪发|哪里发|如何获得|怎么获得/.test(s))return true
 return /办卡(?!处|机)|办(?:理)?(?:一?张)?新卡|办一张卡|领卡|发卡|制卡|首张卡|第一张卡|领取新卡|新卡怎么|新卡如何|申请新卡|新生卡/.test(s)||
  context==='zcard'&&/首次|第一次|新生|开卡|没领|漏领|领卡|申领|如何办理|怎么办理/.test(s)
}
function ask(c,q,ctx,last){
 const s=input(c,q), previous=c.by[ctx]
 let direct=match(c,s)
 if(c.school==='zua'&&newCardIntent(s,ctx,last)){
  return {place:c.by.zcard,doc:docs.zfirst,route:false}
 }
 if(c.school==='zua'&&previous&&clean(q)===clean(previous.prompt))return {place:previous,doc:docs[previous.topic],route:false}
 const exact=Object.values(docs).find(d=>c.by[d.place]&&clean(d.q)===clean(q))
 if(exact)return {doc:exact,place:previous&&topics(previous.id).includes(exact)?previous:c.by[exact.place],route:false}
 if(c.school==='huel'&&previous&&direct&&previous.group===direct.group&&['餐饮','住宿','运动'].includes(previous.group)&&!s.includes(direct.name)&&!/(一餐|二餐|三餐|一食|二食|三食|静苑|雅苑|信苑|东操场|西操场)/.test(s))direct=previous
 if(c.school==='zua'&&previous&&direct&&previous.group===direct.group){
  if(previous.group==='住宿'&&!/\d/.test(s)||previous.group==='餐饮'&&!/东|西/.test(s))direct=previous
 }
 const pair=s.match(/(?:从)?(.+?)(?:到|去|前往|走到)(.+)/)
 let start=pair&&match(c,pair[1]), end=pair&&match(c,pair[2])
 if(c.school==='zua'&&!/报修|门禁|关门|熄灯|入住|住宿费|维修|水电|断电|漏水|几点/.test(s)&&/宿舍|寝室|学生公寓/.test(s)&&!/号公寓|栋/.test(s)&&(!previous||previous.group!=='住宿')&&!(start&&start.group==='住宿'))return {category:'住宿',start}
 if(start&&end&&start.id!==end.id)direct=end
 else start=null
 if(c.school==='zua'&&/挂号信/.test(s))direct=c.by.z06
 let p=direct||previous
 const instant=(doc,place=p)=>({doc,place,route:!!start,start})
 if(/身份证(丢|遗失)|手机(丢|遗失)|钥匙(丢|遗失)|挂科了怎么办|毕业证|医保卡(丢|挂失|补办)/.test(s))return instant(fallback(c,p))
 if(c.school==='huel'){
  if(/(食堂|餐厅|吃饭).*(刷|付款|支付|饭卡|校园卡|扫码)|校园卡.*(吃饭|食堂|餐厅)/.test(s))return instant(docs.pay,previous&&previous.group==='餐饮'?previous:c.by.c2)
  if(previous&&previous.id==='card'&&/进图书馆|入馆|进馆/.test(s))return instant(docs.sync,c.by.card)
  if(/(补办|补卡|新卡).*(图书馆|多久|同步|进馆|进不去)|图书馆.*(补卡|新卡)/.test(s))return instant(docs.sync,c.by.card)
  if(/(医保办|医保).*电话/.test(s))return instant(docs.clinic,c.by.hospital)
  if(p&&p.id==='card'&&/(带什么|证件|材料|要带|需要啥|多少钱|费用|多少元)/.test(s)&&!/挂失|代办/.test(s))return instant(docs.replace)
  if(p&&p.id==='card'&&/(时间|几点|开门|关门|上班)/.test(s))return instant(docs.counter)
  if(p&&p.id==='lib'&&/(带什么|证件|要带|刷卡|进门)/.test(s))return instant(docs.seat)
  if(p&&p.id==='lib'&&/(多少本|几本|借几天|多长时间|借多久)/.test(s))return instant(docs.borrow)
  if(p&&p.id==='hospital'&&/(看牙|牙医|洗牙|口腔科|牙科)/.test(s))return instant(docs.dental)
  if(p&&p.id==='hospital'&&/(开放时间|几点|开门|关门|挂号|值班|什么时候上班)/.test(s))return instant(docs.clinic)
  if(p&&p.id==='card'&&/(代办|网上补办|邮寄|挂失要钱)/.test(s))return instant(fallback(c,p))
  if(p&&/电话|联系方式|号码/.test(s)&&!s.includes('医保')){
   if(p.phone)return instant({...topics(p.id)[0],id:'phone',q:p.name+'怎么联系？',answer:(p.group==='住宿'?'保障服务部郑东校区':p.id==='card'?'信息化管理中心':'校医院 24 小时门诊值班')+'电话为 '+p.phone+'。',sources:[p.id==='hospital'?refs.clinic:p.id==='card'?refs.card:refs.help]})
   return instant(fallback(c,p))
  }
  if(/多少学费|学费.*(多少|几千)|转专业.*(多少绩点|录取分数|必过)|挂失.*费用/.test(s))return instant(fallback(c,p))
 }
 if(previous&&direct&&previous.id!==direct.id&&!start&&/^(怎么回|从这|从这里|从这儿|这里到|现在去)/.test(s))start=previous
 const loc=/(路线|怎么走|如何去|在哪|地址|位置|带我去|导航|怎么去|几分钟|多远|去哪里|前往|怎么到|走到)/.test(s)||!!start
 const explicit=!!direct&&names(direct).some(n=>n===s)
 const onlyLoc=direct&&names(direct).some(n=>s.replace(/^(回到|怎么回到|怎么回|我想回|想去|要去|我要去|我想去|带我去|到|去|找|请问|导航到|请带我去)/,'')===n)
 const shown=p?topics(p.id):[]
 let s2=s
 if(direct){let n=names(direct).sort((a,b)=>b.length-a.length).find(t=>s.includes(t));s2=s.replace(n,'')}
 const policy=/(几点|上班|时间|怎么连|报销|医保|转诊|补办|挂失|丢了|入馆|预约|上限|借书|开门|闭馆|关门|开馆|开放|助学|请假|选课|贷款|补卡|报修|材料|看病|转专业|缴费|带什么|营业时间|付款|支付|刷卡|看牙|还书|充值|急诊|密码|座位|成绩|电话)/.test(s2)
 const forcePolicy=/^(选课|医保|奖学金|助学贷款|转专业|报销|挂号|急诊|借书|报修|成绩|贷款|看病|口腔科|座位预约|还书)$/.test(s)
 const route=!!p&&(loc||onlyLoc||explicit||/^(带我去|导航|路线|去这里|怎么走)$/.test(s))&&!forcePolicy
 if(route&&!policy&&!/补卡机|自助机|挂号信|取件|收快递/.test(s))return {place:p,start,route:true}
 if(c.school==='zua'){
  const z=(key,place)=>{
   const doc=docs[key]
   return {doc,place:place||(shown.includes(doc)?p:c.by[doc.place]),start,route}
  }
  if(/银行卡|信用卡|手机卡|公交卡|社保卡|电话卡|代领|临时卡|教工卡|教职工.*卡|医保卡.*(丢|遗失)|挂号费多少|多少钱一学期|能否代办|保研|录取分|学费多少|吃什么药|诊断病情|洗牙|口腔科/.test(s))return instant(fallback(c,p))
  if(/挂号信|取件|收快递/.test(s))return z('zmail',s.includes('挂号信')?c.by.z06:undefined)
  if(/实验楼|教学楼/.test(s)&&/几点|开放|关门|开门/.test(s))return z('zopen')
  if(/无线|校园网|wifi|怎么联网/.test(s))return z('zwifi')
  if(p&&p.id==='zcard'&&/损坏|坏了|补发/.test(s))return z('zdesk')
  if(/报修|维修|水电|漏水|暖气|跳闸|停电|坏了/.test(s))return z(shown.includes(docs.zclassFix)?'zclassFix':'zrepair')
  if((/(校园卡|一卡通|卡).*(挂失|丢|掉了|不见)|解挂|挂失/.test(s)||p&&p.id==='zcard'&&/丢了|掉了|不见了/.test(s))&&!/补办|补卡|补领|重办|重新办/.test(s))return z('zloss')
  if(/补卡|补办|补领|换卡|重新办|重办|重新申|自助机|工本费|丢了.*新卡/.test(s))return z('zreplace')
  if(/密码/.test(s))return z('zpass')
  if(/充值|充钱|没钱|付款|消费|圈存机/.test(s))return z('zcharge')
  if(p&&p.id==='zcard'&&/几点|时间|电话|上班/.test(s))return z('zdesk')
  if(p&&p.id==='zcard'&&/材料|证件|多少钱|带什么|费用/.test(s))return z('zreplace')
  if(/参保|医保.*电话|医保办.*(问|联系)|交医保/.test(s))return z('zjoin')
  if(/发票|报销材料|报销地点|费用清单|报销时间|报销流程|单据|报销.*(交|资料|材料|时间)|怎么交材料/.test(s))return z('zbills')
  if(p&&p.id==='zhospital'&&/材料|带什么|资料|清单|收件/.test(s))return z('zbills')
  if(/转诊|转院|校外就医|去外院/.test(s)&&!/比例|多少/.test(s))return z('zreferral')
  if(/报销|医保|报多少|能报|报几成/.test(s))return z('zmed')
  if(/急诊|就诊|挂号|值班|看病/.test(s)||p&&p.id==='zhospital'&&/电话|几点|时间|开门|关门/.test(s))return z('zclinic')
  if(/借书|借阅|借几|续借|借多少|借期|还书|借多久/.test(s))return z('zborrow')
  if(/预约|入馆|座位|选座|进馆/.test(s))return z('zseat')
  if(/怎么选|选课|抢课|退课/.test(s))return z('zcourses')
  if(/转专业|换专业|专业分流/.test(s))return z('zmajor')
  if(/课表|成绩|绩点|空闲教室|空教室|课程表/.test(s))return z('zschedule')
  if(/请假|病假|事假|旷课|销假/.test(s))return z('zleave')
  if(/贷款|生源地/.test(s))return z('zloan')
  if(/奖学金|助学金|资助|勤工/.test(s))return z('zaid')
  if(/报名|报到|迎新|入学手续/.test(s))return z('zschool')
  if(/入住|住宿费|分宿舍|被褥|床位/.test(s))return z('zmove')
  if(/门禁|晚归|熄灯/.test(s))return z('zcurfew')
  if(/几点|时间|开门|关门|开放|营业|开馆|闭馆/.test(s)){
   for(const key of ['zhours','zmeals','zcurfew','zopen'])if(shown.includes(docs[key]))return z(key)
   return instant(fallback(c,p))
  }
  if(p&&/电话|联系方式|联系谁/.test(s)){
   if(!p.phone)return instant(fallback(c,p))
   return z(p.group==='住宿'||p.id==='zservice'?'zrepair':p.id==='zstudent'?'zaid':p.id==='zlib'?'zseat':'zoffice')
  }
 }
 const ranked=index(c)(s).map(({d,v})=>{
  const local=shown.includes(d)
  const tokens=d.tags.filter(t=>s.includes(normalize(t)))
  const len=tokens.reduce((a,t)=>Math.max(a,t.length),0)
  let score=v*2.1+Math.min(len,5)*0.32+(local?0.68:0)
  if(!local&&p&&len<=2)score-=0.45
  if(d.q===q)score+=10
  if(d.id==='sync'&&/补卡后|同步|进不去|进不了/.test(s))score+=3
  if(d.id==='replace'&&/补办|补卡要|补卡需|补卡材料|补一张/.test(s))score+=3
  if(d.id==='counter'&&/自助机|补卡机/.test(s)&&loc)score+=3
  if(d.id==='loss'&&/挂失|丢了|不见/.test(s)&&!/补办/.test(s))score+=3
  if(d.id==='bills'&&/材料|资料|单据|发票/.test(s)&&(!p||p.id==='hospital'))score+=2
  if(d.id==='referral'&&/转诊|校外/.test(s)&&!/材料|单据/.test(s))score+=2
  if(d.id==='medical'&&/医保|报销/.test(s)&&!/材料|校外|转诊|参保|缴费|发票|单据|流程|电话/.test(s))score+=2
  if(d.id==='clinic'&&/急诊|挂号/.test(s))score+=2
  if(d.id==='seat'&&/入馆|座位/.test(s)&&!/进不了|同步/.test(s))score+=2
  if(d.id==='hours'&&p&&p.id==='lib'&&/几点|闭馆|开馆|关门|时间/.test(s))score+=2
  if(d.id==='mealTime'&&local&&/几点|营业|开门|关门/.test(s))score+=2
  if(d.id==='dental'&&/洗牙|口腔|牙科/.test(s))score+=3
  if(d.id==='counter'&&local&&/几点|上班|时间/.test(s))score+=2
  if(d.id==='join'&&/参保|交医保|医保缴费/.test(s))score+=3
  return {d,v,len,score,local}
 }).sort((a,b)=>b.score-a.score)
 const a=ranked[0]
 const unsafe=/天气|彩票|股票|外卖|招生分数|录取分|恋爱|工资|八卦|是什么颜色|手机号码|处方|吃什么药|确诊|药量|退学|保证|保研|学费多少|考研|停车费/.test(s)
 let d=a.d
 if(unsafe||(p&&!a.local&&!/(宿舍|公寓|图书馆|校医院|食堂|一卡通)/.test(s)&&/开门|关门|几点|上班时间|生日/.test(s))||(p&&!a.local&&/^(资料|材料|需要什么|要带什么|时间|几点|多少钱|怎么办|怎么弄|电话|在哪里|费用|多少天|上班时间)[呢吗呀啊]?$/.test(s))||(!a.len&&a.v<0.24)||(a.len<2&&a.v<0.13&&!a.local)||(!a.local&&p&&a.len<=2&&a.score<1.1&&!forcePolicy))d=fallback(c,p)
 const dest=d.id==='unknown'?p:(a.local?p:c.by[d.place])
 return {place:dest,doc:d,route:route&&!unsafe,start}
}
function route(c,from,to){
 const src=c.by[from],dst=c.by[to],nodes=c.nodes
 const lengths={},prev={},adj={}
 Object.keys(nodes).forEach(k=>{lengths[k]=Infinity;adj[k]=[]})
 for(const path of c.paths)path.slice(1).forEach((b,i)=>{const a=path[i];adj[a].push(b);adj[b].push(a)})
 lengths[src.node]=0
 const open=new Set(Object.keys(nodes))
 while(open.size){
  let k
  open.forEach(a=>{if(!k||lengths[a]<lengths[k])k=a})
  if(k===dst.node||!isFinite(lengths[k]))break
  open.delete(k)
  for(const n of adj[k]){
   const v=lengths[k]+dist(nodes[k],nodes[n])
   if(v<lengths[n]){lengths[n]=v;prev[n]=k}
  }
 }
 if(!isFinite(lengths[dst.node]))throw Error('Disconnected '+to)
 const keys=[]
 for(let k=dst.node;k;k=prev[k])keys.unshift(k)
 const path=keys.map(k=>nodes[k])
 const meters=Math.round(lengths[dst.node]*c.scale),mins=Math.ceil(meters/75)
 const segments=[]
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],angle=Math.atan2(b[0]-a[0],a[1]-b[1])
  const dir=(Math.round(angle*4/Math.PI)+8)%8
  const d=dist(a,b)*c.scale,last=segments[segments.length-1]
  if(last&&dir===last.dir){last.m+=d;last.end=i;continue}
  segments.push({m:d,dir,end:i})
 }
 const dirs=['北','东北','东','东南','南','西南','西','西北']
 const steps=segments.map(({dir,m,end},i)=>{
  const prev=i&&segments[i-1].dir,turn=(dir-prev+8)%8
  const tip=!i?'出发':turn===4?'掉头':turn>4?'左转':turn?'右转':'直行'
  const name=end===path.length-1?dst.name:c.school==='zua'?({plazaN:'中心广场北侧',squareE:'中心广场东侧',n9:'图书馆西侧',n12:'01 与 02 号楼之间',w4:'西门步道',e6:'体育场一西北侧',e9:'后勤管理处北侧',n6:'综合楼西侧',n2:'07 与 08 号楼之间',courtN:'体育场二北侧'})[keys[end]]:({plaza:'明德广场',axis:'博雅广场南侧',circle:'校园环岛',walk:'湖心步道',northDorm:'西运动场南侧',cross:'西运动场北侧',bridge:'湖上桥',lake:'湖西步道',east:'东侧广场',fork:'公园西侧路口',eastRd:'实验楼南侧',corner:'静苑东侧',shop:'二餐北路口',north:'信苑南侧'})[keys[end]]
  return {tip,dir:dirs[dir],turn:i?turn:0,m:Math.round(m),end,text:tip+'，向'+dirs[dir]+'走约 '+Math.round(m)+' 米'+(name?'，到达'+name:'')}
 })
 if(!steps.length)steps.push({tip:'已到达',dir:'',turn:0,m:0,end:0,text:'起终点在同一区域，请核实具体楼层和窗口。'})
 return {from:src,to:dst,path,steps,meters,mins}
}
module.exports={schools,search,ask,route,topics,docs,refs}
