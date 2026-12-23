// Serpukhov: Bath No. 1 beside the ice arena, a place of its own, far from the settlement, reached by road. After photographs and the map.
// u goes east, v goes south, in metres from the door of the bath; the floor inside is .9 m above the street.
const BATH={X:1700,Z:1850,FLOOR:.9,TOP:4.1};
BATH.at=(u,v)=>[BATH.X+u,BATH.Z+v];BATH.to=(x,z)=>[x-BATH.X,z-BATH.Z];
BATH.rect=[-74,74,-78,104];
BATH.has=(x,z,m=0)=>{const [u,v]=BATH.to(x,z),r=BATH.rect;return u>r[0]-m&&u<r[1]+m&&v>r[2]-m&&v<r[3]+m};
BATH.rooms={ent:[-2.4,2.4,-20,-15.2],hall:[-8,12,-33,-20],lock:[-20,-8,-33,-20],wash:[-20,-8,-45,-33],steam:[-8,0,-45,-35]};BATH.pool=[-19.4,-14.4,-44.4,-39.6];
BATH.room=(u,v)=>{for(const k in BATH.rooms){const r=BATH.rooms[k];if(u>=r[0]&&u<=r[1]&&v>=r[2]&&v<=r[3])return k}return ''};
BATH.ground=(x,z)=>{const [u,v]=BATH.to(x,z),F=BATH.FLOOR;if(Math.abs(u)<1.75&&v>-13.6&&v<-11.6)return F*(v+11.6)/-2;if(Math.abs(u)<1.75&&v<=-13.6&&v>-15.3)return F;
 const k=BATH.room(u,v);if(!k)return 0;const p=BATH.pool;if(k==='wash'&&u>p[0]&&u<p[1]&&v>p[2]&&v<p[3])return u>p[1]-1.2?F-.3*Math.ceil((p[1]-u)/.4):0;
 if(k==='steam'&&u>-2.9&&v>-42.5)return F+.42*Math.min(3,Math.floor((u+2.9)/.94)+1);return F};
BATH.build=e=>{
const {T,put,solid,board,own,frame,plain,asphalt,mats,geo,tex,rand,colored}=e,{unit,plane,cyl,cone4,prism,barrel,blob}=geo,{masonry,boards,surfaced,concrete,curb,glass,vegetation,trunk,sheet,gritty}=mats,C=s=>new T.Color(s),X=BATH.X,Z=BATH.Z,F=BATH.FLOOR,H=BATH.TOP;
const B=(m,u,y,v,w,h,d,c=null,ry=0,rx=0,rz=0)=>put(unit,m,X+u,y,Z+v,w,h,d,ry,rx,rz,c),P=(u,y,v,w,h,d,c,ry=0,rx=0,rz=0)=>B(plain,u,y,v,w,h,d,C(c),ry,rx,rz),S=(u,v,w,d,h=3)=>solid(X+u,Z+v,w,d,0,h);
const flat=(m,u0,v0,u1,v1,y,c=null)=>{const n=Math.ceil((u1-u0)/36),k=Math.ceil((v1-v0)/36);for(let i=0;i<n;i++)for(let j=0;j<k;j++){const w=(u1-u0)/n,d=(v1-v0)/k;put(plane,m,X+u0+w*(i+.5),y,Z+v0+d*(j+.5),w,d,1,0,-Math.PI/2,0,c)}};
// rooms have their own light: a part of the colour glows
const lit=(m,k)=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f?.(s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*'+k.toFixed(2)+';')};const o=m.customProgramCacheKey;m.customProgramCacheKey=()=>(o?.call(m)||'')+'lit'+k;m.userData.dry=true;return m};
const fire=new T.MeshBasicMaterial({color:'#ff8a3a',toneMapped:false}),lampM=mats.mat('#fff0cf',{emissive:'#ffd99a',emissiveIntensity:.6});
/* ---- streets ---- */
flat(asphalt,-74,85.5,74,94.5,.05);flat(asphalt,-37,-11.6,-29,86,.048);flat(asphalt,-29,-11.6,46,-3,.047);flat(asphalt,39,-3,46,86,.048);flat(asphalt,-29,18,-20.5,52,.046);
{const w=mats.dash||plain,W=C('#dcdad2');for(let u=-70;u<74;u+=9)P(u,.06,90,3,.012,.14,'#dcdad2');for(const v of [86,94])for(let u=-72;u<74;u+=6)if(!(v===86&&(u>-39&&u<-27||u>37&&u<48)))P(u,.06,v,6,.012,.12,'#dcdad2');for(let v=20;v<52;v+=2.9)P(-24.7,.056,v,8,.012,.1,'#dcdad2')}
/* ---- the bath: yellow and brown brick, dark frames, two floors, a low wing ---- */
const brick=surfaced(512,(g,w)=>{g.fillStyle='#b5763a';g.fillRect(0,0,w,w);for(let j=0;j<51;j++)for(let i=-1;i<16;i++){const x=i*34+(j%2)*17,y=j*(w/51),q=rand();g.fillStyle=q<.17?'#5d3c2a':q<.26?'#d9b98a':q<.6?'#c27c3a':'#b36f33';g.fillRect(x,y,32,w/51-1.6);g.fillStyle='#9a7a5890';g.fillRect(x+32,y,2,w/51);g.fillRect(x,y+w/51-1.6,34,1.6)}},4),
 brown=masonry('#4a3329','#241811',.4),roof='#8f9396';
const U0=-26.5,U1=17.7,V0=-47.6,V1=-15.2,TH=.5,HT=8.3;
const shell=(m,y0,y1,t=0)=>{const h=y1-y0,y=(y0+y1)/2;for(const [u,v,w,d] of [[(U0-1)/2,V1-TH/2,-1-U0,TH],[(U1+1)/2,V1-TH/2,U1-1,TH],[(U0+U1)/2,V0+TH/2,U1-U0,TH],[U0+TH/2,(V0+V1)/2,TH,V1-V0],[U1-TH/2,(V0+V1)/2,TH,V1-V0]])B(m,u,y,v,w+t,h,d+t)};
shell(brick,1.1,HT);shell(brown,0,1.1,.08);B(brick,0,(3.25+HT)/2,V1-TH/2,2,HT-3.25,TH);B(brown,0,F/2,V1-TH/2,2,F,TH);
for(const [u,v,w,d] of [[(U0-1)/2,V1-TH/2,-1-U0,TH],[(U1+1)/2,V1-TH/2,U1-1,TH],[(U0+U1)/2,V0+TH/2,U1-U0,TH],[U0+TH/2,(V0+V1)/2,TH,V1-V0],[U1-TH/2,(V0+V1)/2,TH,V1-V0]])S(u,v,w,d,HT);
P((U0+U1)/2,HT-.06,(V0+V1)/2,U1-U0-.8,.12,V1-V0-.8,roof);for(const [u,v,w,d] of [[(U0+U1)/2,V1-.2,U1-U0+.3,.7],[(U0+U1)/2,V0+.2,U1-U0+.3,.7],[U0+.2,(V0+V1)/2,.7,V1-V0+.3],[U1-.2,(V0+V1)/2,.7,V1-V0+.3]])P(u,HT+.05,v,w,.1,d,'#6f7478');
B(brick,8.5,2.5,-53.3,18.4,5,11.4);P(8.5,5.05,-53.3,18.7,.12,11.7,roof);S(8.5,-53.3,18.4,11.4,5);
for(const [u,v] of [[U0,V1],[U1,V1],[U0,V0],[U1,V0]])for(let y=1.4,i=0;y<HT-.2;y+=.52,i++)B(brown,u,y,v,i%2?.62:.42,.3,i%2?.62:.42);
const win=(u,y,v,ry,w=2.2,h=1.5)=>{const f=frame(X+u,Z+v,ry);f(unit,brown,0,y,.03,w+.56,h+.56,.12);f(unit,glass,0,y,.08,w,h,.08);for(const x of [-w/2,-w/6,w/2])f(unit,plain,x,y,.13,.08,h+.08,.06,C('#f1f0ec'));for(const q of [-h/2,h/2])f(unit,plain,0,y+q,.13,w+.08,.08,.06,C('#f1f0ec'))};
for(let i=0;i<8;i++){const u=U0+3.4+i*5.35;win(u,6.35,V1,0);if(Math.abs(u)>2.6)win(u,2.85,V1,0)}win(0,6.35,V1,0);
for(let i=0;i<5;i++)for(const y of [2.85,6.35]){const v=V1-3.6-i*6.1;win(U1,y,v,Math.PI/2);win(U0,y,v,-Math.PI/2)}for(const v of [-50.6,-56])win(17.7,2.7,v,Math.PI/2);for(let i=0;i<7;i++)win(U0+3.4+i*3.4,6.35,V0,Math.PI);
P(U1+.35,6.1,V1-7,.6,.7,1.1,'#e4e4e0');P(U1+.66,6.1,V1-7,.02,.55,.6,'#5b6064');
// lawn on a concrete step in front of the wall
for(const [a,b] of [[U0-.6,-1.9],[1.9,U1+2.6]]){B(concrete,(a+b)/2,.42,-12.5,b-a,.84,.3);S((a+b)/2,-12.5,b-a,.3,.9);P((a+b)/2,.36,-13.85,b-a,.72,2.4,'#6f8d45')}
B(concrete,U1+2.5,.42,-32,.3,.84,39);S(U1+2.5,-32,.3,39,.9);P(U1+1.25,.36,-31.5,2.3,.72,38,'#6f8d45');
// the porch: steps, wrought iron, a rounded canopy with the name
for(let i=0;i<6;i++)P(0,.075+i*.15,-11.77-i*.333,3.5,.15+i*0,.36,'#5a5c60'),P(0,(i+1)*.075-.001,-11.95-i*.333,3.44,(i+1)*.15-.004,.33,'#777a7e');P(0,F/2,-14.4,3.5,F-.02,1.62,'#777a7e');P(0,F-.012,-14.4,3.5,.03,1.62,'#5a5c60');
const iron='#1d1d20';for(const s of [-1,1]){for(const [v,y0] of [[-15,F],[-13.65,F],[-11.7,.05]])put(cyl,plain,X+s*1.68,y0+(v<-13?1.35:.5),Z+v,.07,v<-13?2.7:1,.07,0,0,0,C(iron));
 for(let k=0;k<9;k++){const v=-11.8-k*.225,y=Math.min(F,F*(-11.6-v)/2);P(s*1.68,y+.48,v,.022,.9,.022,iron);if(k%2)put(geo.octa,plain,X+s*1.68,y+.5,Z+v,.17,.03,.17,0,0,Math.PI/2,C(iron))}P(s*1.68,F/2+.95,-12.6,.05,.05,2.2,iron,0,-Math.atan2(F,2));
 for(let k=0;k<5;k++)P(s*1.68,F+.48,-13.8-k*.28,.022,.9,.022,iron);P(s*1.68,F+.95,-14.35,.05,.05,1.35,iron);S(s*1.78,-13.4,.16,3.7,2)}
for(let i=0;i<9;i++){const a=Math.PI*(.12+.76*(i+.5)/9),r=2.16;P(Math.cos(a)*r,2.42+Math.sin(a)*r*.62+.52,-13.95,.68,.05,3.1,'#26262a',0,0,a-Math.PI/2)}
for(const v of [-12.42,-15.1])for(let i=0;i<12;i++){const a=Math.PI*(.1+.8*(i+.5)/12),r=2.12;P(Math.cos(a)*r,2.4+Math.sin(a)*r*.62+.5,v,.5,.09,.07,'#141417',0,0,a-Math.PI/2)}P(0,3.34,-12.42,3.7,.06,.06,iron);
board('БАНЯ №1',X,3.72,Z-12.36,0,2.3,.5,null,'#e9c987');
for(const s of [-1,1]){P(s*1.35,2.95,-15.02,.2,.34,.2,'#201d1a');B(lampM,s*1.35,2.95,-14.9,.14,.24,.2)}
// the open door of dark iron
for(const s of [-1,1])P(s*1.36,F+1.12,-14.86,.08,2.2,.86,'#4b4a4d',s*.42);
/* ---- rooms ---- */
const tile=(a,j,n,size)=>lit(surfaced(256,(g,w)=>{g.fillStyle=j;g.fillRect(0,0,w,w);const q=w/n;for(let i=0;i<n;i++)for(let k=0;k<n;k++){g.fillStyle=a[(rand()*a.length)|0];g.fillRect(i*q+1.5,k*q+1.5,q-3,q-3)}},size),.42);
const inBrick=lit(surfaced(512,(g,w)=>{g.fillStyle='#b99b6c';g.fillRect(0,0,w,w);for(let j=0;j<51;j++)for(let i=-1;i<16;i++){const x=i*34+(j%2)*17,y=j*(w/51),q=rand();g.fillStyle=q<.3?'#ddb979':q<.65?'#e3c48a':'#d6ae6b';g.fillRect(x,y,32,w/51-1.8)}},4),.38),
 beige=tile(['#d8cbb4','#d2c3a8','#dccfb9'],'#a99a80',4,2.4),blue=tile(['#8fb9cf','#9cc4d8','#86b0c8','#a9cfe0'],'#e8eef0',8,1.6),white=tile(['#e9edee','#e2e8ea','#eef1f1'],'#b9c2c5',6,1.8),wood=lit(boards('#b98553'),.32),ceil=lit(mats.mat('#ece8df'),.55),glowy=lit(mats.mat('white'),.4),bright=new T.MeshBasicMaterial({color:'#fff8e8',toneMapped:false}),dark=lit(boards('#6e4526'),.3);
colored.add(glowy);const I=(u,y,v,w,h,d,c,ry=0,rx=0,rz=0)=>B(glowy,u,F+y,v,w,h,d,C(c),ry,rx,rz),W=(m,u,y,v,w,h,d,ry=0,rx=0,rz=0)=>B(m,u,F+y,v,w,h,d,null,ry,rx,rz);
const R=BATH.rooms,floor=(k,m,c)=>{const [a,b,q,d]=R[k];put(plane,m,X+(a+b)/2,F+.006,Z+(q+d)/2,b-a,d-q,1,0,-Math.PI/2);put(plane,c,X+(a+b)/2,H,Z+(q+d)/2,b-a,d-q,1,0,Math.PI/2)};
floor('ent',beige,ceil);floor('hall',beige,ceil);floor('lock',beige,ceil);floor('steam',wood,wood);
{const [a,b,q,d]=BATH.pool,r=R.wash;for(const [u0,u1,v0,v1] of [[r[0],r[1],d,r[3]],[b,r[1],r[2],d],[r[0],a,r[2],d],[a,b,r[2],q]])if(u1-u0>.01&&v1-v0>.01)put(plane,white,X+(u0+u1)/2,F+.006,Z+(v0+v1)/2,u1-u0,v1-v0,1,0,-Math.PI/2);put(plane,ceil,X+(r[0]+r[1])/2,H,Z+(r[2]+r[3])/2,r[1]-r[0],r[3]-r[2],1,0,Math.PI/2);
 put(plane,blue,X+(a+b)/2,.02,Z+(q+d)/2,b-a,d-q,1,0,-Math.PI/2);for(const [u,v,w,k] of [[(a+b)/2,q-.03,b-a,.06],[(a+b)/2,d+.03,b-a,.06],[a-.03,(q+d)/2,.06,d-q],[b+.03,(q+d)/2,.06,d-q]])B(blue,u,F/2,v,w,F,k);
 for(let i=1;i<=3;i++)B(blue,b-.4*i+.2,(F-.3*i)/2,(q+d)/2,.4,F-.3*i,d-q);for(const [u,v,w,k] of [[(a+b)/2,q-.12,b-a+.5,.24],[(a+b)/2,d+.12,b-a+.5,.24],[a-.12,(q+d)/2,.24,d-q],[b+.12,(q+d)/2,.24,d-q]])I(u,.02,v,w,.05,k,'#4f8fb0');
 const wm=new T.MeshStandardMaterial({color:'#3c9cc0',transparent:true,opacity:.62,roughness:.08,metalness:.1,emissive:'#0d4a63',emissiveIntensity:.6});wm.userData.dry=true;const g=new T.PlaneGeometry(b-a,d-q,1,1);g.rotateX(-Math.PI/2);BATH.water=own(g,wm,X+(a+b)/2,Z+(q+d)/2,0);BATH.water.position.set(X+(a+b)/2,.8,Z+(q+d)/2);
 for(const s of [-.5,.5]){I(b+.1,.45,(q+d)/2+s,.05,.9,.05,'#d5dade');I(b-.45,.62,(q+d)/2+s,1.2,.05,.05,'#d5dade',0,0,.62)}}
const wall=(u0,v0,u1,v1,mA,mB,doors=[])=>{const along=v0===v1,a=along?u0:v0,b=along?u1:v1,cuts=doors.map(([c,w])=>[c-w/2,c+w/2]).sort((p,q)=>p[0]-q[0]);let s=a;const piece=(p,q,y0,y1)=>{if(q-p<.02)return;const m=(p+q)/2,L=q-p,y=(y0+y1)/2,h=y1-y0;for(const [mm,k] of [[mA,-1],[mB,1]])if(along)B(mm,m,y,v0+k*.05,L,h,.1);else B(mm,u0+k*.05,y,m,.1,h,L)};
 for(const [p,q] of [...cuts,[b,b]]){piece(s,p,F,H);if(p-s>.02){if(along)S((s+p)/2,v0,p-s,.2,H);else S(u0,(s+p)/2,.2,p-s,H)}if(q>p){piece(p,q,F+2.15,H);const m=(p+q)/2;for(const k of [p,q])along?W(dark,k,1.08,v0,.14,2.16,.3):W(dark,u0,1.08,k,.3,2.16,.14);along?W(dark,m,2.2,v0,q-p+.28,.16,.3):W(dark,u0,2.2,m,.3,.16,q-p+.28)}s=q}};
wall(-2.4,-20,-2.4,-15.7,inBrick,inBrick);wall(2.4,-20,2.4,-15.7,inBrick,inBrick);wall(-20,-20,12,-20,inBrick,inBrick,[[0,1.7]]);wall(12,-33,12,-20,inBrick,inBrick);wall(-20,-33,12,-33,white,inBrick,[[-14,1.4]]);wall(-8,-33,-8,-20,inBrick,inBrick,[[-26.5,1.5]]);
wall(-20,-45,-20,-20,white,white);wall(-20,-45,-8,-45,white,white);wall(-8,-45,0,-45,white,wood);wall(-8,-45,-8,-33,white,wood,[[-40,1.1]]);wall(-8,-35,0,-35,wood,wood);wall(0,-45,0,-35,wood,wood);
for(let y=.4;y<3;y+=.5)for(const [u,v,w,d] of [[-4,-44.86,8,.03],[-4,-35.14,8,.03],[-.14,-40,.03,10]])I(u,y,v,w,.02,d,'#5f3f22');
// lamps under the ceiling, windows with curtains
for(const [u,v] of [[-5,-24],[0,-24],[5,-24],[9,-24],[-5,-29],[0,-29],[5,-29],[-14,-23.5],[-14,-29.5],[-14,-36],[-14,-42],[0,-17.6]])B(bright,u,H-.02,v,1.2,.03,.34);
for(const [u,v,ry] of [[11.86,-23,-Math.PI/2],[11.86,-29.6,-Math.PI/2],[-19.86,-24,Math.PI/2],[-19.86,-30,Math.PI/2]]){const f=frame(X+u,Z+v,ry);f(unit,glowy,0,F+1.75,0,2.1,1.35,.05,C('#cfe3ee'));for(const x of [-1.05,0,1.05])f(unit,glowy,x,F+1.75,.04,.08,1.42,.06,C('#ffffff'));for(const y of [-.7,.7])f(unit,glowy,0,F+1.75+y,.04,2.16,.08,.06,C('#ffffff'));for(const x of [-1.2,1.2])f(unit,glowy,x,F+1.7,.09,.5,1.75,.07,C('#9b3d3a'));f(unit,glowy,0,F+2.6,.09,3,.09,.09,C('#5a3a22'))}
// tables and benches of thick planks on crossed legs
const oak=['#c58a45','#b97c38','#cf9750','#b0742f'];
const table=(u,v,ry=0)=>{const f=frame(X+u,Z+v,ry);for(let i=0;i<4;i++)f(unit,glowy,0,F+.76,-.36+i*.24,2.3,.065,.23,C(oak[i]));for(const s of [-.8,.8]){for(const k of [-1,1])f(unit,glowy,s,F+.38,0,.09,.95,.11,C('#8a5526'),0,k*.72);f(unit,glowy,s,F+.7,0,.09,.09,.85,C('#8a5526'))}f(unit,glowy,0,F+.36,0,1.6,.08,.09,C('#8a5526'));
 for(const k of [-1,1]){for(let i=0;i<2;i++)f(unit,glowy,0,F+.45,k*(.86+i*.17),2.2,.055,.16,C(oak[i+1]));for(const s of [-.8,.8])f(unit,glowy,s,F+.22,k*.94,.09,.44,.3,C('#8a5526'))}
 for(const [a,b,c] of [[-.6,.1,'#e8e2d6'],[.5,-.15,'#e8e2d6'],[0,.05,'#9b2f28']]){f(cyl,glowy,a,F+.85,b,.1,.13,.1,C(c))}solid(X+u,Z+v,ry?2.3:2.3,2.2,ry,F+.9)};
table(-5,-23.4);table(5,-23.4);table(-5,-28.6);table(.4,-29.6);table(9,-23.6);table(5,-27.8);
// a pillar in wood with a lantern
W(inBrick,.9,1.6,-25.6,.7,3.2,.7);W(dark,.9,.8,-25.6,.84,1.6,.84);W(dark,.9,3.05,-25.6,.86,.2,.86);S(.9,-25.6,.84,.84,H);for(const s of [-1,1]){I(.9,2.05,-25.6+s*.44,.16,.3,.14,'#2a211b');B(bright,.9,F+2.05,-25.6+s*.5,.1,.2,.06)}
// the counter, shelves, a samovar, the board with prices
for(let i=0;i<7;i++)W(inBrick,5.2+i*.95,.5,-31,.95,1,.6);for(let i=0;i<4;i++)I(8.05,1.05,-31.27+i*.18,6.8,.07,.17,oak[i%4]);S(8.05,-31,6.8,.7,F+1.1);for(const y of [1.35,1.85,2.35]){I(8,y,-32.72,5.6,.05,.34,'#8a5526');for(let i=0;i<15;i++){const c=['#a13d2c','#d6a23a','#3f6d49','#e6dfcf','#7c4a2a','#c9d3d8'][(rand()*6)|0],h=.16+rand()*.14;put(cyl,glowy,X+5.5+i*.36,F+y+.03+h/2,Z-32.7,.13,h,.13,0,0,0,C(c))}}
put(cyl,glowy,X+6.1,F+1.32,Z-30.95,.34,.42,.34,0,0,0,C('#d8a838'));put(blob,glowy,X+6.1,F+1.55,Z-30.95,.38,.2,.38,0,0,0,C('#e3b84a'));put(cyl,glowy,X+6.1,F+1.7,Z-30.95,.14,.2,.14,0,0,0,C('#b98a28'));I(6.1,1.25,-30.72,.05,.05,.2,'#b98a28');for(let i=0;i<4;i++)put(cyl,glowy,X+7+i*.3,F+1.14,Z-30.9,.1,.1,.1,0,0,0,C('#f0ece2'));
board('БУФЕТ',X+8,F+2.85,Z-32.85,0,2.4,.42,'#3b2616','#f1d9a6');I(11.84,2.3,-26.3,.06,.78,1.35,'#15171a');I(11.8,2.3,-26.3,.03,.68,1.25,'#5e8fb5');
board('КАССА',X-1.9,F+2.5,Z-19.86,0,1,.26,'#3b2616','#f1d9a6');I(-1.75,.55,-18.8,1.1,1.1,.6,'#8a5526');I(-1.75,1.13,-18.8,1.25,.07,.75,'#c58a45');S(-1.75,-18.8,1.2,.7,F+1.1);
// the changing room: high wooden backs, dark leather, hooks
const row=(u,v0,v1,both=true)=>{const L=v1-v0,v=(v0+v1)/2;for(let i=0;i<Math.round(L/.22);i++)I(u,.98,v0+.11+i*.22,.07,1.9,.21,oak[(i*7)%4]);for(const y of [.12,1.95])I(u,y,v,.13,.1,L,'#7a4a20');for(const k of [v0,v1])I(u,1,k,.15,2.05,.12,'#7a4a20');for(const s of both?[-1,1]:[1]){I(u+s*.33,.46,v,.52,.1,L-.1,'#2b2523');I(u+s*.09,.85,v,.07,.6,L-.2,'#332b28');for(const k of [v0+.3,v,v1-.3])I(u+s*.33,.21,k,.44,.42,.08,'#7a4a20');for(let i=0;i<Math.round(L/.45);i++){I(u+s*.08,1.62,v0+.3+i*.45,.1,.03,.03,'#1c1c1e');I(u+s*.13,1.66,v0+.3+i*.45,.02,.09,.03,'#1c1c1e')}}S(u+(both?0:.25),v,both?1.2:.7,L,F+2)};
row(-19.6,-31.8,-21.2,false);row(-15.6,-28.6,-21.6);row(-11.6,-25.2,-21.2);row(-11.6,-32,-28.4);I(-12.6,1.4,-29.6,.04,.7,.35,'#f0eee8');I(-13.6,.46,-21,2,.08,.45,oak[0]);
board('МЫЛЬНАЯ',X-14,F+2.52,Z-32.86,0,1.5,.3,'#3b2616','#f1d9a6');
// the washing room: showers, stone benches with tubs, a wooden tub of cold water
for(let i=0;i<4;i++){const v=-34.3-i*1.25;I(-19.82,2.1,v,.05,.05,.05,'#c9d0d4');I(-19.62,2.25,v,.42,.04,.04,'#dfe5e8');put(cyl,glowy,X-19.42,F+2.2,Z+v,.24,.05,.24,0,0,0,C('#dfe5e8'));I(-19.8,1.3,v,.05,1.9,.04,'#dfe5e8');I(-19.8,1.05,v,.1,.07,.24,'#b34034');I(-19.3,1,v-.62,1.1,2,.05,'#cfe0e6');}
for(const v of [-34.6,-37]){B(blue,-10.6,F+.27,v,3.2,.54,.75);S(-10.6,v,3.2,.75,F+.6);for(let i=0;i<4;i++){put(cyl,glowy,X-11.7+i*.75,F+.64,Z+v,.4,.17,.4,0,0,0,C(['#b9c3c8','#c98f4c','#b9c3c8','#4b8fb5'][i]))}}
for(let i=0;i<14;i++){const a=i/14*6.283;put(unit,glowy,X-10.1+Math.sin(a)*.72,F+.55,Z-43.2+Math.cos(a)*.72,.34,1.1,.07,a,0,0,C(oak[i%4]))}for(const y of [.2,.9])put(geo.hoop||cyl,glowy,X-10.1,F+y,Z-43.2,1.56,.06,1.56,0,0,0,C('#3b3d40'));put(cyl,glowy,X-10.1,F+.99,Z-43.2,1.36,.03,1.36,0,0,0,C('#2f8fb4'));S(-10.1,-43.2,1.5,1.5,F+1.1);board('КУПЕЛЬ',X-10.1,F+2.4,Z-44.86,0,1.2,.28,'#1f5d78','#ffffff');
board('ПАРНАЯ',X-8.14,F+2.55,Z-40,-Math.PI/2,1.2,.3,'#3b2616','#f1d9a6');
// the steam room: three tiers with rails, a big stove with stones, brooms
for(let k=0;k<3;k++){const u=-2.9+k*.94,h=.42*(k+1);for(let i=0;i<4;i++)I(u+.12+i*.235,h-.025,-38.85,.225,.05,7.3,oak[(i+k)%4]);for(let i=0;i<30;i++)I(u+.02,h-.21-(k?0:0),-42.4+i*.245,.03,.42,.225,oak[(i*3+k)%4])}
for(const y of [1.5,1.95])I(-1.5,y+.2,-42.52,2.7,.09,.06,'#c99a5e');for(const u of [-2.8,-1.4,-.2])I(u,1.05,-42.52,.09,2.1,.09,'#c99a5e');S(-1.45,-42.55,2.8,.12,F+2.2);
B(brick,-6.6,F+.95,-43.8,2.2,1.9,2.1);S(-6.6,-43.8,2.2,2.1,H);B(brick,-6.6,(F+1.9+H)/2,-44.3,1,H-F-1.9,.9);I(-6.6,.6,-42.72,.75,.6,.06,'#1d1d20');B(fire,-6.6,F+.6,-42.68,.45,.26,.04);I(-6.6,1.35,-42.72,.95,.5,.06,'#2a2a2d');for(let i=0;i<16;i++)put(blob,glowy,X-7.3+(i%6)*.28+rand()*.08,F+1.98+rand()*.08,Z-43.1-((i/6)|0)*.3,.3,.24,.28,rand()*3,0,0,C(['#6d6a66','#837e78','#575551'][i%3]));
for(let i=0;i<5;i++){const v=-36.2-i*.55;I(-7.8,1.75,v,.07,.36,.07,'#8a6a3c');put(blob,glowy,X-7.72,F+1.36,Z+v,.34,.56,.42,0,0,0,C(i%2?'#4f6b2c':'#5d7a35'))}
for(const [u,v,c] of [[-4.4,-43.6,'#a8682f'],[-3.9,-36,'#a8682f']]){put(cyl,glowy,X+u,F+.17,Z+v,.38,.34,.38,0,0,0,C(c));put(cyl,glowy,X+u,F+.335,Z+v,.32,.02,.32,0,0,0,C('#4a9ab8'))}
/* ---- the ice arena: white, blue and sea-green panels ---- */
const pal=['#e9edef','#e9edef','#3f86cf','#e9edef','#1f8ea6','#5aa2e0'],panel=(m,u,v,w,h,ry,y0,seed)=>{const f=frame(X+u,Z+v,ry),n=Math.round(w/6),k=Math.round(h/1.15);for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=noise(i,j,seed);f(unit,plain,-w/2+(i+.5)*w/n,y0+(j+.5)*h/k,.04,w/n-.03,h/k-.02,.08,C(q<.5?'#e9edef':q<.68?'#3f86cf':q<.84?'#1f8ea6':'#6fb0e6'))}};
const noise=(a,b,c)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.7)*43758.5453;return s-Math.floor(s)};
const A0=-9.5,A1=35,AV0=2,AV1=65;P((A0+A1)/2,4.3,(AV0+AV1)/2,A1-A0-.1,8.6,AV1-AV0-.1,'#dfe4e6');S((A0+A1)/2,(AV0+AV1)/2,A1-A0,AV1-AV0,9);
panel(0,(A0+A1)/2,AV0,A1-A0,8.6,Math.PI,0,1);panel(0,(A0+A1)/2,AV1,A1-A0,8.6,0,0,2);panel(0,A1,(AV0+AV1)/2,AV1-AV0,8.6,Math.PI/2,0,3);panel(0,A0,(AV0+AV1)/2,AV1-AV0,4,-Math.PI/2,4.6,4);
for(const s of [-1,1])P((A0+A1)/2+s*11.2,9.75,(AV0+AV1)/2,22.9,.16,AV1-AV0+1,'#8b9aa5',0,0,-s*.1);put(prism,plain,X+(A0+A1)/2,8.6,Z+(AV0+AV1)/2,AV1-AV0-.2,2.15,A1-A0,Math.PI/2,0,0,C('#d6dcdf'));
P(-13.5,2.15,33.5,8,4.3,61,'#e9edef');S(-13.5,33.5,8,61,4.4);panel(0,-17.5,33.5,61,4.3,-Math.PI/2,0,5);panel(0,-13.5,3,8,4.3,Math.PI,0,6);P(-13.7,4.42,33.5,8.6,.14,61.6,'#7d8b95',0,0,.03);
for(let i=0;i<9;i++){const v=7+i*6.6;if(Math.abs(v-33.5)<5)continue;const f=frame(X-17.5,Z+v,-Math.PI/2);f(unit,glass,0,2.2,.1,3.4,1.3,.08);for(const x of [-1.7,-.57,.57,1.7])f(unit,plain,x,2.2,.15,.08,1.38,.06,C('#f6f7f7'))}
{const f=frame(X-17.5,Z+33.5,-Math.PI/2);f(unit,glass,0,2,.1,3.6,2.5,.1);for(const x of [-1.8,-.9,0,.9,1.8])f(unit,plain,x,2,.16,.09,2.6,.08,C('#f6f7f7'));f(unit,plain,0,.4,1.3,6,.8,2.6,C('#8d9296'));for(let i=0;i<5;i++)f(unit,plain,0,.72-i*.16,2.75+i*.32,5,.16,.34,C('#a3a8ab'));for(const x of [-3.4,-1.1,1.1,3.4])f(cyl,plain,x,1.95,4.1,.13,3.9,.13,C('#e4e7e8'));f(unit,plain,0,3.95,2.2,8.2,.1,5,C('#aab6bd'),0,.07);board('ЛЕДОВАЯ АРЕНА',X-17.5-4.8,4.6,Z+33.5,-Math.PI/2,7.6,1,'#eef2f4','#2a5fa8');solid(X-19.6,Z+33.5,6,4.2,-Math.PI/2,1);}
for(let i=0;i<11;i++)put(blob,plain,X-20.6,.1,Z+16+i*3.5,.62,.5,.62,0,0,0,C('#e3bf2f')),i===4||i===5||0;
/* ---- neighbours: the five-storey house, workshops, arbours in the yard ---- */
{const w='#b9ac93';P(-57,7.6,-6,12,15.2,98,w);S(-57,-6,12,98,15);P(-57,15.3,-6,12.6,.4,98.6,'#6d6f70');for(let i=0;i<30;i++)for(let j=0;j<5;j++){const v=-52.6+i*3.2,y=2+j*2.85,bal=i%4===1;B(glass,-50.95,y,v,.08,1.35,1.5);P(-50.93,y-.74,v,.14,.09,1.7,'#e9e7e0');if(bal){P(-50.5,y-.55,v,1,1,2.6,['#7fa3b8','#b8b1a2','#c4bfae'][(i*3+j)%3]);P(-50.5,y-1.08,v,1.05,.1,2.7,'#9b968a')}}for(let i=0;i<6;i++){P(-50.6,1.15,-46+i*16,.5,2.2,1.6,'#5b4636');P(-50.1,2.4,-46+i*16,1.8,.12,2.6,'#8b8d8e')}}
for(const [u,v,w,d,c] of [[34,-52,30,17,'#3f7a55'],[-10,-68,20,12,'#4c6b66']]){P(u,2.6,v,w,5.2,d,'#c9c6bb');S(u,v,w,d,5);put(prism,plain,X+u,5.2,Z+v,w+.8,2.2,d+.8,0,0,0,C(c));for(let i=0;i<4;i++)P(u-w/2+4+i*(w-8)/3,1.6,v+d/2+.03,2.6,3.2,.08,'#6b7478')}
for(const [u,v] of [[-18,-55],[-8,-54]]){for(const a of [-1,1])for(const b of [-1,1])P(u+a*1.7,1.1,v+b*1.7,.14,2.2,.14,'#7a4a2a');put(cone4,plain,X+u,2.85,Z+v,6,1.3,6,Math.PI/4,0,0,C('#8f3a2c'));P(u,.5,v,2,.08,.8,'#a8743a');S(u,v,3.6,3.6,2.2)}
/* ---- lamps, trees, signs of the road ---- */
const lampAt=(u,v)=>{put(cyl,plain,X+u,2.6,Z+v,.12,5.2,.12,0,0,0,C('#5c6266'));P(u,5.2,v,.9,.08,.2,'#5c6266');B(lampM,u,5.12,v,.7,.07,.18);S(u,v,.2,.2,5)};
for(const [u,v] of [[-27.8,-2],[-38,24],[-38,50],[-27.8,76],[3.6,-3.4],[20,-3.2],[37.5,20],[37.5,50],[-50,84],[0,84],[50,84]])lampAt(u,v);
const treeAt=(u,v,h,i)=>{const w=h*[.32,.6,.83][i];for(let j=0;j<3;j++)put(plane,vegetation[i],X+u,h*.489,Z+v,w,h,1,j*Math.PI/3+rand());S(u,v,.6,.6,3)};BATH.lamps=[];
for(let u=-72;u<=72;u+=7.5){treeAt(u+rand()*3,101+rand()*2,9+rand()*4,1+(rand()*2|0));if(u<-40||u>50)treeAt(u,-74+rand()*3,9+rand()*4,1+(rand()*2|0))}for(let v=-70;v<82;v+=8){treeAt(71+rand()*2,v+rand()*3,9+rand()*4,1+(rand()*2|0));treeAt(-71-rand()*2,v+rand()*3,9+rand()*4,1+(rand()*2|0));if(v>0&&v<76)treeAt(54+rand()*3,v,7+rand()*3,1)}for(const v of [-50,-30,-8,14,36])treeAt(-43,v+rand()*3,8+rand()*3,1);for(let i=0;i<6;i++)treeAt(-24+i*9,76+rand()*3,7+rand()*3,1);
const sign=(u,v,ry,txt,bg)=>{for(const s of [-1,1])put(cyl,plain,X+u+Math.cos(ry)*s*1.4,1.3,Z+v-Math.sin(ry)*s*1.4,.08,2.6,.08,0,0,0,C('#8b8f92'));board(txt,X+u,2.5,Z+v,ry,3.4,.8,bg)};
sign(-66,83.6,Math.PI/2,'СЕРПУХОВ','#2a5fa8');sign(58,96.6,-Math.PI/2,'ЗАОКСКИЙ  27','#2a6b45');sign(-58,83.6,-Math.PI/2+Math.PI,'БАНЯ №1  →','#5b3a1f');
return {water:BATH.water}};
