// Original illustrated axonometric map. Geometry units follow the supplied campus plan.
// Projection, drawing and route overlay all use the same coordinate transform.
const P=Math.PI
function projection(tilted,mobile){
 const a=tilted?(mobile?-0.095:-0.255):0, sy=tilted?(mobile?0.96:0.59):1
 const co=Math.cos(a),si=Math.sin(a)
 return {co,si,sy,angle:a,tilted,
  xy(x,y,z=0){x-=420;y-=625;return [co*x-si*y,(si*x+co*y)*sy-(tilted?z:0)]}}
}
function paint(g,school,pr,scale,ox,oy){
 const {co,si,sy,tilted}=pr, pos=pr.xy
 let seed=2109
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const poly=(arr,c,stroke,w=1)=>{
  g.beginPath();arr.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  if(c){g.closePath();g.fillStyle=c;g.fill()}
  if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
 }
 const line=(a,c,w)=>poly(a,null,c,w)
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(x,y,w,h,c,stroke,width){
  g.save();g.translate(x,y);g.scale(w,h);g.beginPath();g.arc(0,0,1,0,2*P);g.restore()
  if(c){g.fillStyle=c;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 function ring(x,y,w,h,r,c,stroke,l=1){
  g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()
  if(c){g.fillStyle=c;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke()}
 }
 function curve(arr,c,w,close=false,fill){
  g.beginPath();g.moveTo(...arr[0])
  for(let i=1;i<arr.length-1;i++){
   const b=arr[i],d=arr[i+1];g.quadraticCurveTo(b[0],b[1],(b[0]+d[0])/2,(b[1]+d[1])/2)
  }
  g.lineTo(...arr[arr.length-1])
  if(close)g.closePath()
  if(fill){g.fillStyle=fill;g.fill()}
  if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 }
 function label(s,x,y,size,c,angle=0,halo='#ffffff'){
  g.save();g.translate(x,y);g.rotate(angle);g.font='bold '+size+'px "Microsoft YaHei", sans-serif';g.textAlign='center';g.textBaseline='middle'
  if(halo){g.strokeStyle=halo;g.lineWidth=2.6;g.strokeText(s,0,0)}
  g.fillStyle=c;g.fillText(s,0,0);g.restore()
 }
 const scene=[],buildings=[]
 function tree(x,y,r=4.4,mode=0){
  const n=random(), evergreen=mode===2||(!mode&&n<0.12)
  const colors=mode===1?['#adcda7','#c8deba','#e0edcc']:n<.27?['#549e7c','#72bb84','#99d183']:n<.61?['#70b477','#93cd72','#bce485']:n<.94?['#78b664','#acda6f','#d3eb88']:['#d5a856','#f6c361','#ffdf85']
  const [u,v]=pos(x,y)
  oval(x+r*.68,y+r*.6,r*1.25,r*.91,mode?'#8cb18833':'#407c5c3d')
  scene.push([v,()=>{
   const Y=v-r*(tilted?1.02:.14)
   if(tilted)rect(u-r*.11,Y,r*.22,r*1.22,'#987c53')
   if(evergreen&&tilted){
    for(let j=0;j<2;j++){let q=Y+r*(.63-j*.87),rx=r*(1-.22*j)
     poly([[u-rx,q],[u,q-1.95*r],[u+rx,q]],'#519b70')
     poly([[u-rx,q],[u,q-1.95*r],[u-.1*r,q-.17*r]],'#85c67b')}
   }else{
    oval(u,Y,r,r*1.04,colors[0]);oval(u-.09*r,Y-r*.23,r*.91,r*.86,colors[1]);oval(u-.33*r,Y-.55*r,r*.55,r*.48,colors[2])
   }
  }])
 }
 function row(a,b,step=13,r=4.2,mode=0){
  let count=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/step)
  for(let i=0;i<count;i++)tree(a[0]+(b[0]-a[0])*(i+.5)/count,a[1]+(b[1]-a[1])*(i+.5)/count,r*(.82+random()*.35),mode)
 }
 function grove(x,y,w,h,count,size=5,mode=0){
  for(let i=0;i<count;i++)tree(x+w*random(),y+h*random(),size*(.55+random()*.75),mode)
 }
 function block(x,y,w,d,h,style='cream',id='',rot=0){
  const z=tilted?h:0,ax=Math.cos(rot),ay=Math.sin(rot)
  const ground=(u,v)=>[x+u*ax-v*ay,y+u*ay+v*ax]
  const p=(u,v,t=z)=>pos(...ground(u,v),t)
  const corners=[[0,0],[w,0],[w,d],[0,d]]
  const roof=corners.map(a=>p(...a))
  const foot=corners.map(a=>ground(...a))
  const palette={
   cream:['#fffcf0','#fbefd8','#ddc9b2','#82a2ae','#efe3ce'],brick:['#fff2d8','#da8970','#b76250','#638795','#eea38a'],
   white:['#ffffff','#f7faf8','#c8d8d9','#5a8caa','#dfebeb'],rose:['#e28570','#fff3dc','#dec6b1','#7493a1','#cc6455'],
   blue:['#dcecf3','#f5f7f2','#b4cbd6','#5788a8','#c0dbe6'],hall:['#fff8e4','#ead3b6','#c09d84','#608aa5','#edd9bf'],
   muted:['#eff2ef','#e3e9e7','#d4dfdf','#c9d9da','#ebefed']
  }[style]
  let [top,front,side,glass,inset]=palette
  const dim=style==='muted'
  if(!dim)buildings.push({id,roof,foot:corners.map(a=>p(...a,0)),ground:foot})
  poly(foot,dim?'#ccd9d9':'#82977e')
  if(tilted){
   const shadow=foot.map(([a,b])=>[a+z*.72,b+z*.64])
   poly([foot[0],foot[1],shadow[1],shadow[2],shadow[3],foot[3]],dim?'#bacccc55':'#34563335')
  }
  scene.push([Math.max(...roof.map(v=>v[1]))+z-.1,()=>{
   function wall(a,b,c){
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])
    const f=(u,t)=>p(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,t)
    poly([f(0,0),f(1,0),f(1,z),f(0,z)],c)
    if(dim||z<5)return
    const n=Math.max(1,Math.floor(l/5)),floors=Math.max(1,Math.round(z/4.8))
    for(let i=0;i<floors;i++){
     const btm=(i+.25)*z/floors,up=(i+.76)*z/floors
     for(let k=0;k<n;k++){
      let l=(k+.18)/n,r=(k+.82)/n
      poly([f(l,btm),f(r,btm),f(r,up),f(l,up)],glass)
      line([f(l,up),f(r,up)],'#35566866',.65)
     }
    }
    if(l>20){for(let k=0;k<=4;k++)line([f(k/4,0),f(k/4,z)],'#fffdf2a8',1.15)}
    line([f(0,z-.8),f(1,z-.8)],'#b07f6260',1.6)
    line([f(0,z),f(1,z)],'#fffefa',1.7)
   }
   if(tilted){
    if(si*ax+co*ay<0)wall([0,0],[0,d],side);else wall([w,0],[w,d],side)
    wall([0,d],[w,d],front)
   }
   poly(roof,top,dim?'#dde5e3':(style==='rose'?'#c96357':'#c1bbb0'),.9)
   if(!dim&&w>6&&d>6){
    poly([p(1.6,1.6),p(w-1.6,1.6),p(w-1.6,d-1.6),p(1.6,d-1.6)],inset,'#ffffffa8',.8)
    if(style==='rose'){
     poly([p(1,1),p(w-1,1),p(w-4,d/2),p(4,d/2)],'#fcab87')
     line([p(4,d/2),p(w-4,d/2)],'#ffe1bd',1.2)
    }else if(w>=14&&d>=9){
     for(let j=0;j<(w>36?3:1);j++){
      const l=3+j*6
      poly([p(l,3),p(l+4,3),p(l+4,6),p(l,6)],'#c4c4b7')
      poly([p(l,3,z+1.6),p(l+4,3,z+1.6),p(l+4,6,z+1.6),p(l,6,z+1.6)],'#fffcf8')
     }
     if(d>14)line([p(w*.45,d*.65),p(w*.85,d*.65)],style==='blue'?'#94b7cd':'#fffaf0',2)
    }
   }
  }])
 }
 function field(x,y,w,d){
  ring(x-4,y-4,w+8,d+8,w*.5,'#eee7d3')
  ring(x,y,w,d,w*.49,'#e98165')
  for(let i=2;i<10;i+=2)ring(x+i,y+i,w-i*2,d-i*2,w/2-i,null,'#ffbda0',.77)
  ring(x+10,y+10,w-20,d-20,w/2-10,'#87c977','#fffce3',1)
  let l=x+13,t=y+d*.21,a=w-26,b=d*.58
  for(let i=0;i<8;i++)rect(l,t+b*i/8,a,b/8,i%2?'#8ed17a':'#7bc571')
  ring(l,t,a,b,0,null,'#ffffe8',1);line([[l,t+b/2],[l+a,t+b/2]],'#ffffeb',.85)
  oval(l+a/2,t+b/2,7,7,null,'#fff',.85)
  for(let v of [t,t+b-10])ring(l+a*.25,v,a*.5,10,0,null,'white',.75)
 }
 function courts(x,y,n,m){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   let a=x+19*i,b=y+31*j
   rect(a,b,18,30,'#fffcdf');rect(a+1,b+1,16,28,(i+j)%3?'#78c5b8':'#eeb492')
   ring(a+2,b+2,14,26,0,null,'#fff',.5);line([[a+1,b+15],[a+17,b+15]],'#fff',.6)
   oval(a+9,b+15,3,3,null,'#fff',.55)
   rect(a+6,b+2,6,4,'#ffffff75');rect(a+6,b+24,6,4,'#ffffff75')
  }
 }
 function avenue(pts,w){
  line(pts,'#fdfdf5',w+9);line(pts,'#ccd4d4',w+2);line(pts,'#f5f5ef',w)
  line(pts,'#accea2',3.4)
  g.setLineDash([8,10]);line(pts,'#fff',1.6);g.setLineDash([])
 }
 g.save()
 g.setTransform(scale,0,0,scale,ox,oy)
 g.lineJoin='round';g.lineCap='round'
 g.save()
 g.transform(co,si*sy,-si,co*sy,0,0);g.translate(-420,-625)
 rect(-2800,-2200,6000,6000,'#e9efec')
 // Quiet neighborhood context and the shore of Longzi Lake.
 for(let i=-7;i<=11;i++)for(let j=-4;j<=10;j++){
  const x=i*136+28,y=j*142
  ring(x,y,125,130,12,random()>.34?'#dfe8e5':'#d8e8d7')
  if((school.school==='zua'?(x<-15||x>860||y<70||y>1030||x>600&&y>888):((x<-60&&y>1000)||x>890||(y<0&&x>80)||y>1060||x<18&&x>-100&&y>780||x>730&&y>790))&&x>-620&&x<1450&&y>-350&&y<1560){
   for(let k=0;k<3;k++)block(x+10+random()*18,y+10+38*k,41+random()*40,17+random()*10,6+random()*9,'muted')
   row([x+8,y],[x+120,y],22,5,1)
  }
 }
 for(let i=-5;i<12;i++)line([[i*136+22,-800],[i*136+22,2300]],'#fffefa',9)
 for(let i=-4;i<12;i++)line([[-1400,i*142-6],[2000,i*142-6]],'#fffefa',9)
 if(school.school==='huel'){
 const shore=[[-880,-360],[106,-360],[76,118],[83,225],[-47,340],[-148,489],[-108,787],[-290,968],[-800,1060]]
 curve(shore,'#c7e2c4',66,true,'#acdeea');curve(shore,'#fcfffb',9,true,'#afe0eb')
 for(let i=0;i<130;i++){let x=-180-random()*360,y=random()*1000;line([[x,y],[x+random()*35+5,y]],'#dcf4f680',2)}
  avenue([[-50,-110],[179,132],[952,297],[1390,392]],20)
  avenue([[18,445],[166,293],[191,121],[215,-130]],19)
  avenue([[-460,1083],[1310,1083]],36)
  avenue([[1030,22],[917,344],[614,1084],[468,1490]],35)
  const border=[[202,150],[883,298],[852,407],[584,1060],[222,1060],[20,436],[161,316]]
  poly(border,'#c4dfa4','#fdfdf3',9)
  poly(border,null,'#9cca8d',4)
  border.forEach((a,i)=>row(a,border[(i+1)%border.length],10,5.6))
  const lots=[[115,543,244,99],[132,644,203,94],[153,742,111,60],[375,373,241,46],[230,912,145,76],[425,913,153,68],[539,692,80,130],[281,812,245,90],[226,416,69,104],[341,688,110,106],[83,393,138,143],[637,393,152,166]]
  for(const [x,y,w,h] of lots)ring(x,y,w,h,9,'#d4e9aa')
  // Campus paths use the same graph as the walking planner.
  const lines=school.paths.map(a=>a.map(k=>school.nodes[k]))
  const extra=[
   [[165,316],[199,161],[853,304],[818,393],[589,967],[555,1044],[241,1044],[43,440],[165,316]],
   [[181,315],[251,307],[421,362],[632,364],[676,276]],[[230,177],[197,302],[292,337],[421,361]],
   [[234,248],[626,323],[760,320]],[[244,209],[682,294]],[[335,189],[306,313]],[[496,225],[476,351]],
   [[317,354],[341,405],[413,407],[628,406],[657,331]],[[623,484],[650,393],[799,392]],
   [[674,618],[754,643],[795,528],[793,390]],[[711,633],[674,718]],
   [[93,541],[68,449],[132,391],[220,390]],[[186,542],[186,642]],[[141,591],[333,591]],
   [[224,392],[221,534]],[[277,540],[277,642]],[[90,542],[126,645],[182,802],[238,987],[581,987]],
   [[226,643],[226,741]],[[149,693],[325,693]],[[333,642],[281,809],[288,885],[316,908]],
   [[400,809],[399,905]],[[400,902],[401,1059]],[[412,405],[618,405]],[[358,563],[379,510],[413,478]],
   [[401,676],[402,709]],[[279,741],[244,806]],[[526,706],[619,738],[676,750]]
  ]
  for(const pts of extra)line(pts,'#f8f5e8',6.5)
  for(const pts of lines)line(pts,'#f2f2e4',9)
  for(const pts of lines)line(pts,'#fffdf6',6.4)
  for(const i of [0,1])line(lines[i],'#f5e8d3',11)
  line([[401,1060],[401,908]],'#efe0cb',32)
  line([[401,908],[401,811]],'#f8f0df',21)
  rect(326,896,150,18,'#f5e8d3')
  for(let i=0;i<3;i++)ring(394,822+i*25,14,19,2,'#9cc974','#fcf8e5',2)
  for(const x of [379,422])row([x,815],[x,930],11,4)
  for(const x of [203,285,407,510,619])row([x,368],[x+22,373],9,4.3)
  // Central park and lake. A pair of bridges connects the library and science buildings.
  const bank=[[392,565],[422,565],[417,594],[478,617],[463,666],[477,703],[508,734],[481,767],[425,788],[431,766],[464,748],[453,724],[437,704],[443,682],[412,653],[429,607],[387,588],[392,565]]
  curve(bank,'#a1c989',14,true,'#90d3e3');curve(bank,'#fbf8e4',7,true,'#82cfe5');curve(bank,'#59afc9',1.7,true,'#86d5e9')
  for(let i=0;i<14;i++){const y=609+i*10;let x=y<662?437:455;line([[x+random()*9,y],[x+14+random()*8,y]],'#c1f2f6',1.5)}
  for(const pts of [[[356,562],[406,554],[443,592],[542,535],[576,578]],[[408,476],[390,521],[437,558],[485,560],[505,470]],[[586,489],[553,546],[532,557],[510,607]],[[307,735],[344,710],[398,667],[348,627],[380,589]],[[284,799],[347,761],[390,777],[434,794],[514,787],[528,703]],[[465,814],[506,780],[518,729],[478,695]]])curve(pts,'#fff9e7',4)
  oval(401,641,22,22,'#efdeb5','#fff8e3',3);oval(401,641,13,13,'#91cdd3','#fff6dd',2);oval(401,641,5,5,'#fffceb')
  ring(356,698,90,90,31,'#f7e9cf','#fff4dd',3)
  for(let i=0;i<6;i++)rect(374,757+3*i,53,1.2,'#dfc6a1')
  for(const b of [[[396,581],[489,614]],[[403,675],[476,684]]]){
   line(b,'#a08b6c',10);line(b,'#ffedcc',8)
  }
  oval(274,541,23,23,'#f5e2ba','#fff',5);oval(274,541,14,14,'#92c474','#fff4db',3)
  oval(274,541,7,7,'#82c8cf','#fff',2)
  field(149,400,69,128);field(680,409,95,135)
  courts(92,445,3,2);courts(202,824,3,3);courts(696,567,2,1);courts(632,412,2,2)
  for(let k=0;k<4;k++)block(665+k*2,440,3,69,3+k*2,'white','stadium')
  for(const [x,y,w,h,n,r] of [[370,480,21,53,13,6],[414,480,66,65,39,6],[488,472,94,107,54,5],[479,540,59,57,19,5],[352,584,36,42,12,5],[340,680,32,23,9,6],[457,780,56,20,12,5],[295,760,49,36,16,5],[463,915,101,53,22,6],[245,994,126,40,27,6],[433,998,114,43,25,7],[799,332,28,122,24,6],[546,825,36,44,12,5],[302,543,32,18,8,5],[238,323,34,18,6,5],[752,329,34,39,12,6],[392,423,129,27,30,5],[507,728,15,59,6,4]])grove(x,y,w,h,n,r)
  for(const [a,b] of [[[201,160],[855,303]],[[159,305],[45,434]],[[50,459],[227,1021]],[[221,992],[568,992]],[[277,805],[525,805]],[[278,744],[338,744]],[[106,548],[251,548]],[[110,634],[339,634]],[[153,732],[306,732]],[[284,915],[367,915]],[[435,913],[549,913]],[[662,391],[789,390]],[[351,557],[398,570]],[[629,495],[666,530]],[[603,812],[660,652]],[[558,595],[593,508]],[[659,315],[265,230]],[[414,369],[620,369]],[[347,678],[371,661]],[[306,900],[371,900]],[[432,898],[551,898]],[[303,810],[261,746]],[[634,487],[574,403]],[[462,702],[490,730]],[[128,397],[78,445]]])row(a,b,10,4.6)
  for(let i=0;i<3;i++)for(let j=0;j<8-i;j++){
   const x=242+j*76-i*9,y=178+i*38+j*14.6
   if(y>332)continue
   block(x,y,58,14,12+(j%3)*3,j%3===1?'cream':'rose','',.18);row([x,y+21],[x+58,y+32],13,3)
  }
  for(let i=0;i<4;i++)block(351+i*79,335,63,17,17,'cream','nDorm')
  for(let i=0;i<3;i++)block(388+i*83,384,59,15,16,'rose','nDorm')
  block(662,361,45,18,17,'rose','nDorm');block(723,344,60,36,12,'blue')
  for(let i=0;i<3;i++)block(228,416+i*32,52,16,16,'cream','dorm')
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   if(j===2&&i===0)continue
   const x=117+j*80,y=558+i*31
   block(x,y,57,14,16,'rose','dorm');row([x,y+20],[x+58,y+20],13,3.5)
  }
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
   const x=145+j*91+i*6,y=650+i*33
   block(x,y,69,15,17,'cream','quiet');row([x,y+22],[x+61,y+22],12,3.4)
  }
  // Teaching, administrative and service buildings.
  block(178,331,19,42,14,'white','hospital',.51)
  block(197,355,21,18,8,'cream','hospital',.48)
  const [hx,hy]=pos(176,351,15)
  scene.push([hy+40,()=>{rect(hx-5,hy-1.7,10,3.4,'#db2840');rect(hx-1.7,hy-5,3.4,10,'#db2840')}])
  block(251,358,92,16,11,'hall','',.54)
  block(317,465,40,39,14,'white','c2',.53)
  block(188,759,60,34,13,'white','c1');block(557,413,55,48,14,'white','c3')
  for(let i=0;i<3;i++)block(596-i*12,529+39*i,48,17,12,'cream','',.36)
  block(661,640,45,34,12,'cream','',.28)
  block(669,667,31,16,14,'blue','',.28)
  block(492,624,58,45,9,'cream','',.31);block(503,638,32,23,16,'blue','',.31)
  block(547,721,50,15,18,'brick','card',.28);block(582,733,15,50,22,'brick','card',.25)
  block(540,766,45,14,21,'brick','card');block(536,770,16,33,22,'brick','card');block(536,794,52,13,21,'brick','card')
  block(619,735,37,44,14,'cream','',.3);block(594,842,34,22,14,'rose','',.3)
  for(const [x,id] of [[300,'t1'],[432,'t2']]){
   block(x,821,76,16,16,'brick',id);block(x+29,838,18,32,17,'cream',id)
   block(x,860,76,17,20,'brick',id);block(x+26,859,24,19,24,'white',id)
   for(let j=0;j<4;j++)block(x+27+j*6,877,2,4,18,'cream',id)
  }
  block(259,928,15,49,14,'cream','admin');block(345,928,16,49,14,'cream','admin')
  block(273,952,72,24,20,'brick','admin');block(295,948,26,30,25,'white','admin')
  block(445,945,63,22,16,'hall');block(527,936,44,29,11,'rose')
  // Library has a stepped podium, colonnade and blue atrium.
  block(367,710,68,38,9,'hall','lib');block(371,710,60,39,27,'brick','lib')
  block(377,708,48,42,30,'cream','lib');block(385,720,32,31,32,'blue','lib')
  block(379,748,44,9,22,'blue','lib')
  for(let i=0;i<7;i++)block(378+i*7,755,2.5,3,21,'white','lib')
  for(const x of [360,426])block(x,1017,15,13,11,'brick','south')
  block(364,1018,11,6,15,'cream','south');block(426,1018,11,6,15,'cream','south')
  for(let i=0;i<6;i++)rect(383,1034+i*3,36,1.4,'#ffffff')
 }else{
  require('./zua-art').drawZua({g,scene,pos,avenue,poly,rect,ring,oval,block,line,curve,row,tree,grove,field,courts,school,random})
 }
 g.restore()
 scene.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]())
 function words(name,x,y,size,color,angle=0){
  const [a,b]=pos(x,y);label(name,a,b,size,color,angle)
 }
 if(school.school==='huel'){
  words('西运动场',182,479,10,'#578854',pr.angle*.5)
  words('东运动场',729,487,10.5,'#578854',pr.angle*.5)
  words('明',468,723,10,'#3286ae',0);words('湖',468,741,10,'#3286ae',0)
  words('明德广场',406,901,10,'#957d67',pr.angle*.6)
  words('龙 子 湖 东 路',154,228,12,'#88999a',-1.16)
  words('金   水   东   路',445,1084,13,'#819098',pr.angle*.6)
  words('东    四    环',774,702,13,'#819098',-1.26)
  words('雅   苑',218,617,10,'#62865d',pr.angle*.6)
  words('静   苑',222,705,10,'#62865d',pr.angle*.6)
  words('信   苑',504,425,10,'#62865d',pr.angle*.6)
  words('龙  子  湖',-155,486,19,'#549fb7',-.85)
 }else require('./zua-art').labelZua(words,pr)
 g.restore()
 return buildings
}
module.exports={projection,paint}

