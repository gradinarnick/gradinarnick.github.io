/* ---------- a road bicycle of the old kind: thin steel tubes, drop bars, one gear, no mudguards ---------- */
// Metres, the ground under the middle, the nose to +z, the left side is +x. Everything turns: wheels, cranks, bars about their slanted axis.
const BIKE=(()=>{
 const R=.338,BB=[.272,-.085],REAR=[R,-.5],FRONT=[R,.5],SEAT=[.822,-.253],HEAD=[.688,.342],TOP=[.818,.302],AX=Math.atan2(TOP[1]-HEAD[1],TOP[0]-HEAD[0]),CR=.17,HIP=[.985,-.215],PAINT='#17408c';
 // 0 the road bicycle of Klaus, 1 the same with a stand, 2 for mud: fat tyres and flat bars, 3 for the town: swept bars, mudguards, a rack and a basket
 // 4 the red one of the stand at McNeil: a thick light frame with a falling top tube, flat bars, smooth tyres
 const GS=[];
 function parts(T,v=0){if(GS[v])return GS[v];const mud=v===2||v===4,sport=v===4,town=v===3,TW=sport?.0165:mud?.0265:town?.0165:.0115,RR=R-(TW-.0115)*2,fat=sport?1.5:mud?1.42:1,V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),steel=[],paint=[],dark=[],tape=[];
  // a tube between two points; r2 lets it grow thinner
  const tube=(L,a,b,r,r2=r,n=12)=>{if(L===paint){r*=fat;r2*=fat}const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());L.push(g)},
   bend=(L,p,r,n=40,k=8)=>L.push(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q)),false,'catmullrom',.35),n,r,k)),ball=(L,x,y,z,r)=>{const g=new T.SphereGeometry(r,12,8);g.translate(x,y,z);L.push(g)},
   disc=(L,x,y,z,r,h,n=20)=>{const g=new T.CylinderGeometry(r,r,h,n);g.rotateZ(Math.PI/2);g.translate(x,y,z);L.push(g)},block=(L,x,y,z,w,h,d,a=0)=>{const g=new T.BoxGeometry(w,h,d);g.rotateX(a);g.translate(x,y,z);L.push(g)};
  const join=L=>{const P=[],N=[],I=[];for(const g of L){const o=P.length/3;for(const v of g.attributes.position.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(const i of g.index.array)I.push(i+o);g.dispose()}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);L.length=0;return g};
  const p=(q,x=0)=>V(x,q[0],q[1]),out={};
  // the frame
  const mid=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  tube(paint,p(BB),p(SEAT),.0143);tube(paint,p(sport?mid(SEAT,BB,.2):[SEAT[0]-.012,SEAT[1]+.004]),p([TOP[0]-.018,TOP[1]+.004]),.0128);tube(paint,p(mid(HEAD,TOP,.2)),p(BB),.0145);tube(paint,p(HEAD),p(TOP),.0182,.0182,16);
  for(const s of [-1,1]){tube(paint,p([BB[0],BB[1]-.02],s*.026),p([REAR[0]+.002,REAR[1]+.018],s*.062),.0098,.0062);tube(paint,p([SEAT[0]-.006,SEAT[1]-.006],s*.014),p([REAR[0]+.014,REAR[1]+.006],s*.062),.0068,.0058);block(steel,s*.062,REAR[0]+.004,REAR[1]+.01,.004,.038,.03)}
  tube(paint,p(BB,-.036),p(BB,.036),.0205,.0205,16);tube(paint,p(mid(BB,REAR,.24),-.03),p(mid(BB,REAR,.24),.03),.006);{const m=mid(SEAT,REAR,.24);tube(paint,p(m,-.026),p(m,.026),.006)}
  // chrome: rings of the steering head, the clamp of the seat, the seat post
  for(const q of [HEAD,TOP]){const d=q===TOP?1:-1,a=V(0,q[0],q[1]),b=a.clone().addScaledVector(V(0,Math.cos(AX),Math.sin(AX)),d*.012);tube(steel,a,b,.0205,.0205,16)}
  const post=[SEAT[0]+.104,SEAT[1]-.031];tube(steel,p(SEAT),p(post),.0128);tube(steel,p([SEAT[0]-.01,SEAT[1]+.003]),p([SEAT[0]+.012,SEAT[1]-.004]),.0172);
  // the saddle: narrow, long, leather, on two rails
  {const y=post[0]+.036,z0=post[1]-.115,L=.275,g=new T.SphereGeometry(1,24,12),A=g.attributes.position;for(let i=0;i<A.count;i++){const x=A.getX(i),Y=A.getY(i),z=A.getZ(i),k=(z+1)/2,w=k<.42?.071-.02*Math.pow(k/.42,2):.051*Math.pow(Math.max(0,1-(k-.42)/.58),.75)+.0165*(k-.42)/.58;A.setXYZ(i,x*w,y+(Y>0?Y*.017:Y*(.03-.012*k))+.009*Math.pow(Math.abs(k-.5)*2,2),z0+k*L)}g.computeVertexNormals();dark.push(g);for(const s of [-1,1])bend(steel,[[s*.022,y-.012,z0+.035],[s*.022,y-.032,z0+.07],[s*.02,y-.034,z0+.16],[s*.008,y-.012,z0+.245]],.0035,20,6);block(steel,0,y-.032,post[1],.052,.017,.03)}
  // the rear brake and its cable on the top tube
  const brake=(y,z,d)=>{for(const s of [-1,1]){bend(steel,[[s*.004,y+.012,z],[s*.026,y+.008,z],[s*.031,y-.022,z],[s*.02,y-.045,z]],.0052,14,6);block(dark,s*.0165,y-.046,z,.009,.011,.042)}ball(steel,0,y+.008,z+d*.012,.0085)};
  {const m=mid(SEAT,REAR,.24);brake(m[0]+.012,m[1]-.026,-1)}bend(dark,[[.017,TOP[0]-.004,.21],[.017,TOP[0]-.002,.0],[.017,SEAT[0]+.002,-.19],[.012,SEAT[0]-.03,-.3],[.006,SEAT[0]-.085,-.36]],.0024,30,5);
  if(town){const g=new T.TorusGeometry(R+.016,.0065,6,40,2.75);g.rotateZ(.62);g.rotateY(-Math.PI/2);g.scale(4,1,1);g.translate(0,REAR[0],REAR[1]);paint.push(g);
   const y=REAR[0]+R+.065;for(const x of [-.06,0,.06])tube(steel,V(x,y,-.36),V(x,y,-.70),.0055,undefined,8);for(const z of [-.36,-.53,-.70])tube(steel,V(-.06,y,z),V(.06,y,z),.0055,undefined,8);for(const s of [-1,1]){tube(steel,V(s*.06,y,-.62),V(s*.066,REAR[0]+.01,REAR[1]),.005,undefined,8);tube(steel,V(s*.05,y,-.36),V(s*.016,SEAT[0]-.05,SEAT[1]-.02),.005,undefined,8)}}
  out.frame=join(paint);out.metal=join(steel);out.dark=join(dark);
  // what turns with the bars: fork, stem, bars, levers, front brake. The same place as in the frame, the axis is put in by build()
  const axis=k=>[HEAD[0]+Math.cos(AX)*k,HEAD[1]+Math.sin(AX)*k],crown=axis(-.016),neck=axis(.205),bar=[neck[0]+.006,neck[1]+.088];
  for(const s of [-1,1]){const a=[crown[0],crown[1]],b=[FRONT[0]+.13,crown[1]+(FRONT[1]-crown[1])*.45];bend(paint,[[s*.041,a[0],a[1]],[s*.045,(a[0]+b[0])/2,(a[1]+b[1])/2-.004],[s*.049,b[0],b[1]],[s*.051,FRONT[0]+.05,FRONT[1]-.02],[s*.051,FRONT[0],FRONT[1]]],.0092,26,8);block(steel,s*.051,FRONT[0],FRONT[1],.004,.026,.022)}
  tube(steel,p(crown,-.047),p(crown,.047),.0115);tube(steel,p(TOP),p(neck),.0111);tube(steel,p([neck[0]-.004,neck[1]]),p(bar),.0125,.0135);tube(steel,p(bar,-.022),p(bar,.022),.0185,.0185,16);ball(steel,0,neck[0],neck[1],.0135);
  const Y=bar[0],Z=bar[1];out.gx=.198;out.grip=[Y+.03,Z+.098];
  if(!mud&&!town){const drop=s=>[[s*.0,Y,Z],[s*.09,Y,Z],[s*.158,Y,Z+.004],[s*.187,Y-.002,Z+.03],[s*.194,Y-.012,Z+.075],[s*.197,Y-.05,Z+.106],[s*.199,Y-.098,Z+.1],[s*.2,Y-.137,Z+.062],[s*.2,Y-.146,Z+.01],[s*.2,Y-.146,Z-.045]];
  for(const s of [-1,1]){const q=drop(s);bend(steel,q.slice(0,3),.0119,12,10);bend(tape,[[s*.075,Y,Z],...q.slice(2)],.0152,54,10);ball(tape,...q.at(-1),.0157);
   block(dark,s*.196,Y+.012,Z+.108,.021,.05,.033,.45);bend(steel,[[s*.196,Y+.022,Z+.124],[s*.198,Y-.012,Z+.149],[s*.2,Y-.065,Z+.147],[s*.203,Y-.112,Z+.136]],.0052,16,6);
   bend(dark,[[s*.194,Y+.036,Z+.116],[s*.15,Y+.105,Z+.112],[s*.07,Y+.09,Z+.09],[s*.016,s>0?Y-.06:Y-.02,s>0?Z+.035:Z+.0],[s*.01,crown[0]+.05,crown[1]+.045]],.0024,34,5)}}
  else{const at=mud?[[0,Y,Z],[.10,Y+.004,Z],[.17,Y+.03,Z-.008],[.33,Y+.036,Z-.035]]:[[0,Y,Z],[.10,Y+.02,Z+.03],[.21,Y+.05,Z-.01],[.25,Y+.055,Z-.10],[.26,Y+.05,Z-.22]],[p1,p2]=at.slice(-2);out.gx=mud?.27:.256;out.grip=mud?[Y+.045,Z-.016]:[Y+.062,Z-.155];
   for(const s of [-1,1]){const q=at.map(([x,y,z])=>[s*x,y,z]),k=mud?.45:.35,from=[0,1,2].map(i=>q.at(-2)[i]+(q.at(-1)[i]-q.at(-2)[i])*k);bend(steel,q,.0112,30,10);tube(tape,V(...from),V(...q.at(-1)),.0165);ball(tape,...q.at(-1),.0168);
    bend(dark,mud?[[s*.19,Y+.028,Z+.004],[s*.21,Y+.02,Z+.045],[s*.29,Y+.01,Z+.035]]:[[s*.235,Y+.045,Z-.05],[s*.225,Y+.02,Z-.09],[s*.222,Y+.01,Z-.17]],.005,14,6);bend(dark,[[s*.18,Y+.025,Z+.012],[s*.10,Y+.03,Z+.07],[s*.02,Y-.05,Z+.05],[s*.01,crown[0]+.05,crown[1]+.045]],.0024,24,5)}}
  // the arch of a mudguard over a wheel, from the angle a to b, 0 is forward and the way goes up and back
  const guard=(L,c,a,b)=>{const g=new T.TorusGeometry(R+.016,.0065,6,40,b-a);g.rotateZ(a);g.rotateY(-Math.PI/2);g.scale(4,1,1);g.translate(0,c[0],c[1]);L.push(g)};
  if(town){guard(paint,FRONT,.35,2.75);const y=FRONT[0]+R+.05,z=crown[1]+.075,y1=y+.21,z1=z+.24;for(const Q of [y+.01,(y+y1)/2,y1]){const e=(Q-y)/(y1-y)*.02,A=[[-.15-e,z-e],[.15+e,z-e],[.15+e,z1+e],[-.15-e,z1+e]];A.forEach((q,i)=>{const w=A[(i+1)%4];tube(steel,V(q[0],Q,q[1]),V(w[0],Q,w[1]),Q===y1?.006:.0032,undefined,6)})}
   for(let i=0;i<=8;i++){const x=-.15+i*.0375;for(const q of [z,z1])tube(steel,V(x,y+.01,q),V(x*1.13,y1,q+(q===z?-.02:.02)),.0022,undefined,5);if(i<8)tube(steel,V(x,y+.01,z),V(x,y+.01,z1),.0022,undefined,5)}for(let i=1;i<6;i++)for(const s of [-1,1])tube(steel,V(s*.15,y+.01,z+i*.04),V(s*.17,y1,z+i*.043),.0022,undefined,5);for(const s of [-1,1])tube(steel,V(s*.05,crown[0]+.03,crown[1]+.02),V(s*.06,y+.01,z+.05),.006,undefined,6)}
  brake(crown[0]-.004,crown[1]+.03,1);
  out.forkPaint=join(paint);out.forkMetal=join(steel);out.forkDark=join([...dark,...tape].splice(0));dark.length=tape.length=0;
  // a wheel: a thin black tyre, a black rim, thirty-six spokes, a small hub
  {const t=new T.TorusGeometry(R-TW,TW,10,72);if(mud&&!sport){const p=t.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),l=Math.hypot(x,y);if(l>R-TW*.75&&((i%73)%2)){p.setX(i,x*(1-.0055/l));p.setY(i,y*(1-.0055/l))}}t.computeVertexNormals()}t.rotateY(Math.PI/2);dark.push(t);const r=new T.LatheGeometry([[R-.036,-.0095],[R-.02,-.0105],[R-.018,0],[R-.02,.0105],[R-.036,.0095],[R-.039,0],[R-.036,-.0095]].map(q=>new T.Vector2(q[0]-R+RR,q[1]*(mud?1.7:1))),72);r.rotateZ(Math.PI/2);dark.push(r);
   tube(steel,V(-.045,0,0),V(.045,0,0),.0125);for(const s of [-1,1]){disc(steel,s*.03,0,0,.024,.003,24);disc(steel,s*.055,0,0,.0075,.012,10)}
   // the spokes are thin bars in one piece with the hub: drawn as lines they took the height of the land from an older picture and hung over the wheel of a friend
   for(let i=0;i<36;i++){const s=i%2?1:-1,a=i/36*Math.PI*2,b=a+(i%4<2?.42:-.42);tube(steel,V(s*.03,Math.cos(b)*.022,Math.sin(b)*.022),V(s*.002,Math.cos(a)*(RR-.037),Math.sin(a)*(RR-.037)),.0014,undefined,3)}out.tyre=join(dark);out.hub=join(steel)}
  // one toothed wheel in front, one behind, the chain between them, on the right side (-x)
  const X=-.047,r1=.094,r2=.036;{const g=new T.TorusGeometry(r1-.006,.0045,4,48);g.rotateY(Math.PI/2);g.translate(X,0,0);steel.push(g);const h=new T.TorusGeometry(.05,.004,4,28);h.rotateY(Math.PI/2);h.translate(X,0,0);steel.push(h);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;tube(steel,V(X,Math.cos(a)*.012,Math.sin(a)*.012),V(X,Math.cos(a)*(r1-.006),Math.sin(a)*(r1-.006)),.006,.0045,6)}}
  for(const s of [-1,1]){tube(steel,V(s*.058,0,0),V(s*.068,-s*CR,0),.0095,.0075,8);disc(steel,s*.058,0,0,.015,.018);}tube(steel,V(-.058,0,0),V(.058,0,0),.0085);out.crank=join(steel);
  {disc(steel,0,0,0,.0075,.1);for(const z of [-.028,.028])block(steel,0,0,z,.078,.013,.004);for(const x of [-.038,.038])block(steel,x,0,0,.004,.013,.058);out.pedal=join(steel)}
  {const g=new T.TorusGeometry(r2-.002,.0035,4,26);g.rotateY(Math.PI/2);g.translate(X,REAR[0],REAR[1]);steel.push(g);const dz=BB[1]-REAR[1],dy=BB[0]-REAR[0],D=Math.hypot(dz,dy),t=Math.atan2(dy,dz),k=Math.asin((r1-r2)/D);for(const s of [1,-1]){const a=t+s*(Math.PI/2+k),on=(c,r)=>V(X,c[0]+Math.sin(a)*r,c[1]+Math.cos(a)*r);tube(dark,on(REAR,r2),on(BB,r1),.0036,.0036,5)}out.chain=join(dark);out.cog=join(steel)}
  if(v){tube(steel,V(.03,BB[0]-.01,BB[1]-.05),V(.165,.03,BB[1]-.16),.0075);ball(steel,.165,.026,BB[1]-.16,.012);out.stand=join(steel)}
  const M=(o)=>new T.MeshStandardMaterial(o);out.m=GS[0]?{...GS[0].m}:{paint:paintOf(T,PAINT),steel:M({color:'#c9ced4',roughness:.24,metalness:.78}),black:M({color:'#141517',roughness:.72})};
  for(const k of ['paint','steel','black'])out.m[k].userData.dry=true;return GS[v]=out}
 const paints={},paintOf=(T,hex)=>paints[hex]??=Object.assign(new T.MeshPhysicalMaterial({color:hex,roughness:.28,metalness:.35,clearcoat:.9,clearcoatRoughness:.12}),{userData:{dry:true}});
 function build(T,shell,v=0,hex=PAINT){const g=parts(T,v),m={...g.m,paint:paintOf(T,hex)},add=(geo,mat,to)=>{const o=new T.Mesh(geo,mat);o.castShadow=true;to.add(o);return o};
  add(g.frame,m.paint,shell);add(g.metal,m.steel,shell);add(g.dark,m.black,shell);add(g.chain,m.black,shell);add(g.cog,m.steel,shell);
  const wheel=()=>{const w=new T.Group();add(g.tyre,m.black,w);add(g.hub,m.steel,w);return w};
  // the slanted axis: axis > turn > back to upright
  const axis=new T.Group(),pivot=new T.Group(),bars=new T.Group();axis.position.set(0,HEAD[0],HEAD[1]);axis.rotation.x=AX;bars.rotation.x=-AX;axis.add(pivot);pivot.add(bars);shell.add(axis);const fork=new T.Group();fork.position.set(0,-HEAD[0],-HEAD[1]);bars.add(fork);
  add(g.forkPaint,m.paint,fork);add(g.forkMetal,m.steel,fork);add(g.forkDark,m.black,fork);const f=wheel();f.position.set(0,...FRONT);fork.add(f);const still=new T.Group(),r=wheel();r.position.set(0,...REAR);shell.add(still);still.add(r);
  const crank=new T.Group();crank.position.set(0,...BB);shell.add(crank);add(g.crank,m.steel,crank);const pedals={},grips={};
  for(const s of [-1,1]){const q=pedals[s]=new T.Group();q.position.set(s*.118,-s*CR,0);add(g.pedal,m.steel,q);crank.add(q);const h=grips[s]=new T.Object3D();h.position.set(s*g.gx,...g.grip);fork.add(h)}
  let stand=null;if(g.stand)stand=add(g.stand,m.steel,shell);
  return {wheels:[{pivot,wheel:f,front:true,z:.5},{pivot:still,wheel:r,front:false,z:-.5}],ride:{crank,pedals,grips,stand,turn:0}}}
 // the cranks go with the back wheel while he pedals; the pedals stay level
 // the faster he goes, the longer the gear: the legs never go like a sewing machine
 function spin(ride,d,on,u=0){if(on)ride.turn+=d/Math.max(5.1,Math.abs(u)*.58)*Math.PI*2;ride.crank.rotation.x=ride.turn;for(const s of [-1,1])ride.pedals[s].rotation.x=-ride.turn}
 // two bones reach a point; the joint between them looks to the pole
 let q1,q2,v=[];
 function reach(T,A,B,C,to,pole){q1??=new T.Quaternion();q2??=new T.Quaternion();while(v.length<7)v.push(new T.Vector3());const [a,b,dir,side,mid,rest,t]=v;A.updateWorldMatrix(true,false);A.getWorldPosition(a);const sc=A.parent.getWorldScale(t).y,l1=B.position.length()*sc,l2=C.position.length()*sc;dir.copy(to).sub(a);const D=Math.min(dir.length(),(l1+l2)*.998);dir.normalize();side.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize();
  const c=Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D)));mid.copy(dir).multiplyScalar(c).addScaledVector(side,Math.sqrt(1-c*c));   // the way of the upper bone
  A.parent.getWorldQuaternion(q1).invert();A.quaternion.setFromUnitVectors(rest.copy(B.position).normalize(),mid.applyQuaternion(q1));A.updateMatrixWorld(true);B.getWorldPosition(b);mid.copy(to).sub(b).normalize();B.parent.getWorldQuaternion(q1).invert();B.quaternion.setFromUnitVectors(rest.copy(C.position).normalize(),mid.applyQuaternion(q1));B.updateMatrixWorld(true)}
 const can=j=>!!(j&&j.leg1&&j.knee1&&j.foot1&&j.arm1&&j.elbow1&&j.palm1&&j.spine&&j.chest);
 // the back first; hands and feet are put on when the hero is already in his place
 function lean(j,k=1){j.hips.position.x=0;j.hips.rotation.set(.52,0,0);j.spine.rotation.set(.22,0,0);j.chest.rotation.set(.16,0,0);j.neck.rotation.set(-.28,0,0);j.head.rotation.set(-.42,0,0);for(const s of [-1,1])if(j['clav'+s])j['clav'+s].rotation.set(0,0,0)}
 let pole,at,qs,turn;
 function limbs(T,j,o){pole??=new T.Vector3();at??=new T.Vector3();qs??=new T.Quaternion();turn??=new T.Quaternion();o.shell.getWorldQuaternion(qs);for(const s of [-1,1]){
   o.ride.pedals[s].getWorldPosition(at);pole.set(0,.105,-.045).applyQuaternion(qs);at.add(pole);reach(T,j['leg'+s],j['knee'+s],j['foot'+s],at,pole.set(s*.06,.25,1).applyQuaternion(qs));
   j['foot'+s].parent.getWorldQuaternion(turn).invert();j['foot'+s].quaternion.copy(turn).multiply(qs);j['foot'+s].rotateX(.16+.14*Math.sin(o.ride.turn+(s>0?0:Math.PI)));
   o.ride.grips[s].getWorldPosition(at);pole.set(s*.012,.045,-.062).applyQuaternion(qs);at.add(pole);reach(T,j['arm'+s],j['elbow'+s],j['palm'+s],at,pole.set(s*.75,-.75,-.35).applyQuaternion(qs));j['palm'+s].rotation.set(-.25,0,0)}}
 return {build,spin,lean,limbs,can,HIP,R}})();
