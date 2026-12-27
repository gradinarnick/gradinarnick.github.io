// The cafe "Samarkand" by Velegozhskoe highway, 54.74618, 37.40761. The outline of the house: © OpenStreetMap contributors (ODbL); the look after Kolya's words.
// x goes to the right for one who looks at the door from the yard, z towards him; metres from the middle of the cafe.
const SAMA={E:-592.5,N:1744.8,W:20.4,D:12,TOP:3.2,HALL:-2.5,RY:0,X:0,Z:0,DOOR:.4,now:'',area:[-648,-520,1698,1832],
 dishes:['Плов','Шурпа','Варёная шурпа','Лагман','Жареный лагман','Самса']};
SAMA.at=(x,z)=>[SAMA.X+x*SAMA.c+z*SAMA.s,SAMA.Z-x*SAMA.s+z*SAMA.c];SAMA.to=(a,b)=>{const x=a-SAMA.X,z=b-SAMA.Z;return[x*SAMA.c-z*SAMA.s,x*SAMA.s+z*SAMA.c]};
SAMA.place=conv=>{const a=conv(SAMA.E,SAMA.N),b=conv(SAMA.E+.291,SAMA.N+.957);SAMA.X=a[0];SAMA.Z=a[1];SAMA.RY=Math.atan2(b[0]-a[0],b[1]-a[1]);SAMA.c=Math.cos(SAMA.RY);SAMA.s=Math.sin(SAMA.RY)};
// for the map and the way along the streets
SAMA.ways=[[5,'',[[-612,1819.5],[-604,1800],[-588,1770]]],[5,'Пионерская улица',[[-530,1778],[-543,1753],[-550.4,1729],[-556,1706]]]];
SAMA.room=(a,b)=>{if(Math.abs(a-SAMA.X)>14||Math.abs(b-SAMA.Z)>14)return'';const[x,z]=SAMA.to(a,b);return Math.abs(x)<SAMA.W/2-.1&&z>-SAMA.D/2+.1&&z<SAMA.D/2-.1?z<SAMA.HALL?'kitchen':'hall':''};
// tables: middle; chairs stand on both long sides
SAMA.tables=[[-3.6,3.7],[4.2,3.7],[7.9,3.7],[3.1,.4],[6.6,.4]];
SAMA.seats=[];for(const[x,z]of SAMA.tables)for(const k of[-1,1])for(const a of[-.42,.42])SAMA.seats.push([x+a,z+k*.86,k>0?Math.PI:0]);
SAMA.sofa=[-7.6,1.2,3.6,3];for(const k of[-1,1])SAMA.seats.push([-7.6,1.2+k*1.15,k>0?Math.PI:0,.12]);
SAMA.out=[[-6.6,10.2],[-1.9+8.2,10.2],[10.9,10.2]];for(const[x,z]of SAMA.out)for(const k of[-1,1])for(const a of[-.5,.5])SAMA.seats.push([x+a,z+k*.92,k>0?Math.PI:0]);
SAMA.build=e=>{
const{T,put,solid,board,own,frame,plain,ribbon,asphalt,shoulder,conv,geo,mats,tex,rand,colored,auto,FAST,dirt,gravel}=e,{unit,plane,cyl,cone4,blob,prism}=geo,{surfaced,sheet,glass,vegetation}=mats,C=s=>new T.Color(s);
const RY=SAMA.RY,HW=SAMA.W/2,HD=SAMA.D/2,TOP=SAMA.TOP,HALL=SAMA.HALL,f=frame(SAMA.X,SAMA.Z,RY),
 S=(x,z,w,d,h=3)=>solid(...SAMA.at(x,z),w,d,RY,h),B=(m,x,y,z,w,h,d,c=null,a=0,rx=0,rz=0)=>f(unit,m,x,y,z,w,h,d,c&&C(c),a,rx,rz),P=(x,y,z,w,h,d,c,a=0,rx=0,rz=0)=>B(plain,x,y,z,w,h,d,c,a,rx,rz),sign=(t,x,y,z,w,h,bg,fg,a=0)=>board(t,...(([p,q])=>[p,y,q])(SAMA.at(x,z)),RY+a,w,h,bg,fg);
REL.flat(...SAMA.at(-4,8),30,34);
const lit=(m,k)=>{const g=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{g?.(s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*'+k.toFixed(2)+';')};const o=m.customProgramCacheKey;m.customProgramCacheKey=()=>(o?.call(m)||'')+'sama'+k;m.userData.dry=true;return m};
/* ---- outside ---- */
const yellow=sheet('#f3cd5c'),tin=sheet('#8b5a3c'),white='#f3f2ec',iron='#17181a';
// walls of ribbed sheet; the front is higher than the back: a roof with one slope
const H1=4.3,H0=3.5,GAP=.62,TH=.24,D0=SAMA.DOOR;
const front=(x0,x1,y0=0,y1=H1)=>B(yellow,(x0+x1)/2,(y0+y1)/2,HD-TH/2,x1-x0,y1-y0,TH);
front(-HW,D0-GAP);front(D0+GAP,HW);front(D0-GAP,D0+GAP,2.2);B(yellow,0,H0/2,-HD+TH/2,SAMA.W,H0,TH);B(yellow,HW-TH/2,H0/2,0,TH,H0,SAMA.D);
f(prism,yellow,HW-TH/2,H0,0,TH,.01,SAMA.D);for(let i=0;i<12;i++){const z=-HD+(i+.5),h=(H1-H0)*(i+1)/12;B(yellow,HW-TH/2,H0+h/2,z,TH,h,1)}
S((-HW+D0-GAP)/2,HD-TH/2,D0-GAP+HW,TH,5);S((HW+D0+GAP)/2,HD-TH/2,HW-D0-GAP,TH,5);S(0,-HD+TH/2,SAMA.W,TH,5);S(HW-TH/2,0,TH,SAMA.D,5);S(-HW,0,TH,SAMA.D,5);
B(tin,0,(H0+H1)/2+.09,.15,SAMA.W+.7,.1,SAMA.D+1.1,null,0,-Math.atan2(H1-H0,SAMA.D));P(0,H1+.02,HD+.62,SAMA.W+.7,.2,.06,'#6d4129');P(0,.16,HD+.02,SAMA.W,.32,.08,'#7a7d80');
for(let i=0;i<4;i++)P(HW-.1,1.6,HD+.08,.1,3.2,.1,'#8a5a3a');
// two wide white windows, the white door under a small brown arch, the red sign
for(const x of[-4.6,5.4]){P(x,1.75,HD+.03,3.7,1.75,.1,white);for(const k of[-1,0,1]){B(glass,x+k*1.16,1.75,HD+.09,1.02,1.5,.04)}P(x,.86,HD+.12,3.8,.06,.26,white)}
for(const s of[-1,1])P(D0+s*(GAP+.04),1.12,HD+.02,.12,2.24,.14,white);P(D0,2.24,HD+.02,1.4,.12,.14,white);
for(let i=0;i<9;i++){const a=Math.PI*(.12+.76*(i+.5)/9);P(D0+Math.cos(a)*1.12,2.32+Math.sin(a)*.5,HD+.62,.42,.05,1.2,'#5a3220',0,0,a-Math.PI/2)}
for(const s of[-1,1]){P(D0+s*1.0,2.36,HD+.6,.05,.05,1.2,'#3c2114');P(D0+s*1.0,2.1,HD+.3,.04,.04,.78,'#3c2114',0,.75)}P(D0,.05,HD+.8,2.4,.1,1.5,'#9a9c9c');
sign('Кафе САМАРКАНД',D0,3.42,HD+.13,7.6,.95,'#b3201f','#fff3d6');P(D0,3.42,HD+.06,7.8,1.12,.1,'#7d1414');
// the builders' base on the left: two floors of the same yellow sheet
const BX=-HW-7.6,BW=15,BH=6.4;B(yellow,BX,BH/2,0,BW,BH,SAMA.D);S(BX,0,BW,SAMA.D,7);B(tin,BX,BH+.32,0,BW+.7,.1,SAMA.D+.9,null,0,-.05);P(BX,BH+.1,HD+.2,BW+.6,.3,.08,'#6d4129');
for(const y of[1.6,4.7])for(let i=0;i<4;i++){const x=BX-5.4+i*3.6;if(y<3&&i===2)continue;P(x,y,HD+.03,1.7,1.4,.1,white);for(const k of[-1,1])B(glass,x+k*.4,y,HD+.09,.7,1.18,.04)}
P(BX+1.8,1.1,HD+.04,1.3,2.2,.1,'#5b6468');P(BX+1.8,2.5,HD+.5,1.9,.07,1.1,'#6d4129',0,.12);sign('СТРОЙБАЗА',BX,3.2,HD+.1,5.2,.7,'#23508a','#ffffff');
// goods for builders in front of it: boards, bricks, bags
for(let i=0;i<5;i++)for(let k=0;k<4;k++)P(BX-4.4+k*.24,.12+i*.13,HD+4.6,.2,.09,4,['#c79a5c','#b98a4c','#d3aa6d'][(i+k)%3]);S(BX-4.05,HD+4.6,1,4,.8);
for(let q=0;q<2;q++){P(BX-1.4+q*1.7,.07,HD+4.6,1.2,.14,1.2,'#a07b4a');for(let i=0;i<4;i++)P(BX-1.4+q*1.7,.26+i*.24,HD+4.6,1.1,.22,1.1,q?'#d8d2c4':['#a5533a','#99492f'][i%2]);S(BX-1.4+q*1.7,HD+4.6,1.2,1.2,1.2)}
/* ---- wrought iron arbours with tables ---- */
for(const[x,z]of SAMA.out){const W=3.6,D=3.2;for(const a of[-1,1])for(const b of[-1,1]){P(x+a*W/2,1.3,z+b*D/2,.07,2.6,.07,iron);S(x+a*W/2,z+b*D/2,.12,.12,2.4);for(let i=0;i<4;i++){const t=(i+.5)/4*Math.PI/2;P(x+a*(W/2-.42+Math.cos(t)*.42*1),2.1+Math.sin(t)*.42,z+b*D/2,.17,.025,.03,iron,0,0,a*(t+Math.PI/2))}}
 for(let i=0;i<9;i++){const a=Math.PI*(.14+.72*(i+.5)/9);P(x+Math.cos(a)*2.15,1.98+Math.sin(a)*1.25,z,.56,.04,D+.5,'#2a2320',0,0,a-Math.PI/2)}
 for(const b of[-1,1]){P(x,2.58,z+b*D/2,W,.05,.05,iron);for(let i=0;i<7;i++)P(x-1.5+i*.5,2.75,z+b*D/2,.025,.36,.025,iron)}
 for(const k of[-1,1]){for(let i=0;i<13;i++)P(x+k*W/2,.55,z-D/2+.2+i*.235,.022,.8,.022,iron);for(const y of[.18,.95])P(x+k*W/2,y,z,.04,.04,D,iron);S(x+k*W/2,z,.1,D,1)}
 P(x,.75,z,1.7,.06,.85,'#6b4227');for(const a of[-.7,.7])for(const b of[-.32,.32])P(x+a,.37,z+b,.05,.74,.05,iron);for(const k of[-1,1]){P(x,.44,z+k*.92,1.7,.05,.36,'#6b4227');P(x,.82,z+k*1.12,1.7,.3,.04,'#6b4227');for(const a of[-.75,.75])P(x+a,.45,z+k*1.1,.04,.9,.04,iron)}S(x,z,1.7,.8,.8)}
/* ---- the yard: gravel, two roads, cars, trees ---- */
const pebble=mats.gritty('#a39a86',2.6,['#6b645688','#d6cdb988','#8c8370aa']),lot=(x,z,w,d,y=.03)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);g.rotateY(RY);const[a,b]=SAMA.at(x,z);g.translate(a,y,b);own(g,pebble,a,b)};lot(-5.5,18.6,44,25.4);
const enter=[SAMA.at(4,30),SAMA.at(4,37),SAMA.at(3,45),conv(-612,1819.5)];ribbon(enter,6,pebble,.032);
ribbon([[-530,1778],[-543,1753],[-550.4,1729],[-556,1706]].map(p=>conv(...p)),5,asphalt,.046);ribbon([[-530,1778],[-543,1753],[-550.4,1729],[-556,1706]].map(p=>conv(...p)),6.6,shoulder,.021);ribbon([SAMA.at(-24,20),SAMA.at(-34,20),conv(-547,1741)],5,pebble,.033);
if(auto)for(const[x,z,a,i]of[[-20,24,0,0],[-16.6,24,Math.PI,2],[-10,24.5,0,4],[13.4,22,Math.PI/2,1]])auto(['sedan','wagon','jeep','sedan','van'][i],...SAMA.at(x,z),RY+a);
for(const x of[-3.4,4.2]){P(x,.32,HD+.85,1.5,.5,.42,'#8a5a3a');for(let i=0;i<7;i++)f(blob,plain,x-.6+i*.2,.68,HD+.85,.24,.26,.3,C(['#c8385a','#e4c13c','#4f7a35','#d9d6e6','#4f7a35','#c8385a','#5a8a3c'][i]))}
for(const[x,z]of[[9.5,17],[-14,14]]){P(x,2.4,z,.12,4.8,.12,'#5c6266');P(x,4.8,z+.3,.2,.08,.9,'#5c6266');f(unit,e.lamp,x,4.74,z+.5,.2,.05,.5);S(x,z,.2,.2,5)}
// the road sign with the name
{const[x,z]=SAMA.at(13,40);for(const s of[-1,1])f(cyl,plain,13+s*1.2,1.3,40,.09,2.6,.09,C('#6a4128'));board('Кафе САМАРКАНД',x,2.5,z,RY,3.4,.72,'#b3201f','#fff3d6');board('Плов · Шурпа · Лагман · Самса',x,1.95,z,RY,3.4,.34,'#f3e7c8','#5a2417');P(13,2.28,39.93,3.6,1.12,.08,'#7d1414');S(13,40,2.6,.2,3)}
/* ---- the shop over the road ---- */
{const p=[[-523.7,1827.2],[-546.6,1838.3],[-551.9,1827.4],[-529,1816.3]].map(q=>conv(...q)),cx=(p[0][0]+p[2][0])/2,cz=(p[0][1]+p[2][1])/2,a=Math.atan2(p[3][0]-p[0][0],p[3][1]-p[0][1]),w=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),d=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1]),q=frame(cx,cz,a);
 q(unit,plain,0,2.3,0,w,4.6,d,C('#dfe1e0'));q(unit,plain,0,4.66,0,w+.3,.14,d+.3,C('#8a8f93'));solid(cx,cz,w,d,a,5);q(unit,plain,0,3.9,d/2+.06,w+.1,1.2,.14,C('#3f6b54'));for(let i=0;i<7;i++)q(unit,glass,-w/2+(i+.5)*w/7,1.65,d/2+.04,w/7-.2,2.5,.1);const s=Math.sin(a),c=Math.cos(a);board('ПРОДУКТЫ',cx+s*(d/2+.16),3.9,cz+c*(d/2+.16),a,6,.85,null,'#ffffff');REL.flat(cx,cz,17,24)}
/* ---- inside: white rough walls with arches, blue domes in the arches, dark beams, grey tiles ---- */
const G=lit(mats.mat('white'),.42);colored.add(G);
const plaster=lit(surfaced(512,(g,w)=>{g.fillStyle='#efece4';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){g.strokeStyle=rand()<.5?'#ffffffa0':'#cfcabc70';g.lineWidth=2+rand()*7;g.beginPath();const x=rand()*w,y=rand()*w,a=rand()*6.3;g.arc(x,y,6+rand()*22,a,a+.8+rand());g.stroke()}},1.7),.4),
 tiles=lit(surfaced(256,(g,w)=>{g.fillStyle='#7f8285';g.fillRect(0,0,w,w);const q=w/4;for(let i=0;i<4;i++)for(let k=0;k<4;k++){g.fillStyle=['#a5a8aa','#9da1a3','#adb0b1','#a1a4a7'][rand()*4|0];g.fillRect(i*q+1.5,k*q+1.5,q-3,q-3);for(let j=0;j<9;j++){g.fillStyle='#ffffff18';g.fillRect(i*q+rand()*q*.8,k*q+rand()*q*.9,q*.2,2)}}},2),.34),
 pine=lit(surfaced(512,(g,w)=>{const q=w/8;for(let k=0;k<8;k++){g.fillStyle=['#dcae6c','#d3a15d','#e2b878','#cf9b57'][k%4];g.fillRect(k*q,0,q,w);for(let i=0;i<10;i++){g.fillStyle='#8a572628';g.fillRect(k*q+rand()*q,0,1+rand()*3,w)}for(let i=0;i<2;i++){g.fillStyle='#7d4a1f90';g.beginPath();g.ellipse(k*q+q*(.3+rand()*.4),rand()*w,5,8,0,0,7);g.fill()}g.fillStyle='#7d5426';g.fillRect(k*q,0,3,w)}},1.5),.36),
 dark=lit(surfaced(256,(g,w)=>{g.fillStyle='#4a2c1a';g.fillRect(0,0,w,w);for(let i=0;i<60;i++){g.fillStyle=i%2?'#2a160b50':'#7a4d2c38';g.fillRect(0,rand()*w,w,1+rand()*4)}},1),.4),
 bright=new T.MeshBasicMaterial({color:'#fff2d8',toneMapped:false}),I=(x,y,z,w,h,d,c,a=0,rx=0,rz=0)=>f(unit,G,x,y,z,w,h,d,C(c),a,rx,rz),Y=(x,y,z,r,h,c)=>f(cyl,G,x,y,z,r*2,h,r*2,C(c));
const X0=-HW+.13,X1=HW-.25,ZF=HD-.25,floor=(m,x0,x1,z0,z1,y,up)=>f(plane,m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,z1-z0,1,null,0,up?Math.PI/2:-Math.PI/2);
floor(tiles,X0,X1,HALL,ZF,.05);floor(plaster,X0,X1,HALL,ZF,TOP,true);for(let i=0;i<9;i++)B(dark,X0+1.2+i*2.2,TOP-.1,(HALL+ZF)/2,.2,.22,ZF-HALL);B(dark,0,TOP-.2,1.6,X1-X0,.2,.24);
B(plaster,(X0+D0-GAP)/2,TOP/2,ZF,D0-GAP-X0,TOP,.06);B(plaster,(X1+D0+GAP)/2,TOP/2,ZF,X1-D0-GAP,TOP,.06);B(plaster,D0,(2.2+TOP)/2,ZF,GAP*2,TOP-2.2,.06);B(plaster,X0,TOP/2,(HALL+ZF)/2,.06,TOP,ZF-HALL);B(plaster,X1,TOP/2,(HALL+ZF)/2,.06,TOP,ZF-HALL);
for(const s of[-1,1])B(dark,D0+s*GAP,1.1,ZF,.1,2.2,.3);B(dark,D0,2.24,ZF,1.4,.12,.3);
// the back wall: arches on the left, pine with shelves on the right; a passage to the kitchen
const PASS=1.3;B(plaster,(X0+PASS-.55)/2,TOP/2,HALL,PASS-.55-X0,TOP,.12);B(plaster,PASS,(2.15+TOP)/2,HALL,1.1,TOP-2.15,.12);B(pine,(PASS+.55+X1)/2,TOP/2,HALL,X1-PASS-.55,TOP,.12);S((X0+PASS-.55)/2,HALL,PASS-.55-X0,.14,5);S((PASS+.55+X1)/2,HALL,X1-PASS-.55,.14,5);S(PASS,HALL-.1,1.1,.1,5);
B(dark,PASS-.55,1.08,HALL,.1,2.16,.2);B(dark,PASS+.55,1.08,HALL,.1,2.16,.2);B(dark,PASS,2.18,HALL,1.2,.12,.2);for(let i=0;i<16;i++)I(PASS-.48+i*.064,1.1,HALL+.03,.045,2.05,.03,['#b3261e','#e9d9b0','#1f5d78','#d8a838'][i%4]);
// pictures: domes of Samarkand, drawn here
const dome=(night,n)=>new T.MeshBasicMaterial({map:tex(320,448,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,night?'#24497e':'#6fb0de');a.addColorStop(.7,night?'#e2a06a':'#f6e6c4');a.addColorStop(1,'#e8c98f');g.fillStyle=a;g.fillRect(0,0,w,h);
  const tower=(x,t,r)=>{g.fillStyle='#c99a5b';g.beginPath();g.moveTo(x-r,h);g.lineTo(x-r*.72,t);g.lineTo(x+r*.72,t);g.lineTo(x+r,h);g.fill();for(let i=0;i<9;i++){g.fillStyle=i%2?'#2f7fa8':'#e9d3a0';g.fillRect(x-r*.8,t+14+i*26,r*1.6,8)}g.fillStyle='#1f8fb0';g.beginPath();g.arc(x,t,r*.8,Math.PI,0);g.fill()};
  const cup=(x,y,r)=>{g.fillStyle='#d2a96c';g.fillRect(x-r*.86,y,r*1.72,h-y);g.fillStyle='#2a76a4';g.fillRect(x-r*.86,y+8,r*1.72,14);const q=g.createLinearGradient(x-r,0,x+r,0);q.addColorStop(0,'#36b3d0');q.addColorStop(.45,'#2596bd');q.addColorStop(1,'#11587f');g.fillStyle=q;g.beginPath();g.moveTo(x-r*.86,y);g.bezierCurveTo(x-r*1.25,y-r*.75,x-r*.5,y-r*1.25,x,y-r*1.6);g.bezierCurveTo(x+r*.5,y-r*1.25,x+r*1.25,y-r*.75,x+r*.86,y);g.fill();g.strokeStyle='#ffffff40';g.lineWidth=2;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(x+i*r*.24,y);g.quadraticCurveTo(x+i*r*.36,y-r*.8,x,y-r*1.6);g.stroke()}g.strokeStyle='#e8c25a';g.lineWidth=4;g.beginPath();g.moveTo(x,y-r*1.6);g.lineTo(x,y-r*1.85);g.stroke()};
  if(n===0){tower(44,150,20);tower(276,150,20);cup(160,250,84)}else if(n===1){cup(92,270,54);cup(232,262,58);tower(160,96,24)}else{tower(60,120,18);cup(196,240,78);cup(96,320,36)}
  g.fillStyle='#c18f52';g.fillRect(0,h-84,w,84);for(let i=0;i<5;i++){g.fillStyle='#2b6f98';g.beginPath();const x=32+i*64;g.moveTo(x-20,h);g.lineTo(x-20,h-44);g.quadraticCurveTo(x-18,h-62,x,h-72);g.quadraticCurveTo(x+18,h-62,x+20,h-44);g.lineTo(x+20,h);g.fill()}}),toneMapped:false,color:'#d6d6d6'});
const arch=(x,z,a,m)=>{const q=frame(...SAMA.at(x,z),RY+a),W=1.5,sh=new T.Shape();sh.moveTo(-W/2,0);sh.lineTo(-W/2,1.25);sh.quadraticCurveTo(-W/2,1.75,0,2.05);sh.quadraticCurveTo(W/2,1.75,W/2,1.25);sh.lineTo(W/2,0);const g=new T.ShapeGeometry(sh,8),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/2.05);
  const[X,Z]=SAMA.at(x,z);g.rotateY(RY+a);g.translate(X+Math.sin(RY+a)*.04,.72,Z+Math.cos(RY+a)*.04);const o=own(g,m,X,Z);o.userData.noCast=true;
  for(const s of[-1,1])q(unit,G,s*(W/2+.06),1.36,.06,.14,1.28,.14,C('#f7f5ee'));for(const s of[-1,1])for(let i=0;i<5;i++){const t=(i+.5)/5,bx=s*(W/2)*(1-t*t)+s*.05,by=1.97+(1-(1-t)*(1-t))*.8;q(unit,G,bx,by,.06,.24,.13,.14,C('#f7f5ee'),0,0,s*(-1.45+t*.95))}q(unit,G,0,.68,.1,W+.36,.1,.24,C('#f7f5ee'))};
arch(-8.6,HALL+.07,0,dome(false,0));arch(-6.2,HALL+.07,0,dome(true,1));arch(-3.8,HALL+.07,0,dome(false,2));arch(X1-.04,1.2,-Math.PI/2,dome(true,0));arch(X1-.04,3.7,-Math.PI/2,dome(false,1));arch(X0+.04,4,Math.PI/2,dome(false,2));
// windows from inside
for(const x of[-4.6,5.4]){I(x,1.75,ZF-.04,3.7,1.7,.06,'#ffffff');for(const k of[-1,0,1])B(bright,x+k*1.16,1.75,ZF-.08,1.02,1.5,.02);I(x,.86,ZF-.14,3.8,.05,.26,'#f3f2ec');for(const s of[-1,1])for(let i=0;i<4;i++)I(x+s*(1.75+(i-1.5)*.13),1.7,ZF-.16-(i%2)*.04,.12,2.2,.05,i%2?'#8d2f2a':'#a63c33');I(x,2.84,ZF-.16,4.2,.05,.05,'#4a2c1a')}
// tables with white cloths, dark chairs
const chair=(x,z,a)=>{const q=frame(...SAMA.at(x,z),RY+a),c=C('#33201a');for(const s of[-.19,.19]){q(unit,G,s,.23,.18,.04,.46,.04,c);q(unit,G,s,.5,-.19,.04,1,.04,c)}q(unit,G,0,.47,0,.44,.06,.42,C('#5b2a24'));for(const y of[.72,.86,.98])q(unit,G,0,y,-.19,.4,.06,.03,c)};
SAMA.tables.forEach(([x,z],n)=>{I(x,.755,z,1.72,.03,.92,'#fbfaf5');for(const s of[-1,1]){I(x,.63,z+s*.455,1.72,.26,.012,'#f1efe7');I(x+s*.855,.63,z,.012,.26,.92,'#eceae1')}for(const a of[-.75,.75])for(const b of[-.36,.36])I(x+a,.37,z+b,.06,.74,.06,'#33201a');S(x,z,1.7,.9,.8);for(const k of[-1,1])for(const a of[-.42,.42])chair(x+a,z+k*.86,k>0?Math.PI:0);
 Y(x,.81,z,.05,.09,'#d9d2c0');Y(x+.14,.8,z+.05,.03,.07,'#b5522a');for(const k of[-1,1]){Y(x-.42*k,.785,z+k*.26,.12,.02,'#f4f2ec');Y(x-.42*k,.797,z+k*.26,.09,.006,'#2f6f9c')}
 if(n%2===0){Y(x+.44,.79,z-.02,.2,.03,'#2f6f9c');f(blob,G,x+.44,.84,z-.02,.32,.12,.32,C('#d9a23c'));for(let i=0;i<5;i++)I(x+.38+i*.03,.9,z-.06+((i*7)%5)*.03,.05,.03,.04,'#7a3d22')}else{Y(x+.4,.83,z,.09,.12,'#2f6f9c');I(x+.52,.86,z,.08,.03,.02,'#2f6f9c')}});
// the low wide couch with a red carpet, turned posts and a small table
{const[x,z,w,d]=SAMA.sofa;B(dark,x,.2,z,w,.4,d);I(x,.43,z,w-.1,.07,d-.1,'#8f1f22');for(let i=0;i<3;i++){I(x,.466+i*.006,z,w-.4-i*.5,.006,d-.4-i*.5,['#d9b25a','#6d1519','#23456e'][i])}for(let i=0;i<6;i++)f(unit,G,x-1.2+i*.48,.488,z,.3,.006,.3,C(i%2?'#d9b25a':'#8f1f22'),Math.PI/4);
 for(const a of[-1,1])for(const b of[-1,1]){const px=x+a*(w/2-.08),pz=z+b*(d/2-.08);Y(px,1.2,pz,.035,1.6,'#5a3520');for(let i=0;i<7;i++)Y(px,.5+i*.23,pz,.055+.02*(i%2),.1,i%2?'#6d4126':'#4a2a18')}for(const b of[-1,1])B(dark,x,2.02,z+b*(d/2-.08),w,.1,.1);for(const a of[-1,1])B(dark,x+a*(w/2-.08),2.02,z,.1,.1,d);
 for(let i=0;i<14;i++)for(const a of[-1])I(x+a*(w/2-.08),.74,z-d/2+.24+i*.195,.03,.5,.03,'#6d4126');B(dark,x-w/2+.08,1,z,.07,.06,d);
 I(x,.74,z,1.1,.05,.8,'#6d4126');for(const a of[-.45,.45])for(const b of[-.3,.3])I(x+a,.6,z+b,.06,.26,.06,'#4a2a18');Y(x,.82,z,.09,.12,'#2f6f9c');for(const b of[-.22,.22])Y(x+.3,.79,z+b,.05,.05,'#f4f2ec');for(const b of[-1,1])for(const q of[-.8,.9])f(blob,G,x+q,.56,z+b*(d/2-.35),.62,.24,.34,C(b*q>0?'#23456e':'#b88a2e'));S(x,z,w,.9,.9);S(x-w/2,z,.2,d,2);for(const a of[-1,1])for(const b of[-1,1])S(x+a*(w/2-.08),z+b*(d/2-.08),.14,.14,2)}
// pine wall: shelves with painted plates and bowls, the counter, the menu
for(const y of[1.55,2.05,2.5]){B(pine,5.2,y,HALL+.2,5.2,.05,.3);for(let i=0;i<12;i++){const x=2.85+i*.43;if(y>2.4)Y(x,y+.12,HALL+.2,.1,.18,['#2f6f9c','#e9e2d0','#3f8f86'][i%3]);else{f(cyl,G,x,y+.19,HALL+.13,.32,.03,.32,C(i%2?'#f1efe6':'#2a76a4'),0,Math.PI/2-.2);f(cyl,G,x,y+.19,HALL+.152,.19,.03,.19,C(i%2?'#2a76a4':'#f1efe6'),0,Math.PI/2-.2)}}}
B(pine,4.6,.52,HALL+1.35,3.8,1.04,.55);B(dark,4.6,1.07,HALL+1.35,4,.07,.7);S(4.6,HALL+1.35,3.9,.6,1.1);I(5.7,1.22,HALL+1.3,.42,.24,.3,'#22262a');I(5.7,1.4,HALL+1.24,.36,.24,.03,'#15181b',0,-.25);Y(3.4,1.2,HALL+1.35,.17,.2,'#c9a24a');Y(3.4,1.34,HALL+1.35,.1,.1,'#c9a24a');for(let i=0;i<6;i++)f(blob,G,4.1+(i%3)*.22,1.17,HALL+1.25+(i>2?.2:0),.2,.12,.17,C('#c98a3f'));I(4.32,1.12,HALL+1.35,.8,.03,.5,'#e9e6dc');
{const m=new T.MeshBasicMaterial({map:tex(512,640,(g,w,h)=>{g.fillStyle='#2a1a12';g.fillRect(0,0,w,h);g.strokeStyle='#d9b25a';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#d9b25a';g.textAlign='center';g.font='800 62px system-ui';g.fillText('МЕНЮ',w/2,92);g.font='600 46px system-ui';g.fillStyle='#f7efdc';SAMA.dishes.forEach((t,i)=>g.fillText(t,w/2,176+i*76))}),toneMapped:false});const[X,Z]=SAMA.at(-.55,HALL+.1),g=new T.PlaneGeometry(1.45,1.8);g.rotateY(RY);g.translate(X,1.85,Z);own(g,m,X,Z).userData.noCast=true}
// a carpet with a dutar and a tambourine, a gown, the television, the fridge with drinks
{const x=X0+.05,z=1.2;I(x,1.75,z,.03,1.5,2.3,'#7d1b20');I(x+.012,1.75,z,.03,1.26,2.04,'#c79a45');I(x+.024,1.75,z,.03,1.1,1.88,'#8f1f22');for(let i=0;i<5;i++)f(unit,G,x+.034,1.75,z-.74+i*.37,.03,.26,.26,C(i%2?'#23456e':'#d9b25a'),0,Math.PI/4);
 f(blob,G,x+.12,1.36,z-.3,.16,.44,.28,C('#a8662f'));I(x+.12,1.88,z-.3,.04,.8,.045,'#4a2a18');I(x+.13,2.3,z-.3,.05,.12,.09,'#33201a');for(const s of[-.012,.012])I(x+.205,1.72,z-.3+s,.006,1,.004,'#f4eed8');f(cyl,G,x+.09,1.72,z+.5,.52,.09,.52,C('#6d4126'),0,0,Math.PI/2);f(cyl,G,x+.14,1.72,z+.5,.47,.02,.47,C('#efe3c6'),0,0,Math.PI/2)}
{const x=X1-.06,z=-1.1;for(const s of[-1,1]){I(x,1.55,z+s*.17,.06,1.15,.36,'#2b5f93');for(let i=0;i<4;i++)I(x-.032,1.55,z+s*.17-.13+i*.09,.01,1.12,.035,['#d9b25a','#b3261e','#e9e2d0','#3f8f86'][i]);I(x,1.86,z+s*.56,.06,.3,.62,'#2b5f93',0,s*.22);I(x-.034,1.5,z+s*.02,.01,1.2,.03,'#d9b25a')}I(x,2.2,z,.04,.04,1.1,'#4a2a18')}
{const q=frame(...SAMA.at(X1-.3,ZF-.35),RY+Math.PI*1.25);q(unit,G,0,2.45,0,1.25,.74,.07,C('#121417'));q(unit,bright,0,2.45,.045,1.15,.64,.01,C('#4f8fb0'));q(unit,G,0,2.45,-.25,.08,.08,.5,C('#222222'))}
{const x=8.9,z=HALL+.45;I(x,1,z,.75,2,.7,'#e4e7e8');I(x,1.05,z+.352,.62,1.6,.01,'#20303a');I(x,1.92,z+.36,.72,.16,.02,'#1f5d78');for(let i=0;i<4;i++)for(let k=0;k<6;k++)Y(x-.25+k*.1,.42+i*.37,z+.375,.035,.2,['#b3261e','#d9a23c','#3f8f5a','#7a3d22','#e9e2d0'][(i*2+k)%5]);S(x,z,.75,.7,2)}
// a lamp of brass over every table, a coat rack
for(const[x,z]of[...SAMA.tables,[-7.6,1.2]]){I(x,2.85,z,.015,.5,.015,'#2a1a12');f(cone4,G,x,2.55,z,.5,.22,.5,C('#a67a2f'));B(bright,x,2.43,z,.18,.04,.18)}
{Y(-1.3,.9,5.1,.03,1.8,'#33201a');for(let i=0;i<4;i++){const a=i*Math.PI/2;I(-1.3+Math.cos(a)*.13,1.72,5.1+Math.sin(a)*.13,.2,.03,.03,'#33201a',-a)}S(-1.3,5.1,.3,.3,1.8)}
/* ---- a few trees and houses of the village behind ---- */
const tree=(x,z,h,i)=>{const w=h*[.32,.6,.83][i],[X,Z]=SAMA.at(x,z);if(DEREVO.on)DEREVO.plant(put,['tuya','bereza','lipa'][i],X,Z,h);else for(let j=0;j<3;j++)put(plane,vegetation[i],X,h*.489,Z,w,h,1,j*Math.PI/3+rand());solid(X,Z,.6,.6,0,3)};for(const[x,z,h,i]of[[-29,-3,11,1],[-31,4,9,0],[13.5,-4,10,1],[15,3,8.5,0],[16,30,9,0],[20,24,10,1],[-22,34,8,0],[5,-13,12,1],[-9,-14,11,2],[-20,-13,12,1]])tree(x,z,h,i);
for(const[p,c,r]of[[[[-571.2,1718.5],[-572.5,1713.7],[-566.6,1712.1],[-565.3,1716.9]],'#b98a5a','#6b3b30'],[[[-614.8,1716.3],[-616.4,1708.4],[-610,1707.1],[-608.3,1715]],'#c9b98a','#4f6b52'],[[[-639.1,1767.3],[-642.8,1754.7],[-631.8,1751.5],[-628.1,1764]],'#a8603f','#5d6468']]){const q=p.map(v=>conv(...v)),w=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),d=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),x=(q[0][0]+q[2][0])/2,z=(q[0][1]+q[2][1])/2,a=Math.atan2(-(q[1][1]-q[0][1]),q[1][0]-q[0][0]),h=2.9,k=frame(x,z,a),hi=Math.min(3,d*.3),t=Math.atan2(hi,d/2),l=Math.hypot(hi,d/2)+.5;k(unit,mats.boards(c),0,h/2,0,w,h,d);k(prism,plain,0,h,0,w,hi,d,C(c));for(const s of[-1,1]){k(unit,plain,0,h+hi/2,s*(d/4+.08),w+.7,.1,l,C(r),0,s*t);for(const u of[-w*.25,w*.25])k(unit,plain,u,1.6,s*(d/2+.03),1.1,1.2,.08,C(white)),k(unit,glass,u,1.6,s*(d/2+.06),.86,.98,.06)}solid(x,z,w,d,a,h+hi)}
};
