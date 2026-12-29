// Streets north of the campus and the pond "Маяк". Geometry of streets and water: © OpenStreetMap contributors (ODbL).
// Drawn in square chunks, only those near the camera are visible. Points are metres east/north of 54.7305, 37.4165.
function northBuild(env){
const {T,scene,renderer,mat,tex,paving,unit,rand,geo,mats,campusTrees}=env;
const asphalt=mats.gritty('#4b4b4a',5,['#2a2a2a55','#8a888444','#5e5d5a55']);
const {prism,plane,disc,cyl,cone4,blob,barrel,spruceGeo,octa,bushGeo}=geo,{concrete,pave,rose,curb,glass,needles,trunk,vegetation,ao,bush,hosta,bushCore,boards,sheet,masonry,gritty,surfaced}=mats;
const FAST=PHONE||LITE||!renderer.isWebGLRenderer,TAU=Math.PI*2;
const conv=(e,n)=>[.8829*(e-87)-.4695*(n+220.7),-.4695*(e-87)-.8829*(n+220.7)];
const line=s=>s.split(' ').map(p=>p[0]==='@'?p.slice(1).split(',').map(Number):conv(...p.split(',').map(Number)));
const inv=(x,z)=>{if(HALLS.any(x)){[x,z]=HALLS.door(x)}if(x>2400)x-=MFK.OFF;return[.8829*x-.4695*z+87,-.4695*x-.8829*z-220.7]},REALRY=.4887;  // REALRY: turn of an object that runs east-west
const RIM=[-1278,776,-636,838],BOUNDS=[-1760,860,-1330,1060];     // the settlement is a rectangle in metres east/north

/* ---------- chunks ---------- */
const SIZE=110,chunks=new Map(),M=new T.Matrix4(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler();
function chunkAt(x,z){const i=Math.floor(x/SIZE),j=Math.floor(z/SIZE),k=i+','+j;let c=chunks.get(k);if(!c)chunks.set(k,c={x:(i+.5)*SIZE,z:(j+.5)*SIZE,parts:new Map(),g:new T.Group()});return c;}
function put(g,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,color=null){
 g=REL.plate(plane,g,sx,sy);const c=chunkAt(x,z);let byM=c.parts.get(g);if(!byM)c.parts.set(g,byM=new Map());let a=byM.get(m);if(!a)byM.set(m,a={m:[],c:[]});
 a.m.push(M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S.set(sx,sy,sz)).clone());a.c.push(color);
}
function own(g,m,x,z,y=0,cast=false){const o=new T.Mesh(g,m);o.position.set(0,y,0);o.userData.noCast=!cast;chunkAt(x,z).g.add(o);return o;}

/* ---------- solids: turned boxes in a grid ---------- */
const CELL=14,grid=new Map();
function solid(x,z,w,d,ry=0,h=3){const o={x,z,c:Math.cos(ry),s:Math.sin(ry),w:w/2,d:d/2,h},r=Math.hypot(w,d)/2+1.4;
 for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++){const k=i*4096+j;(grid.get(k)||grid.set(k,[]).get(k)).push(o);}}
const none=[],near=(x,z)=>grid.get(Math.floor(x/CELL)*4096+Math.floor(z/CELL))||none;
function inside(x,z,m,y=0){for(const o of near(x,z)){if(y>o.h)continue;const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c-dz*o.s)<o.w+m&&Math.abs(dx*o.s+dz*o.c)<o.d+m)return true;}return false;}

/* ---------- water ---------- */
const round1x=p=>{for(let k=0;k<1;k++)p=p.flatMap(([a,b],i)=>{const [c,d]=p[(i+1)%p.length];return[[a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75]]});return p;};
const pond=round1x(line('426.8,229.2 434.4,229.6 439.6,226.1 445.1,222.0 451.6,224.4 462.0,225.8 465.8,223.4 467.9,230.3 473.0,231.7 479.2,230.6 484.4,226.8 487.5,220.6 494.4,213.7 499.2,208.2 498.5,200.6 496.5,194.4 493.0,184.1 490.3,177.2 487.5,171.0 484.4,166.8 481.0,168.2 476.5,170.6 470.6,174.1 467.5,176.5 464.1,172.0 458.5,168.6 456.1,164.4 458.5,159.2 457.5,151.3 454.4,146.1 450.3,142.7 446.5,138.2 441.3,132.4 437.9,128.9 431.0,126.5 425.8,124.8 421.3,122.0 419.6,118.6 415.4,115.8 409.6,113.7 402.7,111.7 397.2,108.2 394.1,104.1 389.6,99.9 385.4,99.9 383.0,104.1 381.6,109.4 380.8,112.6 379.2,114.6 376.8,115.4 374.4,114.8 368.9,113.0 363.7,111.0 362.0,107.5 358.6,99.6 354.4,94.4 348.9,91.7 341.3,94.4 335.1,94.4 329.2,89.3 324.1,87.5 317.9,92.7 310.3,94.1 303.4,96.5 297.2,92.4 289.6,87.5 279.9,80.6 275.1,74.8 267.2,69.6 258.6,65.5 250,48 247,49 255.8,68 265.5,74.8 271.7,79.9 279.2,86.5 287.9,91.3 294.8,94.4 299.2,98.6 305.1,101.3 311.0,103.0 317.2,103.0 324.1,102.0 331.0,105.8 338.6,110.3 344.8,115.1 346.8,123.4 348.2,132.4 351.0,138.6 357.9,145.5 366.1,148.2 374.1,155.8 381.0,160.3 390.3,159.9 401.7,166.8 408.2,176.1 414.4,180.6 422.7,188.2 429.9,195.8 432.0,202.0 432.7,209.9'));   // outline traced from the satellite picture, 0.34 m per pixel
const box0=pond.reduce((b,[x,z])=>[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],z),Math.max(b[3],z)],[1e9,-1e9,1e9,-1e9]);
REL.flat((box0[0]+box0[1])/2,(box0[2]+box0[3])/2,Math.hypot(box0[1]-box0[0],box0[3]-box0[2])/2+12,70);
function inWater(x,z){if(x<box0[0]||x>box0[1]||z<box0[2]||z>box0[3])return false;let q=false;for(let i=0,j=pond.length-1;i<pond.length;j=i++){const [a,b]=pond[i],[c,d]=pond[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)q=!q;}return q;}
function shore(x,z){const ex=Math.max(box0[0]-x,0,x-box0[1]),ez=Math.max(box0[2]-z,0,z-box0[3]);if(ex+ez>70)return[ex+ez,x,z];let best=[1e9,0,0];for(let i=0,j=pond.length-1;i<pond.length;j=i++){const [a,b]=pond[j],[c,d]=pond[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),px=a+u*t,pz=b+v*t,q=Math.hypot(x-px,z-pz);if(q<best[0])best=[q,px,pz];}return best;}
const isle=[...conv(388,121.4),4.1],span=[conv(378.6,113.6),null],jetty=[conv(366,109.8),conv(362.8,115.8)],arch=[conv(310,91.7),conv(320.3,108.7)];
{const [ax,az]=span[0],d=Math.hypot(isle[0]-ax,isle[1]-az);span[1]=[isle[0]+(ax-isle[0])/d*3.5,isle[1]+(az-isle[1])/d*3.5];}
const along=([[a,b],[c,d]],x,z)=>{const u=c-a,v=d-b,L=Math.hypot(u,v),t=((x-a)*u+(z-b)*v)/L;return [t/L,((x-a)*v-(z-b)*u)/L,L];};
const ARCH=t=>.1+.62*Math.sin(Math.PI*Math.max(0,Math.min(1,t)));   // the long footbridge
const FLOOR=.78,hump=t=>.12+(FLOOR-.12)*t+.95*Math.sin(Math.PI*Math.max(0,Math.min(1,t)));
function ground(x,z){   // height of the floor under the feet
 if(x<LAND.LINE)return LAND.ground(x,z);if(x<-2600)return .16;if(x>2400)return MFK.ground(x,z);if(z>74&&z<138&&x>-40&&x<12)return MFK.ground(x,z);if(x>1500)return BATH.ground(x,z);if(z<-680||x<-1700){const h=away(x,z);if(h>0)return h;if(z<-1400||x<-1800)return 0}
 {const h=railway.lift(x,z);if(h>0)return h;}if(x<-900)return railway.floor(x,z);if(z>-250)return 0;const [t,s]=along(span,x,z);if(Math.abs(s)<1.1&&t>-.04&&t<1.02)return t<0?.12*(1+t/.04):hump(t);
 {const [t,s]=along(arch,x,z);if(Math.abs(s)<1.05&&t>-.03&&t<1.03)return t<0?.1*(1+t/.03):t>1?.1*(1-(t-1)/.03):ARCH(t);}
 if(LAVKI.on(x,z))return LAVKI.H;const r=Math.hypot(x-isle[0],z-isle[1]);if(r<isle[2]+.2)return FLOOR;
 const [u,v]=along(jetty,x,z);return Math.abs(v)<1.15&&u>-.06&&u<1.02?(u<0?.3*(1+u/.06):.3):0;
}
LAVKI.place(conv);const dry=(x,z)=>{if(LAVKI.on(x,z))return true;const [t,s]=along(span,x,z);if(Math.abs(s)<.78&&t>-.1&&t<1.05)return true;if(Math.hypot(x-isle[0],z-isle[1])<isle[2]-.75)return true;{const [t,s]=along(arch,x,z);if(Math.abs(s)<.76&&t>-.02&&t<1.02)return true;}const [u,v]=along(jetty,x,z);return Math.abs(v)<.9&&u>-.2&&u<.965;};
const wet=(x,z)=>x<LAND.LINE?LAND.wet(x,z):inWater(x,z)&&!dry(x,z);
const outside=(x,z,m=0)=>{if(x<LAND.LINE)return LAND.outside(x,z,m);if(x<-2600)return !HALLS.where(x,z);if(x>2400)return !MFK.where(x,z);if(x>1500)return z>0&&!BATH.has(x,z,-m-3);   // north of the bath lies the drift ground
const [e,n]=inv(x,z);return (e<OBLIK.west(e,n,RIM[0],m)+m||e>RIM[1]-m||n<RIM[2]+m||n>RIM[3]-m)&&!MAL.free(e,n,m);};
// the height of the bridge on the way round to Malakhovo
function away(x,z){const [e,n]=inv(x,z),[d,s]=MAL.on(e,n);return Math.abs(s)<5.2&&Math.abs(d)<172?MAL.rise(d)+.03:0}
const hard=(x,z)=>outside(x,z)||inside(x,z,.27)||!!railway.touch(x,z,.3,railway.foot),blocked=(x,z)=>wet(x,z)||hard(x,z);
const water_={free:false,jeep:false};   // world.js: ice under the wheels, a car that can wade
function wallOf(o,x,z,R,hit){const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,qu=Math.max(-o.w,Math.min(o.w,u)),qv=Math.max(-o.d,Math.min(o.d,v));let nu=u-qu,nv=v-qv,l=Math.hypot(nu,nv),deep;
  if(l>=R)return false;if(l>1e-4){nu/=l;nv/=l;deep=R-l}else{const a=o.w-Math.abs(u),b=o.d-Math.abs(v);if(a<b){nu=Math.sign(u)||1;nv=0;deep=a+R}else{nu=0;nv=Math.sign(v)||1;deep=b+R}}
  hit(nu*o.c+nv*o.s,-nu*o.s+nv*o.c,deep);return true}
function push(x,z,R,hit){   // for the car: every wall within R gives (nx,nz,depth)
 if(x<LAND.LINE){LAND.push(x,z,R,hit);for(const o of near(x,z))if(wallOf(o,x,z,R,hit))return;return}
 if(z>74&&z<84&&x>-18&&x<0){const [u,q]=MFK.to(x,z);if(Math.abs(u)<1.5&&q>-R)return hit(MFK.s,MFK.c,q+R)}   // no cars in the lobby
 if(x>1500&&x<2400&&z<0)return;if(x>1500){const [u,v]=BATH.to(x,z),r=BATH.rect;if(u<r[0]+3+R)return hit(1,0,r[0]+3+R-u);if(u>r[1]-3-R)return hit(-1,0,u-r[1]+3+R);if(v<r[2]+3+R)return hit(0,1,r[2]+3+R-v);if(v>r[3]-3-R)return hit(0,-1,v-r[3]+3+R)}else{const [e,n]=inv(x,z),EX=.8829,EZ=-.4695,NX=-.4695,NZ=-.8829,west=OBLIK.west(e,n,RIM[0]);if((e<west+R||e>RIM[1]-R||n>RIM[3]-R)){if(MAL.free(e,n,R)){for(const o of near(x,z))if(wallOf(o,x,z,R,hit))return;return}
   if(e<west-4||e>RIM[1]+4||n>RIM[3]+4){const w=(a,b,deep)=>hit(a*EX+b*NX,a*EZ+b*NZ,deep),z0=MAL.zone;if(e>z0[0]-6&&e<z0[1]+6&&n>z0[2]-6&&n<z0[3]+6&&!((MAL.close(e,n)?.[0]??99)<MAL.W-R)||n>2300){if(e<z0[0]+R)return w(1,0,z0[0]+R-e);if(e>z0[1]-R)return w(-1,0,e-z0[1]+R);if(n>z0[3]-R)return w(0,-1,n-z0[3]+R);return w(0,1,z0[2]+R-n)}
    if(MAL.yard(e,n,-5)&&(MAL.close(e,n)?.[0]??99)>MAL.W-R){const q=SAMA.area;if(e<q[0]+R)return w(1,0,q[0]+R-e);if(e>q[1]-R)return w(-1,0,e-q[1]+R);if(n<q[2]+R)return w(0,1,q[2]+R-n);return w(0,-1,Math.max(.01,n-q[3]+R))}const o=MAL.close(e,n);if(!o||o[0]<.01)return;const [d,s]=MAL.on(e,n),deep=Math.abs(d)<150&&Math.abs(s)<60?Math.abs(s)-4.5+R:o[0]-MAL.W+R;return w((o[1]-e)/o[0],(o[2]-n)/o[0],Math.max(.01,deep))}}
  if(west<RIM[0]&&e<RIM[0]){const P=OBLIK.P;if(n<P[1]+R)return hit(NX,NZ,P[1]+R-n);if(n>P[2]-R)return hit(-NX,-NZ,n-P[2]+R)}
  if(e<west+R)return hit(EX,EZ,west+R-e);if(e>RIM[1]-R)return hit(-EX,-EZ,e-RIM[1]+R);if(n<RIM[2]+R)return hit(NX,NZ,RIM[2]+R-n);if(n>RIM[3]-R)return hit(-NX,-NZ,n-RIM[3]+R);
  const q=railway.touch(x,z,R,railway.carY);if(q)return hit(...q);}
 for(const o of near(x,z))if(wallOf(o,x,z,R,hit))return;
 if(x>box0[0]-R&&x<box0[1]+R&&z>box0[2]-R&&z<box0[3]+R){
  if(water_.free||water_.jeep){const a=x-isle[0],b=z-isle[1],l=Math.hypot(a,b)||1;if(l<isle[2]+R)hit(a/l,b/l,isle[2]+R-l);for(const [s,w] of [[span,1.05],[jetty,1.05],[arch,1.05]]){const [[A,B],[C,D]]=s,u=C-A,v=D-B,t=Math.max(0,Math.min(1,((x-A)*u+(z-B)*v)/(u*u+v*v))),p=x-A-u*t,q=z-B-v*t,e=Math.hypot(p,q)||1;if(e<w+R)hit(p/e,q/e,w+R-e);}return;}
  const w=inWater(x,z),[q,px,pz]=shore(x,z);if(w||q<R){const k=(w?-1:1)/(q||1);hit((x-px)*k,(z-pz)*k,w?q+R:R-q);}}
}

const greens=['#ffffff','#e6f0c8','#cfe0b0','#d9cf8a','#f0c867','#e8a95a'].map(c=>new T.Color(c)),cards=[...vegetation].map(m=>{const c=m.clone();c.map=m.map;c.color.set('#c9d2bd');return c;});

/* ---------- streets ---------- */
const roads=[];
function ribbon(pts,w,m,y){  // one mitred strip, cut into chunk-sized pieces
 const side=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],n=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l]},d1=i?n([p[0]-a[0],p[1]-a[1]]):null,d2=i<pts.length-1?n([b[0]-p[0],b[1]-p[1]]):null,d=n([(d1?.[0]||0)+(d2?.[0]||0),(d1?.[1]||0)+(d2?.[1]||0)]),k=d1&&d2?1/Math.max(.55,d[0]*d1[0]+d[1]*d1[1]):1;return [-d[1]*k,d[0]*k];});
 for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/60));
  for(let j=0;j<n;j++){const pos=[],uv=[];for(const t of [j/n,(j+1)/n]){const x=ax+(bx-ax)*t,z=az+(bz-az)*t,sx=side[i][0]+(side[i+1][0]-side[i][0])*t,sz=side[i][1]+(side[i+1][1]-side[i][1])*t;for(const k of [-1,1]){pos.push(x+sx*k*w/2,y,z+sz*k*w/2);uv.push(k*.5+.5,t);}}
   const c=chunkAt((pos[0]+pos[6])/2,(pos[2]+pos[8])/2);let q=(c.strips||=new Map()).get(m);if(!q)c.strips.set(m,q={p:[],u:[],i:[]});const o=q.p.length/3;q.p.push(...pos);q.u.push(...uv);q.i.push(o,o+1,o+2,o+1,o+3,o+2);}}
}
// smooth the corners of a polyline
const soft=(pts)=>{const o=[pts[0]];for(let i=1;i<pts.length-1;i++){const [a,b]=pts[i-1],[c,d]=pts[i],[e,f]=pts[i+1],l1=Math.hypot(c-a,d-b),l2=Math.hypot(e-c,f-d),r1=Math.min(.4,7/l1),r2=Math.min(.4,7/l2),p=[c+(a-c)*r1,d+(b-d)*r1],q=[c+(e-c)*r2,d+(f-d)*r2];for(let k=0;k<=4;k++){const t=k/4,u=1-t;o.push([u*u*p[0]+2*u*t*c+t*t*q[0],u*u*p[1]+2*u*t*d+t*t*q[1]]);}}o.push(pts.at(-1));return o;};
const paveGrey=pave;const shoulder=gritty('#7d7355',4,['#3b362e55','#a8a19055','#5b6b3a66']),dirt=gritty('#8a7554',4,['#4f402a55','#b7a27a55','#6c5a3c66']);
const streets={
 rud1:[line('@42,-128 @43,-150 213,-84 231,-62 267,-34 290,-16 450,111 493,146 502,158 509,195 505,214 502,218 468,259 412,326 382,368 264,459'),5.6,asphalt],
 kuz:[line('@-62,-128 106,-50 109,-29 111,-21 117,25 115,44 112,52'),5.2,asphalt],
 conn:[line('109,-31 145,-11 197,2 209,0 233,-11 248,-18 267,-34'),4.4,asphalt],
 chk:[line('-62,177 -52,147 -40,112 -29,56 -24,49 -18,46 112,52 137,56 173,71'),4.6,asphalt],
 gag:[line('-62,177 80,193 85,199 89,211 90,259 102,267 166,266'),4.6,asphalt],
 gag2:[line('80,193 96,191 134,181 188,153'),3.6,dirt],
 rud2:[line('@122,58 276,-113 312,-43'),4.6,asphalt],
 east:[line('290,-16 312,-43 366,-107 389,-135'),4.6,asphalt],
 ekat:[line('412,326 375,290 260,289 249,282 249,232 253,223 398,226 426,245 468,259'),4.4,asphalt],
 ekat2:[line('253,223 252,192 255,179 266,167 287,143'),3.8,dirt],
 rudW:[line('@-129,56 @-160,63 -215,-183 -277,-176 -485,-160 -517,-146 -553,-121 -595,-71 -712,106'),7,asphalt],rudE:[line('@129,56 181,-337 230,-373 271,-416 308,-463 389,-585'),6.6,asphalt],
 shore:[line('287,143 320.3,108.7'),1.8,dirt],shore2:[line('320.3,108.7 330,117.5 341,137 355,152 371,166 388,174 400,184 416,199 422,214 414,224 402,227'),1.8,dirt],
 foot:[line('233,-11 240,-6 257,20 269,37 282,51 290,65 299,74 305,84 310,91.7'),2,dirt],gaz:[line('299,74 298,47 299,36 302,28'),1.7,dirt],
 park:[line('298,48 312,52 330,54.5 350,56 358,62 363,72 367,84 371,97 375.5,108 378.6,113.6'),1.7,dirt]
};
for(const k in streets){const s=streets[k];s[0]=soft(s[0]);for(let i=0;i<s[0].length-1;i++)roads.push([...s[0][i],...s[0][i+1],s[1]]);}
// the settlement: town.js holds [class,paved,points,name]
const townRoads=[],dash=mat('#d9d6cb'),WID=[7.4,6,5.2,3.8,2.8,1.7,8],gravel=gritty('#8d8779',3,['#3f3b3455','#c9c3b355','#6b665a66']);
TOWN.roads.forEach(([k,paved,p,name])=>{const pts=soft(p.map(q=>conv(...q))),w=WID[k];townRoads.push([k,pts,w,name,paved]);for(let j=0;j<pts.length-1;j++)roads.push([...pts[j],...pts[j+1],w]);});
for(const k of ['rudW','rudE','east','rud1']){const s=streets[k];townRoads.push([k[0]==='r'&&k!=='rud1'?0:2,s[0],s[1],k,1]);}
// Asphalt, shoulders, dirt, paths and markings: cut against each other beforehand (town_ground.py), so nothing lies on anything else.
// Record: chunk i,j, material, number of rings; each ring: number of points, then points in half-centimetres from the corner of the chunk.
{const raw=Uint8Array.from(atob(TOWN.ground),c=>c.charCodeAt(0)),v=new DataView(raw.buffer),kinds=[[asphalt,.045],[gravel,.026],[shoulder,.024],[dirt,.034],[paveGrey,.036],[dash,.06]];let q=0;TOWN.ground=null;
 while(q<raw.length){const i=v.getInt8(q),j=v.getInt8(q+1),[m,y]=kinds[raw[q+2]],n=raw[q+3],rings=[];q+=4;for(let r=0;r<n;r++){const c=v.getUint16(q,true),o=[];q+=2;for(let k=0;k<c;k++,q+=4)o.push(new T.Vector2(i*SIZE+v.getUint16(q,true)/200,j*SIZE+v.getUint16(q+2,true)/200));rings.push(o);}
  const area=T.ShapeUtils.area,ccw=r=>area(r)<0?r.reverse():r;ccw(rings[0]);for(let k=1;k<n;k++)ccw(rings[k]).reverse();const f=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),c=chunkAt((i+.5)*SIZE,(j+.5)*SIZE);let b=(c.strips||=new Map()).get(m);if(!b)c.strips.set(m,b={p:[],u:[],i:[]});const o=b.p.length/3;
  for(const r of rings)for(const p of r){b.p.push(p.x,y,p.y);b.u.push(p.x/3.2,p.y/3.2);}for(const [a,e,d] of f)b.i.push(o+a,o+d,o+e);}}
LAND.ways(townRoads,roads);SAMA.place(conv);MESTA.place(conv);for(const [w,name,p] of [...MAL.ways,...SAMA.ways]){const q=p.map(v=>conv(...v));townRoads.push([name?0:3,q,w,name,1]);for(let i=0;i<q.length-1;i++)roads.push([...q[i],...q[i+1],w]);}
const base=[[-130,56,130,56,7.5],[-62,56,-62,-130,6],[42,56,42,-130,5.5]],all=roads.concat(base),RC=40,rgrid=new Map();
for(const o of all){const x0=Math.floor((Math.min(o[0],o[2])-70)/RC),x1=Math.floor((Math.max(o[0],o[2])+70)/RC),z0=Math.floor((Math.min(o[1],o[3])-70)/RC),z1=Math.floor((Math.max(o[1],o[3])+70)/RC);for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=i*4096+j;(rgrid.get(k)||rgrid.set(k,[]).get(k)).push(o);}}
function nearRoad(x,z,min=0){let q=1e9,o=null;for(const s of rgrid.get(Math.floor(x/RC)*4096+Math.floor(z/RC))||none){const [a,b,c,d,w]=s;if(w<min)continue;const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),e=Math.hypot(x-a-u*t,z-b-v*t)-w/2;if(e<q){q=e;o=[e,a+u*t,b+v*t,w];}}return o;}
const roadDist=(x,z)=>nearRoad(x,z)?.[0]??1e9;


/* ---------- houses ---------- */
const wallM=boards('#d8d2c6'),brickM=masonry('#c9a08c','#8a7a6a70',.4),roofM=sheet('#c8ccd0'),fenceM=sheet('#c4c8c4'),plain=mat('white'),white='#e9e4d8',brown='#5a3d28';
const C=s=>new T.Color(s),walls=['#a07048','#b39b74','#8fa0a6','#c8b98e','#d9d0bd','#7f8f6c','#b7866a'].map(C),bricks=['#b06a50','#c98a68','#a85a48','#d8c2a4'].map(C),roofs=['#6d7f8f','#7b3530','#3f6b48','#7c4a34','#59636c','#9aa3a8'].map(C),fences=['#5d6d62','#7a4a38','#4e6a58','#8b8f90','#6a4b33'].map(C),W=C(white),B=C(brown),G=C('#8b8478');
const houses=[],pick=a=>a[rand()*a.length|0];
function frame(ox,oz,ry){const c=Math.cos(ry),s=Math.sin(ry);return (g,m,x,y,z,sx,sy,sz,col=null,a=0,rx=0,rz=0)=>put(g,m,ox+x*c+z*s,y,oz-x*s+z*c,sx,sy,sz,ry+a,rx,rz,col);}
function house(x,z,ry,big=rand()<.35){
 const w=7+rand()*4,d=6+rand()*3,h=big?5.4+rand()*.6:2.9+rand()*.5,hi=2+rand()*1.4,isBrick=rand()<.4,m=isBrick?brickM:wallM,col=pick(isBrick?bricks:walls),rc=pick(roofs),f=frame(x,z,ry);
 f(unit,m,0,h/2,0,w,h,d,col);f(unit,plain,0,.22,0,w+.14,.44,d+.14,G);f(prism,m,0,h,0,w,hi,d,col);
 const tilt=Math.atan2(hi,d/2),len=Math.hypot(hi,d/2)+.55;for(const k of [-1,1])f(unit,roofM,0,h+hi/2-.12,k*(d/4+.12),w+.9,.12,len,rc,0,k*tilt);
 f(unit,brickM,w*.24,h+hi*.75,-d*.12,.55,1.5,.55,bricks[2]);
 const win=(u,y,v,a)=>{f(unit,plain,u,y,v,...(a?[.08,1.45,1.3]:[1.3,1.45,.08]),W);f(unit,glass,u+(a?Math.sign(u)*.03:0),y,v+(a?0:Math.sign(v)*.03),...(a?[.08,1.2,1.05]:[1.05,1.2,.08]));f(unit,plain,u+(a?Math.sign(u)*.05:0),y,v+(a?0:Math.sign(v)*.05),...(a?[.07,1.2,.07]:[.07,1.2,.07]),W);};
 for(let l=0;l<(big?2:1);l++){const y=1.65+l*2.7;for(const u of [-.32,.32])win(u*w,y,d/2+.02);win(-.28*w,y,-d/2-.02);win(.28*w,y,-d/2-.02);for(const k of [-1,1])win(k*(w/2+.02),y,-.12*d,1);if(l)win(0,y,d/2+.02);}
 win(0,0+h+hi*.33,0-0+d*0,0);for(const k of [-1,1])f(unit,glass,k*(w/2+.02),h+hi*.36,0,.06,.8,.75);
 f(unit,plain,0,1.2,d/2+.05,1,2.05,.08,B);f(unit,plain,0,.16,d/2+.75,2.1,.32,1.4,G);f(unit,roofM,0,2.6,d/2+.75,2.4,.08,1.7,rc,0,.16);for(const k of [-.95,.95])f(unit,plain,k,1.35,d/2+1.4,.1,2.4,.1,W);
 solid(x,z,w+.1,d+.1,ry,h+hi);houses.push([x,z,ry,w,d]);
}
const nearSolid=(x,z,m)=>inside(x,z,m,1),garden=[],lotCars=[];                                                    // places where no trees may grow
/* ---------- «Фазенда»: greenhouses, nursery and fields east of the road, the red shop across it. Plan traced from the satellite picture,
   looks after the street panorama of 2026. q runs along the road to the pond, s across it (road axis s=0, фазенда s>0) ---------- */
{const film=mat('#aab6b0',{roughness:.4}),pane=mat('#7e9489',{roughness:.3,metalness:.1}),rib=C('#8f9a94'),black=gritty('#3a3c40',4,['#23252955','#6a6d7255','#50535833']);
 const [ux,uz]=(()=>{const [a,b]=conv(290,-16),[c,d]=conv(450,111),l=Math.hypot(c-a,d-b);return[(c-a)/l,(d-b)/l]})(),al=Math.atan2(ux,uz),ry=al-Math.PI/2;   // frame x = along the road, z = away from it
 const o=conv(306,-3),at=(q,s)=>[o[0]+ux*q-uz*s,o[1]+uz*q+ux*s],fr=(q,s,a=0)=>frame(...at(q,s),ry+a),wall=(q,s,lq,ls,h)=>solid(...at(q,s),lq,ls,ry,h);
 const bed=(q,s,lq,ls,m,k=0)=>{const g=new T.PlaneGeometry(lq,ls);g.rotateX(-Math.PI/2);g.rotateY(ry);const [x,z]=at(q,s);g.translate(x,.014+k*.0005,z);own(g,m,x,z);};
 const greenhouse=(q,s,len,w,h,hi,side=true)=>{const f=fr(q,s);f(unit,pane,0,h/2,0,len,h,w);f(barrel,film,0,h-.02,0,w+.14,hi*2,len+.1,null,Math.PI/2);wall(q,s,len,w,h+hi);
  const n=Math.round(len/3.2);for(let i=0;i<=n;i++){const u=-len/2+len*i/n;f(barrel,plain,u,h-.02,0,w+.24,hi*2+.1,.09,rib,Math.PI/2);if(!FAST&&side)for(const k of [-1,1])f(unit,plain,u,h/2,k*(w/2+.02),.09,h,.06,rib);}
  for(const k of [-1,1]){f(unit,plain,0,.18,k*(w/2+.03),len,.36,.1,G);f(unit,plain,0,h,k*(w/2+.03),len,.1,.08,rib);f(unit,plain,k*(len/2+.03),1,0,.06,2,1.1,C('#5f7269'));}
  if(side)for(let u=-len/2+5;u<len/2-3;u+=9.6)f(unit,film,u,h-.35,-(w/2+.4),2.6,.06,1,null,0,.55);};
 greenhouse(24,12.4,33,7.6,1.9,1.9);                                   // the one seen over the fence
 for(let i=0;i<3;i++)greenhouse(21.5,21.6+i*7.1,33,7,2.4,1.5,false);     // the glazed block of three spans
 greenhouse(51.4,45.6,104,9.6,2.2,2.5);greenhouse(28,63.4,56,10.4,2.2,2.4);
 const barn=(q,s,lq,ls,h,roof,m=wallM,col=walls[3])=>{const f=fr(q,s,lq<ls?Math.PI/2:0),L=Math.max(lq,ls),D=Math.min(lq,ls),hi=D*.2,t=Math.atan2(hi,D/2),l=Math.hypot(hi,D/2)+.4;f(unit,m,0,h/2,0,L,h,D,col);f(prism,m,0,h,0,L,hi,D,col);for(const k of [-1,1])f(unit,roofM,0,h+hi/2-.05,k*(D/4+.1),L+.7,.1,l,roof,0,k*t);wall(q,s,lq,ls,h+hi);f(unit,plain,0,1.1,D/2+.04,1.8,2.2,.07,B);};
 barn(-9.5,49,12,9,3,C('#6b4a40'));barn(-11,68,4.6,30,2.8,C('#c9ced2'),wallM,walls[4]);barn(16,94,32,15,4.2,C('#7d5340'),brickM,bricks[3]);
 // nursery beds: pots on black cloth by the fence, rows of shrubs, dark firs, ploughed soil
 const soils=['#6b5138','#7b6244','#59442f','#6f7346'].map(c=>gritty(c,6,['#2e211455','#a78b6455','#5a6b3355']));
 bed(61,16,26,15,black);bed(61,31.5,26,13,soils[0]);bed(90,23,26,27,soils[2]);bed(76,69,42,24,soils[1]);bed(135,24,60,34,soils[3]);bed(130,66,70,46,soils[3],1);
 const gold=[C('#d8c24a'),C('#b7c24f'),C('#a9563f'),null,null];
 for(let r=0;r<4;r++)for(let i=0;i<(FAST?9:20);i++){const [x,z]=at(49+i*(FAST?2.7:1.25),10.4+r*3.1+(rand()-.5)*.5);put(bushGeo,hosta,x,.3,z,.95,.8,.95,rand()*6,0,0,gold[(r+(i>>3))%5]);}
 for(let r=0;r<4;r++)for(let i=0;i<(FAST?7:15);i++){const [x,z]=at(50+i*(FAST?3.5:1.7),27+r*3);put(bushGeo,bush,x,.35,z,1.1,1,1.1,rand()*6);}
 for(let r=0;r<6;r++)for(let i=0;i<(FAST?5:9);i++){const [x,z]=at(79+i*(FAST?5:2.8)+rand()*.5,12+r*4.4),h=1.7+rand()*.9;put(spruceGeo,needles,x,0,z,h*1.1,h,h*1.1,rand()*6,0,0,C('#b9d2d6'));}
 for(let r=0;r<7;r++)for(let i=0;i<(FAST?9:22);i++){const [x,z]=at(57+i*(FAST?4.4:1.8),59+r*3.3);put(bushGeo,hosta,x,.2,z,.7,.55,.7,rand()*6);}
 for(const [q,s,h] of [[46,18,6.4],[48.5,21,7.2],[45.2,24,5.6],[74.6,17,6],[75.6,21,6.6],[75,26,5.4]]){const [x,z]=at(q,s);put(cyl,trunk,x,h*.4,z,h*.035,h*.8,h*.035);put(spruceGeo,needles,x,0,z,h,h,h,rand()*6);solid(x,z,.5,.5,0,h*.3);}
 {const f=fr(58,18.5),net=mat('#2f8f78',{side:T.DoubleSide,roughness:1});f(unit,net,-3,1.9,0,7,.03,2.6,null,0,.18);f(unit,net,4.5,1.8,.6,4,.03,2.2,null,0,-.2);for(const u of [-6.4,.4,2.6,6.4])f(unit,plain,u,1,0,.07,2,.07,C('#3f6b58'));}
 // the fence of the фазенда: red pipe frames with a wire mesh, silver points on the posts
 {const mesh=tex(128,128,g=>{g.clearRect(0,0,128,128);g.strokeStyle='#aeb4b6';g.lineWidth=5;for(const k of [-128,-64,0,64,128,192])for(const d of [1,-1]){g.beginPath();g.moveTo(k,d>0?0:128);g.lineTo(k+128,d>0?128:0);g.stroke();}});mesh.wrapS=mesh.wrapT=T.RepeatWrapping;mesh.repeat.set(12,6);
  const wire=new T.MeshStandardMaterial({map:mesh,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,roughness:.8}),red=C('#a33a2b'),tip=C('#c4c8cb'),l=2.8,run=(q0,s0,q1,s1)=>{const L=Math.hypot(q1-q0,s1-s0),n=Math.round(L/l),d=L/n,a=Math.atan2(-(s1-s0),q1-q0);
   for(let i=0;i<=n;i++){const q=q0+(q1-q0)*i/n,s=s0+(s1-s0)*i/n,f=fr(q,s,a);f(cyl,plain,0,.85,0,.1,1.7,.1,red);f(cone4,plain,0,1.78,0,.17,.2,.17,tip);if(i===n)break;
    f(plane,wire,d/2,.86,0,d-.3,1.2,1);for(const y of [.26,1.46])f(unit,plain,d/2,y,0,d-.24,.05,.04,red);if(!FAST)for(const u of [.14,d-.14])f(unit,plain,u,.86,0,.04,1.2,.04,red);}
   const f=at((q0+q1)/2,(s0+s1)/2);solid(...f,L,.16,ry+a,1.6);};
  run(6,5.9,172,5.9);run(6,5.9,6,16);}
 // the red shop before the park: two floors, a low gable with arched windows towards the pond, paved lot with red stripes
 {const f=frame(...at(-2.6,-20.2),ry+Math.PI*0),w=20,d=17,h=6.6,wallR=surfaced(256,(g,k)=>{g.fillStyle='#762a22';g.fillRect(0,0,k,k);for(let i=0;i<1500;i++){g.fillStyle=i%2?'#a03a2e33':'#6d1d1833';g.fillRect(rand()*k,rand()*k,2+rand()*5,1+rand()*3);}},5),cream=C('#e3dccb'),band=C('#c9beb0');
  f(unit,wallR,0,h/2,0,w,h,d);f(prism,wallR,0,h,0,w,2.1,d);{const t=Math.atan2(2.1,d/2),l=Math.hypot(2.1,d/2)+.5;for(const k of [-1,1])f(unit,roofM,0,h+1.05,k*(d/4+.1),w+.7,.12,l,C('#8b9299'),0,k*t);}
  f(unit,plain,0,.3,0,w+.12,.6,d+.12,C('#7d776e'));f(unit,plain,0,3.55,0,w+.1,.18,d+.1,band);
  // the side of the road (z>0): ground floor with bars, five windows above, a grey canopy over the steps
  const frontWin=(u,y,k,bars)=>{f(unit,plain,u,y,d/2+.03,k+.3,1.95,.08,cream);f(unit,plain,u,y+1,d/2+.05,k+.55,.2,.12,cream);f(unit,glass,u,y,d/2+.06,k,1.6,.08);if(bars)for(let i=0;i<6;i++)f(unit,plain,u+(i-2.5)*k/6,y,d/2+.12,.03,1.6,.03,cream);f(unit,plain,u,y+.25,d/2+.11,k,.05,.03,cream);f(unit,plain,u,y,d/2+.11,.05,1.6,.03,cream);};
  for(const u of [-8.3,-5.7,-3.1,-.5]){frontWin(u,1.95,1.5,1);frontWin(u,5,1.5,0);}frontWin(3.9,5,.95,0);frontWin(7.6,5,1.1,0);frontWin(7.6,1.95,1.1,1);
  // grey pipes at the corners, a stone foot
  for(const u of [-w/2+.1,w/2-.1]){f(cyl,plain,u,h/2,d/2+.16,.16,h,.16,C('#8d9398'));f(cone4,plain,u,h+.05,d/2+.2,.45,.35,.45,C('#8d9398'),0,Math.PI);}f(unit,concrete,0,.32,d/2+.05,w+.06,.64,.08);
  for(const u of [-7.5,-4.5,-1.5,1.5,4.5,7.5])for(const y of [1.9,5]){f(unit,plain,u,y,-d/2-.03,1.25,1.65,.08,cream);f(unit,glass,u,y,-d/2-.06,1,1.4,.08);f(unit,plain,u,y,-d/2-.11,.05,1.4,.03,cream);}   // the back is on no picture: plain windows
  // the far end: a pair of narrow arched windows upstairs, a vent under the roof
  for(const v of [-.65,.65]){f(unit,plain,-w/2-.03,4.8,v,.08,1.8,1.05,cream);f(disc,plain,-w/2-.08,5.7,v,1.05,1.05,1,cream,-Math.PI/2);f(unit,glass,-w/2-.07,4.8,v,.08,1.6,.75);f(disc,glass,-w/2-.1,5.6,v,.75,.75,1,null,-Math.PI/2);}f(unit,plain,-w/2-.05,7.1,2.6,.1,.95,.6,C('#d9d9d4'));
  f(unit,plain,4.6,1.3,d/2+.05,1.3,2.3,.1,C('#2e2f33'));f(barrel,plain,4.6,2.75,d/2+.8,2.8,1.3,1.6,C('#6d747a'));f(unit,plain,4.6,.16,d/2+1.1,4.2,.32,2.2,G);f(unit,plain,-3,3.1,d/2+.08,11,.75,.1,C('#b3231d'));
  // the end towards the pond (x>0)
  // three arched windows upstairs and three narrow ones below, all at the back half; a sign near the corner; the slab over the way to the cellar
  for(const v of [-6.4,-3.7,-1]){f(unit,plain,w/2+.03,4.85,v,.08,1.7,1.2,cream);f(disc,plain,w/2+.08,5.7,v,1.2,1.2,1,cream,Math.PI/2);f(unit,glass,w/2+.07,4.85,v,.08,1.5,.9);f(disc,glass,w/2+.1,5.6,v,.9,.9,1,null,Math.PI/2);f(unit,plain,w/2+.12,5.6,v,.03,.06,.95,cream);f(unit,plain,w/2+.12,5.05,v,.03,1.9,.06,cream);f(unit,plain,w/2+.03,1.9,v,.08,1.85,1,cream);f(unit,glass,w/2+.06,1.9,v,.08,1.6,.72);f(unit,plain,w/2+.12,1.9,v,.03,1.6,.05,cream);}
  f(unit,plain,w/2+.08,3.05,4.6,.1,.8,5.2,C('#b3231d'));f(unit,concrete,w/2+1.5,.5,-3.2,2.9,.14,4.4,null,0,0,-.28);f(unit,concrete,w/2+.5,.42,-3.2,.9,.84,4.2);wall(-2.6+w/2+1.3,-23.4,2.5,4.4,.9);
  {const [x,z]=at(-5.6,-20.2+d/2+.16);board('МАГАЗИН',x,3.1,z,ry,5,.62,null);}
  wall(-2.6,-20.2,w+.1,d+.1,9);wall(2,-20.2+d/2+1.1,4.2,2.2,.5);
  const lot=paving(48,9);lot.color.set('#b9b5ad');const [x,z]=at(5,-7.3),g=new T.PlaneGeometry(46,8.6);g.rotateX(-Math.PI/2);g.rotateY(ry);g.translate(x,.024,z);own(g,lot,x,z);
  for(let q=-16;q<27;q+=4.6){const s=fr(q,-7.4,.32);s(unit,rose,0,.005,0,.75,.05,8.2);}
  // the little shop of wooden slats beside it: a wide slanting cap, a light shop window with a hatch
  {const k=fr(-16.5,-13.2),slat=C('#74492f'),slot=C('#5b3820'),W=4.4,D=2.8;k(unit,plain,0,1.4,0,W-.1,2.8,D-.1,slot);for(let i=0;i<13;i++){const y=.12+i*.215;for(const u of [-1,1]){k(unit,plain,u*(W/2-.28),y,D/2,.56,.15,.08,slat);k(unit,plain,u*W/2,y,0,.08,.15,D,slat);}k(unit,plain,0,y,-D/2,W,.15,.08,slat);if(i<4)k(unit,plain,0,y,D/2,W,.15,.08,slat);}
   for(let i=0;i<4;i++){const y=2.86+i*.19;k(unit,plain,-.15,y,D/2+.5,W+1.3,.13,.08,slat);for(const u of [-1,1])k(unit,plain,-.15+u*(W/2+.65),y,.2,.08,.13,D+.6,slat);}k(unit,roofM,-.15,3.55,.2,W+1.4,.1,D+.8,C('#6f7478'));k(unit,plain,-.15,2.84,.2,W+1.2,.06,D+.6,C('#e6e3da'));
   k(unit,plain,0,1.8,D/2+.02,3.3,1.9,.08,C('#f0f0ec'));k(unit,plain,0,1.55,D/2+.06,3.1,1.25,.05,C('#23282b'));k(unit,plain,0,1.6,D/2+.1,1,1.1,.05,C('#f0f0ec'));k(unit,glass,0,1.75,D/2+.13,.8,.6,.04);k(unit,plain,-.5,2.45,D/2+.1,2.1,.4,.05,C('#d3b26a'));k(unit,plain,0,.86,D/2+.16,3.4,.06,.34,C('#e6e3da'));for(const u of [-1.05,1.05])for(let i=0;i<4;i++)k(unit,plain,u,1.95-i*.2,D/2+.1,.6,.03,.02,C('#cfd4d2'));
   const [x,z]=at(-16.65,-13.2+D/2+.64);board('ЛАВКА',x,3.16,z,ry,2.6,.5,null);wall(-16.5,-13.2,W,D,3.4);LAVKI.shop=at(-16.5,-13.2+D/2+1.2);LAVKI.red=at(2,-8.9);}
  for(const [q,c] of [[-9.5,'#8d9296'],[1.5,'#2b3a4a'],[-4,'#e8e8e4']]){const [x,z]=at(q,-9.4);lotCars.push([x,z,al+Math.PI/2+.32,c]);}
  garden.push([...at(-2,-20),17],[...at(-10,-8),9],[...at(4,-8),9],[...at(18,-8),9]);}
 // young firs along the road before the meadow, as in the panorama
 for(let q=31;q<74;q+=5.4){const [x,z]=at(q+rand()*1.6,-6.4-rand()*1.4),h=1.5+rand()*1.1;put(spruceGeo,needles,x,0,z,h*1.35,h,h*1.35,rand()*6);}
 {const [x,z]=at(17,-12.5);for(let i=0;i<6;i++)put(bushGeo,bush,x+(rand()-.5)*5,.9,z+(rand()-.5)*5,2.8,2.3,2.8,rand()*6);}
 for(let q=0;q<180;q+=12)for(let s=10;s<104;s+=12)garden.push([...at(q,s),9]);
}
/* ---------- МФК: the solid outline from the map; the facade is built in campus.js ---------- */
const mfk={x:-15.45-MFK.s*3.4,z:100.9-MFK.c*3.4,ry:MFK.RY,w:27.4,d:MFK.D,h:9.8};for(const [u0,q0,u1,q1,h,top] of MFK.solids){const [x,z]=MFK.at((u0+u1)/2,(q0+q1)/2,top);solid(x,z,Math.max(.2,u1-u0),Math.max(.2,q1-q0),MFK.RY,h)}for(const [u,q,w,d,h,top] of MFK.things){const [x,z]=MFK.at(u,q,top);solid(x,z,w,d,MFK.RY,h)}
// its fence: 5 m round the walls, a wicket before the door; [u0,v0,u1,v1] in the frame of the facade (v>0 towards the street)
mfk.fence=[[-18.7,5,-1.6,5],[1.6,5,18.7,5],[-18.7,5,-18.7,-55],[18.7,5,18.7,-55],[-18.7,-55,18.7,-55]];{const c=Math.cos(mfk.ry),s=Math.sin(mfk.ry),d=mfk.d/2;for(const [a,b,e,f] of mfk.fence){const u=(a+e)/2,v=(b+f)/2+d;solid(mfk.x+u*c+v*s,mfk.z-u*s+v*c,Math.max(.16,Math.abs(e-a)),Math.max(.16,Math.abs(f-b)),mfk.ry,1.7);}}for(const [u,v,w,d,h] of STOL.solids)solid(...STOL.at(u,v),w,d,0,h);for(const q of HALLS.solids())solid(...q);garden.push([-15,101,30],[-6,70,17],[-18,68,14]);

/* ---------- pond: water, banks, reeds ---------- */
const uni={uTime:{value:0},uRefl:{value:null},uMat:{value:new T.Matrix4()},uHas:{value:0},uIce:WORLD.ice,uDay:WORLD.day};
{const n=128,d=new Uint8Array(n*n*4),w=Array.from({length:14},()=>[(rand()*13-6|0)||1,(rand()*13-6|0)||2,rand()*6.3]),H=(x,y)=>w.reduce((s,[a,b,f])=>s+Math.sin((a*x+b*y)*Math.PI*2/n+f)/(1+Math.hypot(a,b)*.3),0)*.6;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;d[k]=128+(H(x-1,y)-H(x+1,y))*45;d[k+1]=128+(H(x,y-1)-H(x,y+1))*45;d[k+2]=255;d[k+3]=255;}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;uni.uWave={value:t};}
const water=mat('#1c302b',{roughness:.5});
water.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 uMat;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vW=wq.xyz;vR=uMat*wq;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform float uTime,uHas,uIce,uDay;uniform sampler2D uRefl,uWave;').replace('#include <output_fragment>',`
 vec2 n1=texture2D(uWave,vW.xz*.11+uTime*vec2(.012,.007)).xy-.5,n2=texture2D(uWave,vW.xz*.31-uTime*vec2(.016,.021)).xy-.5,rp=n1*.7+n2*.45;
 vec3 vd=normalize(cameraPosition-vW);float fr=.1+.85*pow(1.-max(vd.y,0.),2.4);
 vec3 rd=reflect(-vd,normalize(vec3(rp.x*.22,1.,rp.y*.22)));
 vec3 skyc=mix(vec3(.86,.75,.58),vec3(.2,.36,.56),smoothstep(0.,.55,rd.y)),wood=vec3(.075,.1,.035)*(.75+.8*texture2D(uWave,vec2(atan(rd.x,rd.z)*1.6,rd.y*.6)).x);
 vec3 mir=mix(wood,skyc,smoothstep(.07,.2,rd.y+rp.x*.12));
 mir*=uDay;if(uHas>.5){vec2 q=vR.xy/vR.w+rp*.035;mir=texture2D(uRefl,clamp(q,.002,.998)).rgb;}
 outgoingLight=mix((vec3(.022,.042,.032)+rp.x*.02)*uDay,mir,fr);
 if(uIce>.5){vec2 a=texture2D(uWave,vW.xz*.045).xy-.5,b=texture2D(uWave,vW.xz*.13+a*.4).xy-.5,c=texture2D(uWave,vW.xz*.021).xy-.5;float crack=smoothstep(.02,.0,abs(b.x+a.y*.5))*smoothstep(.0,.16,abs(a.x)),snow=smoothstep(-.03,.14,c.x+b.y*.45);vec3 ice=mix(vec3(.2,.33,.4),vec3(.33,.47,.54),clamp(.5+a.x*1.8,0.,1.))+crack*.22;outgoingLight=mix(mix(ice,vec3(.6,.7,.78),fr*.35),vec3(.72,.77,.84),snow*.85)*uDay;}
 #include <output_fragment>`);};water.customProgramCacheKey=()=>'mayak';
const flatShape=pts=>{const s=new T.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g;};
const cx=(box0[0]+box0[1])/2,cz=(box0[2]+box0[3])/2,lake=new T.Mesh(flatShape(pond),water);lake.position.y=.055;lake.userData.noCast=true;scene.add(lake);
// finely divided outline for the banks
const rim=[];for(let i=0;i<pond.length;i++){const [a,b]=pond[i],[c,d]=pond[(i+1)%pond.length],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/1.7));for(let k=0;k<n;k++)rim.push([a+(c-a)*k/n,b+(d-b)*k/n]);}
const turn=Math.sign(pond.reduce((s,[a,b],i)=>{const [c,d]=pond[(i+1)%pond.length];return s+a*d-c*b},0));
const out=rim.map(([x,z],i)=>{const [a,b]=rim[(i+rim.length-3)%rim.length],[c,d]=rim[(i+3)%rim.length],l=Math.hypot(c-a,d-b)||1;return[(d-b)/l*turn,-(c-a)/l*turn];});
{const pos=[],col=[],idx=[],n=rim.length,bands=[[-.7,.05,[.03,.04,.025]],[-.15,.075,[.085,.068,.04]],[.45,.06,[.09,.085,.037]],[1.7,.018,[.05,.075,.02]]];
 bands.forEach(([o,y,c],b)=>rim.forEach(([x,z],i)=>{const q=o*(b?1+.22*Math.sin(i*.8+b):1),v=.8+rand()*.4;pos.push(x+out[i][0]*q,y,z+out[i][1]*q);col.push(c[0]*v,c[1]*v,c[2]*v);}));
 for(let b=0;b<3;b++)for(let i=0;i<n;i++){const a=b*n+i,c=b*n+(i+1)%n;const up=(pos[c*3+2]-pos[a*3+2])*(pos[(a+n)*3]-pos[a*3])-(pos[c*3]-pos[a*3])*(pos[(a+n)*3+2]-pos[a*3+2])>0;up?idx.push(a,c,a+n,c,c+n,a+n):idx.push(a,a+n,c,c,a+n,c+n);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0);
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));o.userData.noCast=true;scene.add(o);lake.bank=o;}
// a clump of reeds is one geometry
const clump=(()=>{const pos=[],col=[],nor=[],blade=(x,z,h,lx,lz,w,c)=>{const a=rand()*3,dx=Math.cos(a)*w,dz=Math.sin(a)*w;pos.push(x-dx,0,z-dz,x+dx,0,z+dz,x+lx,h,z+lz);for(const k of [.55,.55,1.2])col.push(c[0]*k,c[1]*k,c[2]*k);nor.push(0,1,.3,0,1,.3,0,1,.3);};
 for(let i=0;i<34;i++){const x=(rand()-.5)*1.5,z=(rand()-.5)*1.1,h=.8+rand()*1.1;blade(x,z,h,(rand()-.5)*.5,(rand()-.5)*.5,.025,rand()<.6?[.2,.24,.07]:[.36,.3,.11]);if(i%6===0)for(let k=0;k<3;k++){const a=k*2.1,b=a+2.1,r=.035,y=h*.85;pos.push(x+Math.cos(a)*r,y,z+Math.sin(a)*r,x+Math.cos(b)*r,y,z+Math.sin(b)*r,x,y+.3,z);for(let q=0;q<3;q++){col.push(.1,.05,.025);nor.push(Math.cos(a),.2,Math.sin(a));}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g;})(),reedM=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}),padM=mat('#48702f',{side:T.DoubleSide}),rockM=concrete;
const clear=(x,z,r=2.6)=>{for(const s of [span,jetty]){const [t,v,L]=along(s,x,z);if(Math.abs(v)<r&&t*L>-r-2&&t*L<L+r)return false;}return true;};
rim.forEach(([x,z],i)=>{const patch=Math.sin(i*.09)+Math.sin(i*.23+2);if(clear(x,z,3)&&patch>-.3&&rand()<(FAST?.35:.75)){const q=(rand()-.7)*1.6;put(clump,reedM,x+out[i][0]*q,.03,z+out[i][1]*q,1,.75+rand()*.5,1,rand()*6);}
 if(patch<-.5&&rand()<.5)put(blob,rockM,x+out[i][0]*.3,.08,z+out[i][1]*.3,.4+rand()*.6,.3+rand()*.3,.4+rand()*.5,rand()*6);
 if(i%7===0&&patch>.5)for(let k=0;k<5;k++)put(disc,padM,x-out[i][0]*(1.4+rand()*2.4),.07,z-out[i][1]*(1.4+rand()*2.4),.35+rand()*.3,.35+rand()*.3,1,rand()*6,-Math.PI/2);});

/* ---------- islet, lighthouse, bridge, jetty ---------- */
const rockG=(()=>{const g=new T.IcosahedronGeometry(.62,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*Math.sin(p.getX(i)*9+p.getY(i)*5)*Math.cos(p.getZ(i)*8);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return g})();
const [ix,iz,ir]=isle,wm=mat('#eeeae0',{roughness:.7}),redM=mat('#6f2620',{roughness:.55}),plankM=boards('#8a7052'),lampM=new T.MeshBasicMaterial({color:'#ffe7a8'});
// After the photographs: a mound of pale boulders, a paved top with a low wooden fence, a stone-clad foot under a brown
// skirt roof, a tall white six-sided shaft with small blue windows, corbels, a brown rim, a glazed lantern.
{const paveM=mat('#a3978a'),brownM=mat('#7d5a43',{roughness:.8}),glassM=mat('#a9c0bd',{roughness:.2,metalness:.2}),blueM=mat('#263f9c',{roughness:.4}),boulder=mat('#cbc3b3'),wood=mat('#9a7b55'),y0=FLOOR,F=6;
 const [bx,bz]=span[0],face=Math.atan2(bx-ix,bz-iz);
 const deck=new T.CylinderGeometry(ir-.55,ir-.4,.1,30);own(deck,paveM,ix,iz).position.set(ix,y0-.05,iz);const core=new T.CylinderGeometry(ir-.6,ir-.1,y0,20);own(core,boulder,ix,iz).position.set(ix,y0/2-.08,iz);
 for(let ring=0;ring<3;ring++)for(let i=0;i<(FAST?17:26);i++){const a=(i+ring*.5)/(FAST?17:26)*TAU+rand()*.12,q=ir-.25+ring*.42+rand()*.2,h=[.52,.3,.08][ring],d=Math.abs(Math.atan2(Math.sin(a-face),Math.cos(a-face)));if(d<.36&&ring<1)continue;
  put(rockG,boulder,ix+Math.sin(a)*q,h,iz+Math.cos(a)*q,.65+rand()*.55,.5+rand()*.4,.6+rand()*.5,rand()*6,rand()-.5,rand()-.5,rand()<.3?C('#ffffff'):rand()<.5?C('#bdb3a4'):null);}
 for(let i=0;i<12;i++){const a=face+Math.PI+(i-5.5)*.42,q=ir+1.1;put(clump,reedM,ix+Math.sin(a)*q,.02,iz+Math.cos(a)*q,.9,.6+rand()*.4,.9,rand()*6);}
 // low fence round the edge, open towards the bridge
 {const n=26,R=ir-.66;for(let i=0;i<n;i++){const a=face+(i+.5)/n*TAU,d=Math.abs(Math.atan2(Math.sin(a-face),Math.cos(a-face)));if(d<.42)continue;const l=2*R*Math.sin(Math.PI/n)+.03,X=ix+Math.sin(a)*R,Z=iz+Math.cos(a)*R;put(unit,wood,X,y0+.46,Z,l,.07,.06,a);put(unit,wood,X,y0+.12,Z,l,.05,.05,a);for(const k of [-.33,0,.33])put(unit,wood,X+Math.cos(a)*k*l,y0+.27,Z-Math.sin(a)*k*l,.05,.42,.04,a);}}
 const L=(pts,m,seg=F)=>{const q=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg,face+Math.PI/F),flat=q.toNonIndexed();flat.computeVertexNormals();const o=own(flat,m,ix,iz,0,true);o.position.set(ix,y0,iz);return o;};
 const f=frame(ix,iz,face),inr=r=>r*Math.cos(Math.PI/F);
 L([[1.92,0],[1.92,.95]],boulder);
 for(let i=0;i<F;i++){const a=face+i*TAU/F,q=inr(1.92);for(let k=0;k<9;k++){const u=((k%3)-1)*.6+(rand()-.5)*.2,v=.2+(k/3|0)*.3;if(!i&&Math.abs(u)<.45&&k<9&&Math.abs(u)<.4)continue;put(unit,plain,ix+Math.sin(a)*q+Math.cos(a)*u,y0+v,iz+Math.cos(a)*q-Math.sin(a)*u,.42+rand()*.16,.2+rand()*.08,.05,a,0,(rand()-.5)*.3,pick([C('#8d7a66'),C('#a5957f'),C('#77706a'),C('#b7a890')]));}}
 L([[2.2,.9],[2.18,.97],[1.2,1.72]],brownM);
 f(unit,plain,0,y0+.42,inr(1.92)+.03,.62,.84,.08,C('#2b2622'));for(let k=-2;k<=2;k++)f(unit,plain,k*.13,y0+.42,inr(1.92)+.08,.02,.84,.02,C('#6f5a3a'));for(let k=0;k<4;k++)f(unit,plain,0,y0+.12+k*.22,inr(1.92)+.08,.62,.02,.02,C('#6f5a3a'));
 for(const s of [-1,1])f(unit,blueM,s*.72,y0+.5,inr(1.92)+.045,.24,.38,.06);
 L([[1.14,1.6],[1.06,3.2],[.72,8.1]],wm);
 for(const [a,y] of [[0,7],[1,5.4],[3,6.4],[4,4.4]]){const q=inr(1.14-(y-1.6)*.0646),A=face+a*TAU/F;put(unit,wm,ix+Math.sin(A)*q,y0+y,iz+Math.cos(A)*q,.3,.5,.05,A,-.064);put(unit,blueM,ix+Math.sin(A)*(q+.02),y0+y,iz+Math.cos(A)*(q+.02),.17,.36,.05,A,-.064);}
 L([[.72,8],[.8,8.12],[1.02,8.5],[1.02,8.78]],wm);for(let i=0;i<F;i++){const a=face+Math.PI/F+i*TAU/F;put(unit,wm,ix+Math.sin(a)*.92,y0+8.2,iz+Math.cos(a)*.92,.26,.55,.36,a);}
 L([[0,8.78],[1.22,8.78],[1.22,8.86],[0,8.88]],brownM,24);
 L([[.46,8.88],[.42,9.86]],glassM);const glow=L([[.15,9.1],[.15,9.6]],lampM);glow.userData.noCast=true;
 for(let i=0;i<F;i++){const a=face+Math.PI/F+i*TAU/F;put(unit,wm,ix+Math.sin(a)*.47,y0+9.36,iz+Math.cos(a)*.47,.13,1,.13,a);}
 L([[.72,9.84],[.7,9.9],[0,10.62]],mat('#8d8576',{roughness:.75}));
 solid(ix,iz,3.3,3.3,face,9);solid(ix,iz,3,3,face+.78,9);
}
// Both bridges after the photographs of the park: chequered steel plate, iron rails with thin bars, white paint coming off in rust.
const plateM=surfaced(256,(g,w)=>{g.fillStyle='#8a7f73';g.fillRect(0,0,w,w);for(let j=0;j<16;j++)for(let i=0;i<16;i++){g.save();g.translate((i+.5)*w/16,(j+.5)*w/16);g.rotate((i+j)%2?.79:-.79);g.fillStyle='#b3a899';g.fillRect(-6,-1.7,12,3.4);g.fillStyle='#4e443c';g.fillRect(-6,1.7,12,1.2);g.restore();}for(let i=0;i<34;i++){g.fillStyle=['#7a432833','#5b352333','#d8d0c433'][i%3];g.beginPath();g.ellipse(rand()*w,rand()*w,6+rand()*26,5+rand()*16,rand()*3,0,7);g.fill();}},1.5,{metalness:.35,roughness:.6}),
 railW=C('#dcd6ca'),rust=C('#7d3a2a'),girder=C('#6d3527');
function ironBridge([[ax,az],[bx,bz]],H,w,rail,n){const L=Math.hypot(bx-ax,bz-az),ry=Math.atan2(bx-ax,bz-az),px=Math.cos(ry),pz=-Math.sin(ry),at=t=>[ax+(bx-ax)*t,az+(bz-az)*t];
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,t=(t0+t1)/2,h0=H(t0),h1=H(t1),[x,z]=at(t),d=h1-h0,l=Math.hypot(L/n,d)+.02,rx=-Math.atan2(d,L/n),y=(h0+h1)/2,r0=rail(t0),r1=rail(t1),rd=h1+r1-h0-r0,rl=Math.hypot(L/n,rd)+.02,rr=-Math.atan2(rd,L/n);
  put(unit,plateM,x,y-.03,z,w*2,.06,l,ry,rx);
  for(const s of [-1,1]){const X=x+px*s*(w+.03),Z=z+pz*s*(w+.03);put(unit,plain,X,y-.13,Z,.07,.26,l,ry,rx,0,girder);
   put(cyl,plain,X,(h0+r0+h1+r1)/2,Z,.065,rl,.065,ry,rr+Math.PI/2,0,railW);if(r0+r1>.9)put(cyl,plain,X,y+(r0+r1)*.24,Z,.035,rl,.035,ry,(rr+rx)/2+Math.PI/2,0,railW);
   for(const q of FAST?[0]:[-.25,.25]){const u=t+q/n,[a,b]=at(u),r=rail(u);if(r>.14)put(cyl,plain,a+px*s*(w+.03),H(u)+r/2,b+pz*s*(w+.03),.028,r,.028,0,0,0,i%3?railW:rust);}
   if(i%4===0&&r0>.3){const [a,b]=at(t0);put(unit,plain,a+px*s*(w+.03),h0+r0/2,b+pz*s*(w+.03),.06,r0,.06,ry,0,0,rust);}}}}
ironBridge(span,hump,1,t=>.98*Math.min(1,Math.sin(Math.PI*Math.max(0,Math.min(1,t)))*1.25),FAST?14:22);
ironBridge(arch,ARCH,.95,t=>1.02,FAST?14:26);
for(const t of [.3,.7])for(const s of [-1,1]){const [[ax,az],[bx,bz]]=arch,ry=Math.atan2(bx-ax,bz-az);put(cyl,plain,ax+(bx-ax)*t+Math.cos(ry)*s*.8,.2,az+(bz-az)*t-Math.sin(ry)*s*.8,.16,1,.16,0,0,0,rust);}
{const [[ax,az],[bx,bz]]=jetty,L=Math.hypot(bx-ax,bz-az),ry=Math.atan2(bx-ax,bz-az),px=Math.cos(ry),pz=-Math.sin(ry);
 for(let q=0;q<L;q+=.34)put(unit,plankM,ax+(bx-ax)*q/L,.26+rand()*.01,az+(bz-az)*q/L,2.2,.07,.31,ry);
 for(let q=.3;q<L;q+=2.2)for(const s of [-1,1])put(cyl,trunk,ax+(bx-ax)*q/L+px*s*1.05,.25,az+(bz-az)*q/L+pz*s*1.05,.17,.9,.17);}



/* ---------- benches, playground, signs, lamps ---------- */
function bench(x,z,ry,col,leg=C('#2b2f30')){const f=frame(x,z,ry);for(let k=0;k<4;k++)f(unit,plain,0,.46,-.16+k*.11,1.9,.05,.085,col);for(let k=0;k<3;k++)f(unit,plain,0,.62+k*.13,-.25-k*.03,1.9,.09,.045,col);for(const s of [-.78,.78]){f(unit,plain,s,.23,0,.08,.46,.42,leg);f(unit,plain,s,.68,-.24,.06,.5,.06,leg);}solid(x,z,1.9,.5,ry,1);}
const redB=C('#8c2f26'),oakB=C('#8a5f38'),look=(e,n,b)=>{const [x,z]=conv(e,n),[u,v]=b||[ix,iz];const ry=Math.atan2(u-x,v-z);bench(x,z,ry,C('#8f867a'),C('#dedbd2'));LAVKI.add(x,z,ry);};
look(343,66);look(371.5,107);look(306,47,conv(330,70));look(337,121.5);
// behind the red shop: a low pump house in a green hedge between two electric poles, a pale gravel ground before the wood (after the street panorama of August 2026)
{const [x,z]=conv(302.8,42.8),ry=REALRY+.55,f=frame(x,z,ry),grey=C('#9aa09c'),pole=(e,n,a)=>{const [u,v]=conv(e,n),k=frame(u,v,REALRY+a);k(cyl,concrete,0,4,0,.24,8,.24);k(cyl,concrete,1.5,3.5,0,.2,7.6,.2,null,0,0,.4);k(unit,plain,0,7.6,0,.1,.1,1.5,C('#7d8488'));for(const q of [-.65,0,.65])k(cyl,plain,0,7.75,q,.07,.2,.07,C('#e8e8e4'));solid(u,v,.3,.3,0,8);solid(...conv(e+Math.cos(a)*2.6,n+Math.sin(a)*2.6),.3,.3,0,2);garden.push([u,v,4]);return k};
 f(unit,concrete,0,1,0,4.6,2,3,null);f(unit,plain,0,2.1,0,5.2,.14,3.6,C('#dcdeda'));f(unit,plain,1.2,3,.3,.75,1.7,.75,C('#cfd2cc'));f(unit,plain,1.2,3.9,.3,.9,.1,.9,grey);f(unit,plain,-.8,.95,1.53,.9,1.8,.06,C('#5b6a63'));solid(x,z,4.6,3,ry,2.2);
 for(let i=0;i<30;i++){const a=i/30*Math.PI*2;if(Math.abs(a-1.9)<.3)continue;const u=Math.max(-3.9,Math.min(3.9,Math.cos(a)*5.2)),v=Math.max(-3,Math.min(3,Math.sin(a)*4.2)),[X,Z]=[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)];put(bushGeo,bush,X,.8,Z,1.5,2+rand()*.4,1.5,rand()*6);}
 garden.push([x,z,8]);pole(292.5,39.7,-2.2)(unit,plain,.2,2.9,0,.35,.8,.7,C('#d9dcda'));pole(310.6,56.9,.6);
 {const [X,Z]=conv(279,42),g=new T.PlaneGeometry(21,12);g.rotateX(-Math.PI/2);g.rotateY(REALRY+.68);g.translate(X,.02,Z);const m=gravel.clone();m.color.set('#e4e2da');own(g,m,X,Z);for(const [e,n] of [[272,37],[279,42],[286,47]])garden.push([...conv(e,n),9]);}}
// swings on the lawn before the pond; on no picture, so the place is a guess
{const [x,z]=conv(324,51),ry=REALRY-.55,f=frame(x,z,ry),wd=C('#8a5c38'),wl=C('#a9764a'),R=C('#b5402f'),ch=C('#6d7478');
 for(const u of [-3.9,0,3.9])for(const k of [-1,1])f(cyl,plain,u,1.25,k*.75,.15,2.75,.15,wd,0,-k*.52);
 f(cyl,plain,0,2.45,0,.16,8.4,.16,wd,0,0,Math.PI/2);for(const u of [-3.9,0,3.9])f(unit,plain,u,.75,0,.1,.1,1.9,wd);
 for(const [u,w,c] of [[-2.7,.55,R],[-1.3,.55,R],[1.95,2.3,wl]]){f(unit,plain,u,.5,0,w,.06,.42,c);for(const q of [-1,1])f(unit,plain,u+q*(w/2-.05),1.46,0,.025,1.9,.025,ch);if(w>1)for(const y of [.72,.9])f(unit,plain,u,y,.24,w,.1,.04,c);}
 {const g=new T.PlaneGeometry(9.4,4.6);g.rotateX(-Math.PI/2);g.rotateY(ry);g.translate(x,.016,z);own(g,dirt,x,z);}
 for(const u of [-3.9,0,3.9])solid(x+Math.cos(ry)*u,z-Math.sin(ry)*u,.3,1.9,ry,2.4);garden.push([x,z,8]);}
// "Дерево любви": a bare old tree painted pink and brown, with white hearts
{const [x,z]=conv(391,164.5),t=tex(256,256,(g,w)=>{g.fillStyle='#5f2a22';g.fillRect(0,0,w,w);for(let j=0;j<7;j++)for(let i=0;i<7;i++){const X=(i+.5+(j%2)*.5)*w/7,Y=(j+.5)*w/7;for(const dx of [0,-w]){g.fillStyle=(i*3+j*5)%9===0?'#e9e2cf':'#d0655c';g.beginPath();g.ellipse(X+dx,Y,14+(i*7+j)%4,15+(j*5+i)%4,i+j,0,7);g.fill();}}});t.wrapS=t.wrapT=T.RepeatWrapping;const bark=mat('white',{map:t});
 const limb=(p,n,r,depth,seed)=>{const len=(depth?1.25:1.9)*(1-depth*.16),q=[p[0]+n[0]*len,p[1]+n[1]*len,p[2]+n[2]*len],r2=r*.68,g=new T.CylinderGeometry(r2,r,len*1.04,8,1),o=own(g,bark,p[0],p[2],0,true);const dir=new T.Vector3(...n);o.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
  if(depth>3)return;const kids=depth?2:3;for(let k=0;k<kids;k++){const a=seed+k*TAU/kids+depth*1.3,sp=depth?.62:.5,v=new T.Vector3(n[0]+Math.cos(a)*sp,n[1]*.9+(depth>1?-.05:.12),n[2]+Math.sin(a)*sp).normalize();limb(q,[v.x,v.y,v.z],r2*(k?.8:.95),depth+1,seed*1.7+k*2.1+.7);}};
 limb([x,0,z],[.06,.998,.02],.34,0,.8);solid(x,z,.6,.6,0,4);}
// a big brown bench like a chair stands in the water and looks towards Mc-Nilos; one can swim up and sit down (lavki.js)
{const [x,z]=LAVKI.chair,f=frame(x,z,LAVKI.turn),w=C('#3f2817'),w2=C('#4c3220');for(const u of [-.68,.68]){f(unit,plain,u,.2,.42,.12,1.9,.12,w);f(unit,plain,u,.65,-.44,.12,2.7,.12,w);f(unit,plain,u,1.2,0,.17,.08,1.1,w2);f(unit,plain,u,.6,0,.08,.12,.8,w)}for(let k=0;k<6;k++)f(unit,plain,0,.79,-.36+k*.155,1.36,.06,.135,k%2?w:w2);for(let k=0;k<5;k++)f(unit,plain,-.5+k*.25,1.4,-.47,.17,1.05,.05,k%2?w:w2);f(unit,plain,0,1.98,-.46,1.56,.16,.1,w);f(unit,plain,0,.6,.42,1.36,.14,.08,w);solid(x,z,1.5,1.1,LAVKI.turn,2);}
// the small heart-shaped pool with stones round it, two young birches beside
const heart=conv(372.6,80.5);{const [x,z]=heart,a0=Math.atan2(ix-x,iz-z),pt=(a,k)=>{const u=16*Math.sin(a)**3,v=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a),X=u*.135*k,Z=(v+2.5)*.135*k,c=Math.cos(a0),s=Math.sin(a0);return[x+X*c+Z*s,z-X*s+Z*c];},ring=k=>Array.from({length:36},(_,i)=>pt(i/36*TAU,k));
 for(const [k,m,y] of [[1.16,dirt,.02],[1,water,.05]]){const g=flatShape(ring(k)),o=own(g,m,x,z,y);if(m===water)o.userData.noCast=true;}
 for(let i=0;i<(FAST?22:40);i++){const [a,b]=pt((i+rand()*.6)/(FAST?22:40)*TAU,1.12+rand()*.1),q=.28+rand()*.3;put(rockG,rockM,a,.08,b,q*1.3,q*.8,q,rand()*6,0,0,rand()<.4?C('#ddd6c8'):null);}garden.push([x,z,4.4]);}
function sign(txt,x,z,ry,w=2.3,h=.5,y=2.5,bg='#1f4f86'){const map=tex(512,Math.round(512*h/w),(g,A,B)=>{g.fillStyle='#fff';g.fillRect(0,0,A,B);g.fillStyle=bg;g.fillRect(7,7,A-14,B-14);g.fillStyle='#fff';g.font=`700 ${Math.min(64,B*.52)|0}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,A/2,B/2+3,A-44);}),m=new T.MeshBasicMaterial({map,side:T.DoubleSide});
 for(const k of [0,Math.PI]){const g=new T.PlaneGeometry(w,h);g.rotateY(ry+k);g.translate(x+Math.sin(ry+k)*.045,y,z+Math.cos(ry+k)*.045);const o=own(g,m,x,z);m.side=T.FrontSide;o.userData.noCast=true;}
 put(cyl,plain,x,y/2,z,.08,y+h/2,.08,0,0,0,G);solid(x,z,.15,.15,0,3);}
const lampG=C('#8d918f');function pole(x,z,ry){const f=frame(x,z,ry);f(cyl,plain,0,3.6,0,.2,7.2,.2,lampG);f(unit,plain,0,7.05,.7,.07,.07,1.5,lampG);f(unit,plain,0,7,1.5,.24,.1,.5,W);solid(x,z,.24,.24,0,7);}
for(const k of ['rud1','kuz','rud2','chk','ekat']){const pts=streets[k][0],w=streets[k][1];let next=12;for(let i=0,run=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;while(next<run+L){const q=next-run,s=w/2+1.5,x=a+u*q-v*s,z=b+v*q+u*s;if(roadDist(x,z)>.7)pole(x,z,Math.atan2(v,-u));next+=36;}run+=L;}}

/* ---------- woods ---------- */
// No crown hangs over a road or a path: a tree which stands too near steps back from it, and where there is no room it is lower or not there at all.
const reach=(h,k)=>DEREVO.reach(k,h);
function stepBack(x,z,r){for(let k=0;k<4;k++){const q=nearRoad(x,z);if(!q)return[x,z];const m=r+(q[3]<4?1.3:.8);if(q[0]>=m)return k&&(inside(x,z,1.1,1)||inWater(x,z)||outsideOf(x,z))?null:[x,z];let a=x-q[1],b=z-q[2],l=Math.hypot(a,b);if(l<.05){a=1;b=0;l=1}const d=m-q[0]+.15;x+=a/l*d;z+=b/l*d}return null}
const outsideOf=(x,z)=>{if(x>LAND.LINE)return false;const L=LAND.of(x,z),[e,n]=L.to(x,z);return !!L.pool(e,n)||!!L.clear?.(e,n)};
const placeFor=(x,z,h,i)=>{if(x>LAND.LINE&&OBLIK.yard(...inv(x,z)))return null;for(const k of [1,.8,.62]){const p=stepBack(x,z,reach(h*k,i));if(p)return[...p,h*k]}return null};
const treeOk=(x,z,h,k='dub')=>{const q=nearRoad(x,z);return !q||q[0]>=reach(h,k)+(q[3]<4?1.3:.8)};
function woods(x,z,h,i,autumn=.2){const w=h*[.32,.6,.83][i],col=rand()<autumn?greens[3+(rand()*3|0)]:greens[rand()*3|0],kind=i?i>1?rand()<.6?'lipa':'dub':'bereza':'tuya';if(DEREVO.on)return derevo(kind,x,z,h,col);const pl=placeFor(x,z,h,kind);if(!pl)return false;[x,z,h]=pl;put(plane,ao,x,.064,z,h*.75,h*.6,1,0,-Math.PI/2);for(let j=0,n=FAST?2:3,a=rand()*3;j<n;j++)put(plane,cards[i],x,h*.489,z,w,h,1,a+j*Math.PI/n,0,0,col);solid(x,z,.5,.5,0,h*.3);return true}
// a tree with a body (derevo.js) by its kind: lipa, dub, bereza, iva, tuya, el, yablonya; without WebGL the old cards are drawn
function derevo(kind,x,z,h,col=null,sx=1){if(!DEREVO.on)return kind==='el'?fir(x,z,h):woods(x,z,h,kind==='bereza'?1:kind==='tuya'?0:2);const pl=placeFor(x,z,h,kind);if(!pl)return false;[x,z,h]=pl;const w=DEREVO.reach(kind,h)*2.1;put(plane,ao,x,.064,z,w,w*.8,1,0,-Math.PI/2);DEREVO.plant(put,kind,x,z,h,col||greens[rand()*3|0],sx);if(kind==='lipa'&&x>LAND.LINE&&h>7&&(nearRoad(x,z)?.[0]??99)<9)put(cyl,plain,x,.75,z,h*.052,1.5,h*.052,0,0,0,W);solid(x,z,Math.min(.8,h*.045),Math.min(.8,h*.045),0,h*.3);return true}
function fir(x,z,h){if(DEREVO.on)return derevo('el',x,z,h);const pl=placeFor(x,z,h,'el');if(!pl)return false;[x,z,h]=pl;put(cyl,trunk,x,h*.45,z,h*.035,h*.9,h*.035);put(spruceGeo,needles,x,0,z,h,h,h,rand()*6);put(plane,ao,x,.064,z,h*.5,h*.5,1,0,-Math.PI/2);solid(x,z,.5,.5,0,h*.3);return true}
const roofL=sheet('#f4f4f2'),plaster=surfaced(256,(g,w)=>{g.fillStyle='#f0ede4';g.fillRect(0,0,w,w);for(let i=0;i<5200;i++){g.fillStyle=['#cfc9bb44','#ffffff55','#a59f9022'][i%3];g.fillRect(rand()*w,rand()*w,1+rand()*2,1+rand()*2);}for(let i=0;i<26;i++){g.fillStyle='#6b645410';g.fillRect(rand()*w,0,2+rand()*10,w);}},4),blockM=surfaced(512,(g,w)=>{g.fillStyle='#c3bcad';g.fillRect(0,0,w,w);for(let j=0;j<32;j++)for(let i=-1;i<9;i++){const v=236+rand()*16|0;g.fillStyle=`rgb(${v},${v-3},${v-10})`;g.fillRect(i*64+(j%2)*32+1,j*16+1,62,14);}},2.4),
 wallTints=['#cdb48a','#a8794c','#c9c2ae','#8c6a48','#b9a98a','#d8cfb8','#7f8d78','#94a3ab','#b88a6a','#e0d8c4'].map(C),brickTints=['#b06a50','#c98a68','#a85a48','#d8c2a4','#c9ab86'].map(C),big=['#ded8c8','#d9cdb4','#e3dccb','#cfc6b4'].map(C),stone=C('#8b8478'),glassy=C('#ffffff');
const tint=(h,k=1)=>{const c=C('#'+(h||'8a8a86'));return k===1?c:c.multiplyScalar(k);};
function windowAt(f,u,y,v,a,w=1.2,h=1.35){const o=a%2?[Math.sign(u),0]:[0,Math.sign(v)];   // a: 0,2 on the long sides, 1,3 on the ends
 f(unit,plain,u,y,v,...(a%2?[.1,h+.2,w+.2]:[w+.2,h+.2,.1]),W);f(unit,glass,u+o[0]*.035,y,v+o[1]*.035,...(a%2?[.08,h,w]:[w,h,.08]));if(!FAST)f(unit,plain,u+o[0]*.05,y,v+o[1]*.05,...(a%2?[.08,h,.06]:[.06,h,.08]),W);}
const OBM={b:masonry('#efe6df','#b5aca2',.22),w:boards('#f3f0e9'),p:plain};
function townHouse(e,n,w,d,deg,hex){
 const {b:brickM,w:wallM,p:plaster}=OBM;
 const rand=OBLIK.seed(e,n),pick=a=>a[rand()*a.length|0],seen=OBLIK.at(e,n);   // the look depends on the place alone
 let [x,z]=conv(e,n);{const [u,q]=MFK.to(x,z);if(Math.abs(u)<21&&q>40&&q<62&&Math.max(w,d)<12){z+=8.5;x-=5}}   // room behind the sports hall
 const r0=REALRY+deg*Math.PI/180,to=nearRoad(x,z),dir=to?[to[1]-x,to[2]-z]:[0,1];let best=-1e9,q=0;
 for(let k=0;k<4;k++){const a=r0+k*Math.PI/2,v=Math.sin(a)*dir[0]+Math.cos(a)*dir[1];if(v>best){best=v;q=k;}}
 const ry=r0+q*Math.PI/2,A=q%2?d:w,B=q%2?w:d,f=frame(x,z,ry),lum=hex?parseInt(hex.slice(0,2),16)*.3+parseInt(hex.slice(2,4),16)*.59+parseInt(hex.slice(4),16)*.11:120,rc=tint(hex);
 solid(x,z,A+.1,B+.1,ry,6);
 if(seen){OBLIK.house(seen,f,frame(x,z,ry+Math.PI/2),A,B,rc,{unit,prism,cone4,plain,glass,roofL,C,W,stone,windowAt,FAST,mat:OBM});houses.push([x,z,ry,A,B]);return}
 if(Math.max(A,B)<7){ // shed
  const h=2.2+rand()*.4;f(unit,wallM,0,h/2,0,A,h,B,pick(wallTints));const t=(rand()<.5?1:-1)*.1;f(unit,roofL,0,h+.24,0,A+.5,.09,B+.6,rc,0,t);f(unit,wallM,0,h+.02,0,A,.34,B*.98,pick(wallTints));f(unit,plain,0,1,B/2+.03,.95,1.95,.06,B0);return;}
 const area=A*B,two=area>88?rand()<.62:rand()<.12,h=two?5.3+rand()*.5:2.9+rand()*.5,kind=rand(),m=kind<.38?brickM:kind<.72?wallM:plaster,col=OBLIK.tone(pick(m===brickM?brickTints:m===wallM?wallTints:big).clone()),along=A>=B,L=along?A:B,D=along?B:A;
 f(unit,m,0,h/2,0,A,h,B,col);f(unit,plain,0,.24,0,A+.16,.48,B+.16,stone);
 const hip=Math.abs(A-B)<2.4&&(lum>150||rand()<.4);
 if(hip){const hi=1.7+rand()*.7,s=(A+B)/2+1;f(cone4,roofL,0,h+hi/2,0,s*1.414,hi,s*1.414,rc,Math.PI/4);f(unit,roofL,0,h+.02,0,s,.12,s,rc);}
 else{const hi=D*.32+rand()*.7,tl=Math.atan2(hi,D/2),len=Math.hypot(hi,D/2)+.55,g=along?f:((c)=>c)(frame(x,z,ry+Math.PI/2));g(prism,m,0,h,0,L,hi,D,col);
  for(const k of [-1,1])g(unit,roofL,0,h+hi/2-.12,k*(D/4+.12),L+.9,.12,len,rc,0,k*tl);for(const k of [-1,1])if(hi>2)g(unit,glass,k*(L/2+.02),h+hi*.36,0,.06,.8,.75);}
 f(unit,brickM,A*.22,h+1.5,-B*.12,.5,1.7,.5,bricks[2]);
 for(let l=0;l<(two?2:1);l++){const y=1.65+l*2.65;for(const a of [0,1,2,3]){const len=a%2?B:A,cnt=Math.max(1,Math.floor(len/3.1));for(let i=0;i<cnt;i++){const u=(i-(cnt-1)/2)*len/cnt;if(!l&&!a&&(cnt%2?Math.abs(u)<.1:i===cnt>>1))continue;if(a===2&&FAST)continue;a%2?windowAt(f,(a===1?1:-1)*(A/2+.02),y,u,a):windowAt(f,u,y,(a?-1:1)*(B/2+.02),a);}}}
 const cnt=Math.max(1,Math.floor(A/3.1)),u=cnt%2?0:A/cnt/2;f(unit,plain,u,1.2,B/2+.05,1,2.05,.08,B0);f(unit,plain,u,.16,B/2+.7,1.8,.32,1.3,stone);f(unit,roofL,u,2.6,B/2+.75,2.2,.08,1.6,rc,0,.16);for(const k of [-.9,.9])f(unit,plain,u+k,1.35,B/2+1.35,.1,2.4,.1,W);
 houses.push([x,z,ry,A,B]);
}
const B0=B;

/* ---------- blocks of flats, shops, public buildings: walls along the real outline ---------- */
function board(txt,x,y,z,ry,w,h,bg,fg='#fff'){const map=tex(1024,Math.max(64,Math.round(1024*h/w)),(g,a,b)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,a,b);}g.fillStyle=fg;let px=b*.72;g.font=`800 ${px|0}px system-ui`;const k=g.measureText(txt).width;if(k>a-40){px*=(a-40)/k;g.font=`800 ${px|0}px system-ui`;}g.textAlign='center';g.textBaseline='middle';g.fillText(txt,a/2,b/2+b*.04);}),m=new T.MeshBasicMaterial({map,transparent:!bg}),g=new T.PlaneGeometry(w,h);g.rotateY(ry);g.translate(x,y,z);const o=own(g,m,x,z);o.userData.noCast=true;return o;}
const flat=(pts,m,y)=>{const g=flatShape(pts),c=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);return own(g,m,c[0],c[1],y);};
const flatRoof=new Map(),roofMat=hex=>flatRoof.get(hex)||flatRoof.set(hex,mat('#'+hex,{roughness:.9})).get(hex);
const LOOK={'Тарусская':{h:4.3,sign:'',flat:1,wall:'#ddd4c0',m:'p',strip:1},'Торговый Центр Заокский':{h:8.2,sign:'ТОРГОВЫЙ ЦЕНТР',wall:'#e7e9e8',m:'p',mall:1,bg:'#a02c22'},'Ривьера':{h:7,sign:'РИВЬЕРА',wall:'#e2d9c6',m:'p',bg:'#2d5f86'},
 'Заокский районный культурно-досуговый центр':{h:10,sign:'ДОМ КУЛЬТУРЫ',wall:'#e3e1db',m:'p',bg:'#6b2d22',bands:[.33,.66,.93]},'Магнит':{h:4.6,sign:'ПРОДУКТЫ',wall:'#ece7da',m:'p',bg:'#a02c22'},'Торговые ряды':{h:4.2,sign:'ТОРГОВЫЕ РЯДЫ',wall:'#dcd3bd',m:'p',bg:'#2f6a4a'},'Автовокзал Заокский':{h:4,sign:'АВТОВОКЗАЛ',wall:'#c96f58',m:'b',bg:'#2a4f8c'},
 'Отдел полиции Заокский':{h:6.2,sign:'ПОЛИЦИЯ',wall:'#d8cdb4',m:'p',bg:'#1f3d78'},'Заокский районный суд':{h:7,sign:'СУД',wall:'#d9c7a2',m:'p',bg:'#5a4634'},'Пионер':{h:6.5,sign:'ПИОНЕР',wall:'#e0d6bd',m:'p',bg:'#28559a'},'convenience':{h:5,sign:'ПРОДУКТЫ',wall:'#c98a68',m:'b',bg:'#2f6a4a'},'mall':{h:4.4,sign:'МАГАЗИН',wall:'#e2dccb',m:'p',bg:'#2d5f86'},'doityourself':{h:4.6,sign:'СТРОЙТОВАРЫ',wall:'#d8cfb8',m:'p',bg:'#b0701e'},'Wildberries':{h:3.6,sign:'',wall:'#e2dccb',m:'p',bg:'#6a3a78'},'Заокский спортивно-технический клуб ДОСААФ':{h:4.4,sign:'АВТОШКОЛА',wall:'#cfc3a6',m:'b',bg:'#2d5f86'}};
function townBlock(pts,levels,hex,name,type,seen){
 let q=pts.map(p=>conv(...p));if(q.reduce((s,[a,b],i)=>{const [c,d]=q[(i+1)%q.length];return s+a*d-c*b},0)<0)q=q.reverse();  // walls look outwards
 const n=q.length,c=q.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]),sides=q.map(([a,b],i)=>{const [e,f]=q[(i+1)%n],L=Math.hypot(e-a,f-b);return{a,b,e,f,L,ux:(e-a)/L,uz:(f-b)/L,x:(a+e)/2,z:(b+f)/2};});
 const long=Math.max(...sides.map(s=>s.L)),lo=Math.min(...sides.map(s=>s.L)),P=LOOK[name],garage=!P&&(n===4&&lo<8&&long>24),hosp=c&&(()=>{const [e,m]=inv(...c);return e>-345&&e<-185&&m>620&&m<790})(),flats=type==='apartments',school=(()=>{const [e,m]=inv(...c);return e>-200&&e<100&&m>250&&m<340})();
 const lv=P?.mall?1:P?Math.max(1,Math.round(P.h/3.2)):levels||(flats?2:hosp?2:school&&long>30?2:garage?1:long>24&&lo>11?rand()<.5?2:1:1),h=P?P.h:garage?3:lv*3+.7+(lo>30?2.6:0),
  m=P?(P.m==='b'?blockM:plaster):hosp||flats?blockM:garage?plaster:rand()<.5?blockM:plaster,col=seen?C(seen):P?C(P.wall):hosp?C('#e6e1d4'):flats?C(rand()<.6?'#ddd3be':'#c99a78'):pick(big),rc=hosp&&hex?tint(hex):tint(hex),gable=n===4&&lo<17&&!P&&!garage;
 let front=null,fd=1e9;for(const s of sides){const ry=Math.atan2(s.uz,-s.ux)+Math.PI;s.ry=Math.atan2(-s.uz,s.ux);const nx=s.uz,nz=-s.ux;s.nx=nx;s.nz=nz;if(s.L<5)continue;const r=nearRoad(s.x+nx*2,s.z+nz*2,2.5);const v=(r?r[0]:200)-s.L*.12;if(v<fd){fd=v;front=s;}}
 for(const s of sides){const f=frame(s.x-s.nx*.15,s.z-s.nz*.15,Math.atan2(s.nx,s.nz));f(unit,m,0,h/2,0,s.L,h,.3,col);f(unit,plain,0,.25,.03,s.L+.06,.5,.34,stone);if(!gable)f(unit,plain,0,h+.18,0,s.L+.12,.46,.42,P?.mall?C('#8e8a80'):rc);
  if(n!==4)solid(s.x-s.nx*.7,s.z-s.nz*.7,s.L,1.4,Math.atan2(s.nx,s.nz),h+2);
  if(garage){if(s.L>20&&s===front)for(let u=-s.L/2+2;u<s.L/2-1;u+=3.6)f(unit,plain,u,1.15,.17,2.7,2.3,.06,pick([C('#5d6a72'),C('#6b3a30'),C('#4c6552'),C('#77716a')]));continue;}
  if(P?.strip){f(unit,glass,0,2.45,.17,s.L-1,1.5,.05);for(let u=-s.L/2+.5;u<=s.L/2;u+=1.6)f(unit,plain,u,2.45,.2,.09,1.5,.05,W);continue;}
  if(P?.mall){  // panels: glass below, white in the middle, a dark band above
   f(unit,plain,0,h-1.05,.17,s.L+.05,2.3,.08,C('#40464b'));f(unit,plain,0,.45,.17,s.L+.04,.9,.08,C('#4a4f53'));if(s.L>3){f(unit,glass,0,2,.17,s.L-.6,2.1,.06);for(let u=-s.L/2+.3;u<=s.L/2-.2;u+=1.5)f(unit,plain,u,2,.21,.08,2.1,.05,C('#8f7a4d'));f(unit,plain,0,3.1,.21,s.L-.5,.1,.06,C('#8f7a4d'));for(let u=-s.L/2+3;u<s.L/2-1;u+=3)f(unit,plain,u,4.55,.16,.05,2.6,.04,C('#b9bdbd'))}if(s.L>18&&s===front)for(const u of[-s.L*.32,s.L*.34])f(unit,brickM,u,h/2+.3,.3,3.2,h+.6,.5,bricks[2]);continue;}
  if(P?.bands)for(const y of P.bands)f(unit,plain,0,h*y,.17,s.L+.04,.5,.05,C('#7c3a34'));
  const step=flats?3:3.4,cnt=Math.floor((s.L-1)/step);for(let l=0;l<lv;l++)for(let i=0;i<cnt;i++){const u=(i-(cnt-1)/2)*s.L/cnt;if(s===front&&!l&&Math.abs(u)<step*.7)continue;if(FAST&&i%2&&s!==front)continue;const y=1.95+l*(h-.7)/lv;P&&!l?windowAt(f,u,1.7,.17,0,2.2,1.9):windowAt(f,u,y,.17,0,1.3,1.5);}
  if(flats&&s===front)for(let i=1;i<cnt;i+=3)for(let l=1;l<lv;l++){const u=(i-(cnt-1)/2)*s.L/cnt;f(unit,plain,u,1+l*(h-.7)/lv,.75,2.6,1,1.2,pick([C('#c7bfae'),C('#8fa3ad'),C('#b98b6b')]));}}
 if(n===4){const s=sides[0],t=sides[1];solid(c[0],c[1],s.L,t.L,s.ry,h+2);}
 if(gable){const s=sides[0].L>=sides[1].L?sides[0]:sides[1],L=long,D=lo,hi=Math.min(4,D*.27),g=frame(c[0],c[1],s.ry),tl=Math.atan2(hi,D/2),len=Math.hypot(hi,D/2)+.6;g(prism,m,0,h,0,L,hi,D,col);for(const k of [-1,1])g(unit,roofL,0,h+hi/2-.1,k*(D/4+.14),L+.9,.14,len,rc,0,k*tl);for(let u=-L/2+5;u<L/2;u+=9)g(unit,brickM,u,h+hi*.8+.4,D*.1,.6,1.4,.6,bricks[3]);}
 else flat(q,roofMat(P?.mall?'77787a':P?.strip?'d5d5d0':hex||'8a8a86'),h+.05);
 if(front&&!garage){const f=frame(front.x,front.z,Math.atan2(front.nx,front.nz));f(unit,plain,0,1.25,.06,P?2.6:1.5,2.4,.1,P?C('#39424a'):B0);if(P)f(unit,glass,0,1.3,.1,2.2,2.1,.08);const far=roadDist(front.x+front.nx*2,front.z+front.nz*2)>.3;if(far)f(unit,plain,0,.12,1,P?4:2.4,.24,1.9,stone);f(unit,plain,0,2.9,.95,P?4.4:2.6,.16,1.9,P?C('#6f7478'):rc);if(far)for(const k of [-1,1])f(unit,plain,k*(P?2:1.15),1.5,1.7,.12,2.8,.12,W);
  if(P?.sign&&!P.mall){const w=Math.min(front.L*.7,P.sign.length*.72+1);board(P.sign,front.x+front.nx*.12,Math.min(h-.7,3.75),front.z+front.nz*.12,Math.atan2(front.nx,front.nz),w,.85,P.bg);}}
 houses.push([c[0],c[1],sides[0].ry,sides[0].L,sides[1].L]);return {sides,front,c,h};
}
const place={};for(const [i,[p,l,c,name,type]] of TOWN.big.entries()){if(BOLNICA.big.has(i)||MCN.own(p)||OBLIK.skip.has(i))continue;const o=townBlock(p,l,c,name,type,OBLIK.big[i]);if(name)place[name]=o;}
for(const h of TOWN.house)if(!KRAS.own(h))townHouse(...h);
{const t={T,conv,frame,solid,houses,own,unit,prism,cone4,cyl,plain,glass,roofL,C,W,stone,windowAt,FAST,mat:OBM,sheet:fenceM,board,club:[]};for(const r of OBLIK.halls)OBLIK.hall(r,t);OBLIK.hram(t);OBLIK.club=t.club}

/* ---------- the station, after photographs: a low pale hall, wide flat roof, dark red name board ---------- */
{const o=place['Тарусская'],s=o.sides.reduce((a,b)=>a.L>b.L?a:b),ry=Math.atan2(s.nx,s.nz),other=o.sides.filter(q=>q.L>10&&q.nx*s.nx+q.nz*s.nz<-.5)[0]||s;
 for(const [q,k] of [[s,1],[other,1]]){const a=Math.atan2(q.nx,q.nz),f=frame(q.x,q.z,a);f(unit,plain,0,4.45,1.1,q.L+2.4,.34,2.6,C('#b9b2a4'));f(unit,plain,0,5.25,-1.2,Math.min(13,q.L*.5),1.15,.16,C('#6b1f28'));board('ТАРУССКАЯ',q.x-q.nx*1.1,5.25,q.z-q.nz*1.1,a,Math.min(12,q.L*.48),.95,'#6b1f28');for(let u=-q.L/2;u<=q.L/2;u+=6)f(cyl,plain,u,2.2,2.1,.2,4.4,.2,W);}
 /* square before the station: in TOWN.ground -1108,493 -1063,409 -1008,421 -1000,428 -1035,531 -1073,512 */}
/* the shopping centre: a zigzag of gables, a glass corner, four blue flags */
{const o=place['Торговый Центр Заокский'],[x,z]=conv(-1010,352),a=Math.atan2(...(()=>{const [p,q]=conv(-1060,330);const l=Math.hypot(p-x,q-z);return[(p-x)/l,(q-z)/l]})()),f=frame(x,z,a),cr=C('#d8c9a0');
 const gal=(p,q,k)=>{const [a,b]=conv(...p),[c,d]=conv(...q),L=Math.hypot(c-a,d-b),mx=(a+c)/2,mz=(b+d)/2,A=Math.atan2(-(d-b),c-a),sg=Math.cos(A+Math.PI/2-a_)*0+((Math.sin(A)*Math.sin(a_)+Math.cos(A)*Math.cos(a_))>0?0:Math.PI),g=frame(mx,mz,A+sg);
   g(unit,plaster,0,o.h/2,0,L,o.h,1.2,C('#e6e1d3'));g(unit,plain,0,.3,.05,L+.1,.6,1.2,C('#4e8f93'));for(let i=0;i<k;i++)g(prism,plaster,(i-(k-1)/2)*L/k,o.h,-.6,.001+L/k,2.6,1.2,cr,0);
   for(let i=0;i<k;i++){const u=(i-(k-1)/2)*L/k,z=.62;g(unit,glass,u,5.5,z,L/k-1.4,2.2,.08);g(unit,glass,u,1.75,z,L/k-1.6,2.7,.08);for(let j=-2;j<=2;j++){g(unit,plain,u+j*(L/k-1.4)/4,5.5,z+.03,.07,2.2,.08,W);g(unit,plain,u+j*(L/k-1.6)/4,1.75,z+.03,.07,2.7,.08,W);}
    const T0=new T.Shape();T0.moveTo(-L/k/2,0);T0.lineTo(L/k/2,0);T0.lineTo(0,2.6);const G=new T.ShapeGeometry(T0),q=A+sg;G.translate(u,o.h,.66);G.rotateY(q);G.translate(mx,0,mz);own(G,mat('#d8c9a0'),mx,mz);}
   solid(mx,mz,L,1.4,A,o.h);return{mx,mz,q:A+sg,L};},a_=a;
 const w1=gal([-1021,341],[-1010,311],3),w2=gal([-1019,404],[-1011,387],1);board('ТОРГОВЫЙ ЦЕНТР',w1.mx+Math.sin(w1.q)*.72,7.35,w1.mz+Math.cos(w1.q)*.72,w1.q,13,1.1,'#a02c22');
 {const [gx,gz]=conv(-1019,348),g=frame(gx,gz,a+.6);g(unit,glass,0,5,0,5,10,5);for(const y of [2.5,5,7.5,10])g(unit,plain,0,y,0,5.1,.1,5.1,W);for(const s of [-1,1])for(const t of [-1,1])g(unit,plain,s*2.5,5,t*2.5,.14,10,.14,W);solid(gx,gz,5,5,a+.6,10);}
 const blue=C('#1f3f86');for(let i=0;i<4;i++){const [fx,fz]=conv(-1030+i*3.1,398-i*4.6);put(cyl,plain,fx,4.6,fz,.11,9.2,.11,0,0,0,W);put(unit,plain,fx+.55,8,fz,1.1,2.1,.05,.3,0,.08,blue);solid(fx,fz,.2,.2,0,8);}
 /* car park: in TOWN.ground -1046,357 -1018,414 -1003,411 -962,330 -953,306 -949,308 -944,298 -990,262 -1012,276 -1014,300 */}
{const M=mat('#2c4038',{roughness:.14,metalness:.15});for(const w of TOWN.waters){const p=w.map(q=>conv(...q));if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1)p.pop();const c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),twin=p.filter(q=>inWater(...q)||shore(...q)[0]<6).length>p.length*.4;   // the park pond is drawn on its own, with its own shore
 if(!twin)flat(p,M,.035);if(!twin)p.forEach(([a,b],i)=>{const [e,f]=p[(i+1)%p.length],L=Math.hypot(e-a,f-b),n=Math.ceil(L/3);if(L>.5)for(let k=0;k<n;k++){const t=(k+.5)/n,x=a+(e-a)*t,z=b+(f-b)*t;if(roadDist(x,z)>1.8)solid(x,z,L/n+.05,.7,Math.atan2(-(f-b),e-a),.8);}});garden.push([...c,14]);}}
/* running track and pitch */
{const red=mat('#8d4a36'),turf=mat('#4d7a4a');const at=(p,m,y)=>flat(line(p),m,y);const oval=(e,n,a,b,t,m,y)=>{const o=[];for(let i=0;i<40;i++){const q=i/40*TAU,x=Math.sign(Math.cos(q))*(a-b)+Math.cos(q)*b,v=Math.sin(q)*b;o.push(conv(e+x*Math.cos(t)-v*Math.sin(t),n+x*Math.sin(t)+v*Math.cos(t)));}flat(o,m,y);const c=conv(e,n);garden.push([...c,a+4]);};oval(-778,703,33,18,.44,asphalt,.03);oval(-778,703,26,12,.44,turf,.036);at('-834,662 -803,676 -795,659 -826,645',red,.03);garden.push([...conv(-815,660),20]);}

/* ---------- railway: rails, wires, platforms, level crossing, trains ---------- */
const railway=(()=>{
 // The level crossing lies on a rise: the road climbs to it like a ramp, the tracks climb slowly.
 const O=conv(-776.5,70.9),D=(()=>{const a=conv(-831,43),b=conv(-741,89),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]})(),TOP=1.7,MID=-.5,HALF=11.5,sm=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
 const rise=q=>{const a=Math.abs(q-MID)-HALF;if(a<=0)return TOP;const h=TOP-.2*a;return h>.32?h:.03125*Math.max(0,3.2-(a-6.9))**2;};   // along the road
 const railH=(x,z)=>{const d=Math.hypot(x-O[0],z-O[1]);return d>125?0:TOP*(1-sm(13,125,d));};                                       // along the tracks
 const T1=TOWN.rails.reduce((a,b)=>{const L=l=>l.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-l[i][0],p[1]-l[i][1]),0);return L(b)>L(a)?b:a;},TOWN.rails[0]).map(p=>conv(...p));
 const T2=line('10,-650 -266,-413 -288,-396 -423,-283 -573,-157 -677,-55 -732,11 -761,50 -801,109 -825,148 -887,259 -1016,513 -1101,684 -1162,812 -1195,880');
 const measure=p=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,s,L:s.at(-1)};},tracks=[measure(T1),measure(T2)];
 const at=(t,q)=>{q=Math.max(0,Math.min(t.L,q));let i=1;while(i<t.s.length-1&&t.s[i]<q)i++;const k=(q-t.s[i-1])/(t.s[i]-t.s[i-1]||1),[a,b]=t.p[i-1],[c,d]=t.p[i];return[a+(c-a)*k,b+(d-b)*k,Math.atan2(c-a,d-b)];};
 const ballast=gritty('#8a8176',2.4,['#4a443c77','#c7beb077','#6b635977']),steel=mat('#8d8b88',{metalness:.7,roughness:.35}),sleeper=concrete,dark=C('#4b4a48');
 const segs=[];for(const l of TOWN.rails){const p=l.map(q=>conv(...q));ribbon(p,4,ballast,.062);for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,d]=p[i+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;segs.push([a,b,c,d]);const ry=Math.atan2(c-a,d-b),n=Math.ceil(L/(Math.hypot((a+c)/2-O[0],(b+d)/2-O[1])<L/2+130?8:50)),px=Math.cos(ry),pz=-Math.sin(ry);
   for(let j=0;j<n;j++){const t=(j+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t,h0=railH(a+(c-a)*j/n,b+(d-b)*j/n),h1=railH(a+(c-a)*(j+1)/n,b+(d-b)*(j+1)/n);for(const s of [-.76,.76])put(unit,steel,x+px*s,.14+(h0+h1)/2,z+pz*s,.075,.13,L/n+.05,ry,-Math.atan2(h1-h0,L/n));}
   for(let q=.4;q<L;q+=FAST?1.6:.8)put(unit,sleeper,a+(c-a)*q/L,.075+railH(a+(c-a)*q/L,b+(d-b)*q/L),b+(d-b)*q/L,2.6,.1,.26,ry);}}
 const near=(x,z)=>{let q=1e9;for(const [a,b,c,d] of segs){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));q=Math.min(q,Math.hypot(x-a-u*t,z-b-v*t));}return q;};
 // contact wires on lattice masts
 {const t=tracks[1];let last=null;for(let q=20;q<t.L-10;q+=48){const [x,z,ry]=at(t,q),px=Math.cos(ry),pz=-Math.sin(ry),ends=[],RH=railH(x,z);for(const s of [-1,1]){let k=5;while(k<26&&(near(x+px*k*s,z+pz*k*s)<3||roadDist(x+px*k*s,z+pz*k*s)<1.6||inside(x+px*k*s,z+pz*k*s,.6,1)))k+=1;const X=x+px*k*s,Z=z+pz*k*s;ends.push([X,Z,k*s]);
    for(const a of [-.22,.22])for(const b of [-.22,.22])put(unit,plain,X+a,4.4+RH/2,Z+b,.07,8.8+RH,.07,ry,0,0,dark);for(let y=.6;y<8.6+RH;y+=1.1)put(unit,plain,X,y,Z,.05,.05,.62,ry,.9*((y*9|0)%2?1:-1),0,dark);solid(X,Z,.6,.6,ry,8);}
   const w=ends[1][2]-ends[0][2],mx=(ends[0][0]+ends[1][0])/2,mz=(ends[0][1]+ends[1][1])/2;for(const y of [8+RH,8.6+RH])put(unit,plain,mx,y,mz,w,.09,.09,ry,0,0,dark);
   if(last)for(const s of [0,4.6]){for(const y of [6.3,7.5]){const a=[last[0]-Math.cos(last[2])*s,last[1]+Math.sin(last[2])*s],b=[x-px*s,z-pz*s],L=Math.hypot(b[0]-a[0],b[1]-a[1]);put(unit,plain,(a[0]+b[0])/2,y+(last[3]+RH)/2,(a[1]+b[1])/2,.035,.035,L,Math.atan2(b[0]-a[0],b[1]-a[1]),-Math.atan2(RH-last[3],L),0,dark);}}last=[x,z,ry,RH];}}
 // platforms
 const plat=[];for(const p of ['-1068,639 -945,393','-1066,592 -962,388']){const [[a,b],[c,d]]=line(p),L=Math.hypot(c-a,d-b),ry=Math.atan2(c-a,d-b),px=Math.cos(ry),pz=-Math.sin(ry),n=Math.round(L/9);for(let i=0;i<n;i++){const x=a+(c-a)*(i+.5)/n,z=b+(d-b)*(i+.5)/n;put(unit,concrete,x,.2,z,3.6,.4,L/n-.03,ry);put(unit,pave,x,.405,z,3.3,.02,L/n,ry);for(const s of [-1,1])put(unit,plain,x+px*s*1.7,.415,z+pz*s*1.7,.14,.02,L/n,ry,0,0,C('#d8b84a'));if(i%4===1){put(cyl,plain,x,2.7,z,.12,4.6,.12,0,0,0,W);put(unit,plain,x,5,z,1.6,.1,.24,ry,0,0,W);}if(i%5===2)bench(x,z,ry+Math.PI/2,oakB);}plat.push([a,b,c,d,L]);
  const f=board('ТАРУССКАЯ',(a+c)/2+px*.0,2.4,(b+d)/2,ry+Math.PI/2,4,.7,'#6b1f28'),g=board('ТАРУССКАЯ',(a+c)/2,2.4,(b+d)/2,ry-Math.PI/2,4,.7,'#6b1f28');}
 const floor=(x,z)=>{for(const [a,b,c,d,L] of plat){const u=(c-a)/L,v=(d-b)/L,t=(x-a)*u+(z-b)*v,s=Math.abs((x-a)*v-(z-b)*u);if(t>-1&&t<L+1&&s<2.4)return s<1.8?.41:.41*(2.4-s)/.6;}return 0;};
 // level crossing on Малаховское шоссе
 const ry=Math.atan2(D[0],D[1]),SX=Math.cos(ry),SZ=-Math.sin(ry),arms=[],lampR=[new T.MeshBasicMaterial({color:'#3a0d0a'}),new T.MeshBasicMaterial({color:'#3a0d0a'})],rubber=mat('#3b3b3b'),bankM=gritty('#55663a',3,['#33401f66','#7f8f5255','#6d6a4666']);
 for(const t of tracks.concat(TOWN.rails.map(l=>measure(l.map(p=>conv(...p))))))for(let i=1;i<t.p.length;i++){const [a,b]=t.p[i-1],[c,d]=t.p[i],u=c-a,v=d-b,det=u*-D[1]+v*D[0];if(Math.abs(det)<1e-6)continue;const k=((O[0]-a)*-D[1]+(O[1]-b)*D[0])/det;if(k<0||k>1)continue;const x=a+u*k,z=b+v*k;if(Math.hypot(x-O[0],z-O[1])>30)continue;const r=Math.atan2(u,v);for(const [s,w] of [[0,1.3],[-1.35,.95],[1.35,.95]])put(unit,rubber,x+Math.cos(r)*s,TOP+.12,z-Math.sin(r)*s,w,.12,10,r);}
 const stripes=tex(256,16,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#c22a20':'#f2efe8';g.fillRect(i*32,0,32,h);}}),armM=new T.MeshStandardMaterial({map:stripes,roughness:.5}),armG=new T.BoxGeometry(5.6,.13,.08);armG.translate(2.8,0,0);
 for(const s of [-1,1]){const q=s*17,side=-s*4.6,x=O[0]+D[0]*q+SX*side,z=O[1]+D[1]*q+SZ*side,H=rise(q);put(unit,plain,x,.55+H,z,.5,1.1,.4,ry,0,0,W);solid(x,z,.6,.6,ry,2);const arm=new T.Mesh(armG,armM);arm.position.set(x,1.05+H,z);arm.rotation.order='YXZ';arm.rotation.y=ry+(side>0?Math.PI:0);arm.userData.noCast=true;arm.userData.base=arm.rotation.y;arm.userData.q=q;arm.userData.s=side;arm.userData.knock=0;scene.add(arm);arms.push(arm);
  const X=x+SX*Math.sign(side)*1.1,Z=z+SZ*Math.sign(side)*1.1;put(cyl,plain,X,1.7+H,Z,.12,3.4,.12,0,0,0,W);for(const r of [-.62,.62])put(unit,plain,X-D[0]*0+D[0]*s*.1,3.3+H,Z+D[1]*s*.1,1.5,.16,.05,ry,0,r,C('#e8e4da'));lampR.forEach((m,i)=>{const g=new T.CircleGeometry(.15,14);g.rotateY(ry+(s>0?0:Math.PI));g.translate(X+SX*(i?.32:-.32)+D[0]*s*.14,2.5+H,Z+SZ*(i?.32:-.32)+D[1]*s*.14);const o=own(g,m,X,Z);o.userData.noCast=true;m.side=T.DoubleSide;});put(unit,plain,X,2.5+H,Z,1.1,.5,.16,ry,0,0,C('#1d2022'));}
 for(const s of [-1,1])for(const k of [-1,1])for(let i=0;i<5;i++){const q=k*(5+i*2.6),x=O[0]+D[0]*q+SX*s*4.9,z=O[1]+D[1]*q+SZ*s*4.9;if(near(x,z)<2)continue;const H=rise(q);put(cyl,plain,x,.5+H,z,.2,1,.2,0,0,0,W);for(const y of [.25,.65])put(cyl,plain,x,y+H,z,.205,.2,.205,0,0,0,C('#161616'));solid(x,z,.3,.3,0,1);}
 {const strip=(rows,m,u=6)=>{for(let k=0;k<rows.length-1;k+=24){const part=rows.slice(k,k+25),W=part[0].length,pos=[],uv=[],ix=[];part.forEach((r,i)=>r.forEach(([x,y,z])=>{pos.push(x,y,z);uv.push(x/u,z/u);}));for(let i=0;i<part.length-1;i++)for(let j=0;j<W-1;j++){const a=i*W+j;ix.push(a,a+W,a+1,a+1,a+W,a+W+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(0)+g.attributes.normal.getY(W>>1)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals();}
   const q=part[part.length>>1][0],o=own(g,m,q[0],q[2],0,false);o.receiveShadow=true;}};
  const qs=[];for(let q=MID-HALF-13;q<=MID+HALF+13.01;q+=.5)qs.push(q);const pt=(q,s,y)=>[O[0]+D[0]*q+SX*s,y,O[1]+D[1]*q+SZ*s];
  strip(qs.map(q=>[-8.6,-6.8,-5.4,-3.4].map((s,i)=>pt(q,s,[-.03,rise(q)*.5,rise(q)+.02,rise(q)+.05][i]))),bankM,4);strip(qs.map(q=>[3.4,5.4,6.8,8.6].map((s,i)=>pt(q,s,[rise(q)+.05,rise(q)+.02,rise(q)*.5,-.03][i]))),bankM,4);
  strip(qs.map(q=>[-3.75,-1.2,1.2,3.75].map(s=>pt(q,s,rise(q)+.078))),asphalt,5);
  const lineM=dash;for(const s of [-3.45,3.45])strip(qs.map(q=>[pt(q,s-.07,rise(q)+.09),pt(q,s+.07,rise(q)+.09)]),lineM);for(const [a,b] of [[-23.5,-20.5],[-17.5,-14.5],[13.5,16.5],[19.5,22.5]]){const r=[];for(let q=a;q<=b;q+=.5)r.push([pt(q,-.07,rise(q)+.09),pt(q,.07,rise(q)+.09)]);strip(r,lineM);}
  for(const l of TOWN.rails){const p=l.map(q=>conv(...q)),t=measure(p);let c=0,best=1e9;for(let s=0;s<=t.L;s+=3){const [x,z]=at(t,s),e=Math.hypot(x-O[0],z-O[1]);if(e<best){best=e;c=s;}}if(best>40)continue;const rows=[];for(let s=Math.max(0,c-128);s<=Math.min(t.L,c+128);s+=4){const [x,z,r]=at(t,s),h=railH(x,z),px=Math.cos(r),pz=-Math.sin(r);rows.push([-2.1-h*1.5-.4,-2.05,2.05,2.1+h*1.5+.4].map((k,i)=>[x+px*k,(i===0||i===3)?-.04:h+.066,z+pz*k]));}if(rows.length>1)strip(rows,ballast,2.4);}
 }
 const nearSegs=segs.filter(([a,b,c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((O[0]-a)*u+(O[1]-b)*v)/(u*u+v*v)));return Math.hypot(O[0]-a-u*t,O[1]-b-v*t)<135;});
 function hill(x,z){const dx=x-O[0],dz=z-O[1];if(dx*dx+dz*dz>128*128)return 0;const q=dx*D[0]+dz*D[1],s=Math.abs(dx*SX+dz*SZ);let h=0;if(s<8.6&&q>-26&&q<26)h=rise(q)*(s<5.4?1:Math.max(0,(8.6-s)/3.2));
  if(h<TOP){const r=railH(x,z);if(r>h){let n=1e9;for(const [a,b,c,d] of nearSegs){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));n=Math.min(n,Math.hypot(x-a-u*t,z-b-v*t));}h=Math.max(h,r*Math.max(0,Math.min(1,1-(n-2.05)/(r*1.5+.45))));}}return h;}
 // trains: position follows the clock, so friends in one room see the same train
 const N=6,LEN=20.4,cars=[],skin=tex(1024,192,(g,w,h)=>{g.fillStyle='#c9cdd0';g.fillRect(0,0,w,h);g.fillStyle='#b5312a';g.fillRect(0,h*.68,w,h*.13);g.fillStyle='#4a5057';g.fillRect(0,h*.9,w,h*.1);for(let i=0;i<12;i++){const x=24+i*84;if(i===2||i===9){g.fillStyle='#8f969b';g.fillRect(x,h*.14,62,h*.76);g.fillStyle='#1c262d';g.fillRect(x+6,h*.2,22,h*.36);g.fillRect(x+34,h*.2,22,h*.36);}else{g.fillStyle='#1c262d';g.fillRect(x,h*.2,62,h*.34);g.fillStyle='#51636e';g.fillRect(x+4,h*.23,54,h*.05);}}}),
  sideM=mat('white',{map:skin,roughness:.45,metalness:.2}),roofT=mat('#7d8387',{roughness:.6}),noseM=mat('#b5312a',{roughness:.45}),glassT=mat('#141c22',{roughness:.15}),head=new T.MeshBasicMaterial({color:'#fff3cf'});
 for(let i=0;i<N;i++){const g=new T.Group(),b=new T.Mesh(new T.BoxGeometry(3,2.7,19.8),[sideM,sideM,roofT,roofT,noseM,noseM]);b.position.y=2.35;g.add(b);const r=new T.Mesh(new T.BoxGeometry(2.5,.3,19.4),roofT);r.position.y=3.84;g.add(r);for(const k of [-6.6,6.6]){const w=new T.Mesh(new T.BoxGeometry(2.3,.75,3.2),glassT);w.position.set(0,.62,k);g.add(w);}
  if(i===0||i===N-1){const k=i?-1:1,w=new T.Mesh(new T.BoxGeometry(2.5,.95,.06),glassT);w.position.set(0,2.95,k*9.93);g.add(w);for(const s of [-1,1]){const q=new T.Mesh(new T.CircleGeometry(.17,14),head);q.position.set(s*1,1.6,k*9.95);if(k<0)q.rotation.y=Math.PI;g.add(q);}}
  if(i%2){const p=new T.Mesh(new T.BoxGeometry(1.5,.05,.05),glassT);p.position.set(0,6.2,0);g.add(p);for(const s of [-1,1]){const q=new T.Mesh(new T.BoxGeometry(.05,2.5,.05),glassT);q.position.set(s*.4,5.1,0);q.rotation.x=.35*s;g.add(q);}}
  g.traverse(o=>o.userData.noCast=true);g.visible=false;scene.add(g);cars.push(g);}
 // A train every ten minutes: in turn the passenger one, which passes without a stop, and the goods train.
 const PERIOD=1200,V=24,pos=[];let live=false,shut=0;
 const state=now=>{const n=Math.floor(now/PERIOD),q=(now%PERIOD)*V-10,t=tracks[0];return{t,q:n%2?t.L-q:q,dir:n%2?-1:1,on:q>-20&&q<t.L+N*LEN+20,run:q};};
 const crossQ=tracks.map(t=>{let b=1e9,q=0;for(let s=0;s<t.L;s+=4){const [x,z]=at(t,s),e=Math.hypot(x-O[0],z-O[1]);if(e<b){b=e;q=s;}}return q;});
 function step(t,x,z,far){const now=Date.now()/1000,S=state(now);if(api.race)S.on=false;pos.length=0;live=S.on;
  cars.forEach((g,i)=>{const q=S.q-S.dir*(i*LEN+10);if(!S.on||q<0||q>S.t.L){g.visible=false;return;}const A=at(S.t,q+7),Bq=at(S.t,q-7),cx=(A[0]+Bq[0])/2,cz=(A[1]+Bq[1])/2,r=Math.atan2(A[0]-Bq[0],A[1]-Bq[1])+(S.dir<0?Math.PI:0);pos.push([cx,cz,Math.cos(r),Math.sin(r)]);g.position.set(cx,.12+(railH(A[0],A[1])+railH(Bq[0],Bq[1]))/2,cz);g.rotation.order='YXZ';g.rotation.y=r;g.rotation.x=-Math.atan2(railH(A[0],A[1])-railH(Bq[0],Bq[1]),14)*S.dir;g.visible=Math.hypot(cx-x,cz-z)<far+20;});
  const c=crossQ[0],ahead=(c-S.q)*S.dir,F=freight(now,x,z,far),closed=S.on&&ahead<190&&ahead>-(N*LEN+12)||F;shut+=((closed?1:0)-shut)*.05;const seen=Math.hypot(O[0]-x,O[1]-z)<far+30;for(const a of arms){const u=a.userData;a.visible=seen;a.rotation.z=(1-shut)*1.36;if(u.hold>now)u.knock+=(1-u.knock)*.35;else u.knock*=.96;a.rotation.y=u.base+u.knock*1.35*Math.sign(u.q)*Math.sign(u.s)*(u.way||1);}lampR.forEach((m,i)=>m.color.set(closed&&(Math.floor(now*1.6)+i)%2?'#ff3a26':'#3a0d0a'));}
 
 // The goods train on the second track: comes, stands on the crossing with its empty wagon across the road, goes on.
 const FLATL=15,DECK=.78,GAP=1.1,TYPES=['loco','coal','coal','coal','coal','flat','coal','coal','coal','coal','coal'],LENG={loco:17,coal:12.6,flat:FLATL},paint=(list)=>{const p=[],n=[],col=[],ix=[],C1=new T.Color();for(const [w,h,d,x,y,z,c,rx=0,rz=0] of list){const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);const o=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);C1.set(c);for(let i=0;i<24;i++)col.push(C1.r,C1.g,C1.b);ix.push(...[...g.index.array].map(v=>v+o));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);return g;};
 const bogie=(z,K=1)=>{const o=[[2.2,.34*K,2.6,0,.62*K,z,'#26292c']];for(const k of [-.9,.9])for(const s of [-.76,.76])o.push([.13,.84*K,.84*K,s,.42*K,z+k,'#4a4d50'],[.12,.6*K,.6*K,s*1.02,.42*K,z+k,'#33363a',.785]);return o;};
 const coal=()=>{const o=[...bogie(-4),...bogie(4),[2.7,.28,12,0,.98,0,'#2b2e31']],c='#6d3a32';for(const s of [-1,1]){o.push([.1,1.95,11.9,s*1.42,2.08,0,c],[.16,.16,12,s*1.44,3.05,0,'#58302a']);for(let k=-5.4;k<=5.5;k+=1.35)o.push([.14,1.85,.14,s*1.5,2.05,k,'#5d322b']);o.push([2.9,1.95,.1,0,2.08,s*5.95,c],[2.9,.16,.16,0,3.05,s*5.97,'#58302a'],[.3,.3,.7,0,.98,s*6.2,'#26292c']);}
  o.push([2.74,.3,11.8,0,2.62,0,'#16181a']);let q=11;const R=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const z=(R()-.5)*11,x=(R()-.5)*2.1,s=.45+R()*.75;o.push([s,s*.7,s*1.1,x,2.78+(1-Math.abs(x)/1.3)*.32-Math.abs(((z+16.5)%5.5)-2.75)*.05,z,['#1b1d1f','#232628','#141517'][i%3],R()*1.2,R()*1.2]);}return o;};
 const flatW=()=>{const o=[...bogie(-5,.68),...bogie(5,.68),[2.5,.24,FLATL-.4,0,.6,0,'#2b2e31']];for(let i=0;i<30;i++)o.push([2.96,.07,FLATL/30-.03,0,.745,-FLATL/2+(i+.5)*FLATL/30,i%3?'#86694a':'#775c40']);for(const s of [-1,1]){for(let i=0;i<14;i++)o.push([.05,.24,FLATL/14,s*1.49,.6,-FLATL/2+(i+.5)*FLATL/14,i%2?'#f0ede4':'#b5342c']);o.push([.3,.3,.7,0,.7,s*(FLATL/2+.2),'#26292c']);}return o;};
 const loco=()=>{const r='#8f2b26',g='#d7d3c8',k='#1b2126',o=[...bogie(-5),...bogie(5),[2.9,.5,16.4,0,1.15,0,'#3a3e42'],[2.8,2.1,15.6,0,2.45,0,r],[2.84,.32,15.64,0,2.1,0,g],[2.6,.3,15,0,3.62,0,'#5b6064'],[2.5,.9,.1,0,2.95,7.83,k],[2.5,.9,.1,0,2.95,-7.83,k],[2.9,.7,.3,0,1.25,8.1,g],[2.9,.7,.3,0,1.25,-8.1,g]];for(const s of [-1,1]){o.push([.06,.7,1.3,s*1.42,2.95,6.4,k],[.06,.7,1.3,s*1.42,2.95,-6.4,k]);for(let z=-4.2;z<=4.3;z+=1.4)o.push([.06,.62,.9,s*1.42,2.95,z,'#4b2320']);for(const z of [8.0,-8.0])o.push([.34,.34,.3,s*.95,1.75,z,'#fff6d8']);}for(const z of [-3,0,3])o.push([1.5,.35,1.6,0,3.85,z,'#474c50']);return o;};
 const goodsM=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.12}),wagons=(()=>{const G={loco:paint(loco()),coal:paint(coal()),flat:paint(flatW())};return TYPES.map(k=>{const m=new T.Mesh(G[k],goodsM);m.castShadow=!PHONE;m.receiveShadow=true;m.visible=false;m.rotation.order='YXZ';scene.add(m);return m;});})();
 const offs=[];{let q=0;for(const k of TYPES){offs.push(q+LENG[k]/2);q+=LENG[k]+GAP;}offs.total=q;}
 const Fv=15,Fin=.55,Fout=.42,STAND=60,flatAt=offs[TYPES.indexOf('flat')],cq=crossQ[1],stop=cq+flatAt,brakeT=Fv/Fin,brakeS=Fv*Fv/2/Fin,arriveT=(stop-brakeS)/Fv+brakeT,goT=Fv/Fout,goS=Fv*Fv/2/Fout,CYCLE=Math.ceil(arriveT+STAND+goT+Math.max(0,tracks[1].L+offs.total-stop-goS)/Fv)+8;
 if(CYCLE>PERIOD)console.warn('goods train too long');
 const headQ=now=>{let t=(now+PERIOD/2)%PERIOD;if(t<arriveT){const left=arriveT-t;return left>brakeT?stop-brakeS-(left-brakeT)*Fv:stop-Fin*left*left/2;}t-=arriveT;if(t<STAND)return stop;t-=STAND;return t<goT?stop+Fout*t*t/2:stop+goS+(t-goT)*Fv;};
 function freight(now,x,z,far){api.carry=null;api.flat=null;if(api.race){for(const w of wagons)w.visible=false;return false;}const H=headQ(now),t=tracks[1];
  wagons.forEach((w,i)=>{const q=H-offs[i],k=TYPES[i],h=LENG[k]*.36;if(q<h||q>t.L-h){w.visible=false;w.userData.at=null;return;}const A=at(t,q+h),B=at(t,q-h),cx=(A[0]+B[0])/2,cz=(A[1]+B[1])/2,r=Math.atan2(A[0]-B[0],A[1]-B[1]),ya=railH(A[0],A[1]),yb=railH(B[0],B[1]),y=.2+(ya+yb)/2;w.position.set(cx,y,cz);w.rotation.set(-Math.atan2(ya-yb,h*2),r,0);w.visible=Math.hypot(cx-x,cz-z)<far+15;
   if(k==='flat'){const was=w.userData.at;api.flat={x:cx,z:cz,c:Math.cos(r),s:Math.sin(r),y};if(was)api.carry=[cx-was[0],cz-was[1]];w.userData.at=[cx,cz];}else pos.push([cx,cz,Math.cos(r),Math.sin(r),LENG[k]/2]);});
  const ahead=cq-H;return ahead<120&&H-offs.total<cq+12;}

 const api={freeze:0,race:false,foot:0,carY:0,flat:null,carry:null,hill,now:()=>Date.now()/1000};
 // the empty wagon: whoever is high enough stands on it, everybody else runs into its side
 const onFlat=(x,z,m=0)=>{const f=api.flat;if(!f||api.freeze)return false;const dx=x-f.x,dz=z-f.z;return Math.abs(dx*f.c-dz*f.s)<1.5+m&&Math.abs(dx*f.s+dz*f.c)<FLATL/2+m;};
 const lift=(x,z)=>{const h=hill(x,z);return onFlat(x,z)?Math.max(h,api.flat.y+DECK):h;};
 const armHit=(x0,z0,x,z,y)=>{if(shut<.5)return false;for(const a of arms){const u=a.userData,q0=(x0-O[0])*D[0]+(z0-O[1])*D[1]-u.q,q1=(x-O[0])*D[0]+(z-O[1])*D[1]-u.q,s=(x-O[0])*SX+(z-O[1])*SZ;if(q0*q1<=0&&q0!==q1&&u.knock<.3&&s*Math.sign(u.s)<5&&s*Math.sign(u.s)>-1.6&&y<rise(u.q)+1.1){u.hold=api.now()+5;u.way=Math.sign(q1-q0)*Math.sign(u.q);return true;}}return false;};
 function touch(x,z,R,y=0){if(api.freeze)return null;{const f=api.flat;if(f&&y<f.y+DECK-.42){const dx=x-f.x,dz=z-f.z,u=dx*f.c-dz*f.s,v=dx*f.s+dz*f.c,a=1.5+R-Math.abs(u),b=FLATL/2+R-Math.abs(v);if(a>0&&b>0){const k=Math.sign(u)||1;return[f.c*k,-f.s*k,a];}}}for(const [cx,cz,c,s,L] of pos){const dx=x-cx,dz=z-cz;if(dx*dx+dz*dz>200)continue;const u=dx*c-dz*s,v=dx*s+dz*c,a=1.6+R-Math.abs(u),b=(L||10.1)+R-Math.abs(v);if(a>0&&b>0){const k=Math.sign(u)||1;return[c*k,-s*k,a];}}return null;}
 return Object.assign(api,{step,touch,near,floor,at,tracks,state,lift,onFlat,armHit,headQ,CYCLE,stopAt:arriveT,STAND,O,D,rise});
})();
/* ---------- fences along the streets ---------- */
{const hash=(a,b)=>{const v=Math.sin(a*12.9+b*78.2)*43758.5;return v-Math.floor(v);},look=new Map();for(const h of houses){const k=Math.floor(h[0]/30)*4096+Math.floor(h[1]/30);(look.get(k)||look.set(k,[]).get(k)).push(h);}
 const owner=(x,z)=>{let q=34,o=null;const i=Math.floor(x/30),j=Math.floor(z/30);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const h of look.get((i+a)*4096+j+b)||none){const e=Math.hypot(h[0]-x,h[1]-z);if(e<q){q=e;o=h;}}return o;};
 const lines=townRoads.filter(r=>r[0]>0&&r[0]<4&&r[3]!=='пл').concat(['kuz','conn','chk','gag','gag2','rud2','ekat2','ekat'].map(k=>[2,streets[k][0],streets[k][1],k,1]),townRoads.filter(r=>!r[0]));
 for(const [k,pts,w,name] of lines){const off=w/2+(k?2.2:5.2);for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b);if(L<4)continue;const u=(c-a)/L,v=(d-b)/L,ry=Math.atan2(-v,u),n=Math.max(1,Math.round(L/7)),l=L/n;
  for(const s of [-1,1])for(let j=0;j<n;j++){const q=(j+.5)*l,x=a+u*q-v*s*off,z=b+v*q+u*s*off,[e,m]=inv(x,z);
   if(e<-1010&&m<470&&m>60||e<-870&&e>-1010&&m>240)continue;          // the open centre of the town
   const o=owner(x-v*s*9,z+u*s*9);if(!o||x>-80&&x<75&&z>-125&&z<62)continue;let ok=true;for(const t of [-.34,0,.34]){const X=x+u*l*t,Z=z+v*l*t;if(roadDist(X,Z)<1.25||railway.near(X,Z)<4.5||nearSolid(X,Z,.5)||inWater(X,Z))ok=false;}
   if(!ok||shore(x,z)[0]<14||MESTA.open(x,z)||KRAS.open(e,m)||OBLIK.open(e,m))continue;const id=hash(o[0],o[1]),col=fences[id*fences.length|0],h=1.5+id*.45,gate=hash(x|0,z|0)<.14;
   if(gate){put(unit,plain,x,.95,z,l*.55,1.75,.07,ry,0,0,col);for(const t of [-.3,.3])put(unit,brickM,x+u*l*t,1.05,z+v*l*t,.42,2.1,.42,ry,0,0,bricks[id*4|0]);}
   else if(id<.72)put(unit,fenceM,x,h/2+.06,z,l+.04,h,.05,ry,0,0,col);
   else if(FAST)put(unit,wallM,x,.7,z,l,1.1,.05,ry,0,0,col);
   else{for(const y of [.4,1.1])put(unit,plain,x,y,z,l,.07,.05,ry,0,0,col);for(let t=-l/2+.12;t<l/2;t+=.27)put(unit,plain,x+u*t,.72,z+v*t,.11,1.3,.03,ry,0,0,col);}
   put(unit,plain,x-u*l/2,.95,z-v*l/2,.1,1.9,.1,ry,0,0,B0);solid(x,z,l,.16,ry,1.8);}}}}

/* ---------- cars standing in the streets, as in the street photographs: common shapes without badges ---------- */
const carGeo=Object.fromEntries(['sedan','wagon','jeep','van','bus'].map(k=>[k,CARS.parked(k)])),carM=CARS.material();
const paints={sedan:['#7a1f2a','#8d9296','#e8e8e4','#2b3a4a','#4a6a55','#b9a27a'],wagon:['#4d5a62','#a8adb0','#5a2230'],jeep:['#1f2724','#4a5a40','#d9d9d4'],van:['#2c5f96','#e6e6e2'],bus:['#eeeeea','#c9b98a']};
function auto(kind,x,z,ry){if(nearSolid(x,z,1.5))return;put(carGeo[kind],carM,x,.05,z,1,1,1,ry,0,0,C(pick(paints[kind])));put(plane,ao,x,.07,z,2.6,5.4,1,ry,-Math.PI/2);const L=kind==='van'||kind==='bus'?5.1:4.3;solid(x,z,1.75,L,ry,1.5);garden.push([x,z,4]);}
const kinds=['sedan','sedan','sedan','wagon','jeep','van','bus'],park=(e,n,E1,N1,p=.75)=>{const [a,b]=conv(e,n),[c,d]=conv(E1,N1),L=Math.hypot(c-a,d-b),cnt=Math.floor(L/3),ry=Math.atan2(c-a,d-b)+Math.PI/2+(rand()<.5?Math.PI:0);for(let i=0;i<cnt;i++)if(rand()<p){const t=(i+.5)/cnt,x=a+(c-a)*t,z=b+(d-b)*t;if(roadDist(x,z)>2.6)auto(pick(kinds),x,z,ry);}};
for(const [x,z,r,c] of lotCars){put(carGeo.sedan,carM,x,.05,z,1,1,1,r,0,0,C(c));put(plane,ao,x,.07,z,2.6,5.4,1,r,-Math.PI/2);solid(x,z,1.75,4.3,r,1.5);}
park(-1030,358,-1014,396);park(-1000,262,-966,280);park(-1112,528,-1088,540);park(-1236,238,-1190,262,.4);park(-1180,602,-1160,612,.6);park(-1130,560,-1112,552,.7);
for(const [k,pts,w] of townRoads){if(k>2)continue;for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b);for(let q=14;q<L-8;q+=k?46:34)if(rand()<(k?.3:.36)){const s=rand()<.5?-1:1,u=(c-a)/L,v=(d-b)/L,o=w/2+(k?1.15:2.1),x=a+u*q-v*s*o,z=b+v*q+u*s*o,[e]=inv(x,z);if(!k&&e>-600)continue;if(roadDist(x,z)>(k?1:1.9)&&!(x>-135&&x<135&&z>-125&&z<64))auto(roadDist(x,z)>.8?pick(kinds):'sedan',x,z,Math.atan2(u*s,v*s));}}}

const within=(e,n,p)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>n!==d>n&&e<(c-a)*(n-b)/(d-b)+a)q=!q;}return q;};
const WOODS=TOWN.woods.concat([[[60,-640],[240,-634],[618,-614],[640,-590],[660,-560],[790,-545],[790,-700],[60,-700]],[[230,340],[262,300],[380,300],[405,334],[372,366],[352,380]],[[522,150],[560,230],[700,460],[800,470],[800,40],[740,-60],[690,60],[600,170],[560,140]]]).map(p=>({p,b:[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))],low:p[0][0]===-152}));
{const floor=gritty('#4a4d2e',5,['#2a2c1a66','#6b6a3c55','#37301f55']);for(const w of WOODS)flat(w.p.map(q=>conv(...q)),floor,.0125);}
// Trees: every crown of the satellite picture is one tree at its own place (town_trees.py). 5 bytes: east and north from (-1400,-700) in 5 cm, half width of the crown, wood or not.
KRAS.build({T,put,solid,board,frame,plain,ribbon,conv,houses,garden,gravel,geo:{unit,...geo},mats:{...mats,mat}});
MESTA.build({T,put,solid,board,own,frame,plain,asphalt,ribbon,conv,rand,gravel,auto,garden,geo:{unit,...geo},mats:{...mats,mat},lamp:new T.MeshStandardMaterial({color:'#fff0cf',emissive:'#ffd99a',emissiveIntensity:.6})});
// Round the pond they are set by hand from the sharp picture: [e,n,height,kind] with 0 narrow, 1 birch, 2 round, 3 fir, 4 shrub.
const SHORE=[[286,60],[345,60],[372,60],[402,73],[452,112],[502,158],[505,214],[492,232],[440,233],[420,231],[404,226],[388,224],[396,180],[372,170],[346,146],[299,143],[286,146]],
 POND=[[287.7,72.7,13,1],[294,82.7,12,1],[297.7,94,10,1],[302.5,82.5,13,1],[307.7,77,14,1],[311.5,70.5,12,1],[317.7,74,13,1],[321,81,14,1],[327.7,76,13,2],[334,85,14,1],[341,88,13,1],[343,81,12,1],[348.6,89,14,1],[350.5,78,13,2],[356.5,74.5,11,2],[357.3,83,14,1],[361.4,99.5,11,1],[355.4,93,12,1],[290,132,15,2],[297,137.5,14,2],[302.5,131,11,1],[288,121,14,1],[292,112,11,2],
  [390.5,87,10,1],[394,80.5,10,2],[397,94,12,1],[401,101,12,1],[402.5,90.5,10,2],[410,113.5,12,1],[411.8,105.5,10,2],[416.4,119.5,11,1],[421.8,121,12,1],[425.5,116.5,10,2],[464.5,167.5,13,2],[459.5,163.5,9,2],[474.5,144,8,2],[480,146.8,8,1],[456.4,128.6,5,2],[498,172,6,1],[491.8,225,8,2],[499,217,7,2],[376.2,83.8,8,1],[374.9,85.4,6.5,1],
  [427,130.5,3.4,4],[424,132.5,2.6,4],[431,130,2.8,4],[445.5,117.7,2.2,4],[491,166,2.4,4],[488,153,2.2,4],[393.6,219.5,1.8,4],[380,121.5,1.8,4],[404,172,1.6,4],[385,108,1.4,4]];
const shrubAt=(x,z,s,m=bush)=>{if(s>1.3){const p=stepBack(x,z,s*.5-.6);if(!p)return;[x,z]=p}put(blob,bushCore,x,s*.22,z,s*.68,s*.5,s*.68,rand()*6);put(bushGeo,m,x,s*.24,z,s*1.12,s*.82,s*1.12,rand()*6);};
for(const [e,n,r] of BOLNICA.clear)garden.push([...conv(e,n),r]);
BOLNICA.build({T,put,solid,board,frame,plain,asphalt,ribbon,conv,inv,rand,gravel,auto,garden,fir,turn:REALRY,geo:{unit,...geo},mats:{...mats,mat}});
OBLIK.skver({T,put,solid,frame,plain,conv,flat,fir,C,gritty,rand,asphalt,gravel,linden:(x,z,h)=>derevo('lipa',x,z,h),thuja:(x,z,h)=>derevo('tuya',x,z,h),geo:{unit,...geo}});
let sown=0;garden.push([...conv(-1070,470),30]);   // the paved square at the station
{const busy=new Map();for(const g of garden){const r=g[2]+4;for(let i=Math.floor((g[0]-r)/20);i<=Math.floor((g[0]+r)/20);i++)for(let j=Math.floor((g[1]-r)/20);j<=Math.floor((g[1]+r)/20);j++){const k=i*4096+j;(busy.get(k)||busy.set(k,[]).get(k)).push(g);}}
 const taken=(x,z)=>(busy.get(Math.floor(x/20)*4096+Math.floor(z/20))||none).some(g=>Math.hypot(g[0]-x,g[1]-z)<g[2]),low=WOODS.find(w=>w.low),free=(x,z,R)=>roadDist(x,z)>R&&!inside(x,z,1.5,1)&&!inWater(x,z)&&shore(x,z)[0]>.8&&railway.near(x,z)>5.5;
 for(const [e,n,h,k] of POND){const [x,z]=conv(e,n);if(roadDist(x,z)<.9||inside(x,z,.6,1)||inWater(x,z))continue;sown++;if(k===4)shrubAt(x,z,h);else if(k===3)fir(x,z,h);else woods(x,z,h,k,.12);}
 // the crowns of the plan, thinned to what the satellite shows (redko.js)
 const b=atob(TOWN.trees),v=i=>b.charCodeAt(i)+256*b.charCodeAt(i+1),list=[];TOWN.trees=null;
 for(let i=0;i<b.length;i+=5){const e=v(i)/20-1400,n=v(i+2)/20-700,c=b.charCodeAt(i+4),wood=c>127,[x,z]=conv(e,n);if(x>-59&&x<76&&z>-112&&z<31||within(e,n,SHORE)||e<OBLIK.west(e,n,RIM[0],0)||e>RIM[1]||n<RIM[2]||n>RIM[3])continue;if(!free(x,z,wood?1.5:1.1)||taken(x,z))continue;list.push([e,n,wood,(c&127)/30]);}
 for(const [e,n,,r,kind] of REDKO(list,(e,n)=>nearRoad(...conv(e,n))?.[0]??99)){const [x,z]=conv(e,n);sown++;
  if(low&&e>low.b[0]&&e<low.b[1]&&n>low.b[2]&&n<low.b[3]&&within(e,n,low.p)){woods(x,z,3.6+rand()*3.4,2,.04);continue;}
  if(kind==='low'){rand()<.5?shrubAt(x,z,1.5+rand()*1.1,rand()<.7?bush:hosta):derevo('yablonya',x,z,2.9+rand()*.8);continue;}
  const wood=kind==='wood',h=wood?9.5+rand()*5.5:3.4+r*1.25+rand()*1.2,q=rand();if(q<(wood?.13:.05))fir(x,z,h*1.05);else woods(x,z,h,q<(wood?.34:.16)?1:2,.12);}
 // beyond the edge of the map a belt of trees closes the view
 const step=FAST?11:9,Q=OBLIK.P;for(const [a,b,c,d] of[[RIM[0]-28,RIM[1]+28,RIM[2]-28,RIM[3]+28],[Q[0]-26,RIM[0]-28,Q[1]-26,Q[2]+26]])for(let e0=a;e0<b;e0+=step)for(let n0=c;n0<d;n0+=step){const e=e0+(rand()-.5)*step*.9,n=n0+(rand()-.5)*step*.9;if(e>OBLIK.west(e,n,RIM[0],0)&&e<RIM[1]&&n>RIM[2]&&n<RIM[3]||rand()>.8)continue;const [x,z]=conv(e,n);if(!free(x,z,2.4))continue;sown++;rand()<.17?fir(x,z,9+rand()*7):woods(x,z,10+rand()*6,rand()<.3?1:2,.1);}}

LAND.build({T,put,solid,board,own,frame,plain,asphalt,ribbon,shoulder,gravel,dirt,rand,FAST,tex,woods,fir,derevo,treeOk,auto,roadDist,inside,townHouse,houses,shrub:shrubAt,reed:(x,z,h)=>put(clump,reedM,x,.02,z,.9,h,.9,rand()*6),strip:(m,t,y,k)=>{const c=chunkAt((t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3);let q=(c.strips||=new Map()).get(m);if(!q)c.strips.set(m,q={p:[],u:[],i:[]});const o=q.p.length/3;for(const [a,b] of t){q.p.push(a,y,b);q.u.push(a*k,b*k)}q.i.push(o,o+1,o+2)},geo:{unit,...geo},mats:{...mats,mat}});
/* ---------- assemble ---------- */
for(const [x,z,h,i,kind] of DEREVO.wait||[])DEREVO.plant(put,kind||['tuya','bereza','lipa'][i],x,z,h);
// three.js r152 keeps one program for a material, so a material coloured by instance somewhere has to be so everywhere (else it turns black)
const colored=new Set([concrete]);for(const c of chunks.values())for(const [,byM] of c.parts)for(const [m,a] of byM)if(a.c.some(Boolean))colored.add(m);
/* ---------- Serpukhov (bath.js) and the way there: the end of Malakhovskoe highway ---------- */
BATH.build({T,put,solid,board,own,frame,plain,asphalt,rand,tex,colored,geo:{unit,...geo},mats:{...mats,mat}});
SAMA.build({T,put,solid,board,own,frame,plain,asphalt,ribbon,conv,shoulder,gravel,dirt,rand,FAST,tex,colored,auto,lamp:new T.MeshStandardMaterial({color:'#fff0cf',emissive:'#ffd99a',emissiveIntensity:.6}),geo:{unit,...geo},mats:{...mats,mat}});
MAL.build({T,put,solid,board,own,frame,plain,asphalt,ribbon,conv,woods,fir,near,shoulder,gravel,rand,FAST,lamp:new T.MeshStandardMaterial({color:'#fff0cf',emissive:'#ffd99a',emissiveIntensity:.6}),geo:{unit,...geo},mats:{...mats,mat},car:(x,z,ry,i)=>auto(['sedan','wagon','jeep','sedan','van'][i%5],x,z,ry)});
const bathRoads=[[0,[[-74,90],[74,90]],9,'Борисовское шоссе'],[1,[[-33,86],[-33,-8]],7,''],[1,[[-33,-7.4],[43,-7.4]],7,''],[1,[[43,-7.4],[43,86]],7,'']];for(const [k,p,w] of bathRoads){const q=p.map(([u,v])=>BATH.at(u,v));townRoads.push([k,q,w,'',1]);roads.push([...q[0],...q[1],w])}

for(const c of chunks.values()){
 for(const [m,q] of c.strips||[]){const g=new T.BufferGeometry();q.i=REL.cut(q.p,q.u,q.i);const n=new Float32Array(q.p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(q.i);const o=new T.Mesh(g,m);o.userData.noCast=true;o.frustumCulled=false;c.g.add(o);}c.strips=null;
 for(const [g,byM] of c.parts)for(const [m,a] of byM){const o=new T.InstancedMesh(g,m,a.m.length);a.m.forEach((v,i)=>o.setMatrixAt(i,v));if(colored.has(m)){const w=C('white');a.c.forEach((v,i)=>o.setColorAt(i,v||w));}if(m===ao)o.userData.noCast=true;o.frustumCulled=!m.userData.depth;c.g.add(o);}
 for(const o of c.g.children)if(o.isMesh&&!o.isInstancedMesh)o.geometry=REL.bend(o.geometry);c.parts=null;c.g.updateMatrixWorld(true);c.g.traverse(o=>o.matrixAutoUpdate=false);scene.add(c.g);}
const list=[...chunks.values()],ball=new T.Sphere(),fru=new T.Frustum(),pv=new T.Matrix4(),R=SIZE*.71+9;
let target=null,eye=null;
function mirror(camera){
 if(FAST||!renderer.isWebGLRenderer)return;
 if(!target){target=new T.WebGLRenderTarget(768,432,{type:T.HalfFloatType});eye=new T.PerspectiveCamera();uni.uRefl.value=target.texture;}
 const h=.055+REL.up(cx,cz),q=new T.Vector3();camera.updateMatrixWorld();camera.getWorldDirection(q);
 eye.position.set(camera.position.x,2*h-camera.position.y,camera.position.z);eye.up.set(0,-1,0);eye.lookAt(eye.position.x+q.x,eye.position.y-q.y,eye.position.z+q.z);
 eye.fov=camera.fov;eye.aspect=camera.aspect;eye.near=.1;eye.far=300;eye.updateProjectionMatrix();eye.updateMatrixWorld();
 uni.uMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
 const was=renderer.getRenderTarget(),dim=renderer.shadowMap.needsUpdate;lake.visible=false;renderer.shadowMap.needsUpdate=false;uni.uHas.value=0;
 WORLD.dive?.(true);renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,eye);WORLD.dive?.(false);renderer.setRenderTarget(was);renderer.shadowMap.needsUpdate=dim;lake.visible=true;uni.uHas.value=1;
}
function frameStep(t,camera,overview,everything){
 DEREVO.step(camera,scene);
 uni.uTime.value=t;camera.updateMatrixWorld();fru.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const {x,z}=camera.position,far=overview?430:phoneFar()+3;
 for(const c of list){const q=Math.hypot(c.x-x,c.z-z);c.g.block=q/40|0;c.g.visible=everything?q<150+R:q<far+R&&fru.intersectsSphere(ball.set(P.set(c.x,4,c.z),R));}
 railway.step(t,x,z,far);
 const dist=Math.hypot(Math.max(box0[0]-x,0,x-box0[1]),Math.max(box0[2]-z,0,z-box0[3]));lake.visible=lake.bank.visible=dist<far;
 if(dist<130&&!water_.free&&!overview&&!everything&&fru.intersectsSphere(ball.set(P.set(cx,0,cz),165)))mirror(camera);else uni.uHas.value=0;
}
const RU={rud1:'1-й Рудневский проезд',kuz:'улица Володи Кузьмина',conn:'улица Володи Кузьмина',chk:'улица Чкалова',gag:'улица Гагарина',gag2:'улица Гагарина',rud2:'2-й Рудневский проезд',east:'2-й Рудневский проезд',ekat:'Екатериновка',ekat2:'Екатериновка',rudW:'улица Руднева',rudE:'улица Руднева',shore:'Парк «Маяк»',shore2:'Парк «Маяк»',foot:'Парк «Маяк»',gaz:'Парк «Маяк»',park:'Парк «Маяк»'};
const named=[[-130,56,130,56,'улица Руднева'],[-62,56,-62,-130,'улица Володи Кузьмина'],[42,56,42,-130,'1-й Рудневский проезд']];for(const k in streets)for(let i=0;i<streets[k][0].length-1;i++)named.push([...streets[k][0][i],...streets[k][0][i+1],RU[k]]);for(const [,p,,name] of townRoads)if(name&&!RU[name])for(let i=0;i<p.length-1;i++)named.push([...p[i],...p[i+1],name]);
let nameAt=[1e9,0,''];
function street(x,z){if(x<LAND.LINE)return LAND.street(x,z);if(x<-2600)return HALLS.title(x);const cafe=SAMA.room(x,z);if(cafe)return cafe==='hall'?'Кафе «Самарканд»':'Кухня';const m=MFK.where(x,z);if(m)return{lobby:'МФК',stairs:'МФК · лестница',gym:'МФК · спортзал',sky:'Скайдом'}[m];if(x>1500){const [u,v]=BATH.to(x,z),k=BATH.room(u,v);return {ent:'Баня №1 · касса',cafe:'Баня №1 · кафе',dress:'Баня №1 · раздевалка',wc:'Баня №1 · туалет',wash:'Баня №1 · мыльная',steam:'Баня №1 · парная'}[k]||ICEHALL.names[ICEHALL.room(u,v)]||'Серпухов'}if(x>-60&&x<74&&z>-124&&z<48)return'';if(Math.hypot(x-nameAt[0],z-nameAt[1])<6)return nameAt[2];let q=1e9,o='';if(shore(x,z)[0]<26)o='Парк «Маяк»';else for(const [a,b,c,d,n] of named){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),e=Math.hypot(x-a-u*t,z-b-v*t);if(e<q){q=e;o=n;}}nameAt=[x,z,o[0].toUpperCase()+o.slice(1)];return nameAt[2];}
const spot=(id,title,hint,e,n)=>{const [x,z]=conv(e,n);return{id,title,hint,x,z};},metas=[...LAND.metas(),{id:'stroika',title:'Новый корпус школы',hint:'Три этажа, крыша уже стоит. Напротив парковки за Мак-Нилосом.',x:41,z:-106},{id:'krasny',title:'Красный дом',hint:'Семейное общежитие, 2-й Рудневский проезд. Рядом детская площадка.',x:KRAS.door[0],z:KRAS.door[1]},{id:'vydacha',title:'Пункт выдачи',hint:'Комсомольский проезд, 12А. Сюда привозят заказы.',x:MESTA.pvz[0],z:MESTA.pvz[1]},spot('hospital','Больница','Заокская больница на Садовой: поликлиника, стационар, скорая помощь.',...BOLNICA.at),spot('samarkand','Кафе «Самарканд»','Плов, шурпа, лагман и самса. У Велегожского шоссе.',-588.4,1757.2),spot('malahovo','Малахово','«Пятёрочка», кафе и большая парковка.',1358,1990),spot('most','Мост','Объезд через железную дорогу: Велегожское шоссе.',-1812,1441),{id:'banya',title:'Баня №1, Серпухов',hint:'Парная, бассейн, кафе, двор с беседками. Рядом Ледовая арена.',x:BATH.X+4.5,z:BATH.Z-9,far:true},{id:'arena',title:'Ледовая арена, Серпухов',hint:'Каток с шайбой и воротами, трибуны, прокат коньков и магазин.',x:BATH.X-23,z:BATH.Z+ICEHALL.door,far:true},spot('mayak','Парк «Маяк»','Пруд, маяк на островке, мостик над водой и скамейка посреди пруда.',375,111),spot('station','Станция Тарусская','Вокзал, платформы и электрички.',-1090,488),spot('mall','Торговый центр','Улица Поленова, центр посёлка.',-1046,372),spot('crossing','Железнодорожный переезд','Шлагбаумы опускаются перед поездом.',-725,97),spot('square2','Площадь Ленина','Дом культуры и магазины.',-1205,238),spot('hospital','Больница','Круг на Малаховском шоссе.',-120,697),spot('press','Восточная улица','Издательство и коттеджи.',300,455),spot('loop','Благовещенская улица','Коттеджи за университетом.',655,-500)];
const walkers=[[streets.park[0].at(-1),streets.park[0][0]],[conv(329,117),conv(355,152)],[conv(231,-62),conv(290,-16)],[conv(-1090,420),conv(-1060,362)],[conv(-1040,520),conv(-1062,480)]].map(([a,b])=>[...a,...b,2]);
return {solid,redhouse:KRAS.door,cards,sown,colored,mfk,carGeo,carM,near,street,railway,rails:TOWN.rails.map(l=>l.map(p=>conv(...p))),asphalt,streets,BOUNDS,roads,houses,pond,blocked,push,ground,away,inside,frameStep,metas,walkers,conv,inv,roadDist,isle,noCar:null,water_,hard,wet,shore,plain,water,RU,townRoads,woodsAt:WOODS.map(o=>o.p),roadMats:[paveGrey,dirt,shoulder,gravel,dash,concrete,pave],greenery:[...DEREVO.mats.map(m=>[m,'leaf']),...cards.map(m=>[m,'leaf']),...vegetation.map(m=>[m,'leaf']),[bush,'bush'],[hosta,'bush'],[bushCore,'bush'],[needles,'fir'],[reedM,'reed'],[lake.bank.material,'reed']]};
}
