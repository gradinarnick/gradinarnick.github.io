// Streets north of the campus and the pond "Маяк". Geometry of streets and water: © OpenStreetMap contributors (ODbL).
// Drawn in square chunks, only those near the camera are visible. Points are metres east/north of 54.7305, 37.4165.
function northBuild(env){
const {T,scene,renderer,mat,tex,paving,unit,rand,geo,mats,campusTrees}=env;
const asphalt=mats.gritty('#4b4b4a',5,['#2a2a2a55','#8a888444','#5e5d5a55']);
const {prism,plane,disc,cyl,cone4,blob,barrel,spruceGeo,octa,bushGeo}=geo,{concrete,pave,rose,curb,glass,needles,trunk,vegetation,ao,bush,hosta,bushCore,boards,sheet,masonry,gritty,surfaced}=mats;
const FAST=PHONE||!renderer.isWebGLRenderer,TAU=Math.PI*2;
const conv=(e,n)=>[.8829*(e-87)-.4695*(n+220.7),-.4695*(e-87)-.8829*(n+220.7)];
const line=s=>s.split(' ').map(p=>p[0]==='@'?p.slice(1).split(',').map(Number):conv(...p.split(',').map(Number)));
const BOUNDS=[-335,262,-690,66],REALRY=.4887;                    // REALRY: turn of an object that runs east-west

/* ---------- chunks ---------- */
const SIZE=110,chunks=new Map(),M=new T.Matrix4(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler();
function chunkAt(x,z){const i=Math.floor(x/SIZE),j=Math.floor(z/SIZE),k=i+','+j;let c=chunks.get(k);if(!c)chunks.set(k,c={x:(i+.5)*SIZE,z:(j+.5)*SIZE,parts:new Map(),g:new T.Group()});return c;}
function put(g,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,color=null){
 const c=chunkAt(x,z);let byM=c.parts.get(g);if(!byM)c.parts.set(g,byM=new Map());let a=byM.get(m);if(!a)byM.set(m,a={m:[],c:[]});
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
const round2x=p=>{for(let k=0;k<2;k++)p=p.flatMap(([a,b],i)=>{const [c,d]=p[(i+1)%p.length];return[[a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75]]});return p;};
const pond=round2x(line('249,48 255,64 263,68 275,72 290,86 303,97 318,93 326,87 331,94 338,97 348,92 353,97 357,103 363,113 373,116 377,123 386,129 389,131 393,132 395,131 397,128 396,110 402,114 414,120 420,122 419,129 424,134 428,134 431,131 443,148 453,152 460,160 455,163 463,180 466,181 469,176 469,173 481,173 486,173 492,180 498,195 501,204 497,214 482,232 479,233 474,235 469,229 468,225 465,223 461,227 451,222 446,222 441,227 435,234 429,231 426,225 434,216 433,206 430,196 414,180 409,178 406,173 402,168 390,159 381,161 366,148 358,146 349,134 345,115 324,102 312,105 298,114 297,97 279,86 265,74 250,65'));
const box0=pond.reduce((b,[x,z])=>[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],z),Math.max(b[3],z)],[1e9,-1e9,1e9,-1e9]);
function inWater(x,z){if(x<box0[0]||x>box0[1]||z<box0[2]||z>box0[3])return false;let q=false;for(let i=0,j=pond.length-1;i<pond.length;j=i++){const [a,b]=pond[i],[c,d]=pond[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)q=!q;}return q;}
function shore(x,z){let best=[1e9,0,0];for(let i=0,j=pond.length-1;i<pond.length;j=i++){const [a,b]=pond[j],[c,d]=pond[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),px=a+u*t,pz=b+v*t,q=Math.hypot(x-px,z-pz);if(q<best[0])best=[q,px,pz];}return best;}
const isle=[...conv(404.6,137.6),4.4],span=[conv(393.2,130.6),null],jetty=[conv(409.5,180.5),conv(419,172)];
{const [ax,az]=span[0],d=Math.hypot(isle[0]-ax,isle[1]-az);span[1]=[isle[0]+(ax-isle[0])/d*3.5,isle[1]+(az-isle[1])/d*3.5];}
const along=([[a,b],[c,d]],x,z)=>{const u=c-a,v=d-b,L=Math.hypot(u,v),t=((x-a)*u+(z-b)*v)/L;return [t/L,((x-a)*v-(z-b)*u)/L,L];};
const FLOOR=.78,hump=t=>.12+(FLOOR-.12)*t+.95*Math.sin(Math.PI*Math.max(0,Math.min(1,t)));
function ground(x,z){   // height of the floor under the feet
 if(z>-250)return 0;const [t,s]=along(span,x,z);if(Math.abs(s)<1.1&&t>-.04&&t<1.02)return t<0?.12*(1+t/.04):hump(t);
 const r=Math.hypot(x-isle[0],z-isle[1]);if(r<isle[2]+.2)return FLOOR;
 const [u,v]=along(jetty,x,z);return Math.abs(v)<1.15&&u>-.06&&u<1.02?(u<0?.3*(1+u/.06):.3):0;
}
const dry=(x,z)=>{const [t,s]=along(span,x,z);if(Math.abs(s)<.78&&t>-.1&&t<1.05)return true;if(Math.hypot(x-isle[0],z-isle[1])<isle[2]-.75)return true;const [u,v]=along(jetty,x,z);return Math.abs(v)<.9&&u>-.2&&u<.965;};
const fords=[];   // where a footpath crosses the narrow arm of the pond
const wet=(x,z)=>inWater(x,z)&&!dry(x,z)&&!fords.some(([a,b])=>Math.hypot(a-x,b-z)<1.25);
const blocked=(x,z)=>x<BOUNDS[0]||x>BOUNDS[1]||z<BOUNDS[2]||z>BOUNDS[3]||inside(x,z,.27)||wet(x,z);
function push(x,z,R,hit){   // for the car: every wall within R gives (nx,nz,depth)
 for(const o of near(x,z)){const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,qu=Math.max(-o.w,Math.min(o.w,u)),qv=Math.max(-o.d,Math.min(o.d,v));let nu=u-qu,nv=v-qv,l=Math.hypot(nu,nv),deep;
  if(l>=R)continue;if(l>1e-4){nu/=l;nv/=l;deep=R-l}else{const a=o.w-Math.abs(u),b=o.d-Math.abs(v);if(a<b){nu=Math.sign(u)||1;nv=0;deep=a+R}else{nu=0;nv=Math.sign(v)||1;deep=b+R}}
  hit(nu*o.c+nv*o.s,-nu*o.s+nv*o.c,deep);return;}
 if(x>box0[0]-R&&x<box0[1]+R&&z>box0[2]-R&&z<box0[3]+R){const w=inWater(x,z),[q,px,pz]=shore(x,z);if(w||q<R){const k=(w?-1:1)/(q||1);hit((x-px)*k,(z-pz)*k,w?q+R:R-q);}}
}

const greens=['#ffffff','#e6f0c8','#cfe0b0','#d9cf8a','#f0c867','#e8a95a'].map(c=>new T.Color(c)),cards=[...vegetation].map(m=>{const c=m.clone();c.map=m.map;c.color.set('#c9d2bd');return c;});

/* ---------- streets ---------- */
const roads=[];
function ribbon(pts,w,m,y){  // one mitred strip, cut into chunk-sized pieces
 const side=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],n=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l]},d1=i?n([p[0]-a[0],p[1]-a[1]]):null,d2=i<pts.length-1?n([b[0]-p[0],b[1]-p[1]]):null,d=n([(d1?.[0]||0)+(d2?.[0]||0),(d1?.[1]||0)+(d2?.[1]||0)]),k=d1&&d2?1/Math.max(.55,d[0]*d1[0]+d[1]*d1[1]):1;return [-d[1]*k,d[0]*k];});
 for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/60));
  for(let j=0;j<n;j++){const pos=[],uv=[];for(const t of [j/n,(j+1)/n]){const x=ax+(bx-ax)*t,z=az+(bz-az)*t,sx=side[i][0]+(side[i+1][0]-side[i][0])*t,sz=side[i][1]+(side[i+1][1]-side[i][1])*t;for(const k of [-1,1]){pos.push(x+sx*k*w/2,y,z+sz*k*w/2);uv.push(k*.5+.5,t);}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,1,3,2]);
   own(g,m,(pos[0]+pos[6])/2,(pos[2]+pos[8])/2);}}
}
// smooth the corners of a polyline
const soft=(pts)=>{const o=[pts[0]];for(let i=1;i<pts.length-1;i++){const [a,b]=pts[i-1],[c,d]=pts[i],[e,f]=pts[i+1],l1=Math.hypot(c-a,d-b),l2=Math.hypot(e-c,f-d),r1=Math.min(.4,7/l1),r2=Math.min(.4,7/l2),p=[c+(a-c)*r1,d+(b-d)*r1],q=[c+(e-c)*r2,d+(f-d)*r2];for(let k=0;k<=4;k++){const t=k/4,u=1-t;o.push([u*u*p[0]+2*u*t*c+t*t*q[0],u*u*p[1]+2*u*t*d+t*t*q[1]]);}}o.push(pts.at(-1));return o;};
const shoulder=gritty('#7d7355',4,['#3b362e55','#a8a19055','#5b6b3a66']),dirt=gritty('#8a7554',4,['#4f402a55','#b7a27a55','#6c5a3c66']);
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
 rudW:[line('@-129,56 @-335,56'),7.5,asphalt],rudE:[line('@129,56 @262,56'),7.5,asphalt],
 shore:[line('287,143 320,111'),2.2,dirt],shore2:[line('324,113 340,136 356,152 372,166 388,172 400,184 416,202 420,214 412,224 402,227'),2,dirt],
 foot:[line('233,-11 240,-6 257,20 269,37 281,52 277,58 296,75 305,84 311,92 320,107'),2,dirt],
 park:[line('446,106 434,101 420,101 406,102 394,106 387,114 387,122 392,129.6'),2.6,pave]
};
{let y=.02;for(const k in streets){const s=streets[k],w=s[1],car=w>3.4;s[0]=soft(s[0]);y+=.0016;if(car&&s[2]===asphalt)ribbon(s[0],w+1.5,shoulder,y-.012);ribbon(s[0],w,s[2]===pave?(()=>{const m=concrete;return m})():s[2],y+(car?.012:.004));
 for(let i=0;i<s[0].length-1;i++)roads.push([...s[0][i],...s[0][i+1],w]);}}
const base=[[-130,56,130,56,7.5],[-62,56,-62,-130,6],[42,56,42,-130,5.5]],all=roads.concat(base);
const roadDist=(x,z)=>{let q=1e9;for(const [a,b,c,d,w] of all){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));q=Math.min(q,Math.hypot(x-a-u*t,z-b-v*t)-w/2);}return q;};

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
const lots=[];
const freeLot=(x,z,r)=>!lots.some(([a,b])=>Math.hypot(a-x,b-z)<r)&&roadDist(x,z)>6.4&&!(x>-79&&x<74&&z>-124&&z<70)&&!inWater(x,z)&&shore(x,z)[0]>15;
function lot(x,z,ry,fence=true){lots.push([x,z]);house(x,z,ry);
 if(fence){const c=Math.cos(ry),s=Math.sin(ry),col=pick(fences),v=7.4;for(const [u,w] of [[-7.6,8.2],[5.4,12.6]]){const X=x+u*c+v*s,Z=z-u*s+v*c;if(roadDist(X,Z)<1.4||roadDist(X+w/2*c,Z-w/2*s)<1.2||roadDist(X-w/2*c,Z+w/2*s)<1.2)continue;put(unit,fenceM,X,.92,Z,w,1.65,.06,ry,0,0,col);for(let k=-1;k<=1;k++)put(unit,plain,X+k*w/2*c,.95,Z-k*w/2*s,.11,1.9,.11,ry,0,0,B);solid(X,Z,w,.14,ry,1.75);}}
 if(rand()<.6){const u=rand()<.5?-9.5:9.5,c=Math.cos(ry),s=Math.sin(ry);if(roadDist(x+u*c-3*s,z-u*s-3*c)>3)woods(x+u*c-3*s,z-u*s-3*c,4.5+rand()*2.5,2);}
}
// the village by the pond stands in rows on the satellite picture
for(const [n,e0,e1,k] of [[251,262,372,1],[238,262,372,-1],[277,262,372,1],[302,262,372,-1],[212,300,382,1]])for(let e=e0;e<=e1;e+=27){const [x,z]=conv(e+(rand()-.5)*3,n);if(roadDist(x,z)>5&&!lots.some(([a,b])=>Math.hypot(a-x,b-z)<11))lot(x,z,REALRY+(k>0?Math.PI:0),false);}
for(const [k,step] of [['rudW',25],['rudE',25],['kuz',24],['chk',25],['rud2',24],['conn',24],['east',26],['gag',26],['gag2',26],['ekat2',27],['ekat',27]]){const pts=streets[k][0];let next=10;
 for(let i=0,run=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;while(next<run+L){const q=next-run;for(const s of [-1,1]){const x=a+u*q-v*s*14.5,z=b+v*q+u*s*14.5;if(x>BOUNDS[0]&&x<BOUNDS[1]&&freeLot(x,z,19)&&rand()<.93)lot(x,z,Math.atan2(v*s,-u*s)+(0));}next+=step;}run+=L;}}

/* ---------- teaching centre, greenhouses and fields east of the road ---------- */
{const film=mat('#e6efec',{roughness:.35,transparent:false}),rib=C('#9aa6a4');
 const [ux,uz]=(()=>{const [a,b]=conv(290,-16),[c,d]=conv(450,111),l=Math.hypot(c-a,d-b);return[(c-a)/l,(d-b)/l]})(),ry=Math.atan2(ux,uz)+Math.PI/2;
 const o=conv(306,-3),at=(q,s)=>[o[0]+ux*q-uz*s,o[1]+uz*q+ux*s];
 for(let i=0;i<5;i++){const [x,z]=at(47,17+i*9.5);put(barrel,film,x,.02,z,7,6.6,34,ry+Math.PI/2);for(let k=-4;k<=4;k++)put(barrel,plain,x+ux*k*4.1,.03,z+uz*k*4.1,7.12,6.72,.14,ry+Math.PI/2,0,0,rib);solid(x,z,34,7,ry,3.3);}
 const [hx,hz]=at(12,19),f=frame(hx,hz,ry);f(unit,brickM,0,3,0,17,6,10,bricks[3]);f(prism,brickM,0,6,0,17,3,10,bricks[3]);for(const k of [-1,1])f(unit,roofM,0,7.4,k*2.65,18,.12,6.3,roofs[2],0,k*Math.atan2(3,5));solid(hx,hz,17,10,ry,8);houses.push([hx,hz,ry,17,10]);
 for(const s of [-1,1])for(const y of [1.7,4.4])for(let k=-2;k<=2;k++){f(unit,plain,k*3.1,y,s*5.03,1.5,1.6,.08,W);f(unit,glass,k*3.1,y,s*5.06,1.25,1.35,.08);}
 const soils=['#6b5138','#7b6244','#59442f','#7f7a4a'].map(c=>gritty(c,6,['#2e211455','#a78b6455','#5a6b3355']));
 [[84,26,34,38],[84,68,34,40],[122,26,36,40],[122,70,36,38],[160,28,32,42],[160,74,32,40]].forEach(([q,s,w,d],i)=>{const [x,z]=at(q,s);if(x>BOUNDS[1]+20)return;const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);g.rotateY(Math.atan2(ux,uz)+Math.PI/2);g.translate(x,.014+i*.0004,z);own(g,soils[i%4],x,z);
  if(!FAST)for(let k=0;k<70;k++){const [a,b]=at(q+(rand()-.5)*w*.9,s+Math.round((rand()-.5)*d*.85/1.6)*1.6);put(bushGeo,hosta,a,.12,b,.55,.4,.55,rand()*6);}});
 for(let q=-2;q<176;q+=34)lots.push(at(q,30));
}

/* ---------- pond: water, banks, reeds ---------- */
const uni={uTime:{value:0},uRefl:{value:null},uMat:{value:new T.Matrix4()},uHas:{value:0}};
{const n=128,d=new Uint8Array(n*n*4),w=Array.from({length:14},()=>[(rand()*13-6|0)||1,(rand()*13-6|0)||2,rand()*6.3]),H=(x,y)=>w.reduce((s,[a,b,f])=>s+Math.sin((a*x+b*y)*Math.PI*2/n+f)/(1+Math.hypot(a,b)*.3),0)*.6;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;d[k]=128+(H(x-1,y)-H(x+1,y))*45;d[k+1]=128+(H(x,y-1)-H(x,y+1))*45;d[k+2]=255;d[k+3]=255;}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;uni.uWave={value:t};}
const water=mat('#1c302b',{roughness:.5});
water.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 uMat;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vW=wq.xyz;vR=uMat*wq;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform float uTime,uHas;uniform sampler2D uRefl,uWave;').replace('#include <output_fragment>',`
 vec2 n1=texture2D(uWave,vW.xz*.11+uTime*vec2(.012,.007)).xy-.5,n2=texture2D(uWave,vW.xz*.31-uTime*vec2(.016,.021)).xy-.5,rp=n1*.7+n2*.45;
 vec3 vd=normalize(cameraPosition-vW);float fr=.1+.85*pow(1.-max(vd.y,0.),2.4);
 vec3 rd=reflect(-vd,normalize(vec3(rp.x*.22,1.,rp.y*.22)));
 vec3 skyc=mix(vec3(.86,.75,.58),vec3(.2,.36,.56),smoothstep(0.,.55,rd.y)),wood=vec3(.075,.1,.035)*(.75+.8*texture2D(uWave,vec2(atan(rd.x,rd.z)*1.6,rd.y*.6)).x);
 vec3 mir=mix(wood,skyc,smoothstep(.07,.2,rd.y+rp.x*.12));
 if(uHas>.5){vec2 q=vR.xy/vR.w+rp*.035;mir=texture2D(uRefl,clamp(q,.002,.998)).rgb;}
 outgoingLight=mix(vec3(.022,.042,.032)+rp.x*.02,mir,fr);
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
{const [[ax,az],[bx,bz]]=span,L=Math.hypot(bx-ax,bz-az),ry=Math.atan2(bx-ax,bz-az),n=FAST?14:22,px=Math.cos(ry),pz=-Math.sin(ry),deckM=mat('#cdbda7'),railM=mat('#8a6a4c');
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,h0=hump(t0),h1=hump(t1),t=(t0+t1)/2,x=ax+(bx-ax)*t,z=az+(bz-az)*t,l=Math.hypot(L/n,h1-h0),rx=-Math.atan2(h1-h0,L/n),y=(h0+h1)/2;
  put(unit,deckM,x,y-.07,z,2.1,.14,l+.03,ry,rx);
  for(const s of [-1,1]){const X=x+px*s*1.03,Z=z+pz*s*1.03;put(unit,wm,X,y-.1,Z,.1,.3,l+.03,ry,rx);put(unit,railM,X,y+.86,Z,.12,.08,l+.03,ry,rx);put(unit,railM,X,y+.12,Z,.08,.06,l+.03,ry,rx);for(const q of FAST?[0]:[-.25,.25])put(unit,wm,X+(bx-ax)*q/n,y+q*(h1-h0)+.48,Z+(bz-az)*q/n,.05,.72,.07,ry);
   if(i%5===0)put(unit,railM,X,y+.42,Z,.1,.95,.1,ry);}}}
{const [[ax,az],[bx,bz]]=jetty,L=Math.hypot(bx-ax,bz-az),ry=Math.atan2(bx-ax,bz-az),px=Math.cos(ry),pz=-Math.sin(ry);
 for(let q=0;q<L;q+=.34)put(unit,plankM,ax+(bx-ax)*q/L,.26+rand()*.01,az+(bz-az)*q/L,2.2,.07,.31,ry);
 for(let q=.3;q<L;q+=2.2)for(const s of [-1,1])put(cyl,trunk,ax+(bx-ax)*q/L+px*s*1.05,.25,az+(bz-az)*q/L+pz*s*1.05,.17,.9,.17);}

{const pts=streets.foot[0];let rest=0;for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),ry=Math.atan2(c-a,d-b);for(;rest<L;rest+=.36){const x=a+(c-a)*rest/L,z=b+(d-b)*rest/L;if(!inWater(x,z)&&shore(x,z)[0]>1.2)continue;fords.push([x,z]);put(unit,plankM,x,.1,z,2.5,.07,.33,ry);if(fords.length%6===0)for(const s of [-1,1]){const X=x+Math.cos(ry)*s*1.2,Z=z-Math.sin(ry)*s*1.2;put(unit,wm,X,.5,Z,.1,1,.1,ry);put(unit,wm,X,.95,Z,.09,.07,2.2,ry);}}rest-=L;}}

/* ---------- benches, playground, signs, lamps ---------- */
function bench(x,z,ry,col){const f=frame(x,z,ry);for(let k=0;k<4;k++)f(unit,plain,0,.46,-.16+k*.11,1.9,.05,.085,col);for(let k=0;k<3;k++)f(unit,plain,0,.62+k*.13,-.25-k*.03,1.9,.09,.045,col);for(const s of [-.78,.78]){f(unit,plain,s,.23,0,.08,.46,.42,C('#2b2f30'));f(unit,plain,s,.68,-.24,.06,.5,.06,C('#2b2f30'));}solid(x,z,1.9,.5,ry,1);}
const redB=C('#8c2f26'),oakB=C('#8a5f38'),look=(e,n,b)=>{const [x,z]=conv(e,n),[u,v]=b||[ix,iz];bench(x,z,Math.atan2(u-x,v-z),rand()<.5?redB:oakB);};
look(336,85);look(371,109);look(380,121);look(393,175);look(424,104);look(410,188);look(384,165);
{const [x,z]=conv(280,60),f=frame(x,z,.4),R=C('#b5402f'),Y=C('#d6a63a'),Bl=C('#3c6c98');for(const s of [-1,1]){f(cyl,plain,s*1.7,1.1,.5,.09,2.3,.09,Bl,0,.2);f(cyl,plain,s*1.7,1.1,-.5,.09,2.3,.09,Bl,0,-.2);}f(cyl,plain,0,2.2,0,.09,3.5,.09,Bl,0,0,Math.PI/2);for(const s of [-.7,.7]){f(unit,plain,s,.5,0,.5,.05,.25,R);for(const q of [-.22,.22])f(unit,plain,s+q,1.35,0,.02,1.7,.02,G);}
 f(unit,plain,6,1.5,0,1.5,.1,1.5,Y);for(const a of [-1,1])for(const b of [-1,1])f(unit,plain,6+a*.7,1.4,b*.7,.1,2.8,.1,R);f(prism,plain,6,2.7,0,1.8,.8,1.8,Bl);f(unit,plain,6,.85,1.9,.7,.05,2.9,Y,0,.52);f(unit,wallM,11,.14,0,3,.28,3,Y);solid(x,z,3.8,.4,.4,2.4);}
// "Дерево любви": a bare old tree painted pink and brown, with white hearts
{const [x,z]=conv(391,164.5),t=tex(256,256,(g,w)=>{g.fillStyle='#5f2a22';g.fillRect(0,0,w,w);for(let j=0;j<7;j++)for(let i=0;i<7;i++){const X=(i+.5+(j%2)*.5)*w/7,Y=(j+.5)*w/7;for(const dx of [0,-w]){g.fillStyle=(i*3+j*5)%9===0?'#e9e2cf':'#d0655c';g.beginPath();g.ellipse(X+dx,Y,14+(i*7+j)%4,15+(j*5+i)%4,i+j,0,7);g.fill();}}});t.wrapS=t.wrapT=T.RepeatWrapping;const bark=mat('white',{map:t});
 const limb=(p,n,r,depth,seed)=>{const len=(depth?1.25:1.9)*(1-depth*.16),q=[p[0]+n[0]*len,p[1]+n[1]*len,p[2]+n[2]*len],r2=r*.68,g=new T.CylinderGeometry(r2,r,len*1.04,8,1),o=own(g,bark,p[0],p[2],0,true);const dir=new T.Vector3(...n);o.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
  if(depth>3)return;const kids=depth?2:3;for(let k=0;k<kids;k++){const a=seed+k*TAU/kids+depth*1.3,sp=depth?.62:.5,v=new T.Vector3(n[0]+Math.cos(a)*sp,n[1]*.9+(depth>1?-.05:.12),n[2]+Math.sin(a)*sp).normalize();limb(q,[v.x,v.y,v.z],r2*(k?.8:.95),depth+1,seed*1.7+k*2.1+.7);}};
 limb([x,0,z],[.06,.998,.02],.34,0,.8);solid(x,z,.6,.6,0,4);bench(...conv(388.5,167),REALRY,redB);}
function sign(txt,x,z,ry,w=2.3,h=.5,y=2.5,bg='#1f4f86'){const map=tex(512,Math.round(512*h/w),(g,A,B)=>{g.fillStyle='#fff';g.fillRect(0,0,A,B);g.fillStyle=bg;g.fillRect(7,7,A-14,B-14);g.fillStyle='#fff';g.font=`700 ${Math.min(64,B*.52)|0}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,A/2,B/2+3,A-44);}),m=new T.MeshBasicMaterial({map,side:T.DoubleSide});
 for(const k of [0,Math.PI]){const g=new T.PlaneGeometry(w,h);g.rotateY(ry+k);g.translate(x+Math.sin(ry+k)*.045,y,z+Math.cos(ry+k)*.045);const o=own(g,m,x,z);m.side=T.FrontSide;o.userData.noCast=true;}
 put(cyl,plain,x,y/2,z,.08,y+h/2,.08,0,0,0,G);solid(x,z,.15,.15,0,3);}
const mark=(txt,e,n,ry=REALRY,...r)=>{const p=typeof e==='string'?e.split(',').map(Number):conv(e,n);sign(txt,p[0],p[1],ry,...r);};
mark('1-й Рудневский проезд','46.4,51.5',0,Math.PI/2,2.9);mark('Парк «Маяк» ↑ 600 м','46.4,-9',0,0,2.6,.6,2.3,'#6a3a1e');mark('ул. Володи Кузьмина','-66.4,51',0,Math.PI/2,2.8);mark('ул. Руднева','35,61.5',0,0);mark('2-й Рудневский проезд','117.6,51.4',0,Math.PI/2,2.9);
mark('ул. Чкалова',107,46.5);mark('ул. Володи Кузьмина',116.6,-34.5,REALRY,2.8);mark('ул. Екатериновка',258,219);mark('Восточная ул.',475,261);mark('ул. Екатериновка',459,248);mark('ул. Гагарина',84,188);mark('1-й Рудневский проезд',262,-28,REALRY,2.9);
mark('Парк «Маяк»',441,97,.1,2.6,.7,2.1,'#6a3a1e');mark('Центр обучения',303,-9,REALRY-1,2.4);
const lampG=C('#8d918f');function pole(x,z,ry){const f=frame(x,z,ry);f(cyl,plain,0,3.6,0,.2,7.2,.2,lampG);f(unit,plain,0,7.05,.7,.07,.07,1.5,lampG);f(unit,plain,0,7,1.5,.24,.1,.5,W);solid(x,z,.24,.24,0,7);}
for(const k of ['rud1','kuz','rud2','chk','ekat']){const pts=streets[k][0],w=streets[k][1];let next=12;for(let i=0,run=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;while(next<run+L){const q=next-run,s=w/2+1.5,x=a+u*q-v*s,z=b+v*q+u*s;if(roadDist(x,z)>.7)pole(x,z,Math.atan2(v,-u));next+=36;}run+=L;}}

/* ---------- woods ---------- */
function woods(x,z,h,i,autumn=.2){const w=h*[.32,.6,.83][i],col=rand()<autumn?greens[3+(rand()*3|0)]:greens[rand()*3|0];put(plane,ao,x,.045,z,h*.75,h*.6,1,0,-Math.PI/2);for(let j=0,n=FAST?2:3,a=rand()*3;j<n;j++)put(plane,cards[i],x,h*.489,z,w,h,1,a+j*Math.PI/n,0,0,col);solid(x,z,.5,.5,0,h*.3);}
function fir(x,z,h){put(cyl,trunk,x,h*.45,z,h*.035,h*.9,h*.035);put(spruceGeo,needles,x,0,z,h,h,h,rand()*6);put(plane,ao,x,.045,z,h*.5,h*.5,1,0,-Math.PI/2);solid(x,z,.5,.5,0,h*.3);}
const view=[conv(448,106),conv(404,136)],inv=(x,z)=>{const u=x,v=z;return[.8829*u-.4695*v+87,-.4695*u-.8829*v-220.7]};
const love=conv(391,164.5),Z0=z=>z>-250?.05:.075;
function density(x,z){const [e,n]=inv(x,z);
 if(x<BOUNDS[0]||x>BOUNDS[1]||z<BOUNDS[2])return 1;                                // backdrop behind the edge
 if(e>516&&n>140||e>470&&n>262||e>400&&n>336)return .95;                            // forest beyond Восточная
 if(e>330&&n>40&&n<128&&roadDist(x,z)>5&&e<480&&shore(x,z)[0]<62)return .85;        // south bank
 if(e>175&&e<246&&n>20&&n<340)return .8;if(e>246&&e<345&&n>60&&n<205&&shore(x,z)[0]<48)return .42;
 if(e>345&&n>128&&n<215&&shore(x,z)[0]<16)return .16;if(e>150&&e<245&&n>-8)return .4;
 return z>-124&&x>-80&&x<74?0:Z0(z);}
{const step=FAST?9.4:6.7;for(let x=BOUNDS[0]-34;x<BOUNDS[1]+34;x+=step)for(let z=BOUNDS[2]-30;z<70;z+=step){const X=x+(rand()-.5)*step*.9,Z=z+(rand()-.5)*step*.9,D=density(X,Z);if(rand()>D)continue;
 const far=X<BOUNDS[0]||X>BOUNDS[1]||Z<BOUNDS[2];if(far&&rand()<.35)continue;
 if(roadDist(X,Z)<(D>.5?2.1:3.4)||inWater(X,Z)||shore(X,Z)[0]<2.4||lots.some(([a,b])=>Math.hypot(a-X,b-Z)<9.5))continue;
 if(Math.hypot(X-love[0],Z-love[1])<9)continue;
 const [t,v]=along(view,X,Z);if(t>-.1&&t<1.6&&Math.abs(v)<8)continue;
 const r=rand();if(r<.17)fir(X,Z,8+rand()*7);else{const wet=shore(X,Z)[0]<34,birch=wet?.42:Z<-250?.14:.03;woods(X,Z,(D>.5?9:6.5)+rand()*6,rand()<birch?1:rand()<.13?0:2,D>.2&&shore(X,Z)[0]<70?.34:.1);}}}
for(let i=0;i<(FAST?40:130);i++){const k=rand()*rim.length|0,[x,z]=rim[k],q=2.6+rand()*5,X=x+out[k][0]*q,Z=z+out[k][1]*q,s=.7+rand()*1.1;if(inWater(X,Z)||roadDist(X,Z)<.8||!clear(X,Z,3.4))continue;put(blob,bushCore,X,s*.22,Z,s*.68,s*.5,s*.68,rand()*6);put(bushGeo,rand()<.6?bush:hosta,X,s*.24,Z,s*1.12,s*.82,s*1.12,rand()*6);}

/* ---------- assemble ---------- */
for(const c of chunks.values()){
 for(const [g,byM] of c.parts)for(const [m,a] of byM){const o=new T.InstancedMesh(g,m,a.m.length);a.m.forEach((v,i)=>o.setMatrixAt(i,v));if(a.c.some(Boolean)){const w=C('white');a.c.forEach((v,i)=>o.setColorAt(i,v||w));}if(m===ao)o.userData.noCast=true;o.frustumCulled=false;c.g.add(o);}
 c.parts=null;c.g.updateMatrixWorld(true);c.g.traverse(o=>o.matrixAutoUpdate=false);scene.add(c.g);}
const list=[...chunks.values()],ball=new T.Sphere(),fru=new T.Frustum(),pv=new T.Matrix4(),R=SIZE*.71+9;
let target=null,eye=null;
function mirror(camera){
 if(FAST||!renderer.isWebGLRenderer)return;
 if(!target){target=new T.WebGLRenderTarget(768,432,{type:T.HalfFloatType});eye=new T.PerspectiveCamera();uni.uRefl.value=target.texture;}
 const h=.055,q=new T.Vector3();camera.updateMatrixWorld();camera.getWorldDirection(q);
 eye.position.set(camera.position.x,2*h-camera.position.y,camera.position.z);eye.up.set(0,-1,0);eye.lookAt(eye.position.x+q.x,eye.position.y-q.y,eye.position.z+q.z);
 eye.fov=camera.fov;eye.aspect=camera.aspect;eye.near=.1;eye.far=300;eye.updateProjectionMatrix();eye.updateMatrixWorld();
 uni.uMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
 const was=renderer.getRenderTarget(),dim=renderer.shadowMap.needsUpdate;lake.visible=false;renderer.shadowMap.needsUpdate=false;uni.uHas.value=0;
 renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,eye);renderer.setRenderTarget(was);renderer.shadowMap.needsUpdate=dim;lake.visible=true;uni.uHas.value=1;
}
function frameStep(t,camera,overview,everything){
 uni.uTime.value=t;camera.updateMatrixWorld();fru.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const {x,z}=camera.position,far=overview?430:238;
 for(const c of list)c.g.visible=everything||Math.hypot(c.x-x,c.z-z)<far+R&&fru.intersectsSphere(ball.set(P.set(c.x,4,c.z),R));
 const dist=Math.hypot(Math.max(box0[0]-x,0,x-box0[1]),Math.max(box0[2]-z,0,z-box0[3]));lake.visible=lake.bank.visible=dist<far;
 if(dist<130&&!overview&&!everything&&fru.intersectsSphere(ball.set(P.set(cx,0,cz),165)))mirror(camera);else uni.uHas.value=0;
}
const [mx,mz]=conv(390.5,124),metas=[{id:'mayak',title:'Парк «Маяк»',hint:'Пруд, маяк на островке и белый мостик.',x:mx,z:mz}];
const walkers=[[streets.park[0].at(-1),streets.park[0][0]],[conv(324,113),conv(340,136)],[conv(231,-62),conv(290,-16)]].map(([a,b])=>[...a,...b,2]);
return {asphalt,streets,BOUNDS,roads,houses,pond,blocked,push,ground,inside,frameStep,metas,walkers,conv,isle,noCar:null};
}
