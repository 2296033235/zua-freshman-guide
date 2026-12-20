// Test page behavior with WeChat's compiled WXML and a mock of the device APIs.
// Run with node tests/wechat.js <path to compiled wxml JS>.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const w={window:{},console}
vm.runInNewContext(fs.readFileSync(process.argv[2]||'work/compiled.js','utf8'),w)
const compile=name=>w.$gwx('./pages/'+name+'/'+name+'.wxml')
const canvas={getContext(){return new Proxy({},{get(){return ()=>{}}})}}
let instance,nav,phone,clip
global.wx={getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:2,screenHeight:844,safeArea:{bottom:810},statusBarHeight:45}),
 getMenuButtonBoundingClientRect:()=>({top:50,bottom:82}),createOffscreenCanvas:()=>canvas,
 navigateTo:o=>nav=o.url,makePhoneCall:o=>phone=o.phoneNumber,setClipboardData:o=>clip=o.data,hideKeyboard(){},showToast:console.warn}
global.Page=page=>{
 instance=page
 page.createSelectorQuery=()=>({select(){return this},fields(){return this},exec(cb){cb([{node:canvas}])}})
 page.setData=(s,cb)=>{Object.assign(page.data,s);if(cb)cb()}
}
require('../miniprogram/pages/index/index.js')
const page=instance,draw=compile('index')
function render(){
 const view=draw(page.data)
 let words='',actions=[],images=0
 function visit(v){
  if(!v)return
  if(typeof v==='string'||typeof v==='number'){words+=v;return}
  if(v.attr){
   if(v.tag==='wx-image'){assert.ok(v.attr.src&&v.attr.src.length>20,JSON.stringify(v.attr));images++}
   if(v.attr['data-a'])actions.push([v.attr['data-a'],v.attr['data-id']])
  }
  ;(v.children||[]).forEach(visit)
 }
 visit(view);assert.ok(images&&words)
 return {words,actions}
}
function tap(a,id){
 const r=render()
 assert.ok(r.actions.some(([n,k])=>n===a&&(!id||k===id)),JSON.stringify([a,id,r.actions]))
 page.act({currentTarget:{dataset:{a,id}}})
 return render()
}
page.onLoad();page.onReady()
assert.match(render().words,/郑航新生通/)
assert.ok(render().words.includes('问小航'))
tap('tilt');assert.equal(page.data.tilted,false);tap('tilt')
for(const school of ['zua','huel']){
 if(school!==page.desk.c.school){tap('schools');tap('school',school)}
 for(const p of page.desk.c.places){
 tap('list');const r=tap('select',p.id)
 assert.ok(r.words.includes(p.name)&&r.words.includes(p.prompt),p.id)
 const pics=page.data.gallery.images
 assert.ok(pics.length>0)
 assert.ok(tap('photo').words.includes(pics[0].title))
 if(pics.length>1){
  page.photoStep({currentTarget:{dataset:{step:1}}})
  assert.equal(page.data.photoIndex,1)
  assert.ok(render().words.includes(pics[1].title))
 }
 tap('photoSource');assert.equal(clip,pics[page.data.photoIndex].source)
 tap('closePhoto');assert.equal(page.data.albumOpen,false)
 for(const t of page.desk.related){
  const ans=tap('topic',t.id)
  assert.ok(ans.words.includes(t.answer)&&ans.words.includes(t.sources[0].label))
  tap('source',t.sources[0].id);assert.equal(nav,'/pages/source/source?id='+t.sources[0].id+'&school='+school)
  tap('back')
 }
 tap('route')
 if(page.data.rt.meters){
  tap('ar');page.cameraError()
  assert.match(render().words,/未开启相机/)
  while(page.data.page==='ar')tap('next')
 }
 tap('home')
}
}
tap('select','hospital');tap('tel');assert.equal(phone,'0371-86159120')
tap('topic','medical');page.input({detail:{value:'还需要哪些材料'}});page.submit({detail:{value:'还需要哪些材料'}})
assert.equal(page.data.answer.id,'bills')
tap('route');tap('origin');tap('select','lib');assert.equal(page.data.origin.id,'lib')
tap('swap');assert.equal(page.data.place.id,'lib')
tap('home');tap('schools');tap('school','zua');tap('select','zlib');tap('topic','zseat')
assert.ok(render().words.includes('郑航图书馆'))
tap('home');tap('schools');tap('school','huel')
assert.equal(page.desk.origin,'south');page.onUnload()
require('../miniprogram/pages/source/source')
for(const ref of Object.values(require('../miniprogram/shared/sources'))){
 instance.onLoad({id:ref.id});instance.copy();assert.equal(clip,ref.url)
 const compiled=JSON.stringify(compile('source')(instance.data))
 assert.ok(compiled.includes(ref.url)&&compiled.includes('/qr/'+ref.id+'.png'))
}
console.log('Compiled WXML: all main POIs, topic cards, sources, AR fallback, swap, follow-up and school switching passed.')
