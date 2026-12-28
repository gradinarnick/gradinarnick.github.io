// Free-roam mechanics: weighted walking, follow camera, drivable car, stamina, sounds, passers-by.
// Loaded before game.js; game.js calls mechInit(context) and a few short hooks.
// Every placement value that depends on the campus layout.
const MECH_PLACE={
 spawn:[0,24],                                   // hero start, as in reset() of game.js
 cars:{sedan:{x:-11.7,z:35,h:-Math.PI/2},jeep:{x:11.7,z:35,h:Math.PI/2},wagon:{x:-17.900,z:35,h:-Math.PI/2},bus:{x:18.600,z:35,h:Math.PI/2},cross:{x:-24.3,z:35,h:-Math.PI/2},klaus:{x:21.5,z:41.5,h:Math.PI/2},yellow:{x:5.5,z:35,h:Math.PI/2},blue:{x:-5.5,z:35,h:-Math.PI/2},bike:{x:5.02,z:29.46,h:Math.PI/2,lean:-.17},velo1:{x:46.05,z:-98.55,h:Math.PI/2},velo2:{x:46.05,z:-97.75,h:Math.PI/2},velo3:{x:46.05,z:-96.95,h:Math.PI/2}},   // the bicycle leans on the front fence, the red ones stand before McNeil
 bounds:[-2620,1000,-2950,1200],                         // xmin,xmax,zmin,zmax
 fence:{z:29,from:3.1,to:56},                   // fence along z, on both sides of the gate (|x|)
 noCar:[[-5.6,5.6,-6,10.2]],                      // rectangles closed to cars (entrance hall)
 indoor:{x:4,z:6},                               // half sizes of the walkable hall around 0,0
 walkers:[[-44,26.6,34,26.6,3],[-46,11,32,11,2.4],[30,26.6,30,-12,2.4],[-62,-14,42,-14,4],[-22,-14,-22,-75,2.4]]  // x1,z1,x2,z2,width
};
const mechTrees=[];            // [x,z,height,kind], filled by tree() in game.js
let mechDash=null;            // the instruments on the screen, see dash.js
let mechRace=null; // set by race.js while a race goes on
let mechAnim=null,mechApi=null; // mechAnim overrides gait/step/crouch in pose() during free roam only
function mechInit(c){
const {T,scene,$,host,keys,player,vel,mark,shadow,collide,batch,notify,blocked}=c;
const P=MECH_PLACE,inHall=(x,z,m=0)=>Math.abs(x)<P.indoor.x+m&&Math.abs(z)<P.indoor.z+m;
const clamp=T.MathUtils.clamp,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const lerp=(a,b,t)=>a+(b-a)*t,mix=lerp;
mark.rotation.order='YXZ';

// ---------- Sound, all synthesised ----------
let audio=null,engine=null,noiseBuf=null;
function ctxAudio(){
 if(!audio){try{audio=new AudioContext()}catch{return null}
  noiseBuf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
 if(audio.state==='suspended')audio.resume();
 return audio;
}
function burst(freq,gain,length,type='lowpass'){
 if(!audio)return;
 const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),n=audio.currentTime;
 s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(gain,n);g.gain.exponentialRampToValueAtTime(.001,n+length);
 s.connect(f);f.connect(g);g.connect(audio.destination);s.start(n,Math.random()*.6,length+.02);
}
// engines.js computes the loops; here two neighbouring ones are mixed and tuned to the revs
const loops=new Map(),gears=ENGINES.box();let gauge={rpm:0,gear:'N',shift:0,boost:0,red:6000},gasWas=0;
const soundOf=o=>{const k=o.spec.engine||o.spec.shape||'blue';return ENGINES.S[k]?k:'sedan'};
// one loop at a time with a pause between them, so that getting in never makes the picture stop
function loopsOf(a,k,ready){const l=loops.get(k)||[],P=ENGINES.at(k);loops.set(k,l);const step=()=>{if(l.length>=P.length){ready(l);return}const r=P[l.length],d=ENGINES.loop(k,r,22050),b=a.createBuffer(1,d.length,22050);b.copyToChannel(d,0);l.push({r,b});l.length<P.length?setTimeout(step,45):ready(l)};l.length>=P.length?ready(l):setTimeout(step,60)}
// the motor is only a background: at the middle of the slider it is barely heard
const engineVol=()=>phoneCfg.engine===0?0:.13*(phoneCfg.engineVol??1);
// no motor: the chain is quiet, a free wheel ticks when he does not pedal
let tick=0;function bikeTick(o,up,dt){if(phoneCfg.engine===0||up||Math.abs(o.u)<1)return;if((tick+=Math.abs(o.u)*dt)>.24){tick=0;burst(4200,.035*engineVol(),.022,'bandpass')}}
function engineStart(){
 if(car.spec.bike){engineStop();return}
 const a=ctxAudio();if(!a)return;const k=soundOf(car);if(engine){if(engine.k===k)return;engineStop()}
 const out=a.createGain(),filter=a.createBiquadFilter(),cap=a.createDynamicsCompressor();out.gain.value=0;filter.type='lowpass';filter.Q.value=.5;filter.frequency.value=900;cap.threshold.value=-9;cap.ratio.value=8;filter.connect(out);out.connect(cap);cap.connect(a.destination);
 const parts=[];
 const noise=(type,f,Q)=>{const s=a.createBufferSource(),band=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf;s.loop=true;band.type=type;band.frequency.value=f;band.Q.value=Q;g.gain.value=0;s.connect(band);band.connect(g);g.connect(a.destination);s.start();return{s,band,g}};
 const whine=a.createOscillator(),wg=a.createGain();whine.type='sine';wg.gain.value=0;whine.connect(wg);wg.connect(out);whine.start();
 engine={k,out,filter,cap,parts,whine,wg,skid:noise('bandpass',1700,4),road:noise('lowpass',260,.4),intake:noise('bandpass',620,.8)};const own=engine;loopsOf(a,k,l=>{if(engine!==own||parts.length)return;for(const {r,b} of l){const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(filter);s.start(0,Math.random()*b.duration);parts.push({r,s,g})}});burst(420,.10,.32,'bandpass');
}
function engineStop(){if(!engine)return;const e=engine,n=audio.currentTime;engine=null;for(const g of [e.out,e.skid.g,e.road.g,e.intake.g])g.gain.setTargetAtTime(0,n,.05);setTimeout(()=>{for(const p of e.parts)p.s.stop();for(const q of [e.skid,e.road,e.intake]){q.s.stop();q.g.disconnect()}e.whine.stop();e.cap.disconnect()},350)}
function setEngine(on){phoneCfg.engine=on?1:0;phoneSave();const b=$('engineBtn');b.classList.toggle('off',!on)}
function engineTune(speed,throttle,slide,dt=.016){
 if(car.spec.bike){gauge={rpm:0,red:7000,gear:''};if(engine)engineStop();return}
 const k=soundOf(car),S=ENGINES.S[k];gauge=gears.step(k,S.top||car.spec.vmax<40?speed:speed*33.7/car.spec.vmax,throttle,Math.min(.05,dt));if(!engine)return;if(engine.k!==k)engineStart();
 const n=audio.currentTime,vol=engineVol(),u=Math.abs(speed),e=engine,x=gauge.rpm,P=e.parts,set=(p,v,t=.05)=>p.setTargetAtTime(v,n,t);
 if(P.length>1){let i=0;while(i<P.length-2&&x>P[i+1].r)i++;const f=clamp((x-P[i].r)/(P[i+1].r-P[i].r),0,1);
 P.forEach((p,j)=>{set(p.g.gain,j===i?Math.cos(f*Math.PI/2):j===i+1?Math.sin(f*Math.PI/2):0,.04);set(p.s.playbackRate,clamp(x/p.r,.4,2.2),.03)})}
 // an open throttle lets the sharp tones out, a closed one leaves a dull hum; while the gear changes the sound drops
 const load=throttle*(gauge.shift?.15:1);set(e.filter.frequency,(420+x*.42)*(1+load*2.1),.07);
 set(e.out.gain,vol*S.loud*(S.motor?.05+.1*load+.1*Math.min(1,u/20):.13+.17*load+.10*x/S.red),gauge.shift?.03:.08);
 set(e.intake.band.frequency,300+x*.16);set(e.intake.g.gain,vol*.035*S.air/.2*load*x/S.red);
 set(e.road.g.gain,(vol?1:0)*Math.min(.11,u*u*.00016+u*.0009));
 set(e.whine.frequency,S.motor?380+u*62:2300+gauge.boost*5200);set(e.wg.gain,S.motor?(u>.4?.03*load+.012:0):S.turbo?.022*S.turbo*gauge.boost**2:0,.1);
 set(e.skid.g.gain,vol||phoneCfg.engine!==0?clamp((slide-2.5)*.02,0,.11):0);
 if(vol){if(S.turbo&&gasWas>.5&&!throttle&&gauge.boost>.45)burst(2600,.05*vol,.22,'bandpass');if(S.pops&&gasWas>.5&&!throttle&&x>S.red*.55)for(let j=0,m=2+Math.random()*3|0;j<m;j++)setTimeout(()=>engine&&burst(520+Math.random()*500,(.10+Math.random()*.12)*vol,.05+Math.random()*.05,'lowpass'),90+j*75+Math.random()*60)}
 gasWas=throttle;
}
addEventListener('blur',()=>{if(audio)audio.suspend()});addEventListener('focus',()=>{if(audio)audio.resume()});
document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume()});
for(const n of ['keydown','pointerdown'])addEventListener(n,()=>ctxAudio());

// ---------- Solids derived from the world, so new campus boxes are picked up automatically ----------
const solids=[];
for(const list of batch.values())for(const m of list){
 const e=m.elements,hx=.5*(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8])),hy=.5*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9])),hz=.5*(Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10]));
 if(e[13]+hy>.2&&e[13]-hy<1.3&&Math.max(hx,hz)<30)solids.push([e[12]-hx,e[12]+hx,e[14]-hz,e[14]+hz]);
}
const signs=[];
for(const o of scene.children){const p=o.geometry?.parameters;  // low standing signs
 if(o.geometry?.type==='PlaneGeometry'&&p.width>3&&p.width<12&&o.position.y<2&&o.position.y>.5&&Math.abs(o.rotation.x)<.1)
  {solids.push([o.position.x-p.width/2,o.position.x+p.width/2,o.position.z-.12,o.position.z+.12]);signs.push({mesh:o,a:o.position.x-p.width/2,b:o.position.x+p.width/2,z:o.position.z});}}
const carSolids=solids.concat(collide,P.noCar);
const trunks=mechTrees.filter(t=>t[2]>=3).map(([x,z,h,i])=>({x,z,h,r:.26,crown:Math.min(1.7,h*[.32,.60,.83][i]*.3)}));

// ---------- Cars (original designs) ----------
const paintMat=(color,extra)=>new T.MeshPhysicalMaterial({color,roughness:.34,metalness:.35,clearcoat:1,clearcoatRoughness:.09,...extra});
const skyMap=(()=>{const n=document.createElement('canvas');n.width=256;n.height=128;const g=n.getContext('2d'),a=g.createLinearGradient(0,0,0,128);
 a.addColorStop(0,'#6f9fca');a.addColorStop(.46,'#f4ead6');a.addColorStop(.52,'#8d8a76');a.addColorStop(1,'#3b3f34');g.fillStyle=a;g.fillRect(0,0,256,128);
 g.fillStyle='#fff';g.fillRect(30,28,48,9);g.fillRect(160,20,34,7);
 const t=new T.CanvasTexture(n);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;return t})();
const glass=new T.MeshStandardMaterial({color:'#1b2a33',roughness:.12,metalness:.5,envMap:skyMap,envMapIntensity:.8}),
 clearGlass=new T.MeshStandardMaterial({color:'#9fc4d6',roughness:.05,metalness:.3,envMap:skyMap,transparent:true,opacity:.24,depthWrite:false}),
 rubber=new T.MeshStandardMaterial({color:'#17181a',roughness:.95}),black=Object.assign(new T.MeshStandardMaterial({color:'#24262a',roughness:.6}),{userData:{dry:true}}),
 steel=new T.MeshStandardMaterial({color:'#b9bdc2',roughness:.3,metalness:.7,envMap:skyMap,envMapIntensity:.6}),ivory=new T.MeshStandardMaterial({color:'#efe6d2',roughness:.55}),
 cloth=new T.MeshStandardMaterial({color:'#565b63',roughness:1}),
 lampF=new T.MeshStandardMaterial({color:'#fff6d6',emissive:'#ffe9a8',emissiveIntensity:.55}),lampR=new T.MeshStandardMaterial({color:'#8d1712',emissive:'#ff2414',emissiveIntensity:.22}),
 amber=new T.MeshStandardMaterial({color:'#e8761a',emissive:'#ff7a10',emissiveIntensity:.2});
function part(g,m,x,y,z,parent){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
const box=(w,h,d,m,x,y,z,parent)=>part(new T.BoxGeometry(w,h,d),m,x,y,z,parent);
function profile(parent,points,width,m,bevel=.05){  // side outline [z,y] extruded across the car
 const s=new T.Shape();points(s);const g=new T.ExtrudeGeometry(s,{depth:width-bevel*2,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:14});
 g.rotateY(-Math.PI/2);g.translate(width/2-bevel,0,0);return part(g,m,0,0,0,parent);
}
function plates(parent,text,front,fy,rear,ry){
 const n=document.createElement('canvas');n.width=256;n.height=64;const g=n.getContext('2d');g.fillStyle='#f4f1e6';g.fillRect(0,0,256,64);g.fillStyle='#17191c';g.font='bold 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,34);
 const t=new T.CanvasTexture(n);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t});
 part(new T.PlaneGeometry(.52,.13),m,0,fy,front,parent);part(new T.PlaneGeometry(.52,.13),m,0,ry,rear,parent).rotation.y=Math.PI;
}
function nameplate(parent,text,x,y,z){  // plain spaced lettering on the tailgate, no emblem
 const n=document.createElement('canvas');n.width=256;n.height=48;const g=n.getContext('2d');g.fillStyle='#eef1f6';g.font='600 30px system-ui';g.textAlign='center';g.textBaseline='middle';
 [...text].forEach((ch,i)=>g.fillText(ch,128+(i-(text.length-1)/2)*34,25));
 const t=new T.CanvasTexture(n);t.colorSpace=T.SRGBColorSpace;
 part(new T.PlaneGeometry(.56,.105),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z,parent).rotation.y=Math.PI;
}
// Smooth panels: a surface lofted through cross sections. A section runs from the bottom centre round the side to the top centre.
function curveAt(pts,t){  // Catmull-Rom through pts, t in control-point units
 const n=pts.length-1,i=Math.min(n-1,Math.max(0,Math.floor(t))),f=t-i,p=k=>pts[Math.max(0,Math.min(n,k))];
 return p(i).map((_,d)=>{const a=p(i-1)[d],b=p(i)[d],c=p(i+1)[d],e=p(i+2)[d];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-e)*f*f+(3*b-a-3*c+e)*f*f*f)});
}
function track(stations,z){  // smooth, overshoot-free interpolation of station values along the car
 let i=0;while(i<stations.length-2&&z>stations[i+1][0])i++;
 const a=stations[i],b=stations[i+1],h=b[0]-a[0],t=Math.max(0,Math.min(1,(z-a[0])/h));
 const slope=(k,d)=>{const p=stations[k-1],q=stations[k],r=stations[k+1];if(!p||!r)return ((r||q)[d]-(p||q)[d])/((r||q)[0]-(p||q)[0]);
  const m=(q[d]-p[d])/(q[0]-p[0]),n=(r[d]-q[d])/(r[0]-q[0]);return m*n<=0?0:2*m*n/(m+n)};
 return a.map((v,d)=>d?(2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*h*slope(i,d)+(-2*t**3+3*t*t)*b[d]+(t**3-t*t)*h*slope(i+1,d):z);
}
function loft(parent,section,z0,z1,mats,pick,steps=80,fine=4,caps=true){
 const P=[],faces=mats.map(()=>[]),n=(section(z0).length-1)*fine+1;
 for(const side of [1,-1]){
  const base=P.length/3;
  for(let i=0;i<=steps;i++){const z=z0+(z1-z0)*i/steps,pts=section(z);for(let k=0;k<n;k++){const [x,y]=curveAt(pts,k/fine);P.push(side*Math.max(0,x),y,z);}}
  for(let i=0;i<steps;i++)for(let k=0;k<n-1;k++){
   const a=base+i*n+k,b=a+1,d=a+n,e=d+1,f=faces[pick(z0+(z1-z0)*(i+.5)/steps,(k+.5)/fine,side)];
   side>0?f.push(a,b,d,b,e,d):f.push(a,d,b,b,d,e);
  }
 }
 if(caps)for(const [z,dir] of [[z0,-1],[z1,1]]){  // close nose and tail
  const pts=section(z),ring=[];
  for(let k=0;k<n;k++){const [x,y]=curveAt(pts,k/fine);ring.push([Math.max(0,x),y]);}
  for(let k=n-2;k>0;k--)ring.push([-ring[k][0],ring[k][1]]);
  const first=P.length/3,cy=(pts[0][1]+pts.at(-1)[1])/2;P.push(0,cy,z+dir*.035);
  for(const [x,y] of ring)P.push(x,y,z);
  ring.forEach((_,i)=>{const a=first+1+i,b=first+1+(i+1)%ring.length;dir>0?faces[0].push(first,a,b):faces[0].push(first,b,a)});
 }
 const g=new T.BufferGeometry(),idx=[];faces.forEach((f,i)=>{if(f.length)g.addGroup(idx.length,f.length,i);for(const v of f)idx.push(v)});
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(idx);g.computeVertexNormals();
 const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(P[i*3]===0){const y=N.getY(i),z=N.getZ(i),l=Math.hypot(y,z)||1;N.setXYZ(i,0,y/l,z/l);}
 return part(g,mats,0,0,0,parent);
}
function tube(parent,points,r,m){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return part(new T.TubeGeometry(c,points.length*5,r,6),m,0,0,0,parent);}

let studioCache=null;
function studioSky(){
 if(studioCache)return studioCache;
 const W=256,H=128,d=new Uint16Array(W*H*4),half=T.DataUtils.toHalfFloat,g=(x,w)=>Math.exp(-((x/w)**2));
 for(let j=0;j<H;j++){const e=(j/(H-1)-.5)*Math.PI;for(let i=0;i<W;i++){
  const a=i/W*Math.PI*2,up=Math.max(0,e);
  const floor=mix(.55,.14,Math.min(1,-e*2));  // lit paving near the horizon
  let c=e<0?[floor*1.02,floor,floor*.94]:[mix(.55,.12,Math.min(1,up)),mix(.68,.22,Math.min(1,up)),mix(.9,.55,Math.min(1,up))];
  const light=2.3*g(e-.02,.11)+1.7*g(e-.48,.12)*(.75+.25*Math.sin(a*3))+6*g(e-.95,.09)*g(Math.sin(a*2),.6);
  const k=4*(j*W+i);for(let n=0;n<3;n++)d[k+n]=half(c[n]+light*[1,.99,.97][n]);d[k+3]=half(1);
 }}
 const t=new T.DataTexture(d,W,H,T.RGBAFormat,T.HalfFloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return studioCache=t;
}
// Blue family hybrid «Альфа-Братва», modelled after the players' own drawing of the car. Driver on the right (local -x).
// Side outline stations: z, half width, underside, waist/bonnet edge, crown in the middle.
const BLUE_HULL=[[-2.26,.70,.45,1.08,.02],[-2.20,.83,.35,1.17,.02],[-2.02,.905,.28,1.24,.02],[-1.6,.945,.27,1.27,.02],[-1.0,.95,.29,1.235,.02],[0,.95,.28,1.19,.02],[1.0,.945,.29,1.15,.02],[1.45,.935,.29,1.11,.065],[1.78,.91,.29,1.03,.085],[2.04,.85,.28,.93,.07],[2.21,.75,.30,.80,.05],[2.30,.60,.36,.64,.03]];
// z, roof height, roof half width: one arc from the tail over the roof into the windscreen
const BLUE_CAB=[[-2.10,1.26,.80],[-2.0,1.45,.76],[-1.86,1.62,.72],[-1.6,1.70,.70],[-1.08,1.765,.71],[-.3,1.815,.72],[.34,1.78,.71],[.74,1.70,.71],[1.1,1.56,.73],[1.4,1.39,.77],[1.70,1.17,.84]];
// side windows as z,y outlines
const BLUE_GLASS={front:[[-.21,1.70],[.08,1.69],[.36,1.61],[.70,1.43],[1.13,1.185],[.45,1.19],[-.21,1.215]],
 middle:[[-1.07,1.70],[-.31,1.715],[-.34,1.22],[-1.17,1.255]],
 rear:[[-1.18,1.69],[-1.28,1.26],[-1.56,1.28],[-1.74,1.33],[-1.80,1.43],[-1.68,1.55],[-1.46,1.645]]};
function inside(poly,z,y){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&z<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;}
function blueBody(shell,hue=['#123a86','#1b4fa6']){
 const studioMap=studioSky();
 const paint=paintMat(hue[0],{metalness:.6,roughness:.26,clearcoatRoughness:.035,emissive:hue[2]||'#020a20',emissiveIntensity:.4,envMap:studioMap,envMapIntensity:.85}),
  crease=paintMat(hue[1],{metalness:.6,roughness:.2,clearcoatRoughness:.035,emissive:hue[2]||'#03102e',emissiveIntensity:.4,envMap:studioMap,envMapIntensity:1.05}),
  tint=new T.MeshStandardMaterial({color:'#070c14',roughness:.05,metalness:.6,envMap:studioMap,transparent:true,opacity:.5,depthWrite:false}),
  gloss=new T.MeshStandardMaterial({color:'#07090d',roughness:.12,metalness:.5,envMap:studioMap}),
  gap=new T.MeshStandardMaterial({color:'#04060c',roughness:.9}),
  white=new T.MeshBasicMaterial({color:'#f4f8ff'}),red=new T.MeshStandardMaterial({color:'#a50f10',emissive:'#ff1a12',emissiveIntensity:.6,roughness:.25}),
  pbox=(w,h,d,m,x,y,z)=>box(w,h,d,m,x,y,z,shell);
 const hull=z=>{const [,w,b,t,crown]=track(BLUE_HULL,z);
  let arch=b;for(const a of [1.28,-1.52]){const q=.465**2-(z-a)**2;if(q>0)arch=Math.max(arch,.385+Math.sqrt(q));}
  const up=y=>Math.max(arch,y),mid=(arch+t)/2;
  return [[0,arch],[w*.9,arch],[w*.962,up(arch+.1)],[w*.995,up(mid)],[w,up(t-.16)],[w*.93,up(t-.035)],[w*.8,up(t)],[0,up(t)+crown]];
 };
 loft(shell,hull,-2.26,2.30,[paint,black,new T.MeshBasicMaterial({visible:false})],(z,t)=>t>5.55&&z<1.42&&z>-1.95?2:t<.9||(t>5.25&&z<1.52&&z>-2.0)?1:0,150);
 for(const z of [1.28,-1.52])for(const s of [-1,1])part(new T.CircleGeometry(.48,32,0,Math.PI),black,s*.6,.385,z,shell).rotation.y=s*Math.PI/2;
 const cab=z=>{const [,top,rw]=track(BLUE_CAB,z),[,w,,waist]=track(BLUE_HULL,z),y0=waist-.035,h=Math.max(.02,top-y0),bw=w*.928;
  return [[bw,y0],[mix(bw,rw,.42),y0+h*.5],[rw*1.01,y0+h*.86],[rw*.89,y0+h*.972],[rw*.45,y0+h],[0,y0+h+.012]];
 };
 const pillar=z=>mix(2.15,.12,Math.max(0,Math.min(1,(z-.52)/1.18)));
 // 0 paint, 1 clear glass, 2 dark glass
 loft(shell,cab,-2.10,1.70,[paint,clearGlass,tint],(z,t)=>{
  if(z<-1.84)return t>2.3&&z>-2.07?2:0;          // hatch window
  if(z>.52&&t>pillar(z))return 1;                // windscreen above the A pillars
  if(t>2.15)return 0;                            // painted roof
  const y=curveAt(cab(z),t)[1];
  return inside(BLUE_GLASS.front,z,y)?1:inside(BLUE_GLASS.middle,z,y)||inside(BLUE_GLASS.rear,z,y)?2:0;
 },220,12,false);
 // the lining: the same shells seen from within, or the sky shows through the roof and the grass through the doors
 {const inner=new T.MeshStandardMaterial({color:'#b9b4aa',roughness:.95,side:T.BackSide}),dark=new T.MeshStandardMaterial({color:'#24272c',roughness:.95,side:T.BackSide}),none=new T.MeshBasicMaterial({visible:false});
  shell.children.filter(q=>Array.isArray(q.material)).slice(0,2).forEach((q,i)=>{const m=new T.Mesh(q.geometry,q.material.map(v=>v===clearGlass||v===tint||v.visible===false?none:i?inner:dark));m.castShadow=false;shell.add(m)})}
 // point on a lofted surface at height y
 const at=(section,t0,t1)=>(z,y,side,out=0)=>{const pts=section(z);let a=t0,b=t1;for(let i=0;i<22;i++){const m=(a+b)/2;if(curveAt(pts,m)[1]<y)a=m;else b=m;}
  const [x,py]=curveAt(pts,(a+b)/2);return [side*(x+out),py,z];};
 const low=at(hull,1.4,5.6),high=at(cab,0,3.4),on=(z,t,side,out=.006)=>{const [x,y]=curveAt(cab(z),t);return [side*(x+out),y,z]};
 const path=(fn,list,s,out)=>{const r=[];for(let i=0;i<list.length-1;i++){const [a,b]=list[i],[c,d]=list[i+1];for(let k=0;k<(i===list.length-2?5:4);k++)r.push(fn(a+(c-a)*k/4,b+(d-b)*k/4,s,out));}return r;};
 const line=(points,r,m)=>{const c=new T.CurvePath();for(let i=0;i<points.length-1;i++)c.add(new T.LineCurve3(new T.Vector3(...points[i]),new T.Vector3(...points[i+1])));return part(new T.TubeGeometry(c,points.length*3,r,6),m,0,0,0,shell);};
 for(const s of [-1,1]){
  // black window frames
  for(const poly of Object.values(BLUE_GLASS))line(path(high,[...poly,poly[0]],s,.004),.017,gloss);
  line(path(high,[[.76,1.19],[.74,1.40]],s,.006),.02,gloss);                       // quarter-light divider
  line(path(high,[[-.27,1.20],[-.27,1.71]],s,.004),.042,gloss);                    // B pillar
  line(path(high,[[-1.22,1.25],[-1.12,1.70]],s,.004),.03,gloss);                   // C pillar
  tube(shell,[1.70,1.55,1.38,1.2,1.0,.8,.65,.52].map(z=>on(z,pillar(z),s,.004)),.036,paint); // A pillar
  tube(shell,[.52,.1,-.4,-.9,-1.4,-1.84].map(z=>on(z,2.2,s)),.022,paint);          // roof edge
  // from within the pillars, the edge of the roof and the line of the doors are trimmed, no paint and no holes between them
  {const trim=new T.MeshStandardMaterial({color:'#b9b4aa',roughness:.95}),sill=new T.MeshStandardMaterial({color:'#2b2e33',roughness:.9});
   tube(shell,[1.55,1.38,1.2,1.0,.8,.65,.52,.40].map(z=>on(z,Math.max(pillar(Math.max(z,.52)),0),s,-.030)),.055,trim);
   tube(shell,[.66,.52,.40,.1,-.4,-.9,-1.4,-1.7].map((z,i)=>on(z,i<1?pillar(z):2.2,s,-.030)),.042,trim);
   line(path(high,[[-.27,1.20],[-.27,1.71]],s,-.05),.045,trim);line(path(high,[[-1.22,1.25],[-1.12,1.70]],s,-.05),.045,trim);
   line(path(high,[[.80,1.17],[-1.30,1.19]],s,-.04),.06,sill)}
  // shoulder line and the long falling crease
  line(path(low,[[-1.95,1.09],[-1.2,1.045],[0,1.01],[1.0,.99],[1.45,.95],[1.62,.91]],s,-.001),.011,crease);
  tube(shell,Array.from({length:25},(_,i)=>{const u=i/24;return low(mix(-1.2,.78,u),mix(.955,.45,u)-.05*Math.sin(Math.PI*u),s,.001)}),.012,crease);
  line(path(low,[[-1.0,.44],[.0,.43],[.76,.44]],s,0),.01,crease);                  // sill
  // door gaps
  line(path(low,[[.82,1.13],[.84,.8],[.80,.36]],s,.001),.0045,gap);
  line(path(low,[[-.28,1.17],[-.28,.34]],s,.001),.0045,gap);
  line(path(low,[[-1.40,1.22],[-1.39,.92],[-1.18,.74],[-1.03,.55],[-1.0,.36]],s,.001),.0045,gap);
  line(path(low,[[-1.0,.36],[0,.345],[.80,.36]],s,.001),.0045,gap);
  // flush handles
  for(const [z,y] of [[-1.15,1.065],[-.09,1.035]]){const h=part(new T.CapsuleGeometry(.02,.2,4,10),crease,...low(z,y,s,.002),shell);h.rotation.x=Math.PI/2;h.scale.x=.35;}
  // mirror with a light strip
  const m=part(new T.SphereGeometry(.1,20,14),paint,s*1.055,1.27,.64,shell);m.scale.set(1.45,.9,1.15);
  tube(shell,[[s*.9,1.19,.72],[s*.99,1.23,.68]],.026,gloss);
  tube(shell,[[s*.99,1.245,.715],[s*1.08,1.25,.725],[s*1.17,1.265,.68]],.01,white);
  part(new T.CircleGeometry(.085,18),steel,s*1.06,1.27,.523,shell).rotation.y=Math.PI;
  // front lamps: slim dark blocks with two white bars
  const lamp=(dy,out,fwd)=>[[1.80,.915],[1.93,.89],[2.06,.85],[2.17,.80]].map(([z,y])=>{const [x,py,pz]=low(z,y+dy,s,out);return [x,py,pz+fwd]}).concat([[s*.42,.76+dy,2.28+fwd],[s*.3,.755+dy,2.30+fwd]]);
  tube(shell,lamp(0,.004,0),.052,gloss);tube(shell,lamp(.019,.05,.028),.0095,white);tube(shell,lamp(-.019,.05,.028),.0095,white);
  // sharp fin at each bumper corner
  tube(shell,[low(1.84,.36,s,.004),low(2.02,.40,s,.012),low(2.16,.50,s,.016),low(2.22,.64,s,.008)],.022,crease);
  // thin red rear lamps wrapping round the corner
  const back=[low(-1.68,1.16,s,.008),low(-1.9,1.165,s,.014),low(-2.08,1.16,s,.016),low(-2.2,1.13,s,.014),[s*.66,1.11,-2.295],[s*.28,1.11,-2.31]];
  tube(shell,back,.028,gloss);tube(shell,back.map(([x,y,z])=>[x*1.012,y+.008,z-.012]),.013,red);
 }
 tube(shell,[[-.3,1.118,-2.322],[0,1.118,-2.325],[.3,1.118,-2.322]],.012,red);
 // wide low intake, front and rear bumpers
 const intake=part(new T.CapsuleGeometry(.1,.9,6,16),gloss,0,.43,2.27,shell);intake.rotation.z=Math.PI/2;intake.scale.z=.55;
 for(const y of [.39,.435,.48])tube(shell,[[-.5,y,2.33],[0,y,2.342],[.5,y,2.33]],.006,gap);
 tube(shell,[[-.62,.33,2.27],[0,.31,2.34],[.62,.33,2.27]],.022,paint);
 pbox(1.42,.14,.1,gloss,0,.47,-2.26);pbox(1.3,.14,3.8,black,0,.31,0);
 // four-point star emblem, nose and tailgate
 const star=new T.Shape();[[0,.085],[.016,.018],[.052,0],[.016,-.018],[0,-.085],[-.016,-.018],[-.052,0],[-.016,.018]].forEach(([x,y],i)=>i?star.lineTo(x,y):star.moveTo(x,y));
 const badge=new T.ExtrudeGeometry(star,{depth:.012,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1});
 const top=z=>{const r=track(BLUE_HULL,z);return r[3]+r[4]},nz=2.13,rise=(top(nz-.03)-top(nz+.03))/.06;  // lies flat on the nose
 const nose=part(badge,steel,0,top(nz)+.004,nz,shell);nose.rotation.x=-Math.atan2(1,rise);nose.scale.set(1.25,1.25,1);
 part(badge,steel,0,.995,-2.312,shell).rotation.y=Math.PI;
 // roof spoiler with a brake light, shark-fin antenna
 profile(shell,s=>{s.moveTo(-1.58,1.735);s.quadraticCurveTo(-1.82,1.725,-2.02,1.665);s.lineTo(-1.99,1.625);s.quadraticCurveTo(-1.82,1.655,-1.62,1.68);s.closePath();},1.34,paint,.016);
 pbox(.36,.022,.02,red,0,1.645,-2.015);
 profile(shell,s=>{s.moveTo(-1.34,1.73);s.quadraticCurveTo(-1.47,1.80,-1.66,1.835);s.lineTo(-1.60,1.775);s.lineTo(-1.62,1.72);s.closePath();},.07,paint,.018);
 tube(shell,[[-.6,1.19,1.56],[0,1.21,1.63],[.6,1.19,1.56]],.014,black);       // wipers' tray
 // interior: dashboard, screen, seats, wheel
 profile(shell,s=>{s.moveTo(1.45,1.14);s.lineTo(.80,1.25);s.quadraticCurveTo(.70,1.24,.70,1.13);s.closePath();},1.5,black,.02);
 pbox(.34,.13,.03,new T.MeshBasicMaterial({color:'#101c24'}),0,1.25,.69);
 pbox(1.72,.78,.04,black,0,.76,1.36);pbox(.24,.30,1.15,gloss,0,.55,.22);pbox(.10,.035,.10,crease,0,.72,.34);for(const s of [-1,1])pbox(.05,.05,.62,gloss,s*.86,.98,.30);   // the wall before the feet, the tunnel, the armrests
 for(const [x,z] of [[-.43,-.24],[.43,-.24],[-.43,-1.34],[.43,-1.34]]){
  const seat=part(new T.CapsuleGeometry(.14,.28,4,12),cloth,x,1.29,z,shell);seat.rotation.x=-.12;seat.scale.set(1.5,1,.45);
  part(new T.SphereGeometry(.1,14,10),cloth,x,1.60,z-.07,shell).scale.set(1.1,.85,.55);
  const low=part(new T.CapsuleGeometry(.14,.30,4,12),cloth,x,.98,z+.045,shell);low.rotation.x=-.12;low.scale.set(1.6,1,.5);const cushion=part(new T.CapsuleGeometry(.12,.24,4,12),cloth,x,.665,z+.30,shell);cushion.rotation.x=Math.PI/2-.08;cushion.scale.set(1.9,1,.6);box(.40,.20,.36,black,x,.50,z+.28,shell);
 }
 const column=new T.Group();column.position.set(-.43,1.24,.5);column.rotation.x=.42;shell.add(column);
 const wheel=new T.Group();column.add(wheel);
 part(new T.TorusGeometry(.165,.025,8,28),black,0,0,0,wheel);box(.31,.035,.02,black,0,0,0,wheel);box(.035,.165,.02,black,0,-.08,0,wheel);
 plates(shell,'ЗК 217',2.378,.43,-2.32,.66);
 nameplate(shell,'БРАТВА',0,.855,-2.315);
 // right front door: the same surface as the body, hinged at its front edge
 const door=new T.Group();door.position.set(-.945,0,.82);shell.add(door);
 const leaf=new T.Group();leaf.position.set(.945,0,-.82);door.add(leaf);
 const N=16,DP=[],DI=[];
 for(let i=0;i<=N;i++){const z=-.27+1.08*i/N;for(let k=0;k<=12;k++)DP.push(...low(z,.37+k*.77/12,-1,.003));}
 for(let i=0;i<N;i++)for(let k=0;k<12;k++){const a=i*13+k;DI.push(a,a+13,a+1,a+1,a+13,a+14);}
 const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(DP,3));dg.setIndex(DI);dg.computeVertexNormals();
 part(dg,paint,0,0,0,leaf);
 const grip=part(new T.CapsuleGeometry(.02,.2,4,10),crease,...low(-.09,1.035,-1,.006),leaf);grip.rotation.x=Math.PI/2;grip.scale.x=.35;
 return {door,wheel};
}
// Six two-tone turbine blades with the star in the hub.
function turbineWheel(wheel,s,r){
 const silver=new T.MeshStandardMaterial({color:'#e3e6ea',roughness:.3,metalness:.4,emissive:'#44464a',side:T.DoubleSide});
 part(new T.CylinderGeometry(r,r,.27,32),rubber,0,0,0,wheel).rotation.z=Math.PI/2;
 part(new T.CylinderGeometry(r*.82,r*.82,.278,32),black,0,0,0,wheel).rotation.z=Math.PI/2;
 part(new T.TorusGeometry(r*.80,.012,8,40),silver,s*.142,0,0,wheel).rotation.y=Math.PI/2;
 const R=r*.79,shape=new T.Shape(),P=(q,a)=>[q*Math.cos(a),q*Math.sin(a)];
 shape.moveTo(...P(R*.22,0));shape.quadraticCurveTo(...P(R*.66,0),...P(R,.42));shape.absarc(0,0,R,.42,.98,false);shape.quadraticCurveTo(...P(R*.56,.6),...P(R*.22,.45));shape.closePath();
 const blade=new T.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false});
 for(let k=0;k<6;k++){const g=new T.Group();g.rotation.x=k*Math.PI/3*s;wheel.add(g);part(blade,silver,s*.141-.006,0,0,g).rotation.y=s*Math.PI/2;}
 part(new T.CylinderGeometry(r*.17,r*.17,.03,24),black,s*.152,0,0,wheel).rotation.z=Math.PI/2;
 const star=new T.Shape();[[0,.045],[.011,.011],[.045,0],[.011,-.011],[0,-.045],[-.011,-.011],[-.045,0],[-.011,.011]].forEach(([x,y],i)=>i?star.lineTo(x,y):star.moveTo(x,y));
 part(new T.ShapeGeometry(star),silver,s*.17,0,0,wheel).rotation.y=s*Math.PI/2;
}
const SPECS={
 yellow:{title:'Шмель',shape:'yellow',paint:'#e0a010',color:'#ffc23b',side:1,half:2.24,wheelbase:2.72,axles:CARS.K.yellow.axles,r:CARS.K.yellow.r,drive:5.2,vmax:33.7,brake:15,reverse:6,grip:11,lat:14,low:.6,high:.17,roll:.0075,yaw:9},
 blue:{title:'Альфа-Братва',build:shell=>blueBody(shell),color:'#4d8dff',side:-1,half:2.34,wheelbase:2.8,axles:[1.28,-1.52],r:.385,drive:4.7,vmax:33.7,brake:14,reverse:6,grip:12,lat:13.5,low:.55,high:.15,roll:.0095,yaw:7,hybrid:true,seated:true}
};
SPECS.white={...SPECS.blue,title:'Альфа белая',build:shell=>blueBody(shell,['#cfd4da','#eef1f4','#101214']),color:'#ffffff'};
SPECS.bike={title:'Велосипед Клауса',bike:true,shape:'bike',build:null,color:'#17408c',seated:true,side:1,half:.86,wide:.3,rad:.34,wheelbase:1,axles:[],r:BIKE.R,drive:5.2,vmax:24.4,brake:9.5,reverse:1.1,grip:16,lat:8.6,low:.95,high:.3,roll:0,yaw:8};
['Шоссейный','Горный','Дорожный'].forEach((title,i)=>SPECS['bike'+(i+1)]={...SPECS.bike,title,bikeV:i+1});   // the bicycle every player chooses for himself
for(const n of [1,2,3])SPECS['velo'+n]={...SPECS.bike,title:'Красный велосипед',bikeV:4,color:'#c4161c'};   // the stand before McNeil, anybody may take one (velo.js)
SPECS.dark={...SPECS.blue,title:'Альфа чёрная',build:shell=>blueBody(shell,['#17191e','#30333b','#040506']),color:'#8f97a3'};
// bodies from cars.js: the colour of the paint is the colour of the instance
const needleGeo=new T.BoxGeometry(.0035,.034,.002).translate(0,.013,0),needleM=new T.MeshBasicMaterial({color:'#ff5a4a'});const dialMs={};
function dials(shell,k){  // two round instruments with moving needles behind the steering wheel
 const big=k==='cross'||!!CARS.K[k]?.fast;let dialM=dialMs[big];if(!dialM){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#0a0c0f';g.fillRect(0,0,512,256);for(const [x,n,step,red] of [[128,10,1,7],[384,9,big?35:30,999]]){g.strokeStyle='#2b3038';g.lineWidth=3;g.beginPath();g.arc(x,128,112,0,7);g.stroke();for(let i=0;i<n;i++)for(let j=0;j<(i<n-1?4:1);j++){const a=(-225+270*(i+j/4)/(n-1))*Math.PI/180,q=j?100:92;g.strokeStyle=i+j/4>=red?'#ff5a4a':'#f1f3f5';g.lineWidth=j?2.5:6;g.beginPath();g.moveTo(x+Math.cos(a)*q,128+Math.sin(a)*q);g.lineTo(x+Math.cos(a)*108,128+Math.sin(a)*108);g.stroke();if(!j){g.fillStyle='#f1f3f5';g.font='600 21px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i*step,x+Math.cos(a)*72,128+Math.sin(a)*72)}}g.fillStyle='#8d96a1';g.font='500 15px sans-serif';g.fillText(red>99?'км/ч':'x1000',x,182)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;dialM=dialMs[big]=new T.MeshBasicMaterial({map:t})}
 const d=CARS.dashOf(k),g=new T.Group();g.position.set(d.x,d.y+.028,d.z-.052);g.rotation.set(.16,Math.PI,0,'YXZ');shell.add(g);part(new T.PlaneGeometry(.23,.115),dialM,0,0,0,g);
 const N=[-1,1].map(s=>{const n=part(needleGeo,needleM,s*.0575,0,.004,g);n.castShadow=false;return n});N.top=big?280:240;return N;
}
function helmOf(shell,k){const d=CARS.dashOf(k),[x,y,z]=CARS.SEAT[k],column=new T.Group();column.position.set(d.x,y+.43,z+.50);column.rotation.x=.42;shell.add(column);part(new T.CylinderGeometry(.03,.035,.2,10),black,0,0,.1,column).rotation.x=Math.PI/2;
 const w=new T.Group();column.add(w);part(new T.TorusGeometry(.172,.017,8,28),rubber,0,0,0,w);part(new T.CylinderGeometry(.052,.058,.03,16),black,0,0,0,w).rotation.x=Math.PI/2;for(const [a,l] of [[0,.13],[Math.PI,.13],[-Math.PI/2,.13]]){const s=box(l,.03,.014,black,Math.cos(a)*.105,Math.sin(a)*.105,0,w);s.rotation.z=a}return w}
const shapeCar=(k,hex)=>shell=>{const o=new T.InstancedMesh(k==='klaus'?CARS.klaus(PHONE,SPECS[k].paint).rest:CARS.full(k,PHONE),CARS.material(),1);if(k==='klaus'){const q=CARS.klaus(PHONE,SPECS[k].paint),w=new T.Mesh(q.skin,q.mat);w.castShadow=w.receiveShadow=true;w.position.y=-.016;shell.add(w)}o.setMatrixAt(0,new T.Matrix4());o.setColorAt(0,new T.Color(CARS.tint(k,hex||SPECS[k].paint||'#8d9296')));o.castShadow=o.receiveShadow=true;o.position.y=-.016;shell.add(o);
 const p=new T.Mesh(k==='klaus'?CARS.klaus(PHONE,SPECS[k].paint).pane:CARS.glass(k,PHONE),CARS.glassMat(k));p.position.y=-.016;p.renderOrder=3;shell.add(p);CARS.pops(shell,k,hex||SPECS[k].paint);return {wheel:helmOf(shell,k),needles:dials(shell,k)}},
 common={build:null,side:-1,r:.37,wheelbase:2.8,grip:12,lat:13.5,low:.55,high:.15,roll:.0095,yaw:7.5,color:'#dfe4e8',drive:4.4,vmax:33.7,brake:14,reverse:6};
Object.assign(SPECS,{sedan:{...common,title:'Седан',half:2.2,axles:[1.33,-1.4]},wagon:{...common,title:'Универсал',half:2.22,axles:[1.33,-1.42],drive:4.3},cross:{...common,title:'ЗУРУС',half:2.4,axles:[1.47,-1.47],wheelbase:2.94,drive:8.8,vmax:70.4,brake:19,grip:12,lat:14,roll:.0085,yaw:8,color:'#aeb6c0'},jeep:{...common,title:'Внедорожник',half:2.02,axles:[1.16,-1.2],wheelbase:2.4,drive:4.3,vmax:33.5,roll:.013},
 van:{...common,title:'Фургон',half:2.6,axles:[1.73,-1.8],wheelbase:3.5,drive:3.6,vmax:33.4,brake:12,yaw:5.5,roll:.013},bus:{...common,title:'Микроавтобус',half:2.6,axles:[1.68,-1.8],wheelbase:3.5,drive:3.6,vmax:33.4,brake:12,yaw:5.5,roll:.013}});
const KINDS=['blue','yellow','cross','sedan','wagon','jeep','van','bus',...CARS.NEW],HOME=['yellow','blue','sedan','jeep','wagon','bus','cross','klaus','bike','velo1','velo2','velo3'];
for(const k of CARS.NEW){const D=CARS.K[k],big=D.half>2.5;SPECS[k]={...common,title:D.title,wheelbase:D.axles[0]-D.axles[1],engine:D.engine||'sedan',paint:CARS.COLOR[k],...({bison:{drive:6.4,vmax:46,grip:9},bull:{drive:6.9,vmax:48,grip:8.6},comet:{drive:9.6,vmax:66,brake:20,lat:15},wedge:{drive:7.4,vmax:56,brake:17,lat:14},slide:{drive:6,vmax:45,grip:10},rally:{drive:6.4,vmax:42,lat:14.5},rod:{drive:6.2,vmax:41,grip:9},fins:{drive:3.9,vmax:36,roll:.014,yaw:6},pick:{drive:3.7,vmax:33,roll:.013},bug:{drive:3.4,vmax:30},lada:{drive:3.8,vmax:36},klaus:{drive:4.6,vmax:47,roll:.012}})[k],...D.go}}
Object.entries({sedan:'#8f1622',jeep:'#1f5c3c',wagon:'#33475c',bus:'#e8e8e4',van:'#2c5f96',cross:'#1a1c1f'}).forEach(([k,c])=>SPECS[k].paint=c);
for(const k of KINDS.slice(1)){const D=CARS.K[k];Object.assign(SPECS[k],{seated:true,shape:k,build:shapeCar(k),axles:D.axles,r:D.r,half:D.half})}
// Cars called from the garage are named kind:colour~owner, so every player can build the same car from the name alone.
const CALLED=new RegExp(`^(blue|yellow|cross|sedan|wagon|jeep|van|bus|bike[123]|${CARS.NEW.join('|')}|own[a-z0-9]{6}):([0-9a-f]{6})~([a-z0-9]{2,10})$`);
function specOf(name){if(SPECS[name])return SPECS[name];const q=CALLED.exec(name);if(!q)return null;const hex='#'+q[2],k=SPECS[q[1]]?q[1]:'cross',s={...SPECS[k],color:hex};if(s.glb||s.bike)return s;
 if(k==='blue'){const a=new T.Color(hex),b=a.clone().lerp(new T.Color('#ffffff'),.16),d=a.clone().multiplyScalar(.09);s.title='Альфа';s.build=shell=>blueBody(shell,['#'+a.getHexString(),'#'+b.getHexString(),'#'+d.getHexString()])}
 else s.build=shapeCar(k,hex);
 return s;}
// The bare model: metres, origin on the ground under the middle of the car, nose towards +z, driver side -x.
function buildCar(name){
 const spec=specOf(name),root=new T.Group(),shell=new T.Group();root.add(shell);
 if(spec.bike)return {name,spec,root,shell,...BIKE.build(T,shell,spec.bikeV,spec.color)};
 if(spec.glb)return{name,spec,root,shell,...spec.glb(T,root,shell)};
 const extra=spec.build(shell),wheels=[];
 for(const z of spec.axles||[spec.axle,-spec.axle])for(const s of [-1,1]){
  const pivot=new T.Group(),wheel=new T.Group();pivot.position.set(s*.765,spec.r||.37,z);pivot.add(wheel);root.add(pivot);
  if(spec.hybrid)turbineWheel(wheel,s,spec.r);
  else{const o=new T.Mesh(CARS.wheel(spec.shape,s),CARS.material());o.castShadow=true;wheel.add(o);pivot.position.x=s*(CARS.K[spec.shape].track||CARS.track(CARS.K[spec.shape].hull,z)[1]-.15)}
  wheels.push({pivot,wheel,front:z>0});
 }
 if(spec.hybrid)extra.needles=dials(shell,'blue');
 CARS.dress({spec,root,shell,wheels},name);CARS.wear({spec,root,shell,wheels},name);
 return {name,spec,root,shell,wheels,door:extra.door,helm:extra.wheel,needles:extra.needles};
}
function makeCar(name){
 const built=buildCar(name),spec=built.spec;scene.add(built.root);
 built.root.rotation.order='YXZ';const shade=shadow.clone();shade.material=shadow.material.clone();shade.material.opacity=1;shade.rotation.order='YXZ';shade.scale.set(spec.bike?.42:1.65,spec.half*2,1);scene.add(shade);
 const o={...built,shade,doorT:0};
 park_(o);return o;
}
// Height of a car: the rise at the level crossing, flights over it, the empty wagon.
const GRAV=8.6,liftAt=(x,z)=>c.north.railway.lift(x,z)||(z<-680||x<-1700?c.north.away(x,z):0),slopeAt=o=>{const a=(o.spec.wheelbase||2.8)/2,s=Math.sin(o.h)*a,k=Math.cos(o.h)*a,f=liftAt(o.x+s,o.z+k),b=liftAt(o.x-s,o.z-k);return f||b?-Math.atan2(clamp(f-b,-.9,.9),a*2):0};
function heave(o,dt){   // -> 0 on the ground, 1 in the air, 2 has just come down
 const g=liftAt(o.x,o.z),was=o.g??g;o.g=g;o.y??=g;if(dt<=0)return 0;
 if(!o.air){const free=o.y+(o.vy||0)*dt-.5*GRAV*dt*dt;if(g<free-.012&&(o.vy||0)>.9){o.air={t:0,x:o.x,z:o.z,top:0,over:false};o.vy-=GRAV*dt;o.y=free;return 1}
  const step=g-was;o.vy=Math.abs(step)>.3?0:clamp(step/dt,-7,7);o.y=g;o.tilt=damp(o.tilt||0,slopeAt(o),16,dt);return 0}
 o.vy-=GRAV*dt;o.y+=o.vy*dt;o.air.t+=dt;o.air.top=Math.max(o.air.top,o.y-g);const f=c.north.railway.flat;if(f&&Math.hypot(o.x-f.x,o.z-f.z)<2.4)o.air.over=true;
 o.tilt=damp(o.tilt||0,clamp(-o.vy*.028,-.16,.2),3.2,dt);
 if(o.y>g)return 1;o.y=g;const hard=-o.vy;o.vy=0;o.landed={...o.air,far:Math.hypot(o.x-o.air.x,o.z-o.air.z),hard};o.air=null;return 2;
}
let bestJump=0;try{bestJump=+localStorage.getItem('bratva-jump')||0}catch{}
function landing(o){const l=o.landed;burst(300,Math.min(.5,.12+l.hard*.05),.3);if(l.hard>2){haptic('bump');bump=Math.min(.3,l.hard*.035);o.pitch=.05}
 if(l.far<9)return;const n=Math.round(l.far),top=n>bestJump;if(top){bestJump=n;try{localStorage.setItem('bratva-jump',n)}catch{}}notify((l.over?'Перепрыгнул поезд! ':'Прыжок ')+n+' м'+(top?' · рекорд':''));if(l.over||top)haptic('good')}
let carsReady=false;const coast=new Map();
function place(o){if(!(carsReady&&o===car&&driving)&&!o.taken){o.y=o.g=liftAt(o.x,o.z);o.vy=0;o.air=null;o.tilt=slopeAt(o)}const deep=WORLD.swim(o.x,o.z);o.wet=deep>.2;o.root.position.set(o.x,.066+(o.y||0)-deep*(/^jeep/.test(o.name)?.45:.62)+(deep?Math.sin(performance.now()*.0021+o.x)*.02*deep:0),o.z);if(o.ride&&!(driving&&o===car)&&!o.taken&&!coast.has(o)){const p=P.cars[o.name],home=!!p&&Math.hypot(o.x-p.x,o.z-p.z)<.4,st=o.ride.stand&&!o.fell;o.roll=st?-.13:home?p.lean:1.43;o.lie=st||home?0:.2}else o.lie=o.lie>.002&&coast.has(o)?o.lie:0;o.root.rotation.set(o.tilt||0,o.h,0);o.shell.rotation.set(o.pitch,0,o.roll);o.shell.position.y=o.lie||0;if(o.ride?.stand)o.ride.stand.visible=!o.fell&&!(driving&&o===car)&&!o.taken&&!coast.has(o);
 o.shade.position.set(o.x,.072+(o.g||0),o.z);o.shade.rotation.set(-Math.PI/2+(o.air?0:o.tilt||0),o.h,0);o.shade.visible=o.root.visible&&deep<.2;}
function park_(o){const at=P.cars[o.name]||{x:0,z:0,h:0};Object.assign(o,{x:at.x,z:at.z,h:at.h,vx:0,vz:0,w:0,steer:0,roll:0,pitch:0,spin:0,u:0,slide:0,doorT:0});if(o.door)o.door.rotation.y=0;place(o);}
let driving=false,hitCool=0;
const cars=HOME.map(makeCar);
let car=cars[0];carsReady=true;                       // the car being driven, or last used
const park=()=>cars.forEach(o=>P.cars[o.name]?park_(o):place(o));
function carLocal(x,z,o=car){const s=Math.sin(o.h),k=Math.cos(o.h),dx=x-o.x,dz=z-o.z;return [dx*k-dz*s,dx*s+dz*k];}
function onCar(x,z,m,o=car){const [a,b]=carLocal(x,z,o);return Math.abs(a)<(o.spec.wide||.92)+m&&Math.abs(b)<o.spec.half+m;}
let rolling=null;const onAnyCar=(x,z,m)=>cars.some(o=>o!==rolling&&o.root.visible&&onCar(x,z,m,o));
function blocks(x,z){
 if(cars.some(o=>o!==rolling&&!(driving&&o===car)&&o.root.visible&&onCar(x,z,.27,o)))return true;
 return trunks.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+.16);
}

// ---------- Car physics ----------
const WIDE=.93,circles=o=>{const e=o.spec.half-(o.spec.rad||WIDE)+.03;return [e,0,-e]};
function hit(off,nx,nz,depth){
 car.x+=nx*depth;car.z+=nz*depth;
 const vn=car.vx*nx+car.vz*nz;if(vn>=0)return;if(mechRace)mechRace.hurt(off,nx,nz,-vn);else if(wreck.blow(car,off,nx,nz,-vn))hurtTell(car);
 car.vx-=nx*vn*1.22;car.vz-=nz*vn*1.22;
 const fx=Math.sin(car.h),fz=Math.cos(car.h);
 car.w=clamp(car.w+off*(fz*nx-fx*nz)*-vn*.09,-2.6,2.6);
 if(vn<-2.5&&hitCool<=0){haptic(vn<-7?'crash':'bump');burst(420,Math.min(.5,-vn*.035),.28);burst(2600,Math.min(.14,-vn*.01),.12,'bandpass');hitCool=.25;car.vx*=.82;car.vz*=.82;bump=Math.min(.34,-vn*.022);}
}
let bump=0;
function collideCar(){
 const R=car.spec.rad||WIDE;
 for(const off of circles(car)){
  const at=()=>[car.x+Math.sin(car.h)*off,car.z+Math.cos(car.h)*off];
  if(mechRace){mechRace.collide(car,off,at,hit,R,circles);continue}
  for(const [a,b,d,e] of carSolids){
   let [x,z]=at();if(x<a-R||x>b+R||z<d-R||z>e+R)continue;
   const qx=clamp(x,a,b),qz=clamp(z,d,e),dist=Math.hypot(x-qx,z-qz);
   if(dist>=R)continue;
   if(dist>1e-4)hit(off,(x-qx)/dist,(z-qz)/dist,R-dist);
   else{const side=[[x-a,-1,0],[b-x,1,0],[z-d,0,-1],[e-z,0,1]].sort((p,q)=>p[0]-q[0])[0];hit(off,side[1],side[2],side[0]+R);}
  }
  for(const t of trunks){const [x,z]=at(),dist=Math.hypot(x-t.x,z-t.z);if(dist<R+t.r&&dist>1e-4)hit(off,(x-t.x)/dist,(z-t.z)/dist,R+t.r-dist);}
  for(const o of cars)if(o!==car&&o.root.visible)for(const k of circles(o)){const [x,z]=at(),dx=x-o.x-Math.sin(o.h)*k,dz=z-o.z-Math.cos(o.h)*k,dist=Math.hypot(dx,dz),far=(R+(o.spec.rad||WIDE))*.975;
   if(dist<far&&dist>1e-4)hit(off,dx/dist,dz/dist,far-dist);}
  let [x,z]=at();c.north.push(x,z,R,(nx,nz,deep)=>hit(off,nx,nz,deep));
  const [x1,x2,z1,z2]=P.bounds;[x,z]=at();if(x>1500||x<LAND.LINE)continue;if(x>x2-R)hit(off,-1,0,x-x2+R);if(x<x1+R)hit(off,1,0,x1+R-x);if(z>z2-R)hit(off,0,-1,z-z2+R);if(z<z1+R)hit(off,0,1,z1+R-z);
 }
}
// on a straight road without steering the car keeps to the road by itself
let guideSeg=null,guideAt=0;
function guide(){const now=performance.now();
 if(now>guideAt){guideAt=now+160;guideSeg=null;let best=1e9;for(const q of c.north.roads){const [a,b,e,f,w]=q,x0=Math.min(a,e)-w,x1=Math.max(a,e)+w;if(car.x<x0||car.x>x1)continue;const u=e-a,v=f-b,L=u*u+v*v;if(L<9)continue;const t=clamp(((car.x-a)*u+(car.z-b)*v)/L,0,1),d=Math.hypot(car.x-a-u*t,car.z-b-v*t);if(d<w*.62&&d<best){const h=Math.atan2(u,v),k=angle(h-car.h),turned=Math.abs(k)>Math.PI/2?angle(h+Math.PI):h;if(Math.abs(angle(turned-car.h))<.22){best=d;guideSeg=turned}}}}
 return guideSeg===null?0:clamp(angle(guideSeg-car.h)*2.1,-.2,.2)}
let hurtAt=0,hurtNew=-1e9,hurtHide=0;function hurtTell(o){hurtNew=performance.now();clearTimeout(hurtHide);hurtHide=setTimeout(()=>hurtShow(),4600);hurtShow();   // the word is there for a moment, the colours of the picture stay
 clearTimeout(o.hurtT);o.hurtT=setTimeout(()=>c.onHurt?.([o.name,...wreck.code(o)]),180)}
function repair(o=car){if(wreck.any(o)||o.dmg?.fire){wreck.fix(o);hurtTell(o);haptic('good');burst(1400,.2,.1,'bandpass');notify('Машина починена')}}
function hurt(v,from){const o=Array.isArray(v)&&carNamed(v[0],from);if(o&&!(driving&&o===car))wreck.read(o,v[1],v[2])}
const hurtBox=document.createElement('div');hurtBox.id='carHurt';hurtBox.hidden=true;hurtBox.innerHTML='<svg viewBox="0 0 64 108" aria-hidden="true"><path class="body" d="M14 16Q32 6 50 16L54 40V88Q32 104 10 88V40Z"/><path data-p="bumper" d="M12 14Q32 -4 52 14L48 18Q32 5 16 18Z"/><path data-p="rear" d="M10 92Q32 110 54 92L50 88Q32 101 14 88Z"/><rect data-p="engine" x="22" y="17" width="20" height="14" rx="3"/><path data-p="glass" d="M15 45L20 34H44L49 45Z"/><path data-p="gearbox" d="M28 49H36V58L40 62V73H24V62L28 58Z"/><rect data-p="fl" x="3" y="22" width="9" height="19" rx="3"/><rect data-p="fr" x="52" y="22" width="9" height="19" rx="3"/><rect data-p="rl" x="3" y="66" width="9" height="19" rx="3"/><rect data-p="rr" x="52" y="66" width="9" height="19" rx="3"/></svg><ul></ul><button type="button" aria-label="Починить" title="Починить"><i class="bi s-t-wrench"></i></button>';document.body.append(hurtBox);
hurtBox.querySelector('button').onclick=e=>{e.stopPropagation();repair();e.currentTarget.blur()};
function hurtShow(){const on=aboard()&&!mechRace&&(riding?riding.car:car),o=on||null,d=o&&o.dmg,show=!!d&&(wreck.any(o)||!!d.fire);hurtBox.hidden=!show;if(!show)return;
 const list=[];for(const e of hurtBox.querySelectorAll('[data-p]')){const k=e.dataset.p,l=wreck.level(d[k]);e.setAttribute('class','h'+l);if(l)list.push([d[k],wreck.NAMES[k],l])}
 list.sort((a,b)=>b[0]-a[0]);hurtBox.querySelector('ul').innerHTML=(d.fire?'<li class="h3"><b>'+(d.fire===1?'Машина горит':'Машина сгорела')+'</b></li>':'')+(performance.now()-hurtNew<4500?list.slice(0,1).map(([v,n,l])=>`<li class="h${l}">${n}</li>`).join(''):'');hurtBox.querySelector('button').hidden=!driving}
function drive(dt){
 const held=(a,b)=>keys.has(a)||keys.has(b);
 const pool=c.north.wet(car.x,car.z),wade=pool&&!WORLD.frozen,jeep=/^jeep/.test(car.name),S=car.spec,snow=WORLD.frozen;c.north.water_.jeep=jeep;
 const go=!mechRace?.hold,K0=mechRace?mechRace.spec(car):pool||snow?{...S,...(wade?{drive:3.4,vmax:7.5,brake:5,reverse:2.6,grip:3,lat:5,yaw:3.4}:pool?{drive:S.drive*.62,brake:3.2,grip:1.05,lat:4.6,yaw:3.1,low:S.low*1.1}:{drive:S.drive*.92,brake:S.brake*.62,grip:S.grip*.5,lat:S.lat*.72})}:S,K=mechRace?K0:wreck.worn(car,K0,performance.now()/1000),up=go&&!(!mechRace&&wreck.dead(car))&&held('KeyW','ArrowUp'),down=go&&held('KeyS','ArrowDown'),hand=go&&keys.has('Space');
 const soft=phoneCfg.steer||1,lever=Math.sign(phoneStick.wheel)*Math.pow(Math.abs(phoneStick.wheel),1.45),fast=clamp(Math.abs(car.u)/27,0,1),turn=((held('KeyA','ArrowLeft')?1:0)-(held('KeyD','ArrowRight')?1:0)||-(lever||0))*Math.min(1.25,.5+.5*soft);
 car.steer=damp(car.steer,turn,(turn?6.5-(mechRace?2.6:3.2)*fast:11)*(.6+.4*soft),dt);if(mechRace)car.steer=mechRace.steer(car.steer,dt);const bent=mechRace?0:wreck.pull(car)*Math.min(1,Math.abs(car.u)/6);car.ease=damp(car.ease||0,!mechRace&&!S.bike&&!turn&&car.u>13?guide():0,5,dt);
 car.gas=up?damp(car.gas||0,1,1.7,dt):0;   // the engine takes the pedal gradually
 const u0=car.u,xWas=car.x,zWas=car.z;let throttle=0;c.north.railway.carY=car.y||0;
 for(let step=0;step<3;step++){
  const h=dt/3,fx=Math.sin(car.h),fz=Math.cos(car.h),sx=fz,sz=-fx;
  let u=car.vx*fx+car.vz*fz,v=car.vx*sx+car.vz*sz;
  const V=Math.hypot(u,v);
  if(car.air){car.h=angle(car.h+car.w*h*.5);car.x+=car.vx*h;car.z+=car.vz*h;collideCar();continue}
  if(drift&&V>4.2&&u>0&&!S.bike){  // drift mode: the nose turns in, the car keeps going sideways and stays under control
   let way=Math.atan2(car.vx,car.vz),beta=angle(car.h-way);
   const goal=clamp(car.steer*(hand?1.08:up?.8:.42),-1.1,1.1),was=car.h;
   beta=damp(beta,goal,Math.abs(goal)>Math.abs(beta)||goal*beta<0?3.5:2.4,h);
   way+=clamp((Math.sin(beta)*13+car.steer*5)/Math.max(V,6),-1.7,1.7)*h;
   const scrub=Math.abs(Math.sin(beta)),gain=(up?K.drive*1.35*Math.max(0,1-Math.pow(V/(K.vmax*.8),3)):-1.3)-scrub*(up?3:3.4)-(down?K.brake*.75:0)-(hand?3.5:0);
   const V2=Math.max(0,V+gain*h);throttle=up?1:.2;
   car.h=angle(way+beta);car.w=angle(car.h-was)/h;car.vx=Math.sin(way)*V2;car.vz=Math.cos(way)*V2;car.x+=car.vx*h;car.z+=car.vz*h;collideCar();continue;
  }
  let a=0;throttle=0;
  if(up){if(u<-.4)a=K.brake;else{const f=Math.max(0,u);a=(K.drive*(1-Math.pow(f/K.vmax,3+(K.box||0)))+.11*f)*(.35+.65*car.gas);throttle=1;
    // in a sharp turn the car slows down by itself to a speed at which it can make it
    const bend=lerp(K.vmax,S.bike?8.5:12.5,Math.pow(Math.min(1,Math.abs(car.steer)),1.3));if(!hand&&f>bend)a=-Math.min(7,(f-bend)*1.6)}}
  if(down){if(u>.4)a=-K.brake;else{a=u>-K.reverse?-5:0;throttle=.6}}
  if(hand&&Math.abs(u)>.05)a-=Math.sign(u)*5.5;
  u+=a*h;
  u-=u*(.11+(up||down?0:.3)+(wade?.55:0))*h;
  if(!up&&!down){const roll=(pool&&!wade?.35:1.1)*h;u=Math.abs(u)<=roll?0:u-Math.sign(u)*roll;}
  // Grip pulls sideways speed back into the wheels; the handbrake lets the tail go.
  const grip=hand?1.25:K.grip,keep=Math.exp(-grip*h),pull=Math.abs(v*(1-keep));
  v*=keep;if(!hand&&u)u+=Math.sign(u)*pull*.25;
  let want=u/K.wheelbase*Math.tan(car.steer*lerp(K.low,K.high,clamp(Math.abs(u)/20,0,1)));
  if(!mechRace&&!S.bike){   // the wheel answers evenly at any speed: a small turn is a small bend also at 120
   const kin=Math.abs(u)/K.wheelbase*Math.tan(K.low),most=Math.min(kin,K.lat*.92/Math.max(Math.abs(u),1)),q=clamp(car.steer,-1.2,1.2),fine=clamp((Math.abs(u)-9)/20,0,1);
   want=Math.sign(u)*(Math.sign(q)*most*lerp(Math.abs(q),Math.pow(Math.abs(q),1.55),fine)+bent*Math.min(1.1,most*1.6))+car.ease}
  const limit=(hand?19:K.lat)/Math.max(Math.abs(u),1);want=clamp(want*(hand?1.45:1),-limit,limit);
  car.w=damp(car.w,want,hand?3.2:K.yaw,h);
  car.vx=fx*u+sx*v;car.vz=fz*u+sz*v;
  car.h=angle(car.h+car.w*h);car.x+=car.vx*h;car.z+=car.vz*h;
  collideCar();
 }
 {const R=c.north.railway;if(R.armHit(xWas,zWas,car.x,car.z,car.y||0)){burst(900,.3,.18);haptic('bump');bump=.12}if(heave(car,dt)===2)landing(car)}
 const fx=Math.sin(car.h),fz=Math.cos(car.h);
 car.u=car.vx*fx+car.vz*fz;car.slide=Math.abs(car.vx*fz-car.vz*fx);const lead=car.u>3?Math.atan2(car.vz*fx-car.vx*fz,car.u):0; // angle between the nose and the way it goes
 const accel=clamp((car.u-u0)/Math.max(dt,.001),-18,18);
 car.roll=S.bike?damp(car.roll,-clamp(Math.atan(car.w*car.u/9.8),-.62,.62),6,dt):damp(car.roll,clamp(car.w*car.u*K.roll*.6,-.045,.045),7,dt);
 car.pitch=damp(car.pitch,clamp(-accel*.0028,-.03,.034),7,dt);
 car.spin+=car.u*dt/(K.r||.37);
 for(const w of car.wheels){w.wheel.rotation.x=hand&&!w.front?w.wheel.rotation.x:car.spin;if(w.front)w.pivot.rotation.y=S.bike?clamp(car.steer*lerp(.5,.09,clamp(Math.abs(car.u)/8,0,1)),-.6,.6):clamp(car.steer*.42-lead*.6,-.6,.6)+(mechRace?0:w.toe||0);}
 if(S.bike){BIKE.spin(car.ride,car.u*dt,up&&car.u>-.1,car.u);bikeTick(car,up,dt)}
 const brake=down&&car.u>5;car.stopping=brake;trail(car,!car.air&&(car.slide>2||hand&&car.u>3),brake&&!car.air,car.slide/7+(brake?.35:0)+(hand?.3:0),dt);driftScore(Math.abs(lead),dt);
 engineTune(car.u,throttle,car.slide,dt);
 if(car.helm)car.helm.rotation.z=-car.steer*1.9;
 place(car);
 if(wade){const V=Math.abs(car.u);if(V>.6)WORLD.wake(car.x-fx*car.spec.half*.8,car.z-fz*car.spec.half*.8,dt,1+V*.35);if((splashWait-=dt*(.5+V*.5))<0&&V>.8){splashWait=1;burst(1500,.05+V*.012,.35,'bandpass')}}
 if(wade!==wasWade){wasWade=wade;if(wade){burst(900,.35,.6,'bandpass');haptic('bump')}}
 if(up&&!jeep&&!pool&&!WORLD.frozen&&Math.abs(car.u)<2&&performance.now()>shoreNote){const [q]=c.north.shore(car.x+fx*S.half,car.z+fz*S.half);if(q<1.1){shoreNote=performance.now()+9000;notify('Здесь глубоко. В воду заедет только внедорожник')}}
}
let splashWait=0,wasWade=false,shoreNote=0;

// ---------- Drift mode, tyre marks, smoke ----------
let drift=false,points=0,calm=0;
function setDrift(on){drift=on;$('mechDrift').classList.toggle('on',on);haptic('pick');if(!on)points=0}
setEngine(phoneCfg.engine!==0);$('engineBtn').onclick=()=>{setEngine(phoneCfg.engine===0);haptic('tap');c.focus()};addEventListener('keydown',e=>{if(e.code==='KeyX'&&!e.repeat&&aboard()&&c.active()){e.preventDefault();$('engineBtn').click()}});
$('mechDrift').onclick=()=>{setDrift(!drift);c.focus()};
addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&driving&&c.active()){e.preventDefault();setDrift(!drift)}});
let bestDrift=0;try{bestDrift=+localStorage.getItem('bratva-drift')||0}catch{}
function driftScore(beta,dt){
 if(mechRace?.slide){points=0;mechRace.slide(beta,dt);return}
 if(beta>.2&&car.u>4){points+=car.u*beta*dt*14;calm=0}
 else if(points&&(calm+=dt)>.8){const n=Math.round(points);points=0;if(n>=120){const top=n>bestDrift;if(top){bestDrift=n;try{localStorage.setItem('bratva-drift',n)}catch{}}notify((top?'Новый рекорд заноса: ':'Занос: ')+n);haptic('good')}}
}
const MARKS=PHONE?700:1500,markPos=new Float32Array(MARKS*12),markCol=new Float32Array(MARKS*16),marksGeo=new T.BufferGeometry();let markAt=0;
{const idx=new Uint16Array(MARKS*6);for(let i=0;i<MARKS;i++)idx.set([0,2,1,1,2,3].map(k=>k+i*4),i*6);
 marksGeo.setAttribute('position',new T.BufferAttribute(markPos,3).setUsage(T.DynamicDrawUsage));marksGeo.setAttribute('color',new T.BufferAttribute(markCol,4).setUsage(T.DynamicDrawUsage));marksGeo.setIndex(new T.BufferAttribute(idx,1));
 const m=new T.Mesh(marksGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.frustumCulled=false;m.renderOrder=1;scene.add(m);}
const puffMap=(()=>{const n=document.createElement('canvas');n.width=n.height=64;const g=n.getContext('2d'),a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'#ffffffcc');a.addColorStop(.5,'#ffffff55');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,64,64);return new T.CanvasTexture(n)})();
const wreck=WRECK({T,scene,puffMap,burst,phone:PHONE,glasses:()=>[glass,clearGlass,CARS.glassMat()],burnt:o=>{hurtShow();if(driving&&o===car)notify('Машина сгорела. Нажми «Починить» или возьми другую')}});
const puffs=Array.from({length:PHONE?14:30},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:puffMap,color:'#d9d6cf',transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.life=0;scene.add(s);return s});let puffAt=0,puffWait=0;
function puffStep(dt){wreck.step(dt,cars,player);if((hurtAt-=dt)<0){hurtAt=.4;hurtShow();if(driving&&!mechRace&&wreck.burning(car)&&!car.warned){car.warned=1;notify('Машина горит, выпрыгивай!')}else if(!wreck.burning(car))car.warned=0}for(const s of puffs)if(s.visible){s.life-=dt*.95;if(s.life<=0){s.visible=false;continue}s.position.y+=dt*.55;s.position.x+=s.dx*dt;s.position.z+=s.dz*dt;const k=1-s.life;s.scale.setScalar(.6+k*2.3);s.material.opacity=.42*s.life*Math.min(1,k*6)}}
function trail(o,slip,brake,power,dt){  // o: any car, also one driven by a friend
 const s=Math.sin(o.h),k=Math.cos(o.h),on=(slip||brake)&&!(!WORLD.frozen&&c.north.wet(o.x,o.z));puffWait-=dt;
 o.wheels.forEach((w,i)=>{
  const lx=w.pivot.position.x,lz=w.z??w.pivot.position.z,x=o.x+lx*k+lz*s,z=o.z-lx*s+lz*k;
  if(!on||!brake&&w.front){w.last=null;return}
  const p=w.last;if(!p){w.last=[x,z,0,0,0];return}
  const dx=x-p[0],dz=z-p[1],L=Math.hypot(dx,dz);if(L<.16)return;if(L>4){w.last=[x,z,0,0,0];return}
  const nx=-dz/L*.105,nz=dx/L*.105,j=markAt*12,q=markAt*16,a=Math.min(.62,.16+power*.42),y=.082+(o.g||0);
  markPos.set(p[4]?[p[2],y,p[3],p[2]-(p[2]-p[0])*2,y,p[3]-(p[3]-p[1])*2]:[p[0]+nx,y,p[1]+nz,p[0]-nx,y,p[1]-nz],j);markPos.set([x+nx,y,z+nz,x-nx,y,z-nz],j+6);
  for(let n=0;n<4;n++)markCol.set([.012,.011,.01,n<2?p[4]||0:a],q+n*4);
  markAt=(markAt+1)%MARKS;w.last=[x,z,x+nx,z+nz,a];marksGeo.attributes.position.needsUpdate=marksGeo.attributes.color.needsUpdate=true;
  if(power>.45&&!w.front&&puffWait<=0){puffWait=PHONE?.09:.05;const f=puffs[puffAt=(puffAt+1)%puffs.length];f.visible=true;f.life=1;f.position.set(x,.25+(o.g||0),z);f.dx=o.vx*.12+(Math.random()-.5);f.dz=o.vz*.12+(Math.random()-.5)}
 });
}

// ---------- Getting in and out ----------
let riding=null;                       // {id, seat, car, lost}: a passenger of another player
const seatIn=(o,i=0)=>o.spec.bike?{x:0,y:.93,z:.12,lean:0}:CARS.seatOf(o.spec.seatK||o.spec.shape||'blue',i),roomIn=(o,i)=>CARS.roomOf(o.spec.seatK||o.spec.shape||'blue',i);
const aboard=()=>driving||!!riding;
const seatsOf=o=>/^(wedge|comet)$/.test(o.spec.shape)?1:3;   // passengers: the two low sports cars have two seats
function nearSeat(){if(!c.riders)return null;let best=null,d=4.2;for(const o of cars){if(!o.taken||!o.root.visible||o.spec.bike)continue;const q=Math.hypot(player.x-o.x,player.z-o.z);if(q<(Math.abs(o.u)>2?Math.min(5.6,d+1.4):d)&&c.riders(o.taken).length<seatsOf(o)){d=q;best=o}}return best;}
function rideStart(o){if(barred(o))return;
 const used=c.riders(o.taken).map(p=>p.seat),seat=[1,2,3].find(n=>!used.includes(n)&&n<=seatsOf(o));if(!seat){notify('В машине нет места');return}
 car=o;riding={id:o.taken,seat,car:o,lost:0};mark.visible=!!o.spec.seated;shadow.visible=false;c.jumpReset();vel.set(0,0,0);player.set(o.x,0,o.z);c.yaw=angle(o.h+Math.PI);orbit=0;snap=true;
 mechDash?.(1);document.body.classList.add('mech-driving','mech-riding');engineStart();burst(300,.25,.14);haptic('door');notify('Ты едешь с другом: '+c.nameOf(o.taken));
}
function rideStop(why){
 if(!riding)return;const o=riding.car,spot=exitSpot();riding=null;mark.visible=true;shadow.visible=true;mark.rotation.set(0,o.h,0);if(spot)player.set(spot[0],0,spot[1]);vel.set(0,0,0);lean=pitchLean=0;heading=null;
 mechDash?.(0);document.body.classList.remove('mech-driving','mech-riding');engineStop();snap=true;c.yaw=angle(o.h+Math.PI);burst(300,.2,.14);haptic('door');if(why)notify(why);
}
const nearCar=()=>{let best=null,d=3.6;for(const o of cars){const q=Math.hypot(player.x-o.x,player.z-o.z);if(o.root.visible&&!o.taken&&q<(Math.abs(o.u||0)>1?d+1.5:d)){d=q;best=o}}return best;};
function clear(x,z){return !blocked(x,z)&&!onAnyCar(x,z,.3)&&!solids.some(([a,b,d,e])=>x>a-.22&&x<b+.22&&z>d-.22&&z<e+.22)&&!people.some(p=>Math.hypot(p.x-x,p.z-z)<.5);}
function reachable(x,z){for(let i=1;i<=10;i++){const px=lerp(car.x,x,i/10),pz=lerp(car.z,z,i/10);
 if(Math.abs(pz-P.fence.z)<.42&&Math.abs(px)>P.fence.from&&Math.abs(px)<P.fence.to)return false;
 if(collide.some(([a,b,d,e])=>px>a&&px<b&&pz>d&&pz<e))return false;}return true;}
function exitSpot(){  // the driver's side first
 const s=Math.sin(car.h),k=Math.cos(car.h),d=car.spec.side,end=car.spec.half+.6;
 for(const extra of [0,.35,.8,1.4,2.2])for(const [a,b] of [[1.5*d,0],[1.5*d,-1.2],[1.5*d,1.2],[-1.5*d,0],[-1.5*d,-1.2],[-1.5*d,1.2],[0,-end],[0,end]]){
  const la=a+Math.sign(a)*extra,lb=b+(a?0:Math.sign(b)*extra),x=car.x+la*k+lb*s,z=car.z-la*s+lb*k;
  if(clear(x,z)&&reachable(x,z))return [x,z];
 }
 return null;
}
const button=$('mechCar'),jumpBtn=document.querySelector('[data-k="Space"]'),runBtn=document.querySelector('[data-k="ShiftLeft"]');
const showDriver=()=>!!(car.spec.seated&&c.actor());
const barred=o=>/^klaus\b/.test(o?.name||'')&&!c.mayKlaus?.()&&(notify('В эту машину садится только братва'),true);
function setDriving(on){
 document.querySelector('.help').innerHTML=on?'<b>W</b> газ · <b>S</b> тормоз · <b>A D</b> руль · <b>Пробел</b> ручник':'<b>WASD</b> ходить · <b>Shift</b> бежать · <b>мышь</b> смотреть';
 driving=on;mark.visible=!on||showDriver();shadow.visible=!on;bump=0;
 if(!on){mark.rotation.x=mark.rotation.z=0;lean=pitchLean=0;heading=null;}
 jumpBtn.textContent=on?'Ручник':'Прыг.';runBtn.style.visibility=on?'hidden':'';
 mechDash?.(on?1:0);$('mechDrift').hidden=!on;haptic('door');points=0;document.body.classList.toggle('mech-driving',on);
 on?engineStart():engineStop();$('engineBtn').hidden=!on||!!car.spec.bike;$('mechDrift').hidden=!on||!!car.spec.bike;document.body.classList.toggle('biking',on&&!!car.spec.bike);
}
// a car without a driver: it rolls straight on, slower and slower, until it stops or meets something
function coastStep(dt){for(const [o,k] of coast){if(o.taken||driving&&o===car||!cars.includes(o)){coast.delete(o);continue}
 const was=o.u,fx=Math.sin(o.h),fz=Math.cos(o.h);let u=o.u-o.u*.22*dt;u-=Math.sign(u)*Math.min(Math.abs(u),1.7*dt);const x=o.x+fx*u*dt,z=o.z+fz*u*dt,e=(o.spec.half+.12)*Math.sign(u||1);let hit=false;rolling=o;
 for(const a of [-.8,0,.8]){const px=x+fx*e+fz*a,pz=z+fz*e-fx*a;if(blocked(px,pz)||cars.some(q=>q!==o&&q.root.visible&&onCar(px,pz,.05,q))||people.some(p=>Math.hypot(p.x-px,p.z-pz)<.6)||!aboard()&&Math.hypot(player.x-px,player.z-pz)<.55){hit=true;break}}rolling=null;
 if(hit){if(Math.abs(u)>2&&Math.hypot(player.x-o.x,player.z-o.z)<60)burst(240,Math.min(.6,Math.abs(u)*.04),.25);u*=-.22;if(Math.abs(u)<.8)u=0}else{o.x=x;o.z=z}
 o.u=u;o.vx=fx*u;o.vz=fz*u;o.steer=damp(o.steer||0,0,2,dt);if(o.ride){o.roll=damp(o.roll,1.43,3.4,dt);o.lie=.2*Math.min(1,o.roll/1.43);if(o.roll>.9)u-=Math.sign(u)*Math.min(Math.abs(u),5*dt),o.u=u}o.spin+=u*dt/(o.spec.r||.37);for(const w of o.wheels){w.wheel.rotation.x=o.spin;if(w.front)w.pivot.rotation.y=o.steer*.42+(w.toe||0)}o.pitch=damp(o.pitch||0,0,6,dt);place(o);
 if(Math.abs(u)<.25&&(!o.ride||o.roll>1.38)){o.u=o.vx=o.vz=0;coast.delete(o);if(o.ride)o.fell=true;place(o);tell(o)}else if((k.told-=dt)<0){k.told=.2;tell(o)}}}
function toggle(){
 if(!c.active())return;
 if(mechRace){mechRace.exit();return}
 if(c.fallen?.())return;
 if(riding){const o=riding.car,u=o.u||0;rideStop();if(Math.abs(u)>1.5)c.tumble(Math.sin(o.h)*u,Math.cos(o.h)*u);return}
 if(!driving&&!nearCar()){const o=nearSeat();if(o){rideStart(o);return}}
 if(driving){
  const spot=exitSpot();if(!spot){notify('Здесь не выйти, отъедь немного');return}
  const vx=car.vx,vz=car.vz,V=Math.hypot(vx,vz);   // at any speed: the car rolls on without him, he falls and slides
  car.w=0;car.pitch=car.roll=0;if(V>1.5||car.ride&&!car.ride.stand){coast.set(car,{told:0});car.air=null}else car.vx=car.vz=car.u=0;place(car);car.doorT=1;tell(car);
  player.set(spot[0],0,spot[1]);vel.set(0,0,0);mark.rotation.set(0,car.h,0);
  c.yaw=angle(car.h+Math.PI);setDriving(false);snap=true;keys.delete('Space');burst(300,.2,.14);if(V>1.5)c.tumble(vx,vz);
 }else{
  const next=nearCar();if(!next){notify('Подойди ближе к машине');return}
  if(next.spec.bike){if(next.name==='bike'&&!c.mine()){notify('Это личный велосипед Клауса');return}if(!BIKE.can(c.actor()?.joints)){notify('Этот герой на велосипеде не умеет');return}next.roll=next.lie=0;next.fell=false}
  if(barred(next))return;const u=coast.has(next)?next.u:0;coast.delete(next);car=next;car.vx=Math.sin(car.h)*u;car.vz=Math.cos(car.h)*u;car.u=u;car.doorT=1;setDriving(true);c.jumpReset();vel.set(0,0,0);player.set(car.x,0,car.z);c.yaw=angle(car.h+Math.PI);orbit=0;snap=true;burst(300,.25,.14);
  notify(car.spec.bike?car.spec.title+(PHONE?'':' · W педали, S тормоз'):'«'+car.spec.title+'»'+(PHONE?'':' · W газ, S тормоз, пробел ручник'));
 }
}
button.onclick=()=>{toggle();c.focus()};
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&c.active()){e.preventDefault();toggle()}});

// ---------- Walking ----------
// Skating faster: every press of the button is a push. No presses, and the speed goes back to an ordinary glide.
let iceBoost=0,iceTap=0,glide=null;
function icePush(){if(!onIce||c.jump>0)return false;iceBoost=Math.min(1,iceBoost+.15);iceTap=performance.now();if(vel.lengthSq()<4){vel.set(Math.sin(mark.rotation.y)*3,0,Math.cos(mark.rotation.y)*3)}haptic('tap');return true}
// The sound of a blade: one soft hiss that follows the speed and breathes with the strides, no separate knocks.
function glideSound(speed,sway,dt){
 if(!audio||audio.state!=='running')return;if(!glide){if(speed<.4)return;const s=audio.createBufferSource(),hi=audio.createBiquadFilter(),lo=audio.createBiquadFilter(),g=audio.createGain();s.buffer=noiseBuf;s.loop=true;hi.type='highpass';hi.frequency.value=1500;lo.type='lowpass';lo.frequency.value=3200;lo.Q.value=.4;g.gain.value=0;s.connect(hi);hi.connect(lo);lo.connect(g);g.connect(audio.destination);s.start(0,Math.random()*.5);glide={s,hi,lo,g}}
 const n=audio.currentTime,k=clamp(speed/12,0,1);glide.g.gain.setTargetAtTime(speed<.4?0:(.006+.03*k)*(.55+.45*sway),n,.09);glide.lo.frequency.setTargetAtTime(2300+1900*k+500*sway,n,.12);glide.hi.frequency.setTargetAtTime(1200+500*k,n,.12)}
let skates=0,onIce=false,lean=0,pitchLean=0,crouch=0,crouchV=0,dip=0,heading=null,fall=0,stamina=100,tired=false,stepIndex=0;
function walk(dt,dir,running){
 {const q=WORLD.swimWalk?.(dt,dir,running);if(q)return q}
 const input=dir.lengthSq()>0;
 if(running&&input&&!tired){stamina=Math.max(0,stamina-(vel.length()>4.6?8.5:0)*dt);if(!stamina){tired=true;notify('Дыхание сбилось')}}
 else{stamina=Math.min(100,stamina+(input?11:22)*dt);if(stamina>30)tired=false}
 const run=running&&!tired,deep=WORLD.aboard?0:WORLD.swim(player.x,player.z),icy=WORLD.frozen&&c.north.wet(player.x,player.z)||ICEHALL.icy(player.x,player.z);if(deep>.45&&c.jump===0)c.vert=0;
 let speed=vel.length(),a=speed>.01?Math.atan2(vel.x,vel.z):mark.rotation.y,accel=0;
 const grounded=c.jump===0,top=icy?lerp(6.2,17.5,iceBoost):lerp(run?8.2:4.3,run?2.7:1.7,deep);skates=damp(skates,icy?1:0,icy?5:9,dt);if(icy)stamina=Math.min(100,stamina+20*dt);if(performance.now()-iceTap>420)iceBoost=Math.max(0,iceBoost-dt*.34);if(icy&&!onIce){onIce=true;iceBoost=0;notify(PHONE?'Коньки: часто жми кнопку разгона. Трюк: нажми, а чтобы выбрать, подержи':'Коньки: Shift много раз — разгон, R — трюк, подержи R — выбрать')}else if(!icy&&skates<.02){onIce=false;iceBoost=0}glideSound(icy&&c.jump===0?speed:0,.5+.5*Math.abs(Math.sin(c.stride)),dt);
 if(input){
  const want=Math.atan2(dir.x,dir.z),diff=angle(want-a),plant=grounded&&speed>2.6&&Math.abs(diff)>2.2;
  if(speed<1.2&&grounded)a=want;
  else if(!plant){const rate=(grounded?lerp(13,4.6,clamp((speed-2)/6,0,1))*(icy?.34:lerp(1,.3,deep)):1.8),d=clamp(diff,-rate*dt,rate*dt);a+=d}
  const target=plant?0:top*(1-.3*clamp((Math.abs(diff)-.6)/1.6,0,1));
  const limit=(target>speed?(speed<4.3?19:8.5):(plant?30:13))*(icy?.28+.75*iceBoost:lerp(1,.3,deep));
  const next=grounded?speed+clamp(target-speed,-limit*dt,limit*dt):damp(speed,target,1,dt);
  accel=(next-speed)/Math.max(dt,.001);speed=next;
 }else if(grounded){const next=Math.max(0,speed-(icy?1.1:lerp(9,2.6,deep)+speed*.9)*dt);accel=(next-speed)/Math.max(dt,.001);speed=next;}
 vel.set(Math.sin(a)*speed,0,Math.cos(a)*speed);
 const x0=player.x,z0=player.z;
 // Each axis is tested on its own, so the hero slides along a wall.
 if(vel.x&&!blocked(player.x+vel.x*dt,player.z))player.x+=vel.x*dt;else vel.x=0;
 if(vel.z&&!blocked(player.x,player.z+vel.z*dt))player.z+=vel.z*dt;else vel.z=0;
 const real=Math.hypot(player.x-x0,player.z-z0)/Math.max(dt,.001);
 if(real>.25||input){const to=real>.25?Math.atan2(vel.x,vel.z):Math.atan2(dir.x,dir.z);mark.rotation.y+=angle(to-mark.rotation.y)*(1-Math.exp(-(real>5.6?10:14)*dt));}
 const now=real>1?Math.atan2(vel.x,vel.z):null,turnRate=now!==null&&heading!==null?clamp(angle(now-heading)/Math.max(dt,.001),-9,9):0;heading=now;
 // Jump and landing: a damped spring bends the knees and dips the camera.
 if(c.vert!==0||c.jump>0){c.vert-=dt*14;fall=Math.max(0,-c.vert);c.jump+=c.vert*dt;
  if(c.jump<=0){c.jump=0;c.vert=0;crouchV=Math.min(11,fall*1.7);if(skates>.4)burst(1500,Math.min(.1,fall*.016),.28,'bandpass');else burst(380,Math.min(.3,fall*.04),.16);vel.multiplyScalar(skates>.4?.96:.72)}}
 for(let i=0;i<4;i++){crouchV+=(-crouch*110-crouchV*13)*dt/4;crouch=clamp(crouch+crouchV*dt/4,-.05,.9);}dip=crouch*.3;
 lean=damp(lean,grounded?clamp(-turnRate*speed*.0062,-.2,.2):0,8,dt);
 pitchLean=damp(pitchLean,grounded?clamp(accel*.0075,-.11,.12):0,7,dt);
 const cycle=real<4.3?lerp(1.25,2.4,real/4.3):lerp(2.4,3.5,clamp((real-4.3)/3.9,0,1));
 const dstride=skates>.4?(real>.4&&input?dt*(3+real*.26):0):grounded&&real>.15?real*dt*Math.PI*2/cycle:0;
 mechAnim={gait:grounded?clamp(real/3.1,0,1):0,dstride,crouch};if(skates>.02)mechAnim.skate={k:skates,v:clamp(real/5,0,1),push:input?1:0};
 const lie=WORLD.aboard?null:WORLD.float(swimmer,player.x,player.z,real,performance.now()/1000,dt);if(lie&&c.jump===0){mechAnim.swim=lie;swimNoise-=dt*(.35+real*.42);if(swimNoise<0){swimNoise=1;burst(1300,.05+real*.03,.32,'bandpass')}if(!swam&&lie.deep>.5){swam=true;burst(800,.32,.55,'bandpass');haptic('bump')}if(lie.deep>.5)return {moving:false,sprint:false}}else swam=false;
 const step=Math.floor((c.stride+dstride-Math.PI/2)/Math.PI);
 if(step!==stepIndex){stepIndex=step;const indoor=inHall(player.x,player.z);
  if(dstride&&skates<=.4&&real>1)burst(indoor?900:560,(indoor?.11:.065)+Math.min(.07,real*.008),.085);}
 return {moving:real>.45,sprint:real>5.6};
}
const swimmer=WORLD.me??={};let swimNoise=0,swam=false;
function body(){mark.rotation.x=pitchLean+crouch*.05;mark.rotation.z=lean;}

// ---------- Camera ----------
function camSolid(x,y,z,walls=collide,trees=trunks){
 if(HALLS.any(player.x)&&(!HALLS.where(x,z)||y>HALLS.height(player.x)-.12))return true;
 {const g=MFK.ground(player.x,player.z);if(g){y+=g;}if(MFK.where(player.x,player.z)&&MFK.where(x,z)&&(y>MFK.ceil(x,z)-.12||y<MFK.ground(x,z)+.12))return true}
 if(SAMA.now&&y>SAMA.TOP-.32)return true;if(player.x>1500&&player.x<2400)y+=BATH.ground(player.x,player.z);   // the picture is lifted together with the floor
 if(x>1500&&x<2400){const [u,v]=BATH.to(x,z);if(BATH.room(u,v)&&(y>BATH.TOP-.12||y<BATH.ground(x,z)+.15)||ICEHALL.shut(u,v,y))return true}
 for(const [a,b,d,e] of walls){
  if(x<a-.24||x>b+.24||z<d-.24||z>e+.24)continue;
  const furniture=inHall((a+b)/2,(d+e)/2);
  if(!furniture||y<1.25)return true;
 }
 if(c.north.inside(x,z,.18,y))return true;
 for(const t of trees){const q=Math.hypot(x-t.x,z-t.z);if(q<t.r+.14&&y<t.h)return true;if(q<t.crown&&y>t.h*.24&&y<t.h)return true;}
 return false;
}
function reach(from,to){  // how far along from→to the view stays in the open (0..1)
 const len=from.distanceTo(to),n=Math.max(8,Math.ceil(len/.14));
 const x0=Math.min(from.x,to.x)-2,x1=Math.max(from.x,to.x)+2,z0=Math.min(from.z,to.z)-2,z1=Math.max(from.z,to.z)+2,walls=collide.filter(q=>q[0]<x1&&q[1]>x0&&q[2]<z1&&q[3]>z0),trees=trunks.filter(t=>t.x>x0&&t.x<x1&&t.z>z0&&t.z<z1);
 let started=false;
 for(let i=1;i<=n;i++){const f=i/n,x=lerp(from.x,to.x,f),y=lerp(from.y,to.y,f),z=lerp(from.z,to.z,f),s=camSolid(x,y,z,walls,trees);
  if(!s)started=true;else if(started||f*len>.9)return Math.max(0,(i-1)/n);}
 return 1;
}
const focus=new T.Vector3(),pivot=new T.Vector3(),want=new T.Vector3(),look=new T.Vector3();
// Views, key V: 0 from the eyes, 1 near, 2 usual, 3 far; kept apart for the car and for walking.
const viewOf=()=>{const v=aboard()?phoneCfg.camCar:phoneCfg.camWalk;return v>=0&&v<=3?v:2},indoors=()=>aboard()&&viewOf()===0,FARS=[1,.66,1,1.62];
function nextView(){const k=aboard()?'camCar':'camWalk',v=(viewOf()+1)%4;phoneCfg[k]=v;phoneSave();snap=true;orbit=0;heads();haptic('tap');notify(aboard()?['Вид из машины','Камера близко','Обычная камера','Камера далеко'][v]:['От первого лица','Камера близко','Обычная камера','Камера далеко'][v])}
function heads(){const j=c.actor()?.joints;if(j?.head)j.head.scale.setScalar(indoors()?.001:1);if(c.camera){const n=viewOf()===0?.045:.1;if(c.camera.near!==n){c.camera.near=n;c.camera.updateProjectionMatrix()}}}
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&c.active()&&!/INPUT/.test(e.target.tagName)){e.preventDefault();nextView()}});
const eyeAt=new T.Vector3();
function eyes(dt,camPos,aim){  // the camera in the head of the hero
 const pitch=clamp(c.pitch-.072,-.9,.9);let yaw;
 if(aboard()){const o=car,s=seatIn(o,riding?riding.seat:0);if(!c.dragging&&performance.now()-lastDrag>1600&&Math.abs(o.u)>1.5)orbit=damp(orbit,0,3,dt);orbit=clamp(orbit,-2.5,2.5);
  o.root.updateMatrixWorld(true);eyeAt.set(s.x,s.y+.775-s.lean*.12,s.z+.10-s.lean*.34).applyMatrix4(o.shell.matrixWorld);yaw=c.yaw=angle(o.h+Math.PI+orbit);const y=yaw+(riding?0:o.steer*.10);
  camPos.copy(eyeAt);const p=pitch+.07+o.pitch+(o.tilt||0);aim.set(eyeAt.x-Math.sin(y)*Math.cos(p),eyeAt.y-Math.sin(p),eyeAt.z-Math.cos(y)*Math.cos(p));mark.visible=showDriver()}
 else{yaw=c.yaw;camPos.set(player.x,(1.69+c.jump-dip*.8)*c.rig.scale.y,player.z);aim.set(camPos.x-Math.sin(yaw)*Math.cos(pitch),camPos.y-Math.sin(pitch),camPos.z-Math.cos(yaw)*Math.cos(pitch));mark.visible=false}
 for(const g of signs)g.mesh.visible=true;snap=true;
}
let sideView=0,frac=1,snap=true,orbit=0,lastDrag=0,fx=0,fz=0;
function follow(dt,camPos,aim){
 heads();if(!aboard()&&WORLD.swimCam?.(dt,camPos,aim)){snap=true;return}if(viewOf()===0){eyes(dt,camPos,aim);return}
 const driving=aboard(),yaw=c.yaw,pitch=c.pitch,zoom=c.zoom*FARS[viewOf()],s=Math.sin(yaw),k=Math.cos(yaw);
 let height,side=0,distance,ahead=0;
 if(driving){
  const speed=Math.hypot(car.vx,car.vz);
  if(!c.dragging&&performance.now()-lastDrag>1400&&(speed>1.5))orbit=damp(orbit,0,3,dt);
  // in a slide the view looks where the car is going, so the slide itself can be seen
  const slip=speed>3&&car.u>0?angle(Math.atan2(car.vx,car.vz)-car.h):0;sideView=damp(sideView,clamp(slip,-1.1,1.1)*.72,5,dt);
  c.yaw=angle(car.h+sideView+Math.PI+orbit);
  focus.set(car.x,0,car.z);rideUp=mechRace?.hilly?damp(snap?car.y||0:rideUp,car.y||0,(car.y||0)<rideUp?16:9,dt):0;   // on the hills of the off-road the view rises with the car
  distance=car.spec.bike?zoom*1.05+.5+Math.min(.8,speed*.06):zoom*1.62+1.1+Math.min(1.1,speed*.05);height=1.5+Math.sin(Math.max(.02,pitch+.14))*distance*.8+rideUp;
  pivot.set(car.x,1.55+rideUp,car.z);
 }else{
  if(snap)focus.set(player.x,0,player.z);
  focus.x=damp(focus.x,player.x,16,dt);focus.z=damp(focus.z,player.z,16,dt);
  distance=zoom*(LAND.far||1);height=1.4+Math.sin(pitch)*distance+.41;side=.42;
  pivot.set(player.x,1.5+c.jump*.6,player.z);
  if(camSolid(player.x+k*.55,1.5,player.z-s*.55))side=0;
 }
 const ox=driving?car.x:focus.x,oz=driving?car.z:focus.z,sn=Math.sin(c.yaw),cs=Math.cos(c.yaw);
 want.set(ox+sn*distance+cs*side,height+c.jump*.35-dip-bump*Math.abs(Math.sin(performance.now()*.06))*.5,oz+cs*distance-sn*side);
 if(inHall(player.x,player.z,.3))want.y=Math.min(2.63,want.y);
 if(driving&&mechRace?.hilly)want.y=Math.max(want.y,liftAt(want.x,want.z)+1.1);
 // Pull in at once when something is in the way, ease back out afterwards.
 const free=reach(pivot,want);
 frac=snap?free:free<frac?free:damp(frac,free,3.5,dt);
 want.lerpVectors(pivot,want,frac);
 // Backed against a wall: the view moves up to eye level and looks ahead.
 const tight=driving?0:clamp((1.9-pivot.distanceTo(want))/1.9,0,1);
 want.y+=tight*.3;if(inHall(player.x,player.z,.3))want.y=Math.min(2.95,want.y);
 camPos.lerp(want,snap?1:1-Math.exp(-22*dt));
 if(!tight&&reach(pivot,camPos)<.97)camPos.copy(want);
 if(driving)aim.set(car.x-sn*2.2,1.05+rideUp,car.z-cs*2.2);
 else aim.set(ox-sn*lerp(1.7,3,tight)+cs*side,lerp(zoom<4?1.36:1.76,1.5,tight)+c.jump*.3-dip*.6,oz-cs*lerp(1.7,3,tight)-sn*side);
 if(!driving)mark.visible=camPos.distanceTo(look.set(player.x,1.6+c.jump,player.z))>.6;
 for(const g of signs){  // a sign between the camera and the hero is not drawn
  const t=(g.z-pivot.z)/(camPos.z-pivot.z||1e-6),x=lerp(pivot.x,camPos.x,t);g.mesh.visible=!(t>0&&t<1.05&&x>g.a-.4&&x<g.b+.4);}
 snap=false;
}
let rideUp=0;
function look_(dx,dy,touch){
 const k=touch?.0068:.0052;
 if(aboard()){orbit=angle(orbit-dx*k);lastDrag=performance.now()}
 else c.yaw=c.yaw-dx*k;
 c.pitch=clamp(c.pitch+dy*k*.8,!aboard()&&WORLD.me?.lie?.d>.3?-1:-.1,1.05);
}

// ---------- Passers-by ----------
const people=[];
P.walkers.push(...c.north.walkers);
function person(route,t,coat,legs,hair,skin,pace){
 const [ax,az,bx,bz,w]=P.walkers[route%P.walkers.length],len=Math.hypot(bx-ax,bz-az);
 const g=new T.Group(),m=col=>new T.MeshStandardMaterial({color:col,roughness:.9}),top=m(coat),low=m(legs),flesh=m(skin);
 const cap=(r,l,mt,x,y,z,parent=g)=>part(new T.CapsuleGeometry(r,l,4,10),mt,x,y,z,parent);
 cap(.19,.38,top,0,1.2,0).scale.z=.68;cap(.15,.1,low,0,.9,0).scale.z=.75;cap(.055,.06,flesh,0,1.53,0);
 part(new T.SphereGeometry(.135,16,12),flesh,0,1.68,.005,g).scale.set(.93,1.1,.95);
 part(new T.SphereGeometry(.142,16,10,0,Math.PI*2,0,Math.PI*.55),m(hair),0,1.705,-.012,g).rotation.x=-.3;
 const limbs=[];
 for(const s of [-1,1]){
  const leg=new T.Group();leg.position.set(s*.1,.92,0);g.add(leg);cap(.08,.66,low,0,-.4,0,leg);cap(.07,.12,black,0,-.84,.06,leg).rotation.x=Math.PI/2;
  const arm=new T.Group();arm.position.set(s*.25,1.4,0);g.add(arm);cap(.055,.46,top,0,-.27,0,arm);part(new T.SphereGeometry(.05,8,6),flesh,0,-.58,0,arm);
  limbs.push({leg,arm,s});
 }
 const shade=shadow.clone();shade.scale.set(.55,.55,1);scene.add(shade);scene.add(g);
 const lane=Math.min(.55,w*.22);
 const p={g,shade,limbs,ax,az,dx:(bx-ax)/len,dz:(bz-az)/len,len,lane,at:t*len,dir:1,pace,phase:t*9,x:0,z:0,off:0,wait:0};
 people.push(p);stepPerson(p,0);
}
function stepPerson(p,dt){
 p.down=Math.max(0,(p.down||0)-dt);p.stun=Math.max(0,(p.stun||0)-dt);p.scare=Math.max(0,(p.scare||0)-dt);
 if(p.free&&dt&&p.free(p,dt))return;const chat=p.stop>performance.now();
 const spot=(at,off)=>[p.ax+p.dx*at+p.dz*(p.lane*p.dir+off),p.az+p.dz*at-p.dx*(p.lane*p.dir+off)];
 let [x,z]=spot(p.at,p.off),go=1,dodge=0;
 const threat=driving&&Math.hypot(car.vx,car.vz)>1&&Math.hypot(car.x-x,car.z-z)<6.5;
 if(threat){const side=(x-car.x)*p.dz-(z-car.z)*p.dx;dodge=side>=0?2.1:-2.1;}
 else if(Math.hypot(player.x-x,player.z-z)<1&&!driving)go=0;
 else if(!driving){const o=cars.find(o=>o.root.visible&&onCar(...spot(p.at+p.dir,0),.3,o));if(o)dodge=1.6*(carLocal(x,z,o)[0]>0?1:-1);}
 if(p.down||p.stun||chat)go=0;
 if(dt){
  const off=damp(p.off,dodge,dodge?6:1.6,dt),[ox,oz]=spot(p.at,off);
  if(!blocked(ox,oz)||onAnyCar(ox,oz,.3))p.off=off;
  if(go){const next=p.at+p.dir*p.pace*(p.scare?2.3:1)*dt,[nx,nz]=spot(next,p.off);
   if(next<0||next>p.len||(!onAnyCar(nx,nz,.3)&&blocked(nx,nz))){p.dir*=-1;p.off=0}else p.at=next;
   p.phase+=p.pace*(p.scare?2:1)*dt*4.3;}
  [x,z]=spot(p.at,p.off);
 }
 p.x=x;p.z=z;p.g.position.set(x,.03+Math.abs(Math.cos(p.phase))*.025*go,z);
 const face=chat?Math.atan2(player.x-x,player.z-z):Math.atan2(p.dx*p.dir,p.dz*p.dir);p.g.rotation.y+=angle(face-p.g.rotation.y)*(dt?1-Math.exp(-8*dt):1);
 {p.fall=damp(p.fall||0,p.down>.5?1:0,p.down>.5?11:6,dt);p.g.rotation.order='YXZ';if(p.down)p.g.rotation.y=p.face+Math.PI;p.g.rotation.x=-1.45*p.fall-(p.stun?.28:0);p.g.position.y+=.16*p.fall}
 for(const l of p.limbs){const sw=Math.sin(p.phase)*l.s*.46*go;l.leg.rotation.x=sw;l.arm.rotation.x=-sw*.7;l.arm.rotation.z=l.s*.07;}
 p.shade.position.set(x,.1,z);
}
person(0,.12,'#47688c','#2c3038','#3b2618','#c99172',1.25);
person(0,.8,'#8c4b55','#3d3a44','#6b4a26','#d8a585',1.05);
person(1,.45,'#e3ddcf','#33465c','#1e1612','#b98063',1.1);
person(2,.3,'#4f6b4a','#2d2d30','#2a1c12','#d09a7c',1.35);
person(3,.6,'#6a5a86','#40444c','#8a6a3c','#c58e70',1.15);
person(4,.35,'#b4692f','#262a33','#17110d','#d6a283',1.3);
person(5,.4,'#3f5f7a','#2b2f3a','#3a281a','#d2a084',1.2);person(6,.3,'#a8493c','#35353d','#7a5a30','#dcae90',1);person(7,.5,'#6b6f45','#2c2c30','#1c1410','#c79274',1.3);
function peopleStep(dt){
 for(const p of people){
  if(dt)p.g.visible=p.shade.visible=Math.abs(p.z-player.z)<190;
  stepPerson(p,dt);
  if(!driving)continue;
  // A passer-by is never run over: the car is stopped short of them.
  const [a,b]=carLocal(p.x,p.z);
  if(Math.abs(a)<1.15&&Math.abs(b)<car.spec.half+.3){const ex=p.x-car.x,ez=p.z-car.z,d=Math.hypot(ex,ez)||1,vn=(car.vx*ex+car.vz*ez)/d;
   if(vn>0){car.vx-=ex/d*vn;car.vz-=ez/d*vn;}}
 }
}

// ---------- Per frame and state changes ----------
function update(dt){
 hitCool-=dt;bump=Math.max(0,bump-dt*.9);
 for(const g of signs)g.mesh.visible=true;
 for(const o of cars)if(o.door){o.doorT=Math.max(0,o.doorT-dt*1.3);o.door.rotation.y=Math.sin(Math.PI*o.doorT)*.95;}
 puffStep(dt);if(coast.size)coastStep(dt);
 if(riding){
  const o=riding.car;if(o.taken!==riding.id){if((riding.lost+=dt)>1.3)rideStop('Водитель вышел из машины')}else riding.lost=0;
  if(riding){player.set(o.x,0,o.z);vel.set(0,0,0);mark.rotation.y=o.h;c.jumpReset();mechAnim={gait:0,dstride:0,crouch:0};{const w=riding.uWas??o.u,gas=o.u>.3?clamp(.32+(o.u-w)/Math.max(dt,.004)*.22,0,1):0;riding.uWas=o.u;riding.gas=damp(riding.gas??0,gas,6,dt);engineTune(o.u,riding.gas,0,dt)}dash(o)}
 }
 if(driving){
  mechRace?.step(dt);drive(dt);player.set(car.x,0,car.z);vel.set(0,0,0);mark.rotation.y=car.h;c.jumpReset();
  mechAnim={gait:0,dstride:0,crouch:0};
  dash(car);
 }
}
// Needles in the car and the instrument on the screen.
function dash(o){const v=Math.abs(o.u)*3.6,k=Math.max(v,Math.hypot(o.vx||0,o.vz||0)*3.6);if(o.needles){const turn=(n,f)=>{n.rotation.z=(135-270*clamp(f,0,1))*Math.PI/180};turn(o.needles[0],gauge.rpm/9000);turn(o.needles[1],k/o.needles.top)}if(o.helm)o.helm.rotation.z=-o.steer*1.9;mechDash?.({speed:k,rpm:gauge.rpm,red:gauge.red,gear:gauge.gear,hand:driving&&keys.has('Space'),points:points>40?Math.round(points):0,guest:!!riding})}
// Sitting posture with the hands on the wheel.
// the shoes stand on the floor of the car, whatever the car and the height of the hero: thigh and shin are found from the place of the hips
const legSize=new T.Vector3();
function sitLegs(j,s,lean,at,room){
 const L=j['leg'+s],N=j['knee'+s],F=j['foot'+s];if(!N||!F)return;j.hips.getWorldScale(legSize);const k=legSize.y||1,a=N.position.length()*k,b=F.position.length()*k,drop=at.y+(L.position.y*Math.cos(lean))*k-room.floor-.105*k,full=(a+b)*.985;
 const v=Math.max(-.12,Math.min(drop,full*.9)),far=Math.max(.2,Math.min(room.toe-at.z-.19*k,.80-.55*Math.max(0,v),Math.sqrt(full*full-v*v)));
 const r=Math.max(Math.abs(a-b)+.02,Math.min(full,Math.hypot(v,far))),up=Math.atan2(far,v)+Math.acos(clamp((a*a+r*r-b*b)/(2*a*r),-1,1)),bend=Math.PI-Math.acos(clamp((a*a+b*b-r*r)/(2*a*b),-1,1));
 L.rotation.set(lean-up,0,s*.05);N.rotation.x=bend;F.rotation.x=up-bend-.12;return up}
// both hands hold the rim and go round with it; a passenger keeps them on his knees. M: from the breast to the car
const armM=new T.Matrix4(),armI=new T.Matrix4(),armS=new T.Vector3(),armT=new T.Vector3(),armP=new T.Vector3(),armU=new T.Vector3(),armQ=new T.Quaternion(),armE=new T.Euler();
function sitArm(j,s,lean,at,to,wide){
 const A=j['arm'+s],E=j['elbow'+s],W=j['palm'+s];if(!A||!E||!W)return;const k=legSize.y||1;armM.compose(armP.set(at.x,at.y,at.z),armQ.setFromEuler(armE.set(-lean,0,0)),armS.set(k,k,k));
 for(const n of [j.spine,j.chest,j['clav'+s]])if(n){n.updateMatrix();armM.multiply(n.matrix)}
 armT.copy(to).applyMatrix4(armI.copy(armM).invert()).sub(A.position);const a=E.position.length(),b=W.position.length(),d=Math.min(armT.length(),(a+b)*.985),x=clamp((a*a+d*d-b*b)/(2*a*d),-1,1);armT.normalize();
 armP.set(s*wide,-1,-.25);armP.addScaledVector(armT,-armP.dot(armT)).normalize();armS.copy(armT).multiplyScalar(a*x).addScaledVector(armP,a*Math.sqrt(1-x*x));   // the elbow hangs down and a little out
 A.quaternion.setFromUnitVectors(armU.copy(E.position).normalize(),armP.copy(armS).normalize());armT.multiplyScalar(d).sub(armS).normalize().applyQuaternion(armQ.copy(A.quaternion).invert());E.quaternion.setFromUnitVectors(armU.copy(W.position).normalize(),armT)}
// the hand lies on the rim: the fingers go over it, the palm looks at the hub, at any turn of the wheel. (x,y,z): to the hub
const gripA=new T.Matrix4(),gripB=new T.Matrix4(),gripF=new T.Vector3(),gripD=new T.Vector3(),gripX=new T.Vector3(),gripQ=new T.Quaternion();
const gripBase=(m,d,f)=>m.makeBasis(d,f,gripX.crossVectors(d,f));
function sitGrip(j,s,x,y,z,s0,c0){
 gripF.set(-s*.94,0,-.34).normalize();gripBase(gripB,gripD.set(0,-1,0),gripF).transpose();
 const w=clamp(-s*x,0,1),u=s*y/c0*w,v=-s*x*w;   // up along the rim
 const n=.4*w-.12;gripD.set(x*n+u*.62,y*n+v*.62*c0-s0*.74,z*n+v*.62*s0+c0*.74).normalize();gripF.set(x*.8,y*.8-s0*.6,z*.8+c0*.6).addScaledVector(gripD,-gripF.dot(gripD)).normalize();
 gripQ.setFromRotationMatrix(gripA.extractRotation(armM)).multiply(j['arm'+s].quaternion).multiply(j['elbow'+s].quaternion).invert();
 j['palm'+s].quaternion.setFromRotationMatrix(gripBase(gripA,gripD,gripF).multiply(gripB)).premultiply(gripQ)}
// a tall hero under a low roof leans until the head fits
function sitLean(j,lean,at,room,behind){const h=((j.head.rest?.y||1.67)-(j.hips.rest?.y||1)+.2)*(legSize.y||1),miss=q=>at.y+h*Math.cos(q)-(room.roof(at.z-Math.sin(q)*(h-.1))-.04);let best=lean,m=miss(lean);for(let i=1;i<=8&&m>0;i++){const q=behind?lean-i*.07:lean+i*.04,v=miss(q);if(v<m){m=v;best=q}}return best}
const gripAt=new T.Vector3();
function sitPose(j,steer,guest,lean=0,at,room){
 if(at){j.hips.getWorldScale(legSize);lean=sitLean(j,lean,at,room,guest>1)}
 j.hips.position.x=0;j.hips.rotation.set(-lean,0,0);j.spine.rotation.set(-.1,0,0);j.chest.rotation.set(.02,0,0);j.neck.rotation.set(.06+lean*.45,0,0);j.head.rotation.set(lean*.5,-steer*.25,0);
 for(const s of [-1,1]){
  j['leg'+s].rotation.set(-1.5+lean*.8,0,s*.07);j['knee'+s].rotation.x=.5;j['foot'+s].rotation.x=.55;
  j['arm'+s].rotation.set(-.87-lean*.45-s*steer*.16,0,-s*(.25-lean*.35));j['elbow'+s].rotation.x=Math.min(-.16,-.92+lean*2.8);j['palm'+s].rotation.y=-s*.3;
  if(guest){j['arm'+s].rotation.set(-.42,0,s*.02);j['elbow'+s].rotation.x=-.62}
  if(at){const up=sitLegs(j,s,lean,at,room);if(up===undefined)continue;
   if(guest){const l=j['knee'+s].position.length()*legSize.y*.74;sitArm(j,s,lean,at,gripAt.set(at.x+s*.125,at.y-Math.cos(up)*l+.105,at.z+Math.sin(up)*l),.55);j['palm'+s].rotation.set(-.1,-s*.5,0)}
   else{const [x,y,z,r]=room.helm,q=(s>0?.42:Math.PI-.42)+clamp(-steer*1.9,-1,1),R=r+.045,cq=Math.cos(q),sq=Math.sin(q),w=clamp(s*cq,0,1),c0=Math.cos(.42),s0=Math.sin(.42);sitArm(j,s,lean,at,gripAt.set(x+cq*R+s*sq*.05*w,y+sq*R*c0-s*cq*.05*w*c0+.075*s0,z+sq*R*s0-s*cq*.05*w*s0-.075*c0),.75);sitGrip(j,s,-cq,-sq*c0,-sq*s0,s0,c0)}}
 }
}
// A fresh, self-contained copy of a car for scenes outside free roam (the duel). Not added to any scene.
//   const car=mechApi.model('blue',{driver:1});  // driver: hero index 0..5, or omit for an empty car
// Nose points to +z, origin is on the ground under the middle, size is in metres. Add car.group where needed.
//   car.roll(metres)  spins the wheels as if the car had moved that far (negative = backwards)
//   car.steer(angle)  turns the front wheels and the steering wheel, radians, positive = left
//   car.door(k)       opens the right front door, k from 0 to 1 (blue only)
//   car.dispose()     frees the geometry; materials are shared between copies
function model(name='blue',{driver,seat=0}={}){
 const o=buildCar(name),r=o.spec.r||.37;let spin=0,actor=null;
 if(driver!==undefined&&o.spec.seated&&c.driver){const sk=o.spec.seatK||o.spec.shape||'blue',seatS=CARS.seatOf(sk,seat);o.sit=[seatS.lean,seatS,CARS.roomOf(sk,seat)];
  actor=c.driver(driver);
  if(actor){const j=actor.actor.joints;actor.actor.shade.visible=false;sitPose(j,0,seat,...o.sit);actor.group.position.set(seatS.x,seatS.y-j.hips.rest.y,seatS.z);o.shell.add(actor.group);}
 }
 return {group:o.root,nose:'+z',halfLength:o.spec.half,wheelRadius:r,wheels:o.wheels.map(w=>w.wheel),frontPivots:o.wheels.filter(w=>w.front).map(w=>w.pivot),
  roll(d){spin+=d/r;for(const w of o.wheels)w.wheel.rotation.x=spin},
  steer(a){for(const w of o.wheels)if(w.front)w.pivot.rotation.y=a;if(o.helm)o.helm.rotation.z=-a*3.7;if(actor)sitPose(actor.actor.joints,a*2,seat,...o.sit)},
  door(k){if(o.door)o.door.rotation.y=Math.max(0,Math.min(1,k))*.95},
  dispose(){o.root.traverse(m=>m.geometry&&!m.isSkinnedMesh&&m.geometry.dispose());if(actor){actor.actor.model.geometry.dispose();actor.actor.model.skeleton.dispose()}}};
}
// Called after pose(): puts the hero behind the right-hand wheel.
const hip=new T.Vector3(),seatAt=new T.Vector3();
function seat(){
 if(!aboard()||!car.spec.seated)return;const at=seatIn(car,riding?riding.seat:0);
 const actor=c.actor();if(!actor)return;
 const j=actor.joints;
 actor.shade.visible=false;c.rig.position.set(0,0,0);
 const cyc=car.spec.bike;if(cyc)BIKE.lean(j);else sitPose(j,car.steer,riding?riding.seat:0,at.lean,at,roomIn(car,riding?riding.seat:0));if(indoors())j.head.scale.setScalar(.001);
 car.root.updateMatrixWorld(true);
 mark.rotation.set(car.pitch+(car.tilt||0),car.h,car.roll);mark.updateMatrixWorld();
 hip.set(0,j.hips.rest.y*c.rig.scale.y,0).applyQuaternion(mark.quaternion);
 mark.position.copy((cyc?seatAt.set(0,...BIKE.HIP):seatAt.set(at.x,at.y,at.z)).applyMatrix4(car.shell.matrixWorld)).sub(hip);
 if(cyc){mark.updateMatrixWorld(true);BIKE.limbs(T,j,car)}
}
function hud(){
 const seatCar=!aboard()&&c.active()&&!nearCar()?nearSeat():null,show=aboard()||!!seatCar||(c.active()&&!!nearCar());
 if(button.hidden===show)button.hidden=!show;
 const label=aboard()?(PHONE?'Выйти':'Выйти · F'):seatCar?'Сесть к другу: '+c.nameOf(seatCar.taken)+(PHONE?'':' · F'):((nearCar()?.spec.title||'За руль')+(PHONE?'':' · F'));if(button.textContent!==label)button.textContent=label;
 const bar=$('mechStamina');bar.hidden=aboard()||stamina>99.5;bar.firstElementChild.style.width=stamina+'%';bar.classList.toggle('low',tired);
}
function leave(){
 rideStop();
 for(const g of signs)g.mesh.visible=true;
 if(driving){const spot=exitSpot();setDriving(false);if(spot)player.set(spot[0],0,spot[1]);car.vx=car.vz=car.w=car.u=0;car.roll=car.pitch=0;place(car);tell(car);}
 button.hidden=true;$('mechStamina').hidden=true;mark.visible=true;engineStop();
}
function reset(){
 if(driving)setDriving(false);leave();for(const o of cars)o.root.visible=true;if(c.netId?.())for(const o of cars)place(o);else park();car=cars[0];
 lean=pitchLean=crouch=crouchV=dip=0;heading=null;stamina=100;tired=false;orbit=0;snap=true;mark.rotation.x=mark.rotation.z=0;
}
function hide(){leave();for(const o of cars){o.root.visible=false;o.shade.visible=false;}}
function suspend(){mechDash?.(0);{const j=c.actor()?.joints;if(j?.head)j.head.scale.setScalar(1)}mark.visible=true;mark.rotation.x=mark.rotation.z=0;if(aboard())engineStop();}
function resume(){if(aboard()){mechDash?.(1);mark.visible=showDriver();engineStart();}snap=true;}

// ---------- Switching heroes on the spot ----------
const swap=id=>{if(!c.active())return;if(aboard()&&car.spec.bike&&id===8)return;c.hero(id);haptic('pick');if(aboard())mark.visible=showDriver();};
$('mechPrev').onclick=()=>{swap(c.heroId()-1);c.focus()};$('mechNext').onclick=()=>{swap(c.heroId()+1);c.focus()};
addEventListener('keydown',e=>{const n=/^(Digit|Numpad)([1-9])$/.exec(e.code);if(n&&!e.repeat&&c.active()&&$('garage').hidden){e.preventDefault();swap(+n[2]-1)}});
function minimap(g,mapX,mapZ){
 for(const o of cars)if(o.root.visible&&!(driving&&o===car)){g.save();g.translate(mapX(o.x),mapZ(o.z));g.rotate(-o.h);g.fillStyle=o.spec.color;g.strokeStyle='#14181f';g.lineWidth=2;g.fillRect(-4,-8,8,16);g.strokeRect(-4,-8,8,16);g.restore();}
}
// ---------- Cars and passengers of other players (net.js) ----------
const told={},round2=v=>Math.round(v*100)/100;
function tell(o){told[o.name]=[o.name,round2(o.x),round2(o.z),round2(o.h)];c.onPark?.(told[o.name]);}
const moved=()=>Object.values(told);
const carNamed=(n,from)=>{const o=cars.find(q=>q.name===n);if(o||typeof n!=='string'||!CALLED.test(n)||cars.length>31)return o;const q=makeCar(n);q.owner=from;q.root.visible=!c.active||c.active()||driving;cars.push(q);return q};
function drop(o){if(!o||HOME.includes(o.name))return;const i=cars.indexOf(o);if(i<0)return;if(driving&&o===car)return;if(riding?.car===o)rideStop('');cars.splice(i,1);delete told[o.name];scene.remove(o.root,o.shade);o.root.traverse(m=>{if(m.geometry)m.geometry.dispose()});o.shade.material.dispose();if(car===o)car=cars[0]}
const mine=[],MY=Math.random().toString(36).slice(2,7).padEnd(5,'x');let myNo=0;
// A new car appears beside the hero; the fourth one takes the place of the oldest.
// tag: the end of the name of an own car (see carlook.js); the same own car is never twice on the street. -> the car
function call(kind,hex,tag){if(kind==='klaus'&&barred({name:kind}))return false;
 if(!KINDS.includes(kind)&&!(/^(own|bike\d)/.test(kind)&&SPECS[kind])||!/^#[0-9a-f]{6}$/i.test(hex))return false;if(riding){notify('Сначала выйди из машины');return false}
 const half=SPECS[kind].half,free=(x,z,h)=>{for(const k of [-half+.5,-half/2,0,half/2,half-.5])for(const s of [-.8,.8]){const X=x+Math.sin(h)*k+Math.cos(h)*s,Z=z+Math.cos(h)*k-Math.sin(h)*s;if(c.solid(X,Z)||cars.some(o=>o!==swapOut&&o.root.visible&&onCar(X,Z,.35,o))||solids.some(([a,b,d,e])=>X>a-.1&&X<b+.1&&Z>d-.1&&Z<e+.1))return false}return true};
 // everybody has one car and one bicycle on the street: a new one takes the place of the old one
 if(tag)for(const q of mine.filter(q=>!!q.spec.bike===!!SPECS[kind].bike&&!(driving&&q===car)&&!q.taken)){mine.splice(mine.indexOf(q),1);c.onDrop?.(q.name);drop(q)}
 const swapOut=driving?car:null;let at=null;
 if(swapOut&&Math.hypot(car.vx,car.vz)>3){notify('Сначала притормози');return false}
 if(swapOut)at=[car.x,car.z,car.h];
 else{const f=mark.rotation.y;search:for(const r of [3.4,4.6,6,8,11,15])for(const a of [0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,3.1])for(const t of [Math.PI/2,0]){const x=player.x+Math.sin(f+a)*r,z=player.z+Math.cos(f+a)*r;if(free(x,z,f+t)){at=[x,z,f+t];break search}}}
 if(!at){notify('Здесь тесно, отойди на дорогу');return false}
 const o=carNamed(kind+':'+hex.slice(1).toLowerCase()+'~'+(tag||MY+(myNo++).toString(36)));if(!o){notify('Машин уже слишком много');return false}
 Object.assign(o,{x:at[0],z:at[1],h:angle(at[2])});o.root.visible=true;place(o);
 if(swapOut){driving=false;for(const k of ['vx','vz','u','w'])swapOut[k]=0;car=o;driving=true;for(const w of o.wheels)w.last=null;if(mine.includes(swapOut)){mine.splice(mine.indexOf(swapOut),1);c.onDrop?.(swapOut.name);drop(swapOut)}else{if(P.cars[swapOut.name])park_(swapOut);tell(swapOut)}mark.visible=showDriver();snap=true}
 else tell(o);
 mine.push(o);while(mine.length>3){const old=mine.shift();if(old===car&&driving||old.taken){mine.push(old);break}c.onDrop?.(old.name);drop(old)}
 haptic('door');burst(300,.25,.14);return o;
}
const dropNamed=(n,from)=>{const o=cars.find(q=>q.name===n);if(o&&o.owner===from)drop(o)},dropOf=from=>{for(const o of cars.filter(q=>q.owner===from))drop(o)};
function parked(v,from){const o=Array.isArray(v)&&carNamed(v[0],from);if(!o||!v.slice(1,4).every(Number.isFinite)||driving&&o===car)return;delete told[o.name];Object.assign(o,{x:clamp(v[1],-12000,12000),z:clamp(v[2],-12000,12000),h:v[3],vx:0,vz:0,w:0,u:0,roll:0,pitch:0,steer:0,taken:null});place(o);}
function ghost(id,name,x,z,h,steer,u,dt,sliding=0){  // a car somebody else is driving
 const o=carNamed(name,id);if(!o||driving&&o===car&&id>c.myNet())return null;
 if(driving&&o===car){setDriving(false);const spot=exitSpot();if(spot)player.set(spot[0],0,spot[1]);notify('Эту машину занял другой игрок')}
 for(const q of cars)if(q!==o&&q.taken===id)q.taken=null;
 const bend=o.ride&&dt>0?damp(o.roll>1||!o.taken?0:o.roll,-clamp(Math.atan(angle(h-o.h)/dt*u/9.8),-.62,.62),5,dt):0;o.taken=id;delete told[name];Object.assign(o,{x,z,h,steer,u,vx:Math.sin(h)*u,vz:Math.cos(h)*u,roll:bend,pitch:0});if(o.ride)BIKE.spin(o.ride,u*dt,Math.abs(u)>.4,u);heave(o,Math.min(dt,.05));place(o);trail(o,sliding>0,sliding<0,Math.min(1,Math.abs(sliding)/7),dt);
 o.spin+=u*dt/(o.spec.r||.37);for(const w of o.wheels){w.wheel.rotation.x=o.spin;if(w.front)w.pivot.rotation.y=o.ride?steer*lerp(.5,.09,clamp(Math.abs(u)/8,0,1)):steer*.42+(w.toe||0)}if(o.helm)o.helm.rotation.z=-steer*3.7*.5;
 return o;
}
function release(id){for(const o of cars)if(o.taken===id){o.taken=null;o.vx=o.vz=o.u=0}}
const free=()=>cars.forEach(o=>o.taken=null);
function passenger(o,root,rig,actor,seat=0){const at=seatIn(o,seat>0&&seat<4?seat:0);  // puts another player's hero behind the wheel
 rig.visible=!!o.spec.seated;if(!o.spec.seated)return;
 actor.shade.visible=false;rig.position.set(0,0,0);const cyc=o.spec.bike&&BIKE.can(actor.joints);if(cyc)BIKE.lean(actor.joints);else sitPose(actor.joints,o.steer,seat,at.lean,at,roomIn(o,seat>0&&seat<4?seat:0));o.root.updateMatrixWorld(true);
 root.rotation.set(o.pitch+(o.tilt||0),o.h,o.roll);root.updateMatrixWorld();
 hip.set(0,actor.joints.hips.rest.y*rig.scale.y,0).applyQuaternion(root.quaternion);root.position.copy((cyc?seatAt.set(0,...BIKE.HIP):seatAt.set(at.x,at.y,at.z)).applyMatrix4(o.shell.matrixWorld)).sub(hip);
 if(cyc){root.updateMatrixWorld(true);BIKE.limbs(T,actor.joints,o)}
}
const strideRate=real=>Math.PI*2/(real<4.3?lerp(1.25,2.4,real/4.3):lerp(2.4,3.5,clamp((real-4.3)/3.9,0,1)));
function go(x,z){  // jump to a place on the map, together with the car
 if(riding){notify('Сначала выйди из машины');return false}
 if(driving){let q=0;while(blocked(x+q,z+q)||onAnyCarBut(x+q,z+q))if((q+=1.2)>12)break;Object.assign(car,{x:x+q,z:z+q,vx:0,vz:0,w:0,u:0});for(const w of car.wheels)w.last=null;place(car);player.set(car.x,0,car.z)}
 else{let q=0;while(!clear(x+q,z+q))if((q+=.7)>9)break;player.set(x+q,0,z+q);vel.set(0,0,0)}
 snap=true;return true;
}
const onAnyCarBut=(x,z)=>cars.some(o=>o!==car&&o.root.visible&&onCar(x,z,1.4,o));
// for race.js: sit in a given car at a given place, and leave it again
function raceIn(name,x,z,h){if(riding)rideStop('');if(driving)leave();const o=carNamed(name);if(!o)return null;wreck.fix(o);Object.assign(o,{x,z,h,vx:0,vz:0,u:0,w:0,steer:0,gas:0,roll:0,pitch:0,slide:0,taken:null});for(const w of o.wheels)w.last=null;o.root.visible=true;place(o);car=o;setDriving(true);points=0;setDrift(false);c.jumpReset();vel.set(0,0,0);player.set(x,0,z);c.yaw=angle(h+Math.PI);orbit=0;snap=true;return o}
function raceOut(x,z){if(driving)setDriving(false);car.vx=car.vz=car.u=car.w=0;const o=car;car=cars[0];if(CALLED.test(o.name)){c.onDrop?.(o.name);drop(o)}player.set(x,0,z);vel.set(0,0,0);snap=true}
const raceSnap=()=>{snap=true;place(car);for(const w of car.wheels)w.last=null};
// a car made by the player (owncar.js): its measures come into the same lists as the others
function own(id,o){const D=o.K;SPECS[id]={...common,title:o.title,seated:true,seatK:id,shape:o.glb?'cross':id,engine:o.engine,build:o.glb?null:shapeCar(id),glb:o.glb,axles:D.axles,r:D.r,half:D.half,wheelbase:Math.max(1.8,D.axles[0]-D.axles[1]),drive:o.drive,vmax:o.vmax,brake:o.vmax>45?18:14,lat:o.vmax>45?14:13.5,paint:o.paint};if(o.glb)CARS.SEAT[id]=o.seat;if(!o.glb){CARS.K[id]=D;CARS.SEAT[id]=o.seat;CARS.forget(id)}
 for(const q of cars)if(q.name.startsWith(id+':')&&!(driving&&q===car)&&riding?.car!==q){scene.remove(q.root);const b=buildCar(q.name);b.root.rotation.order='YXZ';delete q.dmg;Object.assign(q,b);scene.add(q.root);q.shade.scale.set(1.65,q.spec.half*2,1);place(q)}}
const ownGone=id=>{for(const o of cars.filter(q=>q.name.startsWith(id+':')&&mine.includes(q)&&!(driving&&q===car))){c.onDrop?.(o.name);mine.splice(mine.indexOf(o),1);drop(o)}delete SPECS[id]};
return mechApi={own,ownGone,wreck,hurt,repair,get hurts(){return cars.filter(o=>o.dmg&&(wreck.any(o)||o.dmg.fire)).map(o=>[o.name,...wreck.code(o)])},get onIce(){return onIce&&!aboard()},get iceBoost(){return iceBoost},icePush,burst,shift(dx,dz){player.x+=dx;player.z+=dz;focus.x+=dx;focus.z+=dz},glideOff(){glideSound(0,0,.1)},get carY(){return car.y||0},liftAt,raceIn,raceOut,raceSnap,call,dropNamed,dropOf,KINDS,specOf,setEngine,go,setDrift,get drift(){return drift},get braking(){return car.stopping},get riding(){return riding},get atWheel(){return driving},carOf:id=>cars.find(o=>o.taken===id),model,moved,parked,home(n){const o=cars.find(q=>q.name===n);if(o&&!o.taken&&!(driving&&o===car)){coast.delete(o);o.roll=o.lie=0;o.fell=false;delete told[n];park_(o)}},ghost,release,free,passenger,stride:strideRate,toggleOut(){if(driving){car.vx=car.vz=car.u=0;leave()}else if(riding)rideStop('')},get car(){return car},cars,seat,player,vel,mark,ctx:c,people,solids,trunks,walk,body,follow,look:look_,update,hud,peopleStep,blocks,reset,leave,hide,suspend,resume,minimap,toggle,park,
 view:nextView,get inside(){return indoors()},get firstPerson(){return !aboard()&&viewOf()===0},get gauge(){return gauge},get points(){return points},
 lens:()=>indoors()?66:55+9*clamp((Math.hypot(car.vx,car.vz)-6)/16,0,1)+(mechRace?.fov||0),
 get driving(){return aboard()},get stamina(){return stamina},get crouch(){return crouch}};
}
