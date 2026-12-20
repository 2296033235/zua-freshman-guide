// Only put an entrance or building name on a picture when its location can
// be identified. Other images are captioned references, never assumed to
// be the selected building. Offline images are bundled by tools/build.js.
const titles={
 z8553:'图书馆正门与台阶',z8551:'从沁湖看图书馆',a105:'雪后的图书馆',
 z8545:'沁湖岸边步道',z8549:'沁湖亲水平台',z8542:'体育场一与看台',z8538:'体育场一跑道',
 z8541:'体育馆正门',z8540:'体育馆外侧',z8527:'航空文化馆入口',z8524:'航空文化馆展厅',
 z8535:'01 基础教学楼 A、B 座',z8537:'05 专业教学楼',z8536:'教学区林荫路',
 a104:'西门向校内航拍',a106:'北门与教学楼',a114:'北门附近的飞机',a130:'校园林荫道',
 z8561:'战机展廊',z8494:'龙子湖校区校门与中轴线',z8567:'龙子湖校区全景',
 b120:'商学院楼外观',b102:'校医院周边与门口的迎新准备',b106:'东苑三楼餐厅',
 'd28-6':'西苑餐厅 · 包子','d28-7':'西苑餐厅 · 老式烩面','d28-4':'东苑餐厅 · 水饺',
 'd35-7':'01 教学楼前的飞机',z8555:'图书馆前的国旗广场',a149:'从教学区望向图书馆',
 h1189:'图书馆正面',h1191:'校园中轴与图书馆',h1188:'综合实验楼外观',h1192:'第二餐厅',
 h1193:'第二教学楼',h1196:'第一教学楼',h1194:'学生宿舍楼',h1200:'学生公寓外观',
 h1195:'西运动场',h1198:'东运动场',h1201:'行政办公楼',h1185:'郑东校区夜景'
}
const credits={
 a104:'郑航迎新系统 · 杨静静',a105:'郑航迎新系统 · 杨静静',a106:'郑航迎新系统 · 杨静静',
 a114:'郑航迎新系统',a130:'郑航迎新系统',a149:'郑航招生信息网',b120:'郑航商学院',
 b102:'郑航校医院',b106:'郑航后勤管理处'
}
const pages={
 a149:'https://zsxxw.zua.edu.cn/info/1034/2154.htm',
 b120:'https://sxy.zua.edu.cn/',b102:'https://xyy.zua.edu.cn/info/1023/1831.htm',
 b106:'https://hqfwzgs.zua.edu.cn/info/1124/3476.htm'
}
const photos={}
for(const key of Object.keys(titles)){
 const z=key[0]==='z',h=key[0]==='h',pdf=key[0]==='d'
 const source=pages[key]||(z||h?'https://www.'+(z?'zua':'huel')+'.edu.cn/info/1009/'+key.slice(1)+'.htm':pdf?require('./sources').zmap.url+'#page='+key.slice(1,3):'https://yx.zua.edu.cn/webImageLink.do')
 const credit=credits[key]||(z?'郑航 · 校园风光':h?'财大 · 校园风光':'郑航后勤手册 · PDF 第 '+key.slice(1,3)+' 页')
 photos[key]={key,title:titles[key],credit,source,file:'/photos/campus-'+key+'.webp'}
}
const groups={}
function assign(ids,kind,keys){
 const images=keys.split(' ').map(k=>photos[k])
 for(const id of ids.split(' '))groups[id]={kind,images}
}
assign('zlib','地点实拍','z8553 z8551 a105')
assign('zqin','地点实拍','z8545 z8549 z8551')
assign('zmuseum','地点实拍','z8527 z8524')
assign('zsport','地点实拍','z8542 z8538')
assign('zgym','地点实拍','z8541 z8540')
assign('zstudy','地点实拍','z8535 d35-7')
assign('z05','地点实拍','z8537')
assign('zwest','地点实拍','a104 z8494')
assign('znorth','地点实拍','a106 a114')
assign('zalley','沿途实拍','z8561 d35-7 a104')
assign('zfood','餐厅实拍','b106 d28-4')
assign('zwfood','餐品实拍','d28-6 d28-7')
assign('zhospital','医院周边','b102')
assign('zcard','楼宇参考','b120 a149')
assign('zmain zjw zstudent','周边地标','z8527 z8553')
assign('zgate zadmin zplaza zexpress','校区参考','z8567 a130')
assign('zeast zcourt zservice','周边地标','z8542 z8541')
assign('z03','教学区参考','a104 z8536')
assign('z06','教学区参考','z8536 a149')
assign('z07 z08 z09 zdrone','北门周边','a106 a114')
assign('zmoon zwestcourt zfield zwestexp','校区参考','a104 a130')
for(let i=1;i<=27;i++){
 const nearby=i<=3?'z8535 z8567':i<=9?'z8567 a130':i<=13?'b106 z8542':i<=19||i>=26?'z8542 z8541':'a104 z8567'
 assign('zd'+i,'区域参考',nearby)
}
assign('lib','地点实拍','h1189 h1191')
assign('card','地点实拍','h1188')
assign('admin','地点实拍','h1201')
assign('jw student','楼宇参考','h1201')
assign('t1','地点实拍','h1196')
assign('t2','地点实拍','h1193')
assign('dorm nDorm quiet','公寓区参考','h1194 h1200')
assign('c2','地点实拍','h1192')
assign('stadium','地点实拍','h1198')
assign('westField','地点实拍','h1195')
assign('hospital west','周边地标','h1195 h1185')
assign('c1 c3 eastGate south','校区参考','h1191 h1185')
module.exports={photos,groups}
