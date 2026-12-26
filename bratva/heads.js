// Heads, necks and hands: one material painted from the reference photos (geometry comes from tools/build_heads.py).
// Front, side, back and rolled-over crown views share one atlas. Surface direction and view direction (both in head space)
// choose between them. Broad colour is blended widely, fine detail comes from the best photo only, so nothing doubles.
// uv.x tells the kind of surface: 0 skin and hair, 1-3 loose-hair cards (front, side, back), 4 strands, 5 glasses, 6 arms and hands.
function headsMaterial(atlas,info){
 atlas.generateMipmaps=true;
 const m=new THREE.MeshLambertMaterial({toneMapped:false,alphaToCoverage:true,side:THREE.DoubleSide});
 const blink=m.userData.blink={value:0};m.userData.photo=atlas;
 m.onBeforeCompile=sh=>{
  sh.uniforms.blink=blink;info.eyes.forEach((q,i)=>{sh.uniforms['eyeA'+i]={value:new THREE.Vector4(q[0],q[1],q[2],q[3])};sh.uniforms['eyeB'+i]={value:new THREE.Vector2(q[4],q[5])}});
  sh.uniforms.atlas={value:atlas};sh.uniforms.tone={value:new THREE.Color().setRGB(...info.tone,THREE.SRGBColorSpace)};sh.uniforms.arm={value:new THREE.Color().setRGB(...info.arm,THREE.SRGBColorSpace)};sh.uniforms.sleeve={value:new THREE.Vector4(...(info.sleeve||[0,0,0,0]))};sh.uniforms.centre={value:new THREE.Vector3(...info.centre)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 headDir,headKey,photoA,photoB;uniform vec3 centre;varying vec4 vA,vB,vKey,vDir;varying vec3 vEye,vRest;varying vec2 vKind;varying float vLit;`)
  .replace('#include <skinning_vertex>',`#include <skinning_vertex>
vA=photoA;vB=photoB;vKey=headKey;vDir=headDir;vKind=uv;vRest=position;vLit=smoothstep(1.56,1.36,position.y);
mat4 rest=inverse(modelMatrix*bindMatrixInverse*getBoneMatrix(4.)*bindMatrix);vEye=(rest*vec4(inverse(viewMatrix)[3].xyz,1.)).xyz-centre;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D atlas;uniform vec3 tone,arm;uniform vec4 sleeve;uniform float blink;uniform vec4 eyeA0,eyeA1;uniform vec2 eyeB0,eyeB1;varying vec4 vA,vB,vKey,vDir;varying vec3 vEye,vRest;varying vec2 vKind;varying float vLit;
vec2 cellAt(vec2 p,float cell){return vec2((clamp(p.x,.003,.997)+cell)/3.,clamp(p.y,.003,.997));}
vec3 photo(vec2 p,float cell){vec2 q=cellAt(p,cell);return texture2D(atlas,vec2(q.x,1.-q.y*2./3.)).rgb;}
vec3 broad(vec2 p,float cell){vec2 q=cellAt(clamp(p,.03,.97),cell);return textureLod(atlas,vec2(q.x,1.-q.y*2./3.),4.6).rgb;}
float trim(vec2 p,float cell){vec2 q=cellAt(p,cell);return pow(texture2D(atlas,vec2(q.x*.5,1.-(2./3.+q.y/3.))).g,.4545);}
// a lid sliding over the photographed eye: its skin is taken from just above the lid line
vec2 lid(vec2 p,vec4 c,vec2 b,out float lash){
 lash=0.;float u=(p.x-c.x)/(c.z-c.x);if(u<=-.04||u>=1.04)return p;
 float arc=pow(max(4.*u*(1.-u),0.),.6),base=mix(c.y,c.w,clamp(u,0.,1.)),mid=(c.y+c.w)*.5,top=base+(b.x-mid)*arc*1.12,low=base+(b.y-mid)*arc*1.1,edge=mix(top,low,blink);
 if(p.y<top-.004||p.y>edge+.003)return p;
 lash=smoothstep(edge-.0075,edge-.001,p.y)*.75*arc;
 return vec2(p.x,top-.006-(edge-p.y)*.32);
}
float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));
 vec4 a=fract(sin(h)*43758.5),b=fract(sin(h+113.)*43758.5);vec4 k=mix(a,b,f.z);vec2 r=mix(k.xz,k.yw,f.x);return mix(r.x,r.y,f.y);}`)
  .replace('#include <map_fragment>',`
vec3 e=normalize(vEye),d=normalize(vDir.xyz+vec3(0.,1e-5,0.));
vec3 v3=vec3(max(e.z,0.),abs(e.x),max(-e.z,0.)),n3=vec3(max(d.z,0.),abs(d.x),max(-d.z,0.));
float axis=max(v3.x,max(v3.y,v3.z)),cover=1.,gloss=0.;vec3 paint;
diffuseColor=vec4(1.);
if(vKind.x>7.5){   // the clean head of an own hero (meface.js): one unwrap for everything
 paint=texture2D(atlas,vec2(vA.x,1.-vA.y)).rgb;
 if(vKind.x>8.5&&vKind.x<9.5){gloss=.4;float up=(1024.+80.-vA.y*1184.)/76.,edge=mix(.62,-.5,blink);if(blink>.02&&up>edge){paint=tone*(.93-.5*smoothstep(edge+.12,edge,up));gloss=0.;}}
}else if(vKind.x>.5&&vKind.x<3.5){
 float c=floor(vKind.x-.5);vec2 p=c<.5?vA.xy:c<1.5?vA.zw:vB.xy;
 float square=c<.5?v3.x:c<1.5?v3.y:v3.z;
 cover=trim(p,c)*smoothstep(.985,.998,square);if(cover<.12||p.y<.015||p.x<.01||p.x>.99)discard;
 paint=photo(p,c);
}else if(vKind.x>4.5&&vKind.x<5.5){paint=vec3(vKind.y)*vec3(.97,.99,1.04);gloss=1.;}
else if(vKind.x>5.5&&vKind.x<6.5){
 float g=grain(vRest*vec3(520.,260.,520.)),blot=grain(vRest*46.);
 float wide=grain(vRest*17.),in_=smoothstep(-.02,.03,vRest.z);
 paint=arm*(1.+.12*(g-.5)+.16*(blot-.5)+.16*(wide-.5));paint*=mix(vec3(.93,.90,.88),vec3(1.05,1.04,1.03),in_);paint=mix(paint,paint*vec3(1.04,.86,.82),.5*smoothstep(1.15,1.20,vRest.y)*smoothstep(1.29,1.22,vRest.y)*(1.-in_));
 paint=mix(paint,paint*vec3(1.05,.80,.76),vKind.y*.75);
 paint=mix(paint,arm*vec3(1.10,1.02,1.02)+.035,smoothstep(.35,.65,vKey.z)*.7);
 paint*=1.-vKey.w;
 float fuzz=grain(vRest*vec3(900.,150.,900.));paint*=1.-.10*smoothstep(.72,.9,fuzz)*smoothstep(.98,1.06,vRest.y);
 paint=mix(paint,arm*vec3(1.03),smoothstep(1.42,1.50,vRest.y)*(1.-smoothstep(.10,.15,abs(vRest.x))));
 // long sleeve: sleeve.w is the height of the cuff edge
 if(sleeve.w>0.&&vRest.y>sleeve.w){float fold=grain(vec3(vRest.x*14.,vRest.y*34.+vRest.x*30.,vRest.z*14.)),bend=smoothstep(.10,.0,abs(vRest.y-1.235));
  paint=sleeve.rgb*(.9+.3*fold+.3*bend*(grain(vec3(vRest.xz*30.,vRest.y*90.))-.4));if(vRest.y<sleeve.w+.055)paint*=1.18;if(abs(vRest.y-sleeve.w-.055)<.0025)paint*=.45;}
}else{
 float lash=0.;vec2 pF=vA.xy;if(blink>.01){float l2;pF=lid(pF,eyeA0,eyeB0,lash);pF=lid(pF,eyeA1,eyeB1,l2);lash=max(lash,l2);}
 float strand=step(3.5,vKind.x);
 // vDir.w > 0: the photos disagree here (hair against skin), take one of them whole; < 0: the front photo misses this spot
 vec3 pick=pow(n3,vec3(3.)),best=pow(n3,vec3(10.)),any=vec3(1.-.97*max(clamp(-vDir.w*1.5,0.,1.),clamp(abs(vDir.w)*1.5,0.,1.)*smoothstep(.97,.90,v3.x)*smoothstep(.06,.24,n3.y)),1.,1.);
 vec3 w=pow(v3,vec3(2.5))*(pick+.03)*any+pow(n3,vec3(4.))*.0004,s=pow(v3,vec3(4.))*(best+.006)*any+pow(n3,vec3(6.))*.0001;
 w/=w.x+w.y+w.z;s/=s.x+s.y+s.z;w=mix(w,s,smoothstep(.1,.6,abs(vDir.w)));
 float roll=min(max(e.y,0.)*smoothstep(.45,.9,d.y)*vKey.z*1.6,1.);
 vec3 bF=broad(vA.xy,0.),bS=broad(vA.zw,1.),bB=broad(vB.xy,2.);
 paint=bF*w.x+bS*w.y+bB*w.z+(photo(pF,0.)*(1.-lash)-bF)*s.x+(photo(vA.zw,1.)-bS)*s.y+(photo(vB.xy,2.)-bB)*s.z;
 paint=mix(max(paint,vec3(.002)),photo(vB.zw,1.),roll);
 // the photo outline trims the shell only when looked at straight on
 float edge=trim(vA.xy,0.)*w.x+trim(vA.zw,1.)*w.y+trim(vB.xy,2.)*w.z;
 cover=max(mix(edge,1.,roll),vKey.x)+1.-pow(axis,10.);
 if(strand>.5){float lock=step(1.5,vKind.y);cover=smoothstep(.98,.96,axis)*mix(smoothstep(.50,.42,abs(dot(d,e))),smoothstep(.62,.48,v3.y),lock);paint=photo(vA.zw,1.)*(vKind.y-2.*lock);}
 if(cover<.2)discard;cover=smoothstep(.25,.75,cover);
 paint=mix(paint,tone,vKey.y)*(1.-vKey.w);if(vKind.x>6.5)gloss=.4*(1.-blink);
}`)
  .replace('#include <output_fragment>',`
float lum=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.333));
float lit=mix(.10,.75,vLit*vKey.y);if(vKind.x>7.5)lit=.55;
if(gloss>.5){vec3 hv=normalize(normalize(vViewPosition)+normalize(vec3(.3,.8,.6)));paint+=vec3(.07)*pow(max(dot(normalize(vNormal),hv),0.),18.);lit=.35;}
if(gloss>.1&&gloss<.5){vec3 hv=normalize(normalize(vViewPosition)+normalize(vec3(-.25,.55,.8)));paint+=vec3(.55)*gloss*pow(max(dot(normalize(vNormal),hv),0.),260.);}
float limb=step(5.5,vKind.x)*step(vKind.x,6.5),throat=limb*smoothstep(1.46,1.53,vRest.y)*(1.-smoothstep(.10,.15,abs(vRest.x)));lit=mix(lit,.72,throat);limb*=1.-throat;
gl_FragColor=vec4(paint*mix(1.,clamp(lum*1.15,.3,1.25),mix(lit,1.,limb))*mix(1.,.86,limb),cover);`)
  .replace('varying float vLit;','varying float vLit;');
 };
 return m;
}
// Same vertices, without the loose-hair cards at the end of the index: those would throw square shadows.
// The shadow lies flat on the ground and is a dark spot from far away, so vertices closer than 2.5 cm count as one: a tenth of the triangles is left.
const headsThin=new WeakMap();
function headsShadow(geo,count,key=geo){
 let ix=headsThin.get(key);
 if(!ix){const P=geo.attributes.position,I=geo.index,cell=new Map(),of=new Int32Array(P.count).fill(-1),seen=new Set(),out=[],M=P.count;
  const at=i=>{if(of[i]<0){const k=(Math.round(P.getX(i)*40)+512)*1048576+(Math.round(P.getY(i)*40)+512)*1024+Math.round(P.getZ(i)*40)+512;let v=cell.get(k);if(v===undefined)cell.set(k,v=i);of[i]=v}return of[i]};
  for(let t=0;t<count;t+=3){const a=at(I.getX(t)),b=at(I.getX(t+1)),c=at(I.getX(t+2));if(a===b||b===c||a===c)continue;const lo=Math.min(a,b,c),hi=Math.max(a,b,c),k=(lo*M+(a+b+c-lo-hi))*M+hi;if(seen.has(k))continue;seen.add(k);out.push(a,b,c)}
  headsThin.set(key,ix=new THREE.BufferAttribute(M>65535?new Uint32Array(out):new Uint16Array(out),1))}
 const g=new THREE.BufferGeometry();g.attributes=geo.attributes;g.index=ix;return g;
}
// Hands are stored once for all heroes; the head part follows them. Positions and weights are quantised.
function headsUnpack(raw,hands,head){
 const n=hands.n+head.n,out={n,pos:new Float32Array(n*3),kind:new Float32Array(n*2),si:new Uint8Array(n*4),sw:new Float32Array(n*4),nrm:new Int8Array(n*4),key:new Uint8Array(n*4),uvA:new Uint16Array(n*4),uvB:new Uint16Array(n*4),idx:new Uint32Array(hands.ni+head.ni),solid:hands.ni+head.solid};
 let at=0,first=0;
 for(const p of [hands,head]){
  const q=new Uint16Array(raw,p.pos,p.n*3),k=new Uint8Array(raw,p.kind,p.n*2),w=new Uint8Array(raw,p.sw,p.n*4);
  for(let i=0;i<q.length;i++)out.pos[at*3+i]=p.lo[i%3]+q[i]/65535*p.sz[i%3];
  for(let i=0;i<p.n;i++){out.kind[(at+i)*2]=k[i*2];out.kind[(at+i)*2+1]=k[i*2+1]/80}
  for(let i=0;i<w.length;i++)out.sw[at*4+i]=w[i]/255;
  out.si.set(new Uint8Array(raw,p.si,p.n*4),at*4);out.nrm.set(new Int8Array(raw,p.nrm,p.n*4),at*4);out.key.set(new Uint8Array(raw,p.key,p.n*4),at*4);
  if(p.uv){out.uvA.set(new Uint16Array(raw,p.uv[0],p.n*4),at*4);out.uvB.set(new Uint16Array(raw,p.uv[1],p.n*4),at*4)}
  const id=new (p.wide?Uint32Array:Uint16Array)(raw,p.idx,p.ni);for(let i=0;i<id.length;i++)out.idx[first+i]=id[i]+at;
  at+=p.n;first+=p.ni;
 }
 return out;
}
// Cloth: folds, hems and seams as a height field in rest space, on top of the woven normal map.
// kind 0 T-shirt, 1 trousers, 2 sweatpants. headKey on cloth vertices: distance to hem, distance to side seam, occlusion.
function headsCloth(m,kind){
 m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 headKey;varying vec4 vCloth;varying vec3 vFold;').replace('#include <skinning_vertex>','#include <skinning_vertex>\nvCloth=headKey;vFold=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vCloth;varying vec3 vFold;
float cl2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 n=dot(i,vec2(1.,57.))+vec4(0.,1.,57.,58.),h=fract(sin(n)*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float crease(float x){float s=.5+.5*sin(x);return s*s*(1.6-.6*s);}
float cn(vec3 p,float a,float b){return cl2(vec2((p.x+p.z*.7)*a,(p.y+p.z*.25)*b));}
float folds(vec3 p){
 float s=sign(p.x),ax=abs(p.x),h=0.;
 ${kind===0?`
 float body=smoothstep(.235,.18,ax),n=cn(p,13.,9.),n2=cn(p+3.,7.,6.);
 h+=body*smoothstep(1.22,1.02,p.y)*crease(p.y*44.+n*6.+ax*22.)*.55*smoothstep(.35,.75,n2);
 h+=body*smoothstep(1.36,1.10,p.y)*crease(ax*64.+n*5.+p.y*9.*s)*.55*smoothstep(.2,.7,n);
 vec2 arm=vec2(ax-.175,p.y-1.36);float r=length(arm),fan=atan(arm.x,-arm.y);
 h+=crease(fan*7.+n*2.)*smoothstep(.02,.08,r)*smoothstep(.20,.09,r)*smoothstep(.10,.0,arm.y)*.9;
 float sl=smoothstep(.19,.24,ax);h+=sl*crease((p.y+ax*1.2)*58.+n*4.)*.5*smoothstep(1.46,1.36,p.y)*smoothstep(.25,.6,n2);
`:`
 float cx=mix(.185,.10,smoothstep(.12,.95,p.y)),sd=(p.x-s*cx)*s,n=cn(p+s,16.,10.),n2=cn(p+s*5.,9.,6.);
 h+=smoothstep(.34,.45,p.y)*smoothstep(.70,.55,p.y)*crease(p.y*60.+n*5.+sd*26.)*.75*smoothstep(.25,.65,n2);
 h+=smoothstep(.34,.15,p.y)*crease(p.y*74.+n*6.-sd*24.)*.85*smoothstep(.2,.6,n2+.15);
 vec2 cr=vec2(ax,p.y-.80);float r=length(cr),fan=atan(cr.x,-cr.y);
 h+=crease(fan*8.+n*1.6)*smoothstep(.03,.08,r)*smoothstep(.20,.09,r)*.7;
 h+=smoothstep(.52,.66,p.y)*smoothstep(.90,.78,p.y)*crease(sd*52.+n*4.+p.y*6.)*.35;
 h-=(1.-smoothstep(.0008,.0035,ax))*smoothstep(.76,.80,p.y)*.7*smoothstep(.0026,.0013,length(fwidth(p)));
 if(p.z>-.01){float pk=abs((ax-.150)*.62+(p.y-.87)*.30);h-=(1.-smoothstep(.0008,.0035,pk))*smoothstep(.785,.80,p.y)*smoothstep(.095,.105,ax)*.8*smoothstep(.0026,.0013,length(fwidth(p)));}
`}
 return h;
}
float seams(){
 float d=vCloth.x*.0905,q=vCloth.y*.0905,h=0.;
 h-=(1.-smoothstep(.0005,.0022,abs(d-${kind===0?'.020':'.024'})))*.55;h+=smoothstep(.0,.004,d)*.2;
 h-=(1.-smoothstep(.0006,.004,q))*.18;
 return h;
}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hF=folds(vFold),hS=seams(),far=smoothstep(9.,2.5,length(vViewPosition)),H=hF*${kind===1?'.0050':'.0056'}+hS*.0011*far;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);float lim=abs(det)*.9/max(length(g),1e-9);
 normal=normalize(abs(det)*normal-g*min(1.,lim));
 diffuseColor.rgb*=(1.-.32*vCloth.z)*(.90+.16*hF)*(1.+.16*hS*far)*${kind===2?'(.93+.14*cl2(vFold.xy*900.)+.06*cl2(vFold.zy*380.))':'(.97+.06*cl2(vFold.xy*700.))'};}`);
 };
 m.customProgramCacheKey=()=>'headsCloth'+kind;
 return m;
}
function headsClothKeys(raw,parts,attribute){
 let at=0;for(const p of parts){attribute.array.set(new Uint8Array(raw,p.key,p.n*4),at*4);at+=p.n}
 return attribute;
}
// A quick blink every few seconds; each figure keeps its own rhythm.
function headsBlink(model){
 const shift=Math.random()*5;
 model.onBeforeRender=(r,s,c,g,material)=>{
  const u=material?.userData?.blink;if(!u)return;
  const t=performance.now()/1000+shift,k=Math.floor(t/4.3),x=t-k*4.3-1.2-1.7*Math.abs(Math.sin(k*12.9898));
  u.value=x>0&&x<.19?Math.sin(Math.PI*x/.19)**.6:0;
 };
}
// Standing still, a hero now and then looks around a little.
function headsGlance(head,time,idle){
 const k=Math.floor(time/3.1),f=Math.min(1,(time/3.1-k)*5),at=i=>Math.sin(i*78.233)*.5+Math.sin(i*37.719)*.5,ease=f*f*(3-2*f);
 head.rotation.y+=idle*.16*(at(k-1)+(at(k)-at(k-1))*ease);head.rotation.x+=idle*.045*(at(k+40)+(at(k+41)-at(k+40))*ease);
}

