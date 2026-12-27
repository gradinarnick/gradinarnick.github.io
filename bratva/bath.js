// Serpukhov: Bath No. 1 beside the ice arena, a place of its own, far from the settlement, reached by road. After photographs and the map.
// u goes east, v goes south, in metres from the door of the bath; the floor inside is .9 m above the street.
const BATH={X:1700,Z:1850,FLOOR:.9,TOP:6.3};
BATH.at=(u,v)=>[BATH.X+u,BATH.Z+v];BATH.to=(x,z)=>[x-BATH.X,z-BATH.Z];
BATH.rect=[-74,74,-78,104];
BATH.has=(x,z,m=0)=>{const [u,v]=BATH.to(x,z),r=BATH.rect;return u>r[0]-m&&u<r[1]+m&&v>r[2]-m&&v<r[3]+m};
// [west, east, north, south] of every room; a digit at the end marks another part of the same room.
// After Kolya's own drawing: the door in the middle; on the left the cafe with two entrances, six tables, a display at the far wall and a way to the yard;
// the desk with a round corner; behind it the toilets, behind them the steam room; on the right the changing room with three columns of sofas, over it the washing room.
BATH.rooms={ent:[-5.4,6.1,-32.1,-15.2],cafe:[-26,-5.4,-47.1,-15.7],cafe2:[-5.4,.2,-37.1,-32.1],cafe3:[-5.4,-1.7,-47.1,-37.1],wc:[.2,6.1,-37.1,-32.1],steam:[-1.7,6.1,-47.1,-37.1],wash:[6.1,32.5,-47.1,-36],dress:[6.1,32.5,-36,-15.7]};
BATH.pool=[9.7,13.7,-46.6,-42.6];BATH.ladder=12.9;BATH.WATER=1.47;BATH.YARD=-21.5;
BATH.showers=[[6.55,-40.35,1],[6.55,-38.0,1],[11.3,-36.45,0],[14.45,-36.45,0],[17.45,-36.45,0]];   // the head: at the left wall looking east (1), at the south wall looking north (0)
BATH.rows=[[8.35,-29.2,3.4,0,[1]],[8.35,-25.1,3.4,0,[-1,1]],[15.4,-29.2,6.8,0,[1]],[15.4,-25.2,6.8,0,[-1]],[15.4,-21.5,6.8,0,[1]],[15.4,-16.4,6.8,0,[-1]],[27.6,-29.2,6.8,0,[1]],[27.6,-25.2,6.8,0,[-1]],[27.6,-21.5,6.8,0,[1]],[27.6,-16.4,6.8,0,[-1]],
 [12.3,-34.0,3.4,1,[1]],[15.9,-34.0,3.4,1,[-1]],[19.2,-34.0,3.4,1,[1]],[22.8,-34.0,3.4,1,[-1]]];   // sofas: middle, length, across the room, sides
BATH.tables=[[8.35,-27.2],[8.35,-22.9],[15.4,-27.2],[15.4,-19],[27.6,-27.2],[27.6,-19],[14.1,-34,1],[21,-34,1]];
BATH.shelf=[[2.2,-37.55,7.2,0,1.25],[-1.25,-39.6,3.4,1,1.25],[5.65,-39.4,2.6,3,1.25],[4.6,-46.7,2.4,2,0],[1.1,-41.1,3.7,2,1.25]];   // wooden seats of the steam room: middle, length, which way they look (0 north, 1 east, 2 south, 3 west), height of the floor
BATH.bench=[[10.8,-41.0,2.2],[10.8,-39.2,2.2],[14.0,-41.0,2.2],[14.0,-39.2,2.2],[20,-41.4,3.2],[20,-39.6,3.2]];
BATH.food=[-20.8,-15.2,-9.4].flatMap(u=>[[u,-30.2],[u,-20.4]]);
BATH.seats=(()=>{const L=[],P=Math.PI;for(const [u,v,l,x,q] of BATH.rows)for(const s of q){const n=Math.round(l/1.7);for(let i=0;i<n;i++){const t=-l/2+(i+.5)*l/n;x?L.push([u+s*.42,v+t,s*P/2]):L.push([u+t,v+s*.42,s>0?0:P])}}
 for(const [u,v,l,d] of BATH.shelf){const n=Math.floor(l/1.05);for(let i=0;i<n;i++){const t=(i-(n-1)/2)*1.05;L.push(d===0?[u+t,v,P]:d===2?[u+t,v,0]:[u,v+t,d===1?P/2:-P/2])}}
 for(const [u,v,l] of BATH.bench)for(const k of [-.55,.55])L.push([u+k*l/2.2,v,v<-40.5?Math.PI:0]);
 for(const [u,v] of BATH.food)for(const k of [-1,1])for(const a of [-.6,.6])L.push([u+k*1.12,v+a,-k*Math.PI/2]);return L})();
BATH.room=(u,v)=>{for(const k in BATH.rooms){const r=BATH.rooms[k];if(u>=r[0]&&u<=r[1]&&v>=r[2]&&v<=r[3])return k.replace(/\d$/,'')}return ''};
BATH.ground=(x,z)=>{const [u,v]=BATH.to(x,z),F=BATH.FLOOR;if(Math.abs(u)<1.75&&v>-13.6&&v<-11.6)return F*(v+11.6)/-2;if(Math.abs(u)<1.75&&v<=-13.6&&v>-15.3)return F;
 if(Math.abs(u-BATH.YARD)<1.8&&v<-47){if(v>-49.6)return F;if(v>-51.6)return F*(v+51.6)/2}   // the way out to the yard
 const k=BATH.room(u,v);if(!k)return ICEHALL.ground(u,v);const p=BATH.pool;
 if(k==='wash'){const on=Math.abs(u-BATH.ladder)<.5;if(on&&v>p[3]&&v<p[3]+.75)return F+.64*(p[3]+.75-v)/.75;if(u>p[0]&&u<p[1]&&v>p[2]&&v<=p[3])return on&&v>p[3]-.25?F+.64:on&&v>p[3]-1.1?.02+(F+.62)*(v-p[3]+1.1)/.85:.02}
 if(k==='steam'){if(v>-41.5)return F+1.25;if(u>3.3&&v>-43.2)return F+1.25*(v+43.2)/1.7}return F};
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
const YD=BATH.YARD,U0=-26.5,U1=33,V0=-47.6,V1=-15.2,TH=.5,HT=8.3;
const shell=(m,y0,y1,t=0)=>{const h=y1-y0,y=(y0+y1)/2;for(const [u,v,w,d] of [[(U0-1)/2,V1-TH/2,-1-U0,TH],[(U1+1)/2,V1-TH/2,U1-1,TH],[(U0+YD-1.5)/2,V0+TH/2,YD-1.5-U0,TH],[(U1+YD+1.5)/2,V0+TH/2,U1-YD-1.5,TH],[U0+TH/2,(V0+V1)/2,TH,V1-V0],[U1-TH/2,(V0+V1)/2,TH,V1-V0]])B(m,u,y,v,w+t,h,d+t)};
shell(brick,1.1,HT);shell(brown,0,1.1,.08);B(brick,0,(3.25+HT)/2,V1-TH/2,2,HT-3.25,TH);B(brown,0,F/2,V1-TH/2,2,F,TH);B(brick,YD,(4.1+HT)/2,V0+TH/2,3,HT-4.1,TH);B(brown,YD,F/2,V0+TH/2,3,F,TH);
for(const [u,v,w,d] of [[(U0-1)/2,V1-TH/2,-1-U0,TH],[(U1+1)/2,V1-TH/2,U1-1,TH],[(U0+YD-1.5)/2,V0+TH/2,YD-1.5-U0,TH],[(U1+YD+1.5)/2,V0+TH/2,U1-YD-1.5,TH],[U0+TH/2,(V0+V1)/2,TH,V1-V0],[U1-TH/2,(V0+V1)/2,TH,V1-V0]])S(u,v,w,d,HT);
P((U0+U1)/2,HT-.06,(V0+V1)/2,U1-U0-.8,.12,V1-V0-.8,roof);for(const [u,v,w,d] of [[(U0+U1)/2,V1-.2,U1-U0+.3,.7],[(U0+U1)/2,V0+.2,U1-U0+.3,.7],[U0+.2,(V0+V1)/2,.7,V1-V0+.3],[U1-.2,(V0+V1)/2,.7,V1-V0+.3]])P(u,HT+.05,v,w,.1,d,'#6f7478');
B(brick,8.5,2.5,-53.3,18.4,5,11.4);P(8.5,5.05,-53.3,18.7,.12,11.7,roof);S(8.5,-53.3,18.4,11.4,5);
for(const [u,v] of [[U0,V1],[U1,V1],[U0,V0],[U1,V0]])for(let y=1.4,i=0;y<HT-.2;y+=.52,i++)B(brown,u,y,v,i%2?.62:.42,.3,i%2?.62:.42);
const win=(u,y,v,ry,w=2.2,h=1.5)=>{const f=frame(X+u,Z+v,ry);f(unit,brown,0,y,.03,w+.56,h+.56,.12);f(unit,glass,0,y,.08,w,h,.08);for(const x of [-w/2,-w/6,w/2])f(unit,plain,x,y,.13,.08,h+.08,.06,C('#f1f0ec'));for(const q of [-h/2,h/2])f(unit,plain,0,y+q,.13,w+.08,.08,.06,C('#f1f0ec'))};
for(let i=0;i<11;i++){const u=U0+3.4+i*5.35;win(u,6.35,V1,0);if(Math.abs(u)>2.6)win(u,2.85,V1,0)}win(0,6.35,V1,0);
for(let i=0;i<5;i++)for(const y of [2.85,6.35]){const v=V1-3.6-i*6.1;win(U1,y,v,Math.PI/2);win(U0,y,v,-Math.PI/2)}for(const v of [-50.6,-56])win(17.7,2.7,v,Math.PI/2);for(let i=0;i<7;i++)win(U0+3.4+i*3.4,6.35,V0,Math.PI);for(const u of [-15,-9.5])win(u,2.85,V0,Math.PI);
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
/* ---- rooms, after the photographs: the hall with the pay desk, the cafe on the left with a way to the yard, sofas on the right, then the washing room with the pool in the far left corner and the steam room ---- */
const tile=(a,j,n,size,k=.42)=>lit(surfaced(256,(g,w)=>{g.fillStyle=j;g.fillRect(0,0,w,w);const q=w/n;for(let i=0;i<n;i++)for(let k=0;k<n;k++){g.fillStyle=a[(rand()*a.length)|0];g.fillRect(i*q+1.5,k*q+1.5,q-3,q-3)}},size),k);
const inBrick=lit(surfaced(512,(g,w)=>{g.fillStyle='#8d6231';g.fillRect(0,0,w,w);const n=36,h=w/n;for(let j=0;j<n;j++)for(let i=-1;i<11;i++){const x=i*51.2+(j%2)*25.6,q=rand();g.fillStyle=q<.3?'#dba04f':q<.65?'#d3964a':q<.9?'#e0ab5c':'#c88a40';g.fillRect(x,j*h,48.6,h-2.2)}},4),.36),
 // floor of the hall: pale marble in a slanting lattice of brown wood
 lattice=lit(surfaced(512,(g,w)=>{g.fillStyle='#e7e0d5';g.fillRect(0,0,w,w);for(let i=0;i<60;i++){g.strokeStyle=rand()<.5?'#cfc4b588':'#f6f2ea99';g.lineWidth=1+rand()*3;g.beginPath();const x=rand()*w,y=rand()*w;g.moveTo(x,y);g.bezierCurveTo(x+40,y+20,x+60,y-30,x+130,y+30);g.stroke()}const s=w/2;for(const [c,l] of [['#5d3f29',34],['#7a5538',25]]){g.strokeStyle=c;g.lineWidth=l;for(let i=-3;i<5;i++){g.beginPath();g.moveTo(i*s-10,-10);g.lineTo(i*s+w+10,w+10);g.moveTo(i*s+w+10,-10);g.lineTo(i*s-10,w+10);g.stroke()}}g.fillStyle='#4a3020';for(let i=0;i<=2;i++)for(let k=0;k<=2;k++){for(const [a,b] of [[0,0],[s/2,s/2]]){g.save();g.translate(i*s+a,k*s+b);g.rotate(Math.PI/4);g.fillRect(-13,-13,26,26);g.restore()}}},2.6),.36),
 // pine burnt with fire and varnished
 burnt=lit(surfaced(512,(g,w)=>{g.fillStyle='#cf8f3e';g.fillRect(0,0,w,w);const q=w/4;for(let k=0;k<4;k++){g.fillStyle=['#d79a48','#c98534','#dca352','#c17c2e'][k];g.fillRect(0,k*q,w,q);for(let i=0;i<34;i++){const y=k*q+rand()*q;g.strokeStyle=rand()<.55?'#4a250c70':'#7d451870';g.lineWidth=1+rand()*4.5;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+(rand()-.5)*20,w*.6,y+(rand()-.5)*20,w,y);g.stroke()}for(let i=0;i<3;i++){const x=rand()*w,y=k*q+q*.2+rand()*q*.6;g.fillStyle='#2b1406';g.beginPath();g.ellipse(x,y,9,5,0,0,7);g.fill();g.strokeStyle='#4a250ca0';g.lineWidth=3;g.beginPath();g.ellipse(x,y,20,10,0,0,7);g.stroke()}g.fillStyle='#1d0d04b0';g.fillRect(0,k*q-2,w,4)}},1),.36),
 beige=tile(['#cbb795','#c6b18d','#d0bd9d'],'#93805f',4,2.4),grey=tile(['#c9c2b6','#c2bbae','#cfc8bd'],'#8f887c',3,1.8),blue=tile(['#5fa9cc','#6db5d6','#569fc4','#7cc0dd'],'#e4eef2',8,1.6),white=tile(['#eceeed','#e6e9e8','#f0f1f0'],'#c2c6c6',5,2),
 grid=lit(surfaced(256,(g,w)=>{g.fillStyle='#8f8a7e';g.fillRect(0,0,w,w);g.strokeStyle='#f3f0e8';g.lineWidth=5;for(let i=0;i<=16;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,w);g.moveTo(0,i*16);g.lineTo(w,i*16);g.stroke()}},2.4),.5),
 plank=lit(surfaced(512,(g,w)=>{const q=w/8;for(let k=0;k<8;k++){g.fillStyle=['#c98a58','#bd7c4b','#d19763','#b87444'][k%4];g.fillRect(k*q,0,q,w);for(let i=0;i<9;i++){g.fillStyle='#7a431f30';g.fillRect(k*q+rand()*q,0,1+rand()*3,w)}if(rand()<.8){g.fillStyle='#6b371690';g.beginPath();g.ellipse(k*q+q*.5,rand()*w,5,8,0,0,7);g.fill()}g.fillStyle='#54290f';g.fillRect(k*q,0,3,w)}},1.6),.34),
 darkp=lit(surfaced(512,(g,w)=>{const q=w/8;for(let k=0;k<8;k++){g.fillStyle=['#5b3720','#4f2e1a','#643e25','#482a18'][k%4];g.fillRect(k*q,0,q,w);for(let i=0;i<11;i++){g.fillStyle=i%2?'#2a160b40':'#8a5a3630';g.fillRect(k*q+rand()*q,0,1+rand()*3,w)}if(rand()<.6){g.fillStyle='#24120890';g.beginPath();g.ellipse(k*q+q*.5,rand()*w,5,8,0,0,7);g.fill()}g.fillStyle='#1d0f07';g.fillRect(k*q,0,3,w)}},1.6),.5),
 stone=lit(surfaced(256,(g,w)=>{g.fillStyle='#b9a27c';g.fillRect(0,0,w,w);for(let i=0;i<70;i++){g.fillStyle=['#e0cfa9','#d2bd92','#c6ad7e','#eadcbb'][i%4];g.beginPath();g.ellipse(rand()*w,rand()*w,12+rand()*18,9+rand()*12,rand()*3,0,7);g.fill();g.strokeStyle='#8d774f';g.lineWidth=2;g.stroke()}},1),.4),
 ceil=lit(mats.mat('#efebe2'),.55),glowy=lit(mats.mat('white'),.4),bright=new T.MeshBasicMaterial({color:'#fff8e8',toneMapped:false});
colored.add(glowy);const I=(u,y,v,w,h,d,c,ry=0,rx=0,rz=0)=>B(glowy,u,F+y,v,w,h,d,C(c),ry,rx,rz),W=(m,u,y,v,w,h,d,ry=0,rx=0,rz=0)=>B(m,u,F+y,v,w,h,d,null,ry,rx,rz),Y=(u,y,v,r,h,c,m=glowy)=>put(cyl,m,X+u,F+y,Z+v,r*2,h,r*2,0,0,0,m===glowy?C(c):null);
const R=BATH.rooms,HI=H-F,flr=(m,a,b,q,d,y=F+.006)=>{if(b-a>.01&&d-q>.01)put(plane,m,X+(a+b)/2,y,Z+(q+d)/2,b-a,d-q,1,0,-Math.PI/2)},top=(m,a,b,q,d,y=H)=>put(plane,m,X+(a+b)/2,y,Z+(q+d)/2,b-a,d-q,1,0,Math.PI/2);
{const Q=BATH.rooms;for(const [k,m,c] of [['ent',lattice,ceil],['cafe',beige,grid],['cafe2',beige,ceil],['cafe3',beige,ceil],['dress',grey,ceil],['wc',white,ceil],['steam',darkp,darkp]]){const r=Q[k];flr(m,...r);top(c,...r)}top(ceil,...Q.wash)}
// the plunge pool: four by four, up to the neck, its edge is higher than the floor
{const [a,b,q,d]=BATH.pool,w=BATH.rooms.wash,rim=.64,tl=F+rim,L=BATH.ladder;flr(grey,w[0],a,w[2],w[3]);flr(grey,b,w[1],w[2],w[3]);flr(grey,a,b,w[2],q);flr(grey,a,b,d,w[3]);
 flr(blue,a,b,q,d,.02);for(const [u,v,x,k] of [[(a+b)/2,q-.12,b-a+.48,.24],[(a+b)/2,d+.12,b-a+.48,.24],[a-.12,(q+d)/2,.24,d-q],[b+.12,(q+d)/2,.24,d-q]]){B(blue,u,tl/2,v,x,tl,k);I(u,rim+.025,v,x+.06,.05,k+.06,'#e6ecef')}
 S((a+b)/2,q-.12,b-a+.48,.24,tl+.2);S(a-.12,(q+d)/2,.24,d-q,tl+.2);S(b+.12,(q+d)/2,.24,d-q,tl+.2);S((a-.24+L-.5)/2,d+.12,L-.26-a,.24,tl+.2);S((L+.5+b+.24)/2,d+.12,b-L-.26,.24,tl+.2);
 const wm=new T.MeshStandardMaterial({color:'#38a0c8',transparent:true,opacity:.6,roughness:.06,metalness:.1,emissive:'#0d5270',emissiveIntensity:.7});wm.userData.dry=true;const g=new T.PlaneGeometry(b-a,d-q);g.rotateX(-Math.PI/2);BATH.water=own(g,wm,X+(a+b)/2,Z+(q+d)/2,0);BATH.water.position.set(X+(a+b)/2,BATH.WATER,Z+(q+d)/2);
 // the ladder of stainless steel, on the side of the benches
 const st='#d5dade';for(const s of [-.42,.42]){const u=L+s;Y(u,.62,d+.78,.028,1.24,st);I(u,1.24,d+.3,.055,.055,.98,st);Y(u,.45,d-.2,.028,1.6,st)}for(let i=0;i<3;i++)I(L,.16+i*.2,d+.68-i*.17,.84,.045,.2,st);for(let i=0;i<4;i++)I(L,.42-i*.3,d-.22,.84,.045,.14,st);
 board('КУПЕЛЬ',X+(a+b)/2,F+3,Z-46.9,0,2,.45,'#1f5d78','#ffffff')}
// walls: two skins, wide doors framed in burnt wood
const wall=(u0,v0,u1,v1,mA,mB,doors=[],hgt=2.75)=>{const along=v0===v1,a=along?u0:v0,b=along?u1:v1,cuts=doors.map(([c,w])=>[c-w/2,c+w/2]).sort((p,q)=>p[0]-q[0]);let s=a;const piece=(p,q,y0,y1)=>{if(q-p<.02)return;const m=(p+q)/2,L=q-p,y=(y0+y1)/2,h=y1-y0;for(const [mm,k] of [[mA,-1],[mB,1]])if(along)B(mm,m,y,v0+k*.05,L,h,.1);else B(mm,u0+k*.05,y,m,.1,h,L)};
 for(const [p,q] of [...cuts,[b,b]]){piece(s,p,F,H);if(p-s>.02){if(along)S((s+p)/2,v0,p-s,.2,H);else S(u0,(s+p)/2,.2,p-s,H)}if(q>p){piece(p,q,F+hgt,H);const m=(p+q)/2;for(const k of [p,q])along?W(burnt,k,hgt/2,v0,.2,hgt,.32):W(burnt,u0,hgt/2,k,.32,hgt,.2);along?W(burnt,m,hgt+.08,v0,q-p+.42,.24,.34):W(burnt,u0,hgt+.08,m,.34,.24,q-p+.42)}s=q}};
wall(-5.4,-32.1,-5.4,-15.7,inBrick,inBrick,[[-29.6,2],[-22.2,2]],2.6);wall(-5.4,-32.1,.2,-32.1,inBrick,inBrick,[[-4.1,1.9]],2.5);wall(.2,-32.1,6.1,-32.1,white,inBrick);wall(6.1,-32.1,6.1,-15.7,inBrick,white,[[-17.9,3]]);wall(6.1,-36,6.1,-32.1,white,white,[[-33.1,1.4]],2.4);
wall(.2,-37.1,.2,-32.1,inBrick,white);wall(6.1,-37.1,6.1,-36,white,white);wall(-1.7,-37.1,.2,-37.1,darkp,inBrick);wall(.2,-37.1,6.1,-37.1,darkp,white);wall(-1.7,-47.1,-1.7,-37.1,inBrick,darkp);wall(6.1,-47.1,6.1,-37.1,darkp,white,[[-44.7,1.7]],2.5);
wall(6.1,-36,32.5,-36,white,white,[[29.2,1.9]],2.5);
for(const [u,v,w,d,m] of [[-15.7,-15.75,20.5,.1,inBrick],[-25.95,-31.4,.1,31.4,inBrick],[19.3,-15.75,26.4,.1,white],[32.45,-26,.1,20.6,white],[32.45,-41.6,.1,11.1,white],[19.3,-47.05,26.4,.1,white],[2.2,-47.05,7.7,.1,darkp],[-3.3,-15.75,4.2,.1,inBrick],[3.6,-15.75,4.9,.1,inBrick],[(-26+YD-1.55)/2,-47.05,YD+24.45,.1,inBrick],[(YD+1.55-1.7)/2,-47.05,-3.25-YD,.1,inBrick]])B(m,u,(F+H)/2,v,w,H-F,d);
B(inBrick,0,(3.3+H)/2,-15.75,2.4,H-3.3,.1);B(inBrick,YD,(4.05+H)/2,-47.05,3.1,H-4.05,.1);for(const s of [-1.55,1.55])W(burnt,YD+s,1.6,-47.05,.24,3.2,.34);W(burnt,YD,3.26,-47.05,3.5,.26,.36);
const led=(u,v,w=1.2,d=1.2)=>B(bright,u,H-.03,v,w,.03,d),spot=(u,v)=>put(cyl,bright,X+u,H-.02,Z+v,.24,.03,.24);
for(const u of [-4,-.6,2.6,5])for(const v of [-30,-26.5,-21.5,-17.6])spot(u,v);for(let i=0;i<3;i++)for(let k=0;k<5;k++)led(-23+i*6.5,-44+k*6.3);led(-3.2,-34.6);led(-3.6,-42);led(3.4,-33.6,1.6,.4);for(const u of [9,15.4,21.4,27.6])for(const v of [-33.5,-27.2,-19])led(u,v);for(const u of [9,16,23,29.5])for(const v of [-44.5,-38.6])led(u,v,1.6,.4);
// a white plastic door in a frame of burnt wood, which only looks like a door
const door=(u,v,ry,txt)=>{const f=frame(X+u,Z+v,ry);f(unit,glowy,0,F+1.15,.05,1.15,2.3,.08,C('#f7f8f8'));for(const [y,h] of [[.62,.85],[1.7,.95]])f(unit,glowy,0,F+y,.1,.86,h,.02,C('#e6eaec'));f(unit,glowy,.46,F+1.1,.14,.05,.2,.06,C('#aeb6bb'));for(const s of [-.72,.72])f(unit,burnt,s,F+1.25,.08,.24,2.5,.16);f(unit,burnt,0,F+2.48,.08,1.7,.24,.18);if(txt)board(txt,X+u+Math.sin(ry)*.2,F+2.9,Z+v+Math.cos(ry)*.2,ry,txt.length*.17+.4,.34,'#e9dfc6','#3b2616')};
const lantern=(u,y,v,dx,dz)=>{I(u+dx*.1,y+.26,v+dz*.1,.06,.06,.06,'#1c1a18');I(u+dx*.2,y,v+dz*.2,.2,.42,.2,'#1c1a18');B(bright,u+dx*.2,F+y,v+dz*.2,.15,.3,.21);B(bright,u+dx*.2,F+y,v+dz*.2,.21,.3,.15)};
// tables on crossed legs with their benches
const table=(u,v,ry=0,food)=>{const f=frame(X+u,Z+v,ry);f(unit,burnt,0,F+.78,0,2.7,.09,1);for(const s of [-.95,.95]){for(const k of [-1,1])f(unit,burnt,s,F+.38,0,.12,1.02,.14,null,0,k*.78);f(unit,burnt,s,F+.7,0,.12,.1,.95)}f(unit,burnt,0,F+.38,0,1.9,.1,.1);
 for(const k of [-1,1]){f(unit,burnt,0,F+.47,k*1.12,2.6,.08,.42);for(const s of [-.95,.95])for(const q of [-1,1])f(unit,burnt,s,F+.23,k*1.12,.1,.5,.1,null,0,q*.5)}
 for(const [a,b,c] of [[-.7,.1,'#f2efe8'],[.6,-.2,'#f2efe8']])f(cyl,glowy,a,F+.89,b,.11,.13,.11,C(c));if(food){f(unit,glowy,0,F+.826,0,1.3,.006,.7,C('#e9e6dc'));f(cyl,glowy,-.1,F+.86,.05,.42,.06,.42,C('#d9d4c8'));for(let i=0;i<7;i++)f(blob,glowy,-.1+Math.sin(i*2.4)*.12,F+.92,.05+Math.cos(i*2.4)*.12,.1,.09,.1,C(['#c0392b','#d9a62e','#7da33a'][i%3]));f(cyl,glowy,.35,F+.98,.1,.09,.3,.09,C('#b5522a'))}solid(X+u,Z+v,2.7,2.6,ry,F+.9)};
const small=(u,v,w=1.7,d=.75,ry=0)=>{const f=frame(X+u,Z+v,ry);f(unit,burnt,0,F+.76,0,w,.08,d);for(const a of [-1,1])for(const b of [-1,1])f(unit,burnt,a*(w/2-.12),F+.37,b*(d/2-.1),.1,.74,.1);f(unit,burnt,0,F+.2,0,w-.2,.07,.08);solid(X+u,Z+v,w,d,ry,F+.8)};
/* the hall: the desk stands at the right wall, its corner is round */
{const x0=-2.4,x1=5.95,z0=-32,z1=-22.6,rr=1.7,seg=9,run=(u,v,w,d)=>{W(stone,u,.55,v,w,1.1,d);W(burnt,u,1.15,v,w+(w>d?0:.3),.1,d+(w>d?.3:0));W(burnt,u,.06,v,w+.06,.12,d+.06);S(u,v,w+.1,d+.1,F+1.2)};
 run((x0+rr+x1)/2,z1,x1-x0-rr,.55);run(x0,(z0+z1-rr)/2,.55,z1-rr-z0);for(let i=0;i<seg;i++){const a=(i+.5)/seg*Math.PI/2,cu=x0+rr-Math.cos(a)*rr,cv=z1-rr+Math.sin(a)*rr,L=rr*Math.PI/2/seg+.14;W(stone,cu,.55,cv,.55,1.1,L,-a);W(burnt,cu,1.15,cv,.85,.1,L+.06,-a);W(burnt,cu,.06,cv,.61,.12,L,-a);S(cu,cv,.5,.5,F+1.2)}
 for(let i=0;i<4;i++)W(burnt,1.0+i*1.45,.55,z1+.3,.12,1,.07);W(burnt,5.7,2.15,z1,.2,2.1,.2);W(burnt,x0+.1,2.15,z1-rr-.1,.2,2.1,.2);W(burnt,(x0+x1)/2+.4,3.2,z1,x1-x0-.9,.34,.4);board('КАССА',X+2.4,F+3.2,Z+z1+.23,0,1.9,.3,null,'#2a1508');
 for(const u of [.2,2.4,4.6]){I(u,2.75,z1,.02,.6,.02,'#1c1a18');put(cone4,glowy,X+u,F+2.42,Z+z1,.42,.2,.42,0,0,0,C('#26211d'));B(bright,u,F+2.32,z1,.16,.05,.16)}
 I(3.4,1.38,z1-.12,.5,.36,.05,'#15181b',0,-.2);I(3.4,1.22,z1-.12,.2,.06,.16,'#2a2e32');I(2,1.24,z1+.12,.13,.07,.2,'#22262a',.3);I(.8,1.36,z1,.24,.32,.02,'#f4f1e8',0,-.25);
 for(let k=0;k<3;k++){W(burnt,2.4,1.1+k*.7,-31.8,5.4,.07,.45);for(let i=0;i<9;i++)if(k===0)put(blob,glowy,X+i*.6,F+1.42,Z-31.78,.42,.56,.32,0,0,0,C(i%2?'#5f7a35':'#6d8840'));else if(k===1)for(let q=0;q<3;q++)I(i*.6,1.87+q*.1,-31.78,.44,.09,.36,['#f4f2ec','#c9d9e2','#b7685a'][(i+q)%3]);else Y(i*.6,2.68,-31.78,.12,.3,['#c9a24a','#e9e2d0','#7c4a2a'][i%3])}for(const u of [-.35,5.15])W(burnt,u,1.35,-31.8,.12,2.7,.48);
 board('БАНЯ №1',X+2.4,F+3.9,Z-31.94,0,3.6,.7,null,'#4a250c')}
I(-5.24,1.4,-26,.16,.7,.55,'#b3261e');W(burnt,-4.9,.47,-18.2,.45,.08,2);for(const v of [-19,-17.4])W(burnt,-4.9,.22,v,.4,.44,.09);S(-4.9,-18.2,.5,2,F+.5);
board('КАФЕ  ←',X-5.26,F+3.2,Z-22.2,Math.PI/2,2,.45,'#e9dfc6','#3b2616');board('КАФЕ  ←',X-5.26,F+3.2,Z-29.6,Math.PI/2,2,.45,'#e9dfc6','#3b2616');board('РАЗДЕВАЛКА  →',X+5.96,F+3.35,Z-17.9,-Math.PI/2,2.9,.48,'#e9dfc6','#3b2616');board('ТУАЛЕТ',X+6.27,F+2.95,Z-33.1,Math.PI/2,1.7,.42,'#e9dfc6','#3b2616');lantern(-5.3,2.3,-24.3,1,0);lantern(6,2.3,-20.6,-1,0);
/* the cafe */
const pillar=(u,v)=>{I(u,HI/2,v,.8,HI,.8,'#e8e4d8');W(burnt,u,.95,v,1,1.9,1);W(burnt,u,HI-.3,v,1,.3,1);for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]])lantern(u+a*.38,2.75,v+b*.38,a,b);S(u,v,1,1,H)};
for(const u of [-18,-12.3])pillar(u,-36.6);
BATH.food.forEach(([u,v],i)=>table(u,v,Math.PI/2,i%3===1));
/* the display with food at the far wall, its front is round */
{const D=(k,y,h,m,c)=>{for(let i=0;i<13;i++){const t=(i-6)/6.5,v=-34.2+t*4.7,w=1.15*Math.sqrt(1-t*t*.72)+k;m?W(m,-25.85+w/2,y,v,w,h,.75):I(-25.85+w/2,y,v,w,h,.75,c)}};D(0,.42,.84,stone);D(.06,.05,.1,burnt);D(.05,.87,.06,0,'#f1f4f5');D(.05,1.42,.05,0,'#dfe9ee');D(.12,1.12,.05,burnt);
 for(let i=0;i<13;i++){const t=(i-6)/6.5,v=-34.2+t*4.7,w=1.15*Math.sqrt(1-t*t*.72);for(let k=0;k<2;k++){const u=-25.55+k*.4;if(u>-25.95+w)continue;I(u,.94,v,.3,.05,.42,'#e9e6dc');put(blob,glowy,X+u,F+1.0,Z+v,.24,.13,.3,0,0,0,C(['#b5522a','#d9a62e','#7da33a','#c97b45','#8c3b2c'][(i+k*2)%5]))}S(-25.9+w/2,v,w,.75,F+1.4)}
 for(let i=0;i<3;i++)Y(-25.4,1.6,-36.4+i*2,.14,.3,['#d8a838','#c9d3d8','#a13d2c'][i]);board('БУФЕТ',X-25.84,F+3.1,Z-34.2,Math.PI/2,2.6,.55,'#3b2616','#f1d9a6')}
const pane=(u,v,ry)=>{const f=frame(X+u,Z+v,ry);f(unit,glowy,0,F+2,0,2.3,1.6,.05,C('#cfe5f1'));for(const x of [-1.15,0,1.15])f(unit,glowy,x,F+2,.04,.09,1.7,.07,C('#ffffff'));for(const y of [-.82,.82])f(unit,glowy,0,F+2+y,.04,2.4,.09,.07,C('#ffffff'));for(const x of [-1.35,1.35])for(let i=0;i<4;i++)f(unit,glowy,x+(i-1.5)*.15,F+1.95,.12+(i%2)*.05,.15,2.3,.07,C(i%2?'#a4584f':'#8d3f3b'));f(cyl,burnt,0,F+3.12,.12,.08,3.6,.08,null,0,0,Math.PI/2);f(unit,glowy,0,F+1.05,.12,2.5,.06,.3,C('#f3f2ee'));f(unit,glowy,0,F+.55,.1,1.5,.62,.12,C('#f0f1f0'));for(let i=0;i<9;i++)f(unit,glowy,-.68+i*.17,F+.55,.17,.03,.56,.02,C('#cfd3d4'))};
for(const v of [-19.5,-25.6,-41,-44.8])pane(-25.86,v,Math.PI/2);for(const u of [-18,-12,-8])pane(u,-15.83,Math.PI);for(const u of [-15,-9])pane(u,-46.98,0);
// the television hangs high in the corner
{const f=frame(X-25.05,Z-16.65,Math.PI*.75);f(unit,glowy,0,F+3.1,0,1.7,1,.08,C('#121417'));f(unit,bright,0,F+3.1,.05,1.58,.88,.02,C('#5fa06a'));f(unit,glowy,0,F+3.5,-.35,.1,.1,.7,C('#222222'))}
board('ВЫХОД ВО ДВОР',X+YD,F+3.75,Z-46.95,0,3,.42,'#2a6b45','#ffffff');for(const [u,v] of [[-7,-46.2],[-2.6,-46.2],[-6.2,-33.2]]){Y(u,.25,v,.26,.5,'#7c4a2a');put(blob,glowy,X+u,F+1.05,Z+v,.9,1.3,.9,0,0,0,C('#4f6b2c'))}
/* the changing rooms: sofas in rows which look at each other, high wooden backs, dark quilted leather, hooks */
const sofa=(u,v,L,ry,sides)=>{const n=Math.round(L/1.7),w=L/n,f=(m,x,y,z,a,b,c,k)=>{const g=ry?[u+z,v+x,c,a]:[u+x,v+z,a,c];m===burnt?W(burnt,g[0],y,g[1],g[2],b,g[3]):I(g[0],y,g[1],g[2],b,g[3],k)};
 f(burnt,0,1.1,0,L,2.2,.1);f(burnt,0,2.22,0,L+.1,.14,.42);for(let i=0;i<=n;i++)f(burnt,-L/2+i*w,i%n?.95:1.1,0,.1,i%n?1.9:2.2,.2);
 for(const s of sides)for(let i=0;i<=n;i++){const x=-L/2+i*w;f(burnt,x,.68,s*.42,.1,.1,.78);f(burnt,x,.32,s*.68,.1,.64,.1);if(i===n)break;const m=x+w/2;f(0,m,.47,s*.42,w-.12,.14,.62,'#2e2320');f(burnt,m,.34,s*.7,w,.14,.08);f(0,m,1,s*.1,w-.14,.72,.09,'#33251f');for(const q of [-.5,0,.5])f(0,m+q,1,s*.15,.02,.7,.02,'#1d1411');for(const q of [-.45,.45]){f(0,m+q,1.75,s*.09,.05,.18,.05,'#1b1b1d');f(0,m+q,1.68,s*.15,.04,.04,.12,'#1b1b1d');f(0,m+q,1.86,s*.14,.04,.04,.1,'#1b1b1d')}}
 const z=sides.length>1?0:sides[0]*.3,d=sides.length>1?1.5:.95;ry?S(u+z,v,d,L,F+2.2):S(u,v+z,L,d,F+2.2)};
for(const q of BATH.rows)sofa(...q);for(const [u,v,x] of BATH.tables)small(u,v,x?.62:u<9?1.4:2.2,x?1.7:.68);
for(const [u,v,c] of [[13.6,-29.2,'#7f8790'],[17.1,-16.62,'#2f4f86'],[26,-21.3,'#5b6a4a'],[29,-29,'#8c4a3a']])I(u,1.35,v+.18,.42,.8,.16,c);
// racks for coats: at the desk wall and by the windows, two bins
const rack=(u,v,L,ry)=>{const f=frame(X+u,Z+v,ry);for(const s of [-1,1])f(cyl,glowy,s*L/2,F+.9,0,.045,1.8,.045,C('#c9ced2'));f(unit,glowy,0,F+1.78,0,L,.05,.05,C('#c9ced2'));for(let i=0;i<L/.34-1;i++)f(unit,glowy,-L/2+.28+i*.34,F+1.35,0,.09,.75,.34,C(['#6b7178','#8c4a3a','#3d5877','#a9a294','#4f5b43'][i%5]));solid(X+u,Z+v,L,.4,ry,F+1.8)};rack(6.6,-20.9,1.3,Math.PI/2);rack(21.4,-16.35,3.4,0);
const bin=(u,v)=>{Y(u,.36,v,.24,.72,'#7d868c');Y(u,.735,v,.255,.05,'#4c5358');Y(u,.765,v,.17,.02,'#15181b');S(u,v,.45,.45,F+.8)};bin(7.0,-16.5);bin(6.85,-46.4);
board('МЫЛЬНАЯ',X+29.2,F+3.05,Z-35.84,0,2,.42,'#e9dfc6','#3b2616');W(burnt,32.3,1.5,-33.6,.08,1.7,2.2);I(32.24,1.5,-33.6,.03,1.5,2,'#c4d2d6');
/* the toilets: the sink at once by the door, three stalls with a hole in the floor and a flush */
I(1.0,.86,-32.5,.55,.14,.42,'#f4f6f7');I(1.0,.935,-32.5,.4,.01,.28,'#c9d4d9');Y(1.0,.4,-32.4,.06,.8,'#eef1f2');I(1.0,1.12,-32.26,.05,.22,.05,'#cfd6da');I(1.0,1.2,-32.34,.05,.04,.2,'#cfd6da');I(1.0,1.75,-32.2,.6,.7,.04,'#c4d2d6');S(1.0,-32.45,.6,.5,F+.9);
for(let i=0;i<=3;i++){const u=1.0+i*1.7;I(u,1.1,-36.18,.05,2,1.7,'#dfe6e9');S(u,-36.18,.08,1.7,F+2)}for(let i=0;i<3;i++){const u=1.85+i*1.7;I(u,.06,-36.38,1.6,.12,1.25,'#dfe5e7');I(u,.125,-36.38,.52,.03,.86,'#f7f9fa');I(u,.143,-36.38,.24,.006,.6,'#aebbc2');put(cyl,glowy,X+u,F+.147,Z-36.18,.2,.008,.2,0,0,0,C('#15191c'));for(const s of [-.32,.32]){I(u+s,.15,-36.34,.2,.03,.44,'#e4eaec');for(let k=0;k<4;k++)I(u+s,.168,-36.48+k*.1,.17,.008,.03,'#b4c0c6')}
 I(u,1.75,-36.86,.42,.34,.2,'#f4f6f7');Y(u,.9,-36.92,.022,1.4,'#e6ecef');I(u+.17,1.45,-36.76,.012,.36,.012,'#8d989e');I(u+.17,1.26,-36.76,.04,.08,.04,'#b3322a');Y(u+.62,.75,-36.88,.06,.12,'#f3f1ea');
 I(u+.0,1.1,-35.34,.0,.0,.0,'#ffffff');const f=frame(X+u-.78,Z-35.34,-.95);f(unit,glowy,.7,F+1.15,0,1.4,1.75,.04,C('#cfd9de'));f(unit,glowy,1.3,F+1.1,.04,.05,.16,.05,C('#8d989e'))}
/* the washing room: a mirror, three showers, an empty corner, two more; on the other side benches with basins */
const bench=(u,v,L)=>{for(let i=0;i<4;i++)W(burnt,u,.52,v-.33+i*.22,L,.07,.19);for(const s of [-L/2+.25,0,L/2-.25])W(burnt,u+s,.25,v,.12,.5,.7);S(u,v,L,.9,F+.6)};
for(const [u,v,l] of BATH.bench){bench(u,v,l);for(let i=0;i<(l>3?3:2);i++){const x=u-(l>3?1.1:.55)+i*1.1,c=['#c3ccd1','#d08f45','#4f94bd'][(i+(v<-40?1:0))%3];Y(x,.66,v-.12,.25,.18,c);Y(x,.752,v-.12,.215,.01,'#8fc6de');for(const s of [-1,1])I(x+s*.27,.72,v-.12,.05,.03,.12,c)}Y(u+.6,.62,v+.2,.045,.14,'#e9e2d0');I(u-.55,.585,v+.22,.16,.05,.09,'#e6b8a2')}
I(22.4,1.65,-36.14,1.7,1.5,.05,'#8a5a32');I(22.4,1.65,-36.17,1.56,1.36,.03,'#cfe0e8');I(22.4,.88,-36.3,1.6,.05,.35,'#f1f4f5');
BATH.showers.forEach(([u,v,side],i)=>{const cold=i===2,wx=side?6.2:u,wz=side?v:-36.1,dx=side?1:0,dz=side?0:-1,st='#d5dbdf',p=(a,b)=>[wx+dx*a+(side?0:b),wz+dz*a+(side?b:0)],q=(a,y,b,la,h,lb,c)=>{const [x,z]=p(a,b);I(x,y,z,side?la:lb,h,side?lb:la,c)};
 q(.6,.012,0,1.2,.02,1.5,'#9fb3bd');{const [x,z]=p(.6,0);Y(x,.026,z,.07,.01,'#5d6a70')}q(.04,1.7,0,.05,1.5,.05,st);q(.33,2.45,0,.62,.045,.045,st);{const [x,z]=p(.6,0);Y(x,2.41,z,.2,.035,'#e9eef1');Y(x,2.388,z,.17,.012,'#9aa7ae')}
 q(.07,1.12,0,.08,.09,.34,st);for(const s of [-1,1]){const [x,z]=p(.13,s*.13);I(x,1.12,z,.08,.08,.08,cold||s>0?'#2f63a8':'#b3322a')}q(.09,1.5,.32,.16,.03,.26,st);
 for(const s of [[-1],[-1],[-1,1],[1],[-1,1]][i]){const b=side?s*1.17:i===3?1.52:i===4?s*1.42:s*1.4;q(.65,1.15,b,1.3,2,.05,'#d6e4ea');const [x,z]=p(.65,b);side?S(x,z,1.3,.08,F+2):S(x,z,.08,1.3,F+2)}});
board('ХОЛОДНАЯ',X+11.3,F+2.95,Z-36.12,Math.PI,1.2,.28,'#e7f1f6','#2f63a8');
/* before the steam room: a bench for the felt hats, on the left of the door */
board('ПАРНАЯ',X+6.26,F+3.05,Z-44.7,Math.PI/2,1.9,.42,'#e9dfc6','#3b2616');W(burnt,6.42,1.62,-42.6,.06,.12,1.7);[['#d9d2c0',-.55],['#7f8a78',-.1],['#8a3b34',.4]].forEach(([c,x])=>put(cone4,glowy,X+6.5,F+1.5,Z-42.6+x,.3,.22,.3,.4,0,0,C(c)));
/* the steam room, dark wood: the stove straight ahead, a seat to the right of the door, steps up on the left, seats above, also beside the stove */
for(let i=0;i<5;i++){W(darkp,4.65,.25*(i+1)-.04,-43.02+i*.34,2.7,.08,.38);W(darkp,4.65,.125*(i+1)-.03,-43.19+i*.34,2.7,.25*(i+1)-.02,.04)}flr(darkp,-1.7,6.1,-41.5,-37.1,F+1.25);W(darkp,.8,.62,-41.5,4.9,1.25,.06);
for(const u of [3.3]){for(const v of [-43.1,-41.5])W(darkp,u,v<-42?.6:1.85,v,.12,1.2,.12);W(darkp,u,1.78,-42.3,.08,.1,2.05,0,-.65)}for(const u of [-1.5,.1,1.7])W(darkp,u,1.8,-41.5,.1,1.1,.1);W(darkp,.8,2.3,-41.5,4.9,.1,.1);W(darkp,.8,1.8,-41.5,4.9,.07,.06);S(.8,-41.5,4.9,.12,F+2.4);S(3.3,-42.3,.12,1.7,F+2.2);
for(const [u,v,l,d,y] of BATH.shelf){const x=d%2;W(darkp,u,y+.48,v,x?.62:l,.08,x?l:.62);W(darkp,u,y+.22,v,x?.4:l*.96,.44,x?l*.96:.4);x?S(u,v,.6,l,F+y+.6):S(u,v,l,.6,F+y+.6);if(!x)W(darkp,u,y+1.05,v+(d===2?-.34:.36),l,.12,.05);else W(darkp,u+(d===1?-.36:.36),y+1.05,v,.05,.12,l)}
// the stove of brick fills the far left corner, its door looks at the one who comes in
{const u0=-1.62,u1=2.7,v0=-47,v1=-42.9,top=2.95,su=(u0+u1)/2,sv=(v0+v1)/2,sw=u1-u0,sd=v1-v0;W(inBrick,su,top/2,sv,sw,top,sd);W(inBrick,su,.16,sv,sw+.08,.32,sd+.08);W(inBrick,su,top-.1,sv,sw+.08,.2,sd+.08);W(inBrick,su-1,(top+HI)/2,sv-.9,1.9,HI-top,1.9);S(su,sv,sw,sd,H);
 const x=u1+.03,c=-44.9;for(const k of [-1,1]){I(x,1.0,c+k*.72,.1,1.42,.14,'#26262a');I(x,1.0+k*.64,c,.1,.14,1.58,'#26262a')}B(fire,x,F+1.0,c,.03,1.14,1.3);for(let i=0;i<5;i++)I(x+.02,.56+i*.2,c,.02,.045,1.3,'#1b1b1d');I(x+.02,1.0,c-.42,.02,1.2,.05,'#1b1b1d');{const f=frame(X+x+.06,Z+c+.68,.35);f(unit,glowy,.62,F+1.0,0,1.24,1.18,.06,C('#303035'));f(unit,glowy,1.1,F+1.0,.06,.06,.22,.06,C('#7d8287'))}
 for(const [a,b,w,d] of [[1.2,-45.1,1.7,.05],[1.2,-43.7,1.7,.05],[.35,-44.4,.05,1.4],[2.05,-44.4,.05,1.4]])I(a,top+.18,b,w,.36,d,'#26262a');for(let i=0;i<44;i++)put(blob,glowy,X+.52+(i%8)*.2+rand()*.05,F+top+.16+((i/24)|0)*.2+rand()*.06,Z-44.92+((i/8|0)%3)*.5+rand()*.1,.32,.27,.34,rand()*3,0,0,C(['#6d6a66','#837e78','#575551'][i%3]))}
for(let q=0;q<5;q++)for(let r=0;r<3;r++)put(cyl,burnt,X+3.05,F+.09+r*.15,Z-46.75+q*.17,.16,.42,.16,0,0,Math.PI/2);S(3.05,-46.4,.45,.9,F+.6);
for(const [u,v,s] of [[-1.55,-41,1],[5.98,-41.4,-1],[5.98,-38,-1],[-1.55,-38,1]]){I(u,2.95,v,.12,.3,.3,'#2b170b');B(fire,u+s*.01,F+2.95,v,.14,.18,.18)}for(let i=0;i<4;i++)put(blob,glowy,X+5.9,F+2.0,Z-43.4+i*.3,.3,.6,.4,0,0,0,C(i%2?'#4f6b2c':'#5d7a35'));
/* the yard behind: steps, paving, the big arbour of brick, thujas, a fence */
{P(YD,F/2,-48.6,3.8,F-.02,2,'#8d9092');for(let i=0;i<6;i++)P(YD,(5-i)*.075+.06,-49.76-i*.333,3.7,(6-i)*.15-.02,.34,'#a0a3a5');for(const s of [-1.9,1.9]){for(let k=0;k<7;k++)P(YD+s,F+.45,-47.9-k*.28,.03,.9,.03,iron);P(YD+s,F+.92,-48.75,.05,.05,1.9,iron);P(YD+s,.95,-50.6,.05,.05,2.2,iron,0,-Math.atan2(F,2)*-1);S(YD+s,-49.6,.14,4,2);put(cyl,plain,X+YD+s,F+1.6,Z-49.5,.08,3.2,.08,0,0,0,C(iron))}P(YD,F+3.25,-48.7,4.4,.08,2.4,'#26262a',0,.06);
 const pav=surfaced(256,(g,w)=>{for(let i=0;i<8;i++)for(let k=0;k<8;k++){g.fillStyle=(i+k)%2?'#c9b98e':'#8c8576';g.fillRect(i*32+1,k*32+1,30,30)}},1.6);flat(pav,-25.5,-54.5,-3,-51.2,.05);flat(pav,-17.6,-66,-14.4,-54.5,.051);flat(pav,-24,-61,-17.6,-58.4,.052);flat(pav,-14.4,-61,-4,-58.4,.052);
 const arbour=(u,v,w,d)=>{for(const a of [-1,1])for(const b of [-1,1])B(inBrick,u+a*w/2,1.25,v+b*d/2,.45,2.5,.45);for(const b of [-1,1])if(b<0)B(inBrick,u,.45,v+b*d/2,w,.9,.25);else for(const s of [-1,1])B(inBrick,u+s*(w/4+.5),.45,v+b*d/2,w/2-1,.9,.25);for(const a of [-1,1])B(inBrick,u+a*w/2,.45,v,.25,.9,d);put(cone4,plain,X+u,3.35,Z+v,(w+1.6)*1.414,1.7,(d+1.6)*1.414,Math.PI/4,0,0,C('#6b3a30'));P(u,2.5,v,w+1.2,.1,d+1.2,'#5a3a26');const f=frame(X+u,Z+v,0);f(unit,burnt,0,.78,0,2.6,.09,.95);for(const s of [-.9,.9])f(unit,burnt,s,.38,0,.12,.76,.8);for(const k of [-1,1]){f(unit,burnt,0,.46,k*1.05,2.5,.08,.4);for(const s of [-.9,.9])f(unit,burnt,s,.22,k*1.05,.1,.44,.34)}S(u,v,2.6,2.5,1);S(u,v-d/2,w,.3,1);for(const a of [-1,1]){S(u+a*w/2,v,.3,d,1);S(u+a*(w/4+.5),v+d/2,w/2-1,.3,1)}};
 arbour(-21.2,-65.5,5.6,5);arbour(-9.2,-65.5,6.4,5);for(const [u,v] of [[-13,-56],[-19.4,-56],[-5,-56.5],[-23.6,-57],[-13.2,-62.5],[-18.8,-62.5]])put(blob,plain,X+u,1,Z+v,1,2.3,1,0,0,0,C('#3f6b34'));for(const [u,v] of [[-12.6,-53],[-19.4,-53],[-13.4,-64.5]]){put(cyl,plain,X+u,1.6,Z+v,.09,3.2,.09,0,0,0,C(iron));B(lampM,u,3.3,v,.3,.36,.3)}
 for(const [a,b,c,d] of [[-26,-70.5,-2,-70.5],[-26,-70.5,-26,-48],[-2,-70.5,-2,-59.2]]){const al=b===d,L=al?c-a:d-b,n=Math.round(L/3);P((a+c)/2,1,(b+d)/2,al?L:.06,1.9,al?.06:L,'#b6bcbf');S((a+c)/2,(b+d)/2,al?L:.3,al?.3:L,2);for(let i=0;i<=n;i++)B(inBrick,a+(c-a)*i/n,1.15,b+(d-b)*i/n,.45,2.3,.45)}}
/* ---- the ice arena: white, blue and sea-green panels ---- */
const pal=['#e9edef','#e9edef','#3f86cf','#e9edef','#1f8ea6','#5aa2e0'],panel=(m,u,v,w,h,ry,y0,seed)=>{const f=frame(X+u,Z+v,ry),n=Math.round(w/6),k=Math.round(h/1.15);for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=noise(i,j,seed);f(unit,plain,-w/2+(i+.5)*w/n,y0+(j+.5)*h/k,.04,w/n-.03,h/k-.02,.08,C(q<.5?'#e9edef':q<.68?'#3f86cf':q<.84?'#1f8ea6':'#6fb0e6'))}};
const noise=(a,b,c)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.7)*43758.5453;return s-Math.floor(s)};
ICEHALL.build({T,put,solid,board,own,frame,plain,mats,geo,tex,lit,glowy,panel,rand});
/* ---- neighbours: the five-storey house, workshops, arbours in the yard ---- */
{const w='#b9ac93';P(-57,7.6,-6,12,15.2,98,w);S(-57,-6,12,98,15);P(-57,15.3,-6,12.6,.4,98.6,'#6d6f70');for(let i=0;i<30;i++)for(let j=0;j<5;j++){const v=-52.6+i*3.2,y=2+j*2.85,bal=i%4===1;B(glass,-50.95,y,v,.08,1.35,1.5);P(-50.93,y-.74,v,.14,.09,1.7,'#e9e7e0');if(bal){P(-50.5,y-.55,v,1,1,2.6,['#7fa3b8','#b8b1a2','#c4bfae'][(i*3+j)%3]);P(-50.5,y-1.08,v,1.05,.1,2.7,'#9b968a')}}for(let i=0;i<6;i++){P(-50.6,1.15,-46+i*16,.5,2.2,1.6,'#5b4636');P(-50.1,2.4,-46+i*16,1.8,.12,2.6,'#8b8d8e')}}
for(const [u,v,w,d,c] of [[36,-59,30,17,'#3f7a55']]){P(u,2.6,v,w,5.2,d,'#c9c6bb');S(u,v,w,d,5);put(prism,plain,X+u,5.2,Z+v,w+.8,2.2,d+.8,0,0,0,C(c));for(let i=0;i<4;i++)P(u-w/2+4+i*(w-8)/3,1.6,v+d/2+.03,2.6,3.2,.08,'#6b7478')}
/* ---- lamps, trees, signs of the road ---- */
const lampAt=(u,v)=>{put(cyl,plain,X+u,2.6,Z+v,.12,5.2,.12,0,0,0,C('#5c6266'));P(u,5.2,v,.9,.08,.2,'#5c6266');B(lampM,u,5.12,v,.7,.07,.18);S(u,v,.2,.2,5)};
for(const [u,v] of [[-27.8,-2],[-38,24],[-38,50],[-27.8,76],[3.6,-3.4],[20,-3.2],[37.5,20],[37.5,50],[-50,84],[0,84],[50,84]])lampAt(u,v);
const treeAt=(u,v,h,i)=>{const w=h*[.32,.6,.83][i];if(DEREVO.on)DEREVO.plant(put,i>1?'lipa':'bereza',X+u,Z+v,h);else for(let j=0;j<3;j++)put(plane,vegetation[i],X+u,h*.489,Z+v,w,h,1,j*Math.PI/3+rand());S(u,v,.6,.6,3)};BATH.lamps=[];
for(let u=-72;u<=72;u+=7.5){treeAt(u+rand()*3,101+rand()*2,9+rand()*4,1+(rand()*2|0));if(u<-40||u>50)treeAt(u,-74+rand()*3,9+rand()*4,1+(rand()*2|0))}for(let v=-70;v<82;v+=8){treeAt(71+rand()*2,v+rand()*3,9+rand()*4,1+(rand()*2|0));treeAt(-71-rand()*2,v+rand()*3,9+rand()*4,1+(rand()*2|0));if(v>0&&v<76)treeAt(54+rand()*3,v,7+rand()*3,1)}for(const v of [-50,-30,-8,14,36])treeAt(-43,v+rand()*3,8+rand()*3,1);for(let i=0;i<6;i++)treeAt(-24+i*9,76+rand()*3,7+rand()*3,1);
const sign=(u,v,ry,txt,bg)=>{for(const s of [-1,1])put(cyl,plain,X+u+Math.cos(ry)*s*1.4,1.3,Z+v-Math.sin(ry)*s*1.4,.08,2.6,.08,0,0,0,C('#8b8f92'));board(txt,X+u,2.5,Z+v,ry,3.4,.8,bg)};
sign(-66,83.6,Math.PI/2,'СЕРПУХОВ','#2a5fa8');sign(58,96.6,-Math.PI/2,'ЗАОКСКИЙ  27','#2a6b45');sign(-58,83.6,-Math.PI/2+Math.PI,'БАНЯ №1  →','#5b3a1f');
return {water:BATH.water}};
