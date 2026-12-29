/* ---------- the living world: time of day, seasons, water under the feet, the big map ---------- */
// Loaded before everything that makes materials: a few lines are added to the common surface shader, and one shared
// array carries the state of the world to all of them, so a change of season or hour costs nothing per object.
// WORLD.state: x snow 0..1, y fallen leaves 0..1, z light in the windows 0..1, w spare
const WORLD={power:1,state:new Float32Array([0,0,0,0]),day:{value:1},ice:{value:0},season:'summer',hour:16,night:0,frozen:false,
 dir:[-84,66,82],sunMoved:false,frame(){},swim:()=>0,open(){},target:null};
(()=>{if(typeof THREE==='undefined')return;
 // Most things never move, and three.js still multiplies their matrices for every picture. Here a thing that has not changed is passed by,
 // and whatever is hidden (heroes and cars not in sight) waits until it is shown.
 {const P=THREE.Object3D.prototype,make=P.updateMatrix,walk=P.updateMatrixWorld;
  P.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale,m=this.__m??=new Float64Array(10).fill(NaN);if(m[0]===p.x&&m[1]===p.y&&m[2]===p.z&&m[3]===q._x&&m[4]===q._y&&m[5]===q._z&&m[6]===q._w&&m[7]===s.x&&m[8]===s.y&&m[9]===s.z&&this.__p===this.parent&&this.__q)return;
   m[0]=p.x;m[1]=p.y;m[2]=p.z;m[3]=q._x;m[4]=q._y;m[5]=q._z;m[6]=q._w;m[7]=s.x;m[8]=s.y;m[9]=s.z;this.__p=this.parent;this.__q=true;make.call(this)};
  let all=false;P.updateMatrixWorld=function(force){if(this.isScene&&!all){all=true;try{walk.call(this,force)}finally{all=false}return}if(all&&!this.visible&&!this.isBone){this.__late=true;return}if(this.__late){this.__late=false;force=true}walk.call(this,force)}}
 const L=THREE.ShaderLib,s=L.physical;s.uniforms.uWorld={value:WORLD.state};   // a typed array is shared, not copied
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#ifdef LITWIN
varying float vWin;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef LITWIN
vWin=0.;
#ifdef USE_INSTANCING
{vec3 q=floor(vec3(instanceMatrix[3].x*2.+.5,instanceMatrix[3].y*.24+.3,instanceMatrix[3].z*2.+.5));vWin=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
#endif
#endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec4 uWorld;
#ifdef LITWIN
varying float vWin;
#endif`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#ifdef SNOW
if(uWorld.x+uWorld.y>.004){
 vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 #ifdef FLAT_SHADED
 vec3 wn=normal;
 #else
 vec3 wn=normalize(vNormal);
 #endif
 float up=dot(wn,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),out1=step(4.1,max(abs(wp.x),abs(wp.z)*.68)),far1=length(vViewPosition);
 #ifdef ROAD
 float drift=.5+${CHEAP?'.25*sin(wp.x*.43+wp.z*.3)+.25*sin(wp.z*.57-wp.x*.2)':'.25*sin(wp.x*.43+sin(wp.z*.31)*1.7)+.25*sin(wp.z*.57+sin(wp.x*.23)*2.1)'},lie=.16+.42*smoothstep(.52,.86,drift);
 #else
 float lie=.93;
 #endif
 #ifdef FROST
 // hoarfrost sits on the light tips of the leaves, more of it where the bush looks up
 float tip=smoothstep(.035,.13,dot(diffuseColor.rgb,vec3(.3,.6,.1))),cling=clamp(.16+.34*tip+(.35+.45*tip)*smoothstep(.0,.6,up),0.,.95);
 #else
 float cling=smoothstep(.42,.74,up);
 #endif
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.71,.79)${CHEAP?'':'*(.94+.06*sin(wp.x*1.7+wp.z*.9)*sin(wp.z*1.3))'},uWorld.x*lie*cling*out1);
 #ifdef LEAVES
 if(uWorld.y>.004&&far1<46.){vec2 c=wp.xz*3.7,i=floor(c),f=fract(c)-.5;float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),h2=fract(h*91.7);vec2 o=vec2(h2-.5,fract(h*37.3)-.5)*.5;
  float d=length((f-o)*vec2(1.,1.5+h2)),k=smoothstep(.17,.12,d)*step(.55+.4*sin(wp.x*.31+sin(wp.z*.23)*2.)*sin(wp.z*.27),h)*uWorld.y*smoothstep(.6,.8,up)*smoothstep(46.,20.,far1)*out1;
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.3,.1,.02),vec3(.5,.33,.05),h2)*(.65+.6*fract(h2*7.3)),k);}
 #endif
}
#endif`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifdef LITWIN
totalEmissiveRadiance+=uWorld.z*step(.52,vWin)*mix(vec3(.95,.55,.22),vec3(.9,.74,.48),fract(vWin*17.))*(.35+.65*fract(vWin*53.));
#endif`);
 // trees drawn on cards: gold and red in autumn, hoarfrost in winter
 const c=L.basic;c.uniforms.uWorld={value:WORLD.state};
 c.vertexShader=c.vertexShader.replace('#include <common>',`#include <common>
#ifdef CARD
varying float vTree;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef CARD
vTree=0.;
#ifdef USE_INSTANCING
vTree=fract(sin(dot(floor(instanceMatrix[3].xz*2.+.5),vec2(12.9898,78.233)))*43758.5453);
#endif
#endif`);
 c.fragmentShader=c.fragmentShader.replace('#include <common>',`#include <common>
uniform vec4 uWorld;
#ifdef CARD
varying float vTree;
#endif`).replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
#ifdef CARD
if(uWorld.x+uWorld.y>.004){vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.3,.6,.1)),g=smoothstep(-.02,.07,(q.g-q.b)/(l+.02)*.5);
 vec3 gold=mix(mix(vec3(1.75,1.12,.2),vec3(1.95,.8,.13),smoothstep(.25,.6,vTree)),vec3(1.55,.42,.12),smoothstep(.72,.95,vTree));
 q=mix(q,l*gold*1.4,uWorld.y*g);
 q=mix(q,vec3(.86,.93,1.04)*(l*2.1+.035*smoothstep(.0,.05,l)),uWorld.x);diffuseColor.rgb=q;}
#endif`);
})();

/* ---- the hour ---- */
// 24 hours of the game last a whole real hour. A student lives by the clock of the study; everybody else has the same hour, counted from the real clock.
const worldMsk=()=>(Date.now()/36e5+3)%24;
// Real Moscow time. In winter the sun rises late and sets early, so the light goes by its own table.
const WORLD_WINTER=[[0,0],[7.4,4.6],[8.5,5.8],[9.3,7],[10.6,9.5],[12.5,13],[14.5,16],[15.5,18.6],[16.2,20.2],[17,21.4],[17.8,22.4],[24,24]];
const worldLight=h=>{if(phoneCfg.clock!=='msk'||phoneCfg.season!=='winter')return h;let i=0;while(h>=WORLD_WINTER[i+1][0]&&i<WORLD_WINTER.length-2)i++;const [a,b]=WORLD_WINTER[i],[c,d]=WORLD_WINTER[i+1];return b+(d-b)*(h-a)/(c-a)};
const worldHour=()=>{if(window.misNight?.())return 23.4;const k=phoneCfg.clock||'run';if(k==='msk')return worldLight(worldMsk());return k==='day'?15.6:k==='evening'?20.15:k==='night'?23.6:(window.studyHour?.()??Date.now()/150000%24)};
// hour, sun, its colour, sky light, its two colours, haze, sky above, sky at the horizon, night
const WORLD_KEYS=[
 [0,.8,'#a3b6de',.78,'#6f83b0','#474c5c','#131b2c','#070c18','#1a2740',1],
 [4.6,.8,'#a3b6de',.78,'#6f83b0','#474c5c','#151e30','#080e1c','#202c46',1],
 [5.8,.8,'#ffb48c',.72,'#8398c4','#5c5050','#7a7488','#3b4d78','#d79a86',.45],
 [7,1.9,'#ffd0a0',.98,'#b4c8ec','#8f7a64','#b3b8c0','#6c93c0','#f3cfa8',.02],
 [9.5,2.6,'#fff0d8',1.1,'#c4dcff','#b0906c','#a9cbe0','#5f97cb','#e8ecec',0],
 [13,2.8,'#fff6e8',1.15,'#cbe0ff','#b39470','#a8cde6','#4f8fcc','#dcebf2',0],
 [16,2.73,'#ffdeb4',1.13,'#c4dcff','#b78a68','#a5cee5','#6799c3','#f5e4c9',0],
 [18.6,2.4,'#ffc68c',1,'#bccdf0','#a87a5c','#bdb9b4','#6d8fb8','#f6cf9c',.02],
 [20.2,1.9,'#ffb184',1.3,'#b0b6d2','#8c7266','#a3979c','#4f6597','#eba98a',.3],
 [21.4,.9,'#c9a0a4',.86,'#8490b8','#565260','#454c68','#1f2c4e','#8a6470',.8],
 [22.4,.8,'#a3b6de',.78,'#6f83b0','#474c5c','#151e30','#080e1c','#202c46',1],
 [24,.8,'#a3b6de',.78,'#6f83b0','#474c5c','#131b2c','#070c18','#1a2740',1]];
const worldClock=h=>String(h|0).padStart(2,'0')+':'+String((h%1*60|0)-(h%1*60|0)%5).padStart(2,'0');

function worldInit(c){
const {T,scene,renderer,sun,sky,camera,campus,player,mech,$,notify,grassMesh,glass}=c,north=campus.north,GL=renderer.isWebGLRenderer;
const hemi=scene.children.find(o=>o.isHemisphereLight),clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep;

/* ---- which surfaces take snow, which leaves change ---- */
const glows=new Set(),skip=new Set(),blades=[];for(const g of c.skip())g.traverse(o=>skip.add(o));
if(GL){
 const road=new Set([north.asphalt,...(north.roadMats||[])]),slab=north.roadMats.at(-1).map.image,leafy=north.greenery.filter(g=>g[1]==='leaf').forEach(([m])=>{m.defines={...m.defines,CARD:''};m.needsUpdate=true}),frost=new Set(north.greenery.filter(g=>g[1]==='bush'||g[1]==='fir').map(g=>g[0])),seen=new Set();
 glass.defines={...glass.defines,LITWIN:''};
 scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||skip.has(o))return;if(o.material.isMeshLambertMaterial&&o.geometry.attributes.position.count>9000)blades.push(o);for(const m of [].concat(o.material)){if(!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||seen.has(m)||m===glass||m===north.water||m.userData.dry)continue;if(m.emissive.getHexString()==='ffd99a')glows.add(m);if(m.emissive.getHex()>0)continue;seen.add(m);
  m.defines={...m.defines,SNOW:''};if(road.has(m)||m.map&&m.map.image===slab)m.defines.ROAD='';if(frost.has(m)||m.map&&m.map.repeat.x===3&&m.roughness===1&&!m.alphaTest)m.defines.FROST='';if(m===grassMesh.material)m.defines.LEAVES='';m.needsUpdate=true}});
}
// colour of the greenery: multiplied over its own picture
const greens=north.greenery,TONE={
 grass:{summer:[1,1,1],autumn:[1.32,1.02,.62],winter:[.95,.95,.9]},
 leaf:{summer:[1,1,1],autumn:[1,1,1],winter:[1.35,1.35,1.35]},
 bush:{summer:[1,1,1],autumn:[1.75,.95,.45],winter:[1.45,1.6,2.3]},
 fir:{summer:[1,1,1],autumn:[.98,.95,.9],winter:[1.35,1.5,1.75]},
 reed:{summer:[1,1,1],autumn:[1.35,1.05,.7],winter:[1.5,1.35,1.1]}};
const dyes=[[grassMesh.material,'grass'],...greens].map(([m,k])=>[m,k,m.color.clone(),new T.Color()]);

/* ---- falling snow and leaves: points that live only in the shader ---- */
let fall=null;
if(GL){const n=PHONE||LITE?420:1100,p=new Float32Array(n*3);let q=11;for(let i=0;i<n*3;i++){q=q*16807%2147483647;p[i]=q/2147483647}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
 fall=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},eye:{value:new T.Vector3()},px:{value:1},day:WORLD.day,leaf:{value:0}},
  vertexShader:`uniform float t,px,leaf;uniform vec3 eye;varying float vK;varying vec2 vR;void main(){vec3 B=vec3(34.,17.,34.),v=position*B;float s=.6+position.x*.8;
 v.y-=t*s*mix(1.5,1.,leaf);v.x+=sin(t*.6*s+position.z*40.)*mix(.5,1.4,leaf)+t*.35;v.z+=cos(t*.5*s+position.x*50.)*mix(.4,1.1,leaf);
 vec3 o=eye-B*.5;v=mod(v-o,B)+o;vec4 m=viewMatrix*vec4(v,1.);gl_Position=projectionMatrix*m;float d=-m.z;vK=smoothstep(.6,2.,d)*smoothstep(18.,11.,d)*step(.0,v.y)*mix(1.,step(position.y,.16),leaf);float a=t*2.2*s+position.y*60.;vR=vec2(cos(a),position.z);gl_PointSize=px*mix(.035+position.y*.03,.2,leaf)/max(d,.3);}`,
  fragmentShader:`uniform float day,leaf;varying float vK;varying vec2 vR;void main(){vec2 p=gl_PointCoord-.5;if(leaf>.5)p=vec2(p.x+p.y*.6,(p.y-p.x*.6)/max(abs(vR.x),.25))*1.25;float a=smoothstep(.5,leaf>.5?.42:.1,length(p*vec2(1.,leaf>.5?1.7:1.)))*vK;if(a<.02)discard;
 vec3 c=leaf>.5?mix(vec3(.55,.2,.04),vec3(.72,.5,.1),vR.y):vec3(.95,.97,1.);gl_FragColor=vec4(c*mix(.35,1.,day),a*.92);}`}));
 fall.frustumCulled=false;fall.visible=false;fall.renderOrder=5;scene.add(fall)}

/* ---- night: pools of light under the lamps, glowing heads, headlights, stars ---- */
const glowMap=(()=>{const n=document.createElement('canvas');n.width=n.height=64;const g=n.getContext('2d'),a=g.createRadialGradient(32,32,1,32,32,32);a.addColorStop(0,'#fff');a.addColorStop(.25,'#ffffff90');a.addColorStop(.6,'#ffffff2a');a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(n);t.colorSpace=T.SRGBColorSpace;return t})();
const add=o=>({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false,...o});
let pools=null,heads=null,stars=null;const beams=[];
if(GL){const at=[],M=new T.Matrix4(),e=M.elements;
 scene.traverse(o=>{if(!o.isInstancedMesh)return;const lamp=o.material.emissive?.getHexString()==='ffd99a',pole=o.material===north.plain;if(!lamp&&!pole)return;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(lamp)at.push([e[12],e[13],e[14],3.6]);else if(e[13]===7&&Math.abs(Math.hypot(e[4],e[5],e[6])-.1)<.002&&Math.abs(Math.hypot(e[0],e[1],e[2])-.24)<.002){const l=Math.hypot(e[8],e[10])||1;at.push([e[12],6.9,e[14],8.5,e[12]-1.5*e[8]/l,e[14]-1.5*e[10]/l])}}});
 const pg=new T.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);pools=new T.InstancedMesh(pg,new T.MeshBasicMaterial(add({color:'#ffbe78',opacity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})),Math.max(1,at.length));
 const hp=[];WORLD.lamps=at;at.forEach(([x,y,z,r],i)=>{pools.setMatrixAt(i,M.makeScale(r*2,1,r*2).setPosition(x,.1,z));hp.push(x,y,z)});pools.frustumCulled=false;pools.visible=false;scene.add(pools);
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(hp,3));heads=new T.Points(hg,new T.PointsMaterial(add({color:'#ffc98a',size:2.6,opacity:0})));heads.frustumCulled=false;heads.visible=false;scene.add(heads);
 // stars on a far dome
 const sp=[];let q=5;const R=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<(PHONE?260:520);i++){const a=R()*Math.PI*2,y=.12+.88*R(),r=Math.sqrt(1-y*y);sp.push(Math.cos(a)*r*440,y*440,Math.sin(a)*r*440)}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));stars=new T.Points(sg,new T.PointsMaterial({color:'#dfe8ff',size:1.6,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false,toneMapped:false}));stars.frustumCulled=false;stars.visible=false;stars.renderOrder=-2;scene.add(stars);
 // a patch of light on the road before a car
 const bt=(()=>{const n=document.createElement('canvas');n.width=64;n.height=128;const g=n.getContext('2d'),d=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const v=1-y/127,w=.2+.75*v,u=Math.abs((x-31.5)/32)/w,k=Math.max(0,1-u*u)*Math.min(1,v*9)*Math.pow(1-v,1.15);d.data.set([255,255,255,255*k],(y*64+x)*4)}g.putImageData(d,0,0);const t=new T.CanvasTexture(n);t.colorSpace=T.SRGBColorSpace;return t})();
 const bg=new T.PlaneGeometry(12,32);bg.rotateX(-Math.PI/2);bg.rotateY(Math.PI);bg.translate(0,0,16);
 for(let i=0;i<(PHONE?2:4);i++){const m=new T.Mesh(bg,new T.MeshBasicMaterial(add({map:bt,color:'#fff0cc',opacity:.7,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})));m.visible=false;m.renderOrder=2;scene.add(m);beams.push(m)}
}

/* ---- sky ---- */
const paper=GL&&scene.background?.image,A=new T.Color(),B=new T.Color(),mixHex=(a,b,k)=>A.set(a).lerp(B.set(b),k);
function lights(h){
 let i=0;while(i<WORLD_KEYS.length-2&&h>=WORLD_KEYS[i+1][0])i++;const a=WORLD_KEYS[i],b=WORLD_KEYS[i+1],k=clamp((h-a[0])/(b[0]-a[0]),0,1),n=j=>a[j]+(b[j]-a[j])*k,winter=WORLD.season==='winter';
 const cloud=WORLD.air?.cloud||0;sun.intensity=n(1)*(1-.5*cloud);sun.color.copy(mixHex(a[2],b[2],k));hemi.intensity=n(3)*(winter?1.12:1);hemi.color.copy(mixHex(a[4],b[4],k));hemi.groundColor.copy(mixHex(a[5],b[5],k));if(winter)hemi.groundColor.lerp(hemi.color,.4);
 sky.copy(mixHex(a[6],b[6],k));if(winter)sky.lerp(B.set('#dfe6ec'),.75*(1-n(9)));scene.fog.color.copy(sky);
 WORLD.night=n(9);WORLD.day.value=.17+.83*Math.pow(clamp((n(1)*.55+n(3)-.72)/1.85,0,1),1.7);const on=WORLD.power;WORLD.state[2]=smooth(WORLD.night,.18,.7)*1.05*on;
 // the sun goes from the east over the south to the west; at night the moon stands where it is brightest
 const night=h<5.3||h>21.6,w=night?.62:clamp((h-5.6)/15.6,0,1),phi=Math.PI*(.06+.88*w),lift=night?.75:.52+.42*Math.sin(Math.PI*w),east=[.8829,-.4695],south=[.4695,.8829],q=Math.cos(phi),r=Math.sin(phi)*.75,d=[east[0]*q+south[0]*r,lift,east[1]*q+south[1]*r],l=134/Math.hypot(...d);
 const was=WORLD.dir;WORLD.dir=d.map(v=>v*l);if(Math.hypot(...was.map((v,i)=>v-WORLD.dir[i]))>2)WORLD.sunMoved=true;else WORLD.dir=was;
 const nightly=WORLD.night>.12;if(pools){pools.visible=heads.visible=nightly;pools.material.opacity=.5*smooth(WORLD.night,.12,.75)*on;heads.material.opacity=.85*smooth(WORLD.night,.12,.6)*on}
 if(stars){stars.visible=WORLD.night>.55;stars.material.opacity=smooth(WORLD.night,.55,1)*(WORLD.season==='winter'?.25:.8)}
 for(const m of glows)m.emissiveIntensity=(.35+1.1*WORLD.night)*(.12+.88*on);
 if(paper){const W=paper.width,H=paper.height,g=paper.getContext('2d'),top='#'+mixHex(a[7],b[7],k).getHexString(),low='#'+mixHex(a[8],b[8],k).getHexString(),haze='#'+sky.getHexString(),s=g.createLinearGradient(0,0,0,H);
  s.addColorStop(0,winter?'#'+A.set(top).lerp(B.set(low),.45).getHexString():top);s.addColorStop(.42,winter?'#'+A.set(low).lerp(B.set('#dfe6ec').multiplyScalar(1-.85*WORLD.night),.65).getHexString():low);s.addColorStop(.56,haze);s.addColorStop(1,haze);g.fillStyle=s;g.fillRect(0,0,W,H);
  const soft=1-.8*WORLD.night,z=W/1024;for(let i=0;i<112;i++){const x=(i*43%1080)*z,y=(113+42*Math.sin(i*43*.014)+36*Math.sin(i*43*.042))*z,R=67*z,t=g.createRadialGradient(x,y,0,x,y,R),col='#'+A.set(low).lerp(B.set('#ffffff'),.45).getHexString();t.addColorStop(0,col+Math.round((winter?70:58)*soft).toString(16).padStart(2,'0'));t.addColorStop(1,col+'00');g.fillStyle=t;g.fillRect(x-R,y-R,R*2,R*2)}
  scene.background.needsUpdate=true}
 for(const [m,,,tone] of dyes)if(m.isMeshBasicMaterial)m.color.copy(tone).multiplyScalar(WORLD.day.value);
}
function season(k){
 WORLD.season=k;WORLD.frozen=k==='winter';WORLD.state[0]=k==='winter'?1:0;WORLD.state[1]=k==='autumn'?1:0;WORLD.ice.value=WORLD.frozen?1:0;north.water_.free=WORLD.frozen;
 for(const [m,kind,base,tone] of dyes){const q=TONE[kind][k];m.color.copy(base);m.color.r*=q[0];m.color.g*=q[1];m.color.b*=q[2];tone.copy(m.color)}
 for(const o of blades)o.visible=k!=='winter';
 if(fall){fall.visible=k==='autumn'||k==='winter'&&(!WORLD.air||WORLD.air.snow>0);fall.geometry.setDrawRange(0,k==='winter'&&WORLD.air?Math.round(fall.geometry.attributes.position.count*Math.min(1,.35+WORLD.air.snow)):Infinity);fall.material.uniforms.leaf.value=k==='autumn'?1:0}
 if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;shown=-9;
}
let shown=-9,wasSeason='';
WORLD.weather=o=>{WORLD.air=o;wasSeason='';shown=-9};
WORLD.touch=()=>{WORLD.frame(0,0);renderer.render(scene,camera)};

/* ---- water under the feet ---- */
const wetAt=(x,z)=>north.wet(x,z);
// 0 dry, up to 1 where one can only swim
WORLD.swim=(x,z)=>WORLD.frozen||!wetAt(x,z)?0:clamp((north.shore(x,z)[0]-.25)/1.7,0,1);
// the hero may enter water; he may not climb through the bridge or onto the boulders from below
WORLD.wade=(x,z)=>wetAt(x,z)&&!north.hard(x,z);
WORLD.gate=(x,z)=>{const X=player.x,Z=player.z;if(z>-250||x<-900||Math.abs(x-X)+Math.abs(z-Z)>1.5||c.jump()>.4)return false;const w=wetAt(x,z),W=wetAt(X,Z);if(!w&&!W)return false;const g=north.ground(x,z),q=north.ground(X,Z);return Math.abs(g-q)>.42||w&&g>.42&&!(W&&q>.42)};
const mix3=(a,b,k)=>a+(b-a)*k;
// how a body lies in the water: how deep, how far bent forward; k 0..1 by the speed
WORLD.float=(who,x,z,speed,t,dt)=>{const depth=north.ground(x,z)>.2?0:WORLD.swim(x,z);if(!depth){who.lie=null;WORLD.under.delete(who);return null}const o=who.lie??={k:0},deep=o.deep=smooth(depth,.35,1);o.k+=(clamp(speed/1.3,0,1)-o.k)*(1-Math.exp(-3.5*dt));o.flat=deep*(.2+1.2*o.k);o.sink=mix3(depth*.95,mix3(1.3,.15,o.k),deep)+Math.sin(t*2.1)*.035*deep;o.back=Math.sin(o.flat)*.95*deep;if(speed>.3||deep>.6)WORLD.wake(x,z,dt,.2+speed*.5);WORLD.under.add(who);return o};
WORLD.under=new Set();
// puts the whole figure into the water
WORLD.lay=(g,o,turn)=>{o.root=g;g.rotation.x=mix3(g.rotation.x,o.flat,o.deep);g.position.y-=o.sink;g.position.x-=Math.sin(turn)*o.back;g.position.z-=Math.cos(turn)*o.back};
WORLD.stroke=(j,k,deep,t)=>{   // arms and legs of a swimmer
 const w=t*(2.2+k*2.6);for(const s of [-1,1]){const p=w+(s<0?Math.PI:0),crawlArm=-1.6-Math.PI*.5+Math.sin(p)*1.45,sc=Math.sin(w*.8);
  const arm=mix3(-.75+.12*sc,crawlArm,k),el=mix3(-.75+.2*sc,-.35-.75*Math.max(0,Math.cos(p)),k);
  j['arm'+s].rotation.set(mix3(j['arm'+s].rotation.x,arm,deep),mix3(j['arm'+s].rotation.y,-s*mix3(.55+.35*sc,.05,k),deep),mix3(j['arm'+s].rotation.z,s*mix3(.75+.25*sc,.12+.35*Math.max(0,Math.cos(p)),k),deep));
  j['elbow'+s].rotation.x=mix3(j['elbow'+s].rotation.x,el,deep);const f=Math.sin(t*(4+k*7)+(s<0?Math.PI:0));
  j['leg'+s].rotation.x=mix3(j['leg'+s].rotation.x,f*mix3(.3,.24,k),deep);j['knee'+s].rotation.x=mix3(j['knee'+s].rotation.x,mix3(.45,.16,k)+.16*Math.max(0,-f),deep);j['foot'+s].rotation.x=mix3(j['foot'+s].rotation.x,.75,deep)}
 j.head.rotation.x=mix3(j.head.rotation.x,-.75*k,deep);j.neck.rotation.x=mix3(j.neck.rotation.x,-.42*k,deep);j.spine.rotation.y+=Math.sin(w)*.22*k*deep};
// rings that run over the water behind a swimmer or a car
const rings=[];if(GL){const n=document.createElement('canvas');n.width=n.height=128;const g=n.getContext('2d');for(const [r,w,a] of [[56,5,.75],[40,3,.4]]){g.strokeStyle=`rgba(235,245,250,${a})`;g.lineWidth=w;g.beginPath();g.arc(64,64,r,0,7);g.stroke()}const t=new T.CanvasTexture(n),pg=new T.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
 for(let i=0;i<(PHONE?7:14);i++){const o=new T.Mesh(pg,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));o.visible=false;o.life=0;o.renderOrder=1;scene.add(o);rings.push(o)}}
let ringAt=0,ringWait=0;
// what is half under the water is not drawn in the reflection
WORLD.dive=on=>{for(const w of WORLD.under){const g=w.lie?.root;if(!g)continue;if(on){w.wasVisible=g.visible;if(w.lie.deep>.3)g.visible=false}else g.visible=w.wasVisible}for(const o of mech.cars)if(o.wet){if(on){o.wasVisible=o.root.visible;o.root.visible=false}else o.root.visible=o.wasVisible}};
WORLD.ripple=(x,z,size=1)=>{const o=rings[ringAt=(ringAt+1)%Math.max(1,rings.length)];if(!o)return;o.visible=true;o.life=1;o.size=size;o.position.set(x,.075,z)};

WORLD.relight=()=>{shown=1e9};
WORLD.frame=(dt,t)=>{
 const h=worldHour(),k=phoneCfg.season||'summer';if(k!==wasSeason){wasSeason=k;season(k)}
 if(Math.abs(h-shown)>.12||h<shown){shown=h;lights(h)}
 if(fall)fall.layers.mask=WORLD.roof?0:1;if(fall?.visible){const u=fall.material.uniforms;u.t.value=t%4000;u.eye.value.copy(camera.position);u.px.value=renderer.domElement.height*.9}
 if(stars?.visible)stars.position.copy(camera.position);
 for(const o of rings)if(o.visible){o.life-=dt*.55;if(o.life<=0){o.visible=false;continue}const q=1-o.life;o.scale.setScalar((.5+q*2.6)*o.size);o.material.opacity=.5*o.life*WORLD.day.value}
 // headlights of the cars that are being driven, nearest first
 if(beams.length){const list=WORLD.night>.15?mech.cars.filter(o=>o.root.visible&&(o.taken||mech.atWheel&&o===mech.car)&&Math.hypot(o.x-player.x,o.z-player.z)<150):[];beams.forEach((b,i)=>{const o=list[i];if(b.visible=!!o){const s=Math.sin(o.h),q=Math.cos(o.h),l=o.spec.half-.3;b.position.set(o.x+s*l,.115,o.z+q*l);b.rotation.y=o.h;b.material.opacity=.95*WORLD.night}})}
 CARS.popStep(mech.cars,o=>(WORLD.night>.15||mech.drift&&o===mech.car)&&(o.taken||mech.atWheel&&o===mech.car),dt);
 marker(dt,t);
};
WORLD.wake=(x,z,dt,power)=>{ringWait-=dt*(.6+power);if(ringWait<=0){ringWait=.42;WORLD.ripple(x,z,.7+power*.5)}};

/* ---------- the map ---------- */
const inv=north.inv,conv=north.conv,CELL=200,cells=new Map();
const cell=(e,n)=>{const k=Math.floor(e/CELL)*10000+Math.floor(n/CELL);let q=cells.get(k);if(!q)cells.set(k,q={e:Math.floor(e/CELL)*CELL,n:Math.floor(n/CELL)*CELL,house:new Path2D(),big:new Path2D(),road:[new Path2D(),new Path2D(),new Path2D()]});return q};
// drawn once in metres east / south (so that north is up), in squares
const whole={pool:new Path2D(),wood:new Path2D(),water:new Path2D(),rail:new Path2D(),square:new Path2D(),field:new Path2D()},poly=(p,pts)=>{pts.forEach(([e,n],i)=>i?p.lineTo(e,-n):p.moveTo(e,-n));p.closePath()};
for(const p of north.woodsAt)poly(whole.wood,p);if(typeof TOWN!=='undefined')for(const p of TOWN.waters)poly(whole.water,p);LAND.map(poly,whole);poly(whole.pool,north.pond.map(p=>inv(...p)));if(typeof TOWN!=='undefined'&&TOWN.square)poly(whole.square,TOWN.square);
for(const l of north.rails)l.forEach(([x,z],i)=>{const [e,n]=inv(x,z);i?whole.rail.lineTo(e,-n):whole.rail.moveTo(e,-n)});
for(const [x,z,ry,w,d] of north.houses){const [e,n]=inv(x,z),q=cell(e,n).house,co=Math.cos(ry),s=Math.sin(ry),P=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>inv(x+a*co+b*s,z-a*s+b*co));poly(q,P)}
for(const [x1,x2,z1,z2] of campus.collide){if(Math.min(x2-x1,z2-z1)<2.4)continue;const P=[[x1,z1],[x2,z1],[x2,z2],[x1,z2]].map(p=>inv(...p));poly(cell(...P[0]).big,P)}
const roads=campus.roads.filter(r=>Math.hypot(r[2]-r[0],r[3]-r[1])>.2);
for(const [a,b,c2,d,w] of roads){const [e,n]=inv(a,b),[f,m]=inv(c2,d),k=w>=5?0:w>=3?1:2,L=Math.max(1,Math.ceil(Math.hypot(f-e,m-n)/CELL));for(let i=0;i<L;i++){const u=i/L,v=(i+1)/L,E=e+(f-e)*u,N=n+(m-n)*u,p=cell(E,N).road[k];p.moveTo(E,-N);p.lineTo(e+(f-e)*v,-(n+(m-n)*v))}}
const INK={land:'#1d2226',wood:'#22302a',water:'#2b4a5e',road:'#8b929b',lane:'#626a73',path:'#474e56',house:'#363d45',big:'#565f69',square:'#2b3137',rail:'#0c0e10',route:'#e0483c'},SNOWY={...INK,land:'#2a3036',wood:'#2f3d3d',water:'#7f9fb0'};
// g is already moved and scaled: 1 unit = 1 metre, px = metres in one pixel
function paint(g,view,px,detail){
 const I=WORLD.frozen?SNOWY:INK;g.lineCap=g.lineJoin='round';g.fillStyle=I.wood;g.fill(whole.wood);g.fillStyle=I.square;g.fill(whole.square);g.fillStyle=I.water;g.fill(whole.water);g.fill(whole.pool);
 const near=[];for(const q of cells.values())if(q.e<view[2]+30&&q.e+CELL>view[0]-30&&q.n<view[3]+30&&q.n+CELL>view[1]-30)near.push(q);
 for(const k of [2,1,0]){if(k===2&&px>1.3)continue;g.strokeStyle=[I.road,I.lane,I.path][k];g.lineWidth=Math.max([7,4.6,2.2][k],px*[2.6,1.5,1][k]);for(const q of near)g.stroke(q.road[k])}
 g.strokeStyle=I.rail;g.lineWidth=Math.max(3.4,px*2.6);g.stroke(whole.rail);g.strokeStyle='#9aa2ab';g.lineWidth=Math.max(1.6,px*1.2);g.setLineDash([Math.max(5,px*5),Math.max(5,px*5)]);g.stroke(whole.rail);g.setLineDash([]);
 if(detail){g.fillStyle=I.house;for(const q of near)g.fill(q.house)}g.fillStyle=I.big;for(const q of near)g.fill(q.big);
 if(route.length>1){g.strokeStyle=I.route;g.lineWidth=Math.max(5,px*4.4);g.beginPath();route.forEach(([x,z],i)=>{const [e,n]=inv(x,z);i?g.lineTo(e,-n):g.moveTo(e,-n)});g.stroke()}
}

/* ---- the way along the streets ---- */
let graph=null,route=[],plan=0;
function network(){if(graph)return graph;const N=[],E=[],S=roads.map(r=>({a:[r[0],r[1]],b:[r[2],r[3]],w:r[4],cut:[]})),G=30,grid=new Map(),key=(i,j)=>i*4096+j;
 S.forEach((s,k)=>{const x0=Math.floor((Math.min(s.a[0],s.b[0])-4)/G),x1=Math.floor((Math.max(s.a[0],s.b[0])+4)/G),z0=Math.floor((Math.min(s.a[1],s.b[1])-4)/G),z1=Math.floor((Math.max(s.a[1],s.b[1])+4)/G);for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)(grid.get(key(i,j))||grid.set(key(i,j),[]).get(key(i,j))).push(k)});
 const at=(x,z)=>grid.get(key(Math.floor(x/G),Math.floor(z/G)))||[],spots=new Map(),node=(x,z)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const n of spots.get(key(Math.floor(x/2)+i,Math.floor(z/2)+j))||[])if(Math.hypot(N[n][0]-x,N[n][1]-z)<1.6)return n;const k=key(Math.floor(x/2),Math.floor(z/2));N.push([x,z]);E.push([]);(spots.get(k)||spots.set(k,[]).get(k)).push(N.length-1);return N.length-1};
 const onto=(s,x,z)=>{const u=s.b[0]-s.a[0],v=s.b[1]-s.a[1],t=clamp(((x-s.a[0])*u+(z-s.a[1])*v)/(u*u+v*v),0,1);return[t,Math.hypot(s.a[0]+u*t-x,s.a[1]+v*t-z)]};
 S.forEach((s,k)=>{for(const p of [s.a,s.b])for(const m of at(...p)){if(m===k)continue;const [t,d]=onto(S[m],...p);if(d<S[m].w/2+3){const o=S[m];S[m].cut.push([t,[o.a[0]+(o.b[0]-o.a[0])*t,o.a[1]+(o.b[1]-o.a[1])*t],p])}}   // the street itself stays straight, the side path is tied to it
  // crossings in the middle
  const seen=new Set(),L=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);for(let q=0;q<=L;q+=G/2)for(const m of at(s.a[0]+(s.b[0]-s.a[0])*q/L,s.a[1]+(s.b[1]-s.a[1])*q/L)){if(m<=k||seen.has(m))continue;seen.add(m);const o=S[m],ux=s.b[0]-s.a[0],uz=s.b[1]-s.a[1],vx=o.b[0]-o.a[0],vz=o.b[1]-o.a[1],D=ux*vz-uz*vx;if(Math.abs(D)<1e-6)continue;const wx=o.a[0]-s.a[0],wz=o.a[1]-s.a[1],t=(wx*vz-wz*vx)/D,r=(wx*uz-wz*ux)/D;if(t<=0||t>=1||r<=0||r>=1)continue;const p=[s.a[0]+ux*t,s.a[1]+uz*t];s.cut.push([t,p]);o.cut.push([r,p])}});
 const tie=(a,b,k)=>{if(a===b)return;const l=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1])*k;E[a].push([b,l]);E[b].push([a,l])};
 for(const s of S){const k=s.w>=5?1:s.w>=3?1.15:1.7,c=[[0,s.a],...s.cut.sort((a,b)=>a[0]-b[0]),[1,s.b]];let was=node(...s.a);for(const [t,p,side] of c){const on=node(...p);tie(was,on,k);was=on;if(side)tie(on,node(...side),1.15)}}
 // only the largest connected net is used
 const comp=new Int32Array(N.length).fill(-1);let best=0,size=0,n=0;for(let i=0;i<N.length;i++){if(comp[i]>=0)continue;const q=[i];comp[i]=n;let c=0;while(q.length){const a=q.pop();c++;for(const [b] of E[a])if(comp[b]<0){comp[b]=n;q.push(b)}}if(c>size){size=c;best=n}n++}
 return graph={N,E,ok:i=>comp[i]===best}}
function nearest(x,z){const {N,ok}=network();let q=1e9,o=-1;for(let i=0;i<N.length;i++){if(!ok(i))continue;const d=(N[i][0]-x)**2+(N[i][1]-z)**2;if(d<q){q=d;o=i}}return o}
function way(x,z,X,Z){const {N,E}=network(),a=nearest(x,z),b=nearest(X,Z),D=new Float64Array(N.length).fill(1e18),from=new Int32Array(N.length).fill(-1),H=[[0,a]];D[a]=0;
 const push=v=>{let i=H.push(v)-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let m=i;for(const j of [i*2+1,i*2+2])if(j<H.length&&H[j][0]<H[m][0])m=j;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
 while(H.length){const [d,i]=pop();if(i===b)break;if(d>D[i])continue;for(const [j,l] of E[i])if(d+l<D[j]){D[j]=d+l;from[j]=i;push([d+l,j])}}
 const p=[];for(let i=b;i>=0;i=from[i])p.push(N[i]);if(p.at(-1)!==N[a])return[[x,z],[X,Z]];p.reverse();
 // the first and the last piece are joined at the nearest point, without going back
 while(p.length>1&&Math.hypot(p[1][0]-x,p[1][1]-z)<Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]))p.shift();while(p.length>1&&Math.hypot(p.at(-2)[0]-X,p.at(-2)[1]-Z)<Math.hypot(p.at(-2)[0]-p.at(-1)[0],p.at(-2)[1]-p.at(-1)[1]))p.pop();
 return[[x,z],...p,[X,Z]]}
const length=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s},metres=m=>m<950?Math.round(m/10)*10+' м':(m/1000).toFixed(1).replace('.',',')+' км';
WORLD.setTarget=(x,z,name='')=>{WORLD.target=x===null?null:{x,z,name};route=[];if(WORLD.target){route=way(player.x,player.z,x,z);haptic('pick')}plan=0;draw()};
WORLD.way=way;
/* ---- the mark in the world ---- */
const flag=GL?(()=>{const n=document.createElement('canvas');n.width=4;n.height=128;const g=n.getContext('2d'),a=g.createLinearGradient(0,0,0,128);a.addColorStop(0,'#fff0');a.addColorStop(1,'#ffff');g.fillStyle=a;g.fillRect(0,0,4,128);const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(n),color:'#e0483c',transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}),o=new T.Mesh(new T.CylinderGeometry(1.1,1.1,34,20,1,true),m),r=new T.Mesh(new T.RingGeometry(1.5,1.95,36),new T.MeshBasicMaterial({color:'#e0483c',transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));r.rotation.x=-Math.PI/2;r.position.y=-16.85;o.add(r);o.position.y=17;o.visible=false;o.renderOrder=3;scene.add(o);return o})():null;
const label=document.createElement('div');label.id='aimLabel';label.hidden=true;document.body.append(label);const V=new T.Vector3();
function marker(dt,t){const g=WORLD.target,on=!!g&&c.free();if(flag)flag.visible=on;if(!on){if(!label.hidden)label.hidden=true;return}
 const d=Math.hypot(g.x-player.x,g.z-player.z);if(!g.keep&&d<(mech.driving?7:3)){notify(g.name?'Ты на месте: '+g.name:'Ты на месте');haptic('good');WORLD.setTarget(null);return}
 if(flag){flag.position.x=g.x;flag.position.z=g.z;const s=clamp(d/46,1,5);flag.scale.set(s,1,s);flag.children[0].scale.setScalar(1+.12*Math.sin(t*3));flag.visible=d<phoneFar()*2&&!g.bare&&!(g.keep&&d<13)}
 plan-=dt;if(plan<=0&&route.length>1){plan=.9;
  // drop what is behind, look for a new way after a wrong turn
  let q=1e9,k=0,at=null;for(let i=0;i<route.length-1;i++){const [a,b]=route[i],[e,f]=route[i+1],u=e-a,v=f-b,s=clamp(((player.x-a)*u+(player.z-b)*v)/(u*u+v*v||1),0,1),x=a+u*s,z=b+v*s,w=Math.hypot(x-player.x,z-player.z);if(w<q-.01){q=w;k=i;at=[x,z]}}
  if(q>28)route=way(player.x,player.z,g.x,g.z);else if(k)route=[at,...route.slice(k+1)];else route[0]=at;g.left=length(route)}
 V.set(g.x,2.6+REL.up(g.x,g.z),g.z).project(camera);const w=innerWidth,hh=innerHeight,ahead=V.z<1;let X=ahead?V.x:-V.x*9,Y=ahead?V.y:-.35;const phoneW=typeof phoneView!=='undefined'?phoneView.w:w,phoneH=typeof phoneView!=='undefined'?phoneView.h:hh;X=clamp(X,-.86,.86);Y=clamp(Y,-.2,X>.5?.18:.62);
 label.hidden=false;label.style.transform=`translate(${((X*.5+.5)*phoneW).toFixed(1)}px,${((.5-Y*.5)*phoneH).toFixed(1)}px) translate(-50%,-100%)`;const text=metres(g.left||d);if(label.textContent!==text)label.textContent=text}

/* ---- the window with the map ---- */
const win=document.createElement('section');win.id='bigMap';win.hidden=true;win.innerHTML='<canvas></canvas><header><b>Карта</b><span id="mapWay"></span></header><div class="tools"><button data-m="in" aria-label="Ближе">+</button><button data-m="out" aria-label="Дальше">−</button><button data-m="me" aria-label="Где я"></button><button data-m="list" aria-label="Места"></button></div><button data-m="close" class="shut" aria-label="Закрыть"></button><aside><h3>Места</h3><div></div></aside><div class="card" hidden><b></b><small></small><div><button data-m="go" class="main">Перенестись</button><button data-m="route" class="main"></button><button data-m="clear">Убрать метку</button></div></div>';document.body.append(win);
const cv=win.querySelector('canvas'),g2=cv.getContext('2d'),aside=win.querySelector('aside'),card=win.querySelector('.card');let zoom=1.1,at=[0,0],pick=null,W=0,H=0,ratio=1;
const LINE='#f3f4f6';
// own signs for the places
const SIGN={hospital:'M-2-6h4v4h4v4h-4v4h-4v-4h-4v-4h4z',krasny:'M-6.500-1L0-6.500 6.500-1M-4.500-2.500v8.500h9v-8.500M-2 2.500a1.300 1.300 0 1 1 .1 0M2.300 3.600a.9.9 0 1 1 .1 0',stroika:'M-6 6v-12M-6-6h11M-6-3l3-3M3-6v4M0-2h6v4h-6zM-8 6h5',vydacha:'M-6-3l6-3 6 3v7l-6 3-6-3zM-6-3l6 3 6-3M0 0v7',samarkand:'M-6 0h12c0 7-12 7-12 0M-2 6h4M-3-2c-1.500-1.500 1.500-2 0-4M3-2c-1.500-1.500 1.500-2 0-4',malahovo:'M-6-2.500h12l-1.500 5h-9zM-6-2.500L-7-5M-3.500 5.500v.2M3 5.500v.2',most:'M-7 4c3-7 11-7 14 0M-7 0h14M-4 0v1M0 0v-1.500M4 0v1',banya:'M-5.500 5.500h11M-4.500 3.500c-1-4 9-4 9 0M-3-1.500c-1.600-1.500 1.600-2.500 0-4.500M0-1.500c-1.600-1.500 1.600-2.500 0-4.500M3-1.500c-1.600-1.500 1.600-2.500 0-4.500',nuk:'M-6-4.500c2.200-1.200 4.400-1.200 6 .3 1.600-1.500 3.800-1.500 6-.3v8.500c-2.200-1.200-4.400-1.200-6 .3-1.600-1.500-3.800-1.500-6-.3zM0-4.200V4.300',mfk:'M-6 6V-2h2.500v-3h7v3H6v8zM-3.500 6V-2M3.500 6V-2M-1.200 6V2.500h2.400V6M-1.500-2h3',broom:'M2.200-6L-.5-.2M-3.200-.6L2.400 2l-1.400 4L-5 3.800zM-2 3l-.6 1.700M.2 3.800l-.5 1.500',square:'M-6 5h12M-4.500 5V-1M4.500 5V-1M-6-1L0-6l6 5z',main:'M-6 6h12M-5 6V-1M5 6V-1M-1.700 6V-1M1.700 6V-1M-6.500-2L0-6.500 6.500-2z',gallery:'M-6 6V0a3 3 0 0 1 6 0v6M0 6V0a3 3 0 0 1 6 0v6',fountain:'M-6 3h12M-4.500 3c0 2.500 9 2.500 9 0M0 3v-7M0-4c-2-3-5-1-5 2M0-4c2-3 5-1 5 2',dorm:'M-6 5V-3M-6 2H6V5M6 2c0-3-2-4-5-4h-3v4M-4-.5h.1',mayak:'M-2.500 6L-1.500-2h3L2.500 6zM-2.200-2h4.400M-1-2v-2.500h2V-2M3.500-4l3-1.500M3.500-3l3 1M-3.500-4l-3-1.500M-3.500-3l-3 1',station:'M-4-5h8v8h-8zM-4-.5h8M-3 6l1.500-3M3 6L1.500 3M-1.800 1.400h.1M1.800 1.400h.1',mall:'M-5-1.500h10l-.8 7.500h-8.400zM-2.500-1.500c0-5 5-5 5 0',crossing:'M-6-3.500L6 3.500M6-3.500L-6 3.500',square2:'M0-6v12M0-6h6l-1.800 2.300L6-1.500H0M-3 6h6',hospital:'M-2-6h4v4h4v4h-4v4h-4v-4h-4v-4h4z',press:'M-5-5c2-1 4-1 5 .5C1-6 3-6 5-5v9c-2-1-4-1-5 .5C-1 3-3 3-5 4zM0-4.500v9',loop:'M-6 6V-.5L0-6l6 5.500V6zM-1.800 6V1.500h3.600V6'},FLAG='M-3 7V-6M-3-6h7.500L2.500-3l2 3H-3';
Object.assign(SIGN,LAND.signs);SIGN.arena='M-5-7v6l6 1.500c3 .5 4 1.500 4 3.500h-10zM-6 6.500H5.500l1.500-1.500M-3 4v2.500M3 4v2.500';const signTag=k=>`<i class="sign"><svg viewBox="-9 -9 18 18"><path d="${SIGN[k]||FLAG}"/></svg></i>`,paths={};const sign=(g,x,y,k,r,on)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=on?'#b5342c':'#0d0f12';g.fill();g.lineWidth=1.6;g.strokeStyle=on?'#fff':'#ffffff55';g.stroke();g.save();g.translate(x,y);g.scale(r/11.5,r/11.5);g.strokeStyle='#fff';g.lineWidth=1.7;g.lineCap=g.lineJoin='round';g.stroke(paths[k]??=new Path2D(SIGN[k]||SIGN.square));g.restore()};
const toX=(e)=>(e-at[0])*zoom+W/2,toY=n=>(at[1]-n)*zoom+H/2,limit=()=>{const l=LAND.limit(at,conv(...at)[0]);if(l){at[0]=clamp(at[0],l[0],l[1]);at[1]=clamp(at[1],l[2],l[3]);return}at[0]=clamp(at[0],-1900,1700);at[1]=clamp(at[1],-690,2330)};
const size=()=>{W=win.clientWidth;H=win.clientHeight;ratio=Math.min(devicePixelRatio||1,2);cv.width=W*ratio;cv.height=H*ratio};
function jobDot(g,x,y,k,small){if(k===3){sign(g,x,y,'square2',small?9:12,true);return}g.beginPath();g.arc(x,y,k?k===2&&small?5.5:9:5.5,0,7);g.fillStyle=k?'#2c6b45':'#ffd766';g.fill();g.lineWidth=2;g.strokeStyle=k?'#fff':'#14181b';g.stroke();if(k&&!(k===2&&small)){g.save();g.translate(x,y);g.scale(.92,.92);g.lineCap=g.lineJoin='round';g.lineWidth=1.5;g.stroke(paths.broom??=new Path2D(SIGN.broom));g.restore()}}
function arrow(g,x,y,a,r,fill){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-r);g.lineTo(r*.72,r*.8);g.lineTo(0,r*.42);g.lineTo(-r*.72,r*.8);g.closePath();g.fillStyle=fill;g.strokeStyle='#0d0f12';g.lineWidth=2.4;g.lineJoin='round';g.stroke();g.fill();g.restore()}
const HEAD=(()=>{const [a,b]=inv(0,0),[e,n]=inv(0,1);return Math.atan2(e-a,n-b)})(),face=h=>HEAD-h;  // heading 0 looks along +z
function draw(){if(win.hidden)return;const g=g2;g.setTransform(ratio,0,0,ratio,0,0);g.fillStyle=(WORLD.frozen?SNOWY:INK).land;g.fillRect(0,0,W,H);g.save();g.translate(W/2-at[0]*zoom,H/2+at[1]*zoom);g.scale(zoom,zoom);const hw=W/2/zoom,hh=H/2/zoom;paint(g,[at[0]-hw,at[1]-hh,at[0]+hw,at[1]+hh],1/zoom,zoom>.55);g.restore();
 // names of the streets
 if(zoom>.8){g.font='600 12px Golos,system-ui';g.textAlign='center';g.textBaseline='middle';const used=[];for(const [name,e,n,a,l] of streets()){if(l*zoom<name.length*7.2)continue;const x=toX(e),y=toY(n);if(x<0||y<0||x>W||y>H||used.some(q=>Math.hypot(q[0]-x,q[1]-y)<90))continue;used.push([x,y]);g.save();g.translate(x,y);g.rotate(a);g.lineWidth=3.5;g.strokeStyle='#1d2226';g.strokeText(name,0,0);g.fillStyle='#e6e9ed';g.fillText(name,0,0);g.restore()}}
 for(const o of mech.cars){if(!o.root.visible||mech.atWheel&&o===mech.car)continue;const own=o.name.includes('~')&&!o.owner,q=inv(o.x,o.z),x=toX(q[0]),y=toY(q[1]);if(!own&&zoom<1.4)continue;g.save();g.translate(x,y);g.rotate(face(o.h));g.fillStyle=o.spec.color||'#fff';g.strokeStyle='#0d0f12';g.lineWidth=1.6;const r=own?6:4.6;g.beginPath();g.roundRect(-r*.55,-r,r*1.1,r*2,2.4);g.stroke();g.fill();g.restore()}
 const big=zoom>.34,marks=[],names=[];for(const m of [...campus.metas].sort((a,b)=>(b.id===pick?.id)-(a.id===pick?.id))){const [e,n]=inv(m.x,m.z),x=toX(e),y=toY(n);if(x<-40||y<-40||x>W+40||y>H+40)continue;if(marks.some(q=>Math.hypot(q[0]-x,q[1]-y)<(big?25:17)))continue;marks.push([x,y,m]);sign(g,x,y,m.id,big?14:11,pick?.id===m.id)}
 if(zoom>.62)for(const [x,y,m] of marks){g.font='650 13px Golos,system-ui';const hw=g.measureText(m.title).width/2;if(names.some(q=>Math.abs(q[1]-y)<17&&Math.abs(q[0]-x)<q[2]+hw+8)||marks.some(q=>q[2]!==m&&Math.abs(q[1]-y-24)<20&&Math.abs(q[0]-x)<hw+14))continue;names.push([x,y,hw]);{g.font='650 13px Golos,system-ui';g.textAlign='center';g.textBaseline='top';g.lineWidth=4;g.strokeStyle='#14181b';g.lineJoin='round';g.strokeText(m.title,x,y+18);g.fillStyle=LINE;g.fillText(m.title,x,y+18)}}
 for(const [jx,jz,k,name] of WORLD.jobs?.()||[]){const [e,n]=inv(jx,jz),x=toX(e),y=toY(n);jobDot(g,x,y,k);if(name&&zoom>1.9){g.font='650 12px Golos,system-ui';g.textAlign='center';g.textBaseline='top';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#14181b';g.strokeText(name,x,y+11);g.fillStyle='#bfe8cf';g.fillText(name,x,y+11)}}
 for(const p of c.friends()){const [e,n]=inv(p.x,p.z),x=toX(e),y=toY(n);arrow(g,x,y,face(p.h),9,'#7cc4ff');g.font='650 13px Golos,system-ui';g.textAlign='center';g.textBaseline='bottom';g.lineWidth=4;g.strokeStyle='#14181b';g.strokeText(p.name,x,y-11);g.fillStyle='#d8ecff';g.fillText(p.name,x,y-11)}
 if(WORLD.target){const [e,n]=inv(WORLD.target.x,WORLD.target.z),x=toX(e),y=toY(n);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-4,y-10,x-13,y-14,x-13,y-24);g.arc(x,y-24,13,Math.PI,0);g.bezierCurveTo(x+13,y-14,x+4,y-10,x,y);g.fillStyle='#b5342c';g.strokeStyle='#fff';g.lineWidth=2;g.fill();g.stroke();g.beginPath();g.arc(x,y-24,4.6,0,7);g.fillStyle='#fff';g.fill()}
 {const [e,n]=inv(player.x,player.z);arrow(g,toX(e),toY(n),face(mech.driving?mech.car.h:c.heading()),13,'#fff')}
 const bar=[20,50,100,200,500].find(m=>m*zoom>70)||1000;g.fillStyle=g.strokeStyle='#ffffffb0';g.lineWidth=2;g.beginPath();const bx=18,by=H-20;g.moveTo(bx,by-5);g.lineTo(bx,by);g.lineTo(bx+bar*zoom,by);g.lineTo(bx+bar*zoom,by-5);g.stroke();g.font='600 12px Golos,system-ui';g.textAlign='left';g.textBaseline='bottom';g.fillText(bar+' м',bx+5,by-4);
 win.querySelector('#mapWay').textContent=WORLD.target?'До метки '+metres(route.length>1?length(route):Math.hypot(WORLD.target.x-player.x,WORLD.target.z-player.z)):'Нажми на карту, чтобы поставить метку'}
let named=null;const streets=()=>named??=(()=>{const best=new Map(),up=s=>s[0].toUpperCase()+s.slice(1);for(const [,pts,,name] of [...north.townRoads,...Object.entries(north.streets).map(([k,s])=>[0,s[0],0,k])]){if(!name||name.length<5&&!north.RU[name])continue;const title=north.RU[name]||name;for(let i=0;i<pts.length-1;i++){const [a,b]=inv(...pts[i]),[e,f]=inv(...pts[i+1]),l=Math.hypot(e-a,f-b);if(l<30)continue;let r=Math.atan2(-(f-b),e-a);if(r>Math.PI/2)r-=Math.PI;if(r<-Math.PI/2)r+=Math.PI;const k=title+Math.round(a/420)+Math.round(b/420),o=[up(title),(a+e)/2,(b+f)/2,r,l];if(!best.has(k)||best.get(k)[4]<l)best.set(k,o)}}return[...best.values()]})();
function choose(m,x,z){pick=m||null;WORLD.setTarget(x,z,m?.title||'');card.hidden=false;card.querySelector('b').innerHTML=signTag(m?m.id:'flag');card.querySelector('b').append(m?.title||'Метка на карте');card.querySelector('small').textContent=m?.hint||north.street(x,z)||'';card.querySelector('[data-m=go]').hidden=!m;card.querySelector('[data-m=route]').textContent='Ехать самому';draw()}
function open(on=true){if(on&&!c.free())return;win.hidden=!on;document.body.classList.toggle('mapping',on);c.halt();if(on){size();const [e,n]=inv(player.x,player.z);zoom=clamp(zoom,Math.min(W/2100,H/1500),6);at=[e+(W>900?190/zoom:0),n];card.hidden=!WORLD.target;aside.classList.toggle('on',W>900);aside.querySelector('div').replaceChildren(...campus.metas.filter(m=>LAND.seen(m,player.x)).map(m=>{const b=document.createElement('button'),t=document.createElement('b'),s=document.createElement('small');t.textContent=m.title;s.textContent=LAND.km(m,player.x)||metres(Math.hypot(m.x-player.x,m.z-player.z));b.innerHTML=signTag(m.id);b.append(t,s);b.onclick=()=>{const q=inv(m.x,m.z);zoom=Math.max(zoom,1.5);at=[q[0]+(W>900?190/zoom:0),q[1]];if(W<=900)aside.classList.remove('on');choose(m,m.x,m.z)};return b}));draw();timer=setInterval(draw,700)}else{clearInterval(timer);c.back()}}
let timer=0;WORLD.open=open;WORLD.isOpen=()=>!win.hidden;
function by(k,x=W/2,y=H/2){const e=at[0]+(x-W/2)/zoom,n=at[1]-(y-H/2)/zoom;zoom=clamp(zoom*k,Math.min(W/3700,H/3100),7);at=[e-(x-W/2)/zoom,n+(y-H/2)/zoom];limit();draw()}
{const F=new Map();let moved=0,gap=0;const spot=e=>[e.offsetX,e.offsetY];
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);F.set(e.pointerId,spot(e));if(F.size===1)moved=0;gap=0};
 cv.onpointermove=e=>{const w=F.get(e.pointerId);if(!w)return;const p=spot(e);if(F.size===1){const dx=p[0]-w[0],dy=p[1]-w[1];moved+=Math.hypot(dx,dy);if(moved>6){at[0]-=dx/zoom;at[1]+=dy/zoom;limit();draw()}F.set(e.pointerId,p)}else{F.set(e.pointerId,p);const [a,b]=[...F.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)by(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=d;moved=99}};
 cv.onpointerup=cv.onpointercancel=e=>{const p=F.get(e.pointerId);F.delete(e.pointerId);gap=0;if(!p||moved>6||e.type==='pointercancel')return;
  const m=campus.metas.find(m=>{const [a,b]=inv(m.x,m.z);return Math.hypot(toX(a)-p[0],toY(b)-p[1])<20});if(m){choose(m,m.x,m.z);return}
  const l=LAND.limit(at,conv(...at)[0])||[-1860,1640,-630,2290],[x,z]=conv(clamp(at[0]+(p[0]-W/2)/zoom,l[0],l[1]),clamp(at[1]-(p[1]-H/2)/zoom,l[2],l[3]));choose(null,x,z)};
 cv.onwheel=e=>{e.preventDefault();by(Math.exp(-e.deltaY*.0014),e.offsetX,e.offsetY)}}
win.onclick=e=>{const k=e.target.closest('[data-m]')?.dataset.m;if(!k)return;if(k==='in')by(1.5);if(k==='out')by(1/1.5);if(k==='me'){zoom=Math.max(zoom,1.5);at=inv(player.x,player.z).slice(0,2);draw()}if(k==='list')aside.classList.toggle('on');if(k==='close'||k==='route')open(false);
 if(k==='clear'){WORLD.setTarget(null);pick=null;card.hidden=true;draw()}if(k==='go'&&pick){const m=pick;open(false);if(WORLD.trip?.(m,m.x,m.z+(mech.driving?6:1.5))){WORLD.setTarget(null);return}if(mech.go(m.x,m.z+(mech.driving?6:1.5))){haptic('pick');notify(m.title);WORLD.setTarget(null)}}};
addEventListener('resize',()=>{if(!win.hidden){size();draw()}});
addEventListener('keydown',e=>{if(win.hidden)return;if(e.code==='KeyM'||e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();open(false)}else if(e.code==='Equal'||e.code==='NumpadAdd')by(1.3);else if(e.code==='Minus'||e.code==='NumpadSubtract')by(1/1.3);else e.stopImmediatePropagation()},true);

/* ---- the small one turns with the hero ---- */
const mini=$('mini'),mg=mini.getContext('2d');
// the streets around are painted once for every 25 metres of the way
const land={c:document.createElement('canvas'),e:1e9,n:0,k:0};
function miniLand(e,n,k,R){const Z=1.5,q=land,far=Math.hypot(e-q.e,n-q.n);if(q.k!==k||far>25||q.route!==route||q.cold!==WORLD.frozen||q.R<R){Object.assign(q,{e,n,k,route,R,cold:WORLD.frozen});const s=R+26,W=Math.ceil(2*s*k*Z);if(q.c.width!==W)q.c.width=q.c.height=W;const g=q.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);g.scale(k*Z,k*Z);g.translate(s-e,s+n);paint(g,[e-s,n-s,e+s,n+s],1/k,true);q.s=s}
 mg.imageSmoothingQuality='high';mg.drawImage(q.c,q.e-q.s,-q.n-q.s,2*q.s,2*q.s)}
WORLD.mini=()=>{const w=mini.width,h=mini.height,drv=mech.driving,k=drv?1.15:1.9,[e,n]=inv(player.x,player.z),turn=-face(drv?mech.car.h:c.yaw()+Math.PI),cy=h*.62;mg.setTransform(1,0,0,1,0,0);mg.fillStyle=(WORLD.frozen?SNOWY:INK).land;mg.fillRect(0,0,w,h);
 mg.save();mg.translate(w/2,cy);mg.rotate(turn);mg.scale(k,k);mg.translate(-e,n);miniLand(e,n,k,Math.hypot(w/2,cy)/k);mg.restore();
 const co=Math.cos(turn),s=Math.sin(turn),pt=(x,z,edge)=>{const [a,b]=inv(x,z),u=(a-e)*k,v=(n-b)*k;let X=u*co-v*s,Y=u*s+v*co;if(edge){const q=Math.min(1,(w/2-16)/Math.max(1,Math.abs(X)),(Y<0?cy-16:h-cy-16)/Math.max(1,Math.abs(Y)));X*=q;Y*=q}return[w/2+X,cy+Y]};
 for(const o of mech.cars)if(o.root.visible&&!(mech.atWheel&&o===mech.car)){const [x,y]=pt(o.x,o.z);if(x<-9||y<-9||x>w+9||y>h+9)continue;mg.save();mg.translate(x,y);mg.rotate(face(o.h)+turn);mg.fillStyle=o.spec.color||'#fff';mg.strokeStyle='#0d0f12';mg.lineWidth=2;mg.beginPath();mg.roundRect(-4,-8,8,16,3);mg.stroke();mg.fill();mg.restore()}
 {const put=[];for(const m of campus.metas){const [x,y]=pt(m.x,m.z);if(x<-20||y<-20||x>w+20||y>h+20||put.some(q=>Math.hypot(q[0]-x,q[1]-y)<26))continue;put.push([x,y]);sign(mg,x,y,m.id,15)}}
 WORLD.miniMore?.(mg,pt);
 for(const [jx,jz,k] of WORLD.jobs?.()||[]){const [x,y]=pt(jx,jz);if(x>-9&&y>-9&&x<w+9&&y<h+9)jobDot(mg,x,y,k,true)}
 for(const p of c.friends()){const [x,y]=pt(p.x,p.z,true);arrow(mg,x,y,face(p.h)+turn,10,'#7cc4ff')}
 if(WORLD.target){const [x,y]=pt(WORLD.target.x,WORLD.target.z,true);mg.beginPath();mg.arc(x,y,9,0,7);mg.fillStyle='#e0483c';mg.fill();mg.lineWidth=3;mg.strokeStyle='#fff';mg.stroke()}
 arrow(mg,w/2,cy,drv?0:face(c.heading())+turn,13,'#fff');
 const R=Math.min(w,h)/2-13,nx=Math.sin(-turn),X=w/2+Math.sin(turn)*(w/2-16),Y=clamp(cy-Math.cos(turn)*h,16,h-16);mg.drawImage(north_(),X-14,Y-14,28,28)};
// a font set on a canvas makes the browser count the styles of the whole page, so the letter is written once
let northC=null;const north_=()=>{if(northC)return northC;const c=document.createElement('canvas');c.width=c.height=56;const g=c.getContext('2d');g.scale(2,2);g.fillStyle='#0d0f12d8';g.beginPath();g.arc(14,14,12,0,7);g.fill();g.fillStyle='#fff';g.font='800 15px Golos,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('С',14,15);if(document.fonts?.status!=='loading')northC=c;return c};
return WORLD;
}
