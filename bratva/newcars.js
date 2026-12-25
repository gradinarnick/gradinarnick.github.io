// Cars added after retro.js: own drawings, no real models and no badges. "go" is how the car drives (see mech.js).
// "pops" are lifting headlamps: lids of their own that rise at night and in a drift race.
(()=>{const T=THREE,K=CARS.K,S=CARS.SEAT,CH=[.80,.82,.85],DK=[.018,.02,.023],TR=[.05,.053,.058],WH=[.93,.92,.88],RD=[.62,.02,.015],LT=[1,.98,.93],AM=[.95,.42,.04];
const pipe=(A,x,y,r=.045)=>A.solid(new T.CylinderGeometry(r,r,.18,14),CH,3,x,y,-A.half+.02,Math.PI/2);
const side=(A,z0,z1,k0,k1,c,f,o=.011)=>A.lay('side',[z0,z1].map(z=>[z,A.mix(A.low(z),A.waist(z),k0)]),[z0,z1].map(z=>[z,A.mix(A.low(z),A.waist(z),k1)]),c,f,o,14,1);
// the lower half of the flanks in another colour: the edge goes round the arches of the wheels
const skirt=(A,D,line,c,f)=>{const n=72,Z=Array.from({length:n+1},(_,i)=>A.mix(-D.half+.05,D.half-.05,i/n)),up=z=>{let y=A.low(z)-.002;for(const a of D.axles){const q=(D.arch+.004)**2-(z-a)**2;if(q>0)y=Math.max(y,D.r+Math.sqrt(q))}return Math.min(y,line(z)-.002)};A.lay('side',Z.map(z=>[z,up(z)]),Z.map(z=>[z,line(z)]),c,f,.016,n,4)};
/* 1985: a light hatchback of the mountain roads, black below and white above, with lifting headlamps */
K.pass={title:'Перевал 1985',only:'#f1f2f0',axles:[1.24,-1.18],r:.31,arch:.375,half:2.10,year:1985,wheels:'van',engine:'sedan',go:{drive:5.6,vmax:42,grip:9.4,lat:14,yaw:8.2},
 hull:[[-2.10,.71,.42,.83,0],[-2.03,.785,.34,.885,0],[-1.7,.81,.28,.90,0],[-1.18,.82,.25,.895,.005],[-.4,.815,.23,.865,.01],[.5,.815,.23,.845,.015],[1.24,.815,.24,.80,.02],[1.75,.795,.27,.72,.02],[2.02,.765,.31,.655,.012],[2.10,.72,.37,.60,.01]],
 cab:[[-1.88,.93,.66],[-1.5,1.085,.62],[-1.05,1.25,.585],[-.6,1.325,.57],[-.1,1.325,.57],[.16,1.275,.58],[.48,1.07,.625],[.80,.86,.69]],
 win:[[[-1.22,-.98],[-.42,-.38]],[[-.34,-.38],[.66,.14]]],shield:[.91,1.265],back:[1.0,1.25],seams:[.62,-.40],face:'plain',tail:'plain',
 extra(A){const D=K.pass,line=z=>.545+.004*z;skirt(A,D,line,DK,2);side(A,-1.98,1.98,.47,.50,TR,0,.018);
  // the nose: a black bumper, a thin slot, amber corners
  A.mid('front',[.735,.755],.37,.555,TR,0,.020,12,3);A.mid('front',[.46,.46],.40,.45,DK,0,.036,8,1);A.mid('front',[.70,.69],.575,.625,DK,2,.012,12,1);
  A.both(s=>{A.lay('front',[[s*.50,.475],[s*.70,.475]],[[s*.50,.525],[s*.70,.525]],AM,4,.04,3,1,true);A.lay('front',[[s*.50,.40],[s*.62,.40]],[[s*.50,.44],[s*.62,.44]],LT,4,.04,3,1,true)});A.box(1.30,.03,.16,TR,0,0,.355,2.02);
  // the tail: one dark band with long lamps, a black bumper, a small lip
  A.mid('rear',[.75,.75],.62,.80,DK,2,.012,12,3);A.both(s=>{A.lay('rear',[[s*.36,.645],[s*.735,.645]],[[s*.36,.775],[s*.735,.775]],RD,4,.022,5,2,true);A.lay('rear',[[s*.37,.70],[s*.50,.70]],[[s*.37,.765],[s*.50,.765]],WH,4,.028,2,1,true);A.lay('rear',[[s*.64,.70],[s*.73,.70]],[[s*.64,.765],[s*.73,.765]],AM,4,.028,2,1,true)});A.mid('rear',[.74,.75],.36,.56,TR,0,.03,12,3);
  A.box(1.30,.03,.20,DK,2,0,.985,-1.93,.16);A.both(s=>A.box(.05,.06,.16,DK,2,s*.56,.95,-1.90));pipe(A,.48,.375,.036);
  A.both(s=>A.solid(new T.BoxGeometry(.02,.05,.26),DK,0,s*.815,.80,-1.30))},
 pops:[.50,.735,1.74,.33,.27]};
S.pass=[.35,.39,-.14,-.70,.22,[.16,.05,.05]];
/* 1992: a four-door for sliding, wide and low, with a wing */
K.ronin={title:'Ронин 1992',axles:[1.42,-1.34],r:.345,arch:.415,half:2.36,year:1992,wheels:'sedan',engine:'jeep',go:{drive:6.6,vmax:49,grip:9.6,lat:14.2},
 hull:[[-2.36,.80,.42,.90,0],[-2.28,.90,.34,.955,.005],[-1.95,.935,.27,.975,.005],[-1.34,.955,.23,.955,.01],[-.4,.915,.21,.905,.015],[.5,.91,.21,.875,.02],[1.42,.95,.21,.835,.03],[1.9,.91,.23,.77,.03],[2.25,.82,.27,.69,.02],[2.36,.72,.33,.62,.01]],
 cab:[[-1.62,.96,.74],[-1.35,1.13,.67],[-1.0,1.29,.61],[-.5,1.355,.595],[.05,1.355,.595],[.32,1.305,.605],[.66,1.10,.65],[.98,.89,.72]],
 win:[[[-1.24,-1.0],[-.46,-.43]],[[-.40,-.43],[.80,.27]]],shield:[.955,1.295],back:[1.03,1.27],seams:[.80,-.43,-1.12],face:'plain',tail:'plain',
 extra(A){A.both(s=>{A.lay('front',[[s*.38,.575],[s*.80,.605]],[[s*.38,.665],[s*.82,.70]],DK,2,.012,6,2,true);for(const x of [.48,.66])A.lay('front',[[s*(x-.07),.592],[s*(x+.07),.602]],[[s*(x-.07),.652],[s*(x+.07),.665]],LT,4,.022,3,1,true);A.lay('front',[[s*.75,.61],[s*.81,.618]],[[s*.75,.67],[s*.82,.685]],AM,4,.022,2,1,true)});
  A.bars(.34,.34,.585,.66,2,CH,3);A.mid('front',[.62,.56],.29,.46,DK,0,.014,10,2);A.both(s=>A.lay('front',[[s*.66,.33],[s*.80,.35]],[[s*.66,.44],[s*.80,.45]],DK,0,.014,3,2,true));A.box(1.52,.035,.20,DK,0,0,.285,2.22);
  A.mid('rear',[.86,.86],.70,.87,DK,2,.012,12,3);A.both(s=>{for(const x of [.40,.66]){const h=A.cast('rear',x,.785);if(!h)continue;A.solid(new T.TorusGeometry(.082,.010,6,20),CH,3,s*x,.785,h[0][2]-.018);A.solid(new T.CircleGeometry(.078,20),RD,4,s*x,.785,h[0][2]-.022,0,Math.PI)}});
  A.box(1.62,.03,.30,[1,1,1],1,0,1.235,-2.16,.10);A.both(s=>{A.box(.035,.17,.32,[1,1,1],1,s*.80,1.21,-2.16);A.box(.04,.27,.13,DK,2,s*.52,1.09,-2.12,.12)});side(A,-.9,.98,.02,.13,DK,0,.02);A.mid('rear',[.50,.56],.33,.45,DK,0,.02,8,2);pipe(A,.58,.375,.06)}};
S.ronin=[.38,.44,-.10,-.94,.22,[.07,.07,.08]];
/* 1998: a tall one for mud and fords */
K.trek={title:'Вездеход 1998',axles:[1.30,-1.30],r:.50,arch:.59,half:2.16,clad:.07,year:1998,wheels:'jeep',engine:'jeep',go:{drive:5.0,vmax:34,roll:.017,yaw:6.6,wheelbase:2.6},
 hull:[[-2.16,.78,.74,1.28,0],[-2.08,.90,.66,1.35,0],[-1.7,.945,.60,1.36,0],[-.8,.95,.57,1.34,.01],[.2,.95,.57,1.32,.01],[1,.95,.57,1.30,.02],[1.6,.94,.59,1.27,.03],[1.95,.90,.63,1.21,.02],[2.10,.82,.68,1.10,.01],[2.16,.72,.74,1.0,.01]],
 cab:[[-2.06,1.35,.86],[-2.0,1.62,.80],[-1.86,1.84,.76],[-1.6,1.91,.74],[-.6,1.945,.735],[.1,1.93,.735],[.36,1.84,.74],[.62,1.60,.77],[.88,1.31,.82]],
 win:[[[-1.80,-1.66],[-1.02,-1.0]],[[-.96,-.95],[-.20,-.19]],[[-.13,-.18],[.72,.34]]],shield:[1.37,1.85],back:[1.46,1.82],seams:[.72,-.17,-.98],face:'plain',tail:'plain',
 extra(A){A.mid('front',[.78,.78],.93,1.13,DK,0,.012,10,2);A.eye(.60,1.03,.09);for(let i=-3;i<=3;i++)A.lay('front',[[i*.12-.022,.95],[i*.12+.022,.95]],[[i*.12-.022,1.11],[i*.12+.022,1.11]],[1,1,1],1,.026,1,2,true);
  A.box(1.62,.17,.16,TR,0,0,.78,2.22);A.solid(new T.CylinderGeometry(.075,.075,.42,14),CH,3,0,.80,2.33,0,0,Math.PI/2);A.box(.09,.09,.05,RD,0,0,.80,2.40);A.both(s=>{A.box(.05,.40,.05,TR,0,s*.42,1.02,2.30);A.box(.07,.06,.10,RD,0,s*.62,.74,2.32);A.lay('front',[[s*.80,.98],[s*.84,.98]],[[s*.80,1.08],[s*.84,1.08]],AM,4,.03,1,1,true)});A.box(.90,.05,.05,TR,0,0,1.22,2.30);
  // rack on the roof with four lamps, a ladder's rail, an air pipe along the pillar
  A.both(s=>{A.box(.04,.04,1.95,TR,0,s*.68,2.09,-.75);for(const z of [-1.6,-.75,.1])A.box(.04,.14,.04,TR,0,s*.68,2.02,z)});for(let i=0;i<7;i++)A.box(1.36,.025,.05,TR,0,0,2.06,-1.68+i*.31);A.box(1.40,.04,.04,TR,0,0,2.10,.22);
  for(const x of [-.48,-.16,.16,.48]){A.solid(new T.CylinderGeometry(.085,.07,.08,16),DK,0,x,2.17,.27,Math.PI/2);A.solid(new T.CircleGeometry(.076,16),LT,4,x,2.17,.315)}A.box(.62,.17,.42,[.10,.13,.09],0,-.24,2.16,-1.2);A.solid(new T.CylinderGeometry(.042,.042,.80,12),TR,0,.875,1.60,.64,-.74);A.solid(new T.CylinderGeometry(.042,.042,.16,12),TR,0,.875,1.95,.37);A.solid(new T.CylinderGeometry(.07,.07,.13,14),TR,0,.875,2.04,.39,Math.PI/2);A.box(.09,.09,.30,TR,0,.90,1.30,1.02);
  A.both(s=>{A.lay('rear',[[s*.74,.92],[s*.86,.92]],[[s*.74,1.22],[s*.86,1.22]],RD,4,.016,2,3,true);A.lay('rear',[[s*.75,1.02],[s*.85,1.02]],[[s*.75,1.10],[s*.85,1.10]],AM,4,.024,2,1,true);A.box(.10,.05,1.5,TR,0,s*1.0,.60,0)});A.box(1.6,.15,.14,TR,0,0,.78,-2.22);
  // the spare wheel behind
  A.solid(new T.CylinderGeometry(.40,.40,.22,28),[.016,.016,.018],0,.05,1.32,-2.30,Math.PI/2);A.solid(new T.CylinderGeometry(.24,.24,.235,20),CH,3,.05,1.32,-2.30,Math.PI/2);A.solid(new T.CylinderGeometry(.08,.08,.26,12),DK,0,.05,1.32,-2.30,Math.PI/2)}};
S.trek=[.40,.98,-.10,-1.0,.05,[.15,.14,.12]];
/* 1972: a round van of the villages */
K.loaf={title:'Батон 1972',look:'bus',axles:[1.28,-1.22],r:.38,arch:.455,half:2.20,year:1972,wheels:'jeep',engine:'sedan',go:{drive:3.6,vmax:29,roll:.015,yaw:6,wheelbase:2.5},
 hull:[[-2.20,.78,.60,1.16,0],[-2.12,.90,.50,1.20,0],[-1.8,.94,.46,1.21,0],[0,.945,.45,1.21,0],[1.4,.94,.46,1.21,0],[1.8,.92,.48,1.20,.01],[2.08,.85,.52,1.17,.02],[2.20,.74,.60,1.10,.02]],
 cab:[[-2.18,1.20,.84],[-2.10,1.60,.80],[-1.94,1.90,.72],[-1.6,2.02,.66],[-.6,2.06,.65],[.8,2.05,.65],[1.3,1.98,.66],[1.62,1.80,.70],[1.88,1.48,.77],[2.08,1.20,.83]],
 win:[[[-1.90,-1.80],[-1.12,-1.12]],[[-1.02,-1.02],[-.26,-.26]],[[-.16,-.16],[.60,.60]],[[.78,.78],[1.66,1.36]]],shield:[1.28,1.80],back:[1.36,1.80],split:1,seams:[1.72,.70,-.20],face:'plain',tail:'plain',
 extra(A){A.eye(.62,.96,.105);A.both(s=>{A.solid(new T.SphereGeometry(.045,10,8),AM,4,s*.62,1.12,2.17);A.lay('rear',[[s*.70,.86],[s*.80,.86]],[[s*.70,1.04],[s*.80,1.04]],RD,4,.016,2,2,true)});
  A.mid('front',[.34,.34],.84,1.02,DK,0,.012,6,2);for(let i=0;i<5;i++)A.mid('front',[.33,.33],.852+i*.036,.866+i*.036,WH,0,.024,6,1);A.box(1.66,.13,.08,WH,0,0,.62,2.25);A.box(1.66,.13,.08,WH,0,0,.64,-2.25);
  side(A,-2.06,2.0,.93,.965,WH,0,.012);A.lay('side',[[-2.06,1.225],[1.98,1.225]],[[-2.06,1.245],[1.98,1.245]],WH,0,.012,16,1);
  A.solid(new T.CylinderGeometry(.13,.15,.06,16),[1,1,1],1,0,2.09,-.3);A.solid(new T.CylinderGeometry(.035,.035,.2,10),TR,0,.5,.44,-2.16,Math.PI/2)}};
S.loaf=[.42,.96,.86,-.30,.02,[.20,.13,.08]];
/* 2022: a tiny electric box of the town */
K.krokha={title:'Кроха 2022',axles:[.98,-.98],r:.29,arch:.345,half:1.50,year:2022,wheels:'sedan',engine:'blue',dark:1,go:{drive:4.6,vmax:27,roll:.012,yaw:8.5,wheelbase:1.96},
 hull:[[-1.50,.64,.44,.92,0],[-1.45,.73,.34,.97,0],[-1.2,.765,.26,.985,0],[-.5,.775,.23,.97,0],[.4,.775,.23,.95,.01],[.98,.77,.24,.92,.02],[1.28,.74,.27,.87,.03],[1.44,.68,.32,.80,.02],[1.50,.60,.40,.74,.01]],
 cab:[[-1.44,.98,.70],[-1.38,1.28,.65],[-1.24,1.50,.61],[-.9,1.58,.59],[-.1,1.59,.59],[.36,1.54,.60],[.72,1.30,.63],[1.08,.98,.67]],
 win:[[[-1.20,-1.10],[-.44,-.42]],[[-.36,-.38],[.90,.50]]],shield:[1.03,1.50],back:[1.12,1.48],seams:[.62,-.41],face:'plain',tail:'plain',
 extra(A){A.mid('front',[.56,.60],.62,.76,DK,2,.012,10,2);A.eye(.42,.69,.062);A.mid('front',[.30,.30],.685,.695,LT,4,.022,6,1);A.mid('front',[.44,.40],.40,.50,DK,0,.012,6,2);
  A.mid('rear',[.60,.62],.76,.88,DK,2,.012,10,2);A.both(s=>A.lay('rear',[[s*.36,.785],[s*.58,.785]],[[s*.36,.855],[s*.58,.855]],RD,4,.022,3,1,true));A.mid('rear',[.35,.35],.815,.825,RD,4,.022,6,1);A.lay('top',Array.from({length:7},(_,i)=>[A.mix(-1,1,i/6)*.50,-1.0]),Array.from({length:7},(_,i)=>[A.mix(-1,1,i/6)*.50,.18]),DK,2,.008,8,6,true)}};
S.krokha=[.32,.60,-.06,-.72,.06,[.42,.42,.44]];
for(const k of ['pass','ronin'])K[k].fast=1;
CARS.NEW.splice(CARS.NEW.indexOf('klaus'),0,'pass','ronin','trek','loaf','krokha');
Object.assign(CARS.COLOR,{pass:'#f1f2f0',ronin:'#4b2f78',trek:'#54603a',loaf:'#7f8f84',krokha:'#9fc7bd'});

// a car that is always of one colour
CARS.tint=(k,hex)=>K[k]?.only||hex;

/* the lifting lamps: [x, y, z of the hinge, width, length]. The hinge is behind, the front edge rises */
const box=(L)=>{const P=[],N=[],C=[],F=[],I=[];for(const [g,c,f,x,y,z] of L){g.translate(x,y,z);const p=g.attributes.position,n=g.attributes.normal,b=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(...c);F.push(f)}for(const i of g.index.array)I.push(b+i)}const q=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['color',C,3],['fin',F,1]])q.setAttribute(k,new T.Float32BufferAttribute(a,s));q.setIndex(I);return q};
const geo={};
CARS.pops=(to,k,hex,up=0)=>{const D=K[k]?.pops;if(!D)return;const [x,y,z,w,l]=D,g=geo[k]??=box([[new T.BoxGeometry(w,.022,l),[1,1,1],1,0,0,l/2],[new T.BoxGeometry(w-.03,.15,l-.03),DK,0,0,-.084,l/2-.004],[new T.PlaneGeometry(w-.07,.10),LT,4,0,-.078,l-.012]]);
 const o=new T.InstancedMesh(g,CARS.material(),2),q=o.userData.pop={v:-1,M:new T.Object3D(),x,y,z};o.name='pops';for(const i of [0,1])o.setColorAt(i,new T.Color(CARS.tint(k,hex)));o.frustumCulled=false;to.add(o);lift(o,up)};
const lift=(o,v)=>{const q=o.userData.pop;if(q.v===v)return;q.v=v;[1,-1].forEach((s,i)=>{q.M.position.set(s*q.x,q.y+v*.012,q.z);q.M.rotation.set(.235*(1-v)-.50*v,0,0);q.M.updateMatrix();o.setMatrixAt(i,q.M.matrix)});o.instanceMatrix.needsUpdate=true};
// every frame: only the cars that have such lamps and are driven by somebody
CARS.popStep=(cars,on,dt)=>{for(const c of cars){if(!K[c.spec.shape]?.pops||!c.root.visible)continue;const o=c.pops??=c.shell.getObjectByName('pops');if(!o)continue;const v=o.userData.pop.v,to=on(c)?1:0;if(v!==to)lift(o,to>v?Math.min(1,v+dt*2.6):Math.max(0,v-dt*2.6))}};
})();
