// No runtime dependencies. Bundles the same CommonJS modules WeChat loads.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=name=>fs.readFileSync(path.join(root,name),'utf8')
const write=(name,s)=>fs.writeFileSync(path.join(root,name),s)
const modules=fs.readdirSync(path.join(root,'miniprogram/shared')).filter(n=>n.endsWith('.js')).map(n=>JSON.stringify('./'+n.slice(0,-3))+':function(module,require){\n'+read('miniprogram/shared/'+n)+'\n}').join(',\n')
const photoData={}
const {photos,groups}=require('../miniprogram/shared/photos')
for(const {key,file} of Object.values(photos))photoData[key]='data:image/webp;base64,'+fs.readFileSync(path.join(root,'miniprogram',file)).toString('base64')
for(const c of Object.values(require('../miniprogram/shared/campus')))for(const p of c.places){
 if(!groups[p.id]||!groups[p.id].images.every(pic=>pic&&photoData[pic.key]))throw Error('Missing photos for '+p.id)
}
const qrs={}
for(const f of fs.readdirSync(path.join(root,'miniprogram/qr')))if(f.endsWith('.png'))qrs[f.slice(0,-4)]='data:image/png;base64,'+fs.readFileSync(path.join(root,'miniprogram/qr',f)).toString('base64')
const js='(()=>{const photoData='+JSON.stringify(photoData)+';const qrs='+JSON.stringify(qrs)+';const modules={'+modules+'},cache={};function require(id){if(!cache[id]){const module={exports:{}};cache[id]=module;modules[id](module,require)}return cache[id].exports}\n'+read('web/main.js')+'\n})();'
write('郑航新生通.html',read('web/index.html').replace('/*STYLES*/',()=>read('web/app.css')).replace('/*SCRIPTS*/',()=>js))
fs.mkdirSync(path.join(root,'docs'),{recursive:true})
fs.copyFileSync(path.join(root,'郑航新生通.html'),path.join(root,'docs/index.html'))
write('docs/.nojekyll','')
const {svg,art}=require('../miniprogram/shared/icons')
const colors={blue:'#095aa9',red:'#c8102e',black:'#242831',white:'#ffffff',gray:'#78808b'}
let icons={}
for(const color in colors){
 icons[color]={}
 for(const n of Object.keys(art))icons[color][n]='data:image/svg+xml;base64,'+Buffer.from(svg(n,colors[color])).toString('base64')
}
write('miniprogram/pages/index/icons.js','// Generated from shared/icons.js\nmodule.exports='+JSON.stringify(icons))
console.log('Built standalone HTML and WeChat icons.')
