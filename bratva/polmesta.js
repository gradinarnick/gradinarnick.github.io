/* ---------- Polenovo by the map: level places under the houses, the arrival, viewpoints and signs ---------- */
if(typeof POL!=='undefined'){
// a house stands on a level place, so walls do not lean on the slope
if(typeof REL!=='undefined')for(const h of POL.houses)REL.flat(...POL.at(h[1],h[2]),Math.hypot(h[3],h[4])/2+3,14);
// cars arrive on the lane at the yard of the Big House, the next ones behind the first
POL.enter=[17,-69,2.37];

POL.les=typeof POL_LES==='undefined'?null:POL_LES;
const {signs}=LAND,add=(id,title,hint,e,n,sign,spot,r)=>{POL.marks.push([id,title,hint,e,n]);signs[id]=sign;if(spot)POL.spots.push([spot,e,n,r||18])};
add('pol-obryv','Обрыв любви','Площадка над Окой у Бёховского кладбища: видно реку, пляж и Тарусу вдалеке.',676,1319,'M0 1.500C-3-1-4.500-2.500-3-4.500S0-5 0-3.500C0-5 1.500-6.500 3-4.500S3-1 0 1.500zM-7 4h6v3M1 7l2.500-3H7','Обрыв любви',26);
add('pol-vid','Смотровая у Большого дома','Лавочка на краю двора, вид на парк.',-73,-53,'M-7-1h14M-5-1l-1 6M5-1l1 6M-6 3h12M-3-6v3M3-6v3M-3-5h6');
add('pol-besedka','Беседка у галереи','Беседка на краю леса и каменный парапет.',168,366,'M-7-1L0-6.500 7-1zM-5-1v7M5-1v7M-5 3h3M2 3h3');
add('pol-manezh','Конный манеж','Песок и барьеры: здесь учатся ездить верхом.',112,-1,'M-7 5h14M-5 5v-5M5 5v-5M-5 0h10M-5 2.500h10M-2-3l2-3 2 3z','Конный манеж',26);
add('pol-scena','Открытая сцена','Деревянная сцена под навесом, концерты летом.',161,-64,'M-7-6h14l-2 5H-5zM-5-1v5M5-1v5M-7 5h14');
add('pol-centr','Музейный центр','Билеты, кафе и сувениры. Отсюда начинают прогулку.',184,-178,'M-6 6V-1l6-5 6 5v7zM0 5V1M0-1.800v.1');
add('pol-modern','Дом «Модерн»','Большой белый дом у дороги.',288,-20,'M-6 6v-9h5v9M-1 6v-6h7v6M-6-3l2.500-3L-1-3M1 2.500h3');
add('pol-prichal','Причал теплохода','Сюда приходят теплоходы по Оке.',269,642,'M-6-3h12M-4-3v8M0-3v8M4-3v8M-7 6c2-1.500 3 1.500 5 0s3 1.500 5 0 2 .5 4 0','Причал теплохода',30);
POL.views=[[672,1315],[161,369],[-74,-54]];                // from here one sees far: LAND.step moves the haze away
// what stays open: the meadow under the cliff down to the beach, the view from the yard, the riding ground
{const was=POL.clear,meadow=[[536,1250],[560,1322],[600,1335],[660,1322],[694,1326],[694,1300],[684,1296],[684,1262],[668,1240],[610,1240]],field=[[690,1180],[694,1290],[760,1284],[866,1286],[884,1240],[880,1186]],yard=[[-68,-60],[-68,-46],[-128,-30],[-128,-84]];
 POL.clear=(e,n)=>was(e,n)||LAND.inPoly(meadow,e,n)||LAND.inPoly(field,e,n)||LAND.inPoly(yard,e,n)||Math.hypot(e-136,n-20)<29||Math.hypot(e-161,n-369)<9||Math.hypot(e-891,n-1306)<22||Math.hypot(e-199,n+166)<27||Math.hypot(e-196,n-370)<24||e>250&&e<285&&n>628&&n<668;
 const open=POL.open;POL.open=(e,n)=>open?.(e,n)||e>30&&e<266&&n<-80&&n>-272||e>120&&e<172&&n>-12&&n<30}
REL.flat(...POL.at(674,1316),13,11);REL.flat(...POL.at(136,20),24,16);REL.flat(...POL.at(161,369),5,10);

/* what is on the map besides the houses; Q is LAND.site, k the kit, L the estate */
POL.places=(k,L,Q)=>{
 const {solid,plain,C,roadDist,sand,ribbon,gravel,asphalt}=k,wood=k.pale,{cyl,cone4,unit,prism}=k.geo,{concrete}=k.mats,{at,bench,post,stone,tile}=Q,brown=C('#76523a'),oak=C('#a87d54'),clay=C('#a5533a'),iron=C('#2b2e30'),pale=C('#e4dfd2');
 const sit=(e,n,a)=>{bench(e,n,a);const [x,z]=L.at(e,n);LAVKI.add(x,z,LAND.TURN+a)};
 // a wall of field stone under a roof of tiles; it opens where a road or a path goes through
 const wall=(pts,cap,h=1.15)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/2.6)),t=Math.atan2(d-b,c-a);for(let j=0;j<n;j++){const q=(j+.5)/n,e=a+(c-a)*q,m=b+(d-b)*q,[x,z]=L.at(e,m);if(roadDist(x,z)<1.7)continue;const w=at(e,m,t);w.box(stone,0,h/2,0,l/n+.04,h,.46,C('#efe2c4'));w.box(tile,0,h+.1,0,l/n+.04,.12,.78,cap,0,.24);w.S(0,0,l/n,.6,h+.2)}}};
 const pillar=(e,n,a,h,cap)=>{const w=at(e,n,a);w.box(stone,0,h/2,0,.8,h,.8,C('#efe2c4'));w.f(cone4,tile,0,h+.28,0,1.5,.56,1.5,cap,Math.PI/4);w.S(0,0,.9,.9,h)};
 const lamp=(e,n)=>{const w=at(e,n,0);w.f(cyl,plain,0,1.6,0,.1,3.2,.1,iron);w.box(plain,0,3.35,0,.26,.36,.26,pale);w.f(cone4,plain,0,3.62,0,.5,.2,.5,iron,Math.PI/4)};
 /* the cliff of love: a platform of boards over the meadow, two flights of stairs go down to the beach */
 {const b=at(672,1315,-1.134),W=9,D=5;for(let i=0;i<25;i++)b.box(wood,0,.06,-D/2+.1+i*.2,W,.1,.185,C(i%3?'#c2976b':'#b0875d'));
  const run=(u0,v0,u1,v1)=>{const l=Math.hypot(u1-u0,v1-v0),n=Math.round(l/1.5),t=-Math.atan2(v1-v0,u1-u0);for(let i=0;i<=n;i++)b.box(wood,u0+(u1-u0)*i/n,.6,v0+(v1-v0)*i/n,.12,1.2,.12,brown);for(const y of[.45,.8])b.box(wood,(u0+u1)/2,y,(v0+v1)/2,l,.07,.05,oak,t);b.box(wood,(u0+u1)/2,1.17,(v0+v1)/2,l+.16,.07,.17,oak,t);b.S((u0+u1)/2,(v0+v1)/2,l,.2,1.2,t)};
  run(-W/2,D/2,W/2,D/2);run(-W/2,-D/2,-W/2,D/2);run(W/2,-D/2+1.6,W/2,D/2);
  const q=(u,v)=>L.to(...b.W(u,v));sit(...q(-2.2,-.6),-1.134);sit(...q(1.8,-.6),-1.134);
  const s=at(679.5,1321.5,2.4);for(const u of[-1.25,1.25])s.box(wood,u,1.15,0,.16,2.3,.16,brown);s.box(wood,0,1.75,0,2.7,.8,.08,oak);s.box(wood,0,2.36,0,3.1,.1,.4,brown);s.sign('ОБРЫВ ЛЮБВИ',0,1.75,.06,2.5,.62,'#efe6cf','#5a2f22');s.sign('ОБРЫВ ЛЮБВИ',0,1.75,-.06,2.5,.62,'#efe6cf','#5a2f22',Math.PI);s.S(0,0,2.7,.2,2.3);
  Q.line([[681,1325],[676,1319]],1.6,gravel,.03);post(684,1288,.3,'Вниз к пляжу',1.6);post(574,1262,.9,'Пляж',1.1)}
 /* the flights of stairs of the map: boards across the path and a rail on one side */
 for(const s of L.roads)if(s.kind==='steps')for(let i=0;i<s.p.length-1;i++){const [a,b]=s.p[i],[c,d]=s.p[i+1],l=Math.hypot(c-a,d-b),t=Math.atan2(d-b,c-a),n=Math.round(l/.5);for(let j=0;j<n;j++){const q=(j+.5)/n,w=at(a+(c-a)*q,b+(d-b)*q,t);w.box(wood,0,.1,0,.4,.1,1.9,C(j%2?'#c2976b':'#b0875d'));if(j%5===0){w.box(wood,0,.6,1.05,.1,1.2,.1,brown);w.box(wood,1.25*(l/n)/.5,1.15,1.05,2.5*l/n/.5,.08,.1,oak)}}}
 /* the yard of the Big House: a bench and a low rail at the edge */
 {const b=at(-76,-55,-1.35);for(let i=0;i<=5;i++)b.box(wood,-3+i*1.2,.5,1.5,.1,1,.1,brown);b.box(wood,0,.98,1.5,6.2,.08,.12,oak);b.S(0,1.5,6.2,.2,1);sit(-74.4,-54.6,-1.35)}
 /* the arbour at the gallery: eight posts on a ring of stone, a shingled roof, a parapet which runs on along the road */
 {const b=at(161,369,0),r=2.9,sh=C('#6b5a4c');b.f(cyl,concrete,0,.08,0,r*2+.5,.16,r*2+.5);for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,u=Math.cos(a)*r,v=Math.sin(a)*r;b.box(stone,u,.35,v,.6,.7,.6,pale,-a);b.box(wood,u,1.5,v,.2,2.4,.2,brown,-a);b.S(u,v,.6,.6,2.4);if(i!==7){const m=(i+1)*Math.PI/4,k2=r*Math.cos(Math.PI/8),x=Math.cos(m)*k2,z=Math.sin(m)*k2,w=r*2*Math.sin(Math.PI/8);b.box(stone,x,.3,z,.36,.6,w,pale,-m);b.box(wood,x*.88,.55,z*.88,.5,.08,w*.9,oak,-m);b.box(wood,x,1.02,z,.08,.12,w,brown,-m);b.S(x,z,.4,w,1,-m)}}
  for(let i=0;i<8;i++){const m=i*Math.PI/4,R=r*1.36;b.f(prism,tile,0,0,0,.001,.001,.001,sh);b.box(tile,Math.cos(m)*R*.48,3.45,Math.sin(m)*R*.48,R*1.02,.1,R*.8*.56,sh,-m,0,-.5)}b.f(cone4,tile,0,3.5,0,R8(r),1.7,R8(r),sh,0);b.f(cone4,tile,0,3.5,0,R8(r),1.7,R8(r),sh,Math.PI/4);b.f(cyl,plain,0,4.45,0,.3,.4,.3,brown);function R8(q){return q*2.75}
  const p=[[163,373],[166,380],[171,389],[178,397]];for(let i=0;i<3;i++){const [a,c]=p[i],[d,f]=p[i+1],l=Math.hypot(d-a,f-c),w=at((a+d)/2,(c+f)/2,Math.atan2(f-c,d-a));w.box(stone,0,.35,0,l+.2,.7,.5,pale);w.box(concrete,0,.73,0,l+.2,.08,.62,pale);w.S(0,0,l,.5,.8)}}
 /* the riding ground: sand, rails, low jumps */
 {const a=.71,b=at(136,20,a),q=(u,v)=>L.to(...b.W(u,v));Q.line([q(-22,0),q(22,0)],19,sand,.03);const rail=(u0,v0,u1,v1)=>{const l=Math.hypot(u1-u0,v1-v0),n=Math.round(l/2.6),t=u0===u1?Math.PI/2:0;for(let i=0;i<=n;i++)b.box(wood,u0+(u1-u0)*i/n,.65,v0+(v1-v0)*i/n,.13,1.3,.13,brown);for(const y of[.6,1.15])b.box(wood,(u0+u1)/2,y,(v0+v1)/2,l,.11,.07,oak,t);b.S((u0+u1)/2,(v0+v1)/2,t?.2:l,t?l:.2,1.3)};
  rail(-22,-9.5,22,-9.5);rail(-22,9.5,22,9.5);rail(22,-9.5,22,9.5);rail(-22,-9.5,-22,-2);rail(-22,2,-22,9.5);
  for(const [u,v,c] of[[-9,-4,'#3f6b62'],[1,4,'#8d3a2c'],[11,-4,'#3a5a86']]){for(const s of[-1,1])b.box(wood,u,.6,v+s*1.7,.5,1.2,.12,pale);for(let i=0;i<6;i++)b.box(plain,u,.62,v-1.42+i*.57,.09,.09,.57,i%2?pale:C(c));b.S(u,v,.5,3.5,.7)}post(...q(-24.5,3.4),a-Math.PI/2,'Конный манеж',1.7)}
 /* the stone wall of the park with the gate, the plan of the park and posts with chains before it */
 wall([[63,-258],[118,-209],[131,-190.5]],clay);wall([[135,-179],[149,-162],[205,-124.5],[262,-86]],clay);pillar(130.6,-190.2,.7,2.5,clay);pillar(135.4,-179.6,.7,2.5,clay);lamp(139,-187);lamp(131,-196);
 {const w=at(150,-183,.4);w.box(wood,0,.7,-.04,.16,1.4,.12,C('#8d3a2c'));w.box(plain,0,2,-.05,3,1.7,.07,C('#efeee8'));w.sign('УСАДЬБА ПОЛЕНОВО',0,2.62,0,2.6,.3,null,'#2f5a4a');for(const [u,v,s,t] of[[-.75,2.05,.9,.62],[.1,1.9,1.1,.9],[.85,2.1,.7,.6]])w.box(plain,u,v,0,s,t,.02,C('#8fb09b'));for(const [u,v,s,t] of[[-.1,1.95,2.2,.05],[.3,1.75,.05,.8],[-.6,2.1,.05,.5]])w.box(plain,u,v,.02,s,t,.02,C('#e9e2cf'));w.S(0,0,3,.2,2.8);
  for(let i=0;i<5;i++){const u=-4.4+i*2.2;w.f(cyl,plain,u,.45,2.2,.13,.9,.13,iron);if(i<4)for(let j=0;j<6;j++){const q=(j+.5)/6;w.box(plain,u+q*2.2,.76-.3*(1-(2*q-1)**2),2.2,.38,.05,.05,iron,0,0,(2*q-1)*.5)}}w.S(0,2.2,8.8,.15,.8)}
 // asphalt under the cars of the visitors
 {const c=Math.cos(.56),d=Math.sin(.56);for(const [e,n,l,w] of[[253,-131.5,26,8],[278,-189,16,8]])Q.line([[e-c*l,n-d*l],[e+c*l,n+d*l]],w,asphalt,.026)}
 /* the churchyard: the same stone under a green roof, a gate with two posts under tiles */
 {const g=C('#3f7a5c');wall([[906.5,1324.5],[896,1323],[872,1319],[869,1288],[912,1288],[915,1316.5]],g);pillar(906.8,1324,.8,2.1,clay);pillar(914.6,1317,.8,2.1,clay)}
 /* the landing stage for river ships */
 {const q=L.bank(263,642);if(q){let u=0,v=0;for(let i=0;i<24;i++){const a=i/24*Math.PI*2;if(L.pool(q[1]+Math.cos(a)*14,q[2]+Math.sin(a)*14)){u+=Math.cos(a);v+=Math.sin(a)}}const a=Math.atan2(v,u),c=Math.cos(a),s=Math.sin(a),e=q[1]+c*7,n=q[2]+s*7,iron2=C('#59656c');L.deck(e,n,20,2.6,a,.62);L.deck(e+c*12,n+s*12,5,16,a,.62);const b=at(e,n,a);
  for(let i=0;i<40;i++)b.box(wood,-9.8+i*.5,.57,0,.46,.1,2.6,C(i%5?'#8d785c':'#a08a6c'));for(let i=0;i<10;i++)b.box(plain,9.75+i*.5,.57,0,.47,.1,16,C(i%2?'#6f777a':'#788084'));
  for(const s2 of[-1,1]){for(let i=0;i<9;i++)b.box(plain,-8.5+i*2,1.05,s2*1.24,.07,1,.07,iron2);b.box(plain,-.5,1.55,s2*1.24,16.4,.07,.07,iron2);b.box(plain,-.5,1.1,s2*1.24,16.4,.05,.05,iron2);b.box(plain,12,1.55,s2*7.9,5,.07,.07,iron2);for(const u of[9.6,12,14.4])b.box(plain,u,1.05,s2*7.9,.07,1,.07,iron2);for(const v of[2.5,6.5]){b.f(cyl,plain,14.1,.85,s2*v,.3,.5,.3,iron);b.f(cyl,plain,14.62,.4,s2*v,.5,1.2,.5,iron)}}
  b.box(wood,11.2,1.9,-5.4,2.6,2.6,3.4,C('#dfe3e2'));b.box(plain,11.2,3.28,-5.4,3.2,.14,4,C('#35596b'));b.S(11.2,-5.4,2.6,3.4,3);b.sign('ПОЛЕНОВО',12.55,2.6,-5.4,2.8,.46,'#35596b','#ffffff',Math.PI/2);post(...L.to(...b.W(-11.5,3)),a+Math.PI/2,'Причал теплохода',2)}}
};

/* the picture gallery after the panorama: rosy plaster, a row of gables with tall windows, a balcony under the roof at the end */
POL.gallery=(k,b,Q)=>{const {C,plain}=k,wood=k.pale,{unit,cyl}=k.geo,{stucco,tile,stone}=Q,pl=C('#dcc8ba'),dark=C('#332b28'),roof=C('#75777a'),fr={frame:dark,bars:1};
 b.gable(0,0,33,14,6.2,3.8,stucco,pl,tile,roof);b.box(stone,0,.45,0,33.2,.9,14.2);b.box(plain,0,3.95,0,33.1,.12,14.12,dark);
 const pipe=(u,v)=>b.f(cyl,plain,u,3.2,v,.13,6.2,.13,dark),front=[-13.7,-8.3,8.7,14];
 for(const [s,L2] of[[-1,[-13.7,-8.2,-2.7,2.8,8.3,13.8]],[1,front]])for(const u of L2){b.gable(u,s*4.75,5,4.9,6.2,2.2,stucco,pl,tile,roof,{turn:1,open:1,over:.35});b.win(s>0?0:2,7.25,s>0?u:-u,2.75,2.3,2.7,fr);b.win(s>0?0:2,7.25,s>0?u:-u,6.6,1.5,1.3,fr);for(const q of[-2.7,2.7])pipe(u+q,s*7.24)}
 b.gable(.2,4.75,5.4,9.4,6.2,3.4,stucco,pl,tile,roof,{turn:1,open:1,over:.5});b.win(0,7.5,.2,6.7,3,1.8,fr);for(const u of[-3.2,3.6])b.win(0,7.5,u,2.7,1.7,2.4,fr);b.door(0,7.45,.2,1.8,2.5,'#4a3021',{frame:dark});b.sign('КАРТИННАЯ ГАЛЕРЕЯ',.2,4.55,7.56,5.4,.55,null,'#33241c');
 // the end with the balcony
 b.box(stucco,-18.6,1.9,1,4.4,3.8,9,pl);b.box(stone,-18.6,.45,1,4.6,.9,9.2);b.box(plain,-18.8,3.85,1,5.2,.18,10,C('#c9c2b8'));b.gable(-18.7,1,5.4,10.4,.01,2.5,wood,C('#6b4c36'),tile,roof,{y:6.5,open:1});for(const v of[-3.7,1,5.7])b.box(wood,-20.9,5.2,v,.2,2.6,.2,dark);
 for(const y of[4.3,4.95])b.box(wood,-21.1,y,1,.1,.1,9.8,dark);for(let i=0;i<4;i++)for(const r of[-1,1])b.box(wood,-21.1,4.62,-2.6+i*2.4,.07,.07,2.3,dark,0,r*.28);b.win(3,16.6,1,5,1.6,2,fr);b.win(3,20.85,3.2,2.2,1,1.3,fr);b.win(3,20.85,-1.4,2.2,1,1.3,fr);b.S(-18.7,1,5,9.4,6)};

/* the visitors' centre after the panorama: a tall white front with a balcony, low cream wings under red tiles, a turret */
POL.centre=(k,b,Q)=>{const {C,plain}=k,wood=k.pale,{cone4,cyl,unit}=k.geo,{stucco,tile,stone}=Q,cream=C('#efe6c6'),white=C('#f4f2ec'),red=C('#8c3a3c'),dark=C('#4a3021'),fr={frame:dark};
 b.gable(3,1,18,19,3.5,3.8,stucco,cream,tile,red);b.gable(6.5,-6,9,11,3.5,2.6,stucco,cream,tile,red,{turn:1});b.box(stone,3,.45,1,18.2,.9,19.2);b.box(stone,6.5,.45,-6,11.2,.9,11.2);
 b.gable(-7.5,2,9,13,6.8,3.6,stucco,white,tile,red,{over:1});b.box(stone,-7.5,.45,2,9.2,.9,13.2);b.gable(-6.5,8.6,7,4,3.4,1.6,stucco,cream,tile,red);
 b.box(stucco,-2.6,4.6,-6.4,4.2,9.2,4.2,cream);b.S(-2.6,-6.4,4.2,4.2,10);b.f(cone4,tile,-2.6,10.3,-6.4,8,2.2,8,red,Math.PI/4);b.f(cyl,plain,-2.6,11.9,-6.4,.08,1.3,.08,dark);b.box(plain,-2.35,12.1,-6.4,.6,.3,.04,dark);for(const s of[0,1,2,3])b.win(s,2.12,0,7.6,.8,1,{...fr,u:-2.6,v:-6.4});
 // the front: the door under the balcony
 b.door(3,12,2,2.2,2.6,'#5a3d28',{frame:dark});for(const u of[-2.4,6.4])b.win(3,12,u,2.2,1.5,1.6,fr);b.box(plain,-12.9,3.5,2,1.9,.18,6.4,C('#d8d2c4'));for(const v of[-1,5]){b.box(wood,-13.6,1.75,v,.22,3.5,.22,dark);b.box(wood,-13.7,4.1,v,.14,1.1,.14,dark)}for(const y of[4,4.55])b.box(wood,-13.75,y,2,.1,.1,6.2,dark);for(let i=0;i<13;i++)b.box(wood,-13.75,4.1,-.9+i*.483,.05,.9,.05,dark);
 b.win(3,12,2,5,1.6,2,{...fr,bars:1});for(const u of[-1.4,5.4])b.win(3,12,u,5,1,1.5,fr);b.win(3,12,2,8.3,1.3,1.1,{...fr,arch:1});b.sign('МУЗЕЙНЫЙ ЦЕНТР',-12.12,3.1,7.1,2.4,.4,null,'#4a3021',-Math.PI/2);
 for(const u of[-2,2.6,7])b.win(0,10.55,u,2.1,1.5,1.4,fr);for(const u of[-4.2,-9])b.win(2,11.55,u,2.1,1.5,1.3,fr);for(const u of[-7,-2,3,8])b.win(1,12.05,u,2.1,1.5,1.4,fr);
 {const q=(u,v)=>{const p=b.W(u,v);return LAND.list[0].to(...p)};Q.line([q(-20,-13),q(-20,17)],15,k.asphalt,.026);Q.line([q(-13,13.5),q(24,13.5)],9,k.asphalt,.025)}
 // the shelter with tables
 const x=17.5;b.gable(x,3,5,9,.01,1.5,wood,dark,tile,red,{y:2.7,turn:1,open:1});for(const u of[-2.1,2.1])for(const v of[-4,0,4])b.box(wood,x+u,1.35,3+v,.2,2.7,.2,dark);for(const v of[-2.2,2.2]){b.box(wood,x,.78,3+v,.9,.08,3.4,C('#6d4c33'));for(const s of[-1,1])b.box(wood,x+s*.9,.46,3+v,.36,.07,3.4,C('#6d4c33'));for(const q of[-1.3,1.3])b.box(wood,x,.38,3+v+q,1.9,.76,.1,dark)}b.S(x,3,2.4,8,1)};
}
