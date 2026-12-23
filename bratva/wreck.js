// Damage of the cars: dents where the blow came, bent wheels, cracked and falling glass, a tired engine, smoke, fire.
// mech.js makes one per game: WRECK({T,scene,puffMap,burst,phone,glasses}). Everything about a car is kept in o.dmg.
const WRECK=env=>{
const {T,scene,puffMap,burst,phone,glasses}=env,KEYS=['bumper','rear','glass','engine','gearbox','fl','fr','rl','rr'],NAMES={bumper:'Передний бампер',rear:'Задний бампер',glass:'Стёкла',engine:'Двигатель',gearbox:'Коробка передач',fl:'Левое переднее колесо',fr:'Правое переднее колесо',rl:'Левое заднее колесо',rr:'Правое заднее колесо'};
const fresh=()=>({...Object.fromEntries(KEYS.map(k=>[k,0])),fire:0,burn:0,cool:0,dents:[]}),of=o=>o.dmg??=fresh(),level=v=>v<.12?0:v<.4?1:v<.72?2:3;
const noise=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const BURN=15;
const at=(o,x,y,z)=>{const s=Math.sin(o.h),k=Math.cos(o.h);return [o.x+x*k+z*s,(o.g||0)+y,o.z-x*s+z*k]};
/* ---- cracked glass: the same pane with a web of cracks, drawn in the shader ---- */
let cracked=null;
function crackM(){if(cracked)return cracked;cracked=new T.MeshStandardMaterial({color:'#b9c6cc',roughness:.35,metalness:.1,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide});
 cracked.userData.dry=true;cracked.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCr;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCr=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vCr;vec2 crH(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float crW(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),r=g+crH(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`).replace('#include <map_fragment>',`#include <map_fragment>
{vec2 q=vec2(vCr.x+vCr.z*.93,vCr.y*1.25+vCr.z*.31);float w=min(crW(q*5.),crW(q*13.+3.)*1.5),l=1.-smoothstep(.015,.075,w);diffuseColor.a*=.16+.8*l;diffuseColor.rgb=mix(diffuseColor.rgb*.5,vec3(.93,.97,1.),l);}`)};return cracked}
const each=(o,f)=>o.shell.traverse(m=>{if(m.isMesh)f(m)});
const isGlass=m=>glasses().includes(m.userData.first||m.material);
/* ---- dents: the skin of the body is pushed in around the place of the blow ---- */
const inv=new T.Matrix4(),toShell=new T.Matrix4(),back=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3(),nrm=new T.Matrix3();
function dent(o,x,z,nx,nz,deep){   // x,z: the place, nx,nz: where the blow pushes, all in the measures of the car
 o.root.updateMatrixWorld(true);inv.copy(o.shell.matrixWorld).invert();const rad=.8+deep*1.7;
 each(o,m=>{const g0=m.geometry,p0=g0.attributes.position;if(!p0||p0.count<4||m.userData.torn||m.isInstancedMesh&&m.count!==1)return;
  toShell.multiplyMatrices(inv,m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(0,back);toShell.multiply(back)}
  if(!g0.boundingSphere)g0.computeBoundingSphere();v.copy(g0.boundingSphere.center).applyMatrix4(toShell);if(Math.hypot(v.x-x,v.z-z)>g0.boundingSphere.radius+rad+.3)return;
  if(!m.userData.dent){m.userData.dent=g0;m.geometry=g0.clone()}
  const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,q=m.userData.dent.attributes.position;back.copy(toShell).invert();nrm.getNormalMatrix(back);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(toShell);const r=Math.hypot(v.x-x,(v.y-.62)*.62,v.z-z);if(r>=rad)continue;
   const cell=noise(Math.round(v.x*6),Math.round(v.y*7),Math.round(v.z*6)),k=(1-r/rad),d=deep*k*(.62+.7*cell);w.copy(v);v.x+=nx*d;v.z+=nz*d;v.y-=d*.16*(v.y>.5?1:-.4);
   v.applyMatrix4(back);w.fromBufferAttribute(q,i);if(v.distanceTo(w)>.46)v.sub(w).setLength(.46).add(w);p.setXYZ(i,v.x,v.y,v.z);
   if(n){w.fromBufferAttribute(n,i);const f=Math.min(.75,k*deep*3.4);w.x+=(cell-.5)*f;w.y+=(noise(cell*9,1,2)-.5)*f;w.z+=(noise(cell*7,5,3)-.5)*f;w.normalize();n.setXYZ(i,w.x,w.y,w.z)}}
  p.needsUpdate=true;if(n)n.needsUpdate=true})}
/* ---- shards, smoke and flames: small sprites shared by all cars ---- */
const flakes=[],smokes=[];
{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.055,.012,0,.02,.06,.01]),3));g.computeVertexNormals();const m=new T.MeshBasicMaterial({color:'#d7e6ec',side:T.DoubleSide,transparent:true,opacity:.8});
 for(let i=0;i<(phone?18:36);i++){const s=new T.Mesh(g,m);s.visible=false;s.t=0;scene.add(s);flakes.push(s)}
 for(let i=0;i<(phone?26:54);i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffMap,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.t=0;scene.add(s);smokes.push(s)}}
let fi=0,si=0;
const LAMP=phone?null:new T.PointLight('#ffb45c',0,16,1.6);if(LAMP)LAMP.visible=false;
function shards(o,n){for(let i=0;i<n;i++){const s=flakes[fi=(fi+1)%flakes.length],a=Math.random()*6.28;s.visible=true;s.t=1.3;s.position.set(o.x+(Math.random()-.5)*1.5,(o.g||0)+1.05+Math.random()*.4,o.z+(Math.random()-.5)*1.5);s.d=[(o.vx||0)*.4+Math.cos(a)*2,1+Math.random()*2,(o.vz||0)*.4+Math.sin(a)*2];s.rotation.set(a,a*2,a*3);s.scale.setScalar(.7+Math.random()*1.4)}burst(5200,.3,.4,'bandpass');burst(7600,.16,.7,'highpass')}
function puff(o,flame,dark){const s=smokes[si=(si+1)%smokes.length],z=(o.dmg.nose??1)*(o.spec.half*.62);s.visible=true;s.flame=flame;s.t=s.life=flame?.55:1.5;s.position.set(...at(o,(Math.random()-.5)*(flame?1.25:.7),flame?.75+Math.random()*.35:1.05,z*(flame?.55+Math.random()*.7:1)));s.d=[(o.vx||0)*.5,flame?2.1:1.5,(o.vz||0)*.5];s.size=flame?.6+Math.random()*.65:.8;const hot=flame&&Math.random()<.22;s.material.blending=hot?T.AdditiveBlending:T.NormalBlending;s.material.color.set(flame?(hot?'#a8691c':Math.random()<.4?'#e8400c':Math.random()<.6?'#ff8a1a':'#ffc642'):dark?'#2c2b2c':'#b9bcbf');if(s.was!==hot){s.material.needsUpdate=true;s.was=hot}}
/* ---- a torn off bumper: hangs on one side, later lies on the road ---- */
const barGeo=(()=>{const g=new T.BoxGeometry(1.52,.17,.06,14,2,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-x*x*.2);p.setY(i,p.getY(i)+Math.sin(x*4)*.012)}g.computeVertexNormals();return g})(),lost=[];
function bar(o,key,z){const d=of(o),v=d[key],id='bar_'+key;let m=o[id];if(v<.6){if(m)m.visible=false;o[id+'off']=0;return}
 if(!m){m=o[id]=new T.Mesh(barGeo,new T.MeshStandardMaterial({color:o.spec.paint||o.spec.color,roughness:.45,metalness:.2}));m.userData.torn=true;m.castShadow=true;o.shell.add(m)}
 const side=d.fl>d.fr||d.rl>d.rr?1:-1;m.position.set(side*.1,.3,z*(o.spec.half+.02));m.rotation.set(.25,z<0?Math.PI:0,side*z*.24);
 if(v>.93&&!o[id+'off']){o[id+'off']=1;const s=lost.length>5?lost.shift():new T.Mesh(barGeo,m.material);s.material=m.material;if(!s.parent)scene.add(s);const [x,,y]=at(o,.6*side,0,z*(o.spec.half+1.1));s.position.set(x,(o.g||0)+.1,y);s.rotation.set(-1.4,o.h+.5*side,.1);s.visible=true;lost.push(s);burst(700,.25,.2)}
 m.visible=!o[id+'off']}
/* ---- looks after the numbers ---- */
function looks(o){const d=of(o);
 for(const q of o.wheels){const left=q.pivot.position.x>0,v=d[(q.front?'f':'r')+(left?'l':'r')],k=v>.3?(v-.3)/.7:0,side=left?1:-1;q.home??=q.pivot.position.x;q.toe=side*k*(q.front?.5:.22);q.pivot.rotation.z=-side*k*.36;q.pivot.position.x=q.home-side*k*.05;if(!q.front)q.pivot.rotation.y=q.toe}
 bar(o,'bumper',1);bar(o,'rear',-1);
 const lv=d.glass>.78?2:d.glass>.3?1:0;if((o.glassLv||0)!==lv){const more=lv>(o.glassLv||0);o.glassLv=lv;each(o,m=>{if(isGlass(m)){m.userData.first??=m.material;m.material=lv===1?crackM():m.userData.first;m.visible=lv<2}});if(more)shards(o,lv===2?flakes.length:9)}
 const black=d.fire===2;if(!!o.black!==black){o.black=black;each(o,m=>{if(isGlass(m)||m.userData.torn||Array.isArray(m.material))return;if(black){m.userData.paint=m.material;const c=m.material.clone();c.color?.multiplyScalar(.09);if('emissiveIntensity' in c)c.emissiveIntensity=0;c.roughness=1;c.metalness=0;if('clearcoat' in c)c.clearcoat=0;c.onBeforeCompile=m.material.onBeforeCompile;c.customProgramCacheKey=m.material.customProgramCacheKey;m.material=c}else if(m.userData.paint){m.material=m.userData.paint;m.userData.paint=null}})}}
const api={KEYS,NAMES,level,of,
 // a blow of v m/s at the circle `off`, pushing along nx,nz; -> true when something broke
 blow(o,off,nx,nz,v){const d=of(o);if(o.spec.bike||v<4.6||d.cool>0)return false;d.cool=.28;const s=Math.sin(o.h),k=Math.cos(o.h),front=nx*s+nz*k,left=nx*k-nz*s,a=Math.min(.95,(v-4)*.036),add=(n,q)=>{if(q>.012)d[n]=Math.min(1,d[n]+q)},hit=left>0?'r':'l';
  if(front<-.35){add('bumper',a*1.7);add('engine',a*.72);add('glass',a*.85);if(Math.abs(left)>.12||off&&Math.abs(d.side||0)>.1)add('f'+hit,a*1.15);else{add('fl',a*.3);add('fr',a*.3)}d.nose=1}
  if(front>.45){add('rear',a*1.7);add('gearbox',a*.6);add('glass',a*.55);add('r'+hit,a*.55)}
  if(Math.abs(left)>.5){add((off>=0?'f':'r')+hit,a*1.35);if(off<=0)add('r'+hit,a*.6);add('glass',a*.7);add('gearbox',a*.45);add('engine',off>0?a*.3:a*.1)}
  const x=-left*.86,z=off-front*.9;dent(o,x,z,left,front,.07+a*.42);d.dents.push([x,z,left,front,a].map(q=>+q.toFixed(2)));if(d.dents.length>14)d.dents.shift();
  if(d.engine>.94&&!d.fire){d.fire=1;d.burn=0}looks(o);return true},
 pull(o){const d=o.dmg;return d?(Math.max(0,d.fl-.3)-Math.max(0,d.fr-.3))*.52+(Math.max(0,d.rl-.4)-Math.max(0,d.rr-.4))*.16:0},
 // what is left of the car: speed, power and grip
 worn(o,K,t){const d=o.dmg;if(!d||!(d.engine+d.gearbox+d.fl+d.fr+d.rl+d.rr))return K;const wheels=Math.max(d.fl,d.fr,d.rl,d.rr),miss=d.gearbox>.4&&t%2.4<d.gearbox*.5?.15:1;
  return {...K,vmax:K.vmax*(1-.42*d.engine)*(1-.38*wheels),drive:d.fire===2?0:K.drive*(1-.5*d.engine)*(1-.2*wheels)*miss,lat:K.lat*(1-.3*Math.max(d.fl,d.fr)),grip:K.grip*(1-.35*Math.max(d.rl,d.rr))}},
 dead:o=>o.dmg?.fire===2,burning:o=>o.dmg?.fire===1,
 any:o=>!!o.dmg&&KEYS.some(k=>o.dmg[k]>.12),
 fix(o){if(!o.dmg)return;o.dmg=fresh();looks(o);each(o,m=>{if(m.userData.dent){m.geometry.dispose();m.geometry=m.userData.dent;m.userData.dent=null}});for(const q of o.wheels){q.pivot.rotation.z=0;if(!q.front)q.pivot.rotation.y=0}},
 // for the others in the game: figures 0-9 for every part, fire, the last dents
 code(o){const d=of(o);return [KEYS.map(k=>Math.min(9,Math.round(d[k]*9))).join('')+d.fire,d.dents.slice(-8)]},
 read(o,c,list){if(typeof c!=='string'||!/^\d{9}[012]$/.test(c)||o.spec.bike)return;const old=o.dmg;if(old&&old.dents.length&&!(Array.isArray(list)&&list.length)||c==='0000000000'){api.fix(o);if(c==='0000000000')return}const d=of(o),n=d.dents.length;KEYS.forEach((k,i)=>d[k]=+c[i]/9);d.fire=+c[9];
  if(Array.isArray(list))for(const q of list.slice(-8))if(Array.isArray(q)&&q.length===5&&q.every(Number.isFinite)){const key=q.join();if(d.dents.some(e=>e.join()===key))continue;const f=T.MathUtils.clamp;dent(o,f(q[0],-1.2,1.2),f(q[1],-3.4,3.4),f(q[2],-1,1),f(q[3],-1,1),.07+f(q[4],0,1)*.42);d.dents.push(q)}
  looks(o)},
 step(dt,list,near){let lit=null;
  for(const o of list){const d=o.dmg;if(!d)continue;if(d.cool>0)d.cool-=dt;if(!o.root.visible)continue;
   if(d.fire===1){d.burn+=dt;if(d.burn>BURN){d.fire=2;d.glass=1;d.engine=1;looks(o);env.burnt?.(o)}}
   const far=Math.hypot(o.x-near.x,o.z-near.z);if(far>110)continue;d.wait=(d.wait||0)-dt;if(d.wait>0)continue;
   if(d.fire===1){const grow=Math.min(1,.35+d.burn/5);d.wait=(phone?.075:.04)/grow;puff(o,true);if(d.burn>3&&!phone)puff(o,true);if(Math.random()<.4)puff(o,false,true);if(far<30&&Math.random()<.2)burst(900+Math.random()*900,.05,.12,'bandpass');if(!lit||far<lit[1])lit=[o,far]}
   else if(d.fire===2){d.wait=.5;puff(o,false,true)}else if(d.engine>.42){d.wait=d.engine>.72?.12:.3;puff(o,false,d.engine>.72)}else d.wait=.3}
  if(LAMP&&LAMP.parent){LAMP.intensity=lit?1.6+Math.random():0;if(lit)LAMP.position.set(...at(lit[0],0,1.6,1))}
  for(const s of flakes)if(s.visible){s.t-=dt;if(s.t<=0){s.visible=false;continue}s.d[1]-=9.8*dt;s.position.x+=s.d[0]*dt;s.position.y=Math.max(.1,s.position.y+s.d[1]*dt);s.position.z+=s.d[2]*dt;if(s.position.y<=.1)s.d=[0,0,0];else s.rotation.x+=dt*9}
  for(const s of smokes)if(s.visible){s.t-=dt;if(s.t<=0){s.visible=false;continue}const k=1-s.t/s.life;s.position.x+=s.d[0]*dt;s.position.y+=s.d[1]*dt;s.position.z+=s.d[2]*dt;s.d[0]*=1-dt;s.d[2]*=1-dt;s.scale.setScalar(s.flame?s.size*(1.25-k*.85):s.size+k*2.1);s.material.opacity=s.flame?.95*(1-k*k):.5*Math.min(1,k*6)*(1-k)}}
};
return api};
