/* ---------- the relief of the land ---------- */
// The game counts everything on a flat floor: walls, wheels, feet. The hills are added when the picture is drawn: every vertex of every
// thing is lifted by the height of the land under it, less the height under the camera. So houses, cars, people and shadows follow the slope,
// and nothing in the rules of the game has to know about it. Loaded after three.js and before everything that makes materials.
// REL.at(x,z): metres above the campus. REL.flat(x,z,r,soft): a level place for a building or a pond (call before REL.ready).
const REL={on:false,k:new Float32Array(4),s:new Float32Array(4),r:new Float32Array(4),pads:[],tex:null,h0:0,now:null,LIFT:2.2,
 at:()=>0,flat(x,z,r,soft=60,h){REL.pads.push([x,z,r,soft,h])},ready(){},area:()=>null};
(()=>{if(typeof THREE==='undefined'||typeof RELIEF_DATA==='undefined')return;const T=THREE,FINE=10;
// uniforms are cloned for each material; an array and a typed array keep what is in them, so all the materials share one picture
const DECL=q=>`#define RELIEF
${q?'#define RELIEF_SHADE\n':''}uniform highp sampler2D relT[1];uniform highp vec4 relK,relS,relR;
float relH(vec2 p){return relK.x>.5?texture2D(relT[0],(p-relR.xy)*relR.zw).r:0.;}
`;
const share=u=>Object.assign(u,{relT:{value:[null]},relK:{value:REL.k},relS:{value:REL.s},relR:{value:REL.r}});
const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;
// (an array would be copied, an object which looks like one is handed over as it is)
const list={0:blank,length:1};
const C=T.ShaderChunk;
C.project_vertex=C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;',`
#ifdef RELIEF
vec4 relP=modelMatrix*mvPosition;float relU=relP.y;
#endif
mvPosition = modelViewMatrix * mvPosition;
#ifdef RELIEF
if(relK.x>.5){float h=relH(relP.xz);
#ifdef RELIEF_SHADE
mvPosition.xyz+=viewMatrix[1].xyz*(h-relS.x);
#else
mvPosition.xyz+=viewMatrix[1].xyz*(h-relK.y);
#endif
gl_Position=projectionMatrix*mvPosition;
#ifndef RELIEF_SHADE
// thin layers of the ground (grass, asphalt, paint) keep their order on a slope: the lower a level layer lies, the further it is taken to be
if(relU<.12&&projectionMatrix[3][3]==0.){vec3 n=normal;
#ifdef USE_INSTANCING
n=mat3(instanceMatrix)*n;
#endif
n=mat3(modelMatrix)*n;if(n.y>.98*length(n)&&n.y>0.)gl_Position.z-=projectionMatrix[3][2]*(.12-max(relU,0.))*relK.z/max(relK.w-h+relK.y,.6);}
#endif
}else
#endif
gl_Position = projectionMatrix * mvPosition;`);
C.shadowmap_vertex=C.shadowmap_vertex.replace('vec4 shadowWorldPosition;',`vec4 shadowWorldPosition;
	#ifdef RELIEF
	if(relK.x>.5)worldPosition.y+=relH(worldPosition.xz)-relS.x;
	#endif`);
const L=T.ShaderLib;for(const k of ['basic','lambert','phong','standard','physical','toon','matcap','points','dashed','normal','sprite','depth','distanceRGBA','shadow']){const s=L[k];if(!s)continue;s.vertexShader=DECL(k==='depth'||k==='distanceRGBA')+s.vertexShader;share(s.uniforms);s.uniforms.relT.value=list}
L.sprite.vertexShader=L.sprite.vertexShader.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );','vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );if(relK.x>.5)mvPosition.xyz+=viewMatrix[1].xyz*(relH(modelMatrix[3].xz)-relK.y);');
// own shaders written with the common pieces take part too
const Own=T.ShaderMaterial;T.ShaderMaterial=class extends Own{constructor(p){if(p?.vertexShader?.includes('#include <project_vertex>')){p.vertexShader=DECL(false)+p.vertexShader;p.uniforms=share(p.uniforms||{})}super(p);if(p?.uniforms?.relT)p.uniforms.relT.value=list}};

/* the fields of heights */
const fields=[];
const decode=(k,o)=>{const raw=Uint8Array.from(atob(o.data),c=>c.charCodeAt(0)),v=new Int16Array(raw.buffer),n=o.nx,m=o.nz,w=(n-3)*o.step/FINE|0,h=(m-3)*o.step/FINE|0,x0=o.x+o.step,z0=o.z+o.step,H=new Float32Array(w*h),B=t=>[(1-t)**3/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6];
 // a smooth surface through the coarse net
 for(let j=0;j<h;j++){const q=j*FINE/o.step,J=q|0,b=B(q-J);for(let i=0;i<w;i++){const p=i*FINE/o.step,I=p|0,a=B(p-I);let s=0;for(let c=0;c<4;c++)for(let d=0;d<4;d++)s+=v[(J+c)*n+I+d]*b[c]*a[d];H[j*w+i]=s/100}}
 o.data=null;return{k,x:x0,z:z0,w,h,H,has:(x,z)=>x>x0+FINE&&x<x0+(w-2)*FINE&&z>z0+FINE&&z<z0+(h-2)*FINE}};
const read=(f,x,z)=>{const a=Math.max(0,Math.min(f.w-1.001,(x-f.x)/FINE)),b=Math.max(0,Math.min(f.h-1.001,(z-f.z)/FINE)),i=a|0,j=b|0,u=a-i,v=b-j,H=f.H,k=j*f.w+i;return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+f.w]*(1-u)+H[k+f.w+1]*u)*v};
REL.area=(x,z)=>fields.find(f=>f.has(x,z))||null;
REL.at=(x,z)=>{const f=REL.area(x,z);return f?read(f,x,z):0};
REL.ready=renderer=>{
 if(!renderer.isWebGLRenderer||!renderer.capabilities.isWebGL2||!renderer.capabilities.vertexTextures)return;
 for(const k in RELIEF_DATA)fields.push(decode(k,RELIEF_DATA[k]));
 for(const [x,z,r,soft,h] of REL.pads){const f=REL.area(x,z);if(!f)continue;const y=h??read(f,x,z),R=r+soft;for(let j=Math.max(0,(z-R-f.z)/FINE|0);j<Math.min(f.h,(z+R-f.z)/FINE+1);j++)for(let i=Math.max(0,(x-R-f.x)/FINE|0);i<Math.min(f.w,(x+R-f.x)/FINE+1);i++){const d=Math.hypot(f.x+i*FINE-x,f.z+j*FINE-z);let t=Math.max(0,Math.min(1,(R-d)/soft));t=t*t*(3-2*t);const k=j*f.w+i;f.H[k]+=(y-f.H[k])*t}}
 for(const f of fields){const d=new Uint16Array(f.w*f.h);for(let i=0;i<d.length;i++)d[i]=T.DataUtils.toHalfFloat(f.H[i]);const t=f.tex=new T.DataTexture(d,f.w,f.h,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.unpackAlignment=2;t.needsUpdate=true}
 REL.on=true};
// before a picture: which field the camera stands in and how high the land is there. Shadows keep the height they were drawn with.
REL.view=(renderer,main,camera)=>{const f=REL.on&&main&&REL.area(camera.position.x,camera.position.z);REL.now=f||null;REL.k[0]=f?1:0;if(!f)return;const h=REL.h0=read(f,camera.position.x,camera.position.z);REL.k[1]=h;REL.k[2]=REL.LIFT;REL.k[3]=Math.abs(camera.position.y);
 REL.r[0]=f.x-FINE/2;REL.r[1]=f.z-FINE/2;REL.r[2]=1/(f.w*FINE);REL.r[3]=1/(f.h*FINE);list[0]=f.tex;const m=renderer.shadowMap;if(m.autoUpdate||m.needsUpdate)REL.s[0]=h};
// how much higher than the camera's land a point is drawn
REL.up=(x,z)=>REL.now?read(REL.now,x,z)-REL.h0:0;
{const F=T.Frustum.prototype,was=F.intersectsSphere,q=new T.Sphere();F.intersectsSphere=function(s){if(!REL.now)return was.call(this,s);q.center.copy(s.center);q.center.y+=REL.up(q.center.x,q.center.z);q.radius=s.radius*1.06+.5;return was.call(this,q)}}

/* long triangles are cut, so that they bend with the land; returns the same geometry if there is nothing to cut */
REL.cut=(P,U,I,max=8)=>{const key=new Map(),mid=(a,b)=>{const k=a<b?a*4194304+b:b*4194304+a;let m=key.get(k);if(m===undefined){m=P.length/3;for(let i=0;i<3;i++)P.push((P[a*3+i]+P[b*3+i])/2);if(U)for(let i=0;i<2;i++)U.push((U[a*2+i]+U[b*2+i])/2);key.set(k,m)}return m},L=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+2]-P[b*3+2]),out=[],todo=[];for(let i=0;i<I.length;i+=3)todo.push([I[i],I[i+1],I[i+2]]);
 // each long edge is always cut in its middle, the same from both sides, so no holes appear
 while(todo.length){const [a,b,c]=todo.pop(),x=L(a,b)>max,y=L(b,c)>max,z=L(c,a)>max;if(!x&&!y&&!z){out.push(a,b,c);continue}
  if(x&&y&&z){const p=mid(a,b),q=mid(b,c),r=mid(c,a);todo.push([a,p,r],[p,b,q],[r,q,c],[p,q,r])}
  else if(x&&y){const p=mid(a,b),q=mid(b,c);todo.push([p,b,q],[a,p,q],[a,q,c])}else if(y&&z){const q=mid(b,c),r=mid(c,a);todo.push([r,q,c],[a,b,q],[a,q,r])}else if(z&&x){const p=mid(a,b),r=mid(c,a);todo.push([a,p,r],[p,b,c],[p,c,r])}
  else if(x){const p=mid(a,b);todo.push([a,p,c],[p,b,c])}else if(y){const q=mid(b,c);todo.push([a,b,q],[a,q,c])}else{const r=mid(c,a);todo.push([a,b,r],[r,b,c])}}
 return out};
REL.bend=g=>{const p=g.attributes.position;g.computeBoundingBox();const s=g.boundingBox;if(s.max.x-s.min.x<9&&s.max.z-s.min.z<9||s.max.y-s.min.y>.5||g.groups.length||Object.keys(g.attributes).some(k=>!/^(position|uv|normal)$/.test(k)))return g;
 const P=[...p.array],U=g.attributes.uv?[...g.attributes.uv.array]:null,I=REL.cut(P,U,g.index?[...g.index.array]:[...Array(p.count).keys()]),o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));if(U)o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I);o.computeVertexNormals();return o};
// a big flat plate made of one square is replaced by the same square cut into small ones
let net=null;REL.plate=(plane,g,sx,sy)=>g===plane&&Math.max(sx,sy)>9?net||=new T.PlaneGeometry(1,1,10,10):g;
/* the grass goes with the camera: a net of small squares near it, long strips up to the edge of the sight */
REL.grass=(o,PERIOD)=>{const S=PERIOD*3,near=typeof PHONE!=='undefined'&&PHONE?26:34,L=[];for(let i=-near;i<=near;i++)L.push(i*S);for(const k of [1.25,1.6,2.2,3.2,5,9]){L.push(near*S*k|0);L.unshift(-(near*S*k|0))}
 const n=L.length,P=[],U=[],N=[],I=[];for(const z of L)for(const x of L){P.push(x,0,z);U.push(x*.0025,-z*.0025);N.push(0,1,0)}for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);o.geometry=g;o.rotation.set(0,0,0);o.frustumCulled=false;REL.lawn=[o,S]};
REL.step=camera=>{if(!REL.lawn)return;const [o,S]=REL.lawn;o.position.set(Math.round(camera.position.x/S)*S,0,Math.round(camera.position.z/S)*S);o.updateMatrixWorld()};
})();
