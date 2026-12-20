// Run only if official URLs change. Uses qrcode-terminal bundled with npm.
const {join,dirname}=require('node:path'),fs=require('node:fs'),zlib=require('node:zlib')
const QR=require(join(dirname(process.execPath),'node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode'))
const refs=require('../miniprogram/shared/sources')
const dir=join(__dirname,'../miniprogram/qr')
fs.mkdirSync(dir,{recursive:true})
const u32=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(type,data){
 const packet=Buffer.concat([Buffer.from(type),data])
 return Buffer.concat([u32(data.length),packet,u32(zlib.crc32(packet))])
}
for(const ref of Object.values(refs)){
 const qr=new QR(-1,ref.id==='zlib'?2:0)
 qr.addData(ref.url);qr.make()
 const n=qr.getModuleCount(),w=(n+8)*8
 const pixels=Buffer.alloc(w*(w+1),255)
 for(let y=0;y<w;y++){
  const row=Math.floor(y/8)-4
  pixels[y*(w+1)]=0
  for(let x=0;x<w;x++){
   const col=Math.floor(x/8)-4
   if(row>=0&&row<n&&col>=0&&col<n&&qr.isDark(row,col))pixels[y*(w+1)+1+x]=0
  }
 }
 const bytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(w),u32(w),Buffer.from([8,0,0,0,0])])),chunk('IDAT',zlib.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))])
 fs.writeFileSync(join(dir,ref.id+'.png'),bytes)
}
