const refs=require('../../shared/sources')
Page({
 data:{ref:null,online:false},
 onLoad(o){
  const ref=refs[o.id]
  if(!ref||!ref.url){wx.navigateBack();return}
  // Add verified WeChat business domains here only after configuring the real AppID.
  const allowed=[]
  const host=ref.url.split('/')[2]
  this.setData({ref,zua:o.school==='zua',online:allowed.includes(host)&&!ref.url.endsWith('.pdf')})
 },
 fallback(){this.setData({online:false})},
 copy(){wx.setClipboardData({data:this.data.ref.url})},
 preview(){wx.previewImage({urls:['/qr/'+this.data.ref.id+'.png']})}
})
