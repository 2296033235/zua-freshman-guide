const {schools,ask,docs,topics,search}=require('../miniprogram/shared/guide')
const assert=require('node:assert/strict')
let checks=0
for(const c of Object.values(schools)){
 for(const p of c.places){
  assert.ok(topics(p.id).some(d=>d.id===p.topic))
  const hit=ask(c,p.name)
  assert.equal(hit.place.id,p.id,p.name)
  assert.ok(hit.route,p.name)
  assert.ok(search(c,p.name).some(x=>x.id===p.id))
  checks++
 }
 for(const t of Object.values(docs).filter(t=>c.by[t.place])){
  const a=ask(c,t.q,t.place)
  assert.equal(a.doc.id,t.id,t.q)
  assert.ok(a.doc.sources.length&&a.doc.sources.every(s=>s.url.startsWith('https://')))
  checks++
 }
}
const byContext={
 hospital:{'那需要什么材料':'bills','去校外呢':'referral','几时挂号':'clinic','怎么参保':'join','怎么预约洗牙':'dental','能报多少':'medical','有急诊吗':'clinic','可以开药方吗':'unknown','几点关门':'clinic'},
 card:{'要带什么':'replace','最低余额是多少':'replace','在哪里补卡':'replace','几点上班':'counter','挂失':'loss','如何解挂':'loss','校园卡没钱了':'charge','补卡后进不了图书馆':'sync','改密码':'password','能代办吗':'unknown','身份证丢了怎么办':'unknown','什么时候能进图书馆':'sync','什么时候下班':'counter'},
 lib:{'开到几点':'hours','冬季闭馆时间':'hours','入馆预约':'seat','可以借几本':'borrow','要带什么':'seat','怎么续借':'borrow','可以带猫吗':'unknown','电话是多少':'unknown'},
 student:{'请病假':'leave','助学金标准':'aid','国家助学贷款':'loan'},
 jw:{'选修课':'courses','查分数':'grades','什么时候转专业':'major'},
 '':{'我校园卡找不到了':'loss','怎么补办饭卡':'replace','教室查询':'schedule','哪里有空教室':'room','宿舍灯坏了怎么报修':'repair','图书馆几点关门':'hours','食堂可以刷校园卡吗':'pay','有几个餐厅':'meals','贷款能申请多少':'loan','医保报销上限':'medical','怎么买股票':'unknown','今天的天气':'unknown','如何保研':'unknown','入学要交多少学费':'unknown','学校有什么猫':'unknown'}
}
let fail=0
for(const [id,qs] of Object.entries(byContext))for(const [q,t] of Object.entries(qs)){
 let resp=ask(schools.huel,q,id)
 if(resp.doc?.id!==t){console.log('mismatch',id,q,t,resp.doc?.id);fail++}
 checks++
}
const a=ask(schools.huel,'从一教到校医院怎么走')
assert.ok(a.route&&a.start.id==='t1'&&a.place.id==='hospital')
const m=ask(schools.huel,'从南门到校医院怎么走，医保能报多少')
assert.ok(m.route&&m.doc.id==='medical'&&m.start.id==='south')
const pair=ask(schools.huel,'从图书馆到一卡通中心需要什么材料')
assert.ok(pair.route&&pair.start.id==='lib'&&pair.doc.id==='replace')
const ret=ask(schools.huel,'怎么回到南门','hospital')
assert.ok(ret.route&&ret.start.id==='hospital'&&ret.place.id==='south')
const Desk=require('../miniprogram/shared/desk'),desk=new Desk()
desk.submit('医院看病能报销多少')
desk.submit('去图书馆')
assert.ok(desk.page==='route'&&!desk.answer)
const z=ask(schools.zua,'校医院报销多少')
assert.equal(z.doc.id,'zmed')
assert.equal(desk.c.school,'zua')
for(const [q,id] of Object.entries({
 '校园卡丢了怎么办':'zloss','补办一卡通带什么':'zreplace','校园网怎么连':'zwifi','转专业流程':'zmajor',
 '选课时间':'zcourses','图书馆几点开门':'zhours','图书馆能借几本书':'zborrow','图书馆怎么预约':'zseat',
 '东苑餐厅几点开门':'zmeals','宿舍报修':'zrepair','校医院急诊电话':'zclinic','病假怎么办':'zleave',
 '什么时候报到':'zschool','助学贷款':'zloan','宿舍门禁':'zcurfew','天气怎么样':'unknown'
})){
 const a=ask(schools.zua,q)
 if(a.doc?.id!==id){fail++;console.log(q,id,a.doc?.id)}
 checks++
}
for(let i=1;i<=27;i++){
 let r=ask(schools.zua,'从'+i+'号楼到图书馆怎么走')
 assert.equal(r.start.id,'zd'+i)
 assert.ok(r.route&&r.place.id==='zlib')
 checks++
}
for(const p of schools.zua.places)for(const t of topics(p.id)){
 assert.ok(t.sources.every(s=>!s.url.includes('huel.edu.cn')))
}
assert.equal(ask(schools.zua,'01号楼').place.id,'zstudy')
assert.equal(ask(schools.zua,'03号教学楼').place.id,'z03')
assert.equal(ask(schools.zua,'挂号信去哪里领').doc.id,'zmail')
assert.equal(ask(schools.zua,'宿舍在哪').category,'住宿')
assert.equal(ask(schools.zua,'02实验楼几点开门').doc.id,'zopen')
assert.equal(ask(schools.zua,'什么时候上班','zcard').doc.id,'zdesk')
assert.equal(ask(schools.zua,'需要哪些材料','zhospital').doc.id,'zbills')
assert.equal(ask(schools.zua,'需要哪些材料','zcard').doc.id,'zreplace')
const newQuestions=['如何办理校园卡？','怎么办理一卡通','校园卡如何申请','新生办卡流程','新生怎么领校园卡','新生一卡通去哪领','办饭卡','第一次办理学生卡','申请新卡','一卡通怎么领取','首张卡在哪里领','校园卡怎么弄','什么时候发校园卡','我要办一张新卡','首次领卡要带身份证吗','办卡','领取校园卡','开通校园卡','我是一名新生，去哪拿一卡通？']
for(const q of newQuestions){
 const hit=ask(schools.zua,q)
 assert.equal(hit.doc?.id,'zfirst',q)
 assert.ok(!hit.route&&hit.place.id==='zcard'&&hit.doc.sources.some(x=>x.id==='zcard'),q)
 checks++
}
const first=new Desk()
first.submit('如何办理校园卡？')
for(const q of ['那去哪领？','需要哪些材料？','什么时候？','我没收到通知']){
 first.submit(q);assert.equal(first.answer.id,'zfirst',q);checks++
}
for(const [q,id] of Object.entries({'卡丢了怎么办':'zloss','我要补一张校园卡':'zreplace','补办一卡通':'zreplace','如何办理银行卡':'unknown','挂失校园卡':'zloss','如何给新卡充值':'zcharge','密码忘了怎么办':'zpass','我要去02实验楼':'route'})){
 const a=ask(schools.zua,q,'zcard','zfirst')
 assert.equal(a.route?'route':a.doc?.id,id,q);checks++
}
console.log(checks+6,'intent and source checks;',fail,'mismatches')
assert.equal(fail,0)
