/* ---------- estates far from the settlement: Polenovo and Yasnaya Polyana ---------- */
// Each lies on the same axes as the settlement, only far to the west, so the map, the compass and the sun need nothing new.
// Plans: placedata.js (tools/place.py). Houses and life of a place are in its own file: polenovo.js, yasnaya.js.
const LAND={list:[],LINE:-4000,named:[],
 // which estate a point belongs to; the town knows nothing of them, everything west of LINE is theirs
 of(x,z){return x<LAND.LINE?LAND.list.reduce((a,b)=>Math.abs(b.X-x)<Math.abs(a.X-x)?b:a):null},far:1,
 signs:{},
 // places for the list and the map: [id, title, hint, east, north, first of the estate]
 metas:()=>LAND.list.flatMap(L=>(L.marks||[]).map(([id,title,hint,e,n],i)=>{const [x,z]=L.at(e,n);return{id,title,hint,x,z,far:true,land:L.id,main:!i}})),
 seen(m,x){const L=LAND.of(x,0);return m.land?m.main||L?.id===m.land:!L||!m.far&&/^(main|square|station)$/.test(m.id)},
 km(m,x){const a=LAND.of(x,0),b=LAND.of(m.x,0);if(a===b)return'';return(a&&b?95:(a||b).km)+' км'},
 sites:()=>LAND.list.flatMap(L=>L.jobs?.()||[])};
(()=>{
const conv=(e,n)=>[.8829*(e-87)-.4695*(n+220.7),-.4695*(e-87)-.8829*(n+220.7)],inv=(x,z)=>[.8829*x-.4695*z+87,-.4695*x-.8829*z-220.7],pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]/10,a[i+1]/10]);return o};
const inPoly=(p,x,y)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)q=!q}return q};
const boxOf=p=>p.reduce((b,[x,y])=>[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],y),Math.max(b[3],y)],[1e9,-1e9,1e9,-1e9]);
LAND.inPoly=inPoly;
LAND.add=(id,o)=>{const D=PLACE_DATA[id];if(!D)return null;const L={id,...o,rect:D.rect,data:D,decks:[],houses:D.houses};
 L.at=(e,n)=>conv(e+L.E,n+L.N);L.to=(x,z)=>{const q=inv(x,z);return[q[0]-L.E,q[1]-L.N]};[L.X,L.Z]=L.at((D.rect[0]+D.rect[1])/2,(D.rect[2]+D.rect[3])/2);
 L.roads=D.roads.map(([w,kind,name,p])=>({w,kind,name,p:pairs(p)}));L.woods=D.woods.map(([k,p,h])=>{const q=pairs(p);return{k,p:q,h:h.map(pairs),b:boxOf(q)}});
 L.water=D.water.map(([k,p])=>{const q=pairs(p),g=new Map(),put=(i,j,s)=>{const k=i*4096+j;(g.get(k)||g.set(k,[]).get(k)).push(s)};q.forEach((a,i)=>{const b=q[(i+1)%q.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/20)||1,seen=new Set();for(let t=0;t<=n;t++){const x=Math.floor((a[0]+(b[0]-a[0])*t/n)/30),y=Math.floor((a[1]+(b[1]-a[1])*t/n)/30);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const k=(x+u)*4096+y+v;if(!seen.has(k)){seen.add(k);put(x+u,y+v,[...a,...b])}}}});return{k,p:q,b:boxOf(q),g}});
 D.roads=D.woods=D.water=null;LAND.list.push(L);
 // water: is the point in it, and the nearest point of the bank (within thirty metres)
 L.pool=(e,n)=>L.water.find(w=>e>w.b[0]&&e<w.b[1]&&n>w.b[2]&&n<w.b[3]&&inPoly(w.p,e,n))||null;
 L.bank=(e,n)=>{let q=1e9,o=null;for(const w of L.water){const l=w.g.get(Math.floor(e/30)*4096+Math.floor(n/30));if(l)for(const [a,b,c,d] of l){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((e-a)*u+(n-b)*v)/(u*u+v*v||1))),x=a+u*t,y=b+v*t,r=Math.hypot(e-x,n-y);if(r<q){q=r;o=[r,x,y]}}}return o};
 // a deck over the water: middle, length along, width across, angle (counted from the east), height
 L.deck=(e,n,l,w,a,h)=>L.decks.push([e,n,l/2,w/2,Math.cos(a),Math.sin(a),h]);
 L.onDeck=(e,n,m=0)=>{for(const d of L.decks){const x=e-d[0],y=n-d[1],u=x*d[4]+y*d[5],v=-x*d[5]+y*d[4];if(Math.abs(u)<d[2]+m&&Math.abs(v)<d[3]+m)return d}return null};
 return L};
const RL=.4887;LAND.TURN=RL;
LAND.outside=(x,z,m)=>{const L=LAND.of(x,z),[e,n]=L.to(x,z),r=L.rect;return e<r[0]+m||e>r[1]-m||n<r[2]+m||n>r[3]-m};
LAND.wet=(x,z)=>{const L=LAND.of(x,z),[e,n]=L.to(x,z);return !!L.pool(e,n)&&!L.onDeck(e,n,-.12)};
LAND.ground=(x,z)=>{const L=LAND.of(x,z);if(!L.decks.length)return 0;const [e,n]=L.to(x,z),d=L.onDeck(e,n);return d?d[6]:0};
LAND.push=(x,z,R,hit)=>{const L=LAND.of(x,z),[e,n]=L.to(x,z),r=L.rect,go=(a,b,deep)=>hit(a*.8829-b*.4695,-a*.4695-b*.8829,deep);
 if(e<r[0]+R)go(1,0,r[0]+R-e);else if(e>r[1]-R)go(-1,0,e-r[1]+R);if(n<r[2]+R)go(0,1,r[2]+R-n);else if(n>r[3]-R)go(0,-1,n-r[3]+R);
 const q=L.bank(e,n);if(!q)return;const w=L.pool(e,n);if(!w&&q[0]>=R)return;if(L.onDeck(e,n))return;const k=(w?-1:1)/(q[0]||1);go((e-q[1])*k,(n-q[2])*k,w?q[0]+R:R-q[0])};
LAND.street=(x,z)=>{const L=LAND.of(x,z),[e,n]=L.to(x,z);let q=1e9,o=L.title;for(const s of L.spots||[]){const d=Math.hypot(s[1]-e,s[2]-n);if(d<(s[3]||32)&&d<q){q=d;o=s[0]}}return o};
/* roads go into the common lists, so the map, the way to a mark and the trees know about them */
LAND.ways=(townRoads,roads)=>{for(const L of LAND.list)for(const s of L.roads){const q=s.p.map(p=>L.at(...p));townRoads.push([s.w>5?1:3,q,s.w,s.name,s.w>5?1:0]);for(let i=0;i<q.length-1;i++)roads.push([...q[i],...q[i+1],s.w])}};
LAND.map=(poly,whole)=>{for(const L of LAND.list){const go=p=>p.map(([e,n])=>[e+L.E,n+L.N]);for(const w of L.woods)poly(whole.wood,go(w.p));for(const w of L.water)poly(whole.water,go(w.p))}};
LAND.limit=(at,x)=>{const L=x<LAND.LINE?LAND.list.reduce((a,b)=>Math.abs(b.E-at[0])<Math.abs(a.E-at[0])?b:a):null;return L?[L.E+L.rect[0],L.E+L.rect[1],L.N+L.rect[2],L.N+L.rect[3]]:null};

LAND.build=e=>{
const {T,put,solid,frame,plain,asphalt,ribbon,shoulder,gravel,dirt,rand,FAST,woods,fir,shrub,roadDist,inside,strip,townHouse,houses}=e,{unit,plane,cyl}=e.geo,C=s=>new T.Color(s);
// water with small waves which run in two directions
const wave=e.tex(256,256,(g,w,h)=>{const d=g.createImageData(w,h),H=new Float32Array(w*h),W=[];for(let i=0;i<26;i++){const a=rand()*7,k=2+rand()*11|0,c=Math.round(Math.cos(a)*k),s=Math.round(Math.sin(a)*k);W.push([c,s,rand()*7,1/(1.5+Math.hypot(c,s))])}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=0;for(const [c,s,p,k] of W)v+=Math.sin((c*i+s*j)/w*6.2832+p)*k;H[j*w+i]=v}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(H[j*w+(i+1)%w]-H[j*w+(i+w-1)%w])*2.4,y=(H[((j+1)%h)*w+i]-H[((j+h-1)%h)*w+i])*2.4,l=Math.hypot(x,y,1),k=(j*w+i)*4;d.data[k]=127-x/l*127;d.data[k+1]=127+y/l*127;d.data[k+2]=127+127/l;d.data[k+3]=255}g.putImageData(d,0,0)});
wave.wrapS=wave.wrapT=T.RepeatWrapping;if(wave.colorSpace!==undefined)wave.colorSpace='';wave.repeat.set(1,1);
const river=new T.MeshStandardMaterial({color:'#2f4a55',roughness:.16,metalness:.25,normalMap:wave,normalScale:new T.Vector2(.42,.42)}),pond=new T.MeshStandardMaterial({color:'#33463b',roughness:.12,metalness:.2,normalMap:wave,normalScale:new T.Vector2(.14,.14)});river.userData.dry=pond.userData.dry=true;LAND.wave=wave;LAND.river=river;LAND.pond=pond;
const sand=e.mats.gritty('#b7a57e',4,['#8f7c5a55','#d8c9a455','#a0906c66']);
LAND.kit={...e,C,river,pond,sand,wood:e.mats.boards('#8a6a48'),old:e.mats.boards('#7d756a'),pale:e.mats.boards('#cbbd9f')};
for(const L of LAND.list){
 const at=L.at;
 /* roads */
 for(const s of L.roads){const p=s.p.map(q=>at(...q)),paved=/primary|tertiary|unclass|resid|living/.test(s.kind);if(paved){ribbon(p,s.w,asphalt,.047);ribbon(p,s.w+2.4,shoulder,.022)}else ribbon(p,s.kind==='track'?2.6:s.w,s.kind==='path'||s.kind==='track'?dirt:gravel,s.kind==='path'||s.kind==='track'?.034:.03)}
 // the beach lies beside the water, not under it, or the two would show through each other
 const beach=p=>{const n=p.length,sg=Math.sign(p.reduce((a,q,i)=>{const r=p[(i+1)%n];return a+q[0]*r[1]-r[0]*q[1]},0)),o=p.map((q,i)=>{const a=p[(i+n-1)%n],c=p[(i+1)%n],u=c[0]-a[0],v=c[1]-a[1],l=Math.hypot(u,v)||1;return[q[0]+v/l*sg*3,q[1]-u/l*sg*3]});ribbon([...o,o[0]],7,sand,.028)};
 /* water: cut into pieces of a chunk */
 for(const w of L.water){const p=w.p.map(q=>at(...q)),v=p.map(q=>new T.Vector2(q[0],-q[1]));const I=T.ShapeUtils.triangulateShape(v,[]).flat(),P=p.flatMap(q=>[q[0],.03,q[1]]),J=REL.cut(P,null,I,50);
  for(let i=0;i<J.length;i+=3){const t=[J[i],J[i+1],J[i+2]].map(k=>[P[k*3],P[k*3+2]]),s=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]);strip(w.k==='river'?river:pond,s>0?[t[0],t[2],t[1]]:t,.03,w.k==='river'?.06:.12)}
  // the edge: a narrow beach by the river, sedge by the ponds
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)continue;if(w.k!=='river'){const n=Math.ceil(l/2.2);for(let k=0;k<n;k++)if(rand()<.55){const t=(k+rand())/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(roadDist(x,z)>1)e.reed(x,z,.7+rand()*.8)}}}
  if(w.k==='river')beach(p);}
 /* its own houses, then the simple ones of the neighbours */
 const done=L.decor?.(LAND.kit,L)||new Set();L.houses.forEach((h,i)=>{if(done.has(i)||done.has(h[0])&&h[0])return;const [x,z]=at(h[1],h[2]);if(roadDist(x,z)<Math.min(h[3],h[4])/2-.8)return;townHouse(h[1]+L.E,h[2]+L.N,Math.min(h[3],15),Math.min(h[4],12),h[5]*180/Math.PI,['7b3530','6d7f8f','3f6b48','59636c','7c4a34'][i%5])});
 /* fences of the plan: posts and two rails, open where a road goes through */
 const rail=C('#7f7467');for(const f of L.data.fences){const p=pairs(f);for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,d]=p[i+1],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/3)),ry=RL+Math.atan2(d-b,c-a);for(let k=0;k<n;k++){const t=(k+.5)/n,[x,z]=at(a+(c-a)*t,b+(d-b)*t);if(roadDist(x,z)<1.7||inside(x,z,.4,.5)||L.open?.(a+(c-a)*t,b+(d-b)*t))continue;const g=frame(x,z,ry),w=l/n;g(unit,plain,-w/2,.6,0,.12,1.2,.12,rail);for(const y of[.5,.95])g(unit,plain,0,y,0,w,.09,.05,rail);solid(x,z,w,.16,ry,1.2)}}}
 /* trees: the woods of the plan, thinner where nobody walks */
 const r=L.rect,free=(x,z,m)=>roadDist(x,z)>m&&!inside(x,z,1.3,1);let sown=0;
 // where the crowns of the place are known one by one, they stand there, and only the orchards come from the plan
 const les=L.les;if(les){const b=atob(les.b);for(let j=0;j<les.ny;j++)for(let i=0;i<les.nx;i++){const c=b.charCodeAt(j*les.nx+i);if(!c)continue;const E=les.e+(i+((c>>2&3)+rand())/4)*les.step,N=les.n+(j+((c&3)+rand())/4)*les.step,[x,z]=at(E,N),d=roadDist(x,z);if(L.clear?.(E,N)||d<1.4||d>70&&rand()<.5||FAST&&d>30&&rand()<.35||inside(x,z,1.6,1)||L.pool(E,N)||L.woods.some(w=>w.k==='orchard'&&inPoly(w.p,E,N)))continue;const k=L.bank(E,N);if(k&&k[0]<3)continue;
  const h=(c>>4)*2*1.1+rand()*1.5,q=rand();sown++;if(h<5.5)shrub(x,z,1.8+rand()*1.2);else if(q<(L.firs??.2))fir(x,z,h*1.05);else woods(x,z,h,q<(L.birch??.45)?1:2,.05)}}
 for(const w of L.woods){if(les&&w.k!=='orchard')continue;const orch=w.k==='orchard',step=orch?8.5:w.k==='scrub'?9:L.step||(FAST?9.5:8),a0=orch?.68:0,ca=Math.cos(a0),sa=Math.sin(a0),R=Math.hypot(w.b[1]-w.b[0],w.b[3]-w.b[2])/2,ce=(w.b[0]+w.b[1])/2,cn=(w.b[2]+w.b[3])/2;
  for(let i=-R;i<R;i+=step)for(let j=-R;j<R;j+=step){const J=orch?.5:step*.42,u=i+(rand()-.5)*2*J,v=j+(rand()-.5)*2*J,E=ce+u*ca-v*sa,N=cn+u*sa+v*ca;if(E<r[0]-45||E>r[1]+45||N<r[2]-45||N>r[3]+45||!inPoly(w.p,E,N)||w.h.some(h=>inPoly(h,E,N))||L.clear?.(E,N))continue;const [x,z]=at(E,N),d=roadDist(x,z);if(d<(orch?1.6:1.4)||d>70&&rand()<.55||inside(x,z,1.6,1)||L.pool(E,N))continue;const b=L.bank(E,N);if(b&&b[0]<2.5)continue;sown++;
   if(orch)e.derevo('yablonya',x,z,3+rand()*.9);else if(w.k==='scrub')shrub(x,z,1.6+rand()*1.6);else{const q=rand(),h=10.5+rand()*7;if(q<(L.firs??.2))fir(x,z,h*1.05);else woods(x,z,h,q<(L.birch??.45)?1:2,.05)}}}
 const t=les?[]:pairs(L.data.trees);for(const [E,N] of t){const [x,z]=at(E,N);if(free(x,z,.8)&&!L.pool(E,N)&&!L.clear?.(E,N)){sown++;woods(x,z,8+rand()*4,2,.05)}}
 // a belt of trees closes the view beyond the edge
 const S=FAST?11:9;for(let a=r[0]-34;a<r[1]+34;a+=S)for(let b=r[2]-34;b<r[3]+34;b+=S){if(a>r[0]+2&&a<r[1]-2&&b>r[2]+2&&b<r[3]-2)continue;const E=a+(rand()-.5)*S*.8,N=b+(rand()-.5)*S*.8;if(rand()>.72||L.pool(E,N)||L.view?.(E,N))continue;const [x,z]=at(E,N),k=L.bank(E,N);if(roadDist(x,z)<2.4||k&&k[0]<5)continue;sown++;rand()<.2?fir(x,z,9+rand()*7):woods(x,z,10+rand()*6,rand()<.35?1:2,.05)}
 L.sown=sown;L.data=null}
};
LAND.vista=0;
LAND.step=(dt,player_)=>{if(!LAND.wave)return;{const L=LAND.of(player_.x,player_.z);let v=0;if(L?.views){const [e,n]=L.to(player_.x,player_.z);for(const q of L.views)v=Math.max(v,Math.min(1,Math.max(0,1.6-Math.hypot(q[0]-e,q[1]-n)/26)))}LAND.vista+=(v-LAND.vista)*(1-Math.exp(-1.4*dt))}const ice=WORLD.frozen;if(LAND.ice!==ice){LAND.ice=ice;LAND.river.color.set(ice?'#c3d2da':'#2f4a55');LAND.river.roughness=ice?.55:.16;LAND.pond.color.set(ice?'#c8d3d6':'#33463b');LAND.pond.roughness=ice?.55:.12;for(const m of [LAND.river,LAND.pond])m.metalness=ice?0:.2}if(ice)return;const t=performance.now()/1000;LAND.wave.offset.set((t*.011)%1,(t*.017)%1)};
})();
LAND.add('pol',{E:-6500,N:400,title:'Поленово',sub:'Усадьба художника на берегу Оки',km:22});
LAND.add('yas',{E:-10500,N:400,title:'Ясная Поляна',sub:'Усадьба Льва Толстого',km:78});
/* ---- what the builders of both estates share: b is one building, x along its length, z towards the viewer, metres ---- */
LAND.site=(k,L)=>{
 const {T,put,solid,frame,plain,rand,FAST,C,board,own}=k,{unit,prism,cyl,cone4,blob,plane,octa}=k.geo,{glass,concrete}=k.mats,RL=LAND.TURN;
 const roofS=k.mats.sheet('#f4f4f2'),tile=k.mats.surfaced(256,(g,w)=>{g.fillStyle='#8a8482';g.fillRect(0,0,w,w);for(let j=0;j<16;j++)for(let i=-1;i<17;i++){const v=205+rand()*50|0;g.fillStyle=`rgb(${v},${v-6},${v-8})`;g.beginPath();g.ellipse(i*16+(j%2)*8+8,j*16+4,7.4,13,0,0,7);g.fill();g.fillStyle='#00000030';g.fillRect(i*16,j*16+15,16,1)}},2.2),
  stucco=k.mats.surfaced(256,(g,w)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,w,w);for(let i=0;i<5000;i++){g.fillStyle=['#d3cdc044','#ffffff66','#b5ae9e22'][i%3];g.fillRect(rand()*w,rand()*w,1+rand()*2,1+rand()*2)}},4),
  stone=k.mats.surfaced(256,(g,w)=>{g.fillStyle='#8f897c';g.fillRect(0,0,w,w);for(let j=0;j<9;j++){let x=-20*rand();while(x<w){const l=26+rand()*34,v=190+rand()*45|0;g.fillStyle=`rgb(${v},${v-4},${v-16})`;g.fillRect(x+1.5,j*w/9+1.5,l-3,w/9-3);x+=l}}},3);
 const white=C('#f1f0ec'),dark=C('#3d2c22');
 // a building: x,z in metres of the estate, a the turn of its length from the east
 const at=(e,n,a)=>{const [x,z]=L.at(e,n),ry=RL+a,f=frame(x,z,ry),c=Math.cos(ry),s=Math.sin(ry);
  const b={f,x,z,ry,W:(u,v)=>[x+u*c+v*s,z-u*s+v*c],S:(u,v,w,d,h=4,t=0)=>{const q=b.W(u,v);solid(...q,w,d,ry+t,h)},
   box:(m,u,y,v,w,h,d,col=null,t=0,rx=0,rz=0)=>f(unit,m,u,y,v,w,h,d,col,t,rx,rz),
   // a body with a gable roof; the ridge goes along x, or along z when turned
   gable:(u,v,w,d,h,hi,m,col,rm,rc,o={})=>{const y0=o.y||0,t=o.turn?Math.PI/2:0,ov=o.over??.55,q=(a,c2)=>t?[u+c2,v-a]:[u+a,v+c2];f(unit,m,u,y0+h/2,v,t?d:w,h,t?w:d,col);f(prism,m,u,y0+h,v,w,hi,d,col,t);const l=Math.hypot(hi,d/2)+ov,an=Math.atan2(hi,d/2);for(const s2 of[-1,1]){const [a,c2]=q(0,s2*(d/4+ov*.5*Math.cos(an)));f(unit,rm,a,y0+h+hi/2-ov*.5*Math.sin(an)+.08,c2,w+ov*1.6,.14,l,rc,t,s2*an)}if(!o.open)b.S(u,v,t?d:w,t?w:d,y0+h+hi)},
   hip:(u,y,v,w,d,hi,rm,rc)=>{const s2=Math.max(w,d)+1,r=Math.min(w,d)/Math.max(w,d);f(cone4,rm,u,y+hi/2,v,s2*1.414,hi,s2*1.414*1,rc,Math.PI/4);void r},
   // a window: side 0 front, 1 right, 2 back, 3 left; u along that side, half the distance to the wall
   win:(side,half,u,y,w=1.1,h=1.6,o={})=>{const t=[0,Math.PI/2,Math.PI,-Math.PI/2][side],cx=(o.u||0),cz=(o.v||0),n=[[0,1],[1,0],[0,-1],[-1,0]][side],r=[[1,0],[0,-1],[-1,0],[0,1]][side],p=(a,z)=>[cx+n[0]*(half+z)+r[0]*a,cz+n[1]*(half+z)+r[1]*a],q=(m,a,yy,z,W2,H2,D2,c2)=>{const g=p(a,z);f(unit,m,g[0],yy,g[1],W2,H2,D2,c2,t)},fr=o.frame||white;
    q(plain,u,y,.03,w+.26,h+.26,.1,fr);q(glass,u,y,.07,w,h,.08);if(!FAST||o.bars){q(plain,u,y,.115,.06,h,.03,fr);if(h>1)q(plain,u,y+h*.16,.115,w,.06,.03,fr)}if(o.arch){const g=p(u,.03);f(cyl,plain,g[0],y+h/2,g[1],w+.26,.1,w+.26,fr,t,Math.PI/2);const g2=p(u,.05);f(cyl,glass,g2[0],y+h/2,g2[1],w,.1,w,null,t,Math.PI/2)}if(o.sill!==false)q(plain,u,y-h/2-.16,.1,w+.4,.08,.24,fr)},
   door:(side,half,u,w=1.2,h=2.2,col='#5a3d28',o={})=>{const t=[0,Math.PI/2,Math.PI,-Math.PI/2][side],n=[[0,1],[1,0],[0,-1],[-1,0]][side],r=[[1,0],[0,-1],[-1,0],[0,1]][side],q=(m,a,yy,z,W2,H2,D2,c2)=>f(unit,m,(o.u||0)+n[0]*(half+z)+r[0]*a,yy,(o.v||0)+n[1]*(half+z)+r[1]*a,W2,H2,D2,c2,t),y0=o.y||0;q(plain,u,y0+h/2,.03,w+.3,h+.15,.1,o.frame||white);q(plain,u,y0+h/2,.07,w,h,.1,C(col));q(plain,u,y0+h/2,.13,.04,h,.02,dark);q(plain,u+.12,y0+h*.47,.15,.05,.16,.05,C('#c9b27a'));if(!o.noStep)q(concrete,u,.1,.7,w+.9,.2,1.3)},
   sign:(txt,u,y,v,w,h,bg='#efe6cf',fg='#3b2616',t=0)=>{const q=b.W(u,v);board(txt,q[0],y,q[1],ry+t,w,h,bg,fg)}};
  return b};
 // a guide post with the name of a house
 const post=(e,n,a,txt,w=1.7)=>{const b=at(e,n,a);for(const s of[-1,1])b.box(plain,s*(w/2-.08),.75,-.05,.08,1.5,.08,C('#4a3527'));b.box(plain,0,1.25,-.05,w,.5,.06,C('#4a3527'));b.sign(txt,0,1.25,0,w-.1,.42);b.S(0,-.05,w,.12,1.5)};
 const bench=(e,n,a)=>{const b=at(e,n,a);for(let i=0;i<3;i++)b.box(plain,0,.46,-.14+i*.14,1.7,.05,.11,C('#6d4c33'));for(let i=0;i<2;i++)b.box(plain,0,.72+i*.17,-.27,1.7,.12,.04,C('#6d4c33'));for(const s of[-1,1])b.box(plain,s*.7,.24,-.05,.07,.48,.42,C('#2b2f31'));b.S(0,-.05,1.7,.5,.9)};
 const bed=(e,n,r,cols=['#c0392b','#d9a62e','#c65b87'])=>{const [x,z]=L.at(e,n);put(cyl,plain,x,.12,z,r*2,.24,r*2,0,0,0,C('#4b3a29'));const m=Math.round(r*r*9);for(let i=0;i<m;i++){const a=rand()*7,q=Math.sqrt(rand())*(r-.15);put(blob,plain,x+Math.cos(a)*q,.36,z+Math.sin(a)*q,.3,.3,.3,rand()*6,0,0,C(i%3?'#4f7a35':cols[(i/3|0)%cols.length]))}};
 return{at,post,bench,bed,roofS,tile,stucco,stone,white,dark,line:(pts,w,m,y)=>k.ribbon(pts.map(p=>L.at(...p)),w,m,y)}};
