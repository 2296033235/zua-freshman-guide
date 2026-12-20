// 龙子湖校区。参考 2026 级本科生入学手册第 24 页及后勤服务手册第 8 页，坐标为插画单位。
const nodes={
 znorth:[357,268],n1:[357,307],n2:[357,344],n3:[357,402],n4:[357,428],n5:[357,466],
 n6:[357,515],n7:[357,549],n8:[357,578],n9:[357,595],n10:[357,610],n11:[357,656],
 n12:[357,699],plazaN:[357,745],zplaza:[357,775],plazaS:[357,800],
 w1:[252,307],w2:[252,402],w3:[252,578],w4:[252,595],w5:[252,610],w6:[252,687],w7:[266,739],
 zwest:[146,595],westTree:[163,595],westTurn:[163,610],dWest:[163,727],dEnd:[163,810],
 dEnd2:[190,841],dMid:[221,841],courtN:[264,841],courtE:[329,841],dS:[329,882],
 squareW:[329,745],dSouth:[395,882],d4:[395,825],d4n:[395,800],squareE:[395,745],
 dTop:[456,745],d7top:[461,712],d7:[461,782],d9:[461,831],zgate:[461,848],hospitalRd:[407,875],southTurn:[461,872],zdrone:[250,346],zwestexp:[201,841],zmuseum:[425,534],zgym:[760,520],
 zhospital:[407,869],zadmin:[432,831],zexpress:[482,821],
 northTurn:[522,307],e1:[449,307],e2:[449,409],e3:[541,409],e4:[545,424],e5:[590,492],e6:[590,520],
 e7:[590,569],e8:[590,650],e9:[590,670],e10:[590,746],e11:[590,795],
 zeast:[798,520],sportsNE:[795,668],sportsE:[792,688],courtS:[648,669],eastSteps:[648,760],
 eastDown:[701,748],eCorner:[756,725],eD:[526,797],eTurn:[526,782],serviceRd:[526,677],green:[506,472],
 z07:[351,344],z05:[351,454],z03:[351,545],zstudy:[351,699],
 z08:[367,344],z09:[489,407],z06:[368,431],zmain:[368,515],
 zlib:[369,597],zcard:[369,699],zqin:[479,531],zmoon:[216,610],
 zfield:[254,854],zsport:[695,520],zwestcourt:[264,802],zcourt:[590,599],
 zfood:[496,782],zwfood:[264,748],zservice:[558,671],
 center:[357,534],forest:[476,534],fountain:[449,652],statue:[421,652],link:[316,745],
 lakePath:[490,680],toward:[179,578],turf:[215,578]
}
const paths=[
 'znorth n1 n2 n3 n4 n5 n6 center n7 n8 n9 n10 n11 n12 plazaN zplaza plazaS',
 'w1 zdrone w2','dEnd2 zwestexp dMid','center zmuseum forest','zsport zgym zeast','w1 n1 e1 northTurn e3','n2 z07','n2 z08','w1 w2 w3 w4 w5 w6 w7 link squareW plazaN squareE dTop d7top serviceRd zservice e9',
 'w2 n3','n4 z06','n5 z05','n6 zmain','n7 z03','n9 zlib','n12 zstudy','n12 zcard',
 'e1 e2','n3 e2 z09 e3 e4 e5 e6 e7 zcourt e8 e9 e10 e11','e6 zsport zeast',
 'e4 green forest center','forest zqin','zwest westTree w4','westTree westTurn zmoon w5 n10',
 'westTurn dWest dEnd dEnd2 dMid courtN courtE dS dSouth hospitalRd southTurn zgate eD e11 eastSteps eastDown eCorner sportsE zeast',
 'n8 w3 turf toward westTree','n11 statue fountain lakePath serviceRd','lakePath d7top',
 'e9 courtS sportsNE','courtS eastSteps','serviceRd eTurn eD',
 'd7top d7 zfood eTurn','d7 d9 zgate','d9 zexpress','d9 zadmin','hospitalRd zhospital',
 'w7 zwfood zwestcourt courtN','courtN zfield','squareW courtE','plazaS d4n d4 dSouth','squareE d4n'
]
// Each residence has its own entrance on a perimeter walk. The boundary road is only used on the campus side.
const dorms=[]
const rows=[
 ['zlib','图书馆','book','学习','沁湖西侧，综合楼以南','开馆时间和座位预约怎么查？','zhours','图书馆 还书 借书 自习 座位预约 图书馆大楼','0371-61916810',424,604],
 ['zhospital','校医院','hospital','医疗','南门西侧，行政楼 A 楼。急诊电话见下方。','校内就诊和医保怎么报销？','zmed','医院 校医 医务室 看病 挂号 门诊 急诊 医保办','0371-61912730',406,862],
 ['zcard','02实验楼','card','办事','02 基础实验楼 A 座一楼，信息管理中心服务大厅 A104','新生如何领卡或补卡？','zfirst','02 02号楼 02楼 实验楼 二号实验楼 02基础实验楼 02A A104 02A104 信息管理中心 校园一卡通 一卡通中心 一卡通 校园卡 补卡机 自助机 校园卡服务中心','0371-61912718',412,696],
 ['zmain','综合楼','office','办事','图书馆北侧，06 实验楼南侧，教务科和资助中心在此楼','要找教务科还是学生资助中心？','zoffice','综合楼 综合办公楼 办公楼','',425,503],
 ['zstudy','01教学楼','school','学习','中心广场西北侧，月牙湖东侧','怎么查课表和教室？','zschedule','01 01楼 01号楼 1号教学楼 01基础教学楼 一号教学楼 一教 教一 教学楼','',299,685],
 ['zwfood','西苑餐厅','food','餐饮','月牙湖南面，西篮球场北侧','西苑餐厅几点营业？','zmeals','西餐厅 西餐 西苑 西食堂 西苑食堂','',242,748],
 ['zfood','东苑餐厅','food','餐饮','02 实验楼东南侧，10、11 号公寓西侧','东苑餐厅几点营业？','zmeals','东餐厅 东餐 东苑 东食堂 东苑食堂 食堂 餐厅 吃饭','',493,751],
 ['zsport','体育场一','sport','运动','东门内侧，东篮球场与体育馆之间','运动场和球场在哪？','zsportInfo','体育场 东操场 田径场 操场 运动场 跑步','',690,591],
 ['z07','07教学楼','school','学习','靠近北门，08 实验楼西侧','教学楼几点开门？','zopen','07 07楼 07号楼 07专业教学楼 七教 七号教学楼','',302,362],
 ['z05','05教学楼','school','学习','07 和 03 教学楼之间','怎么查教室？','zschedule','05 05楼 05号楼 05专业教学楼 五教 五号教学楼','',302,454],
 ['z03','03教学楼','school','学习','西门步道北侧，05 教学楼以南','教室设施坏了找谁？','zclassFix','03 03楼 03号楼 03专业教学楼 三教 三号教学楼','',302,543],
 ['zgate','南门','gate','校门','相济路一侧，靠近行政楼和东苑生活区','新生报到前看什么？','zschool','南大门 正门 校门 学校南门 大门','',461,862],
 ['zwest','西门','gate','校门','文苑西路一侧，向东通往图书馆','从西门进校能看到什么？','zland','西大门 学校西门','',145,595],
 ['zeast','东门','gate','校门','龙子湖西路一侧，体育场馆北面','新生报到前看什么？','zschool','东大门 学校东门','',798,520],
 ['znorth','北门','gate','校门','平安大道一侧，07 教学楼与 08 实验楼之间','新生报到前看什么？','zschool','北大门 学校北门','',357,268],
 ['zservice','后勤管理处','office','办事','东篮球场南侧，10 号公寓附近','宿舍水电问题怎么报修？','zrepair','后勤 后勤楼 后勤服务中心 后勤管理处 报修处','0371-61911999',557,683],
 ['z08','08实验楼','school','学习','北门东侧，09 实验楼以西','实验楼几点开放？','zopen','08 08楼 08号楼 08专业实验楼 八号实验楼','',413,362],
 ['z09','09实验楼','school','学习','08 实验楼以东，06 实验楼东北侧','实验楼几点开放？','zopen','09 09楼 09号楼 09专业实验楼 九号实验楼','',486,364],
 ['z06','06实验楼','school','学习','综合楼北侧，收发室在 A119','挂号信去哪里领？','zmail','06 06楼 06号楼 06综合实验实训楼 六号实验楼 收发室 06A119','',432,437],
 ['zfield','体育场二','sport','运动','校园西南侧，西篮球场以南，网球场东侧','球场在哪里？','zsportInfo','足球场 西操场 足球','',254,910],
 ['zplaza','中心广场','pin','景观','01、02 号楼南侧，宿舍区之间','校园里有哪些打卡点？','zland','中心广场 广场','',357,775],
 ['zadmin','行政楼','office','办事','南门西侧，校医院位于行政楼 A 楼','附近的校医院在哪？','zclinic','行政楼 行政办公楼 南行政楼','',419,841],
 ['zjw','教务处','school','办事','综合楼 326 室，教务科。学籍科也在 326 室。','如何选课或申请转专业？','zcourses','教务 教务处 教务科 学籍科 教务系统 选课 转专业','0371-61912500',418,496,'zmain'],
 ['zstudent','学生处','student','办事','综合楼二层，学生资助管理中心在 219 室','如何请假或咨询资助？','zleave','学生资助管理中心 资助中心 学工部 学生工作部 学生处 学生服务中心 学工 贷款 奖学金','0371-61912586',430,506,'zmain'],
 ['zqin','沁湖','pin','景观','图书馆东侧，教学区与生活区之间。路线指向北岸。','沁湖附近有什么？','zland','沁湖 湖边 亲水平台','',489,545],
 ['zmoon','月牙湖','pin','景观','西门以南，01 教学楼西侧。路线指向北岸。','月牙湖在哪？','zland','月牙湖','',214,632],
 ['zcourt','东篮球场','sport','运动','沁湖东侧，田径场西侧','哪里能打篮球？','zsportInfo','东篮 篮球场 东球场 篮球','',623,604],
 ['zwestcourt','西篮球场','sport','运动','西苑餐厅南侧，足球场北侧','哪里能打篮球？','zsportInfo','西篮 西球场','',243,812],
 ['zexpress','菜鸟驿站','pin','生活','南门内侧，东苑餐厅南面，实际取件点以短信为准','快递和挂号信在哪领？','zmail','快递站 快递 取件 驿站 包裹 快递点 菜鸟','',483,820],
 ['zmuseum','航空文化馆','office','景观','综合楼南侧，图书馆以北','校园航空地标在哪？','zland','文化馆 航空馆','',427,523],
 ['zdrone','无人机研究院','school','学习','校园西北角，与创新创业中心同一区域','在哪里查校内服务？','zschool','无人机 创新创业中心 双创中心','',205,353],
 ['zgym','体育馆','sport','运动','体育场一东侧，东门以南','哪里可以运动？','zsportInfo','室内体育馆','',756,590],
 ['zwestexp','近邻宝','pin','生活','25 号学生公寓南侧，以取件通知为准','另一个快递点在哪？','zmail','西快递点 西快递 西区快递','',201,838],
 ['zalley','西门步道','pin','景观','西门内侧，01 与 03 教学楼之间','还可以去哪里打卡？','zland','西门步道 飞机展区','',252,595,'w4']
]
function dorm(no,x,y,entryX,entryY){
 const id='zd'+no,label=no+'号公寓'
 const area=no<=3?'西苑餐厅东侧':no<=6?'中心广场以南':no<=9?'中心广场东侧':no<=13?'东苑餐厅东侧':no<=19||no>=26?'体育场馆南侧':'月牙湖南侧'
 const aliases=[no+'号楼',no+'号宿舍',no+'号宿舍楼',no+'号公寓楼',no+'号学生公寓',no+'号寝室楼',no+'栋','宿舍'+no+'号楼']
 if(no===1)aliases.push('宿舍','学生公寓','公寓','寝室','宿舍楼')
 rows.push([id,label,'bed','住宿',area+'，'+no+' 号学生公寓','门禁和报修怎么查？','zcurfew',aliases.join(' '),'0371-61911999',x,y])
 nodes[id]=[entryX,entryY]
 dorms.push({id,no,x,y})
}
for(let i=0;i<3;i++){
 dorm(i+1,297,766+i*23,325,766+i*23)
 dorm(i+4,361,814+i*23,390,814+i*23)
 dorm(i+7,427,765+i*23,457,765+i*23)
 dorm(i+14,625,687+i*22,646,687+i*22)
 dorm(i+17,675,731-i*22,652,731-i*22)
}
for(let i=0;i<4;i++)dorm(10+i,558,711+i*23,586,711+i*23)
for(let i=0;i<6;i++)dorm(20+i,190,696+i*23,166,696+i*23)
for(let i=0;i<2;i++)dorm(26+i,724,687+i*22,750,687+i*22)
// Straight sidewalks along the facades, with entrances ordered along each sidewalk.
function entrances(first,last,start,end){
 const ids=[]
 for(let i=first;i<=last;i++)ids.push('zd'+i)
 paths.push([start,...ids,end].filter(Boolean).join(' '))
}
entrances(1,3,'squareW','courtE')
entrances(4,6,'d4n','dSouth')
entrances(7,9,'dTop','d9')
entrances(10,13,'e9','e11')
entrances(14,16,'courtS','eastSteps')
entrances(17,19,'eastSteps','courtS')
entrances(20,25,'westTurn','dEnd')
entrances(26,27,'sportsNE','eCorner')
// 校工会 2024 年健步走活动路线（2.13 km），按示意道路映射相应折点。
// 仅作整体比例参考，各路段未经过现场测距。参考图的起终点为中心广场北侧。
const referenceLoop='plazaN squareW link w7 w6 w5 w4 w3 w2 w1 n1 e1 northTurn e3 e4 e5 e6 e7 zcourt e8 e9 zservice serviceRd d7top dTop squareE plazaN'.split(' ')
const units=referenceLoop.slice(1).reduce((total,key,i)=>{
 const a=nodes[referenceLoop[i]],b=nodes[key]
 return total+Math.hypot(a[0]-b[0],a[1]-b[1])
},0)
const scale=2130/units
module.exports={rows,nodes,paths,dorms,scale,referenceLoop}
