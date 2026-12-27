/* ---------- how the houses of the settlement look: walls, roofs and floors after the street panoramas of August 2026 ----------
   Only what could be seen from the street is here; the other houses keep a likely look which does not change from build to build (OBLIK.seed).
   A row: east, north (as in TOWN.house), material of the walls (b brick, w boards, p plaster), colour, floors (1, 1.5 with rooms under the roof, 2),
   roof: g two slopes, m broken (mansard), h four slopes; s is a shed or a garage: a gate and no windows; then the colour of the gable if it is another. */
const OBLIK={rows:[
 [276.2,-147.6,'p','#b5a893',1.5,'m'],[267.5,-167.5,'w','#e6e3db',1,'g'],[188.5,-251.1,'w','#5b3f33',1,'g','#e9e7e0'],[178,-109.5,'p','#bfb7a4',1.5,'g'],[220.3,-268.4,'p','#8f8a80',1.5,'g'],
 [288.1,-129.4,'p','#a39f95',1,'g'],[111.4,-70,'b','#dcc79c',1,'g','#7d5a40'],[5.4,61.9,'w','#4a3b36',1.5,'g'],[207.7,-69.3,'w','#8494a1',1.5,'m'],[254.4,-198.7,'w','#ebe8e0',1,'g'],
 [95.4,68.8,'w','#9fc0cf',1,'g'],[80.1,69.9,'w','#efece0',1.5,'m'],[-39.5,-251.5,'w','#3f9c9c',1,'h'],[299,-110,'w','#6f96a9',1.5,'m'],[147.6,-280.8,'b','#a95a40',1.5,'g'],[197.1,-304.2,'b','#a4513a',1,'g','#8e3c32'],
 [-1111.1,444.7,'w','#eceeee',1,'k'],[113.2,78.5,'w','#e9e6da',1.5,'g'],[130.1,22.3,'w','#4b3a34',1,'s'],[201.1,-228,'b','#d9cfbf',1,'g'],[198,-238.3,'b','#a9a294',1,'s'],[238.9,-91.6,'p','#c6bda9',1.5,'g'],[-32.5,-208.1,'w','#2f6656',1,'s'],
 [211.3,-118.6,'p','#7d868d',2,'h'],[221.6,-98.7,'p','#c9c0ad',2,'g'],[190.3,-84.6,'b','#c3baa2',1.5,'g'],[132.5,-60.2,'w','#bd9450',1,'g'],[161.8,-106.2,'p','#bfb7a4',1.5,'g'],[104.4,-96.1,'p','#dddcd3',1.5,'m'],
 [131.7,-275.4,'w','#dbe3d2',1.5,'g'],[117.9,-280.6,'b','#a14a3c',1,'s'],[278.2,-137.8,'w','#8f3b36',1,'s'],[286.8,-41,'b','#b1573d',1.5,'g'],[310.4,-78.9,'b','#ac5239',1.5,'m'],[232.8,-247.6,'b','#ad5f45',1.5,'g'],[228.5,-184.4,'w','#6d2f2b',1,'g']],
 // reds of the photographs come out much too bright under the lamps of the game, so they are made quieter
 tone(c){const q=c.getHSL({});return q.h<.075||q.h>.93?c.setHSL(q.h,q.s*.52,Math.min(.9,q.l*1.22)):c},
 // the yard of the church which is being built: no trees inside
 yard:(e,n)=>e>-1339&&e<-1276&&n>183+(e+1321)*.5-3&&n<222+(e+1337)*.41+2&&n>221-(e+1337)*2.35-3,
 // west of the edge of the settlement one quarter is open too: the two churches and the houses of Pervomaysky lane; [west, south, north]
 P:[-1395,150,305],west:(e,n,rim,m=null)=>{const P=OBLIK.P;return(m===null?n>P[1]&&n<P[2]||e<rim&&n>P[1]-8&&n<P[2]+8:n>P[1]+(e<rim?m:0)&&n<P[2]-(e<rim?m:0))?P[0]:rim},
 seed(e,n){let s=(Math.round(e*10)*7919+Math.round(n*10)*104729)%2147483647;s=Math.abs(s)+1;for(let i=0;i<4;i++)s=s*16807%2147483647;return()=>(s=s*16807%2147483647)/2147483647},
 at(e,n){return OBLIK.rows.find(r=>Math.abs(r[0]-e)<.6&&Math.abs(r[1]-n)<.6)||null},
 // blocks along the streets by the number in TOWN.big: colour of the walls
 big:{0:'#7a3a31'},
 // buildings of another form: the numbers in TOWN.big which are not drawn as plain boxes, then the parts by corners; the front is on the right hand on the way from the first corner to the second
 skip:new Set([29,50,59,61,67,68,97]),
 halls:[
  // the house of culture: two wings with rooms, the hall between them and the high stage
  [[-1078,314],[-1124,289],[-1117.5,277.2],[-1071.7,302.2],'p','#e4e1d9',2,'#6b5148',{bands:1,doors:1,club:1}],[[-1101,247],[-1055,271],[-1062.5,285],[-1108.3,260.5],'p','#e4e1d9',2,'#6b5148',{bands:1,doors:2}],
  [[-1117.5,277.2],[-1108.3,260.5],[-1085.5,272.5],[-1094.7,289.2],'p','#e4e1d9',2,'#6b5148',{h:8.6,blank:1,bands:1}],[[-1117.9,276.4],[-1109.2,260.7],[-1097,267.4],[-1105.7,283.1],'p','#e4e1d9',2,'#6b5148',{h:13.6,blank:1,bands:1}],
  [[-909,135],[-892,113],[-883,120],[-900,142],'p','#6f9fb0',1,'#6d5a4e',{shop:1}],[[-891,115],[-876,93],[-865,100],[-880,122],'p','#8f5a57',1,'#6d5a4e',{shop:1}],[[-870,95],[-857,75],[-849,80],[-862,100],'p','#b3bd52',1,'#6d5a4e',{shop:1}],
  [[-347,-584],[-341,-544],[-354,-542],[-360,-582],'b','#d2bd96',2,'#6b5a50',{panel:'#a5523c'}],[[-354,-542],[-392,-537],[-393,-551],[-356,-556],'p','#e6e6e0',2,'#6b5a50',{}],
  [[-1099,408],[-1114,438],[-1131,430],[-1116,399],'b','#cfbf90',2,'',{band:1}],[[-1117,447],[-1129,471],[-1139,466],[-1127,442],'w','#5b4b40',1,'#8a8883',{ruin:1}],
  [[-1300,253.4],[-1313.8,284.5],[-1325.9,278.4],[-1312,250],'p','#dcb962',2,'#6a4038',{balcony:'#9a4a38'}],[[-1333,238.3],[-1347.4,269.3],[-1360.3,263.8],[-1345.9,231.4],'p','#5fa39c',2,'#93a4b0',{balcony:'#c9c3b4'}],[[-1365.3,223.6],[-1379.5,255],[-1390,249.5],[-1375,218.5],'p','#cfc6a8',2,'#93a4b0',{balcony:'#c9c3b4'}],
  [[-1358.5,197],[-1340,202],[-1342.5,210.5],[-1361,205.5],'p','#e8e8e4',1,'#3a56a8',{}]],
 // no common fences here: the front of the office, the shops, the yard of the two churches and the houses beside it
 open:(e,n)=>e<-1262&&n>165&&n<300||e>-400&&e<-315&&n>-590&&n<-505||e>-915&&e<-840&&n>70&&n<145};
/* a house by its row: f is its frame, A along the street, B deep; t: materials and helpers of north.js */
OBLIK.house=(row,f,g2,A,B,rc,t)=>{
 const {unit,prism,cone4,plain,glass,roofL,C,W,stone,windowAt,trim,own}=t,[,,k,colour,fl,roof,gab]=row,m=t.mat[k],col=OBLIK.tone(C(colour)),two=fl===2,h=roof==='s'||roof==='k'?2.6:two?5.7:3.1,along=A>=B,L=along?A:B,D=along?B:A,g=along?f:g2;
 f(unit,m,0,h/2,0,A,h,B,col);f(unit,plain,0,.24,0,A+.16,.48,B+.16,stone);const gc=gab?OBLIK.tone(C(gab)):col,gm=gab?t.mat.w:m;
 if(roof==='k'){f(unit,plain,0,h+.08,0,A+.5,.2,B+.5,C('#d8dadb'));f(unit,plain,-A*.2,1.1,B/2+.04,.9,2,.06,C('#8d9396'));windowAt(f,A*.22,1.6,B/2+.02,0,1.3,1);return}
 if(roof==='h'){const s=(A+B)/2+1,hi=two?2.8:1.9;f(cone4,roofL,0,h+hi/2,0,s*1.414,hi,s*1.414,rc,Math.PI/4);f(unit,roofL,0,h+.02,0,A+1,.12,B+1,rc)}
 else if(roof==='m'){const lo=Math.min(2.6,D*.2),up=1.3,q=D*.32,tl=Math.atan2(lo,D/2-q),ll=Math.hypot(lo,D/2-q)+.35,tu=Math.atan2(up,q),lu=Math.hypot(up,q)+.12;g(unit,gm,0,h+lo/2,0,L-.02,lo,q*2,gc);g(prism,gm,0,h+lo,0,L-.02,up,q*2,gc);
  // the slanting corners of the gable are closed by narrow steps under the lower slope
  for(const s of[-1,1]){for(let i=0;i<4;i++){const y=lo*(i+.5)/4,w=(D/2-q)*(1-(i+1)/4);if(w>.05)g(unit,gm,0,h+y,s*(q+w/2),L-.02,lo/4,w,gc)}g(unit,roofL,0,h+lo/2-.04,s*((D/2+q)/2+.1),L+.8,.12,ll,rc,0,s*tl);g(unit,roofL,0,h+lo+up/2+.03,s*q/2,L+.8,.12,lu,rc,0,s*tu)}
  for(const s of[-1,1])for(const u of[-q*.5,q*.5]){g(unit,plain,s*(L/2),h+1.25,u,.08,1.5,1.3,W);g(unit,glass,s*(L/2+.03),h+1.25,u,.08,1.3,1.1)}}
 else{const hi=roof==='s'?D*.36:D*(fl===1.5?.62:.36),tl=Math.atan2(hi,D/2),len=Math.hypot(hi,D/2)+.6;g(prism,gm,0,h,0,L,hi,D,gc);for(const s of[-1,1]){g(unit,roofL,0,h+hi/2-.12,s*(D/4+.13),L+.9,.12,len,rc,0,s*tl);if(roof!=='s'){const w=fl===1.5?[-.95,.95]:[0];for(const u of w){g(unit,plain,s*L/2,h+(fl===1.5?1.3:hi*.36),u,.08,fl===1.5?1.45:1,fl===1.5?1.3:.95,W);g(unit,glass,s*(L/2+.03),h+(fl===1.5?1.3:hi*.36),u,.08,fl===1.5?1.25:.8,fl===1.5?1.1:.75)}}}}
 if(roof==='s'){f(unit,plain,0,1.15,B/2+.04,2.6,2.2,.08,C('#6d3a34'));for(let i=0;i<4;i++)f(unit,plain,0,.35+i*.55,B/2+.09,2.5,.05,.04,C('#4e2b27'));return}
 for(let l=0;l<(two?2:1);l++){const y=1.7+l*2.7;for(const a of[0,1,2,3]){const len=a%2?B:A,n=Math.max(1,Math.floor(len/3.1));for(let i=0;i<n;i++){const u=(i-(n-1)/2)*len/n;if(!l&&!a&&(n%2?Math.abs(u)<.1:i===n>>1))continue;if(a===2&&t.FAST)continue;a%2?windowAt(f,(a===1?1:-1)*(A/2+.02),y,u,a):windowAt(f,u,y,(a?-1:1)*(B/2+.02),a)}}}
 const n=Math.max(1,Math.floor(A/3.1)),u=n%2?0:A/n/2;f(unit,plain,u,1.2,B/2+.05,1,2.05,.08,C('#5a3d28'));f(unit,plain,u,.16,B/2+.7,1.8,.32,1.3,stone);f(unit,roofL,u,2.6,B/2+.75,2.2,.08,1.6,rc,0,.16);for(const s of[-.9,.9])f(unit,plain,u+s,1.35,B/2+1.35,.1,2.4,.1,W);
 f(unit,t.mat.b,A*.2,h+(roof==='m'?3.4:two?2.6:2.2),-B*.1,.5,2,.5,C('#8a4a3a'))};
/* the green before the station: two lawns with firs behind a low fence, a paved place between them */
OBLIK.skver=e=>{const {T,put,solid,frame,plain,conv,flat,fir,C,gritty,geo,rand}=e,{unit,blob,cyl}=geo,lawn=gritty('#4a6b2c',5,['#36521f66','#6f8f4255','#2c451a55']),curb=C('#c9c6bd'),iron=C('#26292b');
 const P=[[[-1105,491],[-1084.3,502],[-1066.4,468.4],[-1086,457]],[[-1082.6,452.2],[-1032.6,463.3],[-1006.7,428.8],[-1063.6,412.2]]];
 for(const p of P){flat(p.map(q=>conv(...q)),lawn,.085);p.forEach((a,i)=>{const b=p[(i+1)%4],[x,z]=conv(...a),[u,v]=conv(...b),L=Math.hypot(u-x,v-z),ry=Math.atan2(z-v,u-x),f=frame((x+u)/2,(z+v)/2,ry);f(unit,plain,0,.08,0,L+.1,.16,.18,curb);
  // the fence of rings goes along the street
  if(i===3){const n=Math.round(L/2.2);for(let k=0;k<=n;k++)f(unit,plain,-L/2+k*L/n,.42,0,.07,.84,.07,iron);for(const y of[.2,.76])f(unit,plain,0,y,0,L,.04,.04,iron);for(let k=0;k<n;k++)for(let j=0;j<8;j++){const w=j*Math.PI/4;f(unit,plain,-L/2+(k+.5)*L/n+Math.cos(w)*.25,.48+Math.sin(w)*.25,0,.2,.035,.035,iron,0,0,w+Math.PI/2)}solid((x+u)/2,(z+v)/2,L,.16,ry,.9)}})}
 for(const [a,b,h] of[[-1089,497,9],[-1082,487,10],[-1074,473,9],[-1088,472,8],[-1096,486,7],[-1067,455,10],[-1072,443,9],[-1045,425,9],[-1036,428,11],[-1060,453,8],[-1038,450,10],[-1066,424,8],[-1053,436,9]]){const [x,z]=conv(a,b);fir(x,z,h)}
 // asphalt before the shops by the crossing and gravel before the office
 flat([[-912,133],[-893,109],[-870,93],[-856,73],[-866,70],[-893,96],[-914,124]].map(q=>conv(...q)),e.asphalt,.022);flat([[-338,-541],[-321,-539],[-319,-522],[-330,-520],[-337,-526]].map(q=>conv(...q)),e.gravel,.022);
 // the two old lindens at the corner of Polenova street, their trunks are whitewashed
 for(const [a,b] of[[-1008.6,270.5],[-1012,273]]){const [x,z]=conv(a,b);e.linden(x,z,13)}
 for(const [x,z] of OBLIK.club||[])e.thuja(x,z,3.6);
 for(const [a,b,r] of[[-1100,488.5,1.2],[-1078,465,1.4],[-1070,470,1.1],[-1077,449,1.3],[-1028,455,1.2]]){const [x,z]=conv(a,b);for(let i=0;i<14;i++){const w=rand()*7,q=Math.sqrt(rand())*r;put(blob,plain,x+Math.cos(w)*q,.22,z+Math.sin(w)*q,.34,.3,.34,rand()*6,0,0,C(['#4f7a35','#4f7a35','#c4586a','#e3dfd2'][i%4]))}}};
/* a long building with a roof of four slopes */
OBLIK.hall=(row,t)=>{
 const {conv,frame,solid,houses,unit,prism,cone4,plain,glass,roofL,C,W,stone,windowAt,FAST}=t,[p0,p1,p2,p3,k,colour,fl,roof,o]=row,q=[p0,p1,p2,p3].map(p=>conv(...p)),x=q.reduce((s,p)=>s+p[0]/4,0),z=q.reduce((s,p)=>s+p[1]/4,0),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const A=dist(q[0],q[1]),B=dist(q[1],q[2]),ry=Math.atan2(q[0][1]-q[1][1],q[1][0]-q[0][0]),f=frame(x,z,ry),m=t.mat[k],col=k==='p'?C(colour):OBLIK.tone(C(colour)),h=o.h||(fl===2?6.6:3.7),D=B+.9;
 solid(x,z,A,B,ry,h+2);houses.push([x,z,ry,A,B]);f(unit,m,0,h/2,0,A,h,B,col);f(unit,plain,0,.25,0,A+.14,.5,B+.14,stone);
 if(roof){const c=C(roof),hi=Math.min(3.6,D*.24),r=(A-B)/2;f(unit,plain,0,h+.03,0,A+.9,.16,D,C('#d9d6cd'));if(!o.ruin)f(prism,roofL,0,h+.1,0,r*2,hi,D,c);for(const s of[-1,1])f(cone4,roofL,s*r,h+.1+hi/2,0,D*1.4142,hi,D*1.4142,c,Math.PI/4);
  if(o.ruin){f(prism,roofL,r*.55,h+.1,0,r*.9,hi,D,c);const tl=Math.atan2(hi,D/2),l=Math.hypot(hi,D/2);for(let u=-r;u<r*.1;u+=1.1)for(const s of[-1,1])f(unit,plain,u,h+.1+hi/2,s*D/4,.1,.12,l,C('#4a4038'),0,s*tl);f(unit,plain,-r*.45,h+.1+hi,0,r*1.2,.12,.12,C('#4a4038'))}
  else if(fl===2&&!o.bands)for(let u=-A/2+5;u<A/2-3;u+=8)f(unit,t.mat.b,u,h+hi*.9,D*.12,.7,1.7,.7,C('#8f5a48'))}
 else{f(unit,plain,0,h+.2,0,A+.2,.4,B+.2,C('#8d887c'));f(unit,plain,0,h+.42,0,A-.4,.06,B-.4,C('#57585a'))}
 if(o.bands){const red=C('#7a4640');for(const y of[h*.5,h-.45]){f(unit,plain,0,y,0,A+.1,.42,B+.1,red)}const tile=C('#c9c5bb');for(let y=1.3;y<h-.8;y+=.9)f(unit,plain,0,y,0,A+.04,.035,B+.04,tile);if(o.blank)return}
 const door=o.doors||Math.max(1,Math.round(A/14)),at=[...Array(door)].map((_,i)=>(i-(door-1)/2)*A/door);
 for(let l=0;l<fl;l++){const y=1.95+l*3;for(const a of[0,1,2,3]){const len=a%2?B:A,n=Math.max(1,Math.floor((len-1)/3)),side=a===0?1:a===2?-1:0;if(o.band&&!a)continue;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*len/n;if(!l&&!a&&at.some(d=>Math.abs(d-u)<1.5))continue;if(a===2&&FAST&&i%2)continue;
   if(o.ruin){a%2?f(unit,plain,(a===1?1:-1)*(A/2+.03),y,u,.08,1.7,1.1,C('#dcdad3')):f(unit,plain,u,y,side*(B/2+.03),1.1,1.7,.08,C('#dcdad3'));continue}
   a%2?windowAt(f,(a===1?1:-1)*(A/2+.02),y,u,a,1.4,1.5):windowAt(f,u,y,side*(B/2+.02),a,1.4,1.5);
   if(o.panel&&!l&&!(a%2))f(unit,plain,u,3.45,side*(B/2+.03),1.7,1,.06,OBLIK.tone(C(o.panel)));
   if(o.balcony&&l&&!a&&i%3===1){f(unit,plain,u,y-.95,B/2+.6,2.8,.12,1.2,stone);f(unit,plain,u,y-.4,B/2+1.18,2.8,1,.06,OBLIK.tone(C(o.balcony)));for(const s of[-1,1])f(unit,plain,u+s*1.38,y-.4,B/2+.6,.06,1,1.2,OBLIK.tone(C(o.balcony)))}}}}
 if(!o.ruin)for(const d of at){f(unit,plain,d,1.25,B/2+.05,1.3,2.3,.1,C(o.shop?'#e9e7e0':'#4d3a2e'));if(o.shop)f(unit,glass,d,1.4,B/2+.09,.9,1.5,.06);f(unit,plain,d,.13,B/2+.7,2.4,.26,1.3,stone);f(unit,roofL,d,2.75,B/2+.8,2.6,.09,1.6,C(roof||'#8d887c'),0,.14)}
 if(o.shop)for(const s of[-1,1])for(const v of[-1,1])for(let i=0;i<7;i++){const w=i%2?.5:.8;f(unit,plain,s*(A/2-w/2+.05),.75+i*.44,v*(B/2-.2+.05),w,.36,.5,W)}
 // the entrance of the house of culture: wide steps, a canopy on posts, clipped thujas
 if(o.club){for(let i=0;i<5;i++)f(unit,plain,0,.1+i*.2,B/2+5.4-i*.45,15,.2+i*.02,3.4-i*.2,C(i%2?'#8b5148':'#a9685c'));f(unit,plain,0,.52,B/2+1.9,15,1.04,3.8,stone);f(unit,plain,0,3.75,B/2+2,13,.7,3.8,C('#7a4640'));for(const u of[-6,-2.2,2.2,6])f(unit,plain,u,2.2,B/2+3.6,.35,2.5,.35,W);f(unit,glass,0,2.2,B/2+.12,7,2.3,.08);for(let u=-3.5;u<=3.5;u+=1.75)f(unit,plain,u,2.2,B/2+.17,.1,2.3,.05,W);
  const n=[Math.sin(ry),Math.cos(ry)];t.board('ДОМ КУЛЬТУРЫ',x+n[0]*(B/2+3.93),3.75,z+n[1]*(B/2+3.93),ry,8,.62,'#7a4640');solid(x+n[0]*(B/2+3.4),z+n[1]*(B/2+3.4),15,6.6,ry,1.1);
  for(const u of[-20,-15.5,-11,11,15.5,20])t.club.push([x+n[0]*(B/2+2.4)+n[1]*u,z+n[1]*(B/2+2.4)-n[0]*u])}
 // two floors of the seventies: a long band of glass above, shops with a red strip below
 if(o.band){f(unit,glass,-1,5,B/2+.05,A-5,2,.08);for(let u=-A/2+1.5;u<=A/2-3.4;u+=1.4)f(unit,plain,u,5,B/2+.1,.08,2,.05,W);f(unit,plain,-1,3.55,B/2+.08,A-4,.7,.14,C('#e7e4da'));f(unit,plain,-1,2.1,B/2+.06,A-5,2.1,.08,C('#eceae3'));f(unit,plain,-1,.9,B/2+.09,A-5,.5,.08,OBLIK.tone(C('#a93a30')));for(let u=-A/2+4;u<A/2-4;u+=4.4)f(unit,glass,u,2.2,B/2+.12,2,1.5,.05)}
};
/* the yard of the churches: the brick one which is being built, with a drum, a dome and scaffolding, and the small white one behind it; a mast in the yard of the office; a net round the empty house */
OBLIK.hram=t=>{
 const {T,conv,frame,solid,houses,own,unit,prism,cone4,cyl,plain,glass,roofL,C,W,stone,mat}=t,K=mat.b,red=OBLIK.tone(C('#b4573f')),dark=OBLIK.tone(C('#8f3f2e')),violet=C('#5a4aa0'),steel=C('#8a8f94'),plank=C('#a98a5e'),grey=C('#6e8a94'),gold=new T.MeshStandardMaterial({color:'#8d8a62',metalness:.55,roughness:.38}),purple=new T.MeshStandardMaterial({color:'#5b48a6',metalness:.25,roughness:.45});
 const place=(a,b,fn)=>{const [x,z]=conv(...a),[u,v]=conv(...b),ry=Math.atan2(z-v,u-x),cx=(x+u)/2,cz=(z+v)/2;fn(frame(cx,cz,ry),frame(cx,cz,ry+Math.PI/2),cx,cz,ry,Math.hypot(u-x,v-z))};
 const at=(cx,cz,ry,u,v)=>[cx+u*Math.cos(ry)+v*Math.sin(ry),cz-u*Math.sin(ry)+v*Math.cos(ry)];
 const dome=(cx,cz,r,y,m,k=1,half=0,ry=0)=>{const g=new T.SphereGeometry(r,24,12,half?Math.PI/2:0,half?Math.PI:Math.PI*2,0,Math.PI/2);g.scale(1,k,1);g.rotateY(ry);g.translate(cx,y,cz);own(g,m,cx,cz)};
 const cross=(f,y,s,c)=>{f(unit,plain,0,y+s/2,0,.12,s,.12,c);f(unit,plain,0,y+s*.68,0,.1,.12,s*.5,c);f(unit,plain,0,y+s*.36,0,.1,.1,s*.3,c,0,.35)};
 // an arched window: v is the wall on z, a: 0 along the length, 1 across
 const arch=(f,u,y,v,w,h)=>{const s=Math.sign(v);f(unit,plain,u,y,v,w+.4,h,.12,W);f(cyl,plain,u,y+h/2,v,w+.4,.12,w+.4,W,0,Math.PI/2);f(unit,glass,u,y,v+s*.05,w,h-.2,.1);f(cyl,glass,u,y+h/2,v+s*.05,w,.12,w,undefined,0,Math.PI/2);f(unit,plain,u,y+w*.2,v+s*.11,.06,h+w*.4,.04,W)};
 place([-1320,211],[-1296,224],(f,g,x,z,ry,L)=>{
  f(unit,plain,0,.4,0,L+1,.8,16,stone);
  f(unit,K,0,5,0,14,10,14,red);f(unit,K,0,4.2,0,9,8.4,22,red);f(unit,K,-L/2+3.5,4.2,0,9,8.4,11,red);f(unit,K,L/2-6,4,0,6,8,10,red);
  // gables of the arms with grey sheet above
  g(prism,K,0,8.4,0,22,2.8,9,red);for(const s of[-1,1])g(unit,roofL,0,9.85,s*2.35,22.6,.12,5.7,grey,0,s*Math.atan2(2.8,4.5));f(prism,K,-L/2+3.5,8.4,0,9,2.8,11,red);for(const s of[-1,1])f(unit,roofL,-L/2+3.3,9.85,s*2.85,9.6,.12,6.6,grey,0,s*Math.atan2(2.8,5.5));
  // the tower: a square, then eight sides
  f(unit,K,0,14,0,11.5,9,11.5,red);for(const s of[-1,1]){f(cyl,K,0,18,s*5.5,7,.6,7,red,0,Math.PI/2);g(cyl,K,0,18,s*5.5,7,.6,7,red,0,Math.PI/2)}
  f(unit,plain,0,18.6,0,12.2,.35,12.2,C('#c9b9a4'));f(cone4,roofL,0,19.6,0,16.4,2,16.4,grey,Math.PI/4);
  f(cyl,K,0,24.5,0,8,9,8,red);f(cyl,plain,0,29,0,8.8,.45,8.8,W);f(cyl,plain,0,20.6,0,8.7,.4,8.7,dark);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,q=frame(...at(x,z,ry,0,0),ry+a);arch(q,0,25,4.02,1.1,3.6);q(unit,K,1.55,24.8,3.75,.45,8,.45,dark)}
  dome(x,z,4.35,29.2,gold,1.05);f(cyl,plain,0,34,0,1,1,1,C('#a7a47a'));cross(f,34.4,3.6,C('#a7a47a'));
  // the altar end: a half round with a violet dome, a lower ring round it
  {const [ax,az]=at(x,z,ry,L/2-3,0);const a=frame(ax,az,ry);a(cyl,K,0,3.2,0,13,6.4,13,red);dome(ax,az,6.8,6.4,purple,.3);a(cyl,K,0,5.2,0,9,10.4,9,red);dome(ax,az,4.8,10.4,purple,.85);for(let i=-2;i<=2;i++)arch(frame(ax,az,ry+Math.PI/2+i*.6),0,3.4,6.45,1.2,2.6)}
  for(const s of[-1,1]){for(const u of[-2.4,2.4])arch(f,u,5.6,s*11.05,1.1,2.8);f(cyl,plain,0,9.4,s*11.02,1.7,.12,1.7,W,0,Math.PI/2);f(cyl,glass,0,9.4,s*11.06,1.3,.12,1.3,undefined,0,Math.PI/2);arch(f,-L/2+2,4.8,s*5.55,1.1,2.8);f(cyl,plain,0,16,s*5.8,2,.12,2,W,0,Math.PI/2);f(cyl,glass,0,16,s*5.84,1.6,.12,1.6,undefined,0,Math.PI/2)}
  // the porch to the street
  f(unit,K,0,2,13,6,4,4,red);g(prism,K,-13,4,0,4,1.8,6,red);for(const s of[-1,1])g(unit,roofL,-13,4.95,s*1.6,4.6,.1,3.7,C('#3f8a78'),0,s*Math.atan2(1.8,3));f(unit,plain,0,1.7,15.03,2.6,2.6,.1,C('#2a2623'));f(cyl,plain,0,3,15.03,2.6,.1,2.6,C('#2a2623'),0,Math.PI/2);for(const s of[-1,1])f(cyl,plain,s*1.7,1.7,15.2,.45,3.2,.45,W);
  f(unit,plain,-L/2-1.05,1.7,0,.1,2.8,2,C('#4a3628'));
  // scaffolding round the drum and at the altar
  const wood=(cx,cz,w,y0,y1,stepY)=>{for(const s of[-1,1])for(const v of[-1,-.33,.33,1]){f(unit,plain,cx+v*w,(y0+y1)/2,cz+s*w,.09,y1-y0,.09,steel);f(unit,plain,cx+s*w,(y0+y1)/2,cz+v*w,.09,y1-y0,.09,steel)}for(let y=y0+stepY;y<=y1;y+=stepY)for(const s of[-1,1]){f(unit,plain,cx,y,cz+s*(w-.45),w*2+.6,.08,1,plank);f(unit,plain,cx+s*(w-.45),y,cz,1,.08,w*2+.6,plank);f(unit,plain,cx,y+1,cz+s*w,w*2,.06,.06,steel);f(unit,plain,cx+s*w,y+1,cz,.06,.06,w*2,steel)}};
  wood(0,0,6.3,18.8,27,2.6);wood(L/2-3,0,7.6,0,9,2.2);
  solid(x,z,L+3,14,ry,20);solid(x,z,10,23,ry,12);houses.push([x,z,ry,L,22]);
  // bricks and boards on the ground
  for(const [u,v] of[[-14,14],[-17,11],[6,15]]){f(unit,K,u,.55,v,1.6,1.1,1.1,red);f(unit,plain,u+2.4,.25,v,.5,.5,4,plank)}});
 // the sheet fence of the yard, the gate is to the south
 const P=[[-1284.7,243],[-1277.5,206],[-1321,184],[-1337,221.5]],brown=C('#6d4a3c');P.forEach((a,i)=>{const b=P[(i+1)%4];place(a,b,(f,g,x,z,ry,L)=>{const gate=i===1,n=Math.round(L/2.5);for(let k=0;k<n;k++){const u=-L/2+(k+.5)*L/n;if(gate&&Math.abs(u+L*.12)<3.4)continue;f(unit,t.sheet,u,1.1,0,L/n,2.1,.06,brown);f(unit,plain,u-L/n/2,1.1,-.06,.08,2.2,.08,C('#4a342b'))}
  if(gate){const l=L*.38-3.4,r=L*.62-3.4;for(const [c,w] of[[-L/2+l/2,l],[L/2-r/2,r]]){const [X,Z]=at(x,z,ry,c,0);solid(X,Z,w,.2,ry,2.2)}}else solid(x,z,L,.2,ry,2.2)})});
 // the small white church with a blue roof
 place([-1350.5,186.5],[-1338.5,191.5],(f,g,x,z,ry,L)=>{const w=C('#eceae4'),blue=C('#3f62b0');f(unit,mat.p,0,2.4,0,L,4.8,9,w);f(unit,mat.p,0,2.4,0,6,4.8,13,w);f(prism,mat.p,0,4.8,0,L,2.8,9,w);g(prism,mat.p,0,4.8,0,13,2.4,6,w);for(const s of[-1,1]){f(unit,roofL,0,6.15,s*2.35,L+.8,.12,5.7,C('#5d6d86'),0,s*Math.atan2(2.8,4.5));g(unit,roofL,0,5.95,s*1.6,13.8,.12,4.2,C('#5d6d86'),0,s*Math.atan2(2.4,3))}
  f(cyl,mat.p,0,8.4,0,2.6,3,2.6,w);f(cone4,plain,0,11.5,0,3.2,3.4,3.2,blue);cross(f,13.1,1.6,C('#c9b56a'));for(const s of[-1,1]){for(const u of[-4.6,4.6])arch(f,u,2.4,s*4.52,.8,1.6);arch(f,0,2.4,s*6.52,.9,1.7)}f(unit,plain,-L/2-.05,1.4,0,.1,2.3,1.3,C('#5a3d28'));solid(x,z,L,9,ry,8);solid(x,z,6,13,ry,8);houses.push([x,z,ry,L,13])});
 // a round arbour with a blue and white roof
 {const [x,z]=conv(-1373,190),f=frame(x,z,0);for(let i=0;i<8;i++){const a=i*Math.PI/4;f(cyl,plain,Math.cos(a)*3.8,1.3,Math.sin(a)*3.8,.16,2.6,.16,W)}f(cyl,plain,0,.1,0,8.2,.2,8.2,stone);const b=new T.ConeGeometry(4.6,1.9,16,1,false).toNonIndexed(),n=b.attributes.position.count,c=new Float32Array(n*3),u=[C('#3558b4'),C('#eef0f2')];for(let i=0;i<n;i++){const P3=b.attributes.position,k=i-i%3,a=Math.atan2(P3.getZ(k)+P3.getZ(k+1)+P3.getZ(k+2),P3.getX(k)+P3.getX(k+1)+P3.getX(k+2)),q=u[Math.floor((a+7)/(Math.PI/8))%2];c.set([q.r,q.g,q.b],i*3)}b.setAttribute('color',new T.BufferAttribute(c,3));b.translate(x,3.5,z);own(b,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),x,z);solid(x,z,1,1,0,3)}
 // the lattice mast behind the office
 {const [x,z]=conv(-368,-562),f=frame(x,z,.4),c=C('#6f767c'),H=33,w=y=>1.5-1.1*y/H;for(let y=0;y<H;y+=3){const a=w(y),b=w(y+3),m=(a+b)/2;for(const s of[-1,1])for(const v of[-1,1])f(unit,plain,s*m,y+1.5,v*m,.12,3.02,.12,c,0,v*(b-a)/3*-1);for(const s of[-1,1]){f(unit,plain,0,y,s*a,a*2,.07,.07,c);f(unit,plain,s*a,y,0,.07,.07,a*2,c);const l=Math.hypot(m*2,3),q=Math.atan2(3,m*2);f(unit,plain,0,y+1.5,s*m,l,.06,.06,c,0,0,s*q);f(unit,plain,s*m,y+1.5,0,.06,.06,l,c,0,s*q)}}for(const y of[27,30.5])for(const s of[-1,1]){f(unit,plain,s*.75,y,0,.3,1.7,.25,W);f(unit,plain,0,y,s*.75,.25,1.7,.3,W)}solid(x,z,3,3,.4,30)}
 // the playground beside the house of culture
 {const [x,z]=conv(-1121,246),f=frame(x,z,.5),R=C('#b23a3a'),Y=C('#d9bc3c'),B=C('#3a78b0'),G=C('#3f8a52');f(unit,plain,0,.05,0,11,.1,7,C('#cdbd93'));for(const u of[-2.6,-.6])for(const s of[-1,1])f(unit,plain,u,1.6,s,.14,3.2,.14,B);f(unit,plain,-1.6,1.3,0,2.2,.12,2.2,Y);f(cone4,plain,-1.6,3.7,0,3.4,1.1,3.4,R,Math.PI/4);for(const s of[-1,1])f(unit,plain,-1.6,1.75,s*1.05,2,.7,.06,R);f(unit,plain,1,.72,0,3.3,.08,.8,Y,0,0,-.42);for(const s of[-1,1])f(unit,plain,1,.86,s*.42,3.3,.26,.06,B,0,0,-.42);for(let i=0;i<4;i++)f(unit,plain,-2.95-i*.18,1.05-i*.28,0,.3,.07,.8,B);
  for(const u of[3.4,5])for(const s of[-1,1])f(unit,plain,u,1,s*1.2,.1,2,.1,G,0,s*.2);f(unit,plain,4.2,1.95,0,1.8,.1,.1,G);solid(...conv(-1121,246),7,2.6,.5,3);
  for(const s of[-1,1]){for(let i=0;i<14;i++)f(unit,plain,-5.4+i*.83,.35,s*3.6,.05,.7,.05,G);for(const y of[.2,.62])f(unit,plain,0,y,s*3.6,11,.05,.05,G)}}
 // the green net before the empty house opposite the station
 place([-1112,449.5],[-1125,474],(f,g,x,z,ry,L)=>{const n=Math.round(L/3);for(let i=0;i<=n;i++)f(unit,plain,-L/2+i*L/n,1,0,.07,2,.07,C('#5a625c'));for(let i=0;i<n;i++)f(unit,plain,-L/2+(i+.5)*L/n,1,0,L/n-.1,1.7+(i%3)*.08,.03,C(i%2?'#8fb4a0':'#a5c2b0'));solid(x,z,L,.15,ry,2)})};
