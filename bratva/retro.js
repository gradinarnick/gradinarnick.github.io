// More cars, from the thirties to tomorrow: own drawings of the look of a time, no real models and no badges.
// They are built by cars.js; "extra" adds chrome, fins, scoops, stripes and lamps of the period.
(()=>{const T=THREE,K=CARS.K,S=CARS.SEAT,CH=[.80,.82,.85],DK=[.018,.02,.023],WH=[.93,.92,.88],RD=[.62,.02,.015],LT=[1,.98,.93],AM=[.95,.42,.04],GOLD=[.72,.52,.20];
const tail=(A,x,y,r,c=RD)=>{const h=A.cast('rear',x,y);if(h)A.both(s=>{A.solid(new T.TorusGeometry(r,.012,6,16),CH,3,s*x,y,h[0][2]-.016);A.solid(new T.CircleGeometry(r*.94,16),c,4,s*x,y,h[0][2]-.02,0,Math.PI)})};
const bumper=(A,z,y,w,h=.13,d=.12)=>{const e=Math.sign(z);A.box(w*1.72,h,d,CH,3,0,y,z);A.both(s=>{A.box(w*.34,h,d,CH,3,s*w*.97,y,z-e*.085,0,s*e*.62);A.solid(new T.SphereGeometry(.085,12,8),CH,3,s*w*.42,y+.03,z+e*.045,0,0,0,.8,1.25,.9)})};
const stripe=(A,z0,z1,x0,x1,c=WH)=>{for(const m of x0<0?[1]:[1,-1])A.lay('top',[[x0*m,z0],[x0*m,z1]],[[x1*m,z0],[x1*m,z1]],c,2,.011,14,1,true)};
const side=(A,z0,z1,k0,k1,c,f,o=.011,k2=k0,k3=k1)=>A.lay('side',[[z0,A.mix(A.low(0),A.waist(z0),k0)],[z1,A.mix(A.low(0),A.waist(z1),k2)]],[[z0,A.mix(A.low(0),A.waist(z0),k1)],[z1,A.mix(A.low(0),A.waist(z1),k3)]],c,f,o,14,1);
const pipes=(A,x,y=.24,r=.045)=>A.both(s=>A.solid(new T.CylinderGeometry(r,r,.2,12),CH,3,s*x,y+.05,-A.half+.09,Math.PI/2));
const arrow=(A,x,y,z0,z1,r=.032)=>A.both(s=>A.solid(new T.CylinderGeometry(r,r,Math.abs(z1-z0),10),CH,3,s*x,y,(z0+z1)/2,Math.PI/2));
const wide=(P,k)=>P.map(r=>[r[0],r[1]*k,...r.slice(2)]);
/* 1932: a hot rod with free wheels and round fenders */
K.rod={title:'Хот-род 1932',openw:1,track:.70,axles:[1.36,-1.22],r:.38,arch:.02,half:1.80,wheels:'jeep',year:1932,
 hull:[[-1.80,.44,.52,.92,.0],[-1.7,.56,.42,1.04,.0],[-1.3,.62,.36,1.10,.0],[-.4,.645,.34,1.10,.0],[.3,.61,.34,1.08,.02],[.7,.50,.36,1.05,.06],[1.2,.40,.38,1.02,.08],[1.6,.345,.40,.99,.08],[1.8,.32,.42,.96,.06]],
 cab:[[-1.12,1.12,.56],[-1.0,1.42,.53],[-.82,1.56,.50],[-.4,1.60,.50],[0,1.59,.50],[.2,1.52,.51],[.34,1.30,.53],[.46,1.12,.55]],
 win:[[[-.86,-.80],[-.44,-.43]],[[-.36,-.36],[.30,.14]]],shield:[1.17,1.50],back:[1.2,1.48],seams:[.36,-.40],face:'plain',tail:'plain',
 extra(A){A.box(.52,.60,.06,CH,3,0,.72,1.82);A.box(.42,.50,.07,DK,0,0,.72,1.825);for(let i=-4;i<=4;i++)A.box(.012,.5,.085,CH,3,i*.045,.72,1.83);
  A.both(s=>{A.solid(new T.SphereGeometry(.135,18,12),CH,3,s*.47,.86,1.62,0,0,0,1,1,1.15);A.solid(new T.CircleGeometry(.115,18),LT,4,s*.47,.86,1.762);A.box(.2,.03,.03,CH,3,s*.36,.80,1.6);
   // fenders: a bent sheet over the wheel with a lip, joined by a running board
   for(const [z,a0,a1,R] of [[1.36,-.35,2.75,.50],[-1.22,.25,3.25,.53]]){const n=14,r0=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;r0.push([z+Math.cos(a)*R,.38+Math.sin(a)*R,a])}
    for(let i=0;i<n;i++){const [z1,y1,a]=r0[i],[z2,y2]=r0[i+1],L=Math.hypot(z2-z1,y2-y1)+.02;A.box(.30,.035,L,[1,1,1],1,s*.72,(y1+y2)/2,(z1+z2)/2,-Math.atan2(y2-y1,z2-z1));A.box(.03,.07,L,[1,1,1],1,s*.872,(y1+y2)/2-.012,(z1+z2)/2,-Math.atan2(y2-y1,z2-z1))}}
   A.box(.26,.04,1.42,DK,0,s*.72,.36,.08);A.box(.28,.05,.02,CH,3,s*.72,.36,.79);
   A.solid(new T.CylinderGeometry(.045,.045,1.5,12),CH,3,s*.60,.46,.35,Math.PI/2);
   A.solid(new T.CylinderGeometry(.06,.06,.05,14),RD,4,s*.44,.80,-1.80,Math.PI/2);A.solid(new T.TorusGeometry(.062,.01,6,14),CH,3,s*.44,.80,-1.83)});
  A.box(1.5,.05,.05,CH,3,0,.40,1.36);A.box(1.5,.07,.07,DK,0,0,.38,-1.22);A.box(1.5,.07,.045,CH,3,0,.50,-1.93);A.both(s=>A.box(.05,.05,.2,CH,3,s*.4,.50,-1.84))}};
S.rod=[.27,.70,-.22,-.78,.06,[.36,.10,.08]];
/* 1953: a farm pickup with round fenders */
K.pick={title:'Пикап 1953',axles:[1.48,-1.42],r:.39,arch:.47,half:2.42,year:1953,wheels:'van',
 hull:[[-2.42,.84,.48,.96,0],[-2.34,.90,.42,1.0,0],[-1.5,.93,.38,1.0,0],[-.9,.92,.37,1.02,0],[-.2,.93,.36,1.07,0],[.7,.93,.36,1.10,.03],[1.2,.93,.37,1.10,.08],[1.8,.90,.39,1.05,.12],[2.2,.82,.42,.98,.10],[2.42,.68,.48,.90,.05]],
 cab:[[-.80,1.10,.76],[-.72,1.44,.71],[-.58,1.68,.66],[-.25,1.75,.65],[.12,1.74,.65],[.36,1.62,.67],[.60,1.34,.72],[.80,1.12,.78]],
 win:[[[-.34,-.34],[.62,.28]]],shield:[1.2,1.62],back:[1.24,1.60],seams:[.66,-.42],face:'plain',tail:'plain',
 extra(A){A.bars(.52,.60,.62,.90,4,CH,3);A.eye(.70,.80,.105);bumper(A,2.50,.50,.86,.15);bumper(A,-2.50,.50,.86,.12);
  // the bed: dark wooden floor, sides and tailgate
  A.box(1.44,.03,1.42,[.20,.12,.07],0,0,1.035,-1.60);for(let i=-3;i<=3;i++)A.box(.02,.035,1.40,CH,3,i*.2,1.037,-1.60);A.both(s=>{A.box(.09,.30,1.56,[1,1,1],1,s*.80,1.15,-1.60);A.box(.13,.035,1.58,CH,3,s*.80,1.31,-1.60)});A.box(1.6,.30,.08,[1,1,1],1,0,1.15,-2.36);A.box(1.6,.30,.06,[1,1,1],1,0,1.15,-.86);
  tail(A,.76,.78,.07);side(A,-2.2,2.0,.62,.66,CH,3)}};
S.pick=[.36,.72,-.02,-1.62,.05,[.30,.18,.10]];
/* 1957: a long cruiser with fins and chrome */
K.fins={title:'Крейсер 1957',axles:[1.62,-1.52],r:.37,arch:.44,half:2.72,year:1957,wheels:'van',
 hull:[[-2.72,.84,.44,.84,0],[-2.62,.94,.36,.92,0],[-2.2,.975,.31,.955,0],[-1.5,.985,.28,.97,0],[0,.975,.27,.955,.02],[1,.975,.27,.95,.03],[1.7,.97,.28,.94,.05],[2.3,.945,.31,.905,.05],[2.6,.89,.35,.855,.035],[2.71,.80,.41,.77,.02]],
 cab:[[-1.80,.98,.78],[-1.58,1.18,.72],[-1.2,1.39,.66],[-.6,1.475,.65],[.1,1.48,.65],[.42,1.43,.66],[.74,1.22,.71],[1.02,.98,.79]],
 win:[[[-1.34,-1.10],[-.40,-.36]],[[-.34,-.36],[.86,.36]]],shield:[1.03,1.41],back:[1.05,1.35],seams:[.96,-.38,-1.18],face:'plain',tail:'plain',
 extra(A){A.bars(.62,.66,.56,.70,3,CH,3);A.eye(.80,.70,.085);A.eye(.62,.715,.07);bumper(A,2.78,.44,.92,.16,.14);bumper(A,-2.80,.46,.92,.15,.14);
  side(A,-2.45,2.35,.60,.625,CH,3);A.lay('side',[[-2.4,.52],[.2,.62]],[[-2.4,.80],[.2,.685]],WH,2,.009,14,2);side(A,-2.4,2.3,.12,.15,CH,3);
  A.lay('top',Array.from({length:7},(_,i)=>[A.mix(-1,1,i/6)*.58,-1.05]),Array.from({length:7},(_,i)=>[A.mix(-1,1,i/6)*.58,.30]),WH,2,.009,8,6,true);
  A.both(s=>{const g=new T.Shape([[-1.25,.90],[-2.1,.93],[-2.82,.90],[-2.92,1.13],[-2.80,1.145]].map(p=>new T.Vector2(...p))),e=new T.ExtrudeGeometry(g,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1});A.solid(e,[1,1,1],1,s*.84+.025,0,0,0,-Math.PI/2);for(const y of [.86,1.0])A.solid(new T.ConeGeometry(.05,.18,12),RD,4,s*.84,y,-2.95,-Math.PI/2);A.solid(new T.TorusGeometry(.055,.012,6,14),CH,3,s*.84,.86,-2.87);A.solid(new T.TorusGeometry(.055,.012,6,14),CH,3,s*.84,1.0,-2.88)});
  A.solid(new T.ConeGeometry(.03,.36,8),CH,3,0,1.0,2.2,Math.PI/2);A.both(s=>{for(const z of [1.62,-1.52])A.solid(new T.TorusGeometry(.30,.022,6,28),WH,2,s*(A.wx(z)+.115),.37,z,0,Math.PI/2)})}};
S.fins=[.38,.52,.0,-1.02,.12,[.42,.09,.08]];
/* 1963: a small round one */
K.bug={title:'Малютка 1963',axles:[1.18,-1.20],r:.33,arch:.40,half:2.0,year:1963,wheels:'van',
 hull:[[-2.0,.50,.44,.60,.02],[-1.88,.68,.37,.76,.05],[-1.55,.80,.31,.90,.05],[-1.15,.84,.28,.945,.03],[-.5,.80,.26,.94,.02],[.2,.79,.26,.92,.02],[.8,.80,.27,.90,.05],[1.2,.83,.28,.85,.10],[1.6,.77,.31,.74,.12],[1.88,.62,.36,.60,.08],[2.0,.48,.42,.52,.03]],
 cab:[[-1.72,.86,.60],[-1.35,1.13,.57],[-.9,1.36,.545],[-.3,1.485,.535],[.1,1.485,.54],[.36,1.41,.555],[.60,1.19,.60],[.80,.95,.66]],
 win:[[[-1.02,-.84],[-.40,-.37]],[[-.33,-.35],[.62,.32]]],shield:[1.0,1.39],back:[1.06,1.30],seams:[.72,-.36],face:'plain',tail:'plain',
 extra(A){A.eye(.60,.66,.10);A.both(s=>A.solid(new T.SphereGeometry(.05,10,8),AM,4,s*.62,.82,1.62));bumper(A,2.06,.42,.68,.09,.09);bumper(A,-2.06,.42,.68,.09,.09);side(A,-1.7,1.6,.60,.63,CH,3);tail(A,.56,.62,.065);for(let i=0;i<5;i++)A.lay('rear',[[-.26,.70+i*.035],[.26,.70+i*.035]],[[-.26,.714+i*.035],[.26,.714+i*.035]],DK,0,.014,6,1,true);A.mid('front',[.02,.02],.50,.92,CH,3,.016,2,8);pipes(A,.2,.30,.028)}};
S.bug=[.32,.50,-.14,-.90,.08,[.55,.50,.42]];
/* 1969: a fastback with stripes */
K.bison={title:'Бизон 1969',axles:[1.45,-1.36],r:.37,arch:.44,half:2.42,year:1969,wheels:'sedan',engine:'yellow',
 hull:[[-2.42,.82,.46,.84,0],[-2.32,.92,.38,.93,0],[-1.95,.965,.31,.965,.01],[-1.36,.995,.27,.965,.01],[-.5,.945,.25,.905,.02],[.5,.94,.25,.885,.03],[1.45,.965,.26,.875,.055],[2.0,.935,.29,.835,.05],[2.32,.87,.33,.775,.03],[2.42,.80,.38,.70,.015]],
 cab:[[-2.16,.95,.76],[-1.65,1.10,.68],[-1.05,1.265,.61],[-.45,1.35,.585],[-.02,1.35,.585],[.22,1.30,.595],[.50,1.11,.65],[.74,.905,.73]],
 win:[[[-1.02,-.84],[-.40,-.37]],[[-.34,-.37],[.58,.18]]],shield:[.965,1.29],back:[1.06,1.24],seams:[.62,-.42],face:'plain',tail:'plain',
 extra(A){A.mid('front',[.76,.76],.56,.74,DK,2,.012,12,3);A.eye(.68,.65,.075);A.eye(.50,.65,.062);A.mid('front',[.40,.40],.645,.655,CH,3,.022,6,1);A.box(1.55,.08,.09,CH,3,0,.46,2.44);A.both(s=>A.box(.26,.08,.09,CH,3,s*.85,.46,2.38,0,s*.6));
  stripe(A,.86,2.3,.06,.22);stripe(A,-.92,.16,.06,.22);stripe(A,-2.3,-2.08,.06,.22);A.box(.52,.10,.62,[1,1,1],1,0,.955,1.38,.05);A.box(.44,.06,.03,DK,0,0,.965,1.70);
  A.mid('rear',[.82,.82],.64,.82,DK,2,.012,12,3);A.both(s=>{for(let i=0;i<3;i++)A.lay('rear',[[s*(.44+i*.12),.655],[s*(.53+i*.12),.655]],[[s*(.44+i*.12),.805],[s*(.53+i*.12),.805]],RD,4,.022,2,2,true)});A.box(1.6,.08,.09,CH,3,0,.50,-2.45);A.box(1.5,.03,.24,[1,1,1],1,0,.98,-2.30,.28);arrow(A,.93,.25,-.75,.85);pipes(A,.55);side(A,-.95,-.75,.55,.80,DK,0,.012)}};
S.bison=[.37,.42,-.12,-.86,.22,[.09,.09,.10]];
/* 1971: the big one with a black bonnet and a wing */
K.bull={title:'Громила 1971',axles:[1.52,-1.44],r:.38,arch:.45,half:2.54,year:1971,wheels:'sedan',engine:'yellow',
 hull:[[-2.54,.84,.46,.86,0],[-2.44,.94,.37,.955,0],[-2.0,.99,.31,1.0,.0],[-1.44,1.02,.27,1.0,.0],[-.6,.965,.25,.925,.02],[.5,.955,.25,.895,.03],[1.5,.98,.26,.885,.05],[2.1,.95,.29,.85,.05],[2.44,.88,.33,.80,.03],[2.54,.82,.38,.72,.01]],
 cab:[[-1.70,1.01,.80],[-1.42,1.17,.71],[-1.02,1.315,.63],[-.5,1.365,.61],[-.02,1.365,.61],[.22,1.315,.62],[.50,1.12,.68],[.76,.915,.76]],
 win:[[[-1.12,-.92],[-.44,-.41]],[[-.38,-.41],[.58,.18]]],shield:[.975,1.31],back:[1.08,1.28],seams:[.64,-.46],face:'plain',tail:'plain',
 extra(A){A.mid('front',[.80,.80],.55,.76,DK,2,.012,12,3);A.eye(.70,.66,.08);A.eye(.51,.66,.08);for(let i=0;i<3;i++)A.mid('front',[.38,.38],.60+i*.05,.612+i*.05,CH,3,.02,6,1);A.box(1.66,.10,.08,[1,1,1],1,0,.45,2.55);
  A.lay('top',Array.from({length:5},(_,i)=>[A.mix(-1,1,i/4)*.56,.86]),Array.from({length:5},(_,i)=>[A.mix(-1,1,i/4)*.52,2.34]),DK,0,.010,8,8,true);A.both(s=>{A.box(.20,.07,.42,DK,0,s*.24,.955,1.48,.06);A.box(.17,.04,.02,CH,3,s*.24,.955,1.695)});
  side(A,-2.35,-.6,.60,.70,DK,0,.011,.66,.70);A.box(1.62,.035,.30,DK,2,0,1.20,-2.38,.10);A.both(s=>A.box(.05,.24,.20,DK,2,s*.62,1.09,-2.36));
  A.mid('rear',[.86,.86],.66,.83,DK,2,.012,12,3);A.both(s=>A.lay('rear',[[s*.36,.69],[s*.80,.69]],[[s*.36,.80],[s*.80,.80]],RD,4,.022,5,2,true));A.box(1.7,.09,.08,CH,3,0,.50,-2.57);pipes(A,.62,.25,.055);arrow(A,.95,.25,-.8,.9,.04)}};
S.bull=[.38,.44,-.12,-.90,.20,[.10,.10,.10]];
/* 1974: the family saloon of the yards */
K.lada={title:'Ласточка 1974',axles:[1.22,-1.20],r:.315,arch:.385,half:2.04,year:1974,wheels:'van',
 hull:[[-2.04,.74,.40,.86,0],[-1.98,.79,.33,.91,0],[-1.7,.805,.29,.925,.0],[-.6,.81,.27,.92,.01],[.6,.81,.27,.90,.02],[1.3,.805,.28,.885,.03],[1.8,.79,.31,.86,.03],[1.98,.77,.34,.84,.02],[2.04,.73,.39,.80,.01]],
 cab:[[-1.52,.945,.68],[-1.36,1.19,.63],[-1.12,1.385,.595],[-.6,1.44,.585],[.1,1.44,.585],[.34,1.40,.59],[.60,1.19,.62],[.86,.92,.68]],
 win:[[[-1.24,-1.08],[-.42,-.40]],[[-.36,-.40],[.72,.30]]],shield:[.98,1.36],back:[1.0,1.34],seams:[.80,-.39,-1.08],face:'plain',tail:'plain',
 extra(A){A.bars(.74,.74,.60,.76,5,CH,3);A.eye(.62,.68,.085);A.eye(.44,.68,.062);A.box(1.5,.075,.08,CH,3,0,.45,2.08);A.box(1.5,.075,.08,CH,3,0,.46,-2.08);A.both(s=>{for(const z of [2.12,-2.12])A.box(.05,.17,.05,DK,0,s*.42,.45,z);A.box(.12,.075,.2,CH,3,s*.76,.45,2.02,0,s*.5);A.box(.12,.075,.2,CH,3,s*.76,.46,-2.02,0,-s*.5);
   A.lay('rear',[[s*.56,.60],[s*.74,.60]],[[s*.56,.79],[s*.74,.79]],RD,4,.014,2,2,true);A.lay('rear',[[s*.56,.74],[s*.74,.74]],[[s*.56,.79],[s*.74,.79]],AM,4,.022,2,1,true)});side(A,-1.9,1.9,.50,.53,CH,3);pipes(A,.45,.25,.022)}};
S.lada=[.34,.52,-.10,-.94,.08,[.32,.22,.14]];
/* 1984: a wedge */
K.wedge={title:'Клин 1984',axles:[1.30,-1.28],r:.35,arch:.42,half:2.16,year:1984,wheels:'yellow',engine:'jeep',
 hull:[[-2.16,.86,.42,.86,0],[-2.08,.95,.34,.925,0],[-1.6,1.0,.27,.935,0],[-1.28,1.01,.25,.92,0],[-.4,.94,.22,.84,.01],[.4,.93,.22,.80,.02],[1.3,.945,.22,.80,.02],[1.8,.89,.24,.655,.03],[2.08,.80,.28,.50,.02],[2.16,.70,.32,.45,.01]],
 cab:[[-1.75,.955,.70],[-1.2,1.03,.62],[-.7,1.115,.565],[-.25,1.15,.555],[.0,1.135,.56],[.3,1.02,.61],[.62,.87,.68],[.92,.74,.76]],
 win:[[[-.72,-.56],[-.28,-.24]],[[-.22,-.24],[.66,.10]]],shield:[.87,1.10],back:[1.0,1.10],seams:[.66,-.34],face:'plain',tail:'plain',
 extra(A){A.mid('front',[.74,.70],.35,.42,DK,2,.012,10,1);A.both(s=>{A.lay('front',[[s*.56,.375],[s*.74,.375]],[[s*.56,.405],[s*.74,.405]],AM,4,.022,3,1,true);A.lay('top',[[s*.46,1.52],[s*.74,1.50]],[[s*.46,1.80],[s*.70,1.76]],[.55,.55,.55],1,.012,3,3,true);
   for(let i=0;i<5;i++)A.lay('side',[[-1.12+i*.01,.42+i*.062],[.30,.42+i*.05]],[[-1.12+i*.01,.448+i*.062],[.30,.434+i*.05]],DK,0,.013,8,1)});
  for(let i=0;i<6;i++)A.box(1.1,.02,.13,DK,0,0,1.10-i*.028,-.90-i*.15,-.22);A.mid('rear',[.90,.90],.60,.80,DK,2,.012,12,3);A.both(s=>{for(let i=0;i<4;i++)A.lay('rear',[[s*.34,.625+i*.042],[s*.84,.625+i*.042]],[[s*.34,.65+i*.042],[s*.84,.65+i*.042]],RD,4,.022,4,1,true)});A.box(1.76,.035,.34,DK,2,0,1.14,-2.02,.06);A.both(s=>A.box(.04,.22,.26,DK,2,s*.78,1.03,-2.0));pipes(A,.3,.28,.05);side(A,-2.0,1.9,.10,.17,DK,0)}};
S.wedge=[.37,.30,-.16,-.66,.34,[.38,.24,.13]];
/* 1995: a coupe for sliding */
K.slide={title:'Самурай 1995',axles:[1.34,-1.30],r:.335,arch:.405,half:2.24,year:1995,wheels:'yellow',engine:'jeep',
 hull:[[-2.24,.78,.42,.86,0],[-2.16,.88,.33,.93,.01],[-1.8,.92,.27,.955,.01],[-1.3,.945,.23,.945,.01],[-.4,.89,.21,.885,.02],[.5,.885,.21,.85,.03],[1.34,.925,.21,.82,.05],[1.8,.88,.22,.735,.05],[2.12,.79,.25,.635,.03],[2.24,.66,.30,.55,.02]],
 cab:[[-1.68,.965,.74],[-1.30,1.10,.65],[-.90,1.235,.58],[-.4,1.295,.565],[0,1.29,.57],[.26,1.235,.58],[.62,1.05,.64],[.94,.85,.72]],
 win:[[[-1.02,-.82],[-.36,-.32]],[[-.29,-.32],[.76,.20]]],shield:[.93,1.23],back:[1.03,1.22],seams:[.72,-.42],face:'wide',tail:'plain',
 extra(A){tail(A,.72,.78,.075);tail(A,.53,.78,.075);A.mid('rear',[.42,.42],.72,.84,DK,2,.012,6,2);A.box(1.60,.028,.32,DK,2,0,1.24,-2.06,.12);A.both(s=>{A.box(.035,.16,.34,DK,2,s*.80,1.22,-2.06);A.box(.03,.30,.12,CH,3,s*.46,1.08,-2.02,.15)});A.box(1.66,.035,.16,DK,0,0,.24,2.16);side(A,-1.9,1.8,.04,.12,DK,0);A.box(.36,.035,.34,DK,0,0,.875,1.30,.1);A.solid(new T.CylinderGeometry(.075,.075,.22,14),CH,3,.5,.30,-2.26,Math.PI/2)}};
S.slide=[.36,.37,-.12,-.82,.26,[.35,.04,.04]];
/* 2001: a rally hatchback */
K.rally={title:'Ралли 2001',axles:[1.26,-1.26],r:.34,arch:.41,half:2.04,year:2001,wheels:'yellow',engine:'sedan',
 hull:[[-2.04,.78,.44,.96,0],[-1.97,.88,.35,1.0,0],[-1.7,.92,.29,1.01,.0],[-1.26,.945,.25,1.0,.01],[-.3,.88,.24,.95,.02],[.6,.88,.24,.925,.03],[1.26,.935,.24,.89,.05],[1.7,.87,.25,.80,.05],[1.96,.76,.28,.69,.03],[2.04,.62,.33,.61,.02]],
 cab:[[-1.92,1.03,.78],[-1.80,1.24,.72],[-1.55,1.41,.66],[-1.0,1.485,.63],[-.1,1.48,.63],[.24,1.42,.635],[.58,1.22,.67],[.92,.95,.75]],
 win:[[[-1.62,-1.46],[-.98,-.96]],[[-.92,-.92],[-.24,-.22]],[[-.18,-.22],[.80,.26]]],shield:[1.0,1.38],back:[1.10,1.38],seams:[.80,-.20,-1.0],face:'twin',tail:'tall',
 extra(A){A.box(1.30,.035,.36,[1,1,1],1,0,1.58,-1.78,.05);A.both(s=>{A.box(.035,.17,.26,[1,1,1],1,s*.60,1.50,-1.72);for(const z of [1.26,-1.26])A.box(.20,.26,.02,RD,0,s*.78,.24,z-.44,.12)});A.box(.44,.10,.40,[1,1,1],1,0,.965,1.12,.05);A.box(.36,.06,.02,DK,0,0,.975,1.325);A.box(.18,.10,.26,[1,1,1],1,.0,1.535,-.28);A.box(.14,.06,.02,DK,0,0,1.54,-.145);
  for(const x of [-.42,-.15,.15,.42]){A.solid(new T.CylinderGeometry(.09,.075,.09,16),DK,0,x,.70,2.10,Math.PI/2);A.solid(new T.CircleGeometry(.08,16),LT,4,x,.70,2.148)}A.box(1.1,.03,.03,DK,0,0,.61,2.06);stripe(A,-1.0,1.6,-.62,-.44);A.solid(new T.CylinderGeometry(.055,.055,.2,14),CH,3,.55,.28,-2.06,Math.PI/2)}};
S.rally=[.36,.52,-.06,-1.02,.12,[.05,.12,.40]];
/* 2024: a hypercar */
K.comet={title:'Комета 2024',axles:[1.42,-1.34],r:.37,arch:.445,half:2.34,year:2024,wheels:'cross',engine:'yellow',dark:1,
 hull:[[-2.34,.80,.46,.82,0],[-2.24,.94,.36,.90,.01],[-1.8,1.0,.27,.935,.0],[-1.34,1.02,.22,.925,.0],[-.4,.93,.19,.80,.01],[.4,.925,.19,.755,.02],[1.42,1.0,.19,.845,.01],[1.85,.96,.20,.70,.03],[2.2,.84,.23,.52,.03],[2.34,.68,.27,.44,.01]],
 cab:[[-1.95,.95,.52],[-1.4,1.02,.50],[-.8,1.115,.50],[-.2,1.165,.51],[.15,1.14,.52],[.5,1.02,.57],[.85,.865,.65],[1.1,.77,.72]],
 win:[[[-.74,-.56],[-.24,-.20]],[[-.18,-.20],[.78,.26]]],shield:[.85,1.12],back:[1.0,1.10],seams:[.78,-.32],face:'plain',tail:'plain',
 extra(A){A.both(s=>{A.lay('front',[[s*.52,.50],[s*.86,.60]],[[s*.50,.535],[s*.90,.655]],DK,2,.012,5,2,true);A.lay('front',[[s*.54,.515],[s*.88,.625]],[[s*.54,.528],[s*.88,.64]],LT,4,.024,5,1,true);A.lay('front',[[s*.28,.285],[s*.76,.30]],[[s*.34,.40],[s*.74,.44]],DK,0,.012,4,2,true);
   A.lay('side',[[-1.0,.42],[-.35,.34]],[[-.98,.80],[-.30,.52]],DK,0,.012,6,3);A.box(.03,.20,.30,DK,2,s*.62,1.02,-2.12)});
  A.box(1.78,.03,.32,DK,2,0,1.13,-2.18,.12);A.box(1.7,.03,.20,DK,0,0,.225,2.28);A.mid('rear',[.94,.94],.70,.80,DK,2,.012,12,2);A.mid('rear',[.92,.92],.745,.765,RD,4,.022,12,1);A.mid('rear',[.72,.80],.34,.56,DK,0,.014,10,2);for(let i=-3;i<=3;i++)A.box(.02,.17,.16,DK,2,i*.18,.34,-2.36);A.both(s=>A.solid(new T.CylinderGeometry(.06,.06,.1,16),CH,3,s*.16,.62,-2.36,Math.PI/2));stripe(A,-1.9,-1.0,-.02,.02,DK)}};
S.comet=[.36,.31,.0,-.60,.36,[.08,.08,.09]];
for(const k of ['bison','bull','comet','wedge','slide','rally','rod'])K[k].fast=1;
/* 1995: the first saloon drawn for Kolya, worn and bumped; own drawing, no badge. The words are on its doors and bonnet */
{const CH=[.62,.64,.66],GR=[.045,.048,.052],RD=[.55,.02,.02],LT=[.40,.38,.28],SM=[.24,.19,.15];
K.klaus={title:'Тачка, которую разбил Клаус',axles:[1.41,-1.38],r:.335,arch:.40,half:2.36,year:1995,wheels:'jeep',
 hull:[[-2.36,.70,.44,.86,.01],[-2.28,.82,.35,.945,.02],[-2.0,.885,.29,.985,.025],[-1.38,.91,.25,.975,.025],[-.4,.905,.235,.93,.02],[.6,.905,.235,.90,.03],[1.41,.90,.24,.845,.055],[1.85,.855,.255,.765,.06],[2.16,.765,.28,.675,.045],[2.36,.60,.34,.575,.02]],
 cab:[[-1.90,1.00,.73],[-1.55,1.155,.665],[-1.10,1.345,.61],[-.6,1.415,.60],[0,1.43,.605],[.30,1.395,.61],[.66,1.23,.645],[1.0,1.03,.70],[1.24,.885,.76]],
 win:[[[-1.42,-1.16],[-1.10,-.98]],[[-1.05,-.94],[-.32,-.28]],[[-.25,-.28],[1.0,.33]]],shield:[.975,1.355],back:[1.06,1.33],seams:[.96,-.29,-1.08],face:'plain',tail:'plain',
 extra(A){
  A.both(s=>{A.lay('front',[[s*.44,.545],[s*.80,.565]],[[s*.42,.655],[s*.82,.69]],LT,4,.012,6,3,true);A.lay('front',[[s*.47,.565],[s*.62,.572]],[[s*.47,.635],[s*.62,.648]],[.62,.60,.52],4,.022,3,2,true);A.lay('side',[[1.98,.60],[2.16,.575]],[[1.98,.675],[2.16,.655]],LT,4,.012,3,2);
   A.lay('front',[[s*.40,.35],[s*.72,.36]],[[s*.40,.42],[s*.72,.43]],DK,0,.012,4,2,true);A.lay('front',[[s*.40,.36],[s*.50,.36]],[[s*.40,.41],[s*.50,.41]],[.9,.88,.8],4,.022,2,1,true)});
  A.bars(.37,.36,.55,.645,4,GR,0);A.mid('front',[.36,.36],.588,.606,CH,3,.026,6,1);
  // grey bumpers and mouldings with a bright line
  const band=(v,x0,x1)=>{A.lay(v,[[-x0,.455],[x0,.455]],[[-x1,.52],[x1,.52]],GR,0,.022,12,2,true);A.lay(v,[[-x0,.448],[x0,.448]],[[-x0,.458],[x0,.458]],CH,3,.03,12,1,true)};band('front',.80,.80);band('rear',.80,.80);
  for(const [a,b,y0,y1] of [[-.94,.94,.43,.50],[1.86,2.12,.45,.52],[-2.24,-1.84,.45,.53]]){A.lay('side',[[a,y0],[b,y0]],[[a,y1],[b,y1]],GR,0,.018,8,2);A.lay('side',[[a,y0-.004],[b,y0-.004]],[[a,y0+.01],[b,y0+.01]],CH,3,.026,8,1)}
  A.lay('side',[[.98,.455],[1.0,.455]],[[.98,.485],[1.0,.485]],[.95,.42,.04],4,.02,1,1);
  A.both(s=>{A.lay('rear',[[s*.40,.62],[s*.80,.62]],[[s*.42,.74],[s*.80,.74]],RD,4,.012,5,2,true);A.lay('rear',[[s*.42,.74],[s*.80,.74]],[[s*.46,.815],[s*.79,.83]],SM,4,.012,5,2,true);A.lay('side',[[-2.24,.62],[-1.98,.64]],[[-2.24,.72],[-2.0,.71]],RD,4,.012,3,2);A.lay('side',[[-2.24,.725],[-2.02,.715]],[[-2.24,.80],[-2.06,.775]],SM,4,.012,3,2)});
  const h=A.cast('side',-1.76,.72);if(h)A.solid(new T.TorusGeometry(.085,.004,5,28),DK,0,-(h[0][0]+.002),.72,-1.76,0,Math.PI/2);A.solid(new T.CylinderGeometry(.025,.025,.16,10),CH,3,.45,.33,-2.20,Math.PI/2);
  for(const x of [-.55,.02])A.box(.52,.012,.02,DK,0,x+.24,A.waist(1.16)+.075,1.13,.4,.1)}};}
S.klaus=[.37,0.430,-.04,-1.0,.13,[.42,.39,.33]];
// its paint is a drawn picture: faded lacquer, rust, scratches and the inscription. Four rows: left flank, right flank, from above, rear and front
const CW=1440,R=400,CHH=R*4,rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
function klausPaint(hex){const c=document.createElement('canvas');c.width=CW;c.height=CHH;const x=c.getContext('2d'),X=[z=>(2.4-z)*300,z=>(z+2.4)*300,z=>(2.4-z)*300],Y=[y=>(1.5-y)/1.5*R,y=>R+(1.5-y)/1.5*R];x.fillStyle=hex;x.fillRect(0,0,CW,CHH);const q=rnd(77);
 const spot=(cx,cy,r,col,a,sq=1)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col+a+')');g.addColorStop(.55,col+a*.6+')');g.addColorStop(1,col+'0)');x.save();x.translate(cx,cy);x.scale(1,sq);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore()};
 // bare primer where the sheet was folded: a torn edge, a thin dark line under it
 const torn=(cx,cy,w,h,rot=0)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.beginPath();const n=16;for(let i=0;i<n;i++){const a=i/n*6.283,k=.55+q()*.6;x[i?'lineTo':'moveTo'](Math.cos(a)*w*k,Math.sin(a)*h*k)}x.closePath();x.fillStyle='#c3c6c6';x.fill();x.strokeStyle='rgba(16,30,36,.65)';x.lineWidth=1.6;x.stroke();x.restore()};
 const scrape=(x0,y0,x1,y1,n,sp)=>{for(let i=0;i<n;i++){const a=(q()-.5)*sp,b=(q()-.5)*sp,k=q()*.5;x.strokeStyle=q()<.6?'rgba(200,214,218,'+(.35+q()*.5)+')':'rgba(12,18,22,.5)';x.lineWidth=.6+q()*2.2;x.beginPath();x.moveTo(mixN(x0,x1,k)+a*.3,mixN(y0,y1,k)+a);x.lineTo(mixN(x0,x1,k+.2+q()*.4)+b*.3,mixN(y0,y1,k+.3)+b);x.stroke()}},mixN=(a,b,k)=>a+(b-a)*k;
 for(let i=0;i<190;i++)spot(q()*CW,q()*CHH,30+q()*110,q()<.5?'rgba(0,0,0,':'rgba(255,255,255,',.05);
 // lacquer gone on the bonnet and the roof
 for(const [z,w,n] of [[1.55,.42,40],[.0,.6,26]])for(let i=0;i<n;i++){const u=(q()+q()+q()-1.5)*1.3;spot(X[2](z+u*w),R*2+R*(.12+.76*q()),10+q()*34,'rgba(150,176,186,',.26,.7)}
 for(let s=0;s<2;s++){for(let i=0;i<16;i++)spot(X[s](-1.2+3.4*q()),Y[s](.86+.08*q()),8+q()*22,'rgba(150,176,186,',.18,.6);
  for(let i=0;i<110;i++){const a=.1+q()*2.95,r=.42+q()*q()*.12;spot(X[s](-1.38+Math.cos(a)*r),Y[s](.335+Math.sin(a)*r),4+q()*11,q()<.6?'rgba(104,52,22,':'rgba(66,34,18,',.62)}
  for(let i=0;i<60;i++)spot(X[s](-1.0+q()*1.8),Y[s](.27+q()*q()*.10),4+q()*10,'rgba(98,50,22,',.5);
  for(let i=0;i<34;i++)spot(X[s](1.38+Math.cos(.3+q()*2.4)*.44),Y[s](.335+Math.sin(.3+q()*2.4)*.45),3+q()*8,'rgba(98,50,22,',.45);
  const g=x.createLinearGradient(0,Y[s](.5),0,Y[s](.2));g.addColorStop(0,'rgba(30,24,18,0)');g.addColorStop(1,'rgba(30,24,18,.5)');x.fillStyle=g;x.fillRect(0,Y[s](.5),CW,Y[s](.2)-Y[s](.5))}
 // the crushed left corner: scraped to the metal
 scrape(X[0](-1.5),Y[0](.78),X[0](-2.4),Y[0](.62),70,90);for(const [z,y,w,h] of [[-1.72,.86,26,9],[-1.95,.80,34,12],[-2.15,.66,30,16],[-2.28,.84,24,14],[-1.62,.68,16,7]])torn(X[0](z),Y[0](y),w,h,q()-.5);
 // the folded lid: primer along the ridge and at the edge by the window
 for(const [z,u,w,h,a] of [[-1.72,.02,20,34,.2],[-1.86,-.06,26,22,-.3],[-2.02,.05,30,16,.1],[-1.60,.42,16,30,.3],[-1.70,.62,18,22,0],[-2.16,.30,20,14,.5],[-2.24,-.02,22,18,0]])torn(X[2](z),R*2+(u+1)/2*R,w,h,a);scrape(X[2](-1.6),R*2.8,X[2](-2.3),R*2.6,34,60);
 // the rear seen from behind: u=(1-x)/2 over the left half of the row
 {const U=v=>(1-v)/2*CW/2,W=y=>R*3+(1.5-y)/1.5*R;scrape(U(.85),W(.86),U(.15),W(.60),60,70);torn(U(.05),W(.86),44,13,.1);torn(U(.30),W(.80),30,9,-.3);torn(U(.62),W(.88),26,9,.2);torn(U(-.12),W(.70),18,12,.4);scrape(U(-.05),W(.78),U(-.3),W(.66),16,46);x.strokeStyle='rgba(6,14,18,.7)';x.lineWidth=3;x.beginPath();x.moveTo(U(.06),W(.92));x.lineTo(U(.0),W(.78));x.lineTo(U(-.08),W(.62));x.stroke()}
 // the words, by hand with a white spray can
 const spray=(t,px,w)=>{x.font='800 '+px+'px Unbounded,Rubik,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';const k=Math.min(1,w/x.measureText(t).width);x.save();x.scale(k,1);x.shadowColor='rgba(255,255,255,.55)';x.shadowBlur=6;x.fillStyle='rgba(246,247,244,.97)';x.fillText(t,0,0);x.restore();
  const L=Math.min(w,x.measureText(t).width);x.fillStyle='rgba(246,247,244,.8)';for(let i=0;i<4;i++){const u=(q()-.5)*L*.9,h=px*(.4+q()*.4);x.fillRect(u,px*.28,2,h*.5);x.beginPath();x.arc(u+1,px*.28+h*.5,2,0,7);x.fill()}};
 for(let s=0;s<2;s++){x.save();x.translate(X[s](-.06),Y[s](.765));x.rotate(-.010);spray('ТАЧКА, КОТОРУЮ',38,560);x.restore();x.save();x.translate(X[s](-.06),Y[s](.605));x.rotate(.008);spray('РАЗБИЛ КЛАУС',42,560);x.restore()}
 for(const [t,z,px] of [['ТАЧКА, КОТОРУЮ',1.60,50],['РАЗБИЛ КЛАУС',1.88,56]]){x.save();x.translate(X[2](z),R*2.5);x.transform(0,200/300,-1,0,0,0);spray(t,px,330);x.restore()}
 return c}
/* the blow came from behind into the left corner: the wing is pushed in, the lid is folded and torn off its lock, the bumper is torn off */
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=v=>{v=cl(v);return v*v*(3-2*v)},wr=(x,y,z)=>Math.sin(z*23+x*11+y*5)*.5+Math.sin(x*29-y*17+z*7)*.3+Math.sin(y*37+z*19)*.2;
const lidOf=(x,y,z)=>z<-1.5&&Math.abs(x)<.80&&(y>.60);
function smash(x,y,z,lid){const back=sm((-z-1.42)/.85),left=sm((x+.10)/.85),k=back*left,n=wr(x,y,z);
 if(lid){const h=sm((-z-1.52)/.8),ridge=Math.exp(-((x-.02-.10*(z+2))**2)/.012)*h;return[x+(x>.1?-.05*k:0)+n*.018*h,y+h*(.10+.10*sm((.2-x)/.9))+ridge*.11-k*.12*sm((x-.25)/.5)+n*.030*h*(x>-.35?1:.25),z+k*.42+ridge*.05+n*.022*h*(x>-.35?1:.2)]}
 return[x-k*(.17+.09*n)*sm(x/.4),y-k*.05*(y>.5?1:0)+n*.05*k,z+k*(.56+.08*n)]}
const klausGeo=new Map(),klausMat=new Map();
CARS.klaus=(low,hex)=>{let g=klausGeo.get(!!low);if(!g){const src=CARS.full('klaus',low),p=src.attributes.position,n=src.attributes.normal,f=src.attributes.fin,c=src.attributes.color,ix=src.index.array,rP=[],rN=[],rC=[],rF=[],P=[],N=[],U=[],V=[new T.Vector3(),new T.Vector3(),new T.Vector3()],O=[0,1,2].map(()=>new T.Vector3()),e=new T.Vector3(),h=new T.Vector3(),q=rnd(5);
  const put=(a,b,c3,col,fin,two)=>{e.subVectors(b,a);h.subVectors(c3,a);e.cross(h).normalize();for(const v of [a,b,c3]){rP.push(v.x,v.y,v.z);rN.push(e.x,e.y,e.z);rC.push(...col);rF.push(fin)}if(two)put(a,c3,b,col,fin)};
  for(let i=0;i<ix.length;i+=3){for(let j=0;j<3;j++)V[j].fromBufferAttribute(p,ix[i+j]);let fin=Math.round(f.getX(ix[i]));const mx=(V[0].x+V[1].x+V[2].x)/3,my=(V[0].y+V[1].y+V[2].y)/3,mz=(V[0].z+V[1].z+V[2].z)/3,mirror=fin===1&&V.every(v=>Math.abs(v.x)>.93&&v.y>.84);
   e.subVectors(V[1],V[0]);h.subVectors(V[2],V[0]);e.cross(h).normalize();
   if(mz<-2.0&&my<.60&&e.z<-.35&&Math.abs(mx)<.86)continue;           // the bumper and the panel behind it are gone: one looks into the boot
   if(mz<-2.12&&my<.535&&fin!==1)continue;if(mz<-1.98&&my<.34)continue;
   const lid=lidOf(mx,my,mz),hurt=mz<-1.44;if(hurt)for(let j=0;j<3;j++)O[j].set(...smash(V[j].x,V[j].y,V[j].z,lid));else for(let j=0;j<3;j++)O[j].copy(V[j]);
   if(fin===1&&!mirror){const row=Math.abs(e.y)>.62?2:Math.abs(e.z)>.72?3:mx>0?0:1,z0=e.z;if(hurt){e.subVectors(O[1],O[0]);h.subVectors(O[2],O[0]);e.cross(h).normalize()}
    for(let j=0;j<3;j++){const v=ix[i+j],{x:X,y:Y,z:Z}=V[j],k=hurt?sm((-Z-1.44)/.4)*(mx>-.35||lid?.8:.25):0;P.push(O[j].x,O[j].y,O[j].z);h.set(n.getX(v),n.getY(v),n.getZ(v)).lerp(e,k).normalize();N.push(h.x,h.y,h.z);const u=row===1?(Z+2.4)/4.8:row===3?(z0<0?(1-X)/4:.5+(X+1)/4):(2.4-Z)/4.8,w=row===2?(X+1)/2:(1.5-Y)/1.5;U.push(cl(u,.002,.998),1-(row+cl(w,.006,.994))/4)}continue}
   // what is not paint: lamps, strips, cabin. The left lamp is in pieces
   const lamp=mz<-1.9&&my>.6&&mx>.3&&(fin===4||fin===0);let col=null;if(lamp){if(q()<.30)continue;const w=.35+q()*.6;col=q()<.12?[.9,.75,.05]:[w,w*1.01,w*1.02];fin=3;for(const v of O){v.x+=(q()-.5)*.03;v.z+=(q()-.3)*.05}}
   for(let j=0;j<3;j++){const v=ix[i+j];rP.push(O[j].x,O[j].y,O[j].z);rN.push(n.getX(v),n.getY(v),n.getZ(v));rC.push(...(mirror?[.05,.052,.056]:col||[c.getX(v),c.getY(v),c.getZ(v)]));rF.push(mirror?0:fin)}}
  const a=(x,y,z)=>new T.Vector3(x,y,z),quad=(A,B,C,D,col,fin,two=true)=>{put(A,B,C,col,fin,two);put(A,C,D,col,fin,two)};
  // the boot: felt walls, a floor, things that were left in it
  {const F=[.10,.10,.095],G=[.16,.155,.145],x0=-.74,x1=.52,y0=.36,y1=.80,z0=-1.55,z1=-2.22,bend=x=>smash(x,.55,z1,false);quad(a(x0,y0,z0),a(x1,y0,z0),a(x1,y0,z1+.42),a(x0,y0,z1),G,0);quad(a(x0,y0,z0),a(x1,y0,z0),a(x1,y1,z0),a(x0,y1,z0),F,0);quad(a(x0,y0,z0),a(x0,y0,z1),a(x0,y1,z1),a(x0,y1,z0),F,0);quad(a(x1,y0,z0),a(x1,y0,z1+.42),a(x1,y1,z1+.42),a(x1,y1,z0),F,0);
   // the sill of the boot, bent in on the left, paint and dirty metal
   for(let i=0;i<14;i++){const X=i=>-.84+i*.115,Q=(i,y,d)=>{const x=X(i),v=bend(x);return a(v[0],y+wr(x,y,1)*.02,v[2]+d)};quad(Q(i,.33,.0),Q(i+1,.33,.0),Q(i+1,.47,.01),Q(i,.47,.01),i%5===3?[.32,.29,.24]:[.03,.10,.13],0);quad(Q(i,.47,.01),Q(i+1,.47,.01),Q(i+1,.485,.10),Q(i,.485,.10),[.34,.31,.26],0)}
   const box=(x,y,z,w,hh,d,r,col)=>{const c1=Math.cos(r),s1=Math.sin(r),v=(i,j,k)=>a(x+i*w*c1+k*d*s1,y+j*hh,z-i*w*s1+k*d*c1),q8=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(t=>v(...t));for(const [i,j,k,l] of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])quad(q8[i],q8[j],q8[k],q8[l],col,0,false)};box(-.42,.42,-1.86,.17,.06,.11,.3,[.42,.07,.05]);box(-.40,.50,-1.88,.13,.012,.09,.5,[.86,.85,.80]);box(-.14,.41,-1.80,.09,.05,.08,-.3,[.78,.66,.08]);box(.12,.43,-1.78,.10,.07,.08,.1,[.12,.30,.62])}
  // the window behind is out: a rim of crumbs
  for(let i=0;i<46;i++){const t=q(),s=q()<.5?-1:1,top=q()<.5,x=top?(t-.5)*1.0:s*(.50+.10*t),k=top?1:1-t,y=.97+k*.34,z=-1.72+k*.56+.02,r=.008+q()*.016;put(a(x,y,z),a(x+r,y+r*.4,z-.01),a(x+r*.2,y-r,z-.012),[.62,.80,.74],3,true)}
  // the bumper is gone; what it was bolted to is a bent beam, pressed into the body on the left
  {const pr=[[.17,.10],[.19,.0],[.25,-.025],[.31,-.01],[.335,.05]],nx=22,at=(i,j)=>{const x=-.80+i/nx*1.60,[y,d]=pr[j],v=smash(x,.5,-2.20,false),f=Math.exp(-((x-.16)**2)/.016)*.07;return a(v[0]*.98,y+wr(x*1.3,y*2,.4)*.03*(x>-.2?1:.3)+f*.4,v[2]+d+f+.03)};
   for(let i=0;i<nx;i++)for(let j=0;j<pr.length-1;j++){const t=q();quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),t<.16?[.34,.33,.30]:t<.30?[.20,.10,.05]:[.045,.05,.055],0)}}
  const mk=(P,N)=>{const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(P,3));s.setAttribute('normal',new T.Float32BufferAttribute(N,3));s.setIndex([...Array(P.length/3).keys()]);return s},rest=mk(rP,rN),skin=mk(P,N);rest.setAttribute('color',new T.Float32BufferAttribute(rC,3));rest.setAttribute('fin',new T.Float32BufferAttribute(rF,1));skin.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  // the panes without the one behind
  const w=CARS.glass('klaus',low),wp=w.attributes.position,wi=[];for(let i=0;i<w.index.count;i+=3){const t=[0,1,2].map(j=>w.index.getX(i+j)),z=t.reduce((s,v)=>s+wp.getZ(v),0)/3,X=t.reduce((s,v)=>s+Math.abs(wp.getX(v)),0)/3,ux=Math.max(...t.map(v=>wp.getX(v)))-Math.min(...t.map(v=>wp.getX(v)));if(z<-1.02&&(X<.55||ux>.1))continue;wi.push(...t)}const pane=w.clone();pane.setIndex(wi);
  g={rest,skin,pane};klausGeo.set(!!low,g)}
 let m=klausMat.get(hex);if(!m){const t=new T.CanvasTexture(klausPaint(hex));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m=new T.MeshStandardMaterial({map:t,metalness:.32,roughness:.38,envMap:CARS.material().envMap,envMapIntensity:.9});klausMat.set(hex,m);document.fonts?.load?.('800 40px Unbounded','ТАЧКА').then(()=>{t.image=klausPaint(hex);t.needsUpdate=true}).catch(()=>{})}
 return{...g,mat:m}};
CARS.NEW=['rod','pick','fins','bug','bison','bull','lada','wedge','slide','rally','comet','klaus'];
CARS.COLOR={rod:'#7a1712',pick:'#3f7a78',fins:'#7fb8c4',bug:'#d9c37a',bison:'#1c3f86',bull:'#5a2a86',lada:'#c9b48a',wedge:'#c11f1a',slide:'#e8eaec',rally:'#1f4fa8',comet:'#2b7d5e',klaus:'#16485c'};
})();
