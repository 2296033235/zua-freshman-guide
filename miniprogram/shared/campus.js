// Coordinates in the supplied 905 × 1175 plan. Nodes represent public approaches, not room entrances.
const points = {
 south:[401,1009], plaza:[401,906], admin:[366,948], sw:[308,908], se:[521,908],
 t1:[337,886],t2:[463,886], t1w:[274,809], axis:[401,809],t2e:[529,809],
 lib:[401,773],garden:[328,740],westLib:[357,740],libFront:[356,774],libNW:[358,693],lake:[402,675],bridge:[462,682],
 science:[526,705],study:[555,641], arch:[401,642],walk:[402,583],fork:[355,564],
 mid:[562,635],east:[612,711],eastGate:[730,743], lab:[599,799],eastRd:[595,815],
 c1:[255,779],corner:[270,740],quiet:[226,740],qmid:[226,642],dorm:[186,609],
 northDorm:[186,541], westField:[181,531],circle:[274,541], c2:[298,510],shop:[343,427],
 west:[173,317],westRd:[233,346],hospital:[177,378],cross:[221,390],field:[223,467],
 north:[414,475],c3:[586,476],stadium:[675,526],track:[674,617],pier:[578,511],
 nGate:[355,392],nDorm:[418,407],southDorm:[342,642],right:[562,882],eastWalk:[634,645],
 park:[502,461],top:[519,550],ne:[618,487],westHill:[278,405],underHill:[312,427],westUnder:[229,377],parkW:[388,511],
 fourth:[290,480],mainN:[421,363],lane:[172,809],lane2:[163,793],lane3:[146,740],
 lane4:[111,642],lane5:[93,541],rotary:[486,613], tea:[340,673],gate2:[234,987],
 westTurn:[222,541],midDorm:[186,642],labA:[534,743],labB:[529,791],
 labC:[611,740],sq:[400,948],entry:[365,907],eastA:[452,908],tOne:[337,907],tTwo:[463,908],
 westTurn2:[270,859],slope:[281,889],parkE:[564,577],north2:[385,373],north3:[380,407],
 rear:[376,986],northSide:[146,370],midHill:[191,389],turn:[312,461]
}
const roads = [
 'south sq plaza entry tOne sw slope westTurn2 t1w axis t2e eastRd right se tTwo eastA plaza axis lib',
 'sq admin','entry admin','tOne t1','tTwo t2','t1w corner garden westLib libFront lib',
 'corner c1','corner quiet qmid midDorm dorm northDorm westField','northDorm westTurn circle fork walk rotary mid study science t2e',
 'science east eastGate','science labA labB t2e','east labC lab eastRd','east eastWalk track stadium ne c3 park north shop underHill westHill westUnder westRd west',
 'west northSide hospital midHill cross westRd','cross field westTurn','circle fourth turn shop','circle c2 fourth','c2 fork','fork parkW north',
 'shop nGate north2 mainN','nGate north3 nDorm north','north3 north2','walk arch lake bridge science','eastWalk mid parkE pier ne',
 'garden tea southDorm fork','qmid southDorm','tea lake','lake libNW westLib','park top rotary','top pier','top walk',
 'lane5 northDorm','lane5 lane4 qmid','lane4 lane3 quiet','lane3 lane2 lane t1w','lane gate2 rear sq'
]
// Label priority follows the order in the array. One campus can supply a different graph, POI list and knowledge collection.
const rows=[
 ['hospital','校医院','hospital','医疗','西门内侧，西运动场北边','医保怎么报销？','medical','医院 医务室 看病 挂号 门诊 急诊 口腔科 医保办','0371-86159120',179,355],
 ['card','实验楼','card','办事','综合实验楼 A 座一楼，网络信息服务中心大厅','校园卡丢了怎么补办？','replace','一卡通中心 一卡通 校园卡 饭卡 补卡机 自助机 网络信息服务中心 知行楼 综合实验楼','0371-86170001',566,769,'lab'],
 ['lib','图书馆','book','学习','南北中轴线，湖西侧、教学楼北边','图书馆几点开门？','hours','图书馆 还书 借书 自习 座位预约','',401,735],
 ['admin','行政办公楼','office','办事','南门内侧，明德路西侧','选课和专业确认怎么办？','courses','行政楼 办公楼 行政办公楼','',317,961],
 ['jw','教务处','school','办事','行政楼区域示意，办事前请向教务部核实窗口','怎么选课或转专业？','major','教务 教务部 教务处 教务科 选课 转专业 教务系统','',337,949,'admin'],
 ['student','学生处','student','办事','行政楼区域示意，具体窗口请向学工部核实','请假或申请资助怎么办？','leave','学工部 学生处 学生工作部 资助中心 学工 贷款 奖学金','',285,946,'admin'],
 ['c2','第二食堂','food','餐饮','西运动场东侧，校园环岛东北侧','餐厅在哪里，怎么付款？','meals','二餐 二食堂 第二餐厅 食堂 餐厅 吃饭','',318,492],
 ['dorm','学生公寓','bed','住宿','西运动场以南，雅苑与静苑之间','宿舍坏了怎么报修？','repair','宿舍 寝室 雅苑 公寓 宿舍楼','0371-86175656',209,594],
 ['t1','第一教学楼','school','学习','图书馆南侧，中轴线西边','怎么查课表和教室？','schedule','一教 教一 教一楼 教1 教学楼 一号教学楼 1号教学楼 第一教学楼','',335,853],
 ['t2','第二教学楼','school','学习','图书馆南侧，中轴线东边','怎么找空闲教室？','room','二教 教二 教2 二号教学楼 2号教学楼 第二教学楼','',467,853],
 ['c1','第一食堂','food','餐饮','静苑南侧，西南球场北边','食堂几点开门？','mealTime','一餐 一食堂 第一餐厅','',219,779],
 ['c3','第三食堂','food','餐饮','东运动场西北侧，信苑东侧','食堂能刷校园卡吗？','pay','三餐 三食堂 第三餐厅','',586,438],
 ['nDorm','信苑公寓','bed','住宿','校园北区，第三食堂西侧','宿舍几点关门？','curfew','信苑 北区宿舍','0371-86175656',426,393],
 ['quiet','静苑公寓','bed','住宿','第一食堂北侧，图书馆西边','宿舍怎么报修？','repair','静苑','0371-86175656',218,713],
 ['stadium','东运动场','sport','运动','东侧环路，第三食堂东南边','运动场开放吗？','sport','东操场 东田径场 运动场 操场 跑步','',727,479],
 ['westField','西运动场','sport','运动','校医院南侧，第二食堂西面','运动场开放吗？','sport','西操场 西田径场','',181,467],
 ['south','南门','gate','校门','金水东路一侧，向北进入明德路','新生报到先去哪？','arrival','学校南门 正门 大门 校门 南大门','',401,1024],
 ['west','西门','gate','校门','校园西北侧，靠近校医院','西门附近能看病吗？','clinic','西北门 西大门','',191,315],
 ['eastGate','东门','gate','校门','东四环一侧，综合实验楼东北方向','新生报到先去哪？','arrival','东大门','',730,743]
]
const z=require('./zua')
function make(school,title,name,campus,origin,nodes,paths,data,quick,scale){
 const places=data.map(([id,name,icon,group,addr,prompt,topic,alias,phone,x,y,node])=>({id,name,icon,group,addr,prompt,topic,alias:alias.split(' '),phone,x,y,node:node||id}))
 const by={}
 places.forEach(p=>{by[p.id]=p})
 return {school,title,name,campus,origin,nodes,paths:paths.map(p=>p.split(' ')),places,by,quick,scale}
}
// Hand-drawn plan without a published scale. Approximate walking distance only.
module.exports={
 zua:make('zua','郑航新生通','郑州航空工业管理学院','龙子湖校区','zgate',z.nodes,z.paths,z.rows,['zhospital','zcard','zlib','zjw','zstudent'],z.scale),
 huel:make('huel','财大新生通','河南财经政法大学','郑东校区','south',points,roads,rows,['hospital','card','lib','jw','student'],200/137)
}
