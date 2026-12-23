(()=>{"use strict";
const $=id=>document.getElementById(id), host=$('game'), T=THREE;
let renderer;for(const o of [{antialias:!LITE,powerPreference:PHONE?'low-power':'high-performance'},{antialias:false},{antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:false}])try{renderer=new T.WebGLRenderer(o);break}catch{}
if(!renderer){   // the browser does not let the page to the graphics card: without it there are neither the real heroes nor the speed
 renderer=new CampusCanvasRenderer(T);const b=document.createElement('section');b.id='noGpu';const edge=/Edg\//.test(navigator.userAgent),ff=/Firefox/.test(navigator.userAgent),url=(edge?'edge':'chrome')+'://settings/system';
 b.innerHTML='<div><h2>Браузер отключил видеокарту</h2><p>Без неё игра тормозит и показывает старых героев.</p><ol>'+(ff?'<li>Открой настройки Firefox, раздел «Производительность».</li><li>Включи «По возможности использовать аппаратное ускорение».</li>':'<li>Скопируй адрес <b>'+url+'</b> и открой его в новой вкладке.</li><li>Включи «Использовать аппаратное ускорение при наличии».</li>')+'<li>Перезапусти браузер.</li></ol><footer>'+(ff?'':'<button data-c class="main">Скопировать адрес</button>')+'<button data-x>Играть так</button></footer></div>';
 b.onclick=e=>{if(e.target.closest('[data-x]'))b.remove();const c=e.target.closest('[data-c]');if(c)navigator.clipboard?.writeText(url).then(()=>{c.textContent='Скопировано'}).catch(()=>{})};document.body.append(b)}
renderer.setPixelRatio(Math.min(devicePixelRatio,PHONE?1.6:LITE?1:1.55));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.71;
// Cheaper light for phones and built-in graphics: four looks at the shadow instead of seventeen, shine only where something is mirrored.
if(CHEAP&&renderer.isWebGLRenderer){const S=T.ShaderChunk,cut=(k,a,b,c)=>{const i=S[k].indexOf(a),j=S[k].indexOf(b,i);if(i>=0&&j>i)S[k]=S[k].slice(0,i)+c+S[k].slice(j)};
 cut('shadowmap_pars_fragment','#if defined( SHADOWMAP_TYPE_PCF )','#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',`#if defined( SHADOWMAP_TYPE_PCF )
  vec2 q=shadowCoord.xy*shadowMapSize-.5,f=fract(q),t=1./shadowMapSize,o=(floor(q)+.5)*t;
  shadow=mix(mix(texture2DCompare(shadowMap,o,shadowCoord.z),texture2DCompare(shadowMap,o+vec2(t.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,o+vec2(0.,t.y),shadowCoord.z),texture2DCompare(shadowMap,o+t,shadowCoord.z),f.x),f.y);
  `);
 S.lights_physical_pars_fragment=S.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometry.viewDir, geometry.normal, material );','\n#if defined(USE_ENVMAP)||defined(USE_CLEARCOAT)\nreflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometry.viewDir, geometry.normal, material );\n#endif\n').replace(/(void RE_IndirectSpecular_Physical\([^{]*\{)/,'$1\n#if !defined(USE_ENVMAP)&&!defined(USE_CLEARCOAT)\nreturn;\n#endif\n')}
// Near things are drawn first: what they hide costs nothing. Whole blocks of the town carry their distance (north.js).
if(renderer.setOpaqueSort){const near=o=>{const q=o.object;if(q.parent?.block!==undefined)return q.parent.block;const e=q.matrixWorld.elements;return e[12]||e[14]?0:1};renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||near(a)-near(b)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)}
host.appendChild(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Трёхмерная сцена кампуса');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(53,1,.1,230), sky=new T.Color('#a5cee5');
scene.background=sky;scene.fog=new T.Fog(sky,121,246);scene.add(new T.HemisphereLight('#c4dcff','#b78a68',1.13));const sun=new T.DirectionalLight('#ffdeb4',2.73);sun.position.set(-36,60,41);scene.add(sun);
let seed=31;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),PHONE?3:8);return a;}
const brick=tex(256,192,(g,w,h)=>{g.fillStyle='#77483b';g.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){let v=100+Math.floor(rand()*38),x=i*32+(j%2)*16;g.fillStyle='rgb('+[v+12,Math.floor(v*.42),Math.floor(v*.32)]+')';g.fillRect(x,j*12,31,11);}for(let i=0;i<20000;i++){let a=rand();g.fillStyle=a>.5?'#ffffff09':'#20100d20';g.fillRect(rand()*w,rand()*h,1,1);}});brick.wrapS=brick.wrapT=T.RepeatWrapping;
function noise(base,tints){return tex(144,144,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<10000;i++){g.fillStyle=tints[Math.floor(rand()*tints.length)];g.fillRect(rand()*w,rand()*h,rand()*2+.5,rand()*2+.5);}});}
const grass=noise('#67744d',['#788a5677','#a4a46e69','#43583880','#3148285c']),stone=noise('#bcaa92',['#8f877060','#e8dfca5f','#6b615638']);for(const t of [grass,stone])t.wrapS=t.wrapT=T.RepeatWrapping;grass.repeat.set(57,57);
const mat=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.88,...extra});const cream=mat('#f1ece1'), roofMat=mat('#8999aa',{metalness:.26}), dark=mat('#203446',{metalness:.38,roughness:.31}), trim=mat('#5c6b66'), ivy=mat('#415c36'), tile=mat('#827460'), pavement=mat('white',{map:stone}), edge=mat('#6d715f'), trunk=mat('#584535'), leaf1=mat('#547445'), leaf2=mat('#718653'), leaf3=mat('#3d5c3b'), plainBrick=mat('#883f32');
const slabs=tex(612,612,()=>{}),metal=tex(612,612,()=>{}),fabricAtlas=new Image();
const readyCloth=new Promise(resolve=>{fabricAtlas.onload=resolve;fabricAtlas.src=CLOTHES});
const groundReady=new Promise(resolve=>{
 const atlas=new Image();
 atlas.onload=()=>{
 [brick,slabs,grass,metal].forEach((t,i)=>{
 const canvas=t.image;canvas.width=canvas.height=612;
 canvas.getContext('2d').drawImage(atlas,(i%2)*627+8,Math.floor(i/2)*627+8,611,611,0,0,612,612);
 t.dispose();t.needsUpdate=true;
 });
 scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map?.image===brick.image||m.map?.image===slabs.image)m.map.needsUpdate=true});
 if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;resolve()
 };atlas.src=SURFACES;
});
slabs.wrapS=slabs.wrapT=metal.wrapS=metal.wrapT=T.RepeatWrapping;
metal.repeat.set(.22,.22);roofMat.map=metal;roofMat.color.set('#e2e5eb');roofMat.roughness=.6;
grass.repeat.set(114,114);
function paving(w,h){
 const p=slabs.clone();p.repeat.set(w/2.8,h/2.8);
 return mat('#e3ded7',{map:p,bumpMap:p,bumpScale:.014})
}
if(renderer.isWebGLRenderer){
 scene.background=tex(1024,512,(g,w,h)=>{
 const a=g.createLinearGradient(0,0,0,h);
 a.addColorStop(0,'#6799c3');a.addColorStop(.42,'#f5e4c9');a.addColorStop(.61,'#d5c9b4');a.addColorStop(1,'#76836f');g.fillStyle=a;g.fillRect(0,0,w,h);
 for(let i=0;i<112;i++){
 const x=i*43%1080,y=113+42*Math.sin(i*43*.014)+36*Math.sin(i*43*.042);
 const b=g.createRadialGradient(x,y,0,x,y,67);b.addColorStop(0,'#fff7e73c');b.addColorStop(1,'#fff6eb00');g.fillStyle=b;g.fillRect(x-68,y-68,136,136)
 }
 });
}

const batch=new Map(), matrix=new T.Matrix4(), pos=new T.Vector3(), scl=new T.Vector3(), quat=new T.Quaternion(), eu=new T.Euler();const unit=new T.BoxGeometry(1,1,1);
let rot=null;function b(x,y,z,w,h,d,m,ry=0,rz=0){if(rot){[x,z]=[rot[0]-z,rot[1]+x];ry-=Math.PI/2}const a=batch.get(m)||[];if(!batch.has(m))batch.set(m,a);a.push(matrix.compose(pos.set(x,y,z),quat.setFromEuler(eu.set(0,ry,rz)),scl.set(w,h,d)).clone());}
function mesh(g,m,x,y,z,rot=0,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=rot;parent.add(o);return o;}
function polygon(points,m,height=.008){const sh=new T.Shape();points.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const o=mesh(new T.ShapeGeometry(sh),m,0,height,0);o.rotation.x=-Math.PI/2;return o;}
const reflected=tex(192,320,(g,w,h)=>{
 const sky=g.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#819daa');sky.addColorStop(.59,'#3e5760');sky.addColorStop(1,'#132025');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<190;i++){const x=rand()*w;g.fillStyle='rgba(16,34,30,.26)';g.beginPath();g.ellipse(x,225+Math.sin(x*.048)*31+rand()*84,3+rand()*18,rand()*38,0,0,7);g.fill()}
 for(let i=0;i<8;i++){g.fillStyle='#fff4d010';g.fillRect(i*26,0,1+rand()*5,h)}
});
dark.map=reflected;dark.color.set('#d3e0e6');dark.metalness=.08;
const grassMesh=mesh((()=>{const g=new T.PlaneGeometry(5200,5200),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*13,u.getY(i)*13);return g})(),mat('#afae98',{map:grass}),-450,0,-200);grassMesh.rotation.x=-Math.PI/2;

// Campus world lives in campus.js; the ground plane above stays here.
const iron=mat('#28332e');
const campus=campusBuild({T,scene,renderer,mat,tex,batch,paving,unit,rand,cream,trim,edge,iron,dark,roofMat,grass,trunk,onGrass:t=>groundReady.then(()=>{t.dispose();t.needsUpdate=true})});
const {roads,collide,metas,pins,readyTrees}=campus;
groundReady.then(()=>{if(renderer.texCache){renderer.texCache=new WeakMap();renderer.paints=new WeakMap();}}); // no-WebGL renderer: resample surfaces once loaded
if(typeof mechTrees!=='undefined')mechTrees.push(...campus.trees); // [x,z,height,kind] for car and camera collision
camera.far=520;camera.updateProjectionMatrix();
if(renderer.shadowMap){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=PHONE||LITE?T.PCFShadowMap:T.PCFSoftShadowMap;
 sun.castShadow=true;sun.position.set(-84,66,66);sun.target.position.set(0,0,-16);scene.add(sun.target);
 Object.assign(sun.shadow.camera,{left:-108,right:108,top:92,bottom:-92,near:1,far:300});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(PHONE||LITE?1024:2048,PHONE||LITE?1024:2048);
 sun.shadow.normalBias=.06;sun.shadow.bias=-.00025;
 scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=o!==grassMesh&&o.material!==campus.noShadow&&!o.userData.noCast}});
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 // one shape in many blocks of the town: each keeps a record of its own, otherwise the buffers are bound anew for every one of them
 const met=new Set();scene.traverse(o=>{if(!o.isInstancedMesh)return;const g=o.geometry;if(!met.has(g)){met.add(g);return}const q=new T.BufferGeometry();q.index=g.index;q.groups=g.groups;q.morphAttributes=g.morphAttributes;Object.assign(q.attributes,g.attributes);q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere;o.geometry=q});
}
// Tangent-space detail and roughness by surface. Shared textile relief, dedicated skin detail.
const detailTiles=new Map();
function microSurface(kind){
 if(detailTiles.has(kind))return detailTiles.get(kind);
 const n=256,h=new Float32Array(n*n),noise=new Float32Array(n*n);
 let seed=487;
 for(let i=0;i<n*n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed/4294967296-.5}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const k=y*n+x,ax=x*Math.PI/4,ay=y*Math.PI/4;
 h[k]=kind==='skin'?noise[k]*.22+.036*Math.sin(ax*2+Math.cos(ay)):Math.sin(ax+Math.sin(ay)*.55)*Math.sin(ay)*.41+noise[k]*.14;
 }
 const tile=rough=>{
 const d=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const ix=y*n+x,k=ix*4;
 const dx=h[y*n+(x+255)%n]-h[y*n+(x+1)%n],dy=h[((y+255)%n)*n+x]-h[((y+1)%n)*n+x];
 if(rough)d[k]=d[k+1]=d[k+2]=Math.round((kind==='skin'?178:225)+noise[ix]*38);
 else{d[k]=128+dx*95;d[k+1]=128+dy*95;d[k+2]=248}
 d[k+3]=255;
 }
 const m=new T.DataTexture(d,n,n);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(kind==='skin'?6:9,kind==='skin'?4:7);m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.needsUpdate=true;return m};
 const pair={normalMap:tile(false),roughnessMap:tile(true)};detailTiles.set(kind,pair);return pair;
}
function tailored(map,type){
 if(!renderer.isWebGLRenderer)return new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false});
 const skin=type==='head'||type==='arm',strength=skin?.31:.48;
 const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:skin?1.16:1.05,metalness:0,...microSurface(skin?'skin':'fabric'),normalScale:new T.Vector2(strength,strength),emissive:0xffffff,emissiveMap:map,emissiveIntensity:skin?.31:.17,color:skin?0x999999:0xaaaeb3,toneMapped:false});
 return m
}
function finishNormals(rig,list){
 if(!renderer.isWebGLRenderer)return;
 for(let i=0;i<list.length;i++){
 const geo=rig.children[i].geometry;geo.computeVertexNormals();
 const n=geo.attributes.normal,uv=geo.attributes.uv;
 if(uv.getX(0)!==0)continue;
 let last=0;
 for(let k=1;k<n.count;k++)if(uv.getX(k)===1){
 const x=n.getX(last)+n.getX(k),y=n.getY(last)+n.getY(k),z=n.getZ(last)+n.getZ(k),m=Math.hypot(x,y,z)||1;
 n.setXYZ(last,x/m,y/m,z/m);n.setXYZ(k,x/m,y/m,z/m);last=k+1;
 }
 }
}
function tailorSeams(g,w,h,type){
 g.save();
 function thread(x,y,X,Y,width){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle='#08071073';g.stroke();
 g.setLineDash([2.2,2.6]);g.lineWidth=.8;g.strokeStyle='#dfdac875';g.stroke();g.setLineDash([]);
 }
 if(type==='leg'){
 for(const x of [.25,.75]){thread(w*x,0,w*x,h*.85,2);thread(w*x+3,0,w*x+3,h*.85,1.5)}
 for(const y of [.822,.83])thread(0,h*y,w,h*y,1.7);
 }
 if(type==='core'){
 for(const y of [.732,.743])thread(0,h*y,w,h*y,2);
 for(const x of [.25,.75])thread(w*x,h*.25,w*x,h*.73,1.5);
 }
 if(type==='arm')for(const y of [.28,.289])thread(0,h*y,w,h*y,1.8);
 g.restore()
}

const mark=new T.Group();scene.add(mark);
const body=new T.Group();mark.add(body);
const S=1.97/1518, skins=[],sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
function fade(a,b,x){const f=sat((x-a)/(b-a));return f*f*(3-2*f)}
const photo=url=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url});
$('start').disabled=true;
Promise.all([photo(MARK),photo(REAR),photo(DETAIL),photo(PROFILE),readyTrees,groundReady,readyCloth]).then(images=>{images.length=4;
 const data=[];const samples=images.map((im,i)=>{
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
 const p=g.getImageData(0,0,c.width,c.height).data;
 data.push(p);return (x,y,cx)=>{
 let u=Math.round(x),v=Math.round(i?y*.66+6:y),j=(v*im.width+u)*4;
 for(let k=0;k<46&&p[j+3]<225;k++){u+=Math.sign(cx-u);j=(v*im.width+u)*4}
 return j;
 };
 });
 
 // Each row describes height, centre, two radii, depth offset and registration in the source views.
// Local cross sections of each digit, from the metacarpal to the fingertip.
// Units are those of the character reference. Axes point outwards, down, forward.
function hand(s){
 const vertices=[],colors=[],faces=[],weights=[],N=14;
 function sweep(rings,thumb=false){
 const first=vertices.length/3;
 for(let j=0;j<rings.length;j++){
 const [out,y,z,width,thick]=rings[j];
 for(let i=0;i<N;i++){
 const t=i*2*Math.PI/N,c=Math.cos(t),u=Math.sin(t);
 const prev=rings[Math.max(0,j-1)],next=rings[Math.min(rings.length-1,j+1)];
 const slope=Math.atan2(next[0]-prev[0],next[1]-prev[1]);
 const fx=out+width*c*Math.cos(slope),fy=y-width*c*Math.sin(slope);
 const fz=z+thick*u;
 vertices.push(s*fx*S,(1528-fy)*S,fz*S);
 weights.push(1,1,0);
 const nail=j>=rings.length-4&&j<rings.length-1&&c>.66;
 const light=.84+.16*c+.075*u+.04*Math.sin(3*t)-(j===4||j===7?.064:0)-(j===0?.11:0);
 colors.push(...(nail?[230,168,139]:[201,133,94]).map(v=>Math.min(255,v*light)));
 const p=first+j*N+i,q=first+j*N+(i+1)%N;
 if(j)faces.push(p,q,p-N,q,q-N,p-N);
 }
 }
 }
 for(let i=0;i<4;i++){
 const L=[71,80,74,61][i],r=[9.6,10,9.2,8.2][i],y0=803+(i===3?-3:0),z0=51-i*17.3;
 const rings=[];
 for(const [t,k,curl] of [[0,.84,0],[.12,1.12,0],[.24,1.06,1],[.36,.98,2],[.47,.96,4],[.53,.93,5],[.67,.81,10],[.74,.84,13],[.8,.79,16],[.89,.77,21],[.96,.58,25],[1,.05,28]]){
 rings.push([195-curl*(1.06+i*.19),y0+t*L-curl*(.18+.09*i),z0+(1.5-i)*t*1.15-6*t*t,r*k,r*k*.96]);
 }
 sweep(rings);
 }
 sweep([[189,759,49,5,7],[188,770,55,13,13],[185,781,62,13,13],[180,791,68,12,12],[175,801,72,11,11],[170,810,74,10,10],[166,817,75,10,10],[162,823,74,9,9],[159,828,73,8,8],[159,831,72,6,6],[159,833,71,.4,.5]],true);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(faces);
 // A texture atlas keeps colour and knuckle shading available in the canvas fallback.
 const map=tex(N,colors.length/(N*3),(g,w,h)=>{
 const img=g.createImageData(w,h);for(let i=0;i<w*h;i++){for(let j=0;j<3;j++)img.data[i*4+j]=colors[3*i+j];img.data[4*i+3]=255}g.putImageData(img,0,0)});
 const UV=[];for(let i=0;i<vertices.length/3;i++)UV.push((i%N+.5)/N,1-(Math.floor(i/N)+.5)/map.image.height);
 geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
 const o=mesh(geo,tailored(map,'arm'),0,0,0,0,body);o.frustumCulled=false;
 skins.push({type:'arm',side:s,base:new Float32Array(vertices),weights,attr:geo.attributes.position});
}
 function surface(type,side,rows,N,W){
 const start=rows[0][0],end=rows.at(-1)[0],H=end-start+1;
 function row(y){
 let k=1;while(k<rows.length-1&&y>rows[k][0])k++;
 const a=rows[k-1],b=rows[k],t=(y-a[0])/(b[0]-a[0]);
 return a.map((v,i)=>mix(v,b[i],t));
 }
 const map=tex(W,H,g=>{
 const img=g.createImageData(W,H),pixels=img.data;
 const angles=Array.from({length:W},(_,i)=>{const a=2*Math.PI*(i+.5)/W-Math.PI;return [Math.sin(a),Math.cos(a)]});
 for(let v=0;v<H;v++){
 const y=v+start,[,cx,r,d,z,l,h,L,R]=row(y);
 for(let i=0;i<W;i++){
 const [sn,cs]=angles[i],k=(v*W+i)*4;
 let u=.5+sn*.5;
 if(type==="leg"&&y<795)u=mix((side+1)*.25+.25+sn*.25,u,fade(760,795,y));
 let fx=mix(l,h,u);if(type==="arm"&&side===1&&y>772)fx=Math.max(fx,655);const rx=mix(R,L,u);
 const chest=type==='core'?fade(297,331,y)*fade(490,445,y):0;
 const a=samples[0](fx,y-chest*(fx-482)*.205,(l+h)/2),b=samples[1](rx,y,(L+R)/2);
 let f=fade(-.38,.38,cs);
 if(data[0][a+3]<140)f=0;if(data[1][b+3]<140)f=1;
 const repair=type==="leg"&&side===1?fade(550,610,fx)*fade(749,768,y)*fade(928,895,y):0,alt=repair?samples[0](990-fx,y,405):a;const shade=1-(type==="core"&&y<240?.075:.18)*(1-Math.abs(cs));
 for(let j=0;j<3;j++)pixels[k+j]=mix(data[1][b+j],mix(data[0][a+j],data[0][alt+j],repair),f)*shade;
 if(type==='core'&&y<329){
 for(let j=0;j<3;j++)pixels[k+j]=mix(collar(y,cs,sn,j),pixels[k+j],fade(298,329,y));
 }
 if(type==='leg'&&y>=760){
 const lateral=fade(.25,.84,sn*side)*fade(760,812,y)*fade(1420,1360,y);
 const xc=924-Math.max(0,y-1000)*.028;
 const ref=samples[1](xc+cs*42,Math.max(904,y),xc);
 for(let j=0;j<3;j++)pixels[k+j]=mix(pixels[k+j],data[1][ref+j]*.92,lateral);
 }
 if(type==='leg'&&y>1398){
 const bottom=fade(1400,1415,y);
 const imgY=928+Math.max(0,y-1400)*.64;
 const px=908+z*.62+d*.56*cs;
 const pos=samples[1](px,(imgY-6)/.66,927);
 const weight=bottom*fade(.13,.78,Math.abs(sn));
 for(let j=0;j<3;j++){
 const val=y>1508?36:(data[1][pos+3]>180?data[1][pos+j]:45);
 pixels[k+j]=mix(pixels[k+j],val,weight);
 }
 }
 if(type==='arm'){
 const sleeve=y<=462;
 const span=y<460?33:y<550?14:y<680?13:10;
 const yc=sleeve?Math.min(430,y):Math.min(766,Math.max(476,y));
 const baseX=916+Math.max(0,yc-460)*.156;
 const p=samples[1](baseX+cs*span,yc,baseX);
 const rowY=Math.min(752,Math.max(498,y));
 const center=345-(rowY-498)*.292;
 const forePixel=samples[0](center+sn*side*Math.min(19,r*.46),rowY,center);
 const lum=.86+.12*sn*side+.07*cs-.13*fade(490,464,y)*(!sleeve)+.028*Math.sin(y*.4+3*cs)*sleeve;
 for(let j=0;j<3;j++){
 let tone=data[1][p+j];
 if(!sleeve){
 const base=[209,143,105][j];
 const skinPixel=(arr,q)=>arr[q]>135&&arr[q]-arr[q+2]>48&&arr[q+3]>225;
 const nearTone=skinPixel(data[0],forePixel)?data[0][forePixel+j]:base;
 tone=mix(skinPixel(data[1],p)?tone:base,nearTone,fade(.18,.85,cs)*.77);
 }if(sleeve)tone=mix(tone,[38,36,41][j],.5)+(y>454&&y<458?-8:0);
 else tone=mix(tone,[203,132,94][j],fade(709,808,y)*.77);
 if(y>755){
 const handY=775+(y-755)*.72;
 const ref=samples[1](976+cs*19,handY,976);
 if(data[1][ref]-data[1][ref+2]>48)tone=mix(tone,data[1][ref+j],fade(755,787,y)*.56);
 }
 pixels[k+j]=tone*lum;
 }
 }
 pixels[k+3]=255;
 }
 }
 g.putImageData(img,0,0);tailorSeams(g,W,H,type);
 });
 const points=[],uv=[],tri=[],weights=[];
 const heights=[start];for(let i=1;i<rows.length;i++){
 const a=rows[i-1][0],b=rows[i][0],steps=Math.ceil((b-a)/(type==='core'&&a<317?2:6));
 for(let j=1;j<=steps;j++)heights.push(mix(a,b,j/steps));
 }
 heights.forEach((y,j)=>{
 const [,cx,r,d,z]=row(y);
 for(let i=0;i<=N;i++){
 const a=2*Math.PI*i/N-Math.PI,sn=Math.sin(a),cs=Math.cos(a);
 let x=cx+r*sn,depth=z+d*cs;
 if(type==='core'&&y<248){
 const f=fade(248,211,y)*fade(15,44,y)*fade(-.45,.55,cs);
 x=mix(x,mix(row(y)[5],row(y)[6],.5+.5*sn),f);
 }
 if(type==='core'&&y<230){
 
 
 const nose=Math.exp(-(((y-151)/16)**2+((x-500)/13)**2));
 depth+=cs>0?12*nose+8*Math.exp(-(((y-182)/15)**2+((x-500)/22)**2)):0;
 }
 if(type==='core'&&y>300&&y<634){
 const cloth=fade(360,540,y)*fade(632,618,y)*(1.75*Math.sin(8*a+y*.1)+1.8*Math.sin(6*a+y*.16));
 x+=cloth*sn;depth+=cloth*cs;
 }
 if(type==='arm'&&y<=463){const cuff=fade(392,454,y);depth+=.9*Math.sin(a*9+y*.024)*cuff;}
 if(type==='leg'&&y<850){
 const u=(side+1)*.25+.25+sn*.25;
 const F=fade(760,850,y);
 x=mix(500+161*(2*u-1),x,F);
 depth=mix(-8+Math.sign(cs)*110*Math.sqrt(Math.max(0,1-(2*u-1)**2)),depth,F);
 }
 if(type==='leg'){
 const fold=fade(856,1080,y)*fade(1420,1370,y)*(1.45*Math.sin(y*.082+4*a)+1.1*Math.sin(y*.141-3*a));
 x+=sn*fold;depth+=cs*fold;
 const foot=fade(1360,1445,y);
 x+=side*foot*depth*.118;
 }
 if(type==='arm'){
 const fore=fade(535,615,y)*fade(738,646,y);
 x+=side*fore*(1.6+2.4*cs);
 depth+=fore*(2.3*cs+1.9*sn);
 }
 if(type==='core'){
 const rib=fade(248,254,y)*Math.exp(-(((y-250-40*Math.max(0,cs)**1.65-3*sn)/5.5)**2));
 x+=sn*rib*3.5;depth+=cs*rib*3.5;
 const welt=fade(603,624,y)*fade(659,637,y);
 x+=sn*welt*2;depth+=cs*welt*2;
 }
 if(type==='leg'&&y>1396){
 const sole=fade(1481,1494,y)*fade(1519,1512,y);
 x+=sn*sole*2.1;depth+=cs*sole*2.1;
 }
 const hem=type==='arm'?-sn*side*10*fade(374,454,y)*fade(522,465,y):0;
 points.push((x-500)*S,(1528-y-hem)*S,depth*S);
 uv.push(i/N,1-(y-start+.5)/H);
 weights.push(type==='leg'?fade(760,887,y):type==='arm'?fade(303,432,y):0,
 type==='leg'?fade(1000,1160,y):type==='arm'?fade(526,640,y):0,fade(690,330,y));
 if(j&&i<N){const q=j*(N+1)+i;tri.push(q,q+1,q-N-1,q+1,q-N,q-N-1)}
 }
 });
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);
 const o=mesh(geo,tailored(map,type),0,0,0,0,body);
 o.frustumCulled=false;skins.push({type,side,base:new Float32Array(points),weights,attr:geo.attributes.position});
 }
// Skull, jaw and facial relief in the coordinate system of the source portrait.
// Each station carries half width, occipital depth, anterior depth and mid-plane.
function collar(y,c,s,j){
 const line=245+40*Math.pow(Math.max(0,c),1.65)+3*s;
 const tone=[192,128,96][j]*(.975+.017*Math.cos(13*s+y*.04)+.008*Math.sin(y*8+s*94))*(.89+.09*s+.08*c+.045*Math.sin(s*8)-.16*Math.max(0,c)*fade(278,229,y));
 const thread=1.7*Math.cos(s*265);
 const shirt=[38,36,40][j]+4*s+3*c+thread+(y<line+3?-9:y<line+11?3:0);
 return mix(tone,shirt,fade(line-.8,line+.8,y));
}
function sculptHead(){
const stations=[
 [12,.1,-10,-9.8,-9.9],[16,24,-39,24,-7],[23,42,-57,55,-4],[36,60,-76,77,-3],[55,72,-91,92,-2],[72,76,-99,98,-2],[88,75,-101,94,-3],[101,71,-102,84,-4],[116,69,-101,83,-5],[126,68,-98,84,-6],[136,68,-96,80,-7],[148,68,-92,80,-8],[159,66,-85,81,-9],[170,64,-76,82,-10],[182,61,-68,82,-10],[194,57,-62,81,-9],[205,53,-60,79,-7],[215,50,-59,82,-6],[222,49,-59,81,-5],[228,49,-58,75,-4],[233,49,-58,63,-4],[238,50,-59,55,-4],[249,59,-60,60,0]];
function ring(y){
 let j=1;while(j<stations.length-1&&stations[j][0]<y)j++;
 const p=stations[Math.max(0,j-2)],a=stations[j-1],b=stations[j],q=stations[Math.min(j+1,stations.length-1)],h=b[0]-a[0],t=(y-a[0])/h;
 return a.map((v,k)=>mix(v,b[k],t*t*(3-2*t))+h*t*(1-t)*((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-v)/(q[0]-a[0])));
}
const gauss=(x,y)=>Math.exp(-(x*x+y*y));
function shape(y,s,c,R){
 const [,radius,back,front,mid]=R;
 let x=radius*s,X=Math.abs(x),z=mid+c*(c>0?front-mid:mid-back);
 const head=fade(249,226,y);
 if(c>0){
 const f=fade(78,119,y)*fade(236,218,y);
 z+=(front-mid)*(Math.pow(c,.68)-c)*f;
 const bump=(cx,cy,w,h)=>gauss((X-cx)/w,(y-cy)/h);
 let d=5*bump(25,123,20,7)-7*bump(26,136,17,8)+3.8*bump(25,136,10,4);
 d+=7*bump(36,155,16,13)-3*bump(44,180,15,14);
 d+=10*bump(0,146,9,23)+11*bump(0,160,11,10)+7*bump(11,164,6,5)-3*bump(6,169,4,2);
 d+=1.08*bump(26,131,15,1.9)+1.1*bump(26,140,12,2.4)-1.7*bump(0,173,3,5)-1.4*bump(23,172,4,9);
 const lip=y+7*(X/31)**2;
 d+=4*bump(0,187,32,17)+Math.exp(-((X/28)**4))*(1.65*Math.exp(-(((lip-181)/3.6)**2))+2.4*Math.exp(-(((lip-197)/5)**2))-.3*Math.exp(-(((lip-190)/4)**2)));
 d-=5*bump(31,180,6,6);d+=4*bump(0,218,20,11)-.6*bump(0,206,19,4);
 z+=d*fade(.13,.49,c);
 z-=fade(196,228,y)*fade(242,229,y)*fade(12,40,X)*18;
 }
 if(c<0)z*=1-.085*fade(54,113,y)*fade(204,165,y);
 const side=fade(.62,.96,Math.abs(s));
 const earR=Math.hypot((z+6-(y-148)*-.14)/13,(y-148)/24);
 x+=Math.sign(s)*side*(10*Math.exp(-((earR/.99)**4))+2*Math.exp(-(((earR-.68)/.25)**2))-1.2*gauss((z+3)/6,(y-148)/10));
 const hair=fade(85,51,y)*fade(12,29,y);
 const ripple=hair*(2.0*Math.sin(x*.23+z*.09+y*.12)+.75*Math.cos(x*.35-y*.27));
 x+=s*ripple;z+=c*ripple;
 return [x+head*(y-137)*.018,z,y+hair*(1.35*Math.sin(x*.17+z*.08)+.65*Math.sin(z*.32))];
}
forehead=y=>ring(y)[3];faceShape=y=>{const r=ring(y);return (s,c)=>shape(y,s,c,r)};const W=2048,H=1280;
const atlas=tex(W,H,g=>{
 const out=g.createImageData(W,H),px=out.data;
 const angles=Array.from({length:W},(_,i)=>{const a=(i+.5)*2*Math.PI/W-Math.PI;return [Math.sin(a),Math.cos(a)]});
 for(let v=0;v<H;v++){
 const y=12+237*(v+.5)/H,R=ring(y);
 for(let i=0;i<W;i++){
 const [s,c]=angles[i],k=(v*W+i)*4;
 const [x,z]=shape(y,s,c,R);
 const tx=558-46*fade(75,136,y)-34*fade(136,162,y)+8*fade(167,189,y)+5.36*x;
 const ty=y*5.28+.60*x+9+15*fade(136,164,y)*fade(194,167,y);
 const raw=samples[0](403+tx*.1885,ty*.184,504);
 const identity=.21*fade(.55,.88,c)*fade(64,101,y)*fade(228,205,y);
 const front=(Math.max(0,Math.min(1456,Math.round(ty)))*1080+Math.round(tx))*4;
 const sx=Math.round(1036+z*2.86),sy=Math.round(Math.min(690,(y-12)*2.75+6));
 const profile=4*(2172*sy+sx),rear=4*(2172*sy+Math.round(1805-x*2.69));
 const backMix=fade(-.41,-.88,c),faceMix=fade(.37,.75,c);
 const neck=fade(215,239,y);
 const n=samples[0](500+56*s,y,500),m=samples[1](225-34*s,y,225);
 const f=fade(-.38,.38,c);
 for(let j=0;j<3;j++){
 let a=mix(data[2][front+j],data[0][raw+j],identity),b=data[3][profile+j],d=data[3][rear+j];
 if(data[3][profile+3]<160)b=c>0?a:d;
 if(data[3][rear+3]<160)d=b;
 const color=mix(mix(b,d,backMix),a,faceMix);
 const glint=gauss((Math.abs(x)-26.2)/.69,(y-134.7)/.66)*fade(.8,.9,c);
 px[k+j]=mix(color+glint*80,collar(y,c,s,j),neck);
 }
 px[k+3]=255;
 }
 }
 g.putImageData(out,0,0);
});
const P=[],U=[],I=[],weights=[],N=144,M=158;
for(let j=0;j<=M;j++){
 const y=12+237*j/M,R=ring(y);
 for(let i=0;i<=N;i++){
 const a=2*Math.PI*i/N-Math.PI,[x,z,yy]=shape(y,Math.sin(a),Math.cos(a),R);
 P.push(x*S,(1528-yy)*S,z*S);U.push(i/N,1-j/M);weights.push(0,0,1);
 const q=j*(N+1)+i;if(j&&i<N)I.push(q,q+1,q-N-1,q+1,q-N,q-N-1);
 }
}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I);
const ob=mesh(geo,tailored(atlas,'head'),0,0,0,0,body);
ob.frustumCulled=false;skins.push({type:'head',side:0,base:new Float32Array(P),weights,attr:geo.attributes.position});
}
sculptHead();
 surface('core',0,[[249,500,59,60,0,451,574,174,276],[269,500,87,66,-4,432,622,149,301],[294,500,135,82,-4,397,676,119,330],[317,500,151,99,0,365,685,107,343],[356,500,162,116,0,355,678,102,348],[400,500,158,125,0,368,652,118,332],[453,500,140,119,0,383,638,129,321],[527,500,126,105,0,392,633,141,308],[578,500,122,101,0,388,627,144,305],[611,500,128,106,0,382,627,141,308],[626,500,120,101,0,384,623,145,305],[637,500,122,102,0,382,622,146,304],[663,500,125,104,0,375,631,140,311],[683,500,136,107,-3,364,638,135,316],[730,500,155,111,-6,345,650,125,328],[760,500,161,110,-8,336,650,121,331]],80,1024);
 for(const s of [-1,1]){
 const left=s<0;
 const armRows=[
 [296,133,1,1,-8],[307,144,25,29,-9],[323,151,39,46,-10],[340,157,49,56,-10],[363,164,55,63,-11],[395,171,57,65,-12],[430,176,58,64,-12],[453,179,57,62,-13],[456,179,58,63,-13],[462,180,58,63,-13],[463,180,50,55,-13],[479,182,50,56,-13],[503,185,50,57,-14],[529,188,47,52,-16],[552,190,43,46,-18],[569,192,40,43,-18],[586,194,40,45,-15],[609,196,43,50,-11],[631,198,42,48,-6],[656,200,38,44,0],[689,202,32,37,8],[721,203,25,31,15],[744,202,23,29,20],[756,201,22,30,22],[766,200,22,35,24],[783,199,23,39,26],[802,198,21,41,26],[815,196,18,39,26],[822,195,15,35,26],[826,194,10,29,26],[829,193,1,1,26]];
 surface('arm',s,armRows.map(([y,c,r,d,z])=>[y,500+s*c,r,d,z,320,375,79,121]),40,512);
 hand(s);
 const pants=[
 [760,80,81,110,-8,336,650,336,650,121,331],
 [795,81,84,109,-7,328,493,498,650,119,218],[850,86,86,103,-4,321,482,511,611,118,220],[899,90,84,96,-1,319,479,512,663,117,214],[950,94,77,86,1,324,465,524,661,118,207],[1020,97,68,76,3,331,444,539,658,117,195],[1080,101,63,69,4,330,432,553,663,117,184],[1140,109,67,76,-5,315,427,562,677,109,179],[1210,118,65,73,-6,311,419,566,679,105,174],[1300,131,56,62,0,311,403,583,679,105,167],[1380,142,52,54,1,305,387,596,680,104,157],[1397,144,53,55,1,306,382,597,679,107,156],[1403,145,46,51,2,312,380,601,677,108,154],[1426,146,49,70,9,303,382,611,681,105,154],[1449,148,54,85,19,293,386,608,689,103,154],[1460,150,57,106,40,284,382,608,695,102,154],[1474,151,62,124,53,264,386,605,709,98,154],[1489,152,63,126,55,251,392,601,714,96,155],[1495,152,66,128,55,252,391,605,713,100,154],[1510,152,65,124,55,254,387,603,713,102,152],[1518,152,56,114,55,289,360,612,712,113,148],[1519,152,0,0,55,312,341,650,670,124,138]];
 surface('leg',s,pants.map(([y,c,r,d,z,a,b,A,B,l,h])=>[y,500+s*c,r,d,z,left?a:A,left?b:B,left?l:450-h,left?h:450-l]),32,512);
 }
 readyFaces.then(()=>{$('start').disabled=false;$('duel').disabled=$('double').disabled=$('cup').disabled=$('netBtn').disabled=false})
});
// The source sections are kept for the canvas fallback and rebuilding outfits.
const actors=new WeakMap();
const actorShade=new T.ShaderMaterial({
 transparent:true,depthWrite:true,depthFunc:T.LessDepth,side:T.DoubleSide,
 vertexShader:`
 #include <common>
 #include <skinning_pars_vertex>
 void main(){
 #include <skinbase_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vec4 p=modelMatrix*vec4(transformed,1.);
 p.xz+=vec2(1.2727,-1.)*(p.y-.074);p.y=.092;
 gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:'void main(){gl_FragColor=vec4(.052,.064,.094,.185);}'});
actorShade.forceSinglePass=true;
function bindActor(group,list,id){
 if(!renderer.isWebGLRenderer)return;
 const old=actors.get(group);
 if(old){group.remove(old.model,old.shade);old.model.geometry.dispose();old.model.skeleton.dispose()}
 if(typeof MARK3D!=='undefined')return bindMark(group,list,id);
 const bones=[],joints={};
 function joint(name,parent,x,y,z){
 const node=new T.Bone();node.name=name;node.position.set(x,y,z);
 if(parent){node.position.sub(parent.rest);parent.add(node)}
 node.rest=new T.Vector3(x,y,z);node.slot=bones.length;bones.push(node);joints[name]=node;return node
 }
 const pelvis=joint('hips',null,0,.98,0),spine=joint('spine',pelvis,0,1.12,0),chest=joint('chest',spine,0,1.37,0),neck=joint('neck',chest,0,1.63,0),head=joint('head',neck,0,1.701,0);
 for(const s of [-1,1]){
 const clav=joint('clav'+s,chest,s*.08,1.51,0),arm=joint('arm'+s,clav,s*.21,1.51,-.014),elbow=joint('elbow'+s,arm,s*.248,1.24,-.022);
 joint('palm'+s,elbow,s*.26,1.015,.026);
 const thigh=joint('leg'+s,pelvis,s*.104,.99,0),knee=joint('knee'+s,thigh,s*.131,.581,0);
 joint('foot'+s,knee,s*.188,.155,0)
 }
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[],sw=[],si=[],materials=[],seams=[],sole=[];
 function vertex(x,y,z,u,v,a,b,t){
 pos.push(x,y,z);uv.push(u,v);si.push(a.slot,b.slot,0,0);sw.push(1-t,t,0,0);
 }
 function zone(type,s,y){
 const j=joints;
 if(type==='arm')return y>1.34?[j['clav'+s],j['arm'+s],fade(1.594,1.465,y)]:y>1.12?[j['arm'+s],j['elbow'+s],fade(1.30,1.18,y)]:[j['elbow'+s],j['palm'+s],fade(1.064,.989,y)];
 if(type==='leg')return y>.75?[pelvis,j['leg'+s],fade(.998,.849,y)]:y>.34?[j['leg'+s],j['knee'+s],fade(.67,.49,y)]:[j['knee'+s],j['foot'+s],fade(.232,.143,y)];
 return y>1.66?[neck,head,fade(1.662,1.734,y)]:y>1.48?[chest,neck,fade(1.563,1.659,y)]:y>1.19?[spine,chest,fade(1.19,1.42,y)]:[pelvis,spine,fade(1,1.19,y)]
 }
 function section(begin,m){geo.addGroup(begin,idx.length-begin,materials.length);materials.push(m)}
 list.forEach(({type,side,base},i)=>{
 const obj=group.children[i],g=obj.geometry,st=g.attributes.uv,start=pos.length/3,begin=idx.length;obj.visible=false;
 let left=0;
 for(let k=0;k<base.length;k+=3){
 let x=base[k],y=base[k+1],z=base[k+2],u=st.getX(k/3),v=st.getY(k/3);
 if(type==='leg'&&y<.018&&k%24===0)sole.push(start+k/3);
 if(u===0)left=start+k/3;if(u===1)seams.push([left,start+k/3]);
 vertex(x,y,z,u,v,...zone(type,side,y))
 }
 for(const q of g.index.array)idx.push(q+start);
 section(begin,obj.material)
 });
 // Extruded collar, sleeve hems and outsole welts follow the same bones.
 function pipe(type,s,color,r,curve){
 const begin=idx.length,start=pos.length/3;
 for(let i=0;i<=80;i++){
 const a=i*Math.PI/40,[x,y,z]=curve(Math.sin(a),Math.cos(a));
 for(let j=0;j<9;j++){
 const h=j*Math.PI*2/9,d=r*Math.cos(h),q=start+i*9+j,n=start+i*9+(j+1)%9;
 vertex(x+d*Math.sin(a),y+r*Math.sin(h),z+d*Math.cos(a),i/80,j/9,...zone(type,s,y));
 if(i)idx.push(q,n,q-9,n,n-9,q-9)
 }}
 section(begin,trimFabric[color]??=mat(color,{side:T.DoubleSide}))
 }
 for(const s of [-1,1]){
 if(!id)pipe('arm',s,'#232226',.0035,(a,c)=>[s*.233+a*.075,1.386+a*s*.013,c*.081-.017]);
 pipe('leg',s,'#29282a',.006,(a,c)=>[s*(.205+.019*c)+a*.084,.041,.072+c*.165])
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));geo.setIndex(idx);geo.computeVertexNormals();
 const normal=geo.attributes.normal,A=new T.Vector3(),B=new T.Vector3();
 for(const [a,b] of seams){A.fromBufferAttribute(normal,a).add(B.fromBufferAttribute(normal,b)).normalize();for(const i of [a,b])normal.setXYZ(i,A.x,A.y,A.z)}
 for(let i=0;i<normal.count;i++){
 const h=pos[i*3+1],w=fade(.019,.001,Math.abs(h-1.6599));
 if(w>0&&Math.abs(pos[i*3])<.12){
 A.set(pos[i*3],.035,pos[i*3+2]).normalize();
 B.fromBufferAttribute(normal,i).lerp(A,w).normalize();normal.setXYZ(i,B.x,B.y,B.z)
 }}
 const model=new T.SkinnedMesh(geo,materials);model.frustumCulled=false;model.add(pelvis);model.bind(new T.Skeleton(bones));group.add(model);
 const shade=new T.SkinnedMesh(geo,actorShade);shade.frustumCulled=false;
 shade.bind(model.skeleton,model.bindMatrix);shade.renderOrder=1;group.add(shade);
 actors.set(group,{model,joints,sole,shade});
}
const trimFabric={};
// Heroes: one anatomical MakeHuman (CC0) body, a photo-fitted head per hero. Built by tools/build_all.py.
const heroAssets=[];let heroShared=null;
const outfit=[null,[0x26272b,0x4d596b],[0x31493c,0x2c3d58],[0x1f2c45,0x3a3a40],[0x57232b,0x202024],[0x8b8d90,0x33353b],[0x191c22,0x2a2d35]];
function markData(id,own,atlas,headUv){   // own: record of a player's own hero, see me.js
 if(!own&&heroAssets[id])return heroAssets[id];if(!own&&id>6)return markData(0);
 const meta=MARK3D.meta,source=meta.heroes[own?own.base:id],long=own?own.top===1:id===6,hero=own?{...source,head:{...source.head,tone:atlas.tone,arm:atlas.arm}}:source;
 heroShared??={raw:Uint8Array.from(atob(MARK3D.data),c=>c.charCodeAt(0)).buffer,shirt:null};
 const raw=heroShared.raw;
 const load=src=>{const t=new T.TextureLoader().load(src);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 heroShared.shirt??=load(MARK3D.shirt);
 const std=o=>new T.MeshStandardMaterial({side:T.DoubleSide,metalness:0,...o});
 const bump=(kind,k)=>({...microSurface(kind),normalScale:new T.Vector2(k,k)});
 const plain=own?[own.topA,own.pants]:outfit[id];
 const materials={
  shirt:(own?m=>meCloth(m,own):m=>m)(headsCloth(plain?std({color:plain[0],roughness:1,...bump('fabric',.45)}):std({map:heroShared.shirt,roughness:1,...bump('fabric',.35)}),0)),
  pants:headsCloth(std({vertexColors:!plain,color:plain?plain[1]:0xffffff,roughness:1,...bump('fabric',.5)}),plain?1:2),
  shoes:std({vertexColors:true,color:own?own.shoes:0xffffff,roughness:.72}),
  head:headsMaterial(own?atlas.t:load(hero.atlas),hero.head)
 };
 const P=[],UV=[],C=[],SI=[],SW=[],I=[],groups=[],sole=[],lin=new T.Color();
 for(const p of meta.body){
  const start=P.length/3,pos=new Float32Array(raw,p.pos,p.n*3),col=new Uint8Array(raw,p.col,p.n*3);
  for(let i=0;i<p.n;i++){
   P.push(pos[i*3],pos[i*3+1],pos[i*3+2]);
   lin.setRGB(col[i*3]/255,col[i*3+1]/255,col[i*3+2]/255,T.SRGBColorSpace);C.push(lin.r,lin.g,lin.b);
   if(p.name==='shoes'&&pos[i*3+1]<.02&&i%3===0)sole.push(start+i);
  }
  for(const v of new Float32Array(raw,p.uv,p.n*2))UV.push(v);
  for(const v of new Uint8Array(raw,p.si,p.n*4))SI.push(v);
  for(const v of new Float32Array(raw,p.sw,p.n*4))SW.push(v);
  const begin=I.length;for(const v of new Uint32Array(raw,p.idx,p.ni))I.push(v+start);
  groups.push([begin,p.ni,materials[p.name]]);
 }
 // Head, neck, glasses, loose hair and hands: one group painted from the photos (heads.js).
 if(own)hero.head.sleeve=long?[...meLinear(own.topA),KLAUS_CUFF]:[0,0,0,0];else if(id===6)hero.head.sleeve=[.0098,.0096,.0098,KLAUS_CUFF];
 const h=atlas?.clean?mfUnpack(raw,meta.hands,atlas.clean):headsUnpack(raw,meta.hands,hero.head),bodyN=P.length/3,total=bodyN+h.n;
 for(const v of h.pos)P.push(v);for(const v of h.kind)UV.push(v);for(let i=0;i<h.n;i++)C.push(1,1,1);
 for(const v of h.si)SI.push(v);for(const v of h.sw)SW.push(v);
 const headStart=I.length;for(const v of h.idx)I.push(v+bodyN);
 groups.push([headStart,h.idx.length,materials.head]);
 const extra=(data,size)=>{const out=new data.constructor(total*size);out.set(data,bodyN*size);return new T.BufferAttribute(out,size,true)};
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));geo.setIndex(I);geo.computeVertexNormals();
 geo.setAttribute('headDir',extra(h.nrm,4));geo.setAttribute('headKey',headsClothKeys(raw,meta.body,extra(h.key,4)));
 geo.setAttribute('photoA',extra(h.uvA,4));geo.setAttribute('photoB',extra(h.uvB,4));
 if(own?.base===3){const q=geo.attributes.uv,p=geo.attributes.position;for(let i=bodyN;i<q.count;i++)if(q.getX(i)>4.5&&q.getX(i)<5.5)p.setXYZ(i,0,1.72,0)}   // no spectacles
 const bones=own?meShape(geo,bodyN,own,headUv,own.base,atlas.disp):null;if(own)geo.computeVertexNormals();P.length=0;for(const v of geo.attributes.position.array)P.push(v);
 const n=geo.attributes.normal,weld=new Map();
 for(let i=0;i<n.count;i++){const k=P[i*3].toFixed(4)+' '+P[i*3+1].toFixed(4)+' '+P[i*3+2].toFixed(4);const a=weld.get(k)||[0,0,0,[]];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);a[3].push(i);weld.set(k,a)}
 for(const [x,y,z,list] of weld.values()){const l=Math.hypot(x,y,z)||1;for(const i of list)n.setXYZ(i,x/l,y/l,z/l)}
 if(long)klausSleeves(geo,bodyN);
 const list=[];groups.forEach(([a,c,m],i)=>{geo.addGroup(a,c,i);list.push(m)});
 const hair=own?atlas.clean?mfHair(atlas,own):meHair(geo,bodyN,own):null;const done={hair,geo,materials:list,sole,solid:headStart+h.solid,bones,collar:long,tall:own?1+own.tall*.075:1,shirt:own?.topA};return own?done:heroAssets[id]=done;
}
function bindMark(group,list,id){
 list.forEach((_,i)=>group.children[i].visible=false);
 const data=markData(id||0),bones=[],joints={};
 for(const [name,[x,y,z]] of Object.entries(data.bones||MARK3D.meta.bones)){
  const node=new T.Bone();node.name=name;node.rest=new T.Vector3(x,y,z);node.position.copy(node.rest);
  const side=name.match(/-?1$/)?.[0]??'',base=name.slice(0,name.length-side.length);
  const parent={spine:'hips',chest:'spine',neck:'chest',head:'neck',clav:'chest',arm:'clav'+side,elbow:'arm'+side,palm:'elbow'+side,leg:'hips',knee:'leg'+side,foot:'knee'+side}[base];
  if(parent){node.position.sub(joints[parent].rest);joints[parent].add(node)}
  bones.push(node);joints[name]=node;
 }
 if(data.hair){const o=new T.Mesh(data.hair.geo,data.hair.mat);o.position.copy(joints.head.rest).negate();o.castShadow=true;o.frustumCulled=false;joints.head.add(o)}
 const geo=data.geo.clone();
 const model=new T.SkinnedMesh(geo,data.materials);model.frustumCulled=false;model.add(joints.hips);
 model.bind(new T.Skeleton(bones));group.add(model);headsBlink(model);
 const shade=new T.SkinnedMesh(headsShadow(geo,data.solid),actorShade);shade.frustumCulled=false;shade.bind(model.skeleton,model.bindMatrix);shade.renderOrder=1;group.add(shade);
 if(data.collar)klausCollar(joints,geo,data.shirt);if(group!==body)group.scale.setScalar(data.tall||1);
 actors.set(group,{model,joints,sole:data.sole,shade,solid:data.solid});
}
// Skates: a boot frame and a blade under each foot, put on by themselves on the ice.
let bladeG=null;const bladeM=()=>bladeM.m??=new T.MeshStandardMaterial({color:'#c9d0d6',metalness:.85,roughness:.25});
function skatePose(a,k,v,push){
 const j=a.joints;if(!a.blades){if(!bladeG){const parts=[[.013,.034,.31,0,-.03,.055],[.03,.03,.03,0,-.004,-.05],[.03,.03,.03,0,-.004,.14]];const pos=[],nor=[],ix=[];for(const [w,h,d,x,y,z] of parts){const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);const o=pos.length/3;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);ix.push(...[...g.index.array].map(q=>q+o))}bladeG=new T.BufferGeometry();bladeG.setAttribute('position',new T.Float32BufferAttribute(pos,3));bladeG.setAttribute('normal',new T.Float32BufferAttribute(nor,3));bladeG.setIndex(ix)}
  a.blades=[-1,1].map(s=>{const m=new T.Mesh(bladeG,bladeM());m.position.set(0,-j['foot'+s].rest.y+.0,0);j['foot'+s].add(m);return m})}
 for(const m of a.blades)m.visible=k>.35;if(k<.01)return;
 const p=Math.sin(stride),b=k*(.35+.65*v),set=(o,x,y,z)=>{o.rotation.x=mix(o.rotation.x,x,k);if(y!==null)o.rotation.y=mix(o.rotation.y,y,k);if(z!==null)o.rotation.z=mix(o.rotation.z,z,k)};
 set(j.hips,0,.1*p*v*push,-.07*p*v*push);set(j.spine,.1+.26*b,-.1*p*v*push,.05*p*v*push);set(j.chest,.05+.14*b,-.12*p*v*push,0);j.neck.rotation.x=mix(j.neck.rotation.x,-.16*b,k);j.head.rotation.x=mix(j.head.rotation.x,-.14*b,k);
 for(const s of [-1,1]){const w=Math.max(0,s*p)*v*push,g=Math.max(0,-s*p)*v*push,leg=-.16-.42*b+.62*w-.1*g,knee=.3+.52*b-.44*w+.12*g;set(j['leg'+s],leg,s*.22*w,s*(.42*w+.02));j['knee'+s].rotation.x=mix(j['knee'+s].rotation.x,knee,k);j['foot'+s].rotation.x=mix(j['foot'+s].rotation.x,-leg-knee+.25*w-.36*b*.0,k);
  set(j['arm'+s],.18*b-s*.62*p*v*push,0,s*(.14+.3*b));set(j['elbow'+s],-.35-.3*b,null,null)}
}
function animateActor(group,time,air,swing,fighter){
 const {model,joints:j,sole,shade}=actors.get(group),idle=1-gait,breath=Math.sin(time*2.36)*idle;
 shade.visible=!choosing&&!(mechAnim?.swim?.deep>.3)&&!(Math.abs(group.parent.position.x)<4&&group.parent.position.z<6&&group.parent.position.z>-6);
 j.hips.position.x=.018*Math.cos(stride)*gait;j.hips.rotation.set(0,-.083*swing,0);
 j.spine.rotation.set(.02+gait*(.04+.095*runBlend)+(fighter?.09-fighter.stun:0),.105*swing,-.014*idle);
 j.chest.rotation.set(-.013*breath,.103*swing+.015*idle*Math.sin(time),.018*swing);
 j.neck.rotation.x=-.042*gait;j.head.rotation.set(.006*breath,-.123*swing+.019*idle*Math.sin(time*.81),.012*idle);if(!fighter&&!closeView)headsGlance(j.head,time,idle);
 for(const s of [-1,1]){
 const phase=stride+(s<0?Math.PI:0),f=Math.sin(phase),pass=Math.cos(phase),recovery=Math.max(0,pass);
 let arm=.06+gait*(f*(.4+.31*runBlend)+.10+.23*runBlend)-air*.3,elbow=-.19-gait*(.19+.88*runBlend+.10*pass)-air*.24;
 let leg=-gait*((.42+.28*runBlend)*f+.22*recovery+.08+.11*runBlend)-air*(s>0?.69:.19);
 let knee=gait*(.115+.095*Math.max(0,-pass)+(.9+.61*runBlend)*Math.max(0,Math.cos(phase+.42))**1.75)+.63*air;
 if(mechAnim){leg-=mechAnim.crouch*.6;knee+=mechAnim.crouch*1.15;}
 if(fighter){
 const p=fighter,pulse=p.act?Math.sin(Math.PI*p.act/p.duration)**2:0,punch=s===1&&!p.kick?pulse:0,kick=s===-1&&p.kick?pulse:0;
 arm=mix(p.guard?-.8:-.54+s*.15,-1.62,punch)+p.stun;elbow=mix(p.guard?-2.06:-1.64,-.13,punch);
 leg=mix(-.23+s*.34+p.move*Math.sin(time*11)*.19*s,-1.42,kick);knee=mix(.41,.09,kick)
 }
 j['clav'+s].rotation.z=s*(.013*breath+.045*air);
 j['arm'+s].rotation.set(arm,-s*(fighter?.35:.034),s*(.028+.094*air+.029*gait));
 j['elbow'+s].rotation.set(elbow,0,0);j['palm'+s].rotation.x=0;j['palm'+s].rotation.y=-s*(.29+.11*f*gait);
 j['leg'+s].rotation.set(leg,0,-s*.085*gait);j['knee'+s].rotation.x=knee;
 j['foot'+s].rotation.x=fighter?0:-leg-knee+gait*(-.19*f+.24*recovery+.18*runBlend);
 }
 if(fighter?.shape)movesApplyPose(j,fighter.shape);else if(mechAnim?.act&&!choosing)lifeBlend(j,mechAnim.act);if(mechAnim?.swim)WORLD.stroke(j,mechAnim.swim.k,mechAnim.swim.deep,time);
 const skate=!fighter&&!choosing&&mechAnim?.skate,own=actors.get(group);if(skate){skatePose(own,skate.k*(1-air*.5),skate.v,skate.push);if(mechAnim.act?.trick)lifeBlend(j,mechAnim.act)}else if(own.blades)for(const m of own.blades)m.visible=false;
 group.updateWorldMatrix(true,false);group.updateMatrixWorld(true);
 const v=new T.Vector3();let bottom=2;
 for(const i of sole){v.fromBufferAttribute(model.geometry.attributes.position,i);model.applyBoneTransform(i,v);bottom=Math.min(bottom,v.y)}
 group.position.y=.074-Math.min(mechAnim?.act?.trick?1.4:.12,bottom)*group.scale.y*(1-air)+air*.02+(skate?.047*skate.k*(1-air):0);if(mechAnim?.swim)group.position.y=mix(group.position.y,0,mechAnim.swim.deep);
}

let stride=0,gait=0,runBlend=0,oldPose=0;
function pose(dt,moving,sprint,jump,time,fighter=null,list=skins,rig=body){
 const bodyRig=rig;
 if(fighter){gait=0;runBlend=0}
 gait=mix(gait,mechAnim?mechAnim.gait:+moving,1-Math.exp(-14*dt));runBlend=mix(runBlend,+sprint,1-Math.exp(-10*dt));
 stride+=mechAnim?mechAnim.dstride:dt*(8.8+4.3*runBlend)*gait;
 const swing=Math.sin(stride)*gait,air=fade(0,1,jump),twist=swing*.115;
 bodyRig.position.y=.056+gait*(.027-.028*Math.cos(2*stride))+.003*Math.sin(time*2.3);
 if(actors.has(rig))return animateActor(rig,time,air,swing,fighter);
 if(!started&&!fighter&&oldPose++>2)return;   // the simple figure behind the menu stands still: moving it costs more than the whole picture
 for(const {base,attr,weights,type,side:s} of list){
 const arm=type==='arm',p=attr.array;
 const phase=stride+(s<0?Math.PI:0), forward=Math.sin(phase),passing=Math.cos(phase);
 const recovery=Math.max(0,passing),load=Math.max(0,-passing);
 let a=arm?gait*(forward*(.32+.22*runBlend)+.084+.21*runBlend)+.035-air*.18:
 -gait*((.39+.21*runBlend)*forward+.22*recovery+.08+.14*runBlend)-air*(s>0?.55:.17);
 const idle=1-gait;
 const wrist=s*.015*idle+.018*Math.sin(time*1.7+s)*idle;
 const footHeight=(1528-1410)*S;
 let bend=arm?-.145-gait*(.19+.78*runBlend+.094*passing)-air*.13:
 gait*(.12+.105*load+(.94+.53*runBlend)*Math.pow(Math.max(0,Math.cos(phase+.42)),1.75))+.54*air;
 if(fighter){
 const p=fighter,pulse=p.act?Math.sin(Math.PI*p.act/p.duration)**2:0;
 const step=p.move*Math.sin(time*11)*.19;
 if(arm){
 const punch=s===1&&!p.kick?pulse:0;
 a=mix(p.guard?-.8:-.54+s*.15,-1.62,punch)+p.stun;
 bend=mix(p.guard?-2.06:-1.64,-.13,punch);
 }else{
 const kick=s===-1&&p.kick?pulse:0;
 a=mix(-.23+s*.34+step*s,-1.42,kick);bend=mix(.41,.09,kick);
 }
 }
 const soleAngle=gait*(-.19*forward+.24*recovery+.18*runBlend);
 const ankle=soleAngle-a-bend,cf=Math.cos(ankle),sf=Math.sin(ankle);
 const h=(1528-(arm?365:765))*S,k=(1528-(arm?573:1080))*S;
 const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(bend),sb=Math.sin(bend);
 for(let i=0;i<p.length;i+=3){
 let x=base[i],y=base[i+1],z=base[i+2];
 const w=weights[i],b=weights[i+1],t=weights[i+2];
 if(type==='leg'){
 const roll=fade(.27,.12,y);
 const fy=y-footHeight;
 y+=roll*(fy*(cf-1)-z*sf);
 z+=roll*(fy*sf+z*(cf-1));
 x-=s*.082*gait*fade(.97,.1,y);
 }else if(arm){
 const palm=fade(1.06,.92,y);
 if(fighter){y+=Math.max(0,.97-y)*.7;x-=s*.095*palm;z*=1-.48*palm}
 const handAngle=palm*(.27+.045*s+.10*forward*gait);
 const tx=x-s*.26,tz=z-.032;
 x+=tx*(Math.cos(handAngle)-1)-s*tz*Math.sin(handAngle)+s*.019*palm;
 z+=s*tx*Math.sin(handAngle)+tz*(Math.cos(handAngle)-1)+palm*wrist;
 }
 let Y=mix(y,k+(y-k)*cb-z*sb,b),Z=mix(z,(y-k)*sb+z*cb,b);
 const v=mix(y,h+(Y-h)*ca-Z*sa,w),q=mix(z,(Y-h)*sa+Z*ca,w);
 const ang=twist*t*(arm?.55:1)+idle*t*(.045+.024*Math.sin(time*.96))-.064*swing*(1-t);
 const lean=(fighter?t*(.07-fighter.stun*1.75+.024*Math.sin(time*4)):0)+t*(.012+gait*.04+runBlend*gait*.11);
 const breath=(.003+.003*Math.sin(time*2.4))*idle*t;
 p[i]=x*Math.cos(ang)+q*Math.sin(ang)+(.012*idle+.019*gait*Math.cos(stride))*fade(.08,.98,y)-.015*t*idle;
 p[i+1]=v-q*lean+breath-.032*x*t*idle;
 p[i+2]=q*Math.cos(ang)-x*Math.sin(ang)+(v-1.04)*lean+breath;
 }
 attr.needsUpdate=true;
 }
 // Track the lower sole, so the stance foot meets the pavement throughout a step.
 let lowest=1;
 for(const skin of list)if(skin.type==='leg'){
 const p=skin.attr.array;
 for(let j=p.length-1;j>Math.max(0,p.length-2400);j-=3)lowest=Math.min(lowest,p[j-1]);
 }
 finishNormals(rig,list);bodyRig.position.y=.073-lowest*(1-air)+air*.015;
}
const sh=tex(64,64,(g,w,h)=>{let r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.49);r.addColorStop(0,'#161708a0');r.addColorStop(1,'#16170800');g.fillStyle=r;g.fillRect(0,0,w,h);});
const shadow=mesh(new T.PlaneGeometry(1.7,1.2),new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false}),0,.075,0);shadow.rotation.x=-Math.PI/2;
const atlas=$('mini'), ctx=atlas.getContext('2d'), mapAt=[0,-18],mapX=x=>147+(x-mapAt[0])*1.44,mapZ=z=>122+(z-mapAt[1])*1.44;
const keys=new Set(), seen=new Set();let yaw=0,pitch=.072,jump=0,vert=0,t=0,overview=false,started=false,near=null,noticeUntil=0, drag=null, last=performance.now();
const player=new T.Vector3(1,0,24), aim=new T.Vector3(1,1.3,13), camPos=new T.Vector3(23,35,54), tmp=new T.Vector3(), front=new T.Vector3(), right=new T.Vector3(), delta=new T.Vector3();
function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/Math.max(host.clientHeight,1);camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let lastView=false,zoom=3.9,portraitMode=false,faceYaw=0,faceHeight=0,faceZoom=.63;
host.addEventListener('wheel',e=>{if(portraitMode){faceZoom=T.MathUtils.clamp(faceZoom+e.deltaY*.001,.42,1.5);return}zoom=T.MathUtils.clamp(zoom+e.deltaY*.004,2.45,8)},{passive:true});
document.querySelector('.char').onclick=()=>{overview=false;faceYaw=faceHeight=0;portraitMode=!portraitMode};
let floorY=0;
// shadows and the visible part of the map follow the hero
function stage(x,z,t){const away=z<-125||z>70||Math.abs(x)>95,sx=away?x:0,sz=away?z-14:-16,move=sun.castShadow&&Math.hypot(sx-sun.target.position.x,sz-sun.target.position.z)>(away?42:1);
 if(move||WORLD.sunMoved){const d=WORLD.dir;WORLD.sunMoved=false;sun.target.position.set(sx,0,sz);sun.position.set(sx+d[0],d[1],sz+d[2]);sun.target.updateMatrixWorld();if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true}
 campus.frame(t,camera,overview,move);}
const reset=()=>{portraitMode=false;player.set(NET.on?(Math.random()-.5)*4.4:0,0,NET.on?22.6+Math.random()*3:24);vel.set(0,0,0);mark.rotation.y=Math.PI;yaw=0;pitch=.072;jump=vert=0;overview=false;camPos.set(0,3.1,29);mech.reset();};
const journal=()=>{const box=document.createElement('div');box.className='box';box.innerHTML='<header><span>Куда отправимся?</span><button>Закрыть</button></header><div class="list"></div>';box.querySelector('header button').onclick=()=>{$('journal').hidden=true;renderer.domElement.focus()};
 for(const m of metas){const p=document.createElement('button'),n=document.createElement('small');p.textContent=(seen.has(m.id)?'✓ ':'')+m.title;n.textContent=m.hint;p.append(n);p.onclick=()=>{$('journal').hidden=true;if(mech.go(m.x,m.z+(mech.driving?6:1.5))){haptic('pick');notify(m.title)}renderer.domElement.focus()};box.lastChild.append(p)}$('journal').replaceChildren(box)};
$('placesOpen').onclick=()=>{if(!started||duel)return;if(renderer.isWebGLRenderer){WORLD.open();return}journal();$('journal').hidden=!$('journal').hidden};
$('mini').parentElement.onclick=()=>{if(overview)return;$('placesOpen').click()};
$('musicBtn').onclick=()=>{const L=[0,.25,.45,.75],n=(L.findIndex(v=>v>=(phoneCfg.music??.45)-.01)+1)%4;phoneCfg.music=L[n];phoneSave();musicBox.start();musicBox.volume();$('musicBtn').textContent=['Выкл','Тихо','Средне','Громко'][n]+' · N';renderer.domElement.focus()};
$('musicBtn').textContent=(phoneCfg.music>.6?'Громко':phoneCfg.music>.3?'Средне':phoneCfg.music>0?'Тихо':'Выкл')+' · N';
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat&&!/INPUT/.test(e.target.tagName))$('musicBtn').click()});
journal();$('score').textContent='Места • 0 / '+metas.length;
function notify(msg){$('note').hidden=false;$('note').textContent=msg;noticeUntil=performance.now()+2550;}
function inspect(){if(!started)return;if(Math.abs(player.x)<4&&Math.abs(player.z)<5.9){notify('Вестибюль · Выход через арку к площади');return}if(!near){notify('Подойди к золотому указателю');return;}if(!seen.has(near.id))seen.add(near.id);journal();$('score').textContent='Места • '+seen.size+' / '+metas.length;notify(seen.size===metas.length?'Все места кампуса открыты!':near.hint);}
const interactive=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','ShiftLeft','ShiftRight','KeyE','KeyM','KeyC'];
addEventListener('keydown',e=>{if(!started)return;if(interactive.includes(e.code))e.preventDefault();keys.add(e.code);if(!e.repeat){if(e.code==='Space'&&jump===0)vert=(Math.abs(player.x)<4&&player.z<8&&player.z>-6)?4.6:5.9;if(e.code==='KeyE')inspect();if(e.code==='KeyM')$('placesOpen').click();if(e.code==='KeyR'&&!mechApi.onIce)spin=Math.round(spin*4/Math.PI-1)*Math.PI/4;
 if(e.code==='KeyC')overview=!overview;}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();drag=null;});
$('start').onclick=()=>{started=true;reset();$('intro').hidden=true;renderer.domElement.focus();};
$('reset').onclick=()=>{if(started)reset();};$('inspect').onclick=inspect;$('atlas').onclick=()=>{if(started)overview=!overview;};
for(const bt of document.querySelectorAll('[data-k]')){const k=bt.dataset.k;bt.addEventListener('pointerdown',e=>{bt.setPointerCapture(e.pointerId);if(k==="Space"&&jump===0)vert=5.9;keys.add(k);});for(const n of ['pointerup','pointercancel','lostpointercapture'])bt.addEventListener(n,()=>keys.delete(k));}
const touches=new Map();let pinch=0;
/* On foot the camera always comes round behind the back of the hero by itself. A drag of the mouse or a finger looks around; let go, and it returns.
   A key to the side or back from a standstill: he turns that way and runs straight on (base keeps the direction) while the view goes round him.
   To the side while he is already running forward: a curve, like a wheel. */
const CAM={base:null,look:-1e9,w:0,go:false,a:0,was:false,steer:false};window.CAM=CAM;
function camBase(dt){const st=phoneStick.on,up=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(st?phoneStick.y:0),side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+(st?phoneStick.x:0),a=Math.atan2(side,up),b=Math.abs(a),any=Math.hypot(up,side)>.05;CAM.steer=false;
 if(!phoneCfg.trail||mech.driving||mech.firstPerson||overview||!any)CAM.base=null;
 else if(CAM.base===null){if(b>(CAM.was&&(st||up)?2.2:1.3)){CAM.base=yaw;CAM.a=a}}
 else if(b<1.1)CAM.base=null;
 else if(!st&&Math.abs(CAM.a)>2.9&&up<0&&side){CAM.base-=side*1.7*dt;CAM.steer=true}   // he runs on, the side keys only bend the way
 else if(!st&&Math.abs(Math.atan2(Math.sin(a-CAM.a),Math.cos(a-CAM.a)))>.3){CAM.base=yaw;CAM.a=a}
 CAM.was=any;return CAM.base??yaw}
function camTrail(dt,now,pressed,face){
 if(!phoneCfg.trail||mech.driving||mech.riding||mech.firstPerson||overview||portraitMode){CAM.w=0;return}
 if(pressed)CAM.go=true;if(!CAM.go||touches.size||now-CAM.look<(pressed?700:1500)||!pressed&&jump>0){CAM.w=0;return}
 let d=(pressed?face:mark.rotation.y)-Math.PI-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const curve=pressed&&CAM.base===null,k=curve?1.5:4,max=curve?1.75:3.6;
 CAM.w+=(T.MathUtils.clamp(d*k,-max,max)-CAM.w)*(1-Math.exp(-9*dt));yaw+=CAM.w*dt;if(pitch>.34)pitch+=(.34-pitch)*(1-Math.exp(-1.6*dt));else if(pitch<.03)pitch+=(.03-pitch)*(1-Math.exp(-1.6*dt));
 if(!pressed&&Math.abs(d)<.012){CAM.go=false;CAM.w=0}}
host.addEventListener('pointerdown',e=>{if(!started)return;host.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;pinch=0;});
host.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p||!drag)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(portraitMode){faceYaw-=dx*.009;faceHeight=T.MathUtils.clamp(faceHeight+dy*.002,-.19,.21);return}
 if(touches.size>1){const [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom=T.MathUtils.clamp(zoom-(d-pinch)*.018,2.45,8);pinch=d;return}
 const was=yaw;mech.look(dx*phoneLook,dy*phoneLook,e.pointerType==='touch');if(CAM.base!==null)CAM.base+=yaw-was;CAM.look=performance.now();CAM.go=true;CAM.w=0});
for(const n of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(n,e=>{touches.delete(e.pointerId);pinch=0;if(!touches.size)drag=null});
addEventListener('blur',()=>touches.clear());
host.addEventListener('contextmenu',e=>e.preventDefault());
function blocked(x,z){return (campus.blocked(x,z)&&!WORLD.wade?.(x,z))||!!WORLD.gate?.(x,z)||!!mechApi?.blocks(x,z);}
function minimap(){if(WORLD.mini){WORLD.mini();return}ctx.fillStyle='#617654';ctx.fillRect(0,0,294,244);mapAt[0]=player.x-T.MathUtils.clamp(player.x,-60,60);mapAt[1]=-18+player.z-T.MathUtils.clamp(player.z,-90,60);if(player.z<-90)mapAt[0]=player.x*Math.min(1,(-90-player.z)/60)+mapAt[0]*(1-Math.min(1,(-90-player.z)/60));if(mapAt[1]<-150){ctx.fillStyle='#5d95a6';ctx.beginPath();campus.north.pond.forEach(([x,z],i)=>i?ctx.lineTo(mapX(x),mapZ(z)):ctx.moveTo(mapX(x),mapZ(z)));ctx.fill()}ctx.strokeStyle='#d3c4a4';ctx.lineWidth=3;ctx.lineCap='round';for(const [a,b,c,d] of roads){if(Math.min(Math.abs(a-player.x),Math.abs(c-player.x))>260||Math.min(Math.abs(b-player.z),Math.abs(d-player.z))>260)continue;ctx.beginPath();ctx.moveTo(mapX(a),mapZ(b));ctx.lineTo(mapX(c),mapZ(d));ctx.stroke();}
 ctx.strokeStyle='#3d4043';ctx.lineWidth=2;for(const l of campus.north.rails){if(!l.some(([x,z])=>Math.abs(x-player.x)<400&&Math.abs(z-player.z)<400))continue;ctx.beginPath();l.forEach(([x,z],i)=>i?ctx.lineTo(mapX(x),mapZ(z)):ctx.moveTo(mapX(x),mapZ(z)));ctx.stroke()}ctx.fillStyle='#9a6a55';for(const [x,z,ry,w,d] of campus.north.houses){const X=mapX(x),Z=mapZ(z);if(X<-12||X>306||Z<-12||Z>256)continue;ctx.save();ctx.translate(X,Z);ctx.rotate(-ry);ctx.fillRect(-w*.72,-d*.72,w*1.44,d*1.44);ctx.restore()}
 ctx.fillStyle='#ad5e4c';for(const [x1,x2,z1,z2] of collide)ctx.fillRect(mapX(x1),mapZ(z1),mapX(x2)-mapX(x1),mapZ(z2)-mapZ(z1));
 for(const p of metas){ctx.beginPath();ctx.arc(mapX(p.x),mapZ(p.z),seen.has(p.id)?4:5,0,Math.PI*2);ctx.fillStyle=seen.has(p.id)?'#bce0a2':'#eac175';ctx.fill();}
 mechApi?.minimap(ctx,mapX,mapZ);ctx.save();ctx.translate(mapX(player.x),mapZ(player.z));ctx.rotate(-yaw);ctx.fillStyle='#fffbe7';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore();ctx.fillStyle='#f8efcf';ctx.font='bold 16px system-ui';ctx.fillText('С',277,18);}
let faceShape,forehead;
const names=['Марк','Пол','Кэрюссо','Сергей','Сэм','Тим','Клаус'],skills=['Серия ударов','Сильный удар','Дальний удар ногой','Крепкий блок','Быстрый шаг','Мощный удар ногой','Быстрая шкала супера'];
const fits=[null,[42,46,53],[100,76,65],[33,50,82],[216,199,163],[32,33,38]];
let picks=[0,1],originals,originalBases;
const portraits=[],sheets=[];
const readyFaces=Promise.all([...TEAM,KLAUS].map(photo)).then(ims=>{
 const klaus=ims.pop();
 ims.forEach(im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);sheets.push(g.getImageData(0,0,c.width,c.height).data)});
 for(let id=0;id<6;id++){
 const c=document.createElement('canvas');c.width=c.height=144;const g=c.getContext('2d');
 if(!id){const m=new Image();m.onload=()=>g.drawImage(m,0,0,1080,1320,0,0,144,144);m.src=DETAIL}
 else{const n=id<4?418:512;g.drawImage(ims[+(id>3)],0,(id<4?id-1:id-4)*n,n,n,0,0,144,144)}
 portraits.push(c)
 }
 {const c=document.createElement('canvas');c.width=c.height=144;c.getContext('2d').drawImage(klaus,0,0,144,144);portraits.push(c)}
});
function faceMap(id){
 const n=id<4?418:512,src=sheets[+(id>3)],row=(id<4?id-1:id-4)*n;
 const [cx,eyeY,noseY,mouthY,chinY,scale,ear]=[null,[136,113,148,171,228,.977,102],[133,119,156,174,228,.986,109],[137,120,164,182,225,.986,97],[133,117,154,181,233,1.11,99],[135,116,159,183,231,1.112,91]][id];
 const heights=[0,61,124,153,177,213,237],levels=[10,eyeY-58,eyeY,noseY,mouthY,chinY,243];
 function registration(y){
 let i=1;while(y>heights[i]&&i<6)i++;
 return mix(levels[i-1],levels[i],(y-heights[i-1])/(heights[i]-heights[i-1]))/250
 }
 const headRows=Array.from({length:940},(_,j)=>faceShape(12+j*237/940));return tex(1536,940,(g,w,h)=>{
 const im=g.createImageData(w,h);
 for(let i=0;i<w;i++){
 const a=(i/w-.5)*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
 const front=fade(.46,.79,c),back=fade(-.46,-.87,c);
 for(let j=0;j<h;j++){
 const y=j/h,dy=registration(237*y);
 const r=row+Math.floor(n*dy),width=.25*Math.min(1,.43+y*3.1,1.86-y);
 const index=u=>4*(r*3*n+Math.floor(n*u));
 const [xx,zz]=headRows[j](s,c);const f=index((cx+xx*scale)/250),p=index(1+(ear+zz*(zz>0?1.045:.83))/250),b=index(2.49-xx*.0034);
 for(let k=0;k<3;k++){
 let value=mix(mix(src[p+k],src[b+k],back),src[f+k],front);
 im.data[(j*w+i)*4+k]=mix(value,[188,128,95][k],fade(.925,.998,y));
 }
 im.data[(j*w+i)*4+3]=255;
 }}
 g.putImageData(im,0,0)
 })
}
function wardrobe(id,type){
 return tex(768,768,(g,w,h)=>{
 let ref;
 if(id<5){let n=fabricAtlas.width/2;
 g.drawImage(fabricAtlas,((id-1)%2)*n+4,Math.floor((id-1)/2)*n+4,n-8,n-8,0,0,w,h);
 ref=g.getImageData(0,0,w,h).data}
 const im=g.createImageData(w,h);
 for(let u=0;u<w;u++)for(let v=0;v<h;v++){
 const a=(u/w-.5)*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=Math.abs(s);
 const y=v/h,lit=.77+.22*Math.abs(c)+.055*Math.sin(a*11+y*8)+.028*Math.sin(y*76+s*4);
 let color=fits[id],shade=lit;
 if(type==='leg'){
 color=id===4?[46,55,71]:id===5?(y<.39?[204,191,161]:y<.78?[198,132,95]:[39,35,33]):color;
 if(y>.85)color=[38,33,32];if(id===5&&y>.39&&y<.78)shade=.89+.1*Math.abs(c);
 }else if(type==='arm'){
 if(y>.927||id===5)color=[204,139,100];
 else if(y>.903&&id<4)color=[230,230,235];
 }else{
 if(id===5&&(y<.026+.145*Math.max(0,c)*(1-x*1.52)||x>.76+y*1.21&&y<.26))color=[197,130,95];
 if(id<4){
 const edge=.405-y*.785;
 if(c>0){
 const inset=x<edge;
 const knot=y>.042&&y<.126&&x<.165-(y-.042)*1.15;
 const tie=y>=.126&&x<.053+.145*(y-.126);
 if(inset){
 color=[225,230,239];
 if(knot||tie){
 const band=Math.sin(89*y-9*s);
 color=id===3?(band>.48?[123,33,46]:[28,44,77]):id===2?(band>.52?[129,73,62]:[56,31,42]):[47,35,44];
 shade*=.8+.24*Math.cos(s*19)+(knot?.09:0);
 }
 if(y<.055-x*.13&&x<.41){color=[186,125,95];shade=.88}
 else if(y<.147&&x>.05+y*1.19&&x<.36-.51*y){color=[240,244,251];shade=1.04}
 if(y>.046&&y<.162&&Math.abs(x-(.054+y*1.19))<.014)shade*=.57;
 }
 const distance=x-edge;
 if(distance>=0&&edge>-.02){
 const width=y<.166?.16+.56*y:.285*(1-(y-.166)/.39);
 if(distance<width)shade+=.12;
 if(Math.abs(distance-width)<.022||distance<.018)shade*=.51;
 if(y>.14&&y<.18&&distance>.13+Math.abs(y-.166)*3.4)shade-=.21;
 }
 if(y>.51&&x<.014)shade*=.4;
 if(Math.hypot(s,(y-.55)*3.5)<.042||Math.hypot(s,(y-.69)*3.5)<.042)color=[18,16,16];
 if(y>.31&&y<.323&&s>.32&&s<.68)shade*=.42;
 }
 if(y>.82)shade*=.85;
 }
 }
 if(id===2&&color===fits[id]&&(u%17===0||v%25===0))shade+=.14;
 if(id===4&&color===fits[id])shade+=.045*Math.cos(1.7*u+Math.sin(v*.08));
 const torso=type==='core';
 const neck=torso&&id===4?fade(.037,.01,y):torso&&id===5?fade(.035,.007,y):0;
 for(let k=0;k<3;k++){
 let tone=color[k]*shade;
 if(ref&&(torso||(type==='arm'&&y<.90))){
 const front=torso?fade(.19,.61,c):0;
 const m=4*(Math.floor(y*(h-1))*w+Math.floor((.5+.46*s)*w));
 const d=4*(Math.floor((.22+.47*y)*(h-1))*w+Math.floor((.12+.044*s)*w));
 tone=mix(mix(fits[id][k],ref[d+k],id===4?.82:.48)*lit,ref[m+k],front);
 }
 im.data[4*(v*w+u)+k]=mix(tone,[188,128,95][k],neck)
 }
 im.data[4*(v*w+u)+3]=255;
 }
 g.putImageData(im,0,0)
 })
}
const outfits=new Map();
// In the campus every hero keeps a ready body, so changing him takes no time. The duel gets fresh ones: its supers bend them.
const kits=[];
function kitOf(id){if(kits[id])return kits[id];const g=new T.Group();bindMark(g,[],id);const k=actors.get(g);k.kit=true;actors.delete(g);g.remove(k.model,k.shade);return kits[id]=k}
function wear(group,parts,id,fresh){
 parts.forEach((_,i)=>group.children[i].visible=false);
 const old=actors.get(group);if(old){group.remove(old.model,old.shade);if(!old.kit){old.model.geometry.dispose();old.model.skeleton.dispose()}}
 if(fresh||group!==body)bindMark(group,[],id);else{const k=kitOf(id);group.add(k.model,k.shade);k.model.visible=true;actors.set(group,k)}
 group.scale.setScalar(markData(id).tall||1);
}
// Bodies are made ready one by one while the first screen is shown: built, then drawn once out of sight.
const warmer=new T.Group();warmer.position.set(0,-60,0);scene.add(warmer);let warmList=null;
function warmNext(){
 if(typeof MARK3D==='undefined'||!renderer.isWebGLRenderer)return;
 warmer.clear();warmList??=[0,1,2,3,4,5,6];
 if(duel||choosing){setTimeout(warmNext,900);return}
 const id=warmList.shift();if(id===undefined)return;
 if(kits[id]?.warm){setTimeout(warmNext,30);return}
 const data=markData(id),photo=data.materials.map(m=>m.userData?.photo||m.map).filter(Boolean);
 const ready=()=>photo.every(p=>!p.image||p.image.complete!==false);
 const show=()=>{if(!ready()){setTimeout(show,120);return}const k=kitOf(id);k.warm=true;if(!body.children.includes(k.model)){warmer.add(k.model);for(const j of [k.joints.hips])j.updateMatrixWorld(true)}setTimeout(warmNext,started?700:160)};setTimeout(show,60);
}
function warmAround(id){if(!PHONE)return;warmList=[(id+1)%heroN(),(id+heroN()-1)%heroN()].filter(i=>!kits[i]?.warm);if(warmList.length)setTimeout(warmNext,500)}
function dress(group,parts,id,fresh=false){
 if(renderer.isWebGLRenderer&&typeof MARK3D!=='undefined')return wear(group,parts,id,fresh);
 const hero=id;if(id>5)id=1; // the canvas fallback has no seventh outfit
 const maps=new Map();
 parts.forEach((skin,i)=>{
 const o=group.children[i],type=skin.type;
 skin.base=originalBases[i];o.material=originals[i];
 if(!id||type==='arm'&&skin.base.length<5000)return;
 const key=id+type;
 if(!outfits.has(key))outfits.set(key,tailored(type==='head'?faceMap(id):wardrobe(id,type),type));
 o.material=outfits.get(key);
 const b=skin.base.slice();skin.base=b;
 for(let j=0;j<b.length;j+=3){
 const y=b[j+1];
 if(type==='head'){
 const taper=fade(1.665,1.755,y);
 const u=Math.abs(b[j])/S,v=1528-y/S,z=b[j+2]/S;
 const bump=(x,h,w,r)=>Math.exp(-(((u-x)/w)**2+((v-h)/r)**2));
 b[j+1]+=.003*fade(86,127,v)*fade(179,130,v);
 if(v>31&&v<122){
 const a=forehead(v),w=fade(31,63,v)*fade(122,103,v);
 b[j+2]-=S*(a-(84-.0018*(v-89)**2))*w*fade(5,75,z);
 }
 b[j+2]-=S*fade(24,80,z)*1.85*Math.exp(-(((v-122)/8)**2));
 b[j+1]-=S*fade(124,59,v)*[0,5,6,5,4,5][id];
 const jaw=fade(160,200,v)*fade(247,228,v);
 b[j]*=1+jaw*[0,.084,-.041,.028,.016,.088][id];
 b[j+2]+=S*fade(12,50,z)*([0,5.8,3.4,-1,1,1.7][id]*jaw+[0,1.4,3.3,3,-1.4,1][id]*bump(0,158,11,13)+[0,1.5,-1,2,2,2.4][id]*bump(25,122,19,7)+(id===2?0:3.2*bump(31,180,7,9)-2*bump(0,197,25,6)));
 const volume=fade(126,57,v)*fade(11,39,v);
 b[j]*=1+volume*[0,-.05,.04,-.014,.028,-.037][id];
 b[j+1]+=S*fade(94,20,v)*[0,-6,7,-1,1,-9][id];
 if(id===2){const wave=fade(36,-4,z)*fade(204,168,v)*fade(29,61,v);b[j]*=1+wave*(.045+.016*Math.cos(v*.32+z*.23));}
 b[j]*=1+([1,1.01,1.012,.99,.99,.994][id]-1)*taper;
 if(id===2){
 const curl=fade(1.71,1.86,y)*fade(.047,.004,b[j+2]);
 b[j]*=1+curl*(.063+.021*Math.sin(141*y+57*b[j+2]));
 b[j+2]-= .002*curl*Math.cos(95*y+60*b[j]);
 }
 b[j+2]*=id===2?1+.036*taper:1;
 if(id===2&&y>1.75&&b[j+2]<0)b[j+2]-=.017*fade(1.75,1.81,y)*fade(0,-.05,b[j+2]);
 }else if(type==='core'){b[j]*=id===5?1+.05*fade(1.658,1.576,y):1+.13*fade(1.55,1.08,y);b[j+2]*=1+.08*fade(1.667,1.58,y);
 if(id<4&&b[j+2]>0){
 const h=(1.66-y)/.66,off=Math.abs(b[j])-.078+.112*h;
 b[j+2]+=.009*fade(0,.044,h)*fade(.72,.56,h)*Math.exp(-((off/.011)**2));
 b[j+2]+=.011*fade(0,.06,h)*fade(.56,.39,h)*Math.exp(-((off/.033)**2));
 }}
 else if(type==='arm'&&y>1.04){b[j]+=skin.side*.012;
 if(id<=4){const w=fade(1.36,1.14,y);b[j]=mix(b[j],skin.side*.27+(b[j]-skin.side*.27)*1.29,w);b[j+2]*=1+w*.24}
 if(id===5&&y>1.375&&y<1.54){
 const taper=.12*fade(1.54,1.405,y);
 b[j]=mix(b[j],skin.side*.246,taper);b[j+2]*=1-taper;
 }}
 }
 });
 bindActor(group,parts,hero);
 group.scale.set(1,1,1);
}
let cup=null,level=1;
const ranks=['Легко','Нормально','Жёстко'];
function startStage(){
 picks=[cup.hero,cup.order[cup.stage]];
 enterDuel(false);
 $('opponent').textContent=names[picks[1]]+' · '+ranks[level];
 $('progressCup').hidden=false;
 $('progressCup').textContent='КУБОК ЗАОКСКОГО　'+(cup.stage+1)+' / 6　·　'+ranks[level];
}
function cupEnd(w){
 if(!cup)return;
 if(w===1){$('again').textContent='Повторить бой';return}
 $('again').textContent='Дальше · '+(names[cup.order[cup.stage+1]]||'Кубок');
 if(cup.stage===5){
 $('again').hidden=true;$('champion').textContent=names[cup.hero]+' — чемпион!';
 $('results20').textContent='Кубок Заокского · 6 побед из 6 · '+ranks[level];$('champ').hidden=false;
 [392,494,587,784].forEach((f,i)=>movesNote(f,i*.17,.42,.1,'sine',f))
 }
}
$('cupHome').onclick=()=>leaveDuel();
$('cupNew').onclick=()=>{leaveDuel();$('menuBack').click();$('cup').click()};
$('difficulty').querySelectorAll('button').forEach(b=>b.onclick=()=>{level=+b.dataset.level;for(const e of $('difficulty').querySelectorAll('button'))e.classList.toggle('chosen',b===e)});
function choose(i,id){
 if(!heroOk(picks[0]))picks[0]=ME_ID;if(!i&&!heroOk(id))id=ME_ID;if(i&&!heroOk(picks[1])&&id===ME_ID)return;

 if(picks[1-i]===id)picks[1-i]=picks[i];picks[i]=id;
 for(let n=0;n<2;n++){
 const area=$('select'+n);area.replaceChildren();
 names.slice(0,DOG_ID+1).forEach((name,j)=>{
 if(j>=heroN()&&!(j===DOG_ID&&!n&&heroOk(j)))return;if(!n&&!heroOk(j)||n&&j===picks[0])return;
 const b=document.createElement('button');b.className=picks[n]===j?'chosen':'';
 const img=document.createElement('canvas');img.width=img.height=144;img.getContext('2d').drawImage(portraits[j],0,0);b.append(img,name);b.onclick=()=>choose(n,j);area.append(b)
 });
 $('skill'+n).textContent=names[picks[n]]+' · '+skills[picks[n]]+' · Супер: '+movesSuperName[movesByHero[picks[n]]];
 }
}
let pendingMode=false;
function selection(two,tournament=false){
 if(heroNeeded())return;if(!heroOk(picks[0])||!regMember())picks[0]=selected;if(picks[1]===picks[0])picks[1]=picks[0]?0:1;
 cup=tournament?{stage:0}:null;
 $('choose').classList.toggle('cupMode',tournament);
 $('difficulty').hidden=two;$('begin').textContent=tournament?'Начать турнир':'Начать бой';
 arenaTiles($('arenaPick'));pendingMode=two;$('vs').textContent=tournament?'Кубок Заокского':two?'Вдвоём':'Против компьютера';$('choose').hidden=false;choose(0,picks[0])}
$('cancel').onclick=()=>{cup=null;$('choose').hidden=true};$('cup').onclick=()=>selection(false,true);
$('begin').onclick=()=>{$('choose').hidden=true;if(cup){cup.hero=picks[0];cup.order=names.slice(0,7).map((_,i)=>i).filter(i=>i!==cup.hero);startStage()}else enterDuel(pendingMode)};
$('menuBack').onclick=()=>{if(!NET.busy)netStop();reset();started=false;keys.clear();drag=null;near=null;$('journal').hidden=true;$('note').hidden=true;noticeUntil=0;$('intro').hidden=false};

let duel=null,echo,echoBody,echoSkins,echoShadow,sound;
const heldFight=new Set();
function tone(hz,end,length){
 if(typeof netFx==='function'&&netFx('t',[hz,end,length]))return;
 if(!sound)return;
 const a=sound.createOscillator(),g=sound.createGain(),n=sound.currentTime;
 a.type='triangle';a.frequency.setValueAtTime(hz,n);a.frequency.exponentialRampToValueAtTime(end,n+length);
 g.gain.setValueAtTime(.24,n);g.gain.exponentialRampToValueAtTime(.001,n+length);
 a.connect(g);g.connect(sound.destination);a.start();a.stop(n+length);
}
let arenaNext=null;
function enterDuel(two){
 if($('start').disabled)return;ARENA=arenaNext||arenaMine();arenaNext=null;
 if(!started){started=true;reset();$('intro').hidden=true}
 mech.hide();
 try{sound??=new AudioContext();sound.resume()}catch{}
 if(!echo){
 echo=new T.Group();scene.add(echo);echoBody=new T.Group();echo.add(echoBody);
 echoSkins=skins.map((skin,i)=>{
 const o=body.children[i].clone();o.geometry=o.geometry.clone();o.material=o.material.clone();
 if(skin.type==='core'||skin.type==='leg')o.material.color.set('#ff9664');
 echoBody.add(o);return {...skin,attr:o.geometry.attributes.position}
 });
 echoShadow=shadow.clone();scene.add(echoShadow);
 }
 originals??=body.children.map(o=>o.material);originalBases??=skins.map(o=>o.base);
 dress(body,skins,picks[0],true);dress(echoBody,echoSkins,picks[1],true);
 $('label0').textContent=names[picks[0]].toUpperCase();$('label1').textContent=names[picks[1]].toUpperCase();
 echo.visible=echoShadow.visible=true;keys.clear();heldFight.clear();overview=portraitMode=false;
 document.body.classList.remove('aerial','closeup');document.body.classList.add('fighting');
 movesReset();$('ring').hidden=false;$('journal').hidden=true;$('opponent').textContent=two?'ИГРОК 2 · ← → ↑  1 2 3':'КОМПЬЮТЕР';
 arenaJoin();duel={two,round:1,wins:[0,0],time:0,kinds:[supWant(),null]};newRound();for(const i of [0,1])$('label'+i).textContent=nickFight(i);if(nickMe.tag)nickMe.tag.visible=false;for(const p of pins)p.pin.visible=false;duel.camPos=null;movesTick(0);tone(360,760,.28);
}
function leaveDuel(){
 cup=null;$('progressCup').hidden=$('champ').hidden=true;$('again').textContent='Реванш';
 netLeft();movesReset();$('moveHelp').hidden=true;dress(body,skins,selected);duel=null;arenaHome();keys.clear();heldFight.clear();echo.visible=echoShadow.visible=false;
 $('ring').hidden=true;document.body.classList.remove('fighting');
 mark.rotation.z=0;mark.rotation.y=Math.PI;shadow.position.y=.104+floorY;camera.fov=53;camera.updateProjectionMatrix();reset();if(netPlace!==null){player.x=netPlace;netPlace=null}if(ARENA!==ARENAS[0]&&!NET.back){const q=arenaPoint(NET.on&&window.bratvaSide?1.2:-1.2);player.set(q[0],0,q[1]);yaw=ARENA.a;mark.rotation.y=ARENA.a+Math.PI;mechApi.go(q[0],q[1])}netBack()
}
$('helpBtn').onclick=$('helpClose').onclick=()=>{$('moveHelp').hidden=!$('moveHelp').hidden};
$('duel').onclick=()=>selection(false);$('double').onclick=()=>selection(true);
$('exitRing').onclick=()=>{if(duel?.net?.watch&&NET.show){NET.show.mute=true;NET.show.want=false}leaveDuel()};$('again').onclick=()=>{if(!duel?.done)return;if(duel.net){if(duel.net.side)NET.bus.send(duel.net.peer,{k:'again'});else netBegin(duel.net.peer,duel.net.mid+1);return}if(cup){if(duel.winner===0)cup.stage++;startStage()}else enterDuel(duel.two)};
for(const event of ['keydown','keyup'])addEventListener(event,e=>{
 if(!duel)return;
 e.stopImmediatePropagation();if(event==='keydown'){if(e.code==='Escape'){$('exitRing').click();return}if(!e.repeat)movesTap(e.code);heldFight.add(movesCode(e.code))}else heldFight.delete(movesCode(e.code));
 if(e.code!=='Tab')e.preventDefault()
},true);
addEventListener('blur',()=>heldFight.clear());
document.querySelectorAll('[data-duel]').forEach(bt=>{
 bt.onpointerdown=e=>{e.preventDefault();bt.setPointerCapture(e.pointerId);movesTap(bt.dataset.duel);heldFight.add(bt.dataset.duel)};
 bt.onpointerup=bt.onlostpointercapture=bt.onpointercancel=()=>heldFight.delete(bt.dataset.duel)
});
// Duel moves, effects and hero supers. build.py inserts this file into game.js at //__MOVES__,
// so it shares the game's scope. Everything here is generated in code.

// Which super each hero has (index: Марк, Пол, Кэрюссо, Сергей, Сэм, Тим). Reassign by editing this list.
const movesByHero=['crumple','car','sleep','piano','rebar','ally'];
const movesSuperName={crumple:'СМЯТЫЙ ЛИСТ',car:'СИНИЙ ГИБРИД',sleep:'ТИХИЙ ЧАС',piano:'РОЯЛЬ С НЕБА',rebar:'АРМАТУРА',ally:'ПОДМОГА: КОМЕТА'};
const movesZ=16, movesGround=.064, movesDamage=34;
const movesKeys=[
 {left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',punch:'KeyJ',kick:'KeyK',block:'KeyL',upper:'KeyU',throw:'KeyI',sweep:'KeyO',super:'Space'},
 {left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',punch:'Digit1',kick:'Digit2',block:'Digit3',upper:'Digit4',throw:'Digit5',sweep:'Digit6',super:'Digit0'}
];
const movesTaps=new Set();
function movesCode(code){return code.startsWith('Numpad')&&code.length===7?'Digit'+code[6]:code}
function movesTap(code){movesTaps.add(movesCode(code))}

/* ---------- sound ---------- */
let movesBus=null,movesNoiseBuffer=null;
function movesOut(){
 if(!sound)return null;
 if(!movesBus){movesBus=sound.createGain();movesBus.gain.value=.9;movesBus.connect(sound.destination)}
 return movesBus;
}
function movesHush(){if(movesBus){movesBus.disconnect();movesBus=null}}
function movesNote(freq,at,length,vol=.15,type='sine',end=null){
 const out=movesOut();if(!out)return;
 const o=sound.createOscillator(),g=sound.createGain(),n=sound.currentTime+at;
 o.type=type;o.frequency.setValueAtTime(freq,n);if(end)o.frequency.exponentialRampToValueAtTime(end,n+length);
 g.gain.setValueAtTime(.001,n);g.gain.exponentialRampToValueAtTime(vol,n+.012);g.gain.exponentialRampToValueAtTime(.001,n+length);
 o.connect(g);g.connect(out);o.start(n);o.stop(n+length+.03);
}
function movesNoise(at,length,vol,freq,q=1,type='bandpass',end=null){
 const out=movesOut();if(!out)return;
 if(!movesNoiseBuffer){
  movesNoiseBuffer=sound.createBuffer(1,sound.sampleRate,sound.sampleRate);
  const d=movesNoiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 const s=sound.createBufferSource(),f=sound.createBiquadFilter(),g=sound.createGain(),n=sound.currentTime+at;
 s.buffer=movesNoiseBuffer;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,n);if(end)f.frequency.exponentialRampToValueAtTime(end,n+length);
 g.gain.setValueAtTime(.001,n);g.gain.exponentialRampToValueAtTime(vol,n+.008);g.gain.exponentialRampToValueAtTime(.001,n+length);
 s.connect(f);f.connect(g);g.connect(out);s.start(n,Math.random()*.8);s.stop(n+length+.03);
}
const movesSfx={
 swing(){movesNoise(0,.11,.12,900,1.4,'bandpass',2400)},
 hit(power=1){movesNote(150,0,.12,.3*power,'triangle',48);movesNoise(0,.08,.35*power,1500,.8)},
 block(){movesNoise(0,.07,.25,3200,3);movesNote(520,0,.07,.1,'square',300)},
 thud(){movesNote(90,0,.3,.45,'sine',35);movesNoise(0,.22,.3,260,.7,'lowpass')},
 // Paper rustle: many short bursts of filtered noise.
 rustle(at,length,vol=.16){for(let t=0;t<length;t+=.028+Math.random()*.035)movesNoise(at+t,.02+Math.random()*.05,vol*(.3+Math.random()),2200+Math.random()*5200,1.8,Math.random()<.5?'bandpass':'highpass')},
 clang(at=0){for(const [f,v] of [[311,.13],[842,.09],[1377,.06],[2210,.04]])movesNote(f*(.96+Math.random()*.08),at,.34,v,'sine');movesNoise(at,.05,.3,3800,2)},
 piano(midi,at,length=1.1,vol=.17){const f=440*2**((midi-69)/12);for(const [h,v,d] of [[1,1,1],[2.001,.45,.7],[3.004,.2,.5],[4.01,.09,.35],[5.02,.05,.25]])movesNote(f*h,at,length*d,vol*v)},
};
// Beethoven, «К Элизе» (public domain): midi note, start in eighths, length in eighths.
const movesElise=[[76,0],[75,1],[76,2],[75,3],[76,4],[71,5],[74,6],[72,7],[69,8,3],[45,8],[52,9],[57,10],[60,11],[64,12],[69,13],[71,14,3],[40,14],[52,15],[56,16],[64,17],[68,18],[71,19],[72,20,3],[45,20],[52,21],[57,22],[64,23],[76,24],[75,25],[76,26],[75,27],[76,28],[71,29]];

/* ---------- particles ---------- */
const movesFx=new T.Group();scene.add(movesFx);
const movesParticles=[];
const movesBit=new T.BoxGeometry(1,1,1),movesDustGeo=new T.IcosahedronGeometry(1,0);
const movesMats={
 spark:new T.MeshBasicMaterial({color:0xffd85a}),white:new T.MeshBasicMaterial({color:0xffffff}),
 dust:new T.MeshBasicMaterial({color:0xcdbfa2,transparent:true,opacity:.62,depthWrite:false}),
 feather:new T.MeshBasicMaterial({color:0xfdfbf2,side:T.DoubleSide}),steel:new T.MeshBasicMaterial({color:0xaab8c8})
};
function movesPuff(x,y,z,kind,count,speed=1.6,size=.035,gravity=5,life=.45){
 if(netFx('p',[x,y,z,kind,count,speed,size,gravity,life]))return;
 for(let i=0;i<count;i++){
  if(movesParticles.length>150)return;
  const o=new T.Mesh(kind==='dust'?movesDustGeo:movesBit,movesMats[kind]);o.position.set(x,y,z);
  const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI-Math.PI/3,s=speed*(.35+Math.random());
  const long=kind==='spark'||kind==='steel';
  o.scale.set(size*(long?3.4:1),size*(kind==='feather'?.18:long?.45:1),size*(kind==='feather'?.6:1));
  o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);movesFx.add(o);
  movesParticles.push({o,v:[Math.cos(a)*Math.cos(b)*s,Math.sin(b)*s+.4,Math.sin(a)*Math.cos(b)*s*.6],gravity,life:life*(.7+Math.random()*.6),grow:kind==='dust'?2.2:0,spin:Math.random()*8-4});
 }
}
function movesStepFx(dt){
 for(let i=movesParticles.length-1;i>=0;i--){
  const p=movesParticles[i];p.life-=dt;
  if(p.life<=0){movesFx.remove(p.o);movesParticles.splice(i,1);continue}
  p.v[1]-=p.gravity*dt;p.o.position.x+=p.v[0]*dt;p.o.position.y=Math.max(.08,p.o.position.y+p.v[1]*dt);p.o.position.z+=p.v[2]*dt;
  if(p.grow)p.o.scale.multiplyScalar(1+p.grow*dt);p.o.rotation.z+=p.spin*dt;p.o.rotation.x+=p.spin*dt*.6;
 }
}
function movesClearFx(){for(const p of movesParticles)movesFx.remove(p.o);movesParticles.length=0}
// Dazed stars and floating letters.
const movesStarGeo=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.032:.078;i?s.lineTo(Math.sin(a)*r,Math.cos(a)*r):s.moveTo(Math.sin(a)*r,Math.cos(a)*r)}return new T.ShapeGeometry(s)})();
const movesStarMat=new T.MeshBasicMaterial({color:0xffd53a,side:T.DoubleSide});
const movesStars=[0,1].map(()=>{const g=new T.Group();for(let i=0;i<5;i++)g.add(new T.Mesh(movesStarGeo,movesStarMat));g.visible=false;scene.add(g);return g});
function movesGlyph(text,color){
 const map=tex(128,128,g=>{g.font='900 100px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#14233a';g.strokeText(text,64,70);g.fillStyle=color;g.fillText(text,64,70)});
 return new T.Mesh(new T.PlaneGeometry(.36,.36),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1,depthWrite:false,side:T.DoubleSide}));
}

/* ---------- poses ---------- */
// aR/aL shoulder swing (negative = forward/up), eR/eL elbow, gR/gL hip (negative = forward), kR/kL knee.
const movesStance={sx:.09,sy:0,sz:0,hx:0,hy:0,hz:0,aR:-.69,aRz:.03,eR:-1.64,aL:-.39,aLz:.03,eL:-1.64,gR:.11,gRz:0,kR:.41,gL:-.57,gLz:0,kL:.41,in:.35,tR:0,tL:0,uR:0,uL:0,wR:0,wL:0};
const movesPose=extra=>Object.assign({},movesStance,extra);
const movesRelaxed=movesPose({sx:.02,aR:.05,eR:-.25,aL:.05,eL:-.25,gR:0,kR:.04,gL:0,kL:.04,in:.04});
const movesP={
 crouch:movesPose({sx:.42,gR:-.85,kR:1.85,gL:-1.35,kL:1.9,aR:-.75,aL:-.55}),
 block:movesPose({aR:-1.2,eR:-2.25,aL:-1.2,eL:-2.25,sx:.16,hx:.22,in:.55}),
 crouchBlock:movesPose({sx:.5,gR:-.85,kR:1.85,gL:-1.35,kL:1.9,aR:-1.25,eR:-2.2,aL:-1.25,eL:-2.2,hx:.1,in:.55}),
 hurt:movesPose({sx:-.36,hx:-.45,aR:.1,eR:-.55,aL:-.15,eL:-.7,gL:-.3,kL:.55}),
 hurtLow:movesPose({sx:.55,hx:.3,aR:-.3,eR:-.7,aL:-.1,eL:-.5,gR:-.3,kR:.8,gL:-.7,kL:.9}),
 air:movesPose({gR:-.35,kR:1.2,gL:-.95,kL:1.5,aR:-.9,aL:-.7}),
 down:movesPose({sx:-.05,hx:.15,aR:.25,aRz:.9,eR:-.3,aL:.1,aLz:1.1,eL:-.4,gR:-.15,gRz:.14,kR:.3,gL:-.05,gLz:.12,kL:.12,in:0}),
 dizzy:movesPose({sx:.2,hx:.3,aR:.1,eR:-.3,aL:0,eL:-.35,gR:-.12,kR:.3,gL:-.25,kL:.35,in:.05}),
 win:movesPose({sx:-.1,hx:-.12,aR:-2.75,aRz:.3,eR:-.35,aL:-.2,eL:-1.5,gR:.06,kR:.05,gL:-.14,kL:.1})
};
// Attacks: total time, hit window, reach, damage, height (high misses a crouch, low must be blocked crouching, over standing).
const movesAttacks={
 jab:{dur:.3,hit:.09,end:.18,reach:1.06,dmg:7,h:'high',stun:.3,push:.14,y:1.45,
  wind:movesPose({aR:-.35,eR:-2.1,sy:-.35}),peak:movesPose({aR:-1.62,eR:-.08,sy:.42,sx:.17,aL:-.7,eL:-2})},
 jab2:{dur:.32,hit:.1,end:.19,reach:1.08,dmg:7,h:'high',stun:.32,push:.14,y:1.45,
  wind:movesPose({aL:-.35,eL:-2.1,sy:.35}),peak:movesPose({aL:-1.62,eL:-.08,sy:-.42,sx:.17,aR:-.7,eR:-2})},
 jab3:{dur:.52,hit:.17,end:.28,reach:1.12,dmg:11,h:'high',stun:.42,push:.55,y:1.4,
  wind:movesPose({aR:.45,eR:-2.2,sy:-.75,sx:-.05}),peak:movesPose({aR:-1.72,eR:-.05,sy:.7,sx:.34,gR:-.5,kR:.55})},
 lowPunch:{dur:.36,hit:.11,end:.21,reach:1.03,dmg:6,h:'low',stun:.28,push:.12,y:.85,
  wind:movesPose({sx:.45,gR:-.85,kR:1.85,gL:-1.35,kL:1.9,aR:-.3,eR:-2}),peak:movesPose({sx:.55,sy:.35,gR:-.85,kR:1.85,gL:-1.35,kL:1.9,aR:-1.18,eR:-.05})},
 kick:{dur:.56,hit:.2,end:.33,reach:1.36,dmg:13,h:'high',stun:.34,push:.34,y:1.25,
  wind:movesPose({gL:-1.15,kL:1.85,sx:-.08,gR:.1,kR:.2}),peak:movesPose({gL:-1.72,kL:.08,sx:-.38,gR:.14,kR:.14,aR:-.2,aL:-.9})},
 lowKick:{dur:.45,hit:.15,end:.26,reach:1.28,dmg:8,h:'low',stun:.28,push:.16,y:.55,
  wind:movesPose({sx:.3,gR:-.55,kR:1.2,gL:-.45,kL:1.5}),peak:movesPose({sx:.25,gR:-.5,kR:1.1,gL:-.92,kL:.1,aR:-.3})},
 upper:{dur:.66,hit:.2,end:.32,reach:1.05,dmg:15,h:'mid',down:true,push:.55,y:1.55,
  wind:movesPose({sx:.55,sy:-.55,aR:.35,eR:-1.5,gR:-.8,kR:1.6,gL:-1.15,kL:1.6}),peak:movesPose({sx:-.24,sy:.45,hx:-.2,aR:-2.75,eR:-.65,gR:.05,kR:.08,gL:-.25,kL:.2})},
 sweep:{dur:.74,hit:.25,end:.4,reach:1.42,dmg:10,h:'low',down:true,push:.2,y:.2,turn:.9,
  wind:movesPose({sx:.6,sy:-.6,gR:-1.05,kR:2.2,gL:-.9,kL:2,aR:-.9,aL:-.6}),peak:movesPose({sx:.35,sy:.55,gR:-1.2,kR:2.3,gL:-1.38,kL:.04,gLz:.3,aR:-1.1,eR:-.4,aL:-.3,eL:-.5})},
 airPunch:{dur:.5,hit:.06,end:.4,reach:1.15,dmg:11,h:'over',stun:.36,push:.3,y:1.2,
  wind:movesPose({gR:-.35,kR:1.2,gL:-.95,kL:1.5,aR:-.3,eR:-2}),peak:movesPose({gR:-.35,kR:1.3,gL:-.95,kL:1.6,aR:-1.05,eR:-.05,sx:.4})},
 airKick:{dur:.55,hit:.07,end:.46,reach:1.38,dmg:14,h:'over',down:true,push:.4,y:.9,
  wind:movesPose({gR:-.5,kR:1.5,gL:-1.1,kL:1.8}),peak:movesPose({gR:-.45,kR:1.8,gL:-1.35,kL:.06,sx:-.25,aR:.2,aL:-1})},
 throw:{dur:.72,hit:.14,end:.22,reach:.96,dmg:16,h:'throw',down:true,push:.95,y:1.2,
  wind:movesPose({aR:-1.45,aL:-1.45,eR:-.55,eL:-.55,sx:.28,in:.5}),peak:movesPose({aR:-2.5,aL:-2.5,eR:-.3,eL:-.3,sx:-.35,sy:.8,in:.4})}
};

/* ---------- fighter state and rounds ---------- */
function movesFighter(i,meter){
 return {x:[-1.04,1.04][i],hp:100,y:0,v:0,vx:0,stun:0,act:0,duration:1,move:0,kick:false,guard:false,hit:false,streak:0,combo:0,
  meter,attack:null,queued:null,crouch:false,kd:0,kdLen:1.6,dash:0,lastTap:{},airUsed:false,thrown:0,cur:movesPose(),target:null,view:null,hurt:'hurt'};
}
function newRound(){
 const d=duel;movesAbort();movesClearFx();movesHush();
 d.clock=60;d.wait=1.25;d.done=false;d.end=0;d.pause=0;d.shake=0;d.caption=0;
 d.f=[0,1].map(i=>movesFighter(i,d.f?.[i]?.meter||0));
 $('round').textContent='РАУНД '+d.round;$('sec').textContent='60';$('again').hidden=true;
 $('banner').textContent='РАУНД '+d.round;movesTapsClear();movesHud();
}
function movesHud(){
 const d=duel;
 {const me=d.net?.side||0,a=d.f[me],b=d.f[1-me],[pa,pb]=d.felt||[a.hp,b.hp];if(a.hp<pa)haptic(pa-a.hp>=11?'heavy':'hurt');else if(b.hp<pb)haptic(pb-b.hp>=11?'heavy':'hit');d.felt=[a.hp,b.hp]}
 d.f.forEach((p,i)=>{
  $('hp'+i).style.width=p.hp+'%';
  $('win'+i).textContent='◆'.repeat(d.wins[i])+'◇'.repeat(2-d.wins[i]);
  const bar=$('pow'+i);bar.style.width=Math.min(100,p.meter)+'%';
  const full=p.meter>=100;bar.parentElement.classList.toggle('full',full);
  const label=full?(d.net?'СУПЕР ГОТОВ':'СУПЕР ГОТОВ · '+(i?'0':'ПРОБЕЛ')):movesSuperName[movesKind(i)];
  if($('supername'+i).textContent!==label)$('supername'+i).textContent=i&&!d.two?movesSuperName[movesKind(i)]:label;
 });
 $('superbtn').classList.toggle('full',d.f[d.net?.side||0].meter>=100);
}
function movesSay(text,time=.7){$('banner').textContent=text;duel.caption=time}
const movesDir=i=>i?-1:1;
const movesFree=p=>!p.stun&&!p.kd&&!p.attack&&!p.thrown;

function movesStartAttack(p,i,name){
 const a=movesAttacks[name];
 p.attack=name;p.duration=a.dur*(picks[i]===0&&name.startsWith('jab')?.86:1);p.act=p.duration;p.hit=false;p.queued=null;p.guard=false;
 p.kick=/ick|weep/.test(name);movesSfx.swing();
}
function movesDamageTo(i,amount){
 const d=duel,p=d.f[i],o=d.f[1-i];
 p.hp=Math.max(0,p.hp-amount);p.meter=Math.min(100,p.meter+amount*1.1*(picks[i]===6?1.25:1));o.meter=Math.min(100,o.meter+amount*1.5*(picks[1-i]===6?1.25:1));
}
function movesKnock(p,length=1.6){p.kd=p.kdLen=length;p.attack=null;p.act=0;p.stun=0;p.guard=false;p.crouch=false;p.queued=null;p.dash=0}
function movesHit(i){
 if(duel.net?.side)return false;   // online, the host decides who is hit
 const d=duel,F=d.f,p=F[i],o=F[1-i],a=movesAttacks[p.attack],dir=movesDir(i),gap=Math.abs(o.x-p.x);
 const reach=a.reach+(p.kick&&picks[i]===2?.2:0);
 if(o.kd||o.thrown||gap>reach)return false;
 if(a.h==='throw'){if(o.y>.05)return false}
 else{
  if(a.h==='high'&&o.crouch&&!p.y)return false;
  if(a.h==='low'&&o.y>.25)return false;
  if(a.h!=='over'&&Math.abs(o.y-p.y)>.8)return false;
  if(a.h==='over'&&Math.abs(p.y+.2-o.y)>1.1)return false;
 }
 const guarded=a.h!=='throw'&&o.guard&&(a.h==='mid'||(a.h==='low'?o.crouch:a.h==='over'?!o.crouch:true));
 const px=o.x-dir*.22,py=movesGround+(o.crouch?Math.min(a.y,1):a.y)+o.y*.4;
 if(guarded){
  const chip=picks[1-i]===3?0:2;o.hp=Math.max(1,o.hp-chip);o.meter=Math.min(100,o.meter+5);p.meter=Math.min(100,p.meter+3);
  o.stun=.14;o.x+=dir*.1;p.x-=dir*.05;d.pause=.05;movesSfx.block();movesPuff(px,py,movesZ+.25,'white',5,1.2,.022,3,.22);movesSay('БЛОК',.4);return true;
 }
 let dmg=a.dmg;
 if(picks[i]===1&&p.attack.startsWith('jab'))dmg+=3;
 if(picks[i]===5&&p.kick)dmg+=3;
 p.streak=p.combo>0?p.streak+1:1;p.combo=.85;if(p.streak>2)dmg=Math.round(dmg*.8);
 movesDamageTo(1-i,dmg);
 const big=dmg>=11;
 movesSfx.hit(big?1.25:.9);movesPuff(px,py,movesZ+.28,'spark',big?11:6,big?2.6:1.8,.02,5,.28);movesPuff(px,py,movesZ+.28,'white',1,0,.09,0,.07);
 d.pause=big?.11:.065;d.shake=big?.2:.08;
 if(a.down||!o.hp||o.y>.1){
  movesKnock(o,p.attack==='throw'?1.9:1.6);o.vx=dir*(a.push*3);o.v=p.attack==='upper'?3.4:p.attack==='throw'?4:o.y>.05?1.5:0;
  if(p.attack==='throw'){o.thrown=0;movesSay('БРОСОК',.6)}
 }else{
  o.stun=a.stun;o.hurt=a.h==='low'?'hurtLow':'hurt';o.attack=null;o.act=0;o.queued=null;o.vx=dir*a.push*3.2;
 }
 if(p.streak>1)movesSay(p.streak+' × СЕРИЯ',.55);else if(p.attack==='upper')movesSay('АППЕРКОТ',.55);else if(p.attack==='sweep')movesSay('ПОДСЕЧКА',.55);
 return true;
}

/* ---------- input and computer ---------- */
function movesInput(i,dt){
 const k=movesKeys[i],held={},tap={};
 for(const [name,code] of Object.entries(k)){held[name]=movesDown(code);tap[name]=movesTapped(code)}
 return {held,tap};
}
function movesAI(dt){
 const skill=[.58,1,1.53][level]*(cup?.stage!=null?.72+.137*cup.stage:1);
 dt*=skill;
 const d=duel,me=d.f[1],you=d.f[0],gap=me.x-you.x;
 const ai=d.ai||(d.ai={held:{},think:0,superWait:0});
 const tap={},held=ai.held;
 ai.think-=dt;
 ai.superDelay??=.8;
 if(me.meter>=100)ai.superWait+=dt;else ai.superWait=0;
 if(ai.superWait>ai.superDelay){
  // hold back until the super can start
  if(movesFree(me)&&!me.y&&!you.kd){tap.super=true;ai.superWait=0;ai.superDelay=.3+Math.random()*1.6}
  for(const k in held)held[k]=false;
  return {held,tap};
 }
 // chain a jab series
 if(me.attack?.startsWith('jab')&&me.hit&&!me.queued&&Math.random()<dt*7)tap.punch=true;
 if(ai.think<=0){
  ai.think=.17+Math.random()*.2;for(const k in held)held[k]=false;
  const r=Math.random(),threat=you.attack&&gap<1.55,a=you.attack&&movesAttacks[you.attack];
  if(threat&&r<Math.min(.86,.46*skill)&&a.h!=='throw'){held.block=true;if(a.h==='low'&&Math.random()<.65)held.down=true;ai.think=.3}
  else if(you.kd){if(gap<1.3&&r<.6)held.right=true}
  else if(gap>1.9){if(r<.1)tap.dashLeft=true;else if(r<.2){tap.up=true;held.left=true}else held.left=true}
  else if(gap>1.3){
   if(r<.45)held.left=true;else if(r<.6)tap.kick=true;else if(r<.72)tap.sweep=true;else if(r<.82){tap.up=true;held.left=true;ai.jumpHit=true}else if(r<.9){held.down=true;tap.kick=true}else held.right=true;
  }else{
   if(r<.3)tap.punch=true;else if(r<.4)tap.kick=true;else if(r<.48)tap.upper=true;else if(r<.55)tap.sweep=true;
   else if(r<.63){held.down=true;tap[Math.random()<.5?'punch':'kick']=true}else if(r<.72&&gap<.85)tap.throw=true;
   else if(r<.84){held.block=true;ai.think=.3}else if(r<.92)held.right=true;else tap.dashRight=true;
  }
 }
 if(ai.jumpHit&&me.y>.35&&gap<1.45){tap[Math.random()<.5?'punch':'kick']=true;ai.jumpHit=false}
 return {held,tap};
}

function movesControl(p,i,input,dt){
 const d=duel,{held,tap}=input,dir=movesDir(i),forward=dir>0?'right':'left';
 p.stun=Math.max(0,p.stun-dt);p.combo-=dt;
 if(p.kd){
  p.kd=Math.max(p.hp?0:.75,p.kd-dt);p.move=0;p.guard=p.crouch=false;
 }
 if(p.attack){
  p.act=Math.max(0,p.act-dt);
  const a=movesAttacks[p.attack],t=p.duration-p.act;
  if(!p.hit&&t>=a.hit&&t<=a.end&&movesHit(i))p.hit=true;
  if(p.attack?.startsWith('jab')&&(tap.punch||tap.kick)&&t>a.hit*.5)p.queued=tap.kick?'kick':p.attack==='jab'?'jab2':p.attack==='jab2'?'jab3':null;
  if(p.attack?.startsWith('jab')&&p.queued&&t>a.end){movesStartAttack(p,i,p.queued)}
  else if(p.attack&&(!p.act||(p.attack.startsWith('air')&&!p.y))){p.attack=null;p.act=0}
 }
 p.guard=!!(held.block&&!p.attack&&!p.kd&&!p.y&&(!p.stun||p.guard));
 p.crouch=!!(held.down&&!p.kd&&!p.y&&(!p.attack||p.attack==='lowPunch'||p.attack==='lowKick'||p.attack==='sweep'));
 if(movesFree(p)){
  if(tap.punch)movesStartAttack(p,i,p.y?'airPunch':held.down?'lowPunch':'jab');
  else if(tap.kick)movesStartAttack(p,i,p.y?'airKick':held.down?'lowKick':'kick');
  else if(tap.upper&&!p.y)movesStartAttack(p,i,'upper');
  else if(tap.sweep&&!p.y)movesStartAttack(p,i,'sweep');
  else if(tap.throw&&!p.y)movesStartAttack(p,i,'throw');
  if(p.y&&p.attack){if(p.airUsed){p.attack=null;p.act=0}else p.airUsed=true}
  if(tap.up&&!p.y&&!p.guard&&!p.attack){p.v=5.1;p.airUsed=false;p.crouch=false}
  for(const side of ['left','right']){
   const key='dash'+(side==='left'?'Left':'Right');
   const again=tap[side]&&p.lastTap[side]!==undefined&&d.time-p.lastTap[side]<.3;
   if((again||tap[key])&&!p.y&&!p.guard&&!p.attack){p.dash=.17;p.dashDir=side==='left'?-1:1;movesSfx.swing();movesPuff(p.x,.12,movesZ,'dust',5,.6,.04,.5,.35)}
   if(tap[side])p.lastTap[side]=d.time;
  }
 }
 p.v-=14*dt;p.y=Math.max(0,p.y+p.v*dt);
 if(!p.y){if(p.v<-3&&p.kd){movesSfx.thud();movesPuff(p.x,.12,movesZ,'dust',9,1.1,.05,1,.5);d.shake=Math.max(d.shake,.12)}p.v=0}
 let walk=(!!held.right-!!held.left)*(picks[i]===4?2.95:2.35);
 if(!movesFree(p)&&!(p.y&&!p.kd))walk=0;
 if(p.guard||p.crouch)walk=0;
 p.move=walk/2.35;
 if(p.dash>0){p.dash=Math.max(0,p.dash-dt);walk=p.dashDir*(p.dashDir===dir?7:6)}
 p.x=T.MathUtils.clamp(p.x+(walk+p.vx)*dt,-2.55,2.55);p.vx*=Math.exp(-11*dt);
}

/* ---------- choosing a pose ---------- */
function movesTargetPose(p,i){
 const d=duel,t=d.time+i*.7;
 if(p.target)return [p.target,p.rate||12];
 if(d.end&&!d.wait){
  if(d.winner===i&&!p.kd)return [movesPose(Object.assign({},movesP.win,{aR:-2.7+.12*Math.sin(t*7)})),9];
  if(d.winner===1-i&&!p.kd)return [movesPose(Object.assign({},movesP.dizzy,{sz:.14*Math.sin(t*4),hz:.3*Math.sin(t*4+1)})),8];
 }
 if(p.kd){
  const gone=p.kdLen-p.kd,up=p.hp?fade(.55,0,p.kd):0;
  if(up>0)return [movesPose({sx:.55,gR:-.8,kR:1.6,gL:-1.1,kL:1.6,aR:-.2,aL:-.1}),10];
  return [gone<.25?movesP.hurt:movesP.down,12];
 }
 if(p.attack){
  const a=movesAttacks[p.attack],s=p.duration-p.act,scale=p.duration/a.dur;
  if(s<a.hit*.6*scale)return [a.wind,26];
  if(s<a.end*scale+.03)return [a.peak,38];
  return [p.crouch?movesP.crouch:p.y?movesP.air:movesStance,11];
 }
 if(p.stun&&!p.guard)return [movesP[p.hurt],30];
 if(p.guard)return [p.crouch?movesP.crouchBlock:movesP.block,24];
 if(p.y)return [movesP.air,14];
 if(p.crouch)return [movesP.crouch,18];
 const bob=Math.sin(t*4.2),step=Math.sin(d.time*11)*(p.move?1:0);
 return [movesPose({sx:.09+.02*bob,aR:-.69+.05*bob,aL:-.39-.05*bob,gR:.11+.3*step,gL:-.57-.3*step,kR:.41+.06*bob+.2*Math.max(0,step),kL:.41+.06*bob+.2*Math.max(0,-step)}),14];
}
function movesApplyPose(j,q){
 j.hips.position.x=0;j.hips.rotation.set(0,0,0);
 j.spine.rotation.set(q.sx,q.sy*.55,q.sz*.6);j.chest.rotation.set(0,q.sy*.45,q.sz*.4);
 j.neck.rotation.x=q.hx*.4;j.head.rotation.set(q.hx*.6,q.hy-q.sy*.6,q.hz);
 for(const s of [-1,1]){
  const R=s>0,a=R?q.aR:q.aL,e=R?q.eR:q.eL,g=R?q.gR:q.gL,k=R?q.kR:q.kL;
  j['clav'+s].rotation.z=0;j['arm'+s].rotation.set(a,-s*q.in,s*(R?q.aRz:q.aLz));
  const tw=R?q.tR:q.tL,u=R?q.uR:q.uL;if(tw)j['arm'+s].rotateY(s*tw);   // t: upper arm about its axis, u: forearm turn, w: wrist
  j['elbow'+s].rotation.set(e,s*u*.45,0);j['palm'+s].rotation.set(R?q.wR:q.wL,-s*.29+s*u*.55,0);
  j['leg'+s].rotation.set(g,0,s*(R?q.gRz:q.gLz));j['knee'+s].rotation.x=k;
  j['foot'+s].rotation.x=-Math.max(-.55,Math.min(.75,g+k));
 }
}
// Places one fighter on the stage: pose, grounding, falling over, squash.
const movesVec=new T.Vector3();
function movesDraw(p,i,dt){
 const obj=i?echo:mark,rig=i?echoBody:body,shd=i?echoShadow:shadow,dir=movesDir(i),v=p.view||{};
 const [goal,rate]=movesTargetPose(p,i),mixK=1-Math.exp(-rate*dt);
 for(const k in p.cur)p.cur[k]+=(goal[k]-p.cur[k])*mixK;
 let fall=v.fall||0;
 if(p.kd&&!p.view){const gone=p.kdLen-p.kd;fall=Math.min(fade(0,.34,gone),p.hp?fade(0,.55,p.kd):1)}
 const x=v.seat?v.seat.x:v.x??p.x,y=v.y??p.y,z=v.z??movesZ;
 let turn=0;
 if(p.attack){const a=movesAttacks[p.attack];if(a.turn)turn=a.turn*Math.sin(Math.PI*(1-p.act/p.duration))*-dir}
 obj.rotation.order='YXZ';obj.rotation.set(-fall*Math.PI/2,(v.yaw??dir*1.38)+turn,v.roll||0);
 obj.position.set(x,0,z);obj.scale.set(v.wide||1,v.tall||1,v.deep||1);
 p.shape=p.cur;
 pose(0,false,false,0,t,p,i?echoSkins:skins,rig);
 const actor=actors.get(rig);
 if(actor&&v.seat){rig.position.y=0;obj.position.copy(v.seat);obj.position.y-=actor.joints.hips.rest.y}
 else if(actor){
  rig.position.y=0;
  if(fall<.02&&y<.02){
   obj.updateMatrixWorld(true);
   let low=9;for(let n=0;n<actor.sole.length;n+=2){movesVec.fromBufferAttribute(actor.model.geometry.attributes.position,actor.sole[n]);actor.model.applyBoneTransform(actor.sole[n],movesVec);movesVec.applyMatrix4(actor.model.matrixWorld);low=Math.min(low,movesVec.y)}
   p.base=movesGround-low;
  }
  obj.position.y=(p.base??movesGround)*(1-fall)*(y>.02?.3:1)+y+fall*(movesGround+.17*(v.deep||1));
 }else obj.position.y=y+fall*.3;
 obj.updateMatrixWorld(true);
 if(duel.cine?.i===i)duel.cine.script.attach?.(duel.cine);
 // shadow sits under the middle of the body
 shd.position.set(x-dir*fall*.9,.11,z);shd.visible=v.shadow!==false;shd.scale.set(1+fall*.55,1,1);
 const stars=movesStars[i],dazed=!p.view&&((p.kd&&(!p.hp||p.kdLen-p.kd>.35))||(duel.end&&!duel.wait&&duel.winner===1-i))||v.stars;
 stars.visible=!!dazed;
 if(dazed){
  movesVec.set(x-dir*fall*1.62,movesGround+y+1.98*(v.tall||1)*(1-fall)+.55*fall,z);
  const head=actor?.joints.head;if(head){head.getWorldPosition(movesVec);movesVec.y+=.3}
  stars.position.copy(movesVec);
  stars.children.forEach((s,n)=>{const a=duel.time*4.5+n*1.2566;s.position.set(Math.cos(a)*.27,Math.sin(a*2)*.035,Math.sin(a)*.27);s.rotation.z=a});
 }
}

/* ---------- main step ---------- */
function movesTick(dt){
 const d=duel,F=d.f;
 d.time+=dt;
 movesStepFx(d.pause>0?dt*.25:dt);
 if(d.cine){movesCineStep(dt);movesTapsClear();F.forEach((p,i)=>movesDraw(p,i,dt));movesHud();movesCamera(dt);return}
 let step=dt;
 if(d.pause>0){d.pause-=dt;step=0}
 if(d.wait>0){
  if((d.wait-=step)<=0){$('banner').textContent='БОЙ';d.caption=.55;tone(740,420,.18)}
  movesTapsClear();
 }else if(d.end){
  if(!d.done&&(d.end-=step)<=0){d.round++;newRound();movesDraw(duel.f[0],0,0);movesDraw(duel.f[1],1,0);movesCamera(dt);return}
  F.forEach((p,i)=>{if(step)movesControl(p,i,{held:{},tap:{}},step)});
  movesTapsClear();
 }else if(step){
  d.clock-=step;$('sec').textContent=String(Math.max(0,Math.ceil(d.clock))).padStart(2,'0');
  const inputs=[movesInput(0,step),d.two?movesInput(1,step):movesAI(step)];
  movesTapsClear();
  F.forEach((p,i)=>{
   if(!d.cine&&inputs[i].tap.super)movesStartSuper(i);
  });
  if(!d.cine){
   F.forEach((p,i)=>movesControl(p,i,inputs[i],step));
   const gap=F[1].x-F[0].x;
   if(gap<.62){const mid=T.MathUtils.clamp((F[0].x+F[1].x)/2,-2.24,2.24);F[0].x=mid-.31;F[1].x=mid+.31}
   if(d.clock<=0||F.some(p=>!p.hp))movesFinishRound();
  }
 }
 if(d.caption>0&&(d.caption-=dt)<=0&&!d.end&&!d.cine)$('banner').textContent='';
 F.forEach((p,i)=>movesDraw(p,i,step||dt*.15));
 movesHud();movesCamera(dt);
}
function movesFinishRound(){
 const d=duel,F=d.f,w=F[0].hp===F[1].hp?-1:+(F[1].hp>F[0].hp);
 if(w!==-1)d.wins[w]++;
 d.winner=w;d.done=d.wins.includes(2);d.end=2.6;
 F.forEach(p=>{p.attack=null;p.act=0;p.guard=false;p.crouch=false;p.stun=0;p.dash=0;p.view=null;p.target=null});
 if(w>=0&&!F[1-w].hp&&!F[1-w].kd)movesKnock(F[1-w]);
 $('banner').textContent=w<0?'НИЧЬЯ':nickShort(w).toUpperCase()+(d.done?' · ПОБЕДА':' · РАУНД');d.caption=0;
 $('again').hidden=!d.done;if(d.done)cupEnd(w);tone(310,820,.52);
}
function movesShot(pos,look,fov,snap){
 const d=duel;d.camGoal={pos:new T.Vector3(...pos),look:new T.Vector3(...look),fov};
 if(snap||!d.camPos){d.camPos=d.camGoal.pos.clone();d.camLook=d.camGoal.look.clone();d.camFov=fov}
}
function movesCamera(dt){
 const d=duel,F=d.f;
 if(d.cine){
  const k=1-Math.exp(-7*dt),g=d.camGoal;
  d.camPos.lerp(g.pos,k);d.camLook.lerp(g.look,k);d.camFov+=(g.fov-d.camFov)*k;
 }else{
  const center=(F[0].x+F[1].x)/2,gap=F[1].x-F[0].x,tall=camera.aspect<.8;
  const dist=Math.max(3.65,(gap+(tall?1.35:2.1))/(camera.aspect*.86));
  const lift=Math.max(0,dist-4.4)*.22;
  movesShot([center,1.38+lift,movesZ+dist],[center,1.1-(tall?.2:.06),movesZ],46,false);
  const k=1-Math.exp(-12*dt);d.camPos.lerp(d.camGoal.pos,k);d.camLook.lerp(d.camGoal.look,k);d.camFov=46;
 }
 camera.position.copy(d.camPos);
 if(d.shake>0){d.shake=Math.max(0,d.shake-dt*.75);const s=d.shake*.22;camera.position.x+=Math.sin(d.time*91)*s;camera.position.y+=Math.sin(d.time*77)*s}
 camera.lookAt(d.camLook);
 if(Math.abs(camera.fov-d.camFov)>.01){camera.fov=d.camFov;camera.updateProjectionMatrix()}
}
function stepDuel(dt){
 arenaIn();if(duel.net)netStep(Math.max(0,dt));else if(!duel.frozen)movesTick(Math.max(0,dt));
 if(!duel)return;
 overview=false;dogFrame(Math.max(0,dt));arenaDraw();
}

/* ---------- super: common ---------- */
// Re-shades and deforms one fighter only, on cloned materials; movesUnskin puts the originals back.
function movesSkin(i){
 const actor=actors.get(i?echoBody:body);if(!actor)return null;
 const model=actor.model,original=model.material,parts=[];
 const materials=original.map((source,part)=>{
  const m=source.clone(),u={mvCrumple:{value:0},mvSteel:{value:0},mvArms:{value:0},mvTime:{value:0},mvPaper:{value:0}},base=source.onBeforeCompile;
  m.onBeforeCompile=(sh,r)=>{
   base.call(source,sh,r);Object.assign(sh.uniforms,u);
   sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
uniform float mvCrumple,mvSteel,mvArms,mvTime;varying vec3 mvBind;varying float mvArm;
float mvHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float mvValue(vec3 p){vec3 i=floor(p),f=fract(p);
 return mix(mix(mix(mvHash(i),mvHash(i+vec3(1,0,0)),f.x),mix(mvHash(i+vec3(0,1,0)),mvHash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(mvHash(i+vec3(0,0,1)),mvHash(i+vec3(1,0,1)),f.x),mix(mvHash(i+vec3(0,1,1)),mvHash(i+vec3(1,1,1)),f.x),f.y),f.z)-.5;}`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
mvBind=position;
mvArm=0.;
for(int n=0;n<4;n++){float b=skinIndex[n];if((b>5.5&&b<8.5)||(b>12.5&&b<15.5))mvArm+=skinWeight[n];}
float mvD=mvValue(position*9.+mvTime*.4)*.09+mvValue(position*19.)*.045+mvValue(position*4.)*.11;
transformed+=normal*mvD*mvCrumple;`);
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float mvCrumple,mvSteel,mvArms,mvTime,mvPaper;varying vec3 mvBind;varying float mvArm;
vec3 mvHash3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
// facets and fold lines of a crumpled sheet
vec2 mvCrease(vec3 p){vec3 c=floor(p),f=fract(p);float a=8.,b=8.,tone=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z),h=mvHash3(c+o),r=o+h-f;float d=dot(r,r);
  if(d<a){b=a;a=d;tone=h.x-.5+(h.y-.5)*dot(-r,normalize(h-.5))*2.6;}else if(d<b)b=d;}
 return vec2(tone,sqrt(b)-sqrt(a));}`)
   .replace('#include <tonemapping_fragment>',`
if(mvArms>.5&&mvArm>.45)discard;
if(mvCrumple>.001){
 vec2 k=mvCrease(mvBind*9.);vec2 k2=mvCrease(mvBind*21.+7.);
 float shade=1.+mvCrumple*(k.x*.95+k2.x*.4)-mvCrumple*.42*(1.-smoothstep(.0,.09,k.y))+mvCrumple*.22*(1.-smoothstep(.09,.2,k.y));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.33))*.45+.52)*vec3(1.02,.99,.92),mvCrumple*mvPaper)*shade;
 // dark cloth needs lit folds, or the creases do not read
 gl_FragColor.rgb+=mvCrumple*(max(k.x,0.)*.13+max(k2.x,0.)*.05+.1*(1.-smoothstep(.06,.15,k.y))*smoothstep(.03,.08,k.y));
}
if(mvSteel>.001){
 // herringbone ribs like reinforcing bar, wound round the torso and round each leg
 float leg=mvBind.y<.95?sign(mvBind.x)*.14:0.;
 float ang=atan(mvBind.x-leg,mvBind.z)/6.28318;
 float u=fract(mvBind.y*17.+abs(ang)*4.4);
 float rib=smoothstep(.04,.16,u)*(1.-smoothstep(.40,.52,u));
 float edge=smoothstep(.02,.1,u)*(1.-smoothstep(.1,.24,u)),under=smoothstep(.44,.52,u)*(1.-smoothstep(.52,.68,u));
 float seam=1.-smoothstep(.012,.03,abs(abs(ang)-.25));
 vec3 n=normalize(vNormal);
 float lit=max(dot(n,normalize(vec3(.35,.55,.75))),0.);
 float grain=fract(sin(dot(floor(mvBind*240.),vec3(12.9,78.2,37.7)))*43758.5);
 vec3 steel=vec3(.052,.063,.085)*(.45+lit*1.5)*(1.+rib*.55-under*.65)+vec3(.15,.17,.21)*edge*(.25+lit)+vec3(.3,.34,.42)*pow(lit,16.)+seam*vec3(.06,.068,.085)+grain*.018+vec3(.1,.035,.008)*smoothstep(.95,1.,grain);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,steel,mvSteel);
}
#include <tonemapping_fragment>`);
  };
  m.customProgramCacheKey=()=>'moves-'+part+'-'+source.type+source.customProgramCacheKey();
  parts.push(u);return m;
 });
 model.material=materials;
 return {model,original,materials,parts,actor};
}
function movesUnskin(s){if(!s)return;s.model.material=s.original;for(const m of s.materials)m.dispose()}
function movesAbort(){
 const d=duel;if(!d)return;
 const c=d.cine;
 if(c){
  d.cine=null;
  try{c.script.end?.(c)}finally{
   c.skins.forEach(movesUnskin);
   for(const o of c.props){fightG.remove(o);o.traverse(n=>{if(n.isMesh&&!n.userData.shared){n.skeleton?.dispose();n.geometry.dispose();for(const m of [].concat(n.material)){m.map?.dispose();m.dispose()}}})}
  }
 }
 d.f?.forEach(p=>{p.view=p.target=null;p.rate=0});
 movesStars.forEach(s=>s.visible=false);
 $('ring').classList.remove('cine');$('supertitle').hidden=true;
}
// Puts the fighters and the scene back the way free roam expects them.
function movesReset(){
 movesAbort();movesClearFx();movesHush();movesTapsClear();
 for(const o of [mark,echo])if(o){o.rotation.order='XYZ';o.rotation.set(0,0,0);o.scale.set(1,1,1)}
 shadow.scale.set(1,1,1);shadow.visible=true;
}
const movesKind=i=>movesScripts[duel?.kinds?.[i]]?duel.kinds[i]:movesByHero[picks[i]];
function movesStartSuper(i){
 const d=duel,p=d.f[i],o=d.f[1-i];
 if(d.cine||d.wait>0||d.end||p.meter<100||p.stun||p.kd||p.thrown||!p.hp||!o.hp)return false;
 if(o.kd){movesSay('ПОДОЖДИ, ПОКА ВСТАНЕТ',.5);return false}
 p.meter=0;
 for(const f of d.f){f.attack=null;f.act=0;f.y=0;f.v=0;f.vx=0;f.stun=0;f.dash=0;f.queued=null;f.crouch=false;f.guard=false;f.kd=0}
 const kind=movesKind(i),dir=movesDir(i);
 // step back to a fixed spacing so every scene has room
 const mid=T.MathUtils.clamp((p.x+o.x)/2,-.7,.7);
 const c={kind,i,dir,t:0,p,o,mid,ax:mid-dir*1.15,vx:mid+dir*1.15,from:[p.x,o.x],skins:[],props:[],done:new Set(),script:movesScripts[kind],hit:false,blockTap:9};
 d.cine=c;d.pause=0;d.shake=0;d.caption=0;
 $('banner').textContent='';$('ring').classList.add('cine');
 $('supertitle').hidden=false;$('supername').textContent=movesSuperName[kind];
 $('superwho').textContent=nickFight(i).toUpperCase()+' · СУПЕРУДАР';
 $('superhint').textContent=(1-i===0||d.two)?nickShort(1-i)+': жми БЛОК перед ударом'+(d.net?'':' ('+(1-i?'3':'L')+')'):'';
 movesNote(220,0,.5,.18,'sawtooth',880);movesNote(330,.08,.5,.12,'sawtooth',1320);
 c.blockWas=true;
 c.aiGuard=!d.two&&i===0?(Math.random()<.22?'tap':Math.random()<.4?'hold':'none'):null;
 p.x=c.ax;o.x=c.vx;p.view={x:c.from[0]};o.view={x:c.from[1]};
 movesFront(c);
 c.script.start?.(c);
 return true;
}
// Damage lands once; a held block softens it, a block pressed just before the hit softens it more.
function movesImpact(c,share=1){
 if(c.hit)return;c.hit=true;
 const d=duel,v=1-c.i,key=movesKeys[v].block;
 let factor=1,label='';
 const holding=c.aiGuard?c.aiGuard!=='none':movesDown(key);
 const timed=c.aiGuard?c.aiGuard==='tap':c.t-c.blockTap<=.45&&c.t-c.blockTap>=0;
 if(timed){factor=.3;label='ТОЧНЫЙ БЛОК!'}else if(holding){factor=.65;label='БЛОК СМЯГЧИЛ УДАР'}
 c.guarded=factor<1;
 const amount=Math.round(movesDamage*factor*share),o=c.o,a=c.p;
 o.hp=Math.max(0,o.hp-amount);o.meter=Math.min(100,o.meter+amount*.8);
 $('superhint').textContent=(label?label+' ':'')+'−'+amount;
}
// Runs fn once when the scene time passes `at`.
function movesAt(c,at,key,fn){if(c.t>=at&&!c.done.has(key)){c.done.add(key);fn()}}
const movesEase=(a,b,x)=>fade(a,b,x);
function movesFront(c){movesShot([c.mid,1.5,movesZ+movesFit(4.6,3.5)],[c.mid,1.08,movesZ],44,!duel.camPos)}
// Camera distance that keeps `width` metres visible on narrow screens.
function movesFit(dist,width){return Math.max(dist,width/(camera.aspect*.86))}
function movesCineStep(dt){
 const d=duel,c=d.cine;
 c.t+=dt;
 const v=1-c.i,key=movesKeys[v].block;
 const down=movesDown(key)||movesTapped(key);
 if(down&&!c.blockWas&&!c.hit)c.blockTap=c.t;
 c.blockWas=down;
 // walk into the starting marks
 if(c.t<.45){const k=movesEase(0,.45,c.t);c.p.view={x:mix(c.from[0],c.ax,k)};c.o.view={x:mix(c.from[1],c.vx,k)};c.p.target=movesStance;c.o.target=movesStance}
 c.o.view??={x:c.vx};c.p.view??={x:c.ax};
 if(!c.hit&&(c.aiGuard?c.aiGuard!=='none'&&c.t>c.script.impact-.4:movesDown(key))&&c.t>.45)c.guardPose=true;else c.guardPose=false;
 c.script.update(c,dt);
 if(c.t>=c.script.length){
  movesImpact(c);
  const ko=!c.o.hp,o=c.o,p=c.p;
  o.x=c.endVictim??c.vx;p.x=c.endHero??c.ax;
  if(c.dir*(o.x-p.x)<.7)o.x=p.x+c.dir*1.1;
  o.x=T.MathUtils.clamp(o.x,-2.55,2.55);p.x=T.MathUtils.clamp(p.x,-2.55,2.55);
  if(c.dir*(o.x-p.x)<.62)p.x=o.x-c.dir*.8;
  const lying=c.lying;
  movesAbort();
  if(lying){movesKnock(o,1.5);o.kd=ko?.75:.9;o.cur=movesPose(movesP.down)}
  else if(ko)movesKnock(o);
  p.stun=0;o.meter=Math.min(100,o.meter);
  d.camPos=camera.position.clone();d.camLook.set((p.x+o.x)/2,1.05,movesZ);
  if(ko)movesFinishRound();
 }
}

/* ---------- props ---------- */
function movesProp(c,o){fightG.add(o);c.props.push(o);return o}
const movesMat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.5,...extra});
function movesPart(parent,geo,material,x,y,z,rx=0,ry=0,rz=0){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m}
const movesBox=(parent,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>movesPart(parent,new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
const movesCyl=(parent,m,x,y,z,r1,r2,h,n=14,rx=0,ry=0,rz=0)=>movesPart(parent,new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,rx,ry,rz);
const movesBall=(parent,m,x,y,z,r,sx=1,sy=1,sz=1)=>{const o=movesPart(parent,new T.SphereGeometry(r,16,12),m,x,y,z);o.scale.set(sx,sy,sz);return o};
// Extruded side outline (z forward, y up) with the given width.
function movesSlab(parent,m,points,width,x=0){
 const s=new T.Shape();points.forEach(([z,y],n)=>n?s.lineTo(z,y):s.moveTo(z,y));s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:width,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2});
 g.rotateY(-Math.PI/2);g.translate(width/2,0,0);return movesPart(parent,g,m,x,0,0);
}
// The car of Paul's super. Contract: faces +z, driver on -x, userData.wheels spin about x,
// userData.seat is the driver's hip point. When the free-roam car is available it is used instead.
function movesBuildCar(){
 if(renderer.isWebGLRenderer&&mechApi?.model){const m=mechApi.model('blue'),g=m.group;g.userData.wheels=m.wheels;g.userData.seat=new T.Vector3(-.43,.66,-.02);return g}
 return movesCar();
}
// Stand-in: original blue hybrid wagon, right-hand drive. Faces +z; the driver sits on -x (the car's right).
function movesCar(){
 const car=new T.Group(),paint=movesMat(0x1e63d6,{metalness:.45,roughness:.28}),black=movesMat(0x14181d,{roughness:.7}),
  glass=movesMat(0xbfe4f5,{transparent:true,opacity:.28,roughness:.08,metalness:.2,depthWrite:false}),
  silver=movesMat(0xc7ced6,{metalness:.7,roughness:.3}),lamp=new T.MeshBasicMaterial({color:0xfff3bf}),red=new T.MeshBasicMaterial({color:0xd8342a}),
  skin=movesMat(0xd39a75),shirt=movesMat(0xe8b23c),hair=movesMat(0x4a2e1c);
 // lower body with a sloping nose and tall flat tail
 movesSlab(car,paint,[[-2.12,.42],[2.0,.42],[2.2,.55],[2.18,.78],[1.3,.98],[.95,1.02],[-2.14,1.05]],1.62);
 // roof, pillars and windows
 movesSlab(car,paint,[[-2.08,1.66],[.12,1.7],[.36,1.62],[-.1,1.76],[-1.95,1.74]],1.52);
 for(const x of [-.77,.77]){
  movesBox(car,paint,x,1.33,.64,.07,.07,.93,.72);movesBox(car,paint,x,1.36,-.42,.06,.66,.09);movesBox(car,paint,x,1.36,-1.28,.06,.66,.09);movesBox(car,paint,x,1.36,-2.03,.08,.68,.17,.06);
  movesBox(car,glass,x,1.36,-.85,.015,.6,.8);movesBox(car,glass,x,1.36,-1.65,.015,.6,.66);movesBox(car,glass,x,1.33,-.02,.015,.52,.72);
  movesBox(car,black,x*1.09,1.09,.86,.2,.1,.1);movesBox(car,silver,x*1.075,.9,-.2,.02,.04,.2);movesBox(car,silver,x*1.075,.9,-1.05,.02,.04,.2);
 }
 movesBox(car,glass,0,1.34,.66,1.48,.015,.9,.72);movesBox(car,glass,0,1.38,-2.09,1.46,.6,.015,.06);
 // nose: smooth hybrid front with a narrow slot grille
 for(const x of [-.56,.56]){movesBox(car,lamp,x,.72,2.2,.34,.11,.05);movesBox(car,red,x*1.25,.9,-2.17,.14,.3,.05)}
 movesBox(car,black,0,.56,2.22,.86,.13,.04);movesBox(car,silver,0,.66,2.225,.7,.025,.03);movesBox(car,black,0,.46,0,1.66,.12,3.9);
 // wheels with arches
 car.userData.wheels=[];
 for(const x of [-.82,.82])for(const z of [-1.4,1.45]){
  movesCyl(car,black,x*.99,.38,z,.45,.45,.14,18,0,0,Math.PI/2);
  const w=new T.Group();w.position.set(x*1.04,.36,z);car.add(w);car.userData.wheels.push(w);
  movesCyl(w,black,0,0,0,.36,.36,.24,20,0,0,Math.PI/2);movesCyl(w,silver,Math.sign(x)*.125,0,0,.22,.22,.02,20,0,0,Math.PI/2);
  for(let k=0;k<5;k++)movesBox(w,black,Math.sign(x)*.14,0,0,.02,.06,.4,k*Math.PI/5);
 }
 // seats, right-hand steering wheel and driver
 for(const x of [-.38,.38])movesBox(car,black,x,1.05,-.45,.5,.55,.14,-.12);
 movesBox(car,black,0,1.03,.72,1.5,.14,.28);
 movesPart(car,new T.TorusGeometry(.17,.028,8,24),black,-.4,1.18,.43,-.35);
 movesCyl(car,black,-.4,1.12,.55,.03,.03,.26,8,1.2);
 // a simple driver for the fallback renderer, which has no skeletons
 const dummy=new T.Group();car.add(dummy);car.userData.dummy=dummy;car.userData.seat=new T.Vector3(-.4,.7,-.14);
 movesBox(dummy,shirt,-.4,1.14,-.13,.42,.5,.26);movesBall(dummy,skin,-.4,1.52,-.08,.15,1,1.1,1);movesBall(dummy,hair,-.4,1.6,-.11,.155,1.04,.7,1.04);
 return car;
}
function movesPiano(){
 const g=new T.Group(),lacquer=movesMat(0x1d1f27,{roughness:.2,metalness:.2,emissive:0x07080c}),ivory=movesMat(0xf5f0df,{roughness:.35}),gold=movesMat(0xc79a3c,{metalness:.8,roughness:.3});
 const top=new T.Group();g.add(top);
 // grand outline seen from above: keyboard at x=-.95, curved tail towards +x
 const s=new T.Shape();s.moveTo(-.9,-.72);s.lineTo(.15,-.72);s.quadraticCurveTo(1.15,-.66,1.12,-.1);s.quadraticCurveTo(1.05,.3,.55,.22);s.quadraticCurveTo(.1,.2,0,.5);s.quadraticCurveTo(-.15,.74,-.9,.72);s.closePath();
 const flat=(depth,m,y)=>{const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});geo.rotateX(Math.PI/2);return movesPart(top,geo,m,0,y,0)};
 flat(.3,lacquer,.95);flat(.025,gold,.965);
 const lid=new T.Group();lid.position.set(.05,.99,-.7);top.add(lid);
 const lg=new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false});lg.rotateX(Math.PI/2);lg.translate(-.05,0,.7);movesPart(lid,lg,lacquer,0,0,0);lid.rotation.x=-.62;
 movesCyl(top,gold,.35,1.23,.02,.016,.016,.62,8,-.12);
 movesBox(top,lacquer,-1.04,.72,0,.34,.1,1.46);
 for(let n=0;n<24;n++)movesBox(top,ivory,-1.09,.785,-.66+n*.0575,.24,.035,.052);
 for(let n=0;n<23;n++)if(![2,6].includes(n%7))movesBox(top,lacquer,-1.04,.815,-.632+n*.0575,.15,.045,.03);
 for(const z of [-.7,.7])movesBox(top,lacquer,-1.02,.82,z,.34,.14,.07);
 g.userData={top,legs:[]};
 for(const [x,z] of [[-.75,-.58],[-.75,.58],[.75,-.35]]){
  const leg=new T.Group();leg.position.set(x,.68,z);g.add(leg);g.userData.legs.push(leg);
  movesCyl(leg,lacquer,0,-.3,0,.075,.045,.6,10);movesBall(leg,gold,0,-.63,0,.052);
 }
 return g;
}
// Ribbed reinforcing bar along +y, length 1: two longitudinal ridges and slanted ribs.
function movesRebarGeo(radius,length){
 const rows=Math.round(length*110),n=20,P=[],I=[];
 for(let j=0;j<=rows;j++){
  const y=j/rows*length;
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2,phase=(y*13+a/(Math.PI*2)*.9*(Math.sin(a)>0?1:-1))%1;
   const rib=Math.abs(phase)<.3||Math.abs(phase)>.92?1.3:1,ridge=Math.abs(Math.cos(a))>.96?1.34:1,cap=Math.min(1,Math.min(y,length-y)/.04+.7);
   const r=radius*Math.max(rib,ridge)*cap;
   P.push(Math.cos(a)*r,y,Math.sin(a)*r);
   if(j&&i<n){const q=j*(n+1)+i;I.push(q,q+1,q-n-1,q+1,q-n,q-n-1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
 const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose();return flat;
}
// Original ally «Комета»: graphite suit, white helmet with a dark visor and a gold stripe, gold comet on the chest, white cape.
// On WebGL he is built on the same human body as the heroes.
function movesAlly(){
 if(!renderer.isWebGLRenderer)return movesAllyFigure();
 const root=new T.Group(),spin=new T.Group(),inner=new T.Group();root.add(spin);spin.position.y=1;spin.add(inner);inner.position.y=-.98;
 bindMark(inner,[],0);
 const actor=actors.get(inner),geo=actor.model.geometry;geo.groups[3].count=Math.min(geo.groups[3].count,actor.solid-geo.groups[3].start); // no loose-hair cards
 const pos=geo.attributes.position,col=geo.attributes.color,J=actor.joints,head=J.head.rest;
 const std=(color,extra={})=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.55,metalness:.12,...extra});
 actor.model.material=[std(0x2b3442),std(0x222a36),std(0xe0a52e,{metalness:.45,roughness:.4}),std(0xffffff,{vertexColors:true})];
 const suit=new T.Color(0x2b3442),glove=new T.Color(0xc98c1f),index=geo.index.array,used=new Set();
 for(let k=geo.groups[3].start;k<geo.groups[3].start+geo.groups[3].count;k++)used.add(index[k]);
 for(const n of used){const arm=Math.abs(pos.getX(n))>.18,c=arm&&pos.getY(n)<1.1?glove:suit;col.setXYZ(n,c.r,c.g,c.b)}
 actor.shade.userData.shared=true;
 const on=(bone,object,x,y,z)=>{const b=J[bone];object.position.set(x-b.rest.x,y-b.rest.y,z-b.rest.z);b.add(object);return object};
 const white=movesMat(0xf3f1ea,{metalness:.15,roughness:.25}),gold=movesMat(0xe5ab33,{metalness:.7,roughness:.28}),visor=movesMat(0x0c1118,{metalness:.8,roughness:.08}),dark=movesMat(0x1b222c,{roughness:.6}),cloth=movesMat(0xf3f1ea,{side:T.DoubleSide,roughness:.85});
 // helmet: covers the whole head, sized from it
 let lo=9,hi=0,fz=-9,bz=9,wx=0;for(const n of used){const y=pos.getY(n);if(y<head.y-.01||Math.abs(pos.getX(n))>.16)continue;hi=Math.max(hi,y);fz=Math.max(fz,pos.getZ(n));bz=Math.min(bz,pos.getZ(n));wx=Math.max(wx,Math.abs(pos.getX(n)))}
 const helmet=new T.Group(),cy=(hi+head.y-.03)/2,cz=(fz+bz)/2,ry=(hi-head.y+.03)/2+.035,rx=wx+.03,rz=(fz-bz)/2+.03;
 movesBall(helmet,white,0,0,0,1,rx,ry,rz);
 const glass=movesPart(helmet,new T.SphereGeometry(1,28,14,Math.PI*.17,Math.PI*.66,Math.PI*.33,Math.PI*.3),visor,0,0,0);glass.scale.set(rx*1.035,ry*1.03,rz*1.045);
 const rim=movesPart(helmet,new T.TorusGeometry(1,.03,8,40),gold,0,0,0,0,Math.PI/2);rim.scale.set(rz*1.03,ry*1.03,rx*1.5);
 for(const s of [-1,1])movesCyl(helmet,gold,s*rx*.98,-.01,-.01,.034,.034,.03,18,0,0,Math.PI/2);
 on('head',helmet,0,cy,cz);
 movesPart(on('neck',new T.Group(),0,head.y-.03,cz-.02),new T.CylinderGeometry(.075,.105,.13,18),dark,0,0,0);
 // chest emblem: a comet with three tails; surface depth measured on the shirt
 const depth=(y,x=0)=>{let z=0;for(let n=0;n<pos.count;n++)if(Math.abs(pos.getY(n)-y)<.03&&Math.abs(pos.getX(n)-x)<.03)z=Math.max(z,pos.getZ(n));return z};
 const badge=new T.Group(),ez=depth(1.4)+.012;movesBall(badge,gold,.035,-.035,0,.042,1,1,.4);
 for(const [k,l] of [[0,.2],[1,.15],[-1,.15]]){const q=new T.Shape();q.moveTo(0,-.013);q.lineTo(l,0);q.lineTo(0,.013);const m=movesPart(badge,new T.ShapeGeometry(q),gold,.02+k*.018,-.02+k*.018,.004,0,0,Math.PI*.75);m.material=gold}
 on('chest',badge,0,1.4,ez);badge.rotation.x=-.12;
 const belt=on('hips',new T.Mesh(new T.TorusGeometry(.172,.02,8,32),gold),0,1.02,0);belt.rotation.x=Math.PI/2;belt.scale.set(1.04,.8,1.3);
 // cape: a chain of cloth panels that widens towards the hem
 const tail=on('chest',new T.Group(),0,1.55,depth(1.5)*-.55-.06),scarf=[];let parent=tail;
 for(let n=0;n<7;n++){
  const seg=new T.Group();seg.position.y=n?-.14:0;parent.add(seg);parent=seg;const a=.15+n*.022,b=a+.022;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-a,0,0,-b,-.145,0,b,-.145,0,a,0,0],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  seg.add(new T.Mesh(g,cloth));if(n===6)movesBox(seg,gold,0,-.14,0,b*2,.02,.006);scarf.push(seg);
 }
 for(const s of [-1,1])movesBall(tail,gold,s*.15,.02,.05,.026);
 root.userData={spin,scarf,cape:true,joints:J,head:J.head};
 return root;
}
function movesAllyFigure(){
 const root=new T.Group(),spin=new T.Group();root.add(spin);spin.position.y=1;
 const lime=movesMat(0xb6d93a),violet=movesMat(0x5b3a8c),skin=movesMat(0xc98d63),orange=movesMat(0xff8a1c),teal=movesMat(0x12a8a0,{side:T.DoubleSide}),
  brass=movesMat(0xb98a35,{metalness:.7,roughness:.35}),dark=movesMat(0x2c2430),cream=movesMat(0xf2e2bd);
 const u={limbs:{},scarf:[]};
 movesCyl(spin,lime,0,.28,0,.21,.15,.52,12);movesBall(spin,lime,0,.52,0,.21,1,.6,.8);
 movesCyl(spin,cream,0,.02,0,.165,.165,.1,14);movesBall(spin,violet,0,-.05,0,.17,1,.75,.85);
 movesBox(spin,dark,0,.3,.17,.05,.5,.02,0,0,.55);
 const head=new T.Group();head.position.set(0,.78,0);spin.add(head);u.head=head;
 movesBall(head,skin,0,0,0,.15,1,1.08,1);
 for(const x of [-.062,.062]){movesPart(head,new T.TorusGeometry(.042,.011,8,18),brass,x,.02,.143);movesBall(head,dark,x,.02,.138,.028,1,1,.4)}
 movesBox(head,brass,0,.02,.147,.045,.012,.012);movesBox(head,dark,0,-.06,.14,.08,.014,.02);
 for(let n=0;n<6;n++)movesPart(head,new T.ConeGeometry(.045,.2+.05*Math.sin(n*1.1),8),orange,0,.17+.02*Math.sin(n*.6),.09-n*.05,-.15-n*.17);
 let parent=spin;
 for(let n=0;n<6;n++){
  const seg=new T.Group();seg.position.set(0,n?0:.58,n?-.19:-.12);parent.add(seg);parent=seg;
  movesBox(seg,teal,0,0,-.095,.17-n*.012,.028,.2);u.scarf.push(seg);
 }
 movesPart(spin,new T.TorusGeometry(.13,.045,8,20),teal,0,.6,0,Math.PI/2);
 for(const s of [-1,1]){
  const arm=new T.Group();arm.position.set(s*.25,.48,0);spin.add(arm);
  movesCyl(arm,skin,0,-.15,0,.052,.045,.3,10);
  const elbow=new T.Group();elbow.position.y=-.31;arm.add(elbow);
  movesCyl(elbow,cream,0,-.13,0,.05,.045,.28,10);movesBall(elbow,dark,0,-.29,0,.06);
  const leg=new T.Group();leg.position.set(s*.1,-.08,0);spin.add(leg);
  movesCyl(leg,violet,0,-.22,0,.12,.085,.46,12);
  const knee=new T.Group();knee.position.y=-.45;leg.add(knee);
  movesCyl(knee,violet,0,-.17,0,.1,.055,.36,12);movesCyl(knee,cream,0,-.38,0,.058,.05,.14,10);movesBox(knee,dark,0,-.47,.06,.1,.08,.24);
  u.limbs[s]={arm,elbow,leg,knee};
 }
 root.userData=Object.assign(u,{spin});return root;
}

/* ---------- super scripts ---------- */
const movesScripts={
// Марк: his clothes crumple, a wave passes on, and the opponent creases up like a sheet of paper.
crumple:{length:5,impact:2.35,
 start(c){
  c.mine=movesSkin(c.i);c.theirs=movesSkin(1-c.i);c.skins.push(c.mine,c.theirs);
  c.rings=[0,1,2].map(()=>{const m=movesProp(c,new T.Mesh(new T.TorusGeometry(.55,.022,6,40),new T.MeshBasicMaterial({color:0xfdf8e8,transparent:true,opacity:.85,depthWrite:false})));m.visible=false;return m});
 },
 update(c){
  const t=c.t,{p,o}=c,z=movesZ;
  const mine=movesEase(.45,1.5,t)*(1-movesEase(3.9,4.8,t));
  // only the shirt and trousers wrinkle on Mark himself
  c.mine?.parts.forEach((u,n)=>{u.mvCrumple.value=n<2?mine:0;u.mvTime.value=t});
  const theirs=movesEase(2.3,2.55,t)*(1-movesEase(3.9,4.8,t));
  c.theirs?.parts.forEach(u=>{u.mvPaper.value=.5;u.mvCrumple.value=theirs;u.mvTime.value=t>2.55&&t<3.8?t*1.3:0});
  movesAt(c,.45,'r1',()=>movesSfx.rustle(0,1.15));
  movesAt(c,1.6,'r2',()=>{movesSfx.rustle(0,.75,.1);movesNoise(0,.75,.2,300,1.2,'bandpass',2600)});
  movesAt(c,2.35,'hit',()=>{movesImpact(c);movesSfx.rustle(0,1.1,.24);movesSfx.thud();duel.shake=.2;movesPuff(c.vx,1.1,z,'feather',26,1.8,.05,2.5,.9)});
  movesAt(c,3.9,'smooth',()=>movesSfx.rustle(0,.6,.1));
  c.rings.forEach((r,n)=>{
   const k=(t-1.55-n*.16)/.72;r.visible=k>0&&k<1;
   if(r.visible){r.position.set(mix(c.ax,c.vx,k),1.15,z);r.rotation.set(0,Math.PI/2,k*4+n);r.scale.set(.55+k*.9,.8+k*.9+Math.sin(k*30)*.08,1)}
  });
  if(t>.45){
   p.target=movesPose(t<1.6?{sx:.25,hx:.45,aR:-.6,eR:-1.7,aL:-.6,eL:-1.7,in:.65,gR:0,gL:-.25,kR:.2,kL:.2,sz:.05*Math.sin(t*34)*mine}
    :t<3.9?{aR:-1.55,eR:-.12,aL:-1.55,eL:-.12,sx:.18,in:.2,gR:.3,kR:.3,gL:-.7,kL:.6}:movesRelaxed);
   o.target=c.guardPose?movesP.block:movesStance;
  }
  if(t>=2.35){
   const age=t-2.35,out=movesEase(3.9,4.8,t),weak=c.guarded?.55:1;
   const squash=(1-out)*weak*(.3+.1*Math.sin(age*13)*Math.exp(-age*1.2));
   o.view={x:c.vx+Math.sin(age*9)*.03*(1-out),tall:1-squash,wide:1+squash*.45+.09*Math.sin(age*17)*(1-out),deep:1+squash*.2-.12*Math.cos(age*15)*(1-out),roll:Math.sin(age*7.5)*.13*(1-out)};
   o.target=movesPose({sx:.45*(1-out),sy:.3*Math.sin(age*5),sz:.22*Math.sin(age*6.5),hx:.3,hz:.45*Math.sin(age*8),aR:-.7,aRz:.55,eR:-1.9,aL:-.1,aLz:.7,eL:-2.1,gR:-.3,kR:.9,gL:-.6,kL:1.0,in:.2});
  }
  if(t<1.55)movesShot([c.ax+c.dir*1.35,1.42,z+movesFit(2.75,1.25)],[c.ax+c.dir*.05,1.12,z],40,!c.done.has('cam'));
  else if(t<2.3)movesShot([c.mid,1.45,z+movesFit(4.5,3.4)],[c.mid,1.08,z],44);
  else if(t<3.9)movesShot([c.vx-c.dir*1.15,1.35,z+movesFit(2.9,1.6)],[c.vx,.92,z],42);
  else movesFront(c);
  c.done.add('cam');
 }
},
// Пол: a blue right-hand-drive hybrid wagon drives in.
car:{length:4.8,impact:2.15,
 start(c){
  c.car=movesProp(c,movesBuildCar());if(c.car.userData.dummy)c.car.userData.dummy.visible=!actors.get(c.i?echoBody:body);c.car.position.set(c.vx-c.dir*14,movesGround,movesZ);c.car.rotation.y=c.dir*Math.PI/2;
  c.endVictim=c.mid+c.dir*1.1;c.lying=true;c.endHero=c.ax;
 },
 update(c){
  const t=c.t,{p,o,car,dir}=c,z=movesZ;
  // approach, short stop to honk, then accelerate through
  let x;
  if(t<1.25)x=mix(c.vx-dir*11,c.vx-dir*3.6,1-(1-movesEase(.3,1.25,t))**2);
  else if(t<1.65)x=c.vx-dir*3.6;
  else x=c.vx-dir*3.6+dir*(t-1.65)**1.7*22.5*.34;
  if(t>3.1)x=c.vx+dir*11;
  car.position.x=x;car.visible=t<3.1;
  const rolled=(x-car.userData.last||0)*dir;car.userData.last=x;
  for(const w of car.userData.wheels)w.rotation.x+=rolled/.36||0;
  car.position.y=movesGround+(t>2.15&&t<2.5?Math.abs(Math.sin((t-2.15)*26))*.07:0);
  movesAt(c,.3,'engine',()=>{movesNote(70,0,1.5,.14,'sawtooth',150);movesNote(420,0,1.1,.035,'sine',760)});
  movesAt(c,1.3,'horn',()=>{for(const at of [0,.2]){movesNote(392,at,.14,.16,'square');movesNote(494,at,.14,.12,'square')}});
  movesAt(c,1.66,'go',()=>{movesNote(90,0,1.3,.2,'sawtooth',330);movesPuff(x-dir*2,.15,z,'dust',14,1,.09,.4,.8)});
  if(t>1.7&&t<2.9&&Math.random()<.6)movesPuff(x-dir*2.1,.14,z,'dust',2,.6,.07,.3,.55);
  movesAt(c,2.15,'hit',()=>{movesImpact(c);movesSfx.thud();movesSfx.clang(.02);movesNote(900,0,.5,.12,'sine',120);duel.shake=.35;movesPuff(c.vx,1,z,'spark',18,3,.03,5,.45);movesPuff(c.vx,.2,z,'dust',20,2,.09,1,.7)});
  if(t>.45){
   // the hero himself is at the wheel until the car has passed
   if(t<3.05&&actors.get(c.i?echoBody:body)){
    car.updateMatrixWorld(true);
    p.view={seat:car.userData.seat.clone().applyMatrix4(car.matrixWorld),yaw:dir*Math.PI/2,shadow:false};
    p.target=movesPose({sx:-.04,aR:-.62,eR:-.8,aL:-.62,eL:-.8,aRz:-.03,aLz:-.03,gR:-1.5,gL:-1.5,kR:.6,kL:.6,in:.2});p.rate=60;
    movesDraw(p,c.i,0);
   }else{p.view={x:c.ax};p.target=movesPose(t<3.3?movesRelaxed:movesP.win);p.rate=14}
   o.target=c.guardPose?movesP.block:movesPose(t<1.2?movesStance:{sx:-.2,hx:-.2,aR:-1.5,eR:-.7,aL:-1.3,eL:-.9,gR:.3,gL:-.4,kR:.6,kL:.5});
  }
  if(t>=2.15){
   const age=t-2.15,weak=c.guarded;
   if(!weak){
    // tossed over the roof, lands flat and springs back to shape
    const air=Math.min(1,age/1.0),flat=age>1?(1-movesEase(2.0,2.6,age)):0;
    o.view={x:mix(c.vx,c.endVictim,air),y:Math.sin(Math.PI*air)*2.1,roll:dir*-air*Math.PI*4,fall:movesEase(.65,1,air),deep:1-.78*flat,wide:1+.28*flat,tall:1+.06*flat,stars:age>1.2};
    movesAt(c,3.15,'land',()=>{movesSfx.thud();movesPuff(c.endVictim,.15,z,'dust',16,1.5,.08,1,.6);duel.shake=.15});
   }else{
    const slide=movesEase(0,.6,age);
    o.view={x:mix(c.vx,c.endVictim,slide),y:Math.sin(Math.PI*Math.min(1,age/.7))*.7,fall:movesEase(.2,.7,age),stars:age>1};
   }
   o.target=movesP.down;
  }
  // front three-quarter view: the driver and the wheel are on the car's right
  if(t<1.66)movesShot([x+dir*5.3,2.0,z+movesFit(3.7,3)],[x+dir*.3,1.0,z],42,!c.done.has('cam'));
  else if(t<3.0)movesShot([c.mid,1.7,z+movesFit(6.2,4.6)],[c.mid,1.15,z],48);
  else movesShot([c.endVictim-dir*.7,1.9,z+movesFit(3.7,2.6)],[c.endVictim,.45,z],44);
  c.done.add('cam');
 }
},
// Сергей: a grand piano drops in, then he plays Für Elise on it.
piano:{length:5.9,impact:1.3,
 start(c){
  c.px=T.MathUtils.clamp(c.mid+c.dir*.55,-1.2,1.2);
  c.piano=movesProp(c,movesPiano());c.piano.rotation.y=c.dir>0?0:Math.PI;c.piano.position.set(c.px,9,movesZ);
  c.stool=movesProp(c,new T.Group());const wood=movesMat(0x4a1f16),velvet=movesMat(0x8e1f2c,{roughness:.9});
  movesBox(c.stool,velvet,0,.4,0,.42,.1,.62);for(const x of [-.15,.15])for(const z of [-.25,.25])movesCyl(c.stool,wood,x,.18,z,.035,.025,.36,8);
  c.stool.visible=false;
  c.mark=movesProp(c,new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false})));
  c.mark.rotation.x=-Math.PI/2;c.mark.position.set(c.px,.12,movesZ);
  c.notes=Array.from({length:9},(_,n)=>{const g=movesProp(c,movesGlyph(n%2?'♪':'♫',['#ffd66b','#8fe8ff','#ffa3c4'][n%3]));g.visible=false;return g});
  c.lying=true;c.endVictim=c.px+c.dir*.55;c.endHero=c.px-c.dir*1.6;
 },
 update(c){
  const t=c.t,{p,o,piano,dir}=c,z=movesZ,px=c.px,seat=px-dir*1.5;
  const fallK=Math.min(1,Math.max(0,(t-.65)/.65));
  const crash=t-1.3,gone=movesEase(5.2,5.7,t);
  piano.position.y=movesGround+(1-fallK*fallK)*7+(crash>0?Math.abs(Math.sin(crash*14))*.16*Math.exp(-crash*5):0)+gone*7;
  piano.visible=t>.6;
  // legs splay and the case settles low on impact
  const splay=movesEase(1.28,1.4,t);
  piano.userData.top.position.y=-.3*splay;
  piano.userData.legs.forEach((leg,n)=>{leg.position.y=.68-.3*splay;leg.scale.y=1-.44*splay;leg.rotation.z=(n<2?-.3:.3)*splay;leg.rotation.x=(n?-.25:.25)*splay});
  c.mark.visible=t>.3&&t<1.3;c.mark.scale.setScalar(.2+1.1*fallK);
  movesAt(c,.62,'whistle',()=>movesNote(1500,0,.68,.12,'sine',300));
  movesAt(c,1.3,'hit',()=>{movesImpact(c);movesSfx.thud();for(const m of [28,29,34,35,40,46,47])movesSfx.piano(m,Math.random()*.03,1.3,.16);duel.shake=.45;movesPuff(px,.2,z,'dust',34,2.4,.11,.8,.9);movesPuff(px,.8,z,'spark',14,3,.03,5,.4)});
  if(t>.45){
   o.target=c.guardPose?movesP.block:movesPose(t<.8?movesStance:{sx:-.25,hx:-.6,aR:-2.7,eR:-.5,aL:-2.7,eL:-.5,gR:.1,kR:.3,gL:-.4,kL:.4});
   p.target=movesPose(t<1.3?{aR:-2.6,aRz:.3,eR:-.2,hx:-.35,aL:-.4,eL:-1,gR:.05,kR:.1,gL:-.3,kL:.2}:movesRelaxed);
  }
  if(t>=1.3){
   // flat under the piano, head sticking out past the tail
   const up=movesEase(5.25,5.8,t);
   o.view={x:px-dir*.6,fall:1,deep:mix(c.guarded?.6:.36,1,up),wide:1.08,yaw:-dir*Math.PI/2,stars:t<2.2||t>4.9,shadow:false};
   o.target=movesPose(Object.assign({},movesP.down,{aRz:1.3,aLz:1.3,hz:.2*Math.sin(t*3),gRz:.3,gLz:.3}));
  }
  if(t>=1.85){
   // walk to the stool and play
   const walk=movesEase(1.85,2.35,t),step=Math.sin(t*16)*(1-walk)*.6;
   const sit=movesEase(2.3,2.6,t)*(1-movesEase(5.25,5.6,t));
   c.stool.visible=t>2.0&&t<5.5;c.stool.position.set(seat,movesGround,z);
   p.view={x:mix(c.ax,seat,walk),y:sit*-.07,yaw:dir*Math.PI/2};
   const beat=t*14;
   p.target=sit>.4?movesPose({sx:.16+.06*Math.sin(t*3.3),sz:.07*Math.sin(t*2.2),hx:.12+.14*Math.sin(t*3.3),hz:.12*Math.sin(t*2.2),in:.14,
     aR:-.62+.09*Math.max(0,Math.sin(beat)),eR:-1.05-.2*Math.max(0,Math.sin(beat)),aL:-.62+.09*Math.max(0,Math.sin(beat+2.3)),eL:-1.05-.2*Math.max(0,Math.sin(beat+2.3)),gR:-1.52,gL:-1.52,kR:1.5,kL:1.5})
    :movesPose(Object.assign({},movesRelaxed,{gR:step,gL:-step}));
   p.rate=sit>.4?30:14;
  }
  movesAt(c,2.55,'music',()=>{for(const [m,at,len] of movesElise)movesSfx.piano(m,at*.092,(len||1)>1?.9:.55,m<60?.09:.17)});
  c.notes.forEach((g,n)=>{
   const age=(t-2.6-n*.27)%2.4;g.visible=t>2.6+n*.27&&t<5.2;
   if(g.visible){g.position.set(px-dir*.8+dir*age*.55+Math.sin(age*4+n)*.18,1.05+age*.75,z+.5-(n%3)*.3);g.rotation.z=Math.sin(age*5+n)*.3;g.scale.setScalar(Math.min(1,age*4))}
  });
  if(t<1.55)movesShot([c.mid,1.7,z+movesFit(5.3,3.6)],[px-dir*.3,1.25,z],46,!c.done.has('cam'));
  else if(t<4.2)movesShot([px-dir*.95+dir*(t-1.55)*.12,1.85,z+movesFit(3.9,3.3)],[px-dir*.35,.78,z],43);
  else if(t<5.2)movesShot([seat+dir*.7,1.55,z+movesFit(2.7,2.4)],[seat+dir*.55,1.0,z],42);
  else movesFront(c);
  c.done.add('cam');
 }
},
// Кэрюссо: a lullaby, the opponent dozes off standing, a soft pillow finishes it.
sleep:{length:4.7,impact:2.2,
 start(c){
  c.zs=Array.from({length:5},()=>{const g=movesProp(c,movesGlyph('Z','#bfe6ff'));g.visible=false;return g});
  c.notes=Array.from({length:6},(_,n)=>{const g=movesProp(c,movesGlyph(n%2?'♪':'♫','#d9c2ff'));g.visible=false;return g});
  const pillow=movesProp(c,new T.Group()),cloth=movesMat(0xfdfcf6,{roughness:.95}),stripe=movesMat(0x9bb8e8,{roughness:.95});
  const geo=new T.SphereGeometry(1,28,20),a=geo.attributes.position;
  for(let n=0;n<a.count;n++){const v=[a.getX(n),a.getY(n),a.getZ(n)].map(q=>Math.sign(q)*Math.abs(q)**.3),ear=1+.3*(v[0]*v[1])**4;a.setXYZ(n,v[0]*.44*ear*(1-.14*(1-v[1]*v[1])*v[0]*v[0]),v[1]*.26*ear*(1-.22*(1-v[0]*v[0])*v[1]*v[1]),v[2]*.13*(1.15-.9*Math.max(v[0]**4,v[1]**4)))}
  geo.computeVertexNormals();movesPart(pillow,geo,cloth,0,0,0);for(const x of [-.2,0,.2])movesBox(pillow,stripe,x,0,0,.035,.4,.272);
  pillow.visible=false;c.pillow=pillow;c.swings=[2.2,2.42,2.62,2.8,2.97,3.13,3.5];c.lying=true;c.endVictim=c.vx;c.endHero=c.vx-c.dir*.95;
 },
 update(c){
  const t=c.t,{p,o,dir,pillow}=c,z=movesZ;
  // Brahms, «Колыбельная» (public domain)
  movesAt(c,.4,'song',()=>{for(const [m,at,len] of [[64,0,.22],[64,.25,.22],[67,.5,.6],[64,1.15,.22],[64,1.4,.22],[67,1.65,.6],[64,2.3,.2],[67,2.5,.2],[72,2.7,.4],[71,3.1,.5]]){movesSfx.piano(m+12,at*.5,len+.55,.1);movesNote(440*2**((m-69)/12),at*.5,len+.2,.05)}});
  const sleepy=movesEase(.7,1.5,t);
  if(t>.45){
   const wave=Math.sin(t*3.4);
   p.target=movesPose({sx:.05,aR:-1.35+.3*wave,aRz:.35+.3*Math.cos(t*3.4),eR:-.55,aL:-1.35-.3*wave,aLz:.35-.3*Math.cos(t*3.4),eL:-.55,in:0,hz:.12*wave,gR:.05,kR:.1,gL:-.3,kL:.2});
   const sway=Math.sin(t*2.6);
   o.target=movesPose({sx:.1+.3*sleepy+.1*sway*sleepy,sz:.1*sway*sleepy,hx:.7*sleepy,hz:.35*sleepy*Math.sin(t*1.7),aR:mix(-.69,.05,sleepy),eR:mix(-1.64,-.12,sleepy),aL:mix(-.39,.05,sleepy),eL:mix(-1.64,-.12,sleepy),gR:mix(.11,-.06,sleepy),kR:mix(.41,.22,sleepy),gL:mix(-.57,-.14,sleepy),kL:mix(.41,.24,sleepy),in:mix(.35,.03,sleepy)});
   o.rate=6;
   if(c.guardPose&&t<1.6)o.target=movesP.block;
  }
  o.view={x:c.vx,roll:Math.sin(t*2.6)*.07*sleepy};
  c.notes.forEach((g,n)=>{
   const k=(t-.45-n*.14)/.8;g.visible=k>0&&k<1;
   if(g.visible){g.position.set(mix(c.ax+dir*.3,c.vx,k),1.6+Math.sin(k*9+n)*.18,z+.35);g.rotation.z=Math.sin(k*8+n)*.3}
  });
  c.zs.forEach((g,n)=>{
   const age=(t-1.1-n*.2)%1.1;g.visible=t>1.1+n*.2&&(t<2.2||t>3.9);
   if(g.visible){
    const lay=t>3.5?1:0;
    g.position.set(c.vx+dir*(.1+age*.3+lay*1.3),mix(1.85,.55,lay)+age*.6,z+.3);g.scale.setScalar(.45+age*.6);g.rotation.z=-.25+Math.sin(age*5)*.15;
   }
  });
  // a flurry of quick pillow swings from both sides, then one big swing from above
  const S=c.swings,last=S.length-1;
  if(t>1.45){
   const near=movesEase(1.45,1.9,t),away=movesEase(3.9,4.4,t),hx=mix(c.ax,c.endHero,near)-dir*.25*away;
   p.view={x:hx,yaw:dir*1.38};
   // sweep runs -1..1 and changes side at every hit
   let n=S.findIndex(at=>t<at+.03);if(n<0)n=last;
   const from=n?S[n-1]+.03:1.9,k=movesEase(from,S[n],t),side=n%2?-1:1,big=n===last,sweep=big?0:side*(1-2*k),drop=big?movesEase(3.3,3.5,t):0,wind=big?movesEase(3.13,3.3,t):0;
   const step=Math.sin(t*18)*(1-near)*.6;
   p.target=movesPose(t<1.9?{aR:-1.7,aL:-1.7,eR:-1.1,eL:-1.1,gR:step,gL:-step,in:.45}:t<3.75?{aR:big?mix(-2.9,-1.1,drop):-1.5,aL:big?mix(-2.9,-1.1,drop):-1.5,eR:-.35,eL:-.35,sx:big?mix(-.25,.45,drop):.16,sy:sweep*.75,hz:-sweep*.15,gR:.3,kR:.3,gL:-.6,kL:.5,in:.45}:movesP.win);
   p.rate=t>1.9?34:12;
   pillow.visible=t<3.85;
   const reach=mix(.35,.88,near)+(big?-.35*wind+.35*drop:0);
   pillow.position.set(hx+dir*reach,big?mix(mix(1.5,2.35,wind),1.35,drop):1.55+.12*Math.cos(sweep*3),z+.12+sweep*.62);
   pillow.rotation.set(0,dir*sweep*1.1,dir*(big?mix(1.2,-.7,drop):.2*side));
  }
  S.forEach((at,n)=>{
   movesAt(c,at-.1,'swing'+n,()=>movesNoise(0,.12,.22,500,1,'bandpass',1700));
   movesAt(c,at,'hit'+n,()=>{const big=n===last;movesNoise(0,big?.3:.12,big?.5:.36,big?500:700,.6,'lowpass');movesNote(big?90:170,0,big?.3:.1,big?.4:.22,'sine',45);
    duel.shake=big?.3:.09;movesPuff(c.vx-dir*.1,1.55,z+.1,'feather',big?60:9,big?2.4:1.7,.06,1.8,big?1.6:.9);if(big)movesSfx.thud();if(!n)movesImpact(c)});
  });
  if(t>=S[0]&&t<S[last]){
   let kick=0,count=0;for(const at of S)if(t>=at){kick=Math.exp(-(t-at)*12);count++}
   const w=count%2?1:-1;o.view={x:c.vx+dir*kick*.07,roll:w*kick*.16};
   o.target=movesPose({sx:.25,sz:w*kick*.35,hx:.45,hy:w*kick*.7,hz:w*kick*.5,aR:.05,eR:-.15,aL:.05,eL:-.15,gR:-.06,kR:.25,gL:-.14,kL:.25,in:.03});o.rate=32;
  }
  if(t>=S[last]){
   const down=movesEase(3.53,3.9,t);
   o.view={x:c.vx,fall:down,stars:false};
   o.target=movesPose(Object.assign({},movesP.down,{aR:-.2,aRz:.5,hz:.4}));o.rate=10;
  }
  movesAt(c,3.88,'land',()=>{movesSfx.thud();movesPuff(c.vx+dir*.8,.15,z,'dust',12,1.2,.07,1,.6)});
  movesAt(c,3.95,'snore',()=>{for(const at of [0,.42]){movesNoise(at,.3,.16,180,2,'bandpass',320);movesNote(70,at,.3,.08,'sawtooth',95)}});
  if(t<1.5)movesShot([c.vx-dir*(1.7-movesEase(.45,1.5,t)*.9),1.6,z+movesFit(mix(4.2,3.1,movesEase(.45,1.5,t)),mix(3.3,1.8,movesEase(.45,1.5,t)))],[c.vx-dir*(.95-movesEase(.45,1.5,t)*.7),1.3,z],42,!c.done.has('cam'));
  else if(t<3.6)movesShot([c.mid+dir*.25,1.55,z+movesFit(3.9,2.7)],[c.vx-dir*.45,1.25,z],43);
  else movesShot([c.vx,2.0,z+movesFit(3.9,3)],[c.vx+dir*.3,.6,z],44);
  c.done.add('cam');
 }
},
// Сэм: turns to ribbed reinforcing steel, grows long rebar arms and pummels.
rebar:{length:5.3,impact:2.0,
 start(c){
  c.skin=movesSkin(c.i);c.skins.push(c.skin);
  const steel=movesMat(0x4a5566,{metalness:.55,roughness:.42,emissive:0x0c1016}),tip=movesMat(0x39414f,{metalness:.65,roughness:.4,emissive:0x07090d});
  c.arms=[-1,1].map(s=>{
   const upper=movesProp(c,new T.Mesh(movesRebarGeo(.064,1),steel)),fore=movesProp(c,new T.Mesh(movesRebarGeo(.08,1),steel)),
    joint=movesProp(c,new T.Mesh(new T.IcosahedronGeometry(.105,0),steel)),fist=movesProp(c,new T.Group()),base=movesProp(c,new T.Mesh(new T.IcosahedronGeometry(.095,1),steel));
   movesPart(fist,movesRebarGeo(.13,.28),steel,0,-.14,0);for(const x of [-.07,0,.07])movesPart(fist,movesRebarGeo(.026,.13),tip,x,.12,0);
   for(const o of [upper,fore,joint,fist,base])o.visible=false;
   return {s,upper,fore,joint,fist,base,reach:new T.Vector3()};
  });
  c.punches=[2.0,2.3,2.58,2.84,3.08,3.32,3.54,3.95];
  c.lying=true;c.endVictim=c.vx+c.dir*.2;
 },
 update(c,dt){
  const t=c.t,{p,o,dir}=c,z=movesZ;
  const steel=movesEase(.5,1.0,t)*(1-movesEase(4.55,5.1,t)),grow=movesEase(1.05,1.75,t)*(1-movesEase(4.45,5.0,t));
  c.skin?.parts.forEach(u=>{u.mvSteel.value=steel;u.mvArms.value=grow>.02?1:0});
  movesAt(c,.5,'forge',()=>{movesNote(80,0,1.2,.16,'sawtooth',220);movesSfx.clang(.45);movesSfx.clang(.75);movesSfx.clang(1.1)});
  if(t>.5&&t<1.5&&Math.random()<.7)movesPuff(c.ax,.4+Math.random()*1.3,z+.2,'spark',3,1.4,.018,4,.3);
  c.punches.forEach((at,n)=>movesAt(c,at,'punch'+n,()=>{
   const last=n===c.punches.length-1;
   movesSfx.clang();movesSfx.hit(last?1.4:.8);duel.shake=last?.35:.11;
   movesPuff(c.vx-dir*.25,n%2?1.45:1.05,z+.25,'spark',last?20:8,last?3.4:2,.022,5,.3);
   if(n===0)movesImpact(c);
   if(last)movesPuff(c.vx,.3,z,'dust',16,1.6,.08,1,.6);
  }));
  if(t>.45){
   p.view={x:c.ax};
   p.target=movesPose(t<1.9?{sx:-.14,hx:-.15,aR:-.3,aRz:.8,eR:-1.4,aL:-.3,aLz:.8,eL:-1.4,gR:.1,gRz:.08,kR:.25,gL:-.35,gLz:.08,kL:.3,in:0}:t<4.4?{sx:.18,sy:.35*Math.sin(t*12),gR:.3,kR:.35,gL:-.65,kL:.6}:movesRelaxed);
   o.target=c.guardPose&&t<2.3?movesP.block:movesPose(t<1.9?{sx:-.15,hx:-.1,aR:-1,eR:-1.9,aL:-1,eL:-1.9,gR:.35,kR:.5,gL:-.3,kL:.3}:movesStance);
  }
  // shoulders of the hidden arms anchor the rebar ones
  const actor=c.skin?.actor,owner=c.i?echo:mark;owner.updateMatrixWorld(true);
  c.arms.forEach((arm,a)=>{
   const show=grow>.02;
   for(const q of [arm.upper,arm.fore,arm.joint,arm.fist,arm.base])q.visible=show;
   if(!show)return;
   const sh=new T.Vector3(c.ax,1.55,z+arm.s*.25);
   if(actor)actor.joints['arm'+arm.s].getWorldPosition(sh);
   const near=arm.s*(dir>0?-1:1)>0;
   // hand target: guard, or driven into the opponent
   let push=0,height=1.2;
   c.punches.forEach((at,n)=>{const last=n===c.punches.length-1,mine=last||n%2===a;if(!mine)return;const k=last?movesEase(at-.3,at,t)*(1-movesEase(at+.1,at+.35,t)):Math.max(0,1-Math.abs(t-at)/.2);if(k>push){push=k;height=last?1.35:n%4<2?1.5:1.05}});
   const rest=new T.Vector3(c.ax+dir*.95,1.02+.05*Math.sin(t*5+a),z+(near?.55:-.45));
   const strike=new T.Vector3(c.vx-dir*.12,height,z+(near?.16:-.14));
   const wound=new T.Vector3(c.ax+dir*.15,1.45,z+(near?.75:-.65));
   const winding=t>3.6&&t<3.95?Math.sin(Math.PI*movesEase(3.6,3.95,t))*.8:0;
   const goal=rest.lerp(wound,winding).lerp(strike,push*push*(3-2*push));
   const hand=sh.clone().lerp(goal,.12+.88*grow);
   const elbow=sh.clone().lerp(hand,.5);elbow.y-=.34*(1-push)*grow;elbow.z+=(near?.3:-.3)*(1-push)*grow;
   const seg=(mesh,from,to)=>{const v=to.clone().sub(from),l=v.length();mesh.position.copy(from);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());mesh.scale.set(.35+.65*grow,l,.35+.65*grow)};
   seg(arm.upper,sh,elbow);seg(arm.fore,elbow,hand);
   arm.base.position.copy(sh);arm.joint.position.copy(elbow);arm.joint.rotation.x=t*3;
   arm.fist.position.copy(hand);arm.fist.quaternion.copy(arm.fore.quaternion);arm.fist.scale.setScalar(grow);
  });
  if(t>=2.0){
   let kick=0;for(const at of c.punches)if(t>=at)kick=Math.max(kick,Math.exp(-(t-at)*11));
   const count=c.punches.filter(at=>t>=at).length,weak=c.guarded;
   if(t<3.95){o.view={x:c.vx+dir*kick*.14,roll:(count%2?1:-1)*kick*.1};o.target=c.guardPose&&weak?movesP.block:movesPose(Object.assign({},count%2?movesP.hurt:movesP.hurtLow,{hz:(count%2?.3:-.3),sy:(count%2?.4:-.4)}));o.rate=30}
   else{const down=movesEase(3.98,4.4,t);o.view={x:mix(c.vx,c.endVictim,down),fall:down,y:Math.sin(Math.PI*down)*.35,stars:t>4.4};o.target=movesP.down;o.rate=9}
  }
  if(t<1.75)movesShot([c.ax+dir*(1.5),1.4,z+movesFit(mix(2.6,3.6,movesEase(1,1.75,t)),mix(1.4,2.6,movesEase(1,1.75,t)))],[c.ax+dir*.2,1.18,z],42,!c.done.has('cam'));
  else if(t<3.9)movesShot([c.mid+dir*.15+Math.sin(t*2)*.3,1.6,z+movesFit(4.0,3.2)],[c.mid+dir*.15,1.12,z],43);
  else movesFront(c);
  c.done.add('cam');
 }
},
// Тим: calls in the hero «Комета».
ally:{length:5,impact:1.9,
 start(c){
  c.ally=movesProp(c,movesAlly());c.ally.position.set(c.vx,7,movesZ);
  c.kicks=[1.9,2.3,2.68,3.3];c.lying=true;c.endVictim=c.vx+c.dir*.35;
 },
 update(c){
  const t=c.t,{p,o,dir,ally}=c,z=movesZ,u=ally.userData;
  const limb=(s,arm,elbow,leg,knee,spread=.15)=>{const j=u.joints,L=u.limbs?.[s];
   (L?.arm||j['arm'+s]).rotation.set(arm,0,s*spread);(L?.elbow||j['elbow'+s]).rotation.x=elbow;(L?.leg||j['leg'+s]).rotation.set(leg,0,s*.06);(L?.knee||j['knee'+s]).rotation.x=knee;if(j)j['foot'+s].rotation.x=Math.max(-.5,Math.min(.5,-leg-knee))};
  const stand=c.vx-dir*1.05;
  let x=stand,y=0,flip=0,twist=0,visible=t>.7&&t<4.75;
  if(t<1.65){
   // somersaults in over Tim's head
   const k=movesEase(.7,1.65,t);x=mix(c.ax-dir*1.3,stand,k);y=Math.sin(Math.PI*k*.8)*1.15+(1-k)*.5;flip=k*Math.PI*4;
   for(const s of [-1,1])limb(s,-1.2,-1.4,-1.7,2.2);
  }else if(t<3.95){
   let strike=0,n=0;c.kicks.forEach((at,i)=>{const k=Math.max(0,1-Math.abs(t-at)/(i===3?.34:.2));if(k>strike){strike=k;n=i}});
   const e=strike*strike*(3-2*strike),hop=Math.abs(Math.sin((t-1.65)*8))*.07;
   x=stand+dir*.32*e;y=hop+(n===1?.25*e:n===3?.75*e:0);
   for(const s of [-1,1])limb(s,-.8-.2*s,-1.5,-.25*s,.45);
   if(e>0){
    const L=n===1?-1:1;
    if(n===2){twist=Math.PI*2*movesEase(2.48,2.68,t);limb(L,-.3,-.6,-1.55*e,.1,.9*e);limb(-L,-.5,-.8,.1,.35,.8)}
    else if(n===3){flip=-Math.PI*2*movesEase(3.0,3.42,t);for(const s of [-1,1])limb(s,.6,-.4,-2.15*e,.15,.7)}
    else{limb(L,-.2,-.9,-(n===1?2.1:1.65)*e,.08);limb(-L,-1.2,-.6,.25*e,.3)}
   }
  }else if(t<4.25){
   for(const s of [-1,1])limb(s,-2.8,-.1,0,.1,.45);x=stand;
  }else{
   const k=movesEase(4.25,4.75,t);x=stand-dir*k*3;y=k*3.4;flip=-k*Math.PI*3;
   for(const s of [-1,1])limb(s,-1,-1.2,-1.6,2);
  }
  ally.visible=visible;ally.position.set(x,movesGround+y,z+.02);ally.rotation.y=dir*Math.PI/2+twist;
  u.spin.rotation.x=flip;u.head.rotation.x=.06*Math.sin(t*9);
  const blow=t<1.65||t>4.25?.24:.09;
  u.scarf.forEach((s,n)=>{if(u.cape){s.rotation.x=(n?blow*.55:blow+.12)+Math.sin(t*9-n*.8)*.07;s.rotation.z=Math.sin(t*5-n*.5)*.02;return}s.rotation.x=(n?0:.35)+Math.sin(t*13-n*.9)*.22;s.rotation.y=Math.sin(t*8-n*.7)*.18});
  movesAt(c,.5,'whistle',()=>{movesNote(1200,0,.16,.12,'sine',1900);movesNote(1900,.2,.3,.12,'sine',1100)});
  movesAt(c,.75,'flip',()=>{movesNoise(0,.4,.16,500,1,'bandpass',2200);movesNoise(.4,.4,.16,700,1,'bandpass',2600)});
  movesAt(c,1.66,'landing',()=>{movesSfx.thud();movesPuff(stand,.15,z,'dust',12,1.2,.07,1,.55)});
  c.kicks.forEach((at,n)=>movesAt(c,at,'kick'+n,()=>{
   const last=n===3;movesSfx.hit(last?1.5:1);movesNote(500+n*130,0,.09,.1,'square',900+n*130);duel.shake=last?.35:.14;
   movesPuff(c.vx-dir*.2,[1.4,1.6,1.05,1.3][n],z+.25,'spark',last?22:11,last?3.4:2.4,.024,5,.3);
   if(n===0)movesImpact(c);
  }));
  movesAt(c,3.98,'name',()=>movesNote(660,0,.3,.1,'triangle',990));
  if(t>.45){
   p.view={x:c.ax-dir*.3*movesEase(.45,1,t),z:z-.55*movesEase(.45,1,t),yaw:dir*1.0};
   p.target=movesPose(t<1.6?{aR:-2.6,aRz:.25,eR:-.2,aL:-.4,eL:-1.6,gR:.05,kR:.1,gL:-.3,kL:.2}:t<3.9?{aR:-1.2+.5*Math.sin(t*10),eR:-1.3,aL:-.5,eL:-1.6}:movesP.win);
   o.target=c.guardPose&&t<2.1?movesP.block:movesPose(t<1.7?{sx:-.1,hx:-.45,aR:-.8,eR:-1.8,aL:-.6,eL:-1.8}:movesStance);
  }
  if(t>=1.9){
   let kick=0;for(const at of c.kicks)if(t>=at)kick=Math.max(kick,Math.exp(-(t-at)*9));
   const count=c.kicks.filter(at=>t>=at).length;
   if(t<3.3){o.view={x:c.vx+dir*kick*.2,roll:(count%2?1:-1)*kick*.12};o.target=c.guardPose&&c.guarded?movesP.block:movesPose(Object.assign({},count%2?movesP.hurt:movesP.hurtLow,{hz:count%2?.35:-.35}));o.rate=28}
   else{const down=movesEase(3.32,3.95,t);o.view={x:mix(c.vx,c.endVictim,down),fall:movesEase(.1,.9,down),y:Math.sin(Math.PI*down)*.7,stars:t>3.95};o.target=movesP.down;o.rate=10}
  }
  if(t<1.65)movesShot([c.mid,1.75,z+movesFit(5.4,3.8)],[c.mid-dir*.2,1.55,z],47,!c.done.has('cam'));
  else if(t<3.9)movesShot([c.vx-dir*.55+dir*Math.sin(t*2.4)*.35,1.45,z+movesFit(4.0,2.7)],[c.vx-dir*.5,1.34,z],44);
  else movesShot([c.mid,1.6,z+movesFit(4.6,3.6)],[c.mid,1.0,z],44);
  c.done.add('cam');
 }
}
};

/* ---------- test hooks ---------- */
window.__duel={
 norender(on=true){this.keep??=renderer.render;renderer.render=on?()=>{}:this.keep},
 get state(){const d=duel;return d&&{time:d.time,wait:d.wait,end:d.end,done:d.done,clock:d.clock,round:d.round,wins:[...d.wins],
  cine:d.cine&&{kind:d.cine.kind,t:d.cine.t,i:d.cine.i},f:d.f.map(p=>({x:p.x,y:p.y,hp:p.hp,meter:p.meter,kd:p.kd,stun:p.stun,attack:p.attack,guard:p.guard,crouch:p.crouch}))}},
 fill(i=0){if(duel)duel.f[i].meter=100},
 super(i=0){if(!duel)return false;duel.wait=0;const p=duel.f[i];p.meter=100;p.stun=p.kd=0;duel.f[1-i].kd=0;return movesStartSuper(i)},
 freeze(on=true){if(duel)duel.frozen=on},
 advance(seconds){if(!duel)return;for(let n=Math.round(seconds*30);n>0&&duel;n--)movesTick(1/30)},
 set(values){Object.assign(duel,values)},
 fighter(i,values){Object.assign(duel.f[i],values)},
 pick(a,b){picks=[a,b]},
 start(two=true){enterDuel(two)},
 leave(){if(duel)leaveDuel()},
 scene(){return {props:scene.children.length,fx:movesParticles.length,materials:[body,echoBody].map(r=>{const a=r&&actors.get(r);return a&&a.model.material.map(m=>m.uuid)}),
  scales:[mark.scale.toArray(),echo?.scale.toArray()],order:mark.rotation.order,fov:camera.fov,cam:camera.position.toArray(),aspect:camera.aspect,goal:duel?.camGoal?.look.toArray()}}
};


/* ---------- Пол turns into the «Альфа-Братва» car, the car into a robot ---------- */
// The robot is an original design made of the panels of the game's own car: every triangle of the car
// belongs to one of nine chunks, and each chunk has a place on the car and a place on the robot.
let movesBotGeo=null;
const movesBotUp=new T.Vector3(0,1,0),movesBotOne=new T.Vector3(1,1,1);
function movesBotSlice(){
 if(movesBotGeo)return movesBotGeo;
 const car=mechApi.model('blue'),root=car.group,inv=new T.Matrix4(),m=new T.Matrix4(),v=[0,1,2].map(()=>new T.Vector3()),nrm=new T.Vector3(),nm=new T.Matrix3();
 const wheels=new Set();for(const w of car.wheels)w.traverse(o=>wheels.add(o));
 root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();
 const chunks={},bin=(name,mat)=>{const c=chunks[name]??=new Map();if(!c.has(mat))c.set(mat,{P:[],N:[]});return c.get(mat)};
 root.traverse(o=>{
  if(!o.isMesh||!o.visible)return;
  const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,ix=g.index,mats=[].concat(o.material);
  m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);
  const flip=m.determinant()<0,total=ix?ix.count:p.count,groups=g.groups.length&&mats.length>1?g.groups:[{start:0,count:total,materialIndex:0}];
  for(const gr of groups)for(let k=gr.start;k<Math.min(total,gr.start+gr.count);k+=3){
   const id=[0,1,2].map(q=>ix?ix.getX(k+q):k+q);if(flip)id.reverse();
   id.forEach((q,j)=>v[j].fromBufferAttribute(p,q).applyMatrix4(m));
   const x=(v[0].x+v[1].x+v[2].x)/3,y=(v[0].y+v[1].y+v[2].y)/3,z=(v[0].z+v[1].z+v[2].z)/3,s=x<0?'L':'R';
   const name=wheels.has(o)?'wheel'+(z>0?'F':'B')+s:z>1.0?'front':z<-1.0?'rear'+s:y>1.02?'roof':Math.abs(x)>.6?'side'+s:'inside';
   const b=bin(name,mats[gr.materialIndex]||mats[0]);
   id.forEach((q,j)=>{b.P.push(v[j].x,v[j].y,v[j].z);nrm.fromBufferAttribute(n,q).applyMatrix3(nm).normalize();b.N.push(nrm.x,nrm.y,nrm.z)});
  }
 });
 movesBotGeo={};
 for(const [name,parts] of Object.entries(chunks)){
  const box=new T.Box3();for(const {P} of parts.values())for(let k=0;k<P.length;k+=3)box.expandByPoint(movesVec.set(P[k],P[k+1],P[k+2]));
  const c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),list=[];
  for(const [mat,{P,N}] of parts){for(let k=0;k<P.length;k+=3){P[k]-=c.x;P[k+1]-=c.y;P[k+2]-=c.z}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));list.push([g,mat])}
  movesBotGeo[name]={c,size,list};
 }
 car.dispose();return movesBotGeo;
}
function movesBot(){
 const cut=movesBotSlice(),root=new T.Group(),frames={},chunks=[];
 const steel=movesMat(0x59636f,{metalness:.75,roughness:.36}),dark=movesMat(0x20262d,{metalness:.6,roughness:.45}),blue=movesMat(0x123a86,{metalness:.55,roughness:.28}),
  silver=movesMat(0xc4ccd4,{metalness:.85,roughness:.25}),light=new T.MeshBasicMaterial({color:0xe9f6ff}),amber=new T.MeshBasicMaterial({color:0xffb648});
 const frame=n=>{const g=new T.Group();g.matrixAutoUpdate=false;root.add(g);return frames[n]=g};
 for(const n of ['pelvis','chest','head'])frame(n);for(const s of [-1,1])for(const n of ['upper','fore','hand','thigh','shin','foot'])frame(n+s);
 // steel skeleton
 let f=frames.pelvis;movesBox(f,dark,0,0,0,.62,.3,.42);movesBox(f,steel,0,-.1,.12,.3,.34,.3);movesBox(f,amber,0,.05,.215,.22,.035,.02);
 f=frames.chest;movesBox(f,dark,0,-.05,-.08,1.12,.82,.42);movesCyl(f,steel,0,-.62,-.04,.2,.26,.4,12);for(const y of [-.5,-.62,-.74])movesPart(f,new T.TorusGeometry(.235,.03,8,20),dark,0,y,-.04,Math.PI/2);
 for(const s of [-1,1]){movesBall(f,steel,s*.8,.36,-.02,.2);movesCyl(f,dark,s*.42,.62,-.3,.06,.07,.4,10,.25)}
 movesCyl(f,dark,0,.52,0,.12,.15,.22,12);
 // head: smooth dark dome, a wide visor of two light bars like the car's lamps, swept-back roof fins, blue chin guard
 f=frames.head;movesBall(f,steel,0,.1,-.03,.22,1.08,.92,1.12);movesPart(f,new T.CylinderGeometry(.235,.225,.15,28,1,false),dark,0,.09,-.01);
 for(const y of [.115,.065]){const bar=movesPart(f,new T.TorusGeometry(.238,.013,8,30,Math.PI*.8),light,0,y,-.01,Math.PI/2,0,0);bar.rotation.z=Math.PI*.1}
 movesSlab(f,blue,[[.05,-.02],[.24,-.03],[.2,-.17],[.02,-.15]],.26);
 for(const s of [-1,0,1])movesSlab(f,s?silver:blue,s?[[.06,.2],[-.3,.3],[-.34,.25],[-.05,.14]]:[[.16,.22],[-.36,.4],[-.4,.32],[-.08,.2]],s?.02:.045,s*.14);
 const star=new T.Shape();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?.017:.062;k?star.lineTo(Math.sin(a)*r,Math.cos(a)*r):star.moveTo(0,r)}
 movesPart(f,new T.ShapeGeometry(star),new T.MeshBasicMaterial({color:0xf2f6fa,side:T.DoubleSide}),0,-.09,.285,.1);
 for(const s of [-1,1]){
  f=frames['upper'+s];movesCyl(f,steel,0,-.36,0,.105,.095,.62,12);movesSlab(f,blue,[[-.13,-.14],[.14,-.1],[.17,-.42],[.08,-.56],[-.1,-.54]],.2);movesBall(f,dark,0,-.75,0,.14);
  f=frames['fore'+s];movesCyl(f,steel,0,-.36,0,.12,.1,.68,12);movesCyl(f,silver,0,-.7,0,.13,.13,.07,16);
  f=frames['hand'+s];movesBox(f,dark,0,-.12,0,.24,.22,.26);for(let k=0;k<4;k++)movesBox(f,steel,-.09+k*.06,-.2,.07,.05,.13,.15);movesBox(f,steel,s*-.14,-.1,.1,.06,.15,.09);
  f=frames['thigh'+s];movesCyl(f,steel,0,-.33,0,.17,.14,.62,12);movesSlab(f,blue,[[.05,-.08],[.2,-.12],[.22,-.45],[.1,-.56],[-.12,-.5],[-.12,-.1]],.27);movesBall(f,dark,0,-.68,0,.145);movesBox(f,silver,0,-.68,.13,.16,.16,.06);
  f=frames['shin'+s];movesCyl(f,steel,0,-.33,0,.12,.13,.62,12);
  f=frames['foot'+s];movesBox(f,dark,0,.05,.1,.3,.12,.56);movesBox(f,blue,0,.12,.26,.26,.09,.22,.2);movesBox(f,silver,0,.03,.39,.26,.07,.05);
 }
 // where each chunk sits: frame, position, rotation (car height → robot front, car length → robot height), size
 const Q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0)));
 const back=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1,0,0),new T.Vector3(0,0,-1),new T.Vector3(0,1,0)));
 const side=s=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,-1,0)));
 const spot={front:['chest',[0,.02,.12],Q,[.84,.82,.62]],roof:['chest',[0,-.02,-.42],back,[.62,.5,.42]],inside:['chest',[0,-.1,-.05],Q,[.02,.02,.02]]};
 for(const [k,s] of [['L',-1],['R',1]]){
  spot['side'+k]=['fore'+s,[s*.12,-.36,.02],side(s),[1.1,.46,.36]];
  spot['rear'+k]=['shin'+-s,[-s*.0,-.34,.0],Q,[.5,.36,.62]];
  spot['wheelF'+k]=['chest',[s*1.12,.3,-.1],new T.Quaternion(),[1.05,.66,.66]];
  spot['wheelB'+k]=['shin'+s,[s*.27,-.1,-.1],new T.Quaternion(),[.7,.62,.62]];
 }
 let n=0;
 for(const [name,{c,list}] of Object.entries(cut)){
  const o=new T.Group();for(const [g,mat] of list){const q=new T.Mesh(g,mat);q.userData.shared=true;o.add(q)}
  root.add(o);const [to,pos,q,size]=spot[name];
  chunks.push({o,name,home:c,to,local:new T.Matrix4().compose(new T.Vector3(...pos),q,new T.Vector3(...size)),delay:n++%6*.07,
   wild:new T.Vector3(Math.sin(n*2.4)*2.1,.6+n%4*.65,Math.cos(n*2.4)*2.4),spin:new T.Quaternion().setFromEuler(new T.Euler(n*1.7,n*2.3,n))});
 }
 return {root,frames,chunks,steel:Object.values(frames)};
}
const movesBotM=new T.Matrix4(),movesBotP=new T.Vector3(),movesBotQ=new T.Quaternion(),movesBotS=new T.Vector3();
// a: 0 panels scattered in the air, 1 on the car. k: 0 car, 1 robot. pose: hands and body of the robot.
function movesBotPose(bot,a,k,q,spin){
 const F=bot.frames,set=(f,p,r,s=1)=>{F[f].matrix.compose(p,r,movesBotS.set(s,s,s));F[f].matrixWorldNeedsUpdate=true};
 const E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),V=(x,y,z)=>new T.Vector3(x,y,z);
 const grow=movesEase(.15,.75,k),body=E(q.lean,q.twist,q.roll||0),pelvis=V(0,1.42+q.bob,q.shift||0),chest=pelvis.clone().add(V(0,.86,0).applyQuaternion(body));
 set('pelvis',pelvis,E(q.lean*.3,q.twist*.4,0),grow);set('chest',chest,body,grow);set('head',chest.clone().add(V(0,.74,.03).applyQuaternion(body)),E(q.lean*.2+(q.nod||0),q.twist*.3,0),grow);
 const limb=(from,to,l1,l2,pole)=>{const d=to.clone().sub(from);let r=Math.min(d.length(),(l1+l2)*.998);d.normalize();const end=from.clone().addScaledVector(d,r),c=(l1*l1-l2*l2+r*r)/(2*r),h=Math.sqrt(Math.max(0,l1*l1-c*c)),side=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
  return [from.clone().addScaledVector(d,c).addScaledVector(side,h),end]};
 // rotation that hangs a limb along `v` with its front kept towards `fwd`
 const hang=(v,fwd)=>{const y=v.clone().normalize().negate(),x=y.clone().cross(fwd).normalize(),z=x.clone().cross(y);return new T.Quaternion().setFromRotationMatrix(movesBotM.makeBasis(x,y,z))};
 for(const s of [-1,1]){
  const sh=chest.clone().add(V(s*.86,.34,0).applyQuaternion(body)),[el,ha]=limb(sh,q.hands[s],.75,.74,V(s*.8,-.7,-.5)),fw=V(0,.35,1);
  set('upper'+s,sh,hang(el.clone().sub(sh),fw),grow);const fr=hang(ha.clone().sub(el),V(0,1,.35));set('fore'+s,el,fr,grow);set('hand'+s,ha,fr,grow);
  const hip=pelvis.clone().add(V(s*.27,-.08,0)),[kn,an]=limb(hip,V(s*.4,.12,s*.2+(q.step?.[s]||0)),.68,.68,V(s*.15,0,1));
  set('thigh'+s,hip,hang(kn.clone().sub(hip),V(0,0,1)),grow);set('shin'+s,kn,hang(an.clone().sub(kn),V(0,0,1)),grow);set('foot'+s,an.clone().add(V(0,-.11,0)),E(0,s*.12,0),grow);
 }
 for(const f of bot.steel)f.visible=grow>.02;
 for(const c of bot.chunks){
  const o=c.o,g=movesEase(c.delay,c.delay+.6,k),j=movesEase(c.delay*.8,c.delay*.8+.6,a);
  movesBotM.multiplyMatrices(F[c.to].matrix,c.local).decompose(movesBotP,movesBotQ,movesBotS);
  if(grow>.001)movesBotS.multiplyScalar(1/grow);
  o.position.copy(c.home);o.quaternion.identity();o.scale.copy(movesBotOne);
  if(g>0){
   // frames grow with k, so take the full-size place
   const fm=F[c.to].matrix;movesBotP.setFromMatrixPosition(c.local);const root=new T.Vector3(),rq=new T.Quaternion(),rs=new T.Vector3();fm.decompose(root,rq,rs);
   movesBotP.applyQuaternion(rq).add(root);
   o.position.lerp(movesBotP,g);const lift=Math.sin(Math.PI*g);o.position.y+=lift*.35;o.position.x+=lift*Math.sign(o.position.x||1)*.45;
   if(grow>.02)o.quaternion.slerp(movesBotQ,g);
   movesBotS.setFromMatrixScale(c.local);o.scale.lerp(movesBotS,g);
  }else if(spin&&c.name.startsWith('wheel'))o.rotation.x=spin;
  if(j<1){o.position.lerp(c.wild,1-j);o.quaternion.slerp(c.spin,1-j);o.scale.multiplyScalar(.15+.85*j)}
  o.visible=j>.01&&o.scale.x>.03;
 }
}
movesSuperName.robot='АЛЬФА-РОБОТ';
movesScripts.robot={length:6.3,impact:3.0,
 start(c){
  c.bot=movesBot();movesProp(c,c.bot.root);c.bot.root.visible=false;c.bot.root.rotation.y=c.dir*Math.PI/2;
  c.under=movesProp(c,new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.34,depthWrite:false})));c.under.rotation.x=-Math.PI/2;c.under.visible=false;
  c.glow=movesProp(c,new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0x9fd0ff,transparent:true,opacity:0,depthWrite:false})));
  c.punches=[3.0,3.28,3.54,3.78,4.35];c.lying=true;c.endVictim=c.vx+c.dir*.35;c.endHero=c.ax;
 },
 update(c){
  const t=c.t,{p,o,dir,bot}=c,z=movesZ,P=c.punches;
  const parked=c.ax-dir*1.35,near=c.vx-dir*1.62;
  const back=movesEase(5.2,5.75,t),a=movesEase(.95,1.55,t)*(1-back),k=movesEase(1.95,2.85,t)*(1-movesEase(5.1,5.2,t)*0);
  const x=t<1.95?parked+dir*.35*movesEase(1.55,1.9,t):mix(mix(parked+dir*.35,near,movesEase(1.95,2.75,t)),c.ax,movesEase(4.95,5.6,t));
  const root=bot.root;root.visible=t>.95&&t<5.75;root.position.set(x,movesGround+(t>1.55&&t<1.95?Math.abs(Math.sin(t*46))*.025:0),z);
  c.under.visible=root.visible;c.under.position.set(x,.115,z);c.under.scale.set(mix(2.2,1.05,k)*(a*.7+.3),mix(1,.85,k)*(a*.7+.3),1);
  // punches: alternate hands, then both fists from above
  const guard={[-1]:new T.Vector3(-.62,1.95,.85),[1]:new T.Vector3(.62,1.95,.85)},hands={},reach=Math.abs(c.vx-x)-.12;
  let twist=0,lean=.06,bob=.03*Math.sin(t*6),nod=0;
  for(const s of [-1,1])hands[s]=guard[s];
  if(t>2.75&&t<4.95){
   P.slice(0,4).forEach((at,n)=>{const s=n%2?-1:1,e=Math.max(0,1-Math.abs(t-at)/.2),q=e*e*(3-2*e);if(!q)return;
    hands[s]=hands[s].clone().lerp(new T.Vector3(s*.08,n%4<2?1.62:1.15,reach),q);twist-=s*.42*q;lean+=.2*q;bob-=.12*q});
   const up=movesEase(3.86,4.12,t)*(1-movesEase(4.2,4.35,t)),down=movesEase(4.2,4.35,t)*(1-movesEase(4.6,4.95,t));
   for(const s of [-1,1])hands[s]=hands[s].clone().lerp(new T.Vector3(s*.22,3.5,.15),up).lerp(new T.Vector3(s*.16,1.0,reach),down);
   lean+=-.22*up+.34*down;bob-=.22*down;nod=.15*down;
  }
  if(t>4.7){const w=movesEase(4.7,4.95,t);for(const s of [-1,1])hands[s]=hands[s].clone().lerp(s>0?new T.Vector3(.95,3.35,.2):new T.Vector3(-.8,1.45,.25),w)}
  if(root.visible)movesBotPose(bot,a,k,{lean,twist,bob,nod,hands},t<1.95?Math.max(0,t-1.55)**2*160:0);
  // flash hides the swap between Paul and the panels
  const flash=Math.max(1-Math.abs(t-1.0)/.3,1-Math.abs(t-5.6)/.28,0);
  c.glow.visible=flash>0;c.glow.position.set(t<3?c.ax:c.ax,1.1,z);c.glow.scale.set(.4+flash*.75,.6+flash*.9,.4+flash*.75);c.glow.material.opacity=flash*.75;
  movesAt(c,.5,'charge',()=>{movesNote(120,0,.55,.14,'sawtooth',620);movesNote(700,.1,.45,.05,'sine',1900)});
  movesAt(c,.98,'swap',()=>{movesSfx.clang();movesPuff(c.ax,1.1,z,'spark',22,2.6,.024,3,.45)});
  for(const [n,at] of [1.15,1.3,1.44].entries())movesAt(c,at,'panel'+n,()=>movesSfx.clang());
  movesAt(c,1.55,'rev',()=>{movesNote(80,0,.42,.2,'sawtooth',300);movesPuff(x-dir*2,.15,z,'dust',14,1,.09,.4,.7)});
  // servo steps while the car stands up
  for(let n=0;n<7;n++)movesAt(c,1.98+n*.12,'servo'+n,()=>{movesNote(180+n*70,0,.1,.1,'square',420+n*90);movesNoise(0,.07,.16,2600,3);if(n%2)movesSfx.clang()});
  movesAt(c,2.8,'stand',()=>{movesSfx.thud();duel.shake=.22;movesPuff(x,.15,z,'dust',18,1.7,.09,1,.7)});
  P.forEach((at,n)=>movesAt(c,at,'punch'+n,()=>{const last=n===4;movesSfx.hit(last?1.5:1.1);movesSfx.clang();duel.shake=last?.5:.16;
   movesPuff(c.vx-dir*.2,n%4<2?1.5:1.1,z+.2,'spark',last?26:10,last?3.6:2.4,.026,5,.32);if(last){movesSfx.thud();movesPuff(c.vx,.2,z,'dust',26,2.4,.1,.9,.8)}if(!n)movesImpact(c)}));
  movesAt(c,5.2,'fold',()=>{movesNote(620,0,.5,.12,'sawtooth',130);movesSfx.clang(.1);movesSfx.clang(.28)});
  if(t>.45){
   const crouch=movesEase(.45,.85,t);
   if(t<1.02){p.view={x:c.ax,yaw:dir*1.38+dir*movesEase(.6,1.05,t)*Math.PI*3};p.target=movesPose({sx:.3*crouch,hx:.3,aR:-.5,aRz:.5,eR:-1.9,aL:-.5,aLz:.5,eL:-1.9,gR:-.7*crouch,kR:1.2*crouch,gL:-.7*crouch,kL:1.2*crouch,in:.1})}
   else if(t<5.58){p.view={x:c.ax,y:-6,shadow:false};p.target=movesP.win}
   else{p.view={x:c.ax};p.target=movesP.win;p.rate=20}
   o.target=c.guardPose&&t<3.2?movesP.block:movesPose(t<1.9?movesStance:{sx:-.28,hx:-.55,aR:-1.5,eR:-1,aL:-1.3,eL:-1.1,gR:.3,gL:-.35,kR:.55,kL:.45});
  }
  if(t>=3.0){
   let kick=0;for(const at of P)if(t>=at)kick=Math.max(kick,Math.exp(-(t-at)*11));
   const count=P.filter(at=>t>=at).length;
   if(t<4.35){o.view={x:c.vx+dir*kick*.16,roll:(count%2?1:-1)*kick*.12};o.target=c.guarded&&c.guardPose?movesP.block:movesPose(Object.assign({},count%2?movesP.hurt:movesP.hurtLow,{hz:count%2?.35:-.35}));o.rate=30}
   else{const down=movesEase(4.37,4.7,t),flat=1-movesEase(5.2,5.7,t);o.view={x:mix(c.vx,c.endVictim,down),fall:down,y:Math.sin(Math.PI*down)*.3,deep:c.guarded?1:1-.55*flat*down,wide:1+.18*flat*down,stars:t>4.8};o.target=movesP.down;o.rate=10}
  }
  if(t<1.0)movesShot([c.ax+dir*1.2,1.45,z+movesFit(3.0,1.7)],[c.ax,1.1,z],42,!c.done.has('cam'));
  else if(t<1.95)movesShot([parked+dir*2.5,1.75,z+movesFit(5.6,4.9)],[parked+dir*.7,.95,z],44);
  else if(t<2.85)movesShot([x+dir*3.9,1.25,z+movesFit(4.9,3.4)],[x+dir*.35,1.95,z],47);
  else if(t<4.75)movesShot([c.mid+dir*2.6,1.6,z+movesFit(6.0,4.4)],[c.mid-dir*.1,2.0,z],47);
  else if(t<5.45)movesShot([x+dir*3.4,1.2,z+movesFit(5.0,3.6)],[x+dir*.2,2.05,z],47);
  else movesFront(c);
  c.done.add('cam');
 }
};
if(renderer.isWebGLRenderer&&typeof mechInit!=='undefined')movesByHero[1]='robot';
/* ---------- Клаус: black shirt, pistol with a cable, laptop, and the hack ---------- */
var KLAUS_CUFF=.985;   // height of the cuff edge in the rest pose (var: read by functions that may run earlier)
// The sleeve stands a little off the arm, so the cuff reads as cloth.
function klausSleeves(geo,from){
 const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,done=new Map();
 for(let i=from;i<p.count;i++){
  const k=uv.getX(i),y=p.getY(i);if(k<5.5||k>6.5||y<KLAUS_CUFF)continue;
  const wide=T.MathUtils.smoothstep(y,1.17,1.32),out=.0085+.013*wide+.002*Math.sin(y*46+p.getX(i)*24)*T.MathUtils.smoothstep(y,1.03,1.12)*(1-wide);   // meets the hem of the short sleeve
  p.setXYZ(i,p.getX(i)+n.getX(i)*out,y+n.getY(i)*out*.3,p.getZ(i)+n.getZ(i)*out);
 }
}
function klausCollar(joints,geo,tint){
 const cloth=tint?new T.MeshStandardMaterial({color:tint,roughness:.95,side:T.DoubleSide}):klausCollar.cloth??=new T.MeshStandardMaterial({color:0x1d1f24,roughness:.95,side:T.DoubleSide}),pearl=klausCollar.pearl??=new T.MeshStandardMaterial({color:0x4a4d55,roughness:.4});
 const at=joints.chest.rest,p=geo.attributes.position,g=new T.Group();g.position.set(-at.x,-at.y,-at.z);joints.chest.add(g);
 const depth=y=>{let z=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<.012&&Math.abs(p.getX(i))<.03)z=Math.max(z,p.getZ(i));return z};
 // stand of the collar, open at the front
 const ring=new T.Mesh(new T.CylinderGeometry(.079,.092,.055,28,1,true,.42,Math.PI*2-.84),cloth);ring.position.set(0,1.575,.008);ring.rotation.x=.16;ring.scale.set(1,1,.98);g.add(ring);
 for(const s of [-1,1]){
  const f=new T.BufferGeometry(),z=depth(1.52)+.012;
  f.setAttribute('position',new T.Float32BufferAttribute([s*.028,1.565,.088, s*.084,1.592,.028, s*.112,1.535,.052, s*.066,1.492,Math.max(z,.075), s*.02,1.545,.098],3));
  f.setIndex([0,1,2,0,2,3,0,3,4]);f.computeVertexNormals();g.add(new T.Mesh(f,cloth));
 }
 for(let k=0;k<5;k++){const y=1.47-k*.095,b=new T.Mesh(new T.CylinderGeometry(.0065,.0065,.004,10),pearl);b.rotation.x=Math.PI/2;b.position.set(0,y,depth(y)+.002);g.add(b)}
}
function klausPlate(lines,w,h,color='#7dffb0',back='#04140cd8'){
 const map=tex(512,Math.round(512*h/w),(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle=back;g.fillRect(0,0,W,H);g.strokeStyle=color;g.lineWidth=6;g.strokeRect(3,3,W-6,H-6);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
  const size=Math.min(H/lines.length*.62,W/Math.max(...lines.map(l=>l.length))*1.45);g.font='800 '+size+'px ui-monospace,Consolas,monospace';lines.forEach((l,n)=>g.fillText(l,W/2,H*(n+.55)/lines.length))});
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
}
function klausPistol(){
 const g=new T.Group(),black=movesMat(0x15171b,{metalness:.6,roughness:.35}),grip=movesMat(0x24272d,{roughness:.8}),glow=new T.MeshBasicMaterial({color:0x62ffa8});
 // barrel along +x, grip along -y; the hand holds the origin
 movesBox(g,black,.075,.055,0,.21,.042,.032);movesBox(g,black,.06,.028,0,.15,.022,.028);movesBox(g,grip,-.008,-.02,0,.045,.105,.03,0,0,-.22);
 movesPart(g,new T.TorusGeometry(.021,.0045,6,16),black,.045,.008,0);movesCyl(g,glow,.183,.055,0,.009,.009,.008,12,0,0,Math.PI/2);movesBox(g,black,.17,.081,0,.012,.012,.006);
 return g;
}
function klausLaptop(){
 const g=new T.Group(),metal=movesMat(0x2c3036,{metalness:.6,roughness:.4}),keys=movesMat(0x0c0e11,{roughness:.8}),glow=new T.MeshBasicMaterial({color:0x62ffa8});
 // faces -x: the keyboard is towards the user, the screen stands at +x
 movesBox(g,metal,0,0,0,.27,.018,.38);movesBox(g,keys,-.03,.0105,0,.16,.004,.33);movesBox(g,keys,-.115,.0105,0,.035,.004,.1);
 const lid=new T.Group();lid.position.set(.13,.008,0);g.add(lid);movesBox(lid,metal,.004,.13,0,.01,.26,.38);
 const map=tex(256,512,(c,W,H)=>{c.fillStyle='#03130b';c.fillRect(0,0,W,H);c.font='700 13px ui-monospace,Consolas,monospace';for(let y=14;y<H;y+=16){c.fillStyle=y%80===14?'#e8ffef':'#4dff9b';let s='';for(let k=0;k<4+Math.random()*20;k++)s+='01{}<>/=;$#АБВ'[Math.random()*14|0];c.fillText(s,8+(y%48),y)}});
 map.wrapT=T.RepeatWrapping;map.repeat.set(1,.5);
 const screen=movesPart(lid,new T.PlaneGeometry(.35,.225),new T.MeshBasicMaterial({map,toneMapped:false}),-.0025,.135,0,0,-Math.PI/2);
 movesPart(lid,new T.CircleGeometry(.022,20),glow,.0105,.13,0,0,Math.PI/2);
 g.userData={lid,screen,map};return g;
}
function klausCracks(){
 const map=tex(256,256,(g,W)=>{g.clearRect(0,0,W,W);const c=W/2,r=g.createRadialGradient(c,c,4,c,c,c);r.addColorStop(0,'#1a1410c0');r.addColorStop(.35,'#1a141066');r.addColorStop(1,'#1a141000');g.fillStyle=r;g.fillRect(0,0,W,W);g.strokeStyle='#120d0ae6';
  for(let k=0;k<13;k++){let a=k*Math.PI*2/13+Math.random()*.3,x=c,y=c;g.lineWidth=5;for(let n=0;n<7;n++){g.beginPath();g.moveTo(x,y);a+=(Math.random()-.5)*.8;x+=Math.cos(a)*15;y+=Math.sin(a)*15;g.lineTo(x,y);g.stroke();g.lineWidth*=.76}}});
 const m=new T.Mesh(new T.PlaneGeometry(1.9,1.9),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;return m;
}
movesByHero[6]='hack';movesSuperName.hack='ВЗЛОМ';
movesScripts.hack={length:7.2,impact:3.75,
 start(c){
  c.gun=movesProp(c,klausPistol());c.pc=movesProp(c,klausLaptop());c.pc.visible=false;c.pc.rotation.y=c.dir>0?0:Math.PI;
  c.wire=movesMat(0x101316,{roughness:.5});c.cable=movesProp(c,new T.Mesh(new T.BufferGeometry(),c.wire));
  c.plug=movesProp(c,new T.Group());const steel=movesMat(0xc9d1d9,{metalness:.8,roughness:.3});movesCyl(c.plug,c.wire,-.05,0,0,.02,.026,.08,12,0,0,Math.PI/2);movesBox(c.plug,steel,.01,0,0,.05,.016,.034);
  c.flash=movesProp(c,new T.Mesh(movesStarGeo,new T.MeshBasicMaterial({color:0xfff0a8,side:T.DoubleSide,transparent:true,depthWrite:false})));c.flash.visible=false;
  c.bits=Array.from({length:22},(_,n)=>{const g=movesProp(c,movesGlyph(n%2?'1':'0','#6dffab'));g.visible=false;return g});
  c.wait=movesProp(c,klausPlate(['ВЗЛОМ...'],1.15,.27));c.open=movesProp(c,klausPlate(['ДОСТУП','ОТКРЫТ'],1.15,.5));c.wait.visible=c.open.visible=false;
  c.bar=movesProp(c,new T.Mesh(new T.PlaneGeometry(1,.07),new T.MeshBasicMaterial({color:0x6dffab,toneMapped:false,side:T.DoubleSide})));c.bar.visible=false;
  c.slams=[3.75,4.45,5.2];c.spots=[c.vx,c.vx+c.dir*.5,c.vx+c.dir*.05];c.cracks=c.slams.map(()=>movesProp(c,klausCracks()));
  c.lying=true;c.endVictim=c.spots[2];c.endHero=c.ax;
 },
 update(c){
  const t=c.t,{p,o,dir}=c,z=movesZ,S=c.slams,last=S.length-1;
  const mine=actors.get(c.i?echoBody:body),his=actors.get(c.i?body:echoBody);
  // ---- the victim: jitters while being hacked, then is thrown up and slammed down ----
  const hacked=movesEase(2.0,2.2,t)*(1-movesEase(3.05,3.15,t));let lift=0,seg=-1,k=0;
  if(t>3.15&&t<S[last]){seg=S.findIndex(at=>t<at);const a=seg?S[seg-1]+.08:3.15;k=Math.max(0,Math.min(1,(t-a)/(S[seg]-a)));lift=k<.62?Math.sin(k/.62*Math.PI/2):1-((k-.62)/.38)**2}
  if(t<=3.15){
   const j=hacked*.02;o.view={x:c.vx+Math.sin(t*91)*j,roll:Math.sin(t*77)*j*2.2};
   o.target=t>2.0?movesPose({sx:-.12,hx:-.35+.1*Math.sin(t*40)*hacked,hz:.2*Math.sin(t*33)*hacked,aR:-.25,aRz:.55,eR:-.35,aL:-.25,aLz:.55,eL:-.35,gR:.04,kR:.08,gL:-.1,kL:.12,in:0}):c.guardPose?movesP.block:movesStance;if(t>2)o.rate=26;
  }else if(seg>=0){
   const from=seg?c.spots[seg-1]:c.vx;
   o.view={x:mix(from,c.spots[seg],movesEase(.1,.9,k)),y:lift*2.15,fall:seg?1:movesEase(0,.45,k),roll:dir*Math.sin(k*Math.PI)*(seg%2?1.3:-1.1),yaw:dir*-1.38+Math.sin(k*Math.PI)*(seg%2?.9:-.9),shadow:lift<.75};
   const w=Math.sin(t*22);o.target=movesPose({sx:-.3,hx:-.4,aR:-1.2+.5*w,aRz:.9,eR:-.5,aL:-1.2-.5*w,aLz:.9,eL:-.5,gR:-.4-.4*w,kR:.7,gL:-.4+.4*w,kL:.7,in:0});o.rate=20;
  }else{o.view={x:c.spots[last],fall:1,yaw:dir*-1.38,deep:c.guarded?1:1-.35*(1-movesEase(5.7,6.2,t)),stars:t>5.5};o.target=movesP.down;o.rate=14}
  S.forEach((at,n)=>movesAt(c,at,'slam'+n,()=>{if(!n)movesImpact(c);movesSfx.thud();movesSfx.hit(1.3);duel.shake=n===last?.5:.32;movesPuff(c.spots[n]+dir*.7,.18,z,'dust',10,2.2,.04,1.5,.5);movesPuff(c.spots[n]+dir*.7,.25,z,'spark',10,2.4,.025,5,.35);
   c.cracks[n].visible=true;c.cracks[n].position.set(c.spots[n]+dir*.75,.118+n*.002,z);c.cracks[n].rotation.z=n*2.1;c.cracks[n].scale.setScalar(.75+n*.2)}));
  S.forEach((at,n)=>movesAt(c,(n?S[n-1]+.08:3.15),'up'+n,()=>{movesNote(160,0,.4,.16,'sawtooth',760);movesNoise(0,.35,.16,500,1,'bandpass',2200)}));
  // ---- Klaus: arms wide with the pistol up, shot, typing, then he conducts the throws with the same gesture ----
  if(t>.45){
   // Hands up: the whole body rocks from one leg to the other, arms float after it.
   const rock=Math.sin(t*6.6),late=Math.sin(t*6.6-.55);
   // In the pose names "L" is the side of his right hand (pistol) and "R" the side of his left hand (laptop).
   const wide=(up,sway)=>movesPose({sx:-.1,sy:.12*late*sway,sz:.3*rock*sway,hx:-.2,hz:-.2*late*sway,
    aL:0,aLz:1.32+.3*up-.13*late*sway,tL:1.25,eL:-.95-.14*rock*sway,wL:-.35,aR:0,aRz:1.32+.36*up+.13*late*sway,tR:1.2,eR:-.55+.14*rock*sway,wR:.1,
    gR:.02,gRz:.1+.09*rock*sway,kR:.05+.22*Math.max(0,rock)*sway,gL:-.02,gLz:.1-.09*rock*sway,kL:.05+.22*Math.max(0,-rock)*sway,in:0});
   // Laptop on the open left palm, the right hand types or conducts.
   const carry=R=>movesPose({sx:.1,hx:.3,hy:.12,aR:-.42,aRz:.12,eR:-1.2,uR:1.35,wR:.12,gR:.08,kR:.1,gL:-.18,kL:.2,in:.12,...R});
   const front=movesEase(.45,.75,t)*(1-movesEase(1.35,1.6,t))+movesEase(3.08,3.3,t)*(t<5.45?.55:.55+.45*movesEase(5.45,5.7,t)),dance=t<1.38||t>5.6?1:0;
   p.view={x:c.ax+.11*rock*dance,yaw:mix(dir*1.38,dir*.12,front),roll:-.085*rock*dance};
   if(t<1.38){p.target=wide(.8+.2*late,1);p.rate=16}
   else if(t<2.02){p.target=movesPose({sx:.04,sy:.25,hx:.05,aR:-.42,aRz:.12,eR:-1.2,uR:1.35,wR:.12,aL:-1.42,aLz:.04,eL:-.13,wL:0,gR:.2,kR:.2,gL:-.35,kL:.35,in:.04});p.rate=24}
   else if(t<3.1){const q=n=>.11*Math.max(0,Math.sin(t*31+n));p.target=carry({aL:-.66+q(0),aLz:-.1,eL:-1.36-q(1),uL:-.7,wL:.2+q(2)*1.6,in:.52});p.rate=30}
   else if(t<5.45){p.target=carry({sx:-.06+.14*(1-lift),hx:-.15*lift,aL:-.25*(1-lift),aLz:.35+1.25*lift,tL:1.25*lift,eL:-.35-.75*lift,wL:-.3*lift});p.rate=24}
   else{p.target=wide(1,1);p.rate=12}
  }
  // ---- pistol in his right hand ----
  const showGun=t>.5&&(t<2.05||t>3.14);c.gun.visible=showGun;
  const muzzle=new T.Vector3(c.ax+dir*.7,1.4,z);
  if(mine){                              // fixed in the fist: barrel along the hand, sights on the thumb side
   mark.updateMatrixWorld(true);echo.updateMatrixWorld(true);const bone=mine.joints['palm-1'],at=bone.rest;
   c.grip??=new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(0,0,1),new T.Vector3(-1,0,0)).setPosition(-.243-at.x,.848-at.y,.098-at.z);
   c.gun.matrixAutoUpdate=false;c.gun.matrix.multiplyMatrices(bone.matrixWorld,c.grip);c.gun.matrixWorldNeedsUpdate=true;muzzle.set(.2,.055,0).applyMatrix4(c.gun.matrix);
  }else c.gun.position.copy(muzzle);
  const shots=[1.1,1.72,5.75];const f=shots.findIndex(at=>t>=at&&t<at+.09);c.flash.visible=f>=0;if(f>=0){c.flash.position.copy(muzzle);c.flash.position.z+=.05;c.flash.scale.setScalar(2.6);c.flash.rotation.z=t*40}
  shots.forEach((at,n)=>movesAt(c,at,'shot'+n,()=>{movesNoise(0,.14,.5,1300,.6,'lowpass');movesNote(210,0,.12,.3,'square',50);duel.shake=.08;movesPuff(muzzle.x,muzzle.y,muzzle.z,'spark',7,1.8,.018,3,.25)}));
  // ---- laptop in his left hand: it lies on the forearm, the palm holds the far edge ----
  const rise=movesEase(1.9,2.1,t)*(1-movesEase(5.4,5.55,t));c.pc.visible=rise>.02;
  const pl=new T.Vector3(c.ax+dir*.4,1.1,z),el2=new T.Vector3(c.ax,1.1,z);
  if(mine){mine.joints.palm1.getWorldPosition(pl);mine.joints.elbow1.getWorldPosition(el2)}
  const reach=pl.clone().sub(el2).normalize(),ahead=reach.clone().setY(0).normalize(),side=new T.Vector3(-ahead.z,0,ahead.x);
  c.pc.position.copy(pl).addScaledVector(reach,.085);c.pc.position.y+=.045;c.pc.scale.setScalar(.35+.65*rise);
  c.pc.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ahead,new T.Vector3(0,1,0),side));
  c.pc.userData.lid.rotation.z=mix(Math.PI/2,-.3,movesEase(1.95,2.2,t))+(Math.PI/2+.3)*movesEase(5.25,5.42,t);c.pc.userData.map.offset.y=-(t*.9)%1;
  for(let n=0;n<15;n++)movesAt(c,2.22+n*.055,'key'+n,()=>{movesNoise(0,.025,.16,2600+Math.random()*1800,3);if(n%4===0)movesNote(880+n*60,0,.05,.05,'square')});
  movesAt(c,3.06,'enter',()=>{movesNoise(0,.05,.35,1500,2);movesNote(660,0,.12,.14,'square');movesNote(990,.1,.25,.14,'square')});
  // ---- cable from the pistol, later from the laptop, to the opponent's chest ----
  const fly=movesEase(1.72,1.95,t),hold=t>=1.72&&t<5.35,chest=new T.Vector3(c.vx-dir*.16,1.35,z);
  if(his){his.joints.chest.getWorldPosition(chest);const q=new T.Quaternion();his.joints.chest.getWorldQuaternion(q);chest.add(new T.Vector3(0,.1,.155).applyQuaternion(q))}
  c.cable.visible=c.plug.visible=hold;
  if(hold){
   const from=t<2.06?muzzle:c.pc.position.clone().addScaledVector(ahead,.12).addScaledVector(side,.17),to=from.clone().lerp(chest,t<1.95?fly:1),d=to.distanceTo(from),mid=from.clone().lerp(to,.5);mid.y=Math.max(.16,mid.y-(t<1.95?.05:.38*Math.min(1,d/2)));mid.z+=.12;
   c.cable.geometry.dispose();c.cable.geometry=new T.TubeGeometry(new T.QuadraticBezierCurve3(from,mid,to),18,.0135,6);
   c.plug.position.copy(to);const v=to.clone().sub(mid).normalize();c.plug.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v);
  }
  movesAt(c,1.95,'plug',()=>{movesSfx.clang();movesNote(1400,0,.2,.14,'sawtooth',90);movesPuff(chest.x,chest.y,chest.z+.1,'spark',18,2.2,.02,4,.4);duel.shake=.14});
  // ---- streaming digits and holograms ----
  c.bits.forEach((g,n)=>{
   const on=t>2.05&&t<3.1;g.visible=on;if(!on)return;
   const a=t*3.2+n*2.4,u=((t*.9+n*.137)%1);g.position.set(c.vx+Math.cos(a)*.5,.25+u*1.85,z+Math.sin(a)*.42);g.scale.setScalar(.42*Math.sin(Math.PI*u)+.05)});
  const holo=movesEase(2.15,2.3,t)*(1-movesEase(3.02,3.08,t)),ok=movesEase(3.06,3.14,t)*(1-movesEase(3.7,3.85,t)),hx=c.mid+dir*.35;
  c.wait.visible=c.bar.visible=holo>.02;c.wait.position.set(c.vx+dir*1.35,1.62,z-.1);c.wait.scale.set(1,holo,1);
  const load=movesEase(2.2,3.02,t);c.bar.scale.x=Math.max(.01,1.05*load);c.bar.position.set(c.vx+dir*1.35,1.4,z-.08);
  c.open.visible=ok>.02;c.open.position.set(hx-dir*.55,2.3,z+.35);c.open.scale.set(1.1,ok*1.1,1);
  for(const g of [c.wait,c.bar,c.open])g.quaternion.copy(camera.quaternion);
  // ---- camera ----
  if(t<1.36)movesShot([c.ax+dir*.12,1.5,z+movesFit(3.5,2.2)],[c.ax+dir*.05,1.55,z],43,!c.done.has('cam'));
  else if(t<2.1)movesShot([c.mid,1.55,z+movesFit(4.5,3.4)],[c.mid,1.3,z],43);
  else if(t<3.08)(camera.aspect<1?movesShot([c.ax-dir*1.5,2.05,z+2.7],[c.mid+dir*.1,1.2,z],52,!c.done.has('over')):movesShot([c.ax-dir*.95,1.85,z+movesFit(1.35,.9)],[c.ax+dir*1.25,1.32,z-.12],50,!c.done.has('over')));
  else if(t<5.45)movesShot([c.mid+dir*.1,1.9,z+movesFit(6.0,4.4)],[c.mid+dir*.1,1.62,z],46,!c.done.has('wide'));
  else movesShot([c.ax+dir*.5,1.5,z+movesFit(3.9,2.7)],[c.ax+dir*.35,1.45,z],44);
  c.done.add('cam');if(t>=2.1)c.done.add('over');if(t>=3.08)c.done.add('wide');
 }
};
/* ---------- Тим becomes a monk, and a huge broom comes down from the sky ---------- */
// A plain brown habit with a hood, a rope belt and a wooden cross is put on Tim's own body for the scene.
function monkHabit(J){
 const m=(c,o={})=>movesMat(c,{roughness:.92,side:T.DoubleSide,...o}),cloth=m(0x4a3324),inner=m(0x33231a),rope=m(0xd8c9a3),wood=m(0x7a4f2a,{roughness:.6}),out=[];
 const on=(bone,o,x,y,z)=>{const b=J[bone];o.position.set(x-b.rest.x,y-b.rest.y,z-b.rest.z);b.add(o);out.push(o);return o};
 const lathe=(p,mat,n=28)=>new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n),mat);
 const fold=(o,k,n)=>{const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),q=1+k*Math.cos(a*n)*Math.min(1,Math.max(0,(.1-y)*1.4));p.setX(i,x*q);p.setZ(i,z*q)}o.geometry.computeVertexNormals();return o};
 const top=on('chest',lathe([[.215,-.36],[.232,-.2],[.246,-.02],[.24,.1],[.19,.2],[.1,.255]],cloth),0,1.33,.0);top.scale.z=.74;
 const waist=on('spine',lathe([[.215,-.2],[.21,0],[.225,.2]],cloth),0,1.12,0);waist.scale.z=.76;
 const skirt=on('hips',fold(lathe([[.33,-.93],[.325,-.9],[.285,-.55],[.245,-.2],[.215,.06],[.2,.12]],cloth,44),.05,9),0,1.03,.01);skirt.scale.z=.86;
 const belt=on('hips',new T.Mesh(new T.TorusGeometry(.216,.017,8,36),rope),0,1.06,.005);belt.rotation.x=Math.PI/2;belt.scale.y=.79;
 for(const [x,l] of [[.07,.42],[.105,.5]]){const g=new T.Group();movesCyl(g,rope,0,-l/2,0,.011,.011,l,8);for(const y of [l*.45,l*.72,l])movesBall(g,rope,0,-y,0,.019);on('hips',g,x,1.06,.185)}
 const cross=new T.Group();movesBox(cross,wood,0,0,0,.022,.13,.014);movesBox(cross,wood,0,.022,0,.082,.022,.014);on('chest',cross,0,1.32,.19);
 // the hood: a deep cowl round the head, open in front, lying on the shoulders
 const hy=J.head.rest.y,hood=new T.Group();for(const [r,mat] of [[1,cloth],[.965,inner]]){const q=movesPart(hood,new T.SphereGeometry(r,30,20,Math.PI*.5+.78,Math.PI*2-1.56,0,Math.PI*.8),mat,0,0,0);q.scale.set(.152,.2,.168)}
 on('head',hood,0,hy+.105,-.012);
 const cowl=on('chest',lathe([[.255,-.12],[.25,-.07],[.185,.035],[.125,.075],[.115,.1]],cloth),0,1.5,-.005);cowl.scale.z=.8;
 for(const s of [-1,1])for(const [a,b,r1,r2] of [['arm','elbow',.092,.082],['elbow','palm',.086,.112]]){const p=J[a+s].rest,q=J[b+s].rest,d=new T.Vector3(q.x-p.x,q.y-p.y,q.z-p.z),l=d.length()*(a==='arm'?1.06:.93),g=new T.Mesh(new T.CylinderGeometry(r1,r2,l,16,1,true),cloth);g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.clone().normalize());g.position.copy(d.normalize().multiplyScalar(l/2));J[a+s].add(g);out.push(g);if(a==='arm'){const c=movesBall(J[a+s],cloth,0,0,0,.098);out.push(c)}}
 return out;
}
function broomModel(k=1){   // a besom: the handle stands along y, the twigs are at the bottom, the origin is on the ground
 const g=new T.Group(),wood=movesMat(0x9a6b3c,{roughness:.7}),cord=movesMat(0x8f2f26),twig=[0x7d5a30,0x93703f,0x6a4a26].map(c=>movesMat(c,{roughness:1}));
 movesCyl(g,wood,0,.98,0,.0135,.016,1.12,10);for(const y of [.36,.44,.52])movesPart(g,new T.TorusGeometry(.036-(y-.36)*.06,.007,6,16),cord,0,y,0,Math.PI/2);
 const geo=[[],[],[]];for(let i=0;i<78;i++){const a=i*2.4,r=Math.sqrt(i/78),l=.44+.09*Math.sin(i*7.3),q=new T.CylinderGeometry(.0045,.0022,l,4,1);q.rotateX(0);const sp=.13*r+.01;q.translate(0,-l/2,0);q.rotateX(-Math.atan2(sp,.5)*1);q.rotateY(a);q.translate(Math.sin(a)*r*.026,.5,Math.cos(a)*r*.026);geo[i%3].push(q)}
 geo.forEach((l,i)=>{const P=[],N=[];for(const q of l){const u=q.toNonIndexed();P.push(...u.attributes.position.array);N.push(...u.attributes.normal.array)}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.add(new T.Mesh(b,twig[i]))});
 g.scale.setScalar(k);return g;
}
movesSuperName.monk='БОЛЬШОЙ ВЕНИК';
movesScripts.monk={length:6.2,impact:2.35,
 start(c){
  const rig=c.i?echoBody:body;c.habit=null;c.rig=rig;
  c.broom=movesProp(c,broomModel(2.15));c.broom.visible=false;c.broom.rotation.order='YXZ';
  const beam=(r1,r2,o)=>{const m=movesProp(c,new T.Mesh(new T.CylinderGeometry(r1,r2,12,32,1,true),new T.MeshBasicMaterial({color:0xfff1c4,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})));m.userData.k=o;return m};
  c.beams=[beam(.35,.75,.2),beam(.6,1.25,.1)];
  c.glow=movesProp(c,new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0xffe7b0,transparent:true,opacity:0,depthWrite:false})));
  c.blows=[2.35,2.72,3.06,3.38,4.12];c.lying=true;c.endVictim=c.vx+c.dir*.5;
 },
 wear(c,on){if(on&&!c.habit){const a=actors.get(c.rig);if(a)c.habit=monkHabit(a.joints)}if(!on&&c.habit){for(const o of c.habit){o.parent?.remove(o);o.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose()}})}c.habit=null}},
 end(c){this.wear(c,false)},
 update(c,dt){
  const t=c.t,{p,o,dir,broom}=c,z=movesZ,B=c.blows;
  if(t>1.0&&t<5.75)this.wear(c,true);else if(t>=5.75)this.wear(c,false);
  const flash=Math.max(1-Math.abs(t-1.0)/.3,1-Math.abs(t-5.75)/.28,0);
  c.glow.visible=flash>0;c.glow.position.set(c.ax,1.1,z);c.glow.scale.set(.4+flash*.7,.65+flash*.9,.4+flash*.7);c.glow.material.opacity=flash*.8;
  // the light from above and the broom coming down in it
  const lit=movesEase(1.35,1.75,t)*(1-movesEase(2.4,2.9,t));for(const b of c.beams){b.visible=lit>.01;b.material.opacity=lit*b.userData.k;b.position.set(c.vx-dir*.75,6,z-.3)}
  const seen=t>1.55&&t<5.75;broom.visible=seen;
  if(seen){
   const rest=[c.vx-dir*.75,1.1,z-.35];let [x,y,zz]=rest,lean=0,spin=t*.6;
   if(t<2.15){const k=movesEase(1.55,2.15,t);y=mix(9,1.1,k);spin=(1-k)*14}
   // it swings about the end of its handle: from side to side, then one great blow upwards
   let a=0;for(let n=0;n<4;n++){const s=n%2?-1:1,q=B[n];if(t>q-.24&&t<q+.2){const w=movesEase(q-.24,q-.1,t),h=movesEase(q-.1,q+.03,t);a=s*(-1.15*w+2.1*h)*(1-movesEase(q+.06,q+.2,t))}}
   const up=movesEase(3.55,3.9,t),blow=movesEase(3.98,4.16,t),after=movesEase(4.45,4.95,t);
   lean=.5+up*1.05-blow*2.7;
   if(t<4.45){x+=dir*(.1*blow);y+=.55*Math.max(0,Math.min(1,(t-2.1)/.2))+up*.25-blow*.35;
    // the handle end stays above, the twigs hit the victim
    broom.rotation.set(0,dir>0?0:Math.PI,0);const tip=t<2.15?0:t<3.55?a*.8+.25:0;
    if(t<3.55){broom.rotation.z=-tip;broom.rotation.y=dir>0?0:Math.PI;broom.position.set(x-dir*0,y+(t<2.15?0:.0),zz+.35*(t>2.15))}
    else{broom.rotation.z=-(.25-1.5*up+3.15*blow);broom.position.set(x-dir*.35*up+dir*.15*blow,y,z)}
    if(t<2.15)broom.rotation.y=spin}
   else{const px=c.ax+dir*.42,b4=c.b4??={p:broom.position.clone(),r:broom.rotation.z};broom.rotation.y=dir>0?0:Math.PI;broom.rotation.z=mix(b4.r,0,after);broom.position.set(mix(b4.p.x,px,after),mix(b4.p.y,.07,after)+Math.sin(Math.PI*after)*.6,mix(b4.p.z,z-.3,after))}
  }
  movesAt(c,.5,'hum',()=>{for(const [n,f] of [196,294,392].entries())movesNote(f,n*.12,1.5,.07,'sine')});
  movesAt(c,.98,'swap',()=>{movesPuff(c.ax,1.1,z,'spark',18,2.2,.022,2,.5);movesNote(784,0,.6,.09,'sine')});
  movesAt(c,1.4,'bell',()=>{for(const f of [523,1046,1571])movesNote(f,0,1.6,.08,'sine')});
  movesAt(c,1.6,'fall',()=>movesNoise(0,.55,.2,2600,1.2,'bandpass',500));
  movesAt(c,2.12,'here',()=>{movesSfx.thud();movesPuff(c.vx-dir*.5,.15,z,'dust',16,1.4,.08,1,.6)});
  B.forEach((at,n)=>{movesAt(c,at-.14,'air'+n,()=>movesNoise(0,.16,.2,700,1.2,'bandpass',2600));movesAt(c,at,'blow'+n,()=>{const last=n===4;movesSfx.hit(last?1.5:1);movesNoise(0,.12,.3,4200,.7,'highpass');duel.shake=last?.42:.13;movesPuff(c.vx,[1.45,1.0,1.5,.95,.8][n],z+.25,'dust',last?26:9,last?2.8:1.5,.06,1.4,.5);if(last)movesPuff(c.vx,1,z+.25,'spark',14,3,.022,5,.3);if(!n)movesImpact(c)})});
  if(t>.45){
   const pray=movesPose({sx:.06,hx:.28,aR:-1.0,aRz:-.28,eR:-1.75,aL:-1.0,aLz:-.28,eL:-1.75,gR:0,kR:.03,gL:0,kL:.03,in:.55}),call=movesPose({sx:-.12,hx:-.5,aR:-2.55,aRz:.42,eR:-.35,aL:-2.55,aLz:.42,eL:-.35,gR:0,kR:.03,gL:0,kL:.03,in:0}),point=movesPose({sx:.04,aR:-1.5,eR:-.1,aL:-.3,aLz:.1,eL:-1.7,gR:0,kR:.03,gL:0,kL:.03,in:0}),hold=movesPose({sx:.03,hx:.05,aR:-.75,aRz:.05,eR:-1.35,aL:-.1,aLz:.12,eL:-.3,gR:0,kR:.03,gL:0,kL:.03,in:-.1});
   p.view={x:c.ax,yaw:t<5.0?dir*(t<1.95?.55:1.15):dir*.35};p.rate=11;
   p.target=t<1.3?pray:t<2.1?call:t<4.5?point:t<5.75?hold:movesP.win;
   if(!c.rig||!actors.get(c.rig))p.target=movesP.win;
   o.target=c.guardPose&&t<2.4?movesP.block:movesPose(t<1.5?movesStance:{sx:-.25,hx:-.6,aR:-1.2,eR:-1.3,aL:-1.0,eL:-1.4,gR:.2,gL:-.3,kR:.45,kL:.4});
  }
  if(t>=B[0]){
   let kick=0,n=0;B.forEach((at,i)=>{if(t>=at){kick=Math.max(kick,Math.exp(-(t-at)*9));n=i}});const s=n%2?-1:1;
   if(t<B[4]){o.view={x:c.vx+dir*.1*kick*s,roll:-dir*s*kick*.22};o.target=c.guardPose&&c.guarded?movesP.block:movesPose(Object.assign({},n%2?movesP.hurtLow:movesP.hurt,{hz:.4*s}));o.rate=28}
   else{const k=movesEase(B[4],B[4]+.75,t);o.view={x:mix(c.vx,c.endVictim,k),fall:movesEase(.15,.95,k),y:Math.sin(Math.PI*k)*1.5,roll:0,stars:t>5.0};o.target=movesP.down;o.rate=10}
  }
  if(t<1.35)movesShot([c.ax+dir*.9,1.4,z+movesFit(2.9,1.7)],[c.ax,1.2,z],42,!c.done.has('cam'));
  else if(t<2.2)movesShot([c.mid+dir*.2,1.1,z+movesFit(5.6,4.2)],[c.mid,2.1,z],50);
  else if(t<4.6)movesShot([c.mid+dir*.35,1.6,z+movesFit(5.0,3.9)],[c.mid+dir*.1,1.45,z],46);
  else if(t<5.6)movesShot([c.ax+dir*1.0,1.45,z+movesFit(3.6,2.3)],[c.ax+dir*.15,1.2,z],42);
  else movesFront(c);
  c.done.add('cam');
 }
};
if(renderer.isWebGLRenderer)movesByHero[5]='monk';
/* ---------- the super of everybody who is not in the bratva: «Сессия» ---------- */
movesSuperName.exam='СЕССИЯ';
function examBook(w,h,d,color,title){   // lies flat: w across, h thick, d deep
 const g=new T.Group(),cover=movesMat(color,{roughness:.55}),page=movesMat(0xf0e9d8,{roughness:.95}),gold=movesMat(0xd9b25a,{metalness:.5,roughness:.4}),t=h*.12;
 movesBox(g,cover,0,h/2-t/2,0,w,t,d);movesBox(g,cover,0,-h/2+t/2,0,w,t,d);movesBox(g,cover,-w/2+t/2,0,0,t,h,d);movesBox(g,page,t*.3,0,0,w-t*1.6,h-t*2,d*.95);
 for(const y of [-.3,.3])movesBox(g,gold,-w/2,0,y*d,t*.5,h*1.01,d*.03);
 if(title){const map=tex(512,384,(c,W,H)=>{c.fillStyle='#'+new T.Color(color).getHexString();c.fillRect(0,0,W,H);c.strokeStyle='#d9b25a';c.lineWidth=10;c.strokeRect(22,22,W-44,H-44);c.fillStyle='#f0dfae';c.textAlign='center';c.textBaseline='middle';c.font='800 92px Golos,system-ui';c.fillText(title,W/2,H/2)}),m=movesPart(g,new T.PlaneGeometry(w*.98,d*.98),new T.MeshStandardMaterial({map,roughness:.6}),0,h/2+.004,0,-Math.PI/2);m.name='face'}
 return g}
movesScripts.exam={length:5.7,impact:2.0,
 start(c){
  const col=[0x7a1f24,0x1f4a7a,0x23603f,0x5a3a78,0xa86a22,0x2b2f38,0x8a2f52,0x2f7076];
  c.books=col.concat(col).map((k,i)=>{const b=movesProp(c,examBook(.3+.05*(i%3),.06+.018*(i%4),.42,k));b.visible=false;b.rotation.order='YXZ';return b});
  c.big=movesProp(c,examBook(2.0,.42,1.5,0x7a1f24,'СЕССИЯ'));c.big.visible=false;
  c.shade=movesProp(c,new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0,transparent:true,opacity:0,depthWrite:false})));c.shade.rotation.x=-Math.PI/2;
  c.blows=[2.0,2.3,2.58,2.84,3.75];c.lying=true;c.endVictim=c.vx;
 },
 update(c){
  const t=c.t,{p,o,dir}=c,z=movesZ,B=c.blows,n=c.books.length;
  c.books.forEach((b,i)=>{
   const a0=i/n*Math.PI*2,rise=movesEase(.85+i*.035,1.35+i*.035,t),out=movesEase(3.3,3.7,t);b.visible=rise>0&&t<4.9;if(!b.visible)return;
   const spin=Math.max(0,t-.85)*4.6*(1-.75*out),a=a0+spin,r=mix(.25,1.02+.1*(i%3),rise),y=mix(.15,.45+(i%5)*.36,rise);
   let x=c.vx+Math.cos(a)*r,Y=y+Math.sin(t*5+i)*.05,Z=z+Math.sin(a)*r*.8,rx=Math.sin(t*6+i)*.5,rz=t*5+i;
   // four of them leave the ring and strike
   for(let k=0;k<4;k++)if(i===k*4+1){const s=k%2?1:-1,q=Math.max(0,1-Math.abs(t-B[k])/.17),e=q*q*(3-2*q),hy=[1.5,1.05,1.6,1.2][k];x=mix(x,c.vx+s*.24*dir,e);Y=mix(Y,hy,e);Z=mix(Z,z+.12,e)}
   // after the great volume lands they drop round it
   if(out>0){const f=movesEase(3.62+i*.02,3.95+i*.02,t),R=1.25+.25*(i%3),fx=c.vx+Math.cos(a0)*R*1.15,fz=z-.15+Math.sin(a0)*R*.55;x=mix(x,fx,out);Z=mix(Z,fz,out);Y=mix(Y+.5*Math.sin(Math.PI*out),movesGround+.05,f);rx=mix(rx,0,f);rz=mix(rz%6.28,0,f)}
   const gone=1-movesEase(4.6,4.9,t);b.position.set(x,Y,Z);b.rotation.set(rx,-a,rz);b.scale.setScalar(Math.max(.01,rise*gone))});
  // the great volume
  const fall=Math.max(0,Math.min(1,(t-3.2)/.55)),lift=movesEase(4.55,5.05,t);c.big.visible=t>3.15&&t<5.1;
  if(c.big.visible){const y=mix(8.5,.5,fall*fall)+Math.max(0,Math.sin((t-3.75)*16))*.1*Math.exp(-(Math.max(0,t-3.75))*7)*(t>3.75)+lift*7;c.big.position.set(c.vx,y,z);c.big.rotation.set(.12*(1-fall)+.05,dir*.12,.18*(1-fall)*dir)}
  c.shade.visible=t>2.9&&t<5;c.shade.material.opacity=.4*fall*(1-lift);c.shade.position.set(c.vx,.112,z);c.shade.scale.set(.5+.75*fall,.4+.5*fall,1);
  movesAt(c,.72,'snap',()=>{movesNoise(0,.05,.4,3600,3);movesNote(1500,0,.06,.12,'square',900);movesPuff(c.ax+dir*.35,1.75,z+.2,'spark',8,1.4,.018,3,.3)});
  movesAt(c,.9,'whirl',()=>{movesNoise(0,2.3,.13,500,.9,'bandpass',1500);movesSfx.rustle(0,2,.09)});
  B.forEach((at,k)=>movesAt(c,at,'blow'+k,()=>{const last=k===4;movesSfx.hit(last?1.5:.95);if(last){movesSfx.thud();movesNoise(0,.3,.35,300,.8,'lowpass');movesPuff(c.vx,.2,z,'dust',34,3.2,.09,1,.8);movesPuff(c.vx,.7,z+.3,'white',16,2.6,.05,2,.8)}else movesPuff(c.vx,[1.5,1.05,1.6,1.2][k],z+.25,'white',7,1.8,.035,3,.4);duel.shake=last?.5:.12;if(!k)movesImpact(c)}));
  movesAt(c,4.95,'ding',()=>{for(const [f,a] of [[784,0],[1046,.12],[1318,.24]])movesNote(f,a,.35,.09,'triangle')});
  if(t>.45){
   const call=movesPose({sx:-.04,hx:-.1,aR:-2.2,aRz:.2,eR:-.7,aL:-.2,eL:-1.2,gR:.05,kR:.06,gL:-.12,kL:.1}),lead=movesPose({sx:.05,aR:-1.55+.22*Math.sin(t*9),aRz:.18*Math.cos(t*9),eR:-.3,aL:-.3,eL:-1.4,gR:.06,kR:.08,gL:-.2,kL:.15}),slam=movesPose({sx:.4,hx:.15,aR:-.75,eR:-.1,aL:-.5,eL:-.8,gR:-.2,kR:.5,gL:-.5,kL:.6}),up=movesPose({sx:-.1,hx:-.4,aR:-2.8,aRz:.15,eR:-.15,aL:-.2,eL:-1.1,gR:.05,kR:.05,gL:-.12,kL:.1});
   p.view={x:c.ax,yaw:dir*1.15};p.rate=13;p.target=t<.95?call:t<3.1?lead:t<3.6?up:t<4.4?slam:movesP.win;
   o.target=c.guardPose&&t<2.1?movesP.block:movesPose({hy:Math.sin(t*7)*.5,hx:-.15,sx:-.05,aR:-.9,eR:-1.4,aL:-.8,eL:-1.5});o.rate=12}
  if(t>=B[0]){
   let kick=0,k=0;B.forEach((at,i)=>{if(t>=at){kick=Math.max(kick,Math.exp(-(t-at)*10));k=i}});const s=k%2?-1:1;
   if(t<B[4]){o.view={x:c.vx+dir*.12*kick*s,roll:-s*dir*kick*.2};o.target=c.guardPose&&c.guarded?movesP.block:movesPose(Object.assign({},k%2?movesP.hurtLow:movesP.hurt,{hz:.35*s}));o.rate=28}
   else{const d=movesEase(B[4]-.04,B[4]+.1,t),puff=movesEase(4.75,5.25,t);o.view={x:c.vx,fall:d,y:0,deep:mix(1,.42,d*(1-puff)),wide:1+.22*d*(1-puff),stars:t>4.7};o.target=movesP.down;o.rate=20}}
  if(t<1.1)movesShot([c.ax+dir*1.1,1.5,z+movesFit(3.1,1.8)],[c.ax+dir*.1,1.3,z],42,!c.done.has('cam'));
  else if(t<3.15)movesShot([c.vx-dir*.5+Math.sin(t*1.6)*.5,1.6,z+movesFit(4.7,3.4)],[c.vx-dir*.35,1.2,z],44);
  else if(t<4.6)movesShot([c.mid+dir*.5,1.25,z+movesFit(5.4,4.4)],[c.mid+dir*.35,mix(2.1,1.1,movesEase(3.4,3.75,t)),z],50);
  else movesFront(c);
  c.done.add('cam');
 }
};
/* ---------- where the fight goes on. The fight itself is always counted at the main building; the whole stage is carried
   to the chosen place just before the picture is drawn, and brought back afterwards ---------- */
const ARENAS=[
 ['square','Главный корпус',0,16,0],['pond','Мостик у маяка',101.1,-428.9,.087],['shore','Берег пруда',68.5,-458.8,4.712],['fountain','Фонтан',7.9,-28.8,1.745],['nuk','У НУКа',-19.2,-27.9,1.222],['mfk','У МФК',-3.7,56.4,2.705],
 ['rail','Переезд',-865.3,91.8,3.054],['station','Вокзал',-1371.9,-59.1,0],['ekat','Екатериновка',-82,-498,.5]].map(([k,n,x,z,a])=>({k,n,x,z,a}));
let ARENA=ARENAS[0];const arenaOf=k=>ARENAS.find(a=>a.k===k)||ARENAS[0],arenaMine=()=>arenaOf(phoneCfg.arena);
const fightG=new T.Group();scene.add(fightG);fightG.add(movesFx,...movesStars);
const arenaCam={p:new T.Vector3(),q:new T.Quaternion(),v:new T.Vector3()},arenaY=()=>ARENA===ARENAS[0]?0:campus.north.ground(ARENA.x,ARENA.z);
function arenaPoint(x,z=movesZ){const c=Math.cos(ARENA.a),s=Math.sin(ARENA.a),q=z-movesZ;return[ARENA.x+x*c+q*s,ARENA.z-x*s+q*c]}
function arenaJoin(){fightG.add(mark,echo,shadow,echoShadow)}
function arenaHome(){fightG.position.set(0,0,0);fightG.rotation.y=0;fightG.updateMatrixWorld(true);scene.add(mark,echo,shadow,echoShadow)}
function arenaIn(){if(ARENA===ARENAS[0]&&!fightG.position.lengthSq())return;fightG.position.set(0,0,0);fightG.rotation.y=0;fightG.updateMatrixWorld(true)}
function arenaDraw(){
 if(ARENA===ARENAS[0]){stage(0,16,performance.now()/1000);renderer.render(scene,camera);return}
 const [x,z]=arenaPoint(0,0);fightG.position.set(x,arenaY(),z);fightG.rotation.y=ARENA.a;fightG.updateMatrixWorld(true);
 arenaCam.p.copy(camera.position);arenaCam.q.copy(camera.quaternion);camera.position.applyMatrix4(fightG.matrixWorld);camera.quaternion.premultiply(fightG.quaternion);camera.updateMatrixWorld();
 stage(ARENA.x,ARENA.z,performance.now()/1000);renderer.render(scene,camera);camera.position.copy(arenaCam.p);camera.quaternion.copy(arenaCam.q);
}
/* the choice: a place, and for the owner which super */
const supWant=()=>selected===DOG_ID||typeof jackieMay==='function'&&jackieMay()&&REG.acc&&phoneCfg.sup==='jackie'?'jackie':null,supClean=k=>k==='jackie'?k:null;
function arenaTiles(box,pick){
 box.replaceChildren();const row=document.createElement('div');row.className='arenas';for(const a of ARENAS){const b=document.createElement('button');b.type='button';b.className=a===arenaMine()?'on':'';b.innerHTML=`<i class="si s-ar_${a.k}"></i>`;b.append(a.n);b.onclick=()=>{phoneCfg.arena=a.k;phoneSave();haptic('tap');pick?pick(a):arenaTiles(box)};row.append(b)}
 if(jackieMay()&&REG.acc){const s=document.createElement('div');s.className='sups';for(const [k,n,i] of [['own','Обычный супер','super'],['jackie','Супер «Джеки»','dog']]){const b=document.createElement('button');b.type='button';b.className=(phoneCfg.sup==='jackie')===(k==='jackie')?'on':'';b.innerHTML=`<i class="si s-${i}"></i>`;b.append(n);b.onclick=()=>{phoneCfg.sup=k;phoneSave();haptic('tap');arenaTiles(box,pick)};s.append(b)}box.append(s)}
 box.append(row)}
const arenaEl=document.createElement('div');arenaEl.id='arenaAsk';arenaEl.hidden=true;arenaEl.innerHTML='<div class="box"><header><b></b><button class="ib i-close" aria-label="Закрыть"></button></header><div class="pick"></div></div>';document.body.append(arenaEl);
arenaEl.onclick=e=>{if(e.target===arenaEl||e.target.closest('.i-close'))arenaShut()};
function arenaShut(){arenaEl.hidden=true;document.body.classList.remove('netpanel');PHONE||renderer.domElement.focus()}
function arenaAsk(title,done){keys.clear();arenaEl.querySelector('header b').textContent=title;arenaTiles(arenaEl.querySelector('.pick'),a=>{arenaShut();done(a)});arenaEl.hidden=false;document.body.classList.add('netpanel')}
{const b=document.createElement('div');b.id='arenaPick';document.querySelector('#choose .tip').before(b)}
addEventListener('keydown',e=>{if(e.code==='Escape'&&!arenaEl.hidden){e.stopImmediatePropagation();arenaShut()}},true);
/* ---------- Jackie: a real dog, sculpted after photos (dog/make.py). One skeleton, coat of thin shells close by ---------- */
const jackieKit=(()=>{let k=null;return()=>{
 if(k)return k;const D=JACKIE,raw=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
 const g=new T.BufferGeometry(),p=raw(D.pos,Int16Array),pos=new Float32Array(p.length),c=raw(D.col,Uint8Array),col=new Float32Array(c.length);for(let i=0;i<p.length;i++)pos[i]=p[i]/40000;for(let i=0;i<c.length;i++)col[i]=(c[i]/255)**2;
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(raw(D.nor,Int8Array),3,true));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('skinIndex',new T.BufferAttribute(raw(D.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(raw(D.sw,Uint8Array),4,true));g.setAttribute('fur',new T.BufferAttribute(raw(D.fur,Uint8Array),1,true));
 g.setIndex(new T.BufferAttribute(D.n<65536?raw(D.ix,Uint16Array):raw(D.ix,Uint32Array),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,.3,.05),1.2);
 const noise=`float jh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float jn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(jh(i),jh(i+vec3(1,0,0)),f.x),mix(jh(i+vec3(0,1,0)),jh(i+vec3(1,1,0)),f.x),f.y),mix(mix(jh(i+vec3(0,0,1)),jh(i+vec3(1,0,1)),f.x),mix(jh(i+vec3(0,1,1)),jh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
 const coat=h=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0});m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float fur;varying vec3 vRest;varying float vFur;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvRest=position;vFur=fur;${h?`transformed+=(normal+vec3(0.,-.35,-.75)*${h.toFixed(3)})*fur*${(h*.019).toFixed(5)};`:''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying float vFur;\n'+noise).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 jq=vRest+vec3(0.,.35,.75)*${(h*.013).toFixed(5)}*vFur;float js=jn(jq*vec3(640.,640.,150.));
 ${h?`if(vFur<.03||js<${(.34+h*.46).toFixed(3)})discard;diffuseColor.rgb*=${(.80+h*.34).toFixed(3)};`:`diffuseColor.rgb*=mix(1.,.74+.42*js,min(1.,vFur*4.))*(.93+.14*jn(vRest*60.));`}`)};m.customProgramCacheKey=()=>'jackie'+h;return m};
 const eye=tex(64,64,(x,w,h)=>{x.fillStyle='#e9dfd2';x.fillRect(0,0,w,h);x.fillStyle='#2a1a12';x.beginPath();x.arc(32,32,27,0,7);x.fill();const a=x.createRadialGradient(32,32,8,32,32,24);a.addColorStop(0,'#5d3a15');a.addColorStop(.7,'#a67a3a');a.addColorStop(1,'#5a3817');x.fillStyle=a;x.beginPath();x.arc(32,32,23,0,7);x.fill();x.fillStyle='#070504';x.beginPath();x.arc(32,32,11.5,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(24,22,4.6,0,7);x.fill()});
 const eg=new T.SphereGeometry(.0128,18,14);{const u=eg.attributes.uv,q=eg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+q.getX(i)/.0128*.5,q.getZ(i)>0?.5+q.getY(i)/.0128*.5:0)}
 const nose=new T.SphereGeometry(1,20,14);{const q=nose.attributes.position;for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i);x*=1+.22*y;const hole=Math.exp(-(((Math.abs(x)-.55)/.2)**2+((y+.12)/.26)**2))*(z>0?1:0);q.setXYZ(i,x,y,z*(1-hole*.45)-(Math.abs(x)<.09&&y<.2?.08:0))}nose.computeVertexNormals()}
 const band=new T.TorusGeometry(1,.075,8,40);band.scale(1,1,2.1);
 k={g,D,coat,skin:coat(0),shells:null,eye:new T.MeshStandardMaterial({map:eye,roughness:.12}),eg,nose,noseM:new T.MeshStandardMaterial({color:'#5a3832',roughness:.38}),band,bandM:new T.MeshStandardMaterial({color:'#38201c',roughness:.6}),steel:new T.MeshStandardMaterial({color:'#1b1b1d',roughness:.4,metalness:.5}),tooth:new T.MeshStandardMaterial({color:'#efe6d2',roughness:.4}),toothG:new T.ConeGeometry(.0026,.0095,6)};return k}})();
function jackieMake(){
 const K=jackieKit(),B=K.D.bones.map(([n,p,c])=>{const b=new T.Bone();b.name=n;return b}),root=new T.Group();root.rotation.order='YXZ';
 K.D.bones.forEach(([n,p,c],i)=>{const q=p<0?[0,0,0]:K.D.bones[p][2];B[i].position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);B[i].userData.rest=B[i].position.clone();if(p>=0)B[p].add(B[i])});
 const sk=new T.Skeleton(B),inv=K.D.bones.map(([,,c])=>new T.Matrix4().makeTranslation(-c[0],-c[1],-c[2]));sk.boneInverses=inv;
 const m=new T.SkinnedMesh(K.g,K.skin);m.add(B[0]);m.bind(sk,new T.Matrix4());m.frustumCulled=false;m.castShadow=true;root.add(m);
 const b=Object.fromEntries(K.D.bones.map(([n],i)=>[n,B[i]])),at=(bone,o,x,y,z)=>{const c=K.D.bones.find(q=>q[0]===bone)[2];o.position.set(x-c[0],y-c[1],z-c[2]);b[bone].add(o);return o};
 for(const s of [-1,1]){const e=at('head',new T.Mesh(K.eg,K.eye),s*.0362,.5088,.4505);e.rotation.set(-.08,s*.62,0)}
 at('head',new T.Mesh(K.nose,K.noseM),0,.4900,.5400).scale.set(.0168,.0138,.0125);
 {const [p,n]=K.D.buckle,q=at('neck',new T.Mesh(new T.BoxGeometry(.030,.027,.008),K.steel),...p);q.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...n));const r=new T.Mesh(new T.BoxGeometry(.016,.015,.010),K.bandM);r.position.z=.001;q.add(r)}
 for(const s of [-1,1]){const u=at('head',new T.Mesh(K.toothG,K.tooth),s*.0185,.4590,.508);u.rotation.x=Math.PI;const l=at('jaw',new T.Mesh(K.toothG,K.tooth),s*.0150,.4650,.498);l.scale.setScalar(.9);for(let i=0;i<4;i++){const t=at('jaw',new T.Mesh(K.toothG,K.tooth),s*(.0190+i*.0022),.4625,.484-i*.014);t.scale.set(.9,.55,.9)}}
 root.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
 return {root,mesh:m,b,sk,shells:null,phase:0,t:Math.random()*9,s:{run:0,gal:0,sit:0,lie:0,mouth:0,ears:0,wag:0,lunge:0,air:0,down:0,turn:0,look:0,nod:0,dip:0}}
}
// close by, on a strong machine, the coat stands off the skin
function jackieFur(d,on){if(on===!!d.furry)return;d.furry=on;if(on&&!d.shells){const K=jackieKit();K.shells??=[.3,.6,1].map(h=>K.coat(h));d.shells=K.shells.map(q=>{const m=new T.SkinnedMesh(K.g,q);m.bind(d.sk,new T.Matrix4());m.frustumCulled=false;d.root.add(m);return m})}for(const m of d.shells||[])m.visible=on}
/* w: speed (m/s), sit, lie, mouth, ears (1 up, -1 back), wag, lunge 0..1, air, down, turn (rad/s), look, nod: 0..1 or radians */
function jackiePose(d,w,dt){
 const s=d.s,b=d.b,ease=(k,v,r)=>s[k]+=((v||0)-s[k])*(1-Math.exp(-r*dt));d.t+=dt;const v=Math.abs(w.speed||0);
 ease('run',Math.min(1,v/1.6),9);ease('gal',v>4.2?1:0,6);for(const [k,r] of [['sit',6],['lie',6],['mouth',9],['ears',8],['wag',7],['lunge',26],['air',12],['down',10],['turn',7],['look',7],['nod',8],['dip',16]])ease(k,w[k],r);
 const len=s.gal>.5?1.15+v*.09:.42+v*.13;d.phase+=v*dt/len*Math.PI*2;const P=d.phase,A=s.run*(1-s.sit)*(1-s.lie),G=s.gal*A,Q=A-G,sit=s.sit*(1-s.lie),lie=s.lie,L=s.lunge,air=s.air,br=Math.sin(d.t*(2.2+s.mouth*9))*(.010+.012*s.mouth);
 const set=(n,x,y=0,z=0)=>b[n].rotation.set(x,y,z),amp=.42+.22*Math.min(1,v/4);
 const flex=G*.34*Math.sin(P);
 const pitch=-.60*sit-.20*L+.10*G*Math.sin(P+.7);
 b.hips.position.copy(b.hips.userData.rest);b.hips.position.y+=-.128*sit-.205*lie+Q*.010*Math.abs(Math.sin(P))+G*.035*Math.sin(P+1.2)-.02*L;b.hips.position.z+=.02*sit+.05*L;
 set('hips',pitch+flex*.5,.10*Q*Math.sin(P)+.06*Math.sin(d.t*13)*s.wag*(1-A),-.05*Q*Math.sin(P));
 set('spine',br-flex*.6+.10*sit,-.07*Q*Math.sin(P)-s.turn*.05,0);set('chest',-br-flex*.4+.08*sit,-.05*Q*Math.sin(P)-s.turn*.07,.03*Q*Math.sin(P));
 set('neck',-(pitch*.45)+.10*G+.30*lie*0-.10*L+.16*s.nod+.95*s.dip-.05*Math.sin(P*2)*Q,s.look*.45+s.turn*.06,0);
 set('head',-(pitch*.45)-.06*L+.22*s.nod-.25*s.dip+.05*Math.sin(P*2)*Q,s.look*.55,.10*Math.sin(d.t*.9)*(1-A)*(s.mouth>.4?1:.3));
 b.jaw.rotation.x=.46*Math.max(0,Math.min(1.15,s.mouth*(.86+.14*Math.sin(d.t*11))));
 for(const [n,q] of [['earR',1],['earL',-1]]){const tw=Math.max(0,Math.sin(d.t*1.3+q)*8-7.4);set(n,-.62*Math.max(0,-s.ears)-.18*G+.25*tw,-q*.35*Math.max(0,-s.ears),-q*(.22+.55*Math.max(0,-s.ears)-.10*s.ears*(s.ears>0?1:0)))}
 const wg=Math.sin(d.t*13)*s.wag;for(let i=1;i<5;i++)set('tail'+i,(i===1?.75*s.down+.25*G-.35*sit+.2*lie:-.10*i*.3+.12*G),wg*(i===1?.30:.20),wg*(i===1?.35:.12));
 for(const [sd,o] of [['R',0],['L',Math.PI]]){
  // trot: a front leg goes with the hind leg of the other side; gallop: pairs
  const f=P+o,h=P+o+Math.PI,gf=P+(o?.55:0),gh=P+Math.PI*.95+(o?.5:0);
  const sf=Math.sin(f)*amp*Q+Math.sin(gf)*.95*G,sh=Math.sin(h)*amp*Q+Math.sin(gh)*.85*G,lf=Math.max(0,Math.cos(f))*Q+Math.max(0,Math.cos(gf))*1.25*G,lh=Math.max(0,Math.cos(h))*Q+Math.max(0,Math.cos(gh))*1.1*G;
  const r=sd==='R'?1:-1;
  set('fl'+sd,-sf-.25*lf-pitch*.98-(flex*-.5)+air*-.75-1.05*lie-.55*L,0,r*.03);set('fk'+sd,.95*lf+1.0*air*.7+.0*sit-.42*lie+.25*L,0,0);set('fp'+sd,.55*lf+.5*air+1.45*lie*.0,0,0);
  set('hl'+sd,-sh-.12*lh-pitch-.78*sit-1.0*lie+.75*air-(-.35*L),0,r*(.10*sit+.12*lie));set('hk'+sd,.75*lh+1.02*sit+1.25*lie-.35*air-.25*L,0,0);set('hp'+sd,-.55*lh-.30*sit-.35*lie-.25*air-.12*L+.0*A,0,0);
 }
 d.root.rotation.z=1.42*s.down;d.root.userData.low=s.down*.10;
}

/* ---------- Jackie as a hero (for the owner only) and Jackie who lives on the campus ---------- */
var DOG_ID=8;names[DOG_ID]='Джеки';skills[DOG_ID]='Быстрые лапы, острые зубы';movesByHero[DOG_ID]='jackie';
{const c=document.createElement('canvas');c.width=c.height=144;readyFaces.then(()=>{portraits[DOG_ID]=c});const im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0,144,144);portraitUrl&&delete portraitUrl[DOG_ID]};im.src='data:image/webp;base64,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'}
const jackieOk=()=>renderer.isWebGLRenderer&&typeof JACKIE!=='undefined';
let jackieAsked=false;function jackieLoad(){if(jackieAsked||typeof JACKIE!=='undefined')return;jackieAsked=true;const s=document.createElement('script');s.src='jackiedata.js?7fe8222c';s.onerror=()=>{jackieAsked=false};document.body.append(s)}
const dogs=new Map(),dogBlob=new Map();
function dogOf(key){let d=dogs.get(key);if(!d&&jackieOk()){d=jackieMake();d.last=null;dogs.set(key,d);const b=shadow.clone();b.material=shadow.material.clone();b.scale.set(.62,.95,1);d.blob=b}return d}
function dogDrop(key){const d=dogs.get(key);if(!d)return;d.root.parent?.remove(d.root);d.blob.parent?.remove(d.blob);d.sk.dispose?.();dogs.delete(key)}
function dogHide(key){const d=dogs.get(key);if(d){d.root.visible=d.blob.visible=false;d.last=null}}
const dogV=new T.Vector3();
// puts the dog where the hidden body of the hero stands; obj: its carrier, rig: the body itself
function dogWear(key,obj,rig,dt,o={}){
 rig.visible=false;if(key==='me')shadow.material.opacity=0;else if(o.friend)o.friend.shadow.visible=false;const d=dogOf(key);if(!d)return;const r=d.root,up=obj.parent||scene;if(r.parent!==up){up.add(r);up.add(d.blob);d.last=null}
 r.visible=o.show!==false;const k=(o.size||1),f=o.fight;
 if(o.car){dogV.set(0,.86,-.03).applyQuaternion(obj.quaternion);r.position.copy(obj.position).add(dogV);r.quaternion.copy(obj.quaternion);r.scale.setScalar(1.08);d.blob.visible=false;d.last=null;jackiePose(d,{sit:1,mouth:.8,wag:.4,ears:.2,look:.3*Math.sin(d.t*.7)},dt);jackieFur(d,!CHEAP&&k>0);return}
 const x=obj.position.x,z=obj.position.z,dx=d.last?x-d.last[0]:0,dz=d.last?z-d.last[1]:0,raw=dt>0?Math.hypot(dx,dz)/dt:0;d.last=[x,z];d.v=mix(d.v||0,raw>16?0:raw,1-Math.exp(-10*dt));const yaw=obj.rotation.y;d.w=mix(d.w||0,dt>0?Math.atan2(Math.sin(yaw-(d.yaw??yaw)),Math.cos(yaw-(d.yaw??yaw)))/dt:0,1-Math.exp(-6*dt));d.yaw=yaw;
 const w={speed:d.v/k,ears:.4,mouth:d.v>2.4?.8:o.happy?1:.12,wag:d.v<.4?.7:.25,turn:T.MathUtils.clamp(d.w,-3,3),air:o.air||0};
 let y=o.y??obj.position.y,over=0,roll=0;
 if(f){const v=f.view||{},q=f.act&&f.duration?Math.sin(Math.PI*Math.min(1,1-f.act/f.duration)):0;y=Math.max(0,v.y??f.y)+.064;w.lunge=q;w.mouth=q>.1?1:.55;if(f.act>0&&!d.hit&&!duel.cine)jackieRoar(.34,.38,150);d.hit=f.act>0;w.ears=-.2;w.wag=.2;if(f.guard||f.crouch){w.lie=.55;w.ears=-1;w.mouth=.2}if(f.stun||v.stars){w.lie=.25;w.ears=-1;w.nod=.8}const fall=Math.min(1,Math.abs(obj.rotation.x)/1.5);w.down=fall;roll=obj.rotation.z;if(f.y>.05)w.air=1;if(o.win){w.sit=1;w.mouth=1;w.wag=1}if(o.beg){w.sit=.9;w.nod=-.9;w.mouth=1}}
 else{const act=o.act||'';if(TRICKS[act]){over=obj.rotation.x;roll=obj.rotation.z;w.air=TRICKS[act].kind==='a'?1:0;if(TRICKS[act].kind==='s')w.sit=1;w.mouth=1}else if(act==='down'||Math.abs(obj.rotation.x)>.5)w.down=1;else if(/^(jab|jab2|upper)$/.test(act)){w.lunge=1;w.mouth=1;w.ears=-1;if(!d.hit)jackieRoar(.34,.3,150)}else if(act==='hurt'){w.lie=.3;w.ears=-1}if(o.swim){w.speed=Math.max(1.2,w.speed);y-=.2*k;w.mouth=.3}}
 if(!f)d.hit=w.lunge===1;jackiePose(d,w,dt);r.scale.set(k*obj.scale.x,k*obj.scale.y,k*obj.scale.z);r.rotation.set(over,yaw,roll);const h=.3*k;r.position.set(x,y+d.root.userData.low*k,z);
 if(over||roll){r.position.y+=h-h*Math.cos(over)*Math.cos(roll);const b=-h*Math.sin(over),e=h*Math.sin(roll);r.position.x+=Math.sin(yaw)*b+Math.cos(yaw)*e;r.position.z+=Math.cos(yaw)*b-Math.sin(yaw)*e}
 d.blob.visible=r.visible&&!o.swim;d.blob.position.set(x-Math.sin(yaw)*.02,(o.floor||0)+.106,z);d.blob.rotation.z=yaw;d.blob.material.opacity=Math.max(.2,1-Math.max(0,y-(o.floor||0))*.5);
 jackieFur(d,!CHEAP&&r.visible&&r.getWorldPosition(dogV).distanceTo(camera.position)<9*k);
}
// once a frame, when everybody already stands where he will be drawn
function dogFrame(dt){
 const mine=(duel?picks[0]:choosing?candidate:selected)===DOG_ID;if(mine)jackieLoad();
 if(duel){for(const [i,obj,rig] of [[0,mark,body],[1,echo,echoBody]]){if(picks[i]===DOG_ID)dogWear('f'+i,obj,rig,dt,{fight:duel.f[i],size:1.5,win:duel.end&&duel.winner===i&&!duel.cine,show:!(duel.f[i].view?.y<-3)});else{rig.visible=true;dogHide('f'+i)}}dogHide('me')}
 else{dogHide('f0');dogHide('f1');if(mine){const drv=mech.driving&&!choosing;dogWear('me',mark,body,dt,choosing?{happy:1,size:1.75}:{car:drv,show:mark.visible&&!(drv&&mech.inside),floor:floorY,y:mark.position.y+.066,air:jump>.05?1:0,act:lifeAct(),swim:mechAnim?.swim})}else{if(!body.visible)body.visible=true;dogHide('me')}}
 if(NET.on)for(const p of NET.players.values()){const key='p'+p.id;if(p.hero!==DOG_ID||!p.rig){if(dogs.has(key))dogDrop(key);continue}jackieLoad();const b=p.buf.at(-1),drv=!!netSeat(p)||typeof b?.[7]==='string'&&b.length>=13;if(!p.root?.visible){dogHide(key);continue}dogWear(key,p.root,p.rig,dt,{friend:p,car:drv,floor:0,air:0,act:typeof b?.[7]==='string'&&b[7][0]==='!'?b[7].slice(1):'',size:b?.[6]===2||b?.[6]===3?1.5:1,y:p.root.position.y+.066})}
 for(const k of [...dogs.keys()])if(k[0]==='p'&&!NET.players.has(k.slice(1)))dogDrop(k);
}
function jackieBark(at,n=1,vol=1){if(typeof lifeAudio==='function')lifeAudio();const d=at?Math.hypot(at.x-player.x,at.z-player.z):0,v=vol*Math.max(0,1-d/45)**2;if(v<.02)return;for(let i=0;i<n;i++){const t=i*.24;movesNote(520+Math.random()*60,t,.11,.16*v,'sawtooth',250);movesNoise(t,.10,.20*v,1300,.9,'bandpass',600)}}

// a growl or a roar: two rough voices that shake, and breath behind them; f how deep
function jackieRoar(len=1,vol=.5,f=95,at=0){try{lifeAudio()}catch{}const out=movesOut();if(!out)return;const n=sound.currentTime+at,g=sound.createGain(),lp=sound.createBiquadFilter(),sh=sound.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*3.2)}sh.curve=c;lp.type='lowpass';lp.Q.value=2.2;lp.frequency.setValueAtTime(260,n);lp.frequency.exponentialRampToValueAtTime(1500,n+len*.32);lp.frequency.exponentialRampToValueAtTime(240,n+len);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+Math.min(.12,len*.25));g.gain.setValueAtTime(vol,n+len*.55);g.gain.exponentialRampToValueAtTime(.0001,n+len);
 const lfo=sound.createOscillator(),deep=sound.createGain(),trem=sound.createGain();lfo.type='triangle';lfo.frequency.setValueAtTime(34,n);lfo.frequency.linearRampToValueAtTime(22,n+len);deep.gain.value=.45;trem.gain.value=.6;lfo.connect(deep);deep.connect(trem.gain);
 for(const [k,t,v] of [[1,'sawtooth',.5],[1.49,'sawtooth',.28],[.5,'square',.3]]){const o=sound.createOscillator(),q=sound.createGain();o.type=t;q.gain.value=v;o.frequency.setValueAtTime(f*k*.8,n);o.frequency.exponentialRampToValueAtTime(f*k*1.55,n+len*.3);o.frequency.exponentialRampToValueAtTime(f*k*.62,n+len);o.connect(q);q.connect(trem);o.start(n);o.stop(n+len+.05)}
 trem.connect(sh);sh.connect(lp);lp.connect(g);g.connect(out);lfo.start(n);lfo.stop(n+len+.05);movesNoise(at,len*.9,vol*.5,520,.8,'bandpass',1300)}

/* ---- the giant one ---- */
movesSuperName.jackie='ДЖЕКИ';
movesScripts.jackie={length:7.65,impact:3.8,
 start(c){c.dog=null;if(jackieOk()){c.dog=jackieMake();movesProp(c,c.dog.root);c.dog.root.visible=false;c.dog.root.traverse(o=>{if(o.isMesh)o.userData.shared=true})}else jackieLoad();
  c.under=movesProp(c,new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.34,depthWrite:false})));c.under.rotation.x=-Math.PI/2;c.under.visible=false;
  c.shakes=[2.95,3.2,3.45,3.7];c.lying=true;c.endVictim=c.vx+c.dir*.55;c.endHero=c.ax},
 end(c){c.dog?.sk.dispose?.()},
 update(c,dt){
  // she stops before him and roars: the clock of the scene stands still meanwhile
  const real=c.t,H=2.3,D=1.05,roar=real>H&&real<H+D?Math.min(1,(real-H)/.16,(H+D-real)/.14):0;c.t=real<H?real:real<H+D?H:real-D;
  const t=c.t,{p,o,dir,dog}=c,z=movesZ,G=4.4,B=2.75,F=3.98,L=4.62;   // G: how many times bigger; bite, throw, landing
  const from=c.ax-dir*8.2,near=c.vx-dir*.55*G,run=movesEase(1.25,2.25,t),away=movesEase(5.35,6.4,t);
  let x=mix(from,near,run)-dir*8*away;const snap=movesEase(2.45,B,t)*(1-movesEase(4.1,4.45,t)),hold=t>=B&&t<F;
  const sw=hold?Math.sin((t-B)*Math.PI*8)*(1-.25*(t-B)):0,fling=movesEase(F-.32,F-.12,t)*-1+movesEase(F-.12,F+.05,t)*2-movesEase(F+.1,F+.6,t);
  let hx=c.vx,hy=1;
  if(dog){const r=dog.root;r.visible=t>1.2&&t<6.4;r.scale.setScalar(G);r.rotation.y=dir*Math.PI/2+(away>0?Math.PI*movesEase(5.2,5.55,t):0);
   const v=t<2.3?(1-Math.abs(run-.5)*1.2)*3.2:t>5.35?3:0;r.position.set(x,movesGround+.02,z-.05);
   jackiePose(dog,{speed:v,ears:roar?-1:t<2.4?.5:t<4.5?-1:.4,mouth:roar?1.25+.12*Math.sin(real*47):t<2.2?.7:t<B?1:hold?.22:1,wag:t<2.6||t>4.4?1:.2,lunge:snap*.6,dip:roar?.34*roar+.03*Math.sin(real*53):t<2.4?0:t<B+.12?.8:t<F?.42-.10*Math.abs(sw)+.35*Math.max(0,-fling):t<F+.35?-.35:0,nod:t<2.4?.2:0,look:hold?sw*.42:roar?.05*Math.sin(real*39):0,sit:t>4.75&&t<5.3?1:0},dt);if(!CHEAP)jackieFur(dog,true);
   r.updateMatrixWorld(true);dogV.set(0,-.004,.085);dog.b.jaw.localToWorld(dogV);if(t<F)c.jaw=[dogV.x,dogV.y,dogV.z];if(c.jaw){hx=c.jaw[0];hy=c.jaw[1]}}
  c.under.visible=t>1.2&&t<6.4;c.under.position.set(x-dir*.1*G,.115,z);c.under.scale.set(.42*G,.15*G,1);
  movesAt(c,.55,'whistle',()=>{movesNote(1500,0,.18,.09,'sine',2300);movesNote(1500,.24,.3,.09,'sine',2500)});
  for(const [n,at] of [1.3,1.48,1.66,1.84,2.02,2.2].entries())movesAt(c,at,'step'+n,()=>{movesSfx.thud();duel.shake=Math.max(duel.shake,.05+n*.03);movesPuff(mix(from,near,movesEase(1.25,2.25,at)),.15,z+.3,'dust',8,1.2,.09,1,.5)});
  if(real>H)movesAt(c,H,'roar',()=>{jackieRoar(1.25,.85,78);haptic('hit')});if(roar>.5){duel.shake=Math.max(duel.shake,.2);if(real>(c.puff||0)){c.puff=real+.09;movesPuff(near+dir*G*.62,1.35,z+.2,'white',3,2.6,.035,-.4,.45)}}
  movesAt(c,B,'bite',()=>{movesSfx.hit(1.6);movesNoise(0,.09,.4,2600,1.4);duel.shake=.42;movesPuff(c.vx,1.1,z+.3,'spark',16,2.6,.024,4,.35);c.t=real;movesImpact(c,1.2);c.t=t});
  c.shakes.forEach((at,n)=>movesAt(c,at,'shake'+n,()=>{movesNoise(0,.14,.26,500,1,'bandpass',1500);movesSfx.hit(.7);duel.shake=.16;if(n%2===0)jackieRoar(.42,.5,88)}));
  movesAt(c,F-.05,'throw',()=>{movesNoise(0,.4,.3,500,1,'bandpass',2600);duel.shake=.2});
  movesAt(c,L,'land',()=>{movesSfx.thud();movesSfx.hit(1.3);duel.shake=.5;movesPuff(c.endVictim,.15,z,'dust',26,2.4,.1,.9,.8)});
  movesAt(c,4.95,'happy',()=>jackieRoar(.8,.55,100));
  if(t>.45){p.view={x:c.ax-dir*1.05*movesEase(1.1,1.7,t)*(1-movesEase(5.9,6.5,t)),z:z+1.05*movesEase(1.0,1.6,t)*(1-movesEase(5.9,6.5,t)),yaw:t<1.1?dir*.55:dir*1.25};p.rate=11;
   p.target=t<1.15?movesPose({sx:-.05,hx:-.2,aR:-1.9,aRz:-.12,eR:-1.9,aL:-.1,aLz:.12,eL:-.3,gR:0,kR:.03,gL:0,kL:.03,in:.3}):t<4.7?movesPose({sx:.04,aR:-1.55,eR:-.08,aL:-.1,aLz:.12,eL:-.4,gR:0,kR:.03,gL:0,kL:.03,in:0}):movesP.win;
   if(t<B)o.target=c.guardPose&&t>1.6?movesP.block:movesPose(t<1.5?movesStance:{sx:-.32,hx:-.6,aR:-1.6,eR:-.9,aL:-1.4,eL:-1.0,gR:.25,gL:-.35,kR:.5,kL:.45})}
  if(t>=B&&t<F){{const k=movesEase(B,B+.16,t),a=-dir*(1.2*k+.32*sw);c.grip=a;o.view={x:mix(c.vx,hx+dir*.06+Math.sin(a)*1.0,k),y:mix(0,hy-1.0*Math.cos(a)-.05,k),z:mix(z,c.jaw?c.jaw[2]+.02:z,k),yaw:-dir*1.38*(1-k),roll:a,fall:0,shadow:true}};o.target=movesPose({sx:-.5+.5*sw,hx:-.6,aR:-2.2+sw,aRz:.6,eR:-.4,aL:-2+-sw,aLz:.7,eL:-.4,gR:.5*sw,kR:.5,gL:-.5*sw,kL:.6});o.rate=26}
  else if(t>=F){const k=Math.min(1,(t-F)/(L-F));const a0=c.grip??-dir*1.2,rl=mix(a0,-dir*Math.PI*4,k),back=movesEase(.72,1,k);o.view={x:mix(hx+Math.sin(a0),c.endVictim,k),y:Math.max(0,(hy-Math.cos(a0)-.05)*(1-k)+Math.sin(Math.PI*k)*2.0),roll:rl,yaw:-dir*1.38*back,fall:back,stars:t>L+.3};if(k>=1)o.view.roll=0;o.target=movesP.down;o.rate=12}
  if(roar)movesShot([c.vx+dir*.9,1.35,z+movesFit(3.7,2.7)],[c.vx-dir*.75,1.72,z],44);
  else if(t<1.15)movesShot([c.ax+dir*1.0,1.5,z+movesFit(2.9,1.7)],[c.ax,1.35,z],42,!c.done.has('cam'));
  else if(t<2.35)movesShot([c.mid+dir*1.6,1.25,z+movesFit(7.6,6.2)],[c.mid-dir*1.5,1.6,z],52);
  else if(t<F-.1)movesShot([c.vx+dir*.6,1.7,z+movesFit(5.2,3.9)],[c.vx-dir*.75,1.85,z],46);
  else if(t<4.75)movesShot([c.vx,2.0,z+movesFit(6.6,5)],[c.vx-dir*.4,1.9,z],50);
  else if(t<5.6)movesShot([near+dir*3.9,1.7,z+movesFit(4.8,3.4)],[near+dir*1.6,2.1,z],46);
  else movesFront(c);
  if(roar&&!c.guardPose){o.view={x:c.vx+dir*.12*roar};o.target=movesPose({sx:-.5,hx:-.35,aR:-1.75,aRz:-.1,eR:-1.7,aL:-1.75,aLz:-.1,eL:-1.7,gR:.3,gL:-.45,kR:.55,kL:.5,in:.3})}
  c.done.add('cam');c.t=real;
 }
};

/* ---- she lives here: runs about the campus, meets everybody on Ekaterinovka, licks, nips and trots off ---- */
const PET={on:false,x:0,z:0,h:0,v:0,mode:'walk',to:null,t:0,who:null,met:new Map(),pals:new Map(),pose:{},sent:0,got:0,home:'campus',bark:0,name:'Джеки, собака Клауса',tagColor:'gold'};window.PET=PET;
const petStreet=(()=>{let l=null;return()=>l??=[...campus.north.streets.ekat[0]].concat([])})(),petCampus=[[0,30],[-14,26],[14,26],[22,8],[-24,6],[-19,-28],[8,-29],[-8,-22],[24,-34],[30,-62],[-28,-52],[0,-46],[40,-20],[-40,-8]];
function petNear(x,z){let q=1e9,at=null;const l=petStreet();for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],u=c-a,v=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),X=a+u*k,Z=b+v*k,e=Math.hypot(X-x,Z-z);if(e<q){q=e;at=[X,Z,Math.atan2(u,v)]}}return[q,at]}
const petWet=(x,z)=>!WORLD.frozen&&campus.north.wet(x,z),petBad=(x,z)=>campus.blocked(x,z)||petWet(x,z)||mech.blocks?.(x,z);
function petPeople(){const l=[];if(started&&!choosing&&!duel){const q=mech.driving?mech.car:player;l.push({id:'me',x:q.x,z:q.z,drv:mech.driving,v:mech.driving?Math.hypot(q.vx||0,q.vz||0):Math.hypot(vel.x,vel.z)})}
 if(NET.on)for(const p of NET.players.values()){const b=p.buf.at(-1);if(!b||p.away||b[6])continue;const drv=typeof b[7]==='string'&&b.length>=13;l.push({id:p.id,x:drv?b[8]:b[1],z:drv?b[9]:b[2],drv,v:drv?Math.abs(b[12]||0):p.speed||0})}return l}
const petHost=()=>{if(!NET.on)return true;const me=NET.bus?.id;for(const p of NET.players.values())if(!p.away&&p.buf.length&&p.id<me)return false;return true};
const petGone=()=>selected===DOG_ID||NET.on&&[...NET.players.values()].some(p=>p.hero===DOG_ID&&!p.away);
function petGo(x,z,v,dt){   // runs towards a point, round whatever stands in the way
 const a=Math.atan2(x-PET.x,z-PET.z),step=Math.max(.35,v*.16);let best=null;for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3]){const h=a+o,X=PET.x+Math.sin(h)*step,Z=PET.z+Math.cos(h)*step;if(!petBad(X,Z)&&!petBad(PET.x+Math.sin(h)*step*2.4,PET.z+Math.cos(h)*step*2.4)){best=h;break}}
 if(best===null){PET.stuck=(PET.stuck||0)+dt;PET.v=0;return}const d=Math.atan2(Math.sin(best-PET.h),Math.cos(best-PET.h));PET.h+=d*Math.min(1,dt*7);PET.v+=(v*(Math.abs(d)>1.4?.35:1)-PET.v)*Math.min(1,dt*5);
 const X=PET.x+Math.sin(PET.h)*PET.v*dt,Z=PET.z+Math.cos(PET.h)*PET.v*dt;if(petBad(X,Z)){PET.stuck=(PET.stuck||0)+dt;PET.h+=dt*4}else{PET.x=X;PET.z=Z;PET.stuck=Math.max(0,(PET.stuck||0)-dt)}}
function petPut(x,z,h=0){let r=0,X=x,Z=z;while(petBad(X,Z)&&r<8){r+=.7;X=x+Math.sin(r*2.4)*r;Z=z+Math.cos(r*2.4)*r}PET.x=X;PET.z=Z;PET.h=h;PET.v=0;PET.stuck=0}
const petFace=(q,dt)=>{const a=Math.atan2(q.x-PET.x,q.z-PET.z),d=Math.atan2(Math.sin(a-PET.h),Math.cos(a-PET.h));PET.h+=d*Math.min(1,dt*6)};
function petMode(m,who=PET.who){PET.mode=m;PET.t=0;PET.who=who}
function petThink(dt,now){
 const L=petPeople();if(!L.length)return;PET.t+=dt;const seen=(x,z,r)=>L.some(q=>Math.hypot(q.x-x,q.z-z)<r),q=L.find(p=>p.id===PET.who),dist=q?Math.hypot(q.x-PET.x,q.z-PET.z):1e9;
 // anybody on Ekaterinovka who has not been met for a minute and a half
 if(!['run','cute','nip','back'].includes(PET.mode)){const s=L.map(p=>[p,petNear(p.x,p.z)]).filter(([p,n])=>n[0]<11&&now-(PET.met.get(p.id)||-1e9)>9e4).sort((a,b)=>Math.hypot(a[0].x-PET.x,a[0].z-PET.z)-Math.hypot(b[0].x-PET.x,b[0].z-PET.z))[0];
  if(s){const [p]=s;if(Math.hypot(p.x-PET.x,p.z-PET.z)>48){const l=petStreet();let best=null;for(let i=1;i<l.length;i++)for(let k=0;k<1;k+=.1){const X=l[i-1][0]+(l[i][0]-l[i-1][0])*k,Z=l[i-1][1]+(l[i][1]-l[i-1][1])*k,d=Math.hypot(X-p.x,Z-p.z);if(d>20&&d<44&&!petBad(X,Z)){const e=Math.abs(d-30);if(!best||e<best[0])best=[e,X,Z]}}if(best)petPut(best[1],best[2],Math.atan2(p.x-best[1],p.z-best[2]))}PET.home='street';PET.start=now;petMode('run',p.id);PET.bark=0}}
 const P=PET.pose={mouth:PET.v>2.4?.8:.35,ears:.4,wag:.4,sit:0,lunge:0,look:0,nod:0};
 const meet=['run','cute','nip','back'].includes(PET.mode);if(meet&&(!q||now-PET.start>19500)){PET.met.set(PET.who,now);petMode('walk',null);PET.to=null}
 else if(PET.mode==='run'){P.mouth=1;P.wag=1;const v=q.drv?Math.min(8.5,Math.max(4.5,q.v+2)):5.6,near=q.drv?3.1:1.35;if(dist>near)petGo(q.x,q.z,v,dt);else{PET.v*=Math.exp(-8*dt);petFace(q,dt)}
  if(q.drv){P.ears=-.4;if((PET.bark-=dt)<0){PET.bark=1.1+Math.random();petBark(2)}if(PET.t>13){PET.met.set(PET.who,now);petMode('walk',null)}}else if(dist<near+.25&&q.v<4)petMode('cute');}
 else if(PET.mode==='cute'){   // what a sweet dog
  P.mouth=1;P.wag=1;P.ears=-.5;P.nod=-.7;P.look=.25*Math.sin(now*.002);if(dist>2.4){petGo(q.x,q.z,5.5,dt)}else{PET.v*=Math.exp(-9*dt);petFace(q,dt);P.sit=PET.t>.5&&PET.t<3.6?1:0}if(q.drv)petMode('run');else if(PET.t>4.1&&dist<2.6)petMode('nip')}
 else if(PET.mode==='nip'){P.ears=-1;P.mouth=1;P.wag=0;if(!PET.bit){if(dist>.95)petGo(q.x,q.z,6.5,dt);else{PET.bit=now;petNip(PET.who)}if(PET.t>3){PET.bit=now}}P.lunge=PET.bit?Math.max(0,1-(now-PET.bit)/260):0;if(PET.bit&&now-PET.bit>300){PET.bit=0;PET.met.set(PET.who,now);const a=Math.atan2(PET.x-q.x,PET.z-q.z);PET.to=[PET.x+Math.sin(a)*4.5,PET.z+Math.cos(a)*4.5];petMode('back')}}
 else if(PET.mode==='back'){P.mouth=.9;P.wag=1;if(PET.t<1.9&&Math.hypot(PET.to[0]-PET.x,PET.to[1]-PET.z)>.6)petGo(...PET.to,3.4,dt);else{PET.v*=Math.exp(-8*dt);petFace(q,dt);P.sit=1;P.look=.3*Math.sin(now*.0015)}if(PET.t>5){petMode('walk',null);PET.to=null}}
 else{
  // nobody waits on the street: she goes home to the campus, unseen
  const street=petNear(PET.x,PET.z)[0]<60&&PET.z<-300;if(street&&!L.some(p=>petNear(p.x,p.z)[0]<70)||!street&&PET.z<-200){const at=petCampus[Math.random()*petCampus.length|0];if(!seen(PET.x,PET.z,60)){petPut(...at);PET.home='campus';PET.to=null}}
  if(PET.mode==='friend'){P.mouth=1;P.wag=1;P.ears=-.4;P.nod=-.6;if(!q||q.drv||PET.t>14){petMode('walk',null);PET.to=null}else if(dist>1.5&&PET.t<11)petGo(q.x,q.z,dist>6?5:2.6,dt);else{PET.v*=Math.exp(-8*dt);petFace(q,dt);P.sit=1}}
  else if(PET.mode==='rest'){P.sit=1;P.mouth=.8;P.look=.6*Math.sin(now*.0007);PET.v*=Math.exp(-8*dt);if(PET.t>PET.rest)petMode('walk',null)}
  else{if(!PET.to||Math.hypot(PET.to[0]-PET.x,PET.to[1]-PET.z)<1.2||PET.stuck>1.4||PET.t>26){PET.stuck=0;const again=!!PET.to;PET.t=0;if(petNear(PET.x,PET.z)[0]<40&&PET.z<-300){const l=petStreet(),i=1+Math.random()*(l.length-1)|0;PET.to=[l[i][0],l[i][1]]}else{const c=[...petCampus].sort(()=>Math.random()-.5)[0];PET.to=c}PET.fast=Math.random()<.45;
     const pal=L.filter(p=>!p.drv&&Math.hypot(p.x-PET.x,p.z-PET.z)<45&&now-(PET.pals.get(p.id)||-1e9)>6e4)[0];if(pal&&PET.home==='campus'){PET.pals.set(pal.id,now);petMode('friend',pal.id);if(Math.random()<.5)petBark(1)}else if(again&&Math.random()<.35){PET.rest=3+Math.random()*5;petMode('rest',null)}}
   if(PET.mode==='walk')petGo(...PET.to,PET.fast?4.8:1.9,dt)}}
}
function petBark(n){jackieBark(PET,n);PET.woof=(PET.woof||0)+1;PET.woofN=n}
function petNip(id){if(id==='me')petBite();else{NET.bus?.send(id,{k:'nip'})}jackieBark(PET,1,.8)}
function petBite(){if(duel||choosing||mech.driving||!started)return;HIT.act='hurt';HIT.until=performance.now()+480;HIT.push=[(player.x-PET.x)*1.6,(player.z-PET.z)*1.6];movesSfx.hit(.55);haptic('hit');notify('Джеки тебя цапнула')}
function petGot(id,m){if(!Array.isArray(m.v)||m.v.length<9||!m.v.slice(0,9).every(Number.isFinite))return;if(petHost()&&id>NET.bus.id)return;const v=m.v;PET.got=performance.now();PET.net={x:netNum(v[0],-2500,2500),z:netNum(v[1],-2500,2500),h:v[2],v:netNum(v[3],0,12)};PET.pose={sit:netNum(v[4],0,1),mouth:netNum(v[5],0,1),ears:netNum(v[6],-1,1),wag:netNum(v[7],0,1),lunge:netNum(v[8],0,1),nod:v[4]?-.6:0};if(v[9]!==PET.woof){if(PET.woof!==undefined&&v[9])jackieBark({x:v[0],z:v[1]},netNum(v[10]|0,1,3));PET.woof=v[9]}}
function petStep(dt){
 const now=performance.now(),gone=!started||duel||choosing||!renderer.isWebGLRenderer||petGone();if(gone){dogHide('pet');if(PET.tag)PET.tag.visible=false;if(!petGone()&&NET.on&&petHost()&&duel){}return}
 if(!PET.on){PET.on=true;petPut(6,27,Math.PI)}
 if(petHost()||now-PET.got>9000){petThink(dt,now);if(NET.on&&petHost()){const moving=PET.v>.2||PET.pose.lunge>0;for(const p of NET.players.values()){const b=p.buf.at(-1);if(!b||Math.hypot(b[1]-PET.x,b[2]-PET.z)>150&&now-(p.pet||0)<4000)continue;const gap=NET.bus.isDirect(p.id)?moving?120:500:moving?700:2500;if(now-(p.pet||-1e9)<gap)continue;p.pet=now;const P=PET.pose;NET.bus.send(p.id,{k:'dog',v:[netRound(PET.x),netRound(PET.z),netRound(PET.h),netRound(PET.v),netRound(P.sit||0),netRound(P.mouth||0),netRound(P.ears||0),netRound(P.wag||0),netRound(P.lunge||0),PET.woof||0,PET.woofN||1]})}}}
 else if(PET.net){const n=PET.net,age=Math.min(.8,(now-PET.got)/1000),X=n.x+Math.sin(n.h)*n.v*age,Z=n.z+Math.cos(n.h)*n.v*age,far=Math.hypot(X-PET.x,Z-PET.z)>9,k=far?1:1-Math.exp(-7*dt);PET.x+=(X-PET.x)*k;PET.z+=(Z-PET.z)*k;PET.h+=Math.atan2(Math.sin(n.h-PET.h),Math.cos(n.h-PET.h))*(far?1:1-Math.exp(-8*dt));PET.v=n.v}
 const d2=Math.hypot(PET.x-camera.position.x,PET.z-camera.position.z);if(d2<150)jackieLoad();const d=d2<(CHEAP?70:110)?dogOf('pet'):null;if(!d){dogHide('pet');if(PET.tag)PET.tag.visible=false;return}
 const r=d.root,g=campus.north.ground(PET.x,PET.z);if(r.parent!==scene)scene.add(r,d.blob);r.visible=d.blob.visible=true;PET.y=PET.y===undefined?g:mix(PET.y,g,1-Math.exp(-12*dt));const turn=dt>0?Math.atan2(Math.sin(PET.h-(d.yaw??PET.h)),Math.cos(PET.h-(d.yaw??PET.h)))/dt:0;d.yaw=PET.h;
 jackiePose(d,{...PET.pose,speed:PET.v,turn:T.MathUtils.clamp(turn,-3,3)},dt);r.rotation.set(0,PET.h,0);r.scale.setScalar(1.12);r.position.set(PET.x,PET.y+.066,PET.z);d.blob.position.set(PET.x,PET.y+.107,PET.z);d.blob.rotation.z=PET.h;
 jackieFur(d,!CHEAP&&d2<9);netTag(PET);if(d2<42)nickPut(PET.tag,PET.x,PET.y+1.02,PET.z);else PET.tag.visible=false;
}
/* ---------- own hero, part two: wardrobe catalogue, assembly of the dressed hero (wardrobe.js holds the body and the cloth) ---------- */
// cfg.wear: slot -> [item, colour, second colour, pattern]; slots without an entry are empty.
const CR_ITEMS={
 top:[['tee','Футболка'],['longsleeve','Лонгслив'],['tank','Майка'],['crop','Укороченная футболка'],['polo','Поло'],['shirt','Рубашка'],['shirtshort','Рубашка, короткий рукав'],['blouse','Блузка'],['sweater','Свитер'],['turtleneck','Водолазка'],['hoodie','Худи'],['dress','Платье'],['sundress','Сарафан'],['longdress','Платье в пол'],['knitdress','Вязаное платье']],
 outer:[['denimjacket','Джинсовка'],['leatherjacket','Кожаная куртка'],['bomber','Бомбер'],['blazer','Пиджак'],['cardigan','Кардиган'],['vest','Жилет'],['puffer','Пуховик'],['coat','Пальто'],['parka','Парка']],
 bot:[['jeans','Джинсы'],['slim','Узкие джинсы'],['wide','Широкие джинсы'],['classic','Брюки'],['joggers','Спортивные штаны'],['cargo','Карго'],['shorts','Шорты'],['sportshorts','Спортивные шорты'],['leggings','Леггинсы'],['skirt','Юбка до колена'],['pleated','Юбка в складку'],['pencil','Юбка-карандаш'],['longskirt','Длинная юбка']],
 shoe:[['sneakers','Кроссовки'],['hightops','Высокие кеды'],['boots','Ботинки'],['classicshoes','Туфли'],['loafers','Лоферы'],['heels','Туфли на каблуке'],['flats','Балетки'],['highboots','Сапоги'],['winterboots','Зимние сапоги'],['sandals','Сандалии']],
 hat:[['cap','Кепка'],['capback','Кепка назад'],['beanie','Шапка'],['pompom','Шапка с помпоном'],['earflap','Ушанка'],['fedora','Шляпа'],['straw','Соломенная шляпа'],['bandana','Бандана'],['headscarf','Платок'],['headband','Повязка'],['hood','Капюшон'],['phones','Наушники']],
 eye:[['round','Круглые'],['square','Прямоугольные'],['thin','Тонкая оправа'],['sun','Солнечные'],['drops','Тёмные капли'],['sport','Спортивные']],
 neck:[['scarf','Шарф'],['tie','Галстук'],['bow','Бабочка'],['chain','Цепочка'],['cross','Крестик'],['beads','Бусы']],
 ear:[['studs','Гвоздики'],['rings','Кольца'],['pend','Подвески']],
 wrist:[['watch','Часы'],['band','Браслет'],['both','Часы и браслет']],
 back:[['pack','Рюкзак'],['sling','Сумка через плечо']],
 hand:[['gloves','Перчатки'],['mitts','Без пальцев']],
 waist:[['belt','Ремень']]};
const CR_SLOTS=Object.keys(CR_ITEMS),CR_MUST={top:'tee',bot:'jeans',shoe:'sneakers'},CR_DRESS=new Set(['dress','sundress','longdress','knitdress']),CR_SKIRT=new Set(['skirt','pleated','pencil','longskirt']),CR_LONGOUT=new Set(['coat','parka']);
const crHex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():d;
function crWear(o,old){   // only known things, only sane values; a hero from before the wardrobe is dressed as he was
 const w={};if(!o||typeof o!=='object'){const c=old||{},pat=[0,1,2,3][c.pat|0]||0;return{top:[c.top===1?'shirt':'tee',crHex(c.topA,'#23406b'),crHex(c.topB,'#e9e4d6'),pat],bot:['jeans',crHex(c.pants,'#2a2f38'),'#1c1f24',0],shoe:['sneakers',crHex(c.shoes,'#e9e7e2'),'#f3f1ea',0]}}
 for(const s of CR_SLOTS){const q=o[s];if(!Array.isArray(q)||!CR_ITEMS[s].some(i=>i[0]===q[0]))continue;w[s]=[q[0],crHex(q[1],'#23406b'),crHex(q[2],'#e9e4d6'),q[3]>0&&q[3]<=10?q[3]|0:0]}
 for(const s in CR_MUST)w[s]??=[CR_MUST[s],'#3f5675','#e9e4d6',0];return w}
/* ---- assembly ---- */
const crNear=new Map();
function crKnn(key,n,at,ok,K=3){   // which places of the body lie nearest; found once
 let m=crNear.get(key);if(m)return m;const B=WARD.body,L=[];for(let i=0;i<B.n;i++)if(ok(i))L.push(i);
 const cell=.035,grid=new Map(),kk=(x,y,z)=>(x+64)*16384+(y+16)*128+(z+64);for(const i of L){const k=kk(Math.floor(B.P[i*3]/cell),Math.floor(B.P[i*3+1]/cell),Math.floor(B.P[i*3+2]/cell));const g=grid.get(k);g?g.push(i):grid.set(k,[i])}
 const I=new Int32Array(n*K).fill(-1),Q=new Float32Array(n*K);
 for(let v=0;v<n;v++){const q=at(v);if(!q)continue;const [x,y,z]=q,a=Math.floor(x/cell),b=Math.floor(y/cell),c=Math.floor(z/cell);let best=[];for(let r=1;r<4&&best.length<K;r++){best=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){const g=grid.get(kk(a+i,b+j,c+k));if(!g)continue;for(const e of g){const d=(B.P[e*3]-x)**2+(B.P[e*3+1]-y)**2+(B.P[e*3+2]-z)**2;if(best.length<K||d<best[best.length-1][0]){best.push([d,e]);best.sort((p,q)=>p[0]-q[0]);if(best.length>K)best.pop()}}}}
  let s=0;best.forEach(([d,e],i)=>{I[v*K+i]=e;s+=Q[v*K+i]=1/(d+1e-6)});for(let i=0;i<K;i++)Q[v*K+i]/=s||1}
 m={I,Q,K};if(crNear.size>14)crNear.delete(crNear.keys().next().value);crNear.set(key,m);return m}
const crGive=(m,v,D,o)=>{o[0]=o[1]=o[2]=0;for(let i=0;i<m.K;i++){const e=m.I[v*m.K+i];if(e<0)continue;const w=m.Q[v*m.K+i];o[0]+=D[e*3]*w;o[1]+=D[e*3+1]*w;o[2]+=D[e*3+2]*w}return o};
const crPrints=new Map();
function crPrint(txt){if(!txt)return null;let t=crPrints.get(txt);if(t)return t;const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,512);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
 for(const [y,h] of [[128,150],[384,210]]){let s=h;do{g.font=`900 ${s}px Golos,system-ui,sans-serif`;s-=6}while(g.measureText(txt).width>236&&s>30);g.fillText(txt,128,y+6)}
 t=new T.CanvasTexture(c);t.anisotropy=4;t.colorSpace=T.NoColorSpace??'';if(crPrints.size>12){const k=crPrints.keys().next().value;crPrints.get(k).dispose();crPrints.delete(k)}crPrints.set(txt,t);return t}
const crLum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
const crCov=new Map();
function crPatch(keys){   // small bare spots in the middle of cloth are covered as well
 const k=keys.join(),old=crCov.get(k);if(old)return old;const B=WARD.body,cov=WARD.cover(keys).slice(),up=new Int32Array(B.n).map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},n=new Map();
 for(let t=0;t<B.idx.length;t+=3)for(let q=0;q<3;q++){const a=B.idx[t+q],b=B.idx[t+(q+1)%3];if(!cov[a]&&!cov[b])up[find(a)]=find(b)}for(let i=0;i<B.n;i++)if(!cov[i])n.set(find(i),(n.get(find(i))||0)+1);for(let i=0;i<B.n;i++)if(!cov[i]&&n.get(find(i))<30)cov[i]=1;
 if(crCov.size>8)crCov.delete(crCov.keys().next().value);crCov.set(k,cov);return cov}
const crCut=(H,i0,f)=>{const L=[];for(let t=i0;t<H.idx.length;t+=3)if(!(f(H.pos[H.idx[t]*3+1])&&f(H.pos[H.idx[t+1]*3+1])&&f(H.pos[H.idx[t+2]*3+1])))L.push(H.idx[t],H.idx[t+1],H.idx[t+2]);H.idx.length=i0;for(const v of L)H.idx.push(v)};
function crDress(cfg,S){   // everything worn over the body, as one heap; also what of the skin is hidden
 const w=cfg.wear,H=WARD.heap(),keys=[],dress=CR_DRESS.has(w.top[0]),outer=w.outer,cloth=(s,o={})=>{const [k,a,b,pat]=w[s];keys.push(k);const P=WARD.dress(k,S,o.thin??1,o.gap??.0035,o.tuck??9);WARD.add(H,k,P,{a,b,pat,trim:s==='shoe'?b:undefined,print:s==='top'&&cfg.txt?1:0,btn:s==='shoe'?undefined:crLum(a)>.62?'#4a4038':'#e4e1d8',...o.add});return P};
 cloth('top',{thin:outer?.35:w.top[0]==='tank'||w.top[0]==='sundress'?.45:1,gap:outer?.0015:.0035});const hy=WARD.piece(w.top[0]).hy+.004,long=dress?9:hy;
 if(outer)cloth('outer',{gap:.009});
 const sh=w.shoe[0],into=sh==='highboots'?.40:sh==='winterboots'?.27:sh==='boots'&&/^(slim|leggings|joggers)$/.test(w.bot[0])?.17:sh==='hightops'&&/^(slim|leggings)$/.test(w.bot[0])?.12:-1;   // trousers go into high boots
 const bottom=(k,a,b,pat,tuck)=>{keys.push(k);const i0=H.idx.length;WARD.add(H,k,WARD.dress(k,S,1,.0035,tuck,k==='under'?-1:into),{a,b,pat});if(into>.15&&k!=='under')crCut(H,i0,y=>y<into-.045)};
 if(dress)bottom('under','#17181b','#17181b',0,.8);else{bottom(w.bot[0],w.bot[1],w.bot[2],w.bot[3],outer?Math.min(long,WARD.piece(outer[0]).hy+.004):long);if(CR_SKIRT.has(w.bot[0]))bottom('under','#17181b','#17181b',0,.8)}
 {const i0=H.idx.length;cloth('shoe',{add:{pat:0}});if(into<0&&!dress&&(sh==='boots'||sh==='hightops')&&!CR_SKIRT.has(w.bot[0])&&!/shorts/.test(w.bot[0]))crCut(H,i0,y=>y>.125)}
 return{H,keys,cov:crPatch(keys)}}
function crMake(id,own,atlas,headUv){   // the same record as markData gives, for a hero from the wardrobe
 const meta=MARK3D.meta,source=meta.heroes[own.base],hero={...source,head:{...source.head,tone:atlas.tone,arm:atlas.arm}},raw=heroShared.raw,B=WARD.body,S=WARD.shape(own),wearing=crDress(own,S),H=wearing.H,cov=wearing.cov;
 hero.head.sleeve=[0,0,0,0];const h=mfUnpack(raw,meta.hands,atlas.clean),nh=meta.hands.n;
 // hands and head in rest, then the face and the body sliders
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(h.pos.slice(),3));hg.setAttribute('uv',new T.BufferAttribute(h.kind,2));hg.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(h.si),4));hg.setAttribute('skinWeight',new T.BufferAttribute(h.sw,4));hg.setIndex(new T.BufferAttribute(h.idx,1));
 const P0=h.pos,arm=crKnn('hands',nh,i=>[P0[i*3],P0[i*3+1],P0[i*3+2]],i=>B.part[i]===3),neck=crKnn('neck',h.n-nh,i=>{const y=P0[(i+nh)*3+1];return y<1.72?[P0[(i+nh)*3],y,P0[(i+nh)*3+2]]:null},i=>B.part[i]===0&&B.P[i*3+1]>1.4),o=[0,0,0];
 ME.move=(x,y,z,a,i)=>{if(i===undefined)return[x,y,z];if(i<nh)crGive(arm,i,S.D,o);else if(y<1.72)crGive(neck,i-nh,S.D,o);else return[x,y,z];return[x+o[0],y+o[1],z+o[2]]};
 try{meShape(hg,0,own,headUv,own.base,atlas.disp)}finally{ME.move=null}
 // the bare body where no cloth lies; arms from the shoulder down belong to the hands' model
 const keep=[],skin=new Int32Array(B.n).fill(-1),sk=[];for(let t=0;t<B.idx.length;t+=3){const a=B.idx[t],b=B.idx[t+1],c=B.idx[t+2];if(cov[a]&&cov[b]&&cov[c])continue;let low=1,high=1;for(const v of [a,b,c]){if(!(B.part[v]===3&&B.P[v*3+1]<1.338))low=0;if(B.P[v*3+1]<1.572)high=0}if(low||high)continue;for(const v of [a,b,c]){if(skin[v]<0){skin[v]=sk.length;sk.push(v)}keep.push(skin[v])}}
 // arms under sleeves are not drawn
 const hid=new Uint8Array(nh);for(let i=0;i<nh;i++){const e=arm.I[i*3];hid[i]=e>=0&&cov[e]&&cov[arm.I[i*3+1]]&&cov[arm.I[i*3+2]]?1:0}
 const m=crMeasure(hg,nh,atlas),hat=own.wear.hat?.[0],hs=hat==='phones'||hat==='headband'?crHatShape(m,'bandana'):hat?crHatShape(m,hat):null,pressing=hs&&hat!=='phones'&&hat!=='headband'?hs.press:null;
 crGear(H,own,S,m,hg,nh,{idx:h.idx.subarray(0,meta.hands.ni),si:h.si,sw:h.sw});if(hs&&hat!=='phones')crHat(H,hat,own.wear.hat[1],own.wear.hat[2],own.wear.hat[3],m,hs);if(crGear.hide)for(let i=0;i<nh;i++)if(crGear.hide(i))hid[i]=1;
 const N0=H.n,N1=sk.length,n=N0+N1+h.n,at=N0+N1,pos=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*3).fill(1),si=new Uint16Array(n*4),sw=new Float32Array(n*4),dir=new Int8Array(n*4),key=new Uint8Array(n*4),pa=new Uint16Array(n*4),pb=new Uint16Array(n*4);
 pos.set(H.pos);col.set(H.col);si.set(H.si);sw.set(H.sw);dir.set(H.c2);key.set(H.key);pa.set(H.rest);pb.set(H.plan);
 for(let i=0;i<N1;i++){const v=sk[i],q=N0+i,shrink=B.part[v]===3?.0009:0;for(let a=0;a<3;a++)pos[q*3+a]=S.P[v*3+a]-S.N[v*3+a]*shrink;uv[q*2]=6;for(let a=0;a<4;a++){si[q*4+a]=B.si[v*4+a];sw[q*4+a]=B.sw[v*4+a]/255}dir[q*4+2]=127}
 pos.set(hg.attributes.position.array,at*3);uv.set(h.kind,at*2);si.set(h.si,at*4);sw.set(h.sw,at*4);dir.set(h.nrm,at*4);key.set(h.key,at*4);pa.set(h.uvA,at*4);pb.set(h.uvB,at*4);
 const I=H.idx.slice(),c0=I.length;for(const v of keep)I.push(v+N0);const hi=meta.hands.ni;for(let t=0;t<hi;t+=3){const a=h.idx[t],b=h.idx[t+1],c=h.idx[t+2];if(hid[a]&&hid[b]&&hid[c])continue;I.push(a+at,b+at,c+at)}
 const cut=I.length-hi-c0;for(let t=hi;t<h.idx.length;t+=3){const a=h.idx[t],b=h.idx[t+1],d=h.idx[t+2];if(P0[a*3+1]<1.535&&P0[b*3+1]<1.535&&P0[d*3+1]<1.535)continue;I.push(a+at,b+at,d+at)}
 const geo=new T.BufferGeometry(),set=(k,a,s,q)=>geo.setAttribute(k,new T.BufferAttribute(a,s,q));set('position',pos,3);set('uv',uv,2);set('color',col,3);set('skinIndex',si,4);set('skinWeight',sw,4);set('headDir',dir,4,true);set('headKey',key,4,true);set('photoA',pa,4,true);set('photoB',pb,4,true);geo.setIndex(I);geo.computeVertexNormals();
 {const N=geo.attributes.normal,weld=new Map();for(let i=N0;i<n;i++){const k=Math.round(pos[i*3]*1e4)*73856093^Math.round(pos[i*3+1]*1e4)*19349663^Math.round(pos[i*3+2]*1e4)*83492791;const a=weld.get(k);if(a){a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);a.push(i)}else weld.set(k,[N.getX(i),N.getY(i),N.getZ(i),i])}for(const a of weld.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(let q=3;q<a.length;q++)N.setXYZ(a[q],a[0]/l,a[1]/l,a[2]/l)}N.array.set(H.nor)}
 const hair=crHair(geo,at,own,m,hs&&pressing?hs:null,hat,atlas);
 const ward=WARD.material(crPrint(own.txt));ward.userData.printCol.value.set(own.wear.top[2]);const head=headsMaterial(atlas.t,hero.head),end=c0;
 geo.addGroup(0,c0,0);geo.addGroup(c0,0,1);geo.addGroup(c0,0,2);geo.addGroup(c0,I.length-c0,3);
 const bones={};for(const k in meta.bones){const a=meta.bones[k],j=S.J[k];bones[k]=j&&!/^(neck|head)$/.test(k)?[a[0]+j[0],a[1]+j[1],a[2]+j[2]]:a}
 const sole=[];for(let i=0;i<N0;i+=3)if(pos[i*3+1]<.02)sole.push(i);if(!sole.length)sole.push(0);
 return{hair,geo,materials:[ward,ward,ward,head],sole,solid:I.length,bones,collar:false,tall:1+own.tall*.075,shirt:own.topA};
}
/* ---- the face: every feature has its own sliders ---- */
var CR_FACE={eyeS:0,eyeW:0,eyeH:0,eyeD:0,eyeY:0,eyeT:0,browY:0,browT:0,browA:0,browD:0,nosW:0,nosL:0,nosT:0,nosB:0,nosD:0,lipW:0,lipF:0,lipY:0,lipC:0,chinW:0,chinL:0,chinF:0,cheekB:0,foreH:0,earS:0,earO:0,skull:0};
const CR_AMT={lash:0,shad:0,lipA:.6,blush:0,freck:0,age:0,beardA:1,irisA:1},CR_COL=['iris','browC','lipsC','shadC','beardC','skinC'],CR_BROWS=['Свои','Прямые','Дугой','Мягкие','Густые','Тонкие','Домиком'],CR_BEARD=['Своя','Щетина','Короткая','Полная','Эспаньолка','Усы','Усы и бородка','Шкиперская','Бакенбарды','Гладко'];
/* ready faces: people who do not exist (drawn by a neural network), stored like a selfie: picture, points, depth */
let crFaces=null;const crFaceFile=()=>crFaces??=(async()=>{const r=await fetch((window.NET_LIB||'')+'ward-faces.json');if(!r.ok)throw Error('faces');return r.json()})().catch(e=>{crFaces=null;console.warn(e);return[]});
async function crResolve(cfg){if(cfg.face||!cfg.fid)return cfg;const f=(await crFaceFile())[cfg.fid-1];return f?{...cfg,face:f.f,pts:f.p,ptz:f.z}:cfg}
function crClean(c,o){for(const k in CR_AMT){const v=+o[k];c[k]=Number.isFinite(v)?Math.max(0,Math.min(1,v)):CR_AMT[k]}for(const k of CR_COL)c[k]=crHex(o[k],'');c.brow=o.brow>0&&o.brow<CR_BROWS.length?o.brow|0:0;c.beard=o.beard>0&&o.beard<CR_BEARD.length?o.beard|0:0;c.fid=c.face?0:o.fid>0&&o.fid<=99?o.fid|0:c.sex?9:3;c.wig=o.wig>=0&&o.wig<CR_HAIR.length?o.wig|0:0}
// How far the features move: from places on the front photo (u,v), in parts of that photo.
function crField(cfg,B,field){
 const at=i=>[B[i*2],B[i*2+1]],mean=l=>{const o=[0,0];for(const i of l){o[0]+=B[i*2]/l.length;o[1]+=B[i*2+1]/l.length}return o},used=Object.keys(CR_FACE).some(k=>cfg[k]);if(!used)return field;
 const E=[[33,133,159,145,-1],[263,362,386,374,1]].map(([a,b,t,l,s])=>{const A=at(a),C=at(b);return{c:mean([a,b,t,l]),w:Math.hypot(A[0]-C[0],A[1]-C[1])/2,s}}),W=E[0].w,BR=[[[70,63,105,66,107,46,53,52,65,55],-1],[[300,293,334,296,336,276,283,282,295,285],1]].map(([l,s])=>({c:mean(l),s})),nose=at(4),root=at(168),base=at(2),mouth=mean([61,291,13,14]),mw=Math.abs(at(291)[0]-at(61)[0])/2,chin=at(152),cx=root[0]*.5+nose[0]*.5,cb=[[at(117),-1],[at(346),1]],top=at(10),jaw=at(172)[1],G=(d,s)=>Math.exp(-(d*d)/(2*s*s));
 return(u,v)=>{const o=field(u,v);let dx=o[0],dy=o[1],dz=o[2];
  for(const e of E){const x=u-e.c[0],y=v-e.c[1],f=G(Math.hypot(x,y*1.25)/W,.78);if(f<.004)continue;const s=cfg.eyeS*.34,a=cfg.eyeT*.34*e.s,sx=s+cfg.eyeW*.38,sy=s+cfg.eyeH*.5;dx+=f*(x*sx+y*a*.4+e.s*cfg.eyeD*W*.5);dy+=f*(y*sy-x*a+cfg.eyeY*W*-.42)}
  for(const e of BR){const x=u-e.c[0],y=v-e.c[1],f=G(x/W,1.25)*G(y/W,.5);if(f<.004)continue;dy+=f*(-cfg.browY*W*.5+y*cfg.browT*.75-x*e.s*cfg.browA*.38);dx+=f*e.s*cfg.browD*W*.4}
  {const x=u-cx,al=G(x/W,.75)*G((v-nose[1])/W,.72),len=meStep(root[1]+W*.3,nose[1],v)*(1-meStep(base[1]+W*.1,mouth[1]+W*.2,v))*G(x/W,.95),br=G(x/W,.42)*meStep(root[1]-W*.5,root[1]+W*.4,v)*(1-meStep(nose[1]-W*.3,nose[1],v)),tip=G(x/W,.36)*G((v-nose[1])/W,.42);dx+=x*(al*cfg.nosW*.8+br*cfg.nosB*-.25);dy+=len*cfg.nosL*W*.6-tip*cfg.nosT*W*.32;dz+=tip*cfg.nosT*.004+br*cfg.nosB*.0065+(G(x/W,.55)*meStep(root[1],nose[1],v)*(1-meStep(nose[1]+W*.25,base[1]+W*.35,v)))*cfg.nosD*.014}
  {const x=u-mouth[0],y=v-mouth[1],f=G(x/mw,1.15)*G(y/mw,.72),c=meStep(.5,1.,Math.abs(x)/mw);dx+=f*x*cfg.lipW*.55;const in_=G(x/mw,.85)*G(y/mw,.42);dy+=in_*y*cfg.lipF*1.15+f*(cfg.lipY*-mw*.3)-G(Math.abs(Math.abs(x)-mw)/mw,.35)*G(y/mw,.4)*cfg.lipC*mw*.26;dz+=in_*cfg.lipF*.0042}
  {const x=u-chin[0],low=meStep(mouth[1]+mw*.35,chin[1],v)*(1-meStep(chin[1]+W*.5,chin[1]+W*2.2,v)),f=G(x/W,1.35);dx+=x*low*G(x/W,1.9)*cfg.chinW*.6;dy+=low*f*cfg.chinL*W*.85;dz+=low*G(x/W,.9)*cfg.chinF*.011}
  for(const [p,s] of cb){const f=G((u-p[0])/W,.95)*G((v-p[1])/W,.6);dx+=f*s*cfg.cheekB*W*.36;dz+=f*cfg.cheekB*.0055}
  {const f=1-meStep(top[1]+W*.4,root[1]-W*.7,v);dz+=f*G((u-cx)/W,2.1)*cfg.foreH*.011}
  return[dx,dy,dz]}}
// ears and the back of the head are shaped in space
function crEars(p,from,cfg,h){if(!cfg.earS&&!cfg.earO&&!cfg.skull)return;let ex=0,n=p.count;const Y=1.765+(cfg.line||0)*.004;for(let i=from;i<n;i++){const y=p.getY(i),z=p.getZ(i);if(h.kind[i*2]===0&&Math.abs(y-Y)<.02&&z>-.01&&z<.05)ex=Math.max(ex,Math.abs(p.getX(i)))}
 for(let i=from;i<n;i++){if(h.kind[i*2]>=6)continue;let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<1.6)continue;const s=x<0?-1:1,a=Math.abs(x),f=meStep(ex-.022,ex-.006,a)*Math.exp(-(((y-Y)/.036)**2)*.8)*Math.exp(-(((z-.02)/.034)**2)*.8);if(f>.002){y+=(y-Y)*f*cfg.earS*.5;z+=(z-.03)*f*cfg.earS*.45;x+=s*f*(cfg.earO*.012+cfg.earS*.003)}
  if(cfg.skull){const q=meStep(.03,-.05,z)*meStep(1.68,1.76,y);z-=q*cfg.skull*.012}p.setXYZ(i,x,y,z)}}
/* ---- paint: eyes, brows, lips, beard, freckles, age ---- */
const crRgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),crPainted=new Map(),CR_EYE=[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]],CR_UP=[[33,246,161,160,159,158,157,173,133],[263,466,388,387,386,385,384,398,362]],CR_BROWLINE=[[46,53,52,65,55,70,63,105,66,107],[276,283,282,295,285,300,293,334,296,336]],CR_LIPO=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146],CR_LIPI=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95];
const crHash=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};
const CR_BALD=8,CR_HAIR=['Своя короткая','Длинные прямые','Волнистые','Каре','С чёлкой','Хвост','Афро','Ирокез','Без волос','Пучок','Две косы','Коса','Длинные кудри','Высокий хвост','Два хвостика','Дреды','До плеч','Пикси','Кудряшки'];
/* ---------- own hero, part four: hats, glasses, jewellery, bags and hair made to measure of this head and this body ---------- */
const crV=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],crMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],crNorm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],CR_TAU=Math.PI*2;
const crSheet=(rows,closed)=>{const h=rows.length,n=rows[0].length,P=[],I=[];for(const r of rows)for(const p of r)P.push(...p);for(let i=0;i<h-1;i++)for(let j=0;j<(closed?n:n-1);j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}return{P,I}};
function crTube(path,r,n=6,closed=false,flat=1,up=[0,1,0]){const rows=[],m=path.length;for(let i=0;i<m;i++){const a=path[closed?(i-1+m)%m:Math.max(0,i-1)],b=path[closed?(i+1)%m:Math.min(m-1,i+1)],d=crNorm(crV(b,a,-1));let u=crCross(d,up);if(Math.hypot(...u)<.05)u=crCross(d,[0,0,1]);u=crNorm(u);const v=crCross(u,d),R=typeof r==='function'?r(i/(m-1)):r;rows.push(Array.from({length:n},(_,j)=>{const t=j/n*CR_TAU;return crV(crV(path[i],u,Math.cos(t)*R),v,Math.sin(t)*R*flat)}))}
 if(closed)rows.push(rows[0]);const g=crSheet(rows,true);if(!closed)for(const [k,q] of [[0,0],[m-1,1]]){const o=k*n;for(let j=1;j<n-1;j++)q?g.I.push(o,o+j,o+j+1):g.I.push(o,o+j+1,o+j)}return g}
function crBall(c,r,n=10,m=7,f){const rows=[];for(let i=0;i<=m;i++){const e=-Math.PI/2+i/m*Math.PI;rows.push(Array.from({length:n},(_,j)=>{const a=j/n*CR_TAU,d=[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)],k=f?f(d,i,j):1;return[c[0]+d[0]*r[0]*k,c[1]+d[1]*r[1]*k,c[2]+d[2]*r[2]*k]}))}return crSheet(rows,true)}
const crBox=(c,s,pw=3.2,n=16,m=9)=>crBall(c,[1,1,1],n,m,d=>1/Math.pow(Math.abs(d[0]/s[0])**pw+Math.abs(d[1]/s[1])**pw+Math.abs(d[2]/s[2])**pw,1/pw));
function crPutRaw(H,g,o){   // o: c colour, c2, fab, pat, bone | near (weights from the body), rib, hem
 const n=g.P.length/3,P=g.P,I=g.I;let cx=0,cy=0,cz=0;for(let i=0;i<n;i++){cx+=P[i*3]/n;cy+=P[i*3+1]/n;cz+=P[i*3+2]/n}if(o.from)[cx,cy,cz]=o.from;let N=WARD.normals(P,I),s=0;for(let i=0;i<n;i++)s+=N[i*3]*(P[i*3]-cx)+N[i*3+1]*(P[i*3+1]-cy)+N[i*3+2]*(P[i*3+2]-cz);
 if(s<0&&!o.keep){for(let t=0;t<I.length;t+=3){const q=I[t];I[t]=I[t+1];I[t+1]=q}N=N.map(v=>-v)}
 // places that coincide share a normal
 const weld=new Map();for(let i=0;i<n;i++){const k=Math.round(P[i*3]*5e4)+'_'+Math.round(P[i*3+1]*5e4)+'_'+Math.round(P[i*3+2]*5e4),a=weld.get(k);if(a){a[0]+=N[i*3];a[1]+=N[i*3+1];a[2]+=N[i*3+2];a.push(i)}else weld.set(k,[N[i*3],N[i*3+1],N[i*3+2],i])}for(const a of weld.values())if(a.length>4){const l=Math.hypot(a[0],a[1],a[2])||1;for(let q=3;q<a.length;q++){N[a[q]*3]=a[0]/l;N[a[q]*3+1]=a[1]/l;N[a[q]*3+2]=a[2]/l}}
 const lin=meLinear(o.c),two=meLinear(o.c2||o.c).map(v=>Math.round(Math.sqrt(v)*127)),B=WARD.body;let near=null;if(o.near){near=(x,y,z)=>{let b=9,k=0;for(let i=0;i<B.n;i+=1){if(o.near!==true&&!o.near(i))continue;const e=(o.S.P[i*3]-x)**2+(o.S.P[i*3+1]-y)**2+(o.S.P[i*3+2]-z)**2;if(e<b){b=e;k=i}}return k}}
 let kn=-1;for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];H.pos.push(x,y,z);H.nor.push(N[i*3],N[i*3+1],N[i*3+2]);H.col.push(...lin);H.c2.push(two[0],two[1],two[2],0);H.key.push(o.hem?Math.min(255,o.hem(x,y,z)/.12*255):255,o.fab*16,(o.pat||0)*16,(o.rib||0)/.12*255);H.rest.push((x+.5)*65535,(y+.1)/2*65535,(z+.5)*65535,0);H.plan.push(0,(o.kind??4)*13107,0,0);
  if(near){if(!o.rigid||kn<0||o.rigid&&i%o.rigid===0)kn=near(x,y,z);for(let q=0;q<4;q++){H.si.push(B.si[kn*4+q]);H.sw.push(B.sw[kn*4+q]/255)}}else{const w=o.bone;for(let q=0;q<4;q++){H.si.push(w[q]?.[0]??0);H.sw.push(w[q]?.[1]??0)}}}
 for(const i of I)H.idx.push(i+H.n);H.n+=n}
const CR_HEAD=[[4,1]];
/* ---- measures of the head ---- */
let crMarks=null;
function crMeasure(hg,nh,atlas){   // sizes of the finished head, for hats, glasses and earrings
 const C=atlas.clean,p=hg.attributes.position,at=i=>[p.getX(i+nh),p.getY(i+nh),p.getZ(i+nh)],M={};
 if(!crMarks){crMarks={};for(const k of [10,9,168,6,1,2,152,33,133,159,145,263,362,386,374,234,454,61,291,17,127,356]){let b=0,q=9;for(let i=0;i<C.n;i++){if(C.kind[i]!==8)continue;const e=(C.pos[i*3]-C.P[k*3])**2+(C.pos[i*3+1]-C.P[k*3+1])**2+(C.pos[i*3+2]-C.P[k*3+2])**2;if(e<q){q=e;b=i}}crMarks[k]=b}
  // the ear: what sticks out at the side
  let ex=0;for(let i=0;i<C.n;i++)if(C.pos[i*3+1]>1.70&&C.pos[i*3+1]<1.80&&C.pos[i*3+2]<.09)ex=Math.max(ex,C.pos[i*3]);const E=[];for(let i=0;i<C.n;i++)if(C.pos[i*3]>ex-.014&&C.pos[i*3+1]>1.69&&C.pos[i*3+1]<1.82&&C.pos[i*3+2]<.09)E.push(i);crMarks.ear=E;crMarks.lobe=E.reduce((a,b)=>C.pos[b*3+1]<C.pos[a*3+1]?b:a);crMarks.top=[...Array(C.n).keys()].filter(i=>C.pos[i*3+1]>1.84);crMarks.back=[...Array(C.n).keys()].filter(i=>C.pos[i*3+2]<-.03&&C.pos[i*3+1]>1.76);crMarks.side=[...Array(C.n).keys()].filter(i=>C.pos[i*3+1]>1.80&&C.pos[i*3+1]<1.83&&Math.abs(C.pos[i*3+2]-.05)<.05)}
 for(const k in crMarks)if(k>0)M[k]=at(crMarks[k]);
 for(const [a,b] of [[33,263],[133,362],[159,386],[145,374],[234,454],[61,291],[127,356]]){const x=(Math.abs(M[b][0])+Math.abs(M[a][0]))/2,y=(M[a][1]+M[b][1])/2,z=(M[a][2]+M[b][2])/2;M[a]=[-x,y,z];M[b]=[x,y,z]}
 const L=n=>Math.abs(M[n][0]),eyeY=(M[159][1]+M[145][1]+M[33][1]+M[133][1])/4,ex=(L(33)+L(133))/2,ew=Math.abs(L(33)-L(133));let earX=0,earZ=0,top=0,back=9,wide=0;for(const i of crMarks.ear){const q=at(i);if(q[0]>earX)earX=q[0];earZ+=q[2]/crMarks.ear.length}for(const i of crMarks.top)top=Math.max(top,at(i)[1]);for(const i of crMarks.back)back=Math.min(back,at(i)[2]);for(const i of crMarks.side)wide=Math.max(wide,Math.abs(at(i)[0]));
 const r={M,eyeY,ex,ew,earX,earZ,lobe:at(crMarks.lobe),top,w:wide+.002,zf:M[9][2],zb:back,brow:M[9][1],line:Math.max(M[10][1],M[9][1]+.035)};r.cz=(r.zf+r.zb)/2;r.rz=(r.zf-r.zb)/2;r.crown=top;return r}
/* ---- hats ---- */
// the shape under a hat: a rounded oval; the hair above the edge is pressed to it
function crHatShape(m,k){const S={cap:[.004,.010,.03,.012,2.5],capback:[.006,.004,.0,.012,2.5],beanie:[.0,.012,.025,.03,2.2],pompom:[.0,.012,.025,.024,2.2],earflap:[.012,.02,.03,.034,2.8],fedora:[.010,.012,.02,.03,3.4],straw:[.010,.012,.018,.022,2.7],bandana:[-.002,.011,.045,.012,2.9],headscarf:[-.004,-.002,0,-.004,2.2],hood:[.0,.006,.01,.004,2.2]}[k];if(!S)return null;
 const [up,pad,drop,lift,pw]=S,yF=m.line-.014+up,rx=m.w+pad+.006,rzF=m.zf-m.cz+pad+.004,rzB=m.cz-m.zb+pad-.004,rad=a=>{const s=Math.sin(a),c=Math.cos(a);return 1/Math.pow(Math.abs(s/rx)**2.25+Math.abs(c/(c>0?rzF:rzB))**2.25,1/2.25)},band=a=>yF-drop*(1-Math.cos(a))/2,topY=m.crown+lift,dome=t=>Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.max(0,t)),pw)),1/2.1);
 return{yF,band,rad,topY,dome,cz:m.cz,at:(a,t,out=0)=>{const b=band(a),y=b+(topY-b)*t,r=rad(a)*dome(t)+out;return[Math.sin(a)*r,y,m.cz+Math.cos(a)*r]},
  press:(x,y,z)=>{const dz=z-m.cz,a=Math.atan2(x,dz),b=band(a),r=Math.hypot(x,dz);if(y<b-.035)return null;const R=rad(a);if(y<b){const lim=R-.002+(b-y)*.55;return r>lim?[x*lim/r,y,m.cz+dz*lim/r]:null}const H=topY-b-.008;let t=(y-b)/H;if(t>.0){const y2=b+H*Math.min(.97,t>.6?.6+.37*(1-Math.exp(-(t-.6)/.37)):t);t=(y2-b)/(topY-b);const lim=Math.max(.004,R*dome(t)-(k==='bandana'?.0105:.0045));const q=r>lim?lim/r:1;return[x*q,y2,m.cz+dz*q]}return null}}}
function crHat(H,k,a,b,pat,m,h){
 const ring=Array.from({length:40},(_,i)=>i/40*CR_TAU),rows=(ts,out=0)=>ts.map(t=>ring.map(q=>h.at(q,t,typeof out==='function'?out(t,q):out))),T_=[0,.12,.26,.42,.58,.72,.84,.93,.98,1],put=(g,o)=>crPutRaw(H,g,{bone:CR_HEAD,kind:4,from:[0,m.brow,m.cz],...o}),bandHem=(x,y,z)=>Math.max(0,y-h.band(Math.atan2(x,z-m.cz)));
 const inner=(out=0)=>[ring.map(q=>{const p=h.at(q,0,out-.004);p[1]+=.012;return p}),ring.map(q=>h.at(q,0,out))];
 if(k==='cap'||k==='capback'){const s=k==='cap'?0:Math.PI;put(crSheet([...inner(),...rows(T_.slice(1),(t,q)=>.0012*Math.abs(Math.cos(q*3)))],true),{c:a,c2:b,fab:1,pat,hem:bandHem});put(crBall([0,h.topY+.001,m.cz],[.008,.005,.008],8,5),{c:b,fab:1});
  // the peak
  const up=[],dn=[];for(let i=0;i<=5;i++){const r=[],u=[];for(let j=0;j<=18;j++){const x=(j/18*2-1),q=s+x*1.12,e=h.at(q,.0,.001),L=.074*Math.sqrt(Math.max(0,1-Math.abs(x)**2.6)),d=s?-1:1,f=i/5,p=[e[0]*(1-.06*f),e[1]+.004-f*.016-.02*x*x*f,e[2]+d*L*f];r.push(p);u.push([p[0],p[1]-.0042*(1-f*.5),p[2]])}up.push(r);dn.push(u)}
  const rim=j=>up.at(-1).map((p,i)=>j?dn.at(-1)[i]:p);put(crSheet(up),{c:b,fab:1,from:[0,m.eyeY-.4,m.cz]});put(crSheet(dn),{c:s?b:'#2a2c30',fab:1,from:[0,m.eyeY+.5,m.cz]});put(crSheet([rim(0),rim(1)]),{c:b,fab:1})}
 if(k==='beanie'||k==='pompom'){put(crSheet(rows([.1,...T_.slice(1)],(t,q)=>.0016*Math.cos(q*20)*(t<.95?1:0)),true),{c:a,c2:b,fab:2,pat});const cuff=[[.02,.003],[-.012,.007],[-.01,.0125],[.1,.0135],[.225,.0125],[.24,.008],[.22,.002]].map(([t,o])=>ring.map(q=>{const p=h.at(q,Math.max(0,t),o+.0011*Math.cos(q*26));if(t<0)p[1]+=t*.6;return p}));put(crSheet(cuff,true),{c:k==='pompom'?b:a,fab:2});if(k==='pompom')put(crBall([0,h.topY+.02,m.cz],[.03,.028,.03],16,11,(d,i,j)=>1+.12*crHash(i*31+j*7)),{c:b,fab:10})}
 if(k==='earflap'){put(crSheet(rows([.05,...T_.slice(1)]),true),{c:a,fab:4});const fur=[[-.02,.002],[-.05,.014],[-.0,.024],[.22,.027],[.5,.022],[.58,.01],[.5,0]].map(([t,o])=>ring.map((q,i)=>{const f=.5+.5*Math.cos(q),p=h.at(q,Math.max(0,t)*(.5+.6*f),o+.0025*crHash(i*3+t*50));if(t<0)p[1]+=t*.5;return p}));put(crSheet(fur,true),{c:b,fab:10});
  for(const s of [-1,1]){const R=[],lowY=m.M[152][1]+.028;for(let i=0;i<=8;i++){const f=i/8,r=[];for(let j=0;j<=12;j++){const t=j/12*CR_TAU,q=s*(1.72+Math.cos(t)*(.5-.2*f)),bb=h.band(q),y=bb+.02+(lowY-bb-.02)*f,rr=h.rad(q)*(1-.16*f*f)+.004+(Math.sin(t)*.5+.5)*.018*(1-.3*f);r.push([Math.sin(q)*rr,y-(f>.95?.006:0),m.cz+Math.cos(q)*rr+.012*f])}R.push(r)}R.push(R.at(-1).map(p=>crMix(p,[s*m.w*.93,lowY-.004,m.cz+.02],.75)));put(crSheet(R),{c:b,fab:10,from:[0,m.eyeY,m.cz]})}}
 if(k==='fedora'||k==='straw'){const f=k==='fedora',fab=f?6:9;const dome=f?[...[0,.2,.4,.58,.72].map(t=>ring.map(q=>{const p=h.at(q,t,0),pin=Math.max(0,Math.cos(q))*meStep(.2,.72,t);p[0]*=1-.17*pin;return p})),...[[.97,.012],[.86,.017],[.62,.006],[.3,-.004],[.02,-.006]].map(([r,u])=>ring.map(q=>{const e=h.at(q,.72,0),pin=Math.max(0,Math.cos(q));return[e[0]*(1-.17*pin)*r,e[1]+u+(r<.7?0:.006*Math.abs(Math.sin(q))),m.cz+(e[2]-m.cz)*r]}))]:T_.map(t=>ring.map(q=>h.at(q,Math.min(1,t),0)));put(crSheet([...inner(),...dome.slice(1)],true),{c:a,fab});
  const W=f?.05:.1,br=[],bl=[];for(let i=0;i<=5;i++){const g=i/5,r=ring.map(q=>{const e=h.at(q,0,.001),n=[Math.sin(q),0,Math.cos(q)],side=Math.sin(q)**2,p=crV(e,n,W*g*(1+(f?0:.03*Math.sin(q*5))));p[1]+=(f?.02*side-.012*Math.cos(q):-.018+.008*Math.sin(q*3))*g*g+.003;return p});br.push(r);bl.push(r.map(p=>[p[0],p[1]-.003,p[2]]))}put(crSheet([...br,bl.at(-1)],true),{c:a,fab,from:[0,m.eyeY-.6,m.cz]});put(crSheet(bl,true),{c:a,fab,from:[0,m.eyeY+.9,m.cz]});
  put(crSheet([.035,.05,.2,.215].map((t,i)=>ring.map(q=>{const p=h.at(q,t,i%3?.0032:.0);if(f){const pin=Math.max(0,Math.cos(q))*meStep(.3,.9,t);p[0]*=1-.2*pin}return p})),true),{c:b,fab:6})}
 if(k==='bandana'){put(crSheet([...inner(),...rows(T_.slice(1),(t,q)=>.0014*Math.cos(q*9+t*6)*(1-t))],true),{c:a,c2:b,fab:1,pat:pat||0,hem:bandHem});const kn=h.at(Math.PI,.02,.008);put(crBall(kn,[.017,.012,.012],10,7),{c:a,c2:b,fab:1});for(const s of [-1,1]){const g=[];for(let i=0;i<=5;i++){const f=i/5,w=.008+.012*f*(f<.99?1:.4),x=s*(.008+.03*f),y=kn[1]-.09*f,z=kn[2]-.01-.016*Math.sin(f*2.4);g.push([[x-w,y,z],[x,y,z-.004],[x+w,y+.006*f,z]])}put(crSheet(g),{c:a,c2:b,fab:1,from:[0,kn[1],kn[2]+.2]})}}
 if(k==='headband')put(crSheet([[-.002,-.001],[-.004,.003],[.012,.0045],[.032,.004],[.034,-.001]].map(([d,o])=>ring.map(q=>{const p=h.at(q,0,o);p[1]+=d+.008*Math.cos(q);return p})),true),{c:a,c2:b,fab:0,pat:pat||0});
 if(k==='headscarf'||k==='hood'){const hood=k==='hood',R=[m.w+(hood?.03:.017),m.crown-m.eyeY+(hood?.03:.016),m.cz-m.zb+(hood?.03:.018)],low=m.eyeY-(m.M[152][1]-(hood?.03:.022)),fz=m.zf-m.cz-(hood?-.006:.002),rowsH=[],n=36,front=hood?1.32:1.28;
  for(let i=0;i<=14;i++){const r=[];for(let j=0;j<=n;j++){const f=(j/n*2-1)*(hood?2.75:3.0),up=Math.cos(f),f0=front-(hood?.7:.78)*Math.max(0,up)**1.3,th=f0+(Math.PI-f0)*i/14,sx=Math.sin(f),s=Math.max(0,Math.sin(th)),c=Math.cos(th),ry=up>0?R[1]:low,fold=.0016*Math.cos(f*11+i*.5)*(i?1:0);let x=sx*(R[0]+fold)*s**.8,y=m.eyeY+up*ry*s**(up>0?.8:.55),z=m.cz+c*(c>0?fz:R[2]);if(up<-.2)z+=.018*(-up)*(1-i/14)-.01*(-up)*(i/14);r.push([x,y,z])}rowsH.push(r)}
  const edge=rowsH[0].map(p=>[p[0]*.965,p[1]+(p[1]>m.eyeY?-.006:.006),p[2]-.004]);put(crSheet([edge,...rowsH]),{c:a,c2:b,fab:hood?0:6,pat:pat||0,from:[0,m.eyeY,m.cz]});
  if(!hood){const kn=[0,m.M[152][1]-.026,m.M[152][2]-.040];put(crBall(kn,[.019,.013,.013],10,7),{c:a,c2:b,fab:6});for(const s of [-1,1]){const g=[];for(let i=0;i<=5;i++){const f=i/5,w=.007+.017*f*(f<.99?1:.3),x=s*(.006+.03*f),y=kn[1]-.075*f,z=kn[2]+.004-.012*f;g.push([[x-w,y,z],[x,y,z+.004],[x+w,y,z]])}put(crSheet(g),{c:a,c2:b,fab:6,pat,from:[0,kn[1],kn[2]-.2]})}}}
}
/* ---- everything that is not a hat ---- */
function crGear(H,cfg,S,m,hg,nh,hands){   // hg: hands and head in place
 const w=cfg.wear,P=H.pos,n0=H.n,torso=[];for(let i=0;i<n0;i++)if(Math.abs(P[i*3])<.34&&P[i*3+1]>.85)torso.push(i);const B=WARD.body,skinP=[];for(let i=0;i<B.n;i++)if(B.part[i]!==3&&B.P[i*3+1]>1.35)skinP.push(i);
 const each=f=>{for(const i of torso)f(P[i*3],P[i*3+1],P[i*3+2]);for(const i of skinP)f(S.P[i*3],S.P[i*3+1],S.P[i*3+2])},faceZ=(x,y,front=true,r=.022)=>{let z=front?-9:9;each((a,b,c)=>{if(Math.abs(a-x)<r&&Math.abs(b-y)<r*.9)z=front?Math.max(z,c):Math.min(z,c)});return Math.abs(z)>5?(front?.1:-.1):z},nearT=i=>B.part[i]===0||B.part[i]===1,put=(g,o)=>crPutRaw(H,g,{near:nearT,S,...o});
 const ringAt=(y,n,out,dy=.014)=>{const R=new Float32Array(n);each((a,b,c)=>{if(Math.abs(b-y)>dy)return;const t=Math.atan2(a,c),q=(Math.round(t/CR_TAU*n)+n)%n,r=Math.hypot(a,c);if(r<.32&&r>R[q])R[q]=r});for(let it=0;it<4;it++)for(let i=0;i<n;i++)if(!R[i])R[i]=Math.max(R[(i+1)%n],R[(i+n-1)%n])*.99;const Q=R.map((v,i)=>Math.max(v,(R[(i+1)%n]+R[(i+n-1)%n])/2));return Array.from(Q,(r,i)=>{const t=i/n*CR_TAU;return[Math.sin(t)*(r+out),y,Math.cos(t)*(r+out)]})};
 if(w.neck){const [k,a,b,pat]=w.neck;
  if(k==='scarf'){const N=40,neck=y=>{const R=new Float32Array(N);each((x,yy,z)=>{if(Math.abs(yy-y)<.022){const dz=z-.03,r=Math.hypot(x,dz),q=(Math.round(Math.atan2(x,dz)/CR_TAU*N)+N)%N;if(r<.13)R[q]=Math.max(R[q],r)}});for(let i=nh;i<hg.attributes.position.count;i++){const y1=hg.attributes.position.getY(i);if(Math.abs(y1-y)<.015){const x=hg.attributes.position.getX(i),dz=hg.attributes.position.getZ(i)-.03,r=Math.hypot(x,dz),q=(Math.round(Math.atan2(x,dz)/CR_TAU*N)+N)%N;if(r<.1)R[q]=Math.max(R[q],r)}}for(let it=0;it<8;it++)for(let i=0;i<N;i++)R[i]=Math.max(R[i],.94*R[(i+1)%N],.94*R[(i+N-1)%N],.066);return R};
   const topAt=(x,z)=>{let y=0;each((a,b,c)=>{if(Math.abs(a-x)<.016&&Math.abs(c-z)<.016&&b>y&&b<1.6)y=b});return y};for(const [y0,o,ph] of [[1.548,.016,0],[1.578,.011,1.4]]){const R=neck(1.585),path=Array.from({length:N},(_,i)=>{const t=i/N*CR_TAU,f=.5+.5*Math.cos(t),r=Math.min(R[i],.084)+o,x=Math.sin(t)*r,z=.03+Math.cos(t)*(r+.004*f);return[x,Math.max(y0-.022*f+.008*Math.sin(t*2+ph),topAt(x,z)+.010+(y0>1.56?.026:0)),z]});for(let it=0;it<3;it++){const Y=path.map(p=>p[1]);path.forEach((p,i)=>p[1]=Math.max(p[1]-.004,(Y[i]*2+Y[(i+1)%N]+Y[(i+N-1)%N])/4))}put(crTube(path,.021,9,true,.8),{c:a,c2:b,fab:2,pat,kind:0})}
   const L=[];for(let i=0;i<=12;i++){const f=i/12,y=1.525-.33*f,x=.035+.025*f,z=faceZ(x,y)+.012+.004*Math.sin(f*7);L.push([[x-.036,y,z-.004],[x-.03,y,z+.006],[x,y,z+.009],[x+.03,y,z+.006],[x+.036,y,z-.004]])}put(crSheet(L),{c:a,c2:b,fab:2,pat,kind:0,from:[.05,1.3,-.3]});for(let j=0;j<7;j++){const x=.06-.03+j*.01,z=faceZ(.06,1.19)+.012;put(crTube([[x,1.197,z],[x+.002,1.165,z+.002]],.0026,4),{c:b,fab:2})}}
  if(k==='tie'){const top=1.523,z0=faceZ(0,top)+.004,kn=[];for(let i=0;i<=4;i++){const f=i/4,y=top+.012-.034*f,ww=.0165-.006*f,z=z0+.004+.006*Math.sin(f*3);kn.push([[-ww,y,z-.007],[-ww*.6,y,z+.002],[ww*.6,y,z+.002],[ww,y,z-.007]])}put(crSheet(kn),{c:a,c2:b,fab:6,pat,kind:0,from:[0,top,z0-.3]});const L=[];let z=z0;for(let i=0;i<=14;i++){const f=i/14,y=top-.018-.34*f,ww=.011+.026*Math.min(1,f*1.25),q=faceZ(0,y)+.007;z=Math.max(q,z-.004);const tip=i===14?.05:1;L.push([[-ww*tip,y+(i===14?.0:0),z-.004],[-ww*.55*tip,y-(i===13?0:0),z+.001],[0,y-(i===14?.02:0),z+.002],[ww*.55*tip,y,z+.001],[ww*tip,y,z-.004]])}put(crSheet(L),{c:a,c2:b,fab:6,pat,kind:0,from:[0,1.3,-.3]})}
  if(k==='bow'){const y=1.527,z=faceZ(0,y)+.012;for(const s of [-1,1]){const L=[];for(let i=0;i<=6;i++){const f=i/6,x=s*(.005+.043*f),hh=.006+.017*Math.sin(Math.min(1,f*1.1)*1.7),d=.007*Math.sin(f*3.1);L.push([[x,y-hh,z-.004-f*.006],[x,y-hh*.5,z+d-f*.006],[x,y,z+d*.5-f*.006],[x,y+hh*.5,z+d-f*.006],[x,y+hh,z-.004-f*.006]])}put(crSheet(L),{c:a,c2:b,fab:6,pat,from:[0,y,z-.3]})}put(crBox([0,y,z+.002],[.008,.0095,.007],3,10,6),{c:a,c2:b,fab:6})}
  if(k==='chain'||k==='cross'||k==='beads'){const lowY=k==='beads'?1.45:1.405,N=60,out=k==='beads'?.0062:.0036,path=[],G=.012;const cell=new Map();each((a,b,c)=>{if(b<1.3||b>1.6||Math.abs(a)>.14)return;const q=Math.round(a/G)+','+Math.round(c/G);const v=cell.get(q);if(v===undefined||b>v)cell.set(q,b)});
   const top2=(x,z)=>{let y=0;const a=Math.round(x/G),c=Math.round(z/G);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)y=Math.max(y,cell.get((a+i)+','+(c+j))||0);return y},front=(x,y)=>{let z=-1;each((a,b,c)=>{if(c>z&&Math.abs(a-x)<.013&&Math.abs(b-y)<.013)z=c});return z};
   const W=.078,T0=1.25;for(let i=0;i<N;i++){const t=(i<=N/2?i:i-N)/N*CR_TAU,A=Math.abs(t),sg=Math.sign(t);if(A>T0){const x=sg*Math.sin(A)*W,z=.012+Math.cos(A)*(A>1.57?.066:.05);path.push([x,Math.min(1.57,top2(x,z)||1.5)+out-(A>2.3?.05*Math.min(1,(A-2.3)*3):0),z])}else path.push([sg*Math.sin(A)/Math.sin(T0),A/T0,null])}
   {const e=path[Math.ceil(T0/CR_TAU*N)],e2=path[N-Math.ceil(T0/CR_TAU*N)],y0=Math.max(e[1],e2[1])-.008;for(const p of path)if(p[2]===null){const x=p[0]*W*.97,y=lowY+(y0-lowY)*(1-Math.cos(p[1]*1.5708))**.8,z=front(x,y);p[0]=x;p[1]=y;p[2]=(z<0?e[2]:z)+out}}
   for(let it=0;it<4;it++){const Q=path.map(p=>p.slice());path.forEach((p,i)=>{const a=Q[(i+1)%N],b=Q[(i+N-1)%N],f=Math.cos(i/N*CR_TAU);if(f>.3)p[2]=Math.max(Q[i][2]-.0004,(a[2]+b[2])/2);else p[1]=Math.max(Q[i][1]-.0004,(a[1]+b[1])/2)})}
   if(k==='beads'){for(let i=0;i<N;i++){const p=path[i];if(Math.cos(i/N*CR_TAU)<-.6)continue;put(crBall(p,[.0062,.0062,.0062],7,5),{c:i%2?a:b,fab:11,rigid:99})}}else{put(crTube(path,.0021,5,true),{c:a,fab:8});if(k==='cross'){const q=path[0],z=q[2]+.003,y=q[1]-.022;put(crBox([q[0],y,z],[.0042,.02,.003],5,8,5),{c:a,fab:8,rigid:99});put(crBox([q[0],y+.006,z],[.0135,.0042,.003],5,8,5),{c:a,fab:8,rigid:99})}}}
 }
 if(w.ear){const [k,a,b]=w.ear;for(const s of [-1,1]){const q=[s*(m.lobe[0]-.003),m.lobe[1]+.007,m.lobe[2]+.004],o={bone:CR_HEAD,near:null};if(k==='studs')crPutRaw(H,crBall(crV(q,[s*.003,0,.001]),[.0036,.0036,.0036],8,5),{...o,c:a,fab:8});if(k==='rings'){const path=Array.from({length:18},(_,i)=>{const t=i/18*CR_TAU;return[q[0]+s*.003+Math.sin(t)*s*.003,q[1]-.012+Math.cos(t)*.0135,q[2]+Math.sin(t)*.012]});crPutRaw(H,crTube(path,.0015,5,true,1,[1,0,0]),{...o,c:a,fab:8})}
   if(k==='pend'){crPutRaw(H,crTube([crV(q,[s*.003,0,0]),crV(q,[s*.004,-.018,0])],.0011,4),{...o,c:a,fab:8});crPutRaw(H,crBall(crV(q,[s*.004,-.027,0]),[.0055,.0095,.0055],8,6),{...o,c:b,fab:14})}}}
 if(w.eye){const [k,a,b]=w.eye,o={bone:CR_HEAD},R=k==='thin'?.0009:k==='sun'?.0021:.0017,y0=m.eyeY-(k==='drops'?.004:.001),hw=k==='round'?.0225:k==='drops'?.0265:k==='sport'?.0315:.0262,hh={round:.0215,square:.0165,thin:.0175,sun:.0215,drops:.0225,sport:.0165}[k],pw=k==='round'||k==='drops'?2:k==='sport'?2.5:k==='thin'?2.8:3.6,X=Math.max(m.ex,hw+.0065),zE=Math.max(m.M[159][2],m.M[168][2]-.006,m.M[145][2])+.012,metal=k==='thin'||k==='drops',fab=metal?8:11;
  const lens=(s,t,g=1)=>{const c=Math.cos(t),q=Math.sin(t),e=2/pw;let x=Math.sign(c)*Math.abs(c)**e*hw*g,y=Math.sign(q)*Math.abs(q)**e*hh*g;if(k==='sport'){y+=x*.10;if(y<0)y*=1-.25*x/hw}if(k==='drops'&&y<0){y*=1.22;x*=1-.12*(-y/hh);x-=.002*(-y/hh)}if(k!=='round'&&k!=='drops')x*=1+.06*(y/hh);const xx=X+x;return[s*xx,y0+y,zE-Math.max(0,xx-.02)**2*5.2]};
  for(const s of [-1,1]){const path=Array.from({length:28},(_,i)=>lens(s,i/28*CR_TAU));crPutRaw(H,crTube(path,R,5,true,1,[0,0,1]),{...o,c:a,fab});if(k==='sun'||k==='drops'||k==='sport'){const c=lens(s,0,0),P2=[...c],I=[];path.forEach((p,i)=>{P2.push(...p);I.push(0,1+i,1+(i+1)%28)});crPutRaw(H,{P:P2,I},{...o,c:b,fab:13,from:[c[0],c[1],c[2]-.3]})}}
  {const l=lens(-1,k==='round'?.35:.5,1),q=lens(1,k==='round'?.35:.5,1),A=lens(-1,Math.PI-(k==='round'?.25:.45)),C=lens(1,Math.PI-(k==='round'?.25:.45));crPutRaw(H,crTube([A,[A[0]*.5,A[1]+.003,zE+.0012],[0,A[1]+.0042,zE+.0018],[C[0]*.5,C[1]+.003,zE+.0012],C],R*1.05,5),{...o,c:a,fab});if(k==='drops')crPutRaw(H,crTube([lens(-1,2.0),[0,lens(-1,2.0)[1]+.001,zE+.002],lens(1,2.0)],R,5),{...o,c:a,fab})}
  for(const s of [-1,1]){const e=lens(s,k==='round'?.3:.55),ex=Math.max(m.earX-.012,Math.abs(e[0])+.001),ez=m.earZ+.004,path=[e,[s*Math.max(Math.abs(e[0])+.002,m.w*1.01),e[1]+.0005,e[2]-.008],[s*Math.max(m.w*1.035,ex*.97),m.eyeY+.006,(e[2]+ez)/2],[s*ex,m.eyeY+.008,ez+.006],[s*(ex-.001),m.eyeY-.004,ez-.012],[s*(ex-.004),m.eyeY-.022,ez-.02]];crPutRaw(H,crTube(path,metal?R*1.1:R*1.25,5),{...o,c:a,fab})}}
 // wrists and hands
 const hp=hg.attributes.position,armRing=(s,y,out,n=18)=>{const cut=[];for(let i=0;i<nh;i++){const x=hp.getX(i);if(x*s>.15&&Math.abs(hp.getY(i)-y)<.007)cut.push([x,hp.getZ(i)])}for(let i=0;i<n0;i++)if(P[i*3]*s>.2&&Math.abs(P[i*3+1]-y)<.012)cut.push([P[i*3],P[i*3+2]]);let cx=0,cz=0;for(const q of cut){cx+=q[0]/cut.length;cz+=q[1]/cut.length}const R=new Float32Array(n);for(const q of cut){const t=Math.atan2(q[0]-cx,q[1]-cz),k=(Math.round(t/CR_TAU*n)+n)%n;R[k]=Math.max(R[k],Math.hypot(q[0]-cx,q[1]-cz))}for(let it=0;it<5;it++)for(let i=0;i<n;i++)R[i]=Math.max(R[i],.97*(R[(i+1)%n]+R[(i+n-1)%n])/2);return{c:[cx,y,cz],R,at:(i,o=0,dy=0)=>{const t=i/n*CR_TAU,r=R[(i%n+n)%n]+out+o;return[cx+Math.sin(t)*r,y+dy,cz+Math.cos(t)*r]},n}},bone=s=>[[s<0?7:14,.6],[s<0?8:15,.4]];
 if(w.wrist){const [k,a,b]=w.wrist,strap=(s,hw,c,fab)=>{const q=armRing(s,.985,.0016),rows=[[-hw,0],[-hw,.0022],[hw,.0022],[hw,0]].map(([dy,o])=>Array.from({length:q.n},(_,i)=>q.at(i,o,dy)));crPutRaw(H,crSheet(rows,true),{bone:bone(s),c,fab,from:q.c});return q};
  if(k!=='band'){const s=1,q=strap(s,.0085,a,4),j=Math.round(q.n*.25*s+q.n)%q.n,p=q.at(j,.004),d=crNorm(crV(p,q.c,-1)),u=[0,1,0],v=crCross(d,u),rows=[[.0155,-.004],[.0165,.0],[.0158,.0045],[.0135,.0055],[.0001,.0052]].map(([r,o])=>Array.from({length:18},(_,i)=>{const t=i/18*CR_TAU;return crV(crV(crV(p,d,o),u,Math.cos(t)*r),v,Math.sin(t)*r)}));crPutRaw(H,crSheet(rows.slice(0,4),true),{bone:bone(s),c:b,fab:8,from:q.c});crPutRaw(H,crSheet(rows.slice(3),true),{bone:bone(s),c:'#f2f1ec',fab:11,from:q.c});for(const [t,l] of [[.6,.008],[2.4,.0112]])crPutRaw(H,crTube([crV(p,d,.0064),crV(crV(crV(p,d,.0064),u,Math.cos(t)*l),v,Math.sin(t)*l)],.0007,4),{bone:bone(s),c:'#17181b',fab:11})}
  if(k!=='watch'){const s=-1,q=armRing(s,.982,.004);for(const dy of [0,.007])crPutRaw(H,crTube(Array.from({length:q.n},(_,i)=>q.at(i,0,dy)),.0028,6,true),{bone:bone(s),c:dy?b:a,fab:k==='both'?8:4})}}
 if(w.hand){const [k,a,b]=w.hand,cutY=.972,low=k==='mitts'?.868:0,map=new Int32Array(nh).fill(-1),Pq=[],I=[],src=[],N=WARD.normals(hp.array.subarray(0,nh*3),hands.idx);for(let t=0;t<hands.idx.length;t+=3){const f=[0,1,2].map(q=>hands.idx[t+q]);if(f.some(v=>{const y=hp.getY(v);return y>cutY||y<low}))continue;for(const v of f){if(map[v]<0){map[v]=src.length;src.push(v);const e=.0024;Pq.push(hp.getX(v)+N[v*3]*e,hp.getY(v)+N[v*3+1]*e,hp.getZ(v)+N[v*3+2]*e)}I.push(map[v])}}
  const at=H.si.length/4;crPutRaw(H,{P:Pq,I},{bone:CR_HEAD,c:a,c2:b,fab:k==='mitts'?2:4,keep:1});src.forEach((v,i)=>{for(let q=0;q<4;q++){H.si[(at+i)*4+q]=hands.si[v*4+q];H.sw[(at+i)*4+q]=hands.sw[v*4+q]}});crGear.hide=v=>{const y=hp.getY(v);return y<cutY-.006&&y>low+.006};for(const s of [-1,1]){const q=armRing(s,cutY,.003);crPutRaw(H,crTube(Array.from({length:q.n},(_,i)=>q.at(i,.0)),.0042,6,true),{bone:bone(s),c:b,fab:k==='mitts'?2:4})}}else crGear.hide=null;
 // belt, bags
 const long=CR_DRESS.has(w.top[0])||w.outer&&CR_LONGOUT.has(w.outer[0]);
 if(w.waist&&(!w.outer||long)){const [,a,b]=w.waist,y=long?1.128:Math.min(1.09,(w.outer?Math.min(WARD.piece(w.outer[0]).hy,WARD.piece(w.top[0]).hy):WARD.piece(w.top[0]).hy)-.02),hh=.017,rows=[[-hh,0],[-hh,.0035],[hh,.0035],[hh,0]].map(([dy,o])=>ringAt(y+dy,56,.0035+o,.016));put(crSheet(rows,true),{c:a,fab:4,from:[0,y,0]});const z=rows[1][0][2]+.003;put(crSheet([[-.022,-.018],[-.022,.018],[.022,.018],[.022,-.018],[-.022,-.018]].map(([x,yy])=>[[x,y+yy,z],[x*1.02,y+yy*1.02,z+.003],[x*.72,y+yy*.66,z+.003],[x*.72,y+yy*.66,z]])),{c:b,fab:8,rigid:99,from:[0,y,z-.2]})}
 if(w.back){const [k,a,b,pat]=w.back;if(k==='pack'){const z0=Math.min(faceZ(0,1.4,false,.05),faceZ(0,1.25,false,.05))-.002,c=[0,1.315,z0-.066];put(crBox(c,[.145,.205,.068],3.4,24,14),{c:a,c2:b,fab:1,pat,rigid:9999});put(crBox([0,1.225,c[2]-.058],[.105,.085,.035],3.4,18,10),{c:b,fab:1,rigid:9999});put(crTube([[-.095,1.315,c[2]-.0665],[0,1.32,c[2]-.0695],[.095,1.315,c[2]-.0665]],.0022,4),{c:'#c9ccd0',fab:8,rigid:9999});put(crTube([[-.03,1.51,c[2]+.03],[-.02,1.54,c[2]+.026],[.02,1.54,c[2]+.026],[.03,1.51,c[2]+.03]],.005,5),{c:b,fab:1,rigid:9999});
   for(const s of [-1,1]){const x=s*.103,path=[],top=(()=>{let y=0;each((a,b)=>{if(Math.abs(a-x)<.016&&b>y&&b<1.62)y=b});return y})();path.push([s*.07,1.44,z0-.02]);path.push([s*.085,1.5,z0+.012]);for(let i=0;i<=4;i++){const f=i/4*Math.PI,zc=.02,q=.075;let yy=0;const z=zc-Math.cos(f)*q;each((a,b,c)=>{if(Math.abs(a-x)<.02&&Math.abs(c-z)<.014&&b>1.4&&b>yy)yy=b});path.push([x,(yy||top)+.011,z])}for(const y of [1.44,1.37,1.3,1.23])path.push([s*(.103+(1.44-y)*.12),y,faceZ(s*(.103+(1.44-y)*.12),y)+.012]);{let sx=0;each((a,b,c)=>{if(a*s>sx&&Math.abs(b-1.17)<.02&&a*s<.21)sx=a*s});path.push([s*(sx+.004),1.175,.03]);path.push([s*(sx-.004),1.155,-.045]);path.push([s*.095,1.15,z0-.055])}put(crTube(path,.017,6,false,.24),{c:b,fab:1})}}
  else{const ctr=[0,1.3,0],path=[];const N=44;for(let i=0;i<N;i++){const t=i/N*CR_TAU,x0=Math.sin(t),y=1.3+x0*-.27*1,front=Math.cos(t)>0,x=x0*.15;let q=[x,y,0];if(Math.abs(x0)<.93)q[2]=faceZ(x,y,front,.02)+(front?1:-1)*.006;else q=[x0*.0+(x0>0?.185:-.12),y+(x0<0?.0:0),front?.03:-.02];path.push(q)}for(let it=0;it<2;it++)path.forEach((p,i)=>{const a1=path[(i+1)%N],b1=path[(i+N-1)%N];if(Math.abs(p[0])>.1)for(let q=0;q<3;q++)p[q]=(a1[q]+b1[q]+2*p[q])/4});put(crTube(path,.013,6,true,.26),{c:b,fab:4});const bx=.205,by=.985;put(crBox([bx,by,.01],[.034,.075,.105],4,20,10),{c:a,c2:b,pat,fab:4,rigid:9999});put(crBox([bx+.008,by+.03,.01],[.03,.047,.107],4,20,10),{c:a,fab:4,rigid:9999});put(crBox([bx+.0385,by-.002,.01],[.003,.008,.012],4,8,5),{c:'#c9ccd0',fab:8,rigid:9999})}}
 if(w.hat?.[0]==='phones'){const [,a,b]=w.hat,o={bone:CR_HEAD},path=[],hh=[8].includes(cfg.wig)?0:cfg.wig===6||cfg.wig===18?.03:cfg.wig?.014:.008,le=cfg.wig&&![8,7,5,9,13,17].includes(cfg.wig)?.012:0,topR=m.crown+.014+hh;for(let i=0;i<=16;i++){const t=(i/16-.5)*Math.PI*1.04;path.push([Math.sin(t)*(m.earX+.012+le+hh*.4*Math.max(0,Math.cos(t))),m.eyeY+(topR-m.eyeY)*Math.max(-.05,Math.cos(t)),m.earZ+.006])}crPutRaw(H,crTube(path,.0085,7,false,.42,[0,0,1]),{...o,c:a,fab:11});for(const s of [-1,1]){const c=[s*(m.earX+.004+le),m.eyeY-.018,m.earZ+.004];crPutRaw(H,crBox(c,[.012,.034,.028],2.6,16,9),{...o,c:'#1b1d21',fab:4});crPutRaw(H,crBox(crV(c,[s*.013,0,0]),[.009,.029,.0235],2.6,16,9),{...o,c:a,c2:b,fab:11});crPutRaw(H,crBox(crV(c,[s*.021,0,0]),[.003,.014,.012],2.2,12,6),{...o,c:b,fab:8})}}
}

/* ---------- own hero: a face from a selfie, a body and clothes to taste ---------- */
// Everything is worked out on the player's own device. The hero is a small record (ME.cfg) kept in localStorage;
// the head texture and the shape are built again from it every time.
var ME={cfg:null,atlas:new Map(),build:0};
const ME_ID=7,HEROES=8,heroN=()=>ME.cfg?8:7;
const meB64=(s,A=Uint16Array)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),meTo64=a=>{const b=new Uint8Array(a.buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const ME_RATIO=832/832;
const ME_TRI=meB64(ME_BASE.tri),ME_PTS=ME_BASE.pts.map(s=>Float32Array.from(meB64(s),v=>v/65535));
// Some base heads smile with an open mouth: the points of the lips are closed or opened as on the player's photo.
const ME_LIPS=[[13,14],[82,87],[312,317],[81,178],[311,402],[80,88],[310,318],[191,95],[415,324]],ME_LIPUP=[0,37,267,39,269,40,270,185,409,11,12,72,302,73,303,74,304,38,268,41,271,42,272,183,407],ME_LIPLOW=[17,84,314,181,405,91,321,146,375,15,16,85,315,180,404,90,320,86,316,179,403,89,319,96,325,77,307];
function meBase(cfg){const B=ME_PTS[cfg.base];if(!cfg.pts)return B;const U=meB64(cfg.pts),o=Float32Array.from(B),e=(P,k)=>Math.hypot(P[263*2]-P[33*2],(P[263*2+1]-P[33*2+1])*k),s=e(B,1)/e(U,1.25)*1.25;
 const shift=ME_LIPS.map(([a,b])=>((B[b*2+1]-B[a*2+1])-(U[b*2+1]-U[a*2+1])*s)/2),mid=shift[0];ME_LIPS.forEach(([a,b],i)=>{o[a*2+1]+=shift[i];o[b*2+1]-=shift[i]});const half=Math.abs(B[291*2]-B[61*2])/2,cx=(B[291*2]+B[61*2])/2,f=k=>mid*Math.max(0,1-((B[k*2]-cx)/half)**2);for(const k of ME_LIPUP)o[k*2+1]+=f(k);for(const k of ME_LIPLOW)o[k*2+1]-=f(k);return o}
const ME_OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],ME_SKIN=[50,280,101,330,205,425,151,9,108,337,118,347,36,266,6,197];
const ME_HAIR=['Короткие','С бородой','Кудри','Зачёс','Объёмные','Завитки','Ёжик, борода'],ME_TOP=['Футболка','Рубашка'],ME_PAT=['Гладкий','Полоска','Клетка','Низ другой'];
const ME_NUM={bust:0,back:0,waist:0,hips:0,butt:0,calf:0,upper:0,fore:0,neck:0,hands:0,feet:0,...CR_FACE,tall:0,fat:0,arms:0,shoulders:0,belly:0,legs:0,head:0,fw:0,jaw:0,cheek:0,nose:0,line:0,skin:0,like:1},ME_STR={topA:'#23406b',topB:'#e9e4d6',pants:'#2a2f38',shoes:'#e9e7e2',hair:''};
function meClean(o){   // the record may come from another player: only known fields, only sane values
 const c={v:1};if(!o||typeof o!=='object')o={};for(const k in ME_NUM){const v=+o[k];c[k]=Number.isFinite(v)?Math.max(-1,Math.min(1,v)):ME_NUM[k]}
 for(const k in ME_STR)c[k]=/^#[0-9a-f]{6}$/i.test(o[k])?o[k]:ME_STR[k];c.base=o.base>=0&&o.base<=6?o.base|0:4;c.top=o.top===1?1:0;c.pat=o.pat>=0&&o.pat<=3?o.pat|0:0;
 c.sex=o.sex===1?1:0;c.sup=Object.hasOwn(movesSuperName,o.sup)?o.sup:'rebar';c.face=typeof o.face==='string'&&o.face.length<140000&&/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(o.face)?o.face:null;
 c.pts=typeof o.pts==='string'&&o.pts.length>2400&&o.pts.length<2600&&/^[A-Za-z0-9+/=]+$/.test(o.pts)?o.pts:null;if(!c.pts)c.face=null;c.ptz=c.pts&&typeof o.ptz==='string'&&o.ptz.length===1248&&/^[A-Za-z0-9+/=]+$/.test(o.ptz)?o.ptz:null;c.wear=crWear(o.wear,c);c.txt=typeof o.txt==='string'?o.txt.replace(/[^\p{L}\p{N} .!?+#-]/gu,'').slice(0,8):'';crClean(c,o);c.share=o.share===true||o.share===false?o.share:undefined;return c;
}
function meSave(){try{localStorage.setItem('bratva-me',JSON.stringify(ME.cfg));navigator.storage?.persist?.().catch(()=>{});return true}catch{return false}}
try{const s=localStorage.getItem('bratva-me');if(s)ME.cfg=meClean(JSON.parse(s))}catch{}

/* ---- shape ---- */
function meGrid(cfg,base){   // how far the features of this face sit from those of the base head, in parts of the photo square
 const N=24,out=new Float32Array(N*N*3),B=ME_PTS[base],U=cfg.pts&&!cfg.ptz?Float32Array.from(meB64(cfg.pts),v=>v/65535):null,D=new Float32Array(936);
 if(U){let mx=0,my=0,bx=0,by=0,n=468;const asp=1.25;for(let i=0;i<n;i++){mx+=U[i*2];my+=U[i*2+1]*asp;bx+=B[i*2];by+=B[i*2+1]}mx/=n;my/=n;bx/=n;by/=n;let a=0,b=0,q=0;
  for(let i=0;i<n;i++){const x=U[i*2]-mx,y=U[i*2+1]*asp-my,X=B[i*2]-bx,Y=B[i*2+1]-by;a+=x*X+y*Y;b+=x*Y-y*X;q+=x*x+y*y}a/=q;b/=q;
  const k=Math.max(0,cfg.like);for(let i=0;i<n;i++){const x=U[i*2]-mx,y=U[i*2+1]*asp-my;D[i*2]=(a*x-b*y+bx-B[i*2])*k;D[i*2+1]=(b*x+a*y+by-B[i*2+1])*k}
  for(let i=0;i<936;i++)D[i]=Math.max(-.11,Math.min(.11,D[i]))}
 const at=i=>[B[i*2],B[i*2+1]],[cx]=at(1),chin=at(152),nose=at(1),brow=at(9),l=at(50),r=at(280),bump=(u,v,p,s)=>Math.exp(-((u-p[0])**2+(v-p[1])**2)/(2*s*s));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/(N-1),v=j/(N-1);let sx=0,sy=0,w=.1;for(let k=0;k<468;k+=2){const q=((u-B[k*2])**2+(v-B[k*2+1])**2)/.0032;if(q>12)continue;const e=Math.exp(-q);w+=e;sx+=e*D[k*2];sy+=e*D[k*2+1]}
  let dx=sx/w,dy=sy/w,dz=0;const low=T.MathUtils.smoothstep(v,nose[1],chin[1]),face=T.MathUtils.smoothstep(v,brow[1]-.12,brow[1])*(1-T.MathUtils.smoothstep(v,chin[1]+.02,chin[1]+.1));
  dx+=(u-cx)*(cfg.fw*.13*face+(cfg.jaw-(cfg.ptz?0:cfg.sex*.62))*.2*low*(1-T.MathUtils.smoothstep(v,chin[1]+.02,chin[1]+.1)));dy+=cfg.jaw*.012*low;
  const ch=bump(u,v,[l[0],l[1]+.03],.05)-bump(u,v,[r[0],r[1]+.03],.05);dx-=ch*cfg.cheek*.022;dz+=(Math.abs(ch))*cfg.cheek*.008;
  const nb=bump(u,v,[nose[0],nose[1]],.04);dx+=(u-cx)*nb*cfg.nose*.35;dz+=nb*cfg.nose*.011;
  out.set([dx,dy,dz],(j*N+i)*3)}
 return (u,v)=>{const x=Math.max(0,Math.min(N-1.001,u*(N-1))),y=Math.max(0,Math.min(N-1.001,v*(N-1))),i=x|0,j=y|0,f=x-i,g=y-j,o=[0,0,0];for(let k=0;k<3;k++){const A=(j*N+i)*3+k;o[k]=(out[A]*(1-f)+out[A+3]*f)*(1-g)+(out[A+N*3]*(1-f)+out[A+N*3+3]*f)*g}return o};
}
const meStep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function meBody(cfg){if(ME.move)return ME.move;   // moves any point of the resting body; arm says how much the point belongs to an arm
 const w=cfg.sex,{fat:f,belly}=cfg,sh=cfg.shoulders-w*.95,m=cfg.arms-w*.75,l=cfg.legs-w*.15,g=y=>.42+.58*Math.exp(-(((y-1.08)/.17)**2)),F=f<0?f*.62:f,
  kx=y=>1+F*.2*g(y)+m*.035*Math.exp(-(((y-1.38)/.09)**2)),wide=y=>sh*.032*meStep(1.2,1.42,y);
 const armX=.19*(kx(1.3)-1)+sh*.032+Math.max(0,F)*.012;
 const path=[[.2216,1.4994,.0229],[.267,1.232,.0175],[.2864,.9555,.0562]],leg=[[.117,1.002,-.004],[.1627,.5475,.0328],[.2095,.0836,.0202]];
 const axis=(P,y)=>{const [a,b]=y>P[1][1]?[P[0],P[1]]:[P[1],P[2]],t=Math.max(-.3,Math.min(1.2,(y-a[1])/(b[1]-a[1])));return[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t]};
 return (x,y,z,arm)=>{
  const s=x<0?-1:1,top=1-meStep(1.5,1.56,y);let X=x*(1+(kx(y)-1)*top)+s*wide(y)*meStep(.05,.2,Math.abs(x))*top,Z=-.005+(z+.005)*(1+F*.25*g(y)*top)+m*.012*Math.exp(-(((y-1.37)/.07)**2))*meStep(0,.08,z);
  Z+=(belly*.1+Math.max(0,F)*.045)*Math.exp(-(((y-1.07)/.125)**2))*meStep(-.02,.07,z)*Math.max(0,1-(x/.2)**2);
  const nk=1+(F*.09+m*.05)*meStep(1.44,1.52,y)*(1-meStep(1.6,1.7,y));X*=nk;Z=.01+(Z-.01)*nk;
  if(w&&arm<.5){const flat=1-arm*2,q=Math.exp(-(((y-1.13)/.085)**2)),h=Math.exp(-(((y-.93)/.1)**2));X*=1+(h*.05-q*.1)*flat;Z=-.005+(Z+.005)*(1-q*.1*flat);
   for(const e of [-1,1])Z+=.05*flat*Math.exp(-(((x-e*.077)/.062)**2)-(((y-1.315)/.066)**2))*meStep(.0,.07,z);
   const t=meStep(1.45,1.54,y)*(1-meStep(1.6,1.68,y));X*=1-.2*t;Z=.005+(Z-.005)*(1-.12*t)}
  if(cfg.ptz&&arm<.5){const t=meStep(1.47,1.55,y)*(1-meStep(1.615,1.66,y));X*=1-(w?.14:.1)*t}
  if(y<.95){const [ax,az]=axis(leg,y),k=1+(l*.13+F*.2)*meStep(.1,.3,y),q=1-meStep(.72,.95,y),u=(x*s-ax),inner=u<0?.25+.75*(1-meStep(.45,.75,y)):1,hip=.1*(kx(.95)-1);
   const LX=s*(ax+hip+u*(1+(k-1)*inner)),LZ=az+(z-az)*k;X=X+(LX-X)*q;Z=Z+(LZ-Z)*q;}
  if(arm>0){const [ax,az]=axis(path,y),k=1+(m*.17+F*.12)*meStep(.96,1.04,y),AX=s*(ax+armX+(x*s-ax)*k),AZ=az+(z-az)*k;X+=(AX-X)*arm;Z+=(AZ-Z)*arm}
  return [X,y,Z]};
}
// The face points of the photo are laid over the head in space (turn, size and place are found first); what remains is the
// difference between this face and the base head: width of the cheeks and the jaw, height of the forehead, the nose.
function meMould(p,uv,bodyN,cfg,headUv,base){
 if(!cfg.pts||!cfg.ptz)return null;const B=meBase(cfg),{a:ua,z:nz}=headUv,n=p.count,H=new Float64Array(468*3),best=new Float64Array(468).fill(9),U=meB64(cfg.pts),Z=meB64(cfg.ptz);let c=0,su=0,sx=0,suu=0,sux=0;
 const first=bodyN+MARK3D.meta.hands.n;   // the hands stand before the head in the list
 for(let i=first;i<n;i++){const j=i-first;if(uv.getX(i)!==0||nz[j*4+2]<4)continue;const u=ua[j*4]/65535,v=ua[j*4+1]/65535,x=p.getX(i);if(nz[j*4+2]>70){c++;su+=u;sx+=x;suu+=u*u;sux+=u*x}
  for(let k=0;k<468;k++){const q=(u-B[k*2])**2+(v-B[k*2+1])**2;if(q<best[k]){best[k]=q;H[k*3]=x;H[k*3+1]=p.getY(i);H[k*3+2]=p.getZ(i)}}}
 const side=c*sux-su*sx<0?-1:1,F=new Float64Array(468*3),W=new Float64Array(468).fill(1);
 for(let k=0;k<468;k++){F[k*3]=side*(U[k*2]/65535-.5);F[k*3+1]=-(U[k*2+1]/65535-.5)*1.25;F[k*3+2]=-(Z[k]/65535-.5);if(best[k]>9e-4)W[k]=0}
 for(const k of ME_OVAL)W[k]*=.35;for(const k of [0,11,12,13,14,15,16,17,37,39,40,61,84,91,146,181,185,267,269,270,291,314,321,375,405,409])W[k]*=.3;
 let R=[1,0,0,0,1,0,0,0,1],S=1,tf=[0,0,0],th=[0,0,0];const sw=W.reduce((a,b)=>a+b,0);for(let k=0;k<468;k++)for(let a=0;a<3;a++){tf[a]+=W[k]*F[k*3+a]/sw;th[a]+=W[k]*H[k*3+a]/sw}
 {const M=new Float64Array(9);for(let k=0;k<468;k++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)M[a*3+b]+=W[k]*(H[k*3+a]-th[a])*(F[k*3+b]-tf[b]);
  const inv=m=>{const [a,b,c,d,e,f,g,h,i]=m,D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);return[(e*i-f*h)/D,(c*h-b*i)/D,(b*f-c*e)/D,(f*g-d*i)/D,(a*i-c*g)/D,(c*d-a*f)/D,(d*h-e*g)/D,(b*g-a*h)/D,(a*e-b*d)/D]};
  let Q=[...M];for(let it=0;it<40;it++){const I=inv(Q),g=Math.sqrt(Math.hypot(...I)/Math.hypot(...Q));Q=Q.map((v,i)=>.5*(v*g+I[(i%3)*3+(i/3|0)]/g))}R=Q;
  let up=0,dn=0;for(let k=0;k<468;k++)for(let a=0;a<3;a++){let q=0;for(let b=0;b<3;b++){q+=R[a*3+b]*(F[k*3+b]-tf[b]);dn+=W[k]*(F[k*3+b]-tf[b])**2/3}up+=W[k]*q*(H[k*3+a]-th[a])}S=up/(dn)}
 const T3=new Float64Array(468*3),D=new Float64Array(468*3);for(let k=0;k<468;k++)for(let a=0;a<3;a++){let q=0;for(let b=0;b<3;b++)q+=R[a*3+b]*(F[k*3+b]-tf[b]);T3[k*3+a]=q*S+th[a]}
 // both halves of the face get the same difference
 const cx=H[168*3]*.5+H[1*3]*.5,mate=new Int16Array(468);for(let k=0;k<468;k++){let q=9;for(let j=0;j<468;j++){const e=(H[j*3]-(2*cx-H[k*3]))**2+(H[j*3+1]-H[k*3+1])**2+(H[j*3+2]-H[k*3+2])**2;if(e<q){q=e;mate[k]=j}}}
 const g=Math.max(0,cfg.like);for(let k=0;k<468;k++){const m=mate[k];for(let a=0;a<3;a++){const s=a?1:-1,q=((T3[k*3+a]-H[k*3+a])+s*(T3[m*3+a]-H[m*3+a]))/2;D[k*3+a]=Math.max(-.03,Math.min(.03,q))*g*(a===2?.85:1)}}
 const ok=[];for(let k=0;k<468;k++)if(best[k]<9e-4&&best[mate[k]]<9e-4)ok.push(k);
 const chin=H[152*3+1],zc=H[234*3+2]*.5+H[454*3+2]*.5;
 const move=(x,y,z)=>{const low=T.MathUtils.smoothstep(y,chin-.055,chin-.004),back=T.MathUtils.smoothstep(z,zc-.075,zc+.005),f=low*back;if(f<=0)return null;let w=1e-9,o=[0,0,0];for(const k of ok){const q=(x-H[k*3])**2+(y-H[k*3+1])**2+(z-H[k*3+2])**2,e=Math.exp(-q/1.3e-4)+.12*Math.exp(-q/5e-4)+.004*Math.exp(-q/5e-3);w+=e;o[0]+=e*D[k*3];o[1]+=e*D[k*3+1];o[2]+=e*D[k*3+2]}return[o[0]/w*f,o[1]/w*f,o[2]/w*f]};
 move.fit={R,S,tf,th,side,H,D,ok,chin,zc,cx};return move;
}
function meShape(geo,bodyN,cfg,headUv,base,disp){   // changes geo in place and returns new resting places of the joints
 const p=geo.attributes.position,uv=geo.attributes.uv,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,names=Object.keys(MARK3D.meta.bones),isArm=names.map(n=>/^(arm|elbow|palm)/.test(n)?1:/^clav/.test(n)?.35:0),move=meBody(cfg),n=p.count;
 // photo square -> metres, from the front of the head itself
 let c=0,su=0,sx=0,suu=0,sux=0,sv=0,sy=0,svv=0,svy=0;const {a:ua,z:nz}=headUv,clean=disp?.clean;
 const first=bodyN+MARK3D.meta.hands.n;if(!clean)for(let i=first;i<n;i++){const j=(i-first)*4;if(uv.getX(i)!==0||nz[j+2]<70)continue;const u=ua[j]/65535,v=ua[j+1]/65535,x=p.getX(i),y=p.getY(i);c++;su+=u;sx+=x;suu+=u*u;sux+=u*x;sv+=v;sy+=y;svv+=v*v;svy+=v*y}
 const mx=(c*sux-su*sx)/(c*suu-su*su),bx=(sx-mx*su)/c,my=(c*svy-sv*sy)/(c*svv-sv*sv),by=(sy-my*sv)/c,field=clean?null:crField(cfg,ME_PTS[base],meGrid(cfg,base)),mould=disp?null:meMould(p,uv,bodyN,cfg,headUv,base),size=1+cfg.head*.07;
 for(let i=0;i<n;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),arm=0;for(let k=0;k<4;k++)arm+=sw.array[i*4+k]*isArm[si.array[i*4+k]];
  if(clean&&i>=first){const j=(i-first)*3;x+=disp[j];y+=disp[j+1];z+=disp[j+2];const big=1+(size-1)*meStep(1.56,1.66,y);x*=big;z=.02+(z-.02)*big;y=1.6+(y-1.6)*(y>1.6?1+(size-1)*meStep(1.6,1.68,y):1)}
  else if(i>=bodyN&&uv.getX(i)<5.5){const j=(i-first)*3,d=disp?j>=0?[disp[j],disp[j+1],disp[j+2]]:null:mould&&Math.abs(x)<.2&&y>1.5?mould(x,y,z):null;if(cfg.line&&Math.abs(x)<.2){const l=cfg.line*.027*meStep(-.02,.1,z);y+=y<1.838?l*meStep(1.795,1.838,y):l*(1-.6*meStep(1.838,1.915,y))}const u=(x-bx)/mx,v=(y-by)/my,neck=meStep(1.585,1.66,y);
   if(neck>0&&u>-.2&&u<1.2){const [dx,dy,dz]=field(u,v),front=.35+.65*meStep(-.06,.06,z);x+=dx*mx*front*neck;y+=dy*my*front*neck*meStep(-.09,.03,z);z+=dz*meStep(.02,.09,z)}
   if(d){x+=d[0];y+=d[1];z+=d[2]}
   const big=1+(size-1)*meStep(1.56,1.66,y);x*=big;z=.02+(z-.02)*big;y=1.6+(y-1.6)*(y>1.6?1+(size-1)*meStep(1.6,1.68,y):1);}
  const q=move(x,y,z,arm,i);p.setXYZ(i,q[0],q[1],q[2]);}
 const bones={};for(const k in MARK3D.meta.bones){const [x,y,z]=MARK3D.meta.bones[k],a=isArm[names.indexOf(k)]===1?1:0;bones[k]=/^(neck|head|hips|spine|chest)$/.test(k)?[x,y,z]:move(x,y,z,a)}
 return bones;
}

/* ---- the face ---- */
const mePhotos=new Map();
function meImage(src){let p=mePhotos.get(src);if(!p){if(mePhotos.size>10)mePhotos.delete(mePhotos.keys().next().value);mePhotos.set(src,p=(async()=>{const im=new Image();im.src=src;await im.decode();return im})())}return p}
function mePixels(im,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);return{c,g,d:g.getImageData(0,0,w,h)}}
const meLum=(r,g,b)=>.299*r+.587*g+.114*b;
function meTone(d,w,h,P,box=3){   // skin colour under the known points: the middle values, so a beard or a mole does no harm
 const R=[];for(const i of ME_SKIN){const x=P[i*2]*w|0,y=P[i*2+1]*h|0;let r=0,g=0,b=0,n=0;for(let v=-box;v<=box;v++)for(let u=-box;u<=box;u++){const k=(Math.max(0,Math.min(h-1,y+v))*w+Math.max(0,Math.min(w-1,x+u)))*4;r+=d[k];g+=d[k+1];b+=d[k+2];n++}R.push([r/n,g/n,b/n,P[i*2],P[i*2+1]])}
 R.sort((a,b)=>meLum(...a)-meLum(...b));const M=R.slice(5,14),t=[0,1,2].map(k=>M.reduce((s,q)=>s+q[k],0)/M.length);
 // light that falls from one side: slope of brightness across the face
 let sx=0,sy=0,xx=0,xy=0;const S=R.slice(2);for(const q of S){sx+=q[3];sy+=Math.log(meLum(...q)+1)}sx/=S.length;sy/=S.length;for(const q of S){xx+=(q[3]-sx)**2;xy+=(q[3]-sx)*(Math.log(meLum(...q)+1)-sy)}
 return{t,slope:xx?xy/xx:0,mid:sx};
}
function meWarp(out,W,ox,size,dst,src,sw,sh,sp,alpha,paint){   // draws triangle by triangle
 const S=src.data,O=out.data;
 for(let t=0;t<ME_TRI.length;t+=3){const a=ME_TRI[t],b=ME_TRI[t+1],c=ME_TRI[t+2];if(alpha[a]+alpha[b]+alpha[c]<=0)continue;
  const ax=dst[a*2]*size,ay=dst[a*2+1]*size,bx=dst[b*2]*size,by=dst[b*2+1]*size,cx=dst[c*2]*size,cy=dst[c*2+1]*size,den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<.3)continue;
  const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(size-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(size-1,Math.ceil(Math.max(ay,by,cy)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den,w=1-u-v;if(u<-.002||v<-.002||w<-.002)continue;
   let k=u*alpha[a]+v*alpha[b]+w*alpha[c];if(k<=.004)continue;k=k*k*(3-2*k);const X=Math.max(0,Math.min(sw-1.01,(u*sp[a*2]+v*sp[b*2]+w*sp[c*2])*sw)),Y=Math.max(0,Math.min(sh-1.01,(u*sp[a*2+1]+v*sp[b*2+1]+w*sp[c*2+1])*sh)),i=X|0,j=Y|0,f=X-i,g=Y-j,q=(j*sw+i)*4,o=(y*W+ox+x)*4;
   const lit=paint.lit(X/sw);for(let n=0;n<3;n++){const s=(S[q+n]*(1-f)+S[q+4+n]*f)*(1-g)+(S[q+sw*4+n]*(1-f)+S[q+sw*4+4+n]*f)*g;O[o+n]+=(Math.min(250,s*paint.gain[n]*lit)-O[o+n])*k}}}
}
// Hair that hangs over the forehead and the cheeks, and the background at the edge, must not be printed on the head:
// there the photo is painted over with the skin around it. Brows, eyes, glasses, mouth and a beard stay.
function meSkinLike(r,g,b,t){const l=meLum(r,g,b)/Math.max(8,meLum(...t)),e=((Math.log((r+4)/(g+4))-Math.log((t[0]+4)/(t[1]+4)))/.2)**2+((Math.log((g+4)/(b+4))-Math.log((t[1]+4)/(t[2]+4)))/.26)**2;return meStep(.46,.7,l)*(1-meStep(1.75,2.3,l))*Math.max(0,1-Math.max(0,e-.6)*.55)}
function meTidy(d,w,h,U,ut){
 const at=i=>[U[i*2]*w,U[i*2+1]*h],tall=Math.hypot(at(10)[0]-at(152)[0],at(10)[1]-at(152)[1]),base=meLum(...ut.t);
 const lum=(i,q=4)=>{const [x,y]=at(i);let s=0,n=0;for(let v=-q;v<=q;v+=2)for(let u=-q;u<=q;u+=2){const k=(Math.max(0,Math.min(h-1,y+v|0))*w+Math.max(0,Math.min(w-1,x+u|0)))*4;s+=meLum(d[k],d[k+1],d[k+2]);n++}return s/n/base};
 const lip=[164,167,393].reduce((s,i)=>s+lum(i),0)/3,chin=[199,200,208,428].reduce((s,i)=>s+lum(i),0)/4,beard=chin<.62||lip<.5&&chin<.78,glass=Math.min(...[168,6,197,195].map(i=>lum(i,1)))<.6,eye=(at(33)[1]+at(263)[1])/2,nose=at(2)[1];
 const X=l=>l.map(i=>at(i)[0]),Y=l=>l.map(i=>at(i)[1]),left=(at(33)[0]*1.4+at(70)[0]*.6)/2,right=(at(263)[0]*1.4+at(300)[0]*.6)/2,bl=Math.min(...Y([70,63,105,66,107])),br=Math.min(...Y([300,293,334,296,336])),mid0=at(168)[0];
 const outer=new Float32Array(468);for(let i=0;i<468;i++){const [x,y]=at(i),brow=Math.max(0,Math.min(1,(x-mid0)/tall/.4+.5)),up=meStep(.012,.05,((bl+(br-bl)*brow)-y)/tall),out=meStep(.004,.045,Math.max(left-x,x-right)/tall);let o=Math.max(up,out);if(beard&&y>nose)o*=1-meStep(0,.08,(y-nose)/tall);if(glass)o*=meStep(.06,.1,Math.abs(y-eye-tall*.015)/tall);outer[i]=o}
 if(beard){const mx=mid0,dark=i=>lum(i,3)<.68;for(let i=0;i<468;i++){const [x,y]=at(i);if(y<=nose||Math.abs(x-mx)<tall*.16||!dark(i))continue;let q=1e9,k=-1;const ax=at(152)[0],line=mx+(ax-mx)*(y-at(168)[1])/(at(152)[1]-at(168)[1]);for(let j=0;j<468;j++){const [u,v]=at(j),e=Math.hypot(u-(2*line-x),v-y);if(e<q){q=e;k=j}}if(!dark(k))outer[i]=1}}
 let hid=0,seen=0;const M=new Float32Array(w*h),Z=new Float32Array(w*h);
 for(let t=0;t<ME_TRI.length;t+=3){const [a,b,c]=[ME_TRI[t],ME_TRI[t+1],ME_TRI[t+2]],[ax,ay]=at(a),[bx,by]=at(b),[cx,cy]=at(c),den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<.3)continue;
  for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));x++){const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den,g=1-u-v;if(u<-.01||v<-.01||g<-.01)continue;
   const k=y*w+x,o=k*4;const O=u*outer[a]+v*outer[b]+g*outer[c],no=1-meSkinLike(d[o],d[o+1],d[o+2],ut.t);M[k]=O*no;if(y<Math.min(bl,br)&&O>.5){seen++;hid+=no;Z[k]=O}}}
 if(seen&&hid/seen>.3)for(let k=0;k<Z.length;k++)if(Z[k])M[k]=Z[k];   // a fringe: the whole forehead is painted evenly
 // the mask is widened a little and softened
 const blur=(A,q)=>{const B=new Float32Array(A.length);for(let y=0;y<h;y++){let s=0;for(let x=-q;x<w;x++){if(x+q<w)s+=A[y*w+x+q];if(x-q-1>=0)s-=A[y*w+x-q-1];if(x>=0)B[y*w+x]=s/(2*q+1)}}const C=new Float32Array(A.length);for(let x=0;x<w;x++){let s=0;for(let y=-q;y<h;y++){if(y+q<h)s+=B[(y+q)*w+x];if(y-q-1>=0)s-=B[(y-q-1)*w+x];if(y>=0)C[y*w+x]=s/(2*q+1)}}return C};
 let K=blur(M,Math.max(3,w/90|0));K=blur(K.map(v=>Math.min(1,v*3.2)),Math.max(2,w/170|0));
 // skin around: averages of clean skin over wider and wider squares
 const step=8,gw=Math.ceil(w/step),gh=Math.ceil(h/step),G=new Float32Array(gw*gh*4);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const o=(y*w+x)*4,s=meSkinLike(d[o],d[o+1],d[o+2],ut.t);if(s<.55||K[y*w+x]>.2)continue;const ix=(x-U[2]*w)/tall,iy=(y-U[3]*h)/tall;if(Math.abs(ix)>.42||iy<-.62||iy>.55)continue;const q=((y/step|0)*gw+(x/step|0))*4;G[q]+=d[o];G[q+1]+=d[o+1];G[q+2]+=d[o+2];G[q+3]++}
 const fill=new Float32Array(gw*gh*3);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let r=[0,0,0],n=0;for(let v=-14;v<=14;v++)for(let u=-14;u<=14;u++){const X=x+u,Y=y+v;if(X<0||Y<0||X>=gw||Y>=gh)continue;const q=(Y*gw+X)*4,c=G[q+3]*Math.exp(-(u*u+v*v)/34);if(!c)continue;const m=c/G[q+3];r[0]+=G[q]*m;r[1]+=G[q+1]*m;r[2]+=G[q+2]*m;n+=c}for(let k=0;k<3;k++)fill[(y*gw+x)*3+k]=n>1e-4?(r[k]/n):ut.t[k]}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=K[y*w+x];if(m<.01)continue;const gx=Math.min(gw-1.01,Math.max(0,x/step-.5)),gy=Math.min(gh-1.01,Math.max(0,y/step-.5)),i=gx|0,j=gy|0,f=gx-i,g=gy-j,o=(y*w+x)*4,grain=((x*73856093^y*19349663)>>>3)%9-4;for(let k=0;k<3;k++){const q=(j*gw+i)*3+k,v=(fill[q]*(1-f)+fill[q+3]*f)*(1-g)+(fill[q+gw*3]*(1-f)+fill[q+gw*3+3]*f)*g;d[o+k]+=(v+grain*.7-d[o+k])*m}}
 return{beard,glass};
}
// the colour of the hair: what grows right above the forehead and at the temples and is not skin
function meHairTone(d,w,h,U,ut){meHairTone.line=0;const R=[],tall=Math.hypot((U[20]-U[304])*w,(U[21]-U[305])*h),px=(x,y)=>{const c=[0,0,0];for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const o=((y+v)*w+x+u)*4;for(let k=0;k<3;k++)c[k]+=d[o+k]/9}return c};
 // from the forehead upwards: skin first, then hair; what comes after the hair may be the background
 for(const [i,dx,dy] of [[10,0,-1],[338,.12,-1],[109,-.12,-1],[297,.3,-1],[67,-.3,-1],[332,.55,-.85],[103,-.55,-.85]]){let got=0,skip=0;for(let q=0;q<.34&&got<6;q+=.012){const x=U[i*2]*w+dx*q*tall|0,y=U[i*2+1]*h+dy*q*tall|0;if(x<2||y<2||x>=w-2||y>=h-2)break;const c=px(x,y),m=Math.max(...c),grey=(m-Math.min(...c))/m<.42*(ut.t[0]-Math.min(...ut.t))/ut.t[0]&&meLum(...c)<meLum(...ut.t)*1.15,s=meSkinLike(...c,ut.t);if(s>.4&&!grey)continue;if(skip++<1)continue;if(c[1]>c[0]+4||c[2]>c[0]+8+m*.05)break;R.push(c);if(!got++&&i===10)meHairTone.line=q}}
 if(R.length<8)return'';R.sort((a,b)=>meLum(...a)-meLum(...b));const m=R.slice(R.length*.2|0,Math.ceil(R.length*.7)),c=[0,1,2].map(k=>m.reduce((s,q)=>s+q[k],0)/m.length);if(meLum(...c)>225)return'';return'#'+c.map(v=>Math.round(Math.max(12,Math.min(225,v))).toString(16).padStart(2,'0')).join('')}
// The bare head of a hero in rest: places, kinds and triangles.
const meHeads=new Map();
function meHead(h){let m=meHeads.get(h.pos);if(m)return m;const raw=heroShared.raw,q=new Uint16Array(raw,h.pos,h.n*3),pos=new Float32Array(h.n*3);for(let i=0;i<q.length;i++)pos[i]=h.lo[i%3]+q[i]/65535*h.sz[i%3];
 m={n:h.n,pos,kind:new Uint8Array(raw,h.kind,h.n*2),idx:new (h.wide?Uint32Array:Uint16Array)(raw,h.idx,h.ni)};meHeads.set(h.pos,m);return m}
// The photo is thrown on the shaped head like light from a projector. Every spot of the skin gets one colour, the same from
// all sides; what the camera did not see is taken from the other half of the face or from the even skin around.
function meProject(px,W,size,m,cfg,face,goal,bt,headUv,smooth){
 const {n,pos,kind,idx}=m,{fw,fh,fp,U,ut}=face,O=px.d.data,src=fp.d.data,p={count:n,getX:i=>pos[i*3],getY:i=>pos[i*3+1],getZ:i=>pos[i*3+2]},mould=meMould(p,{getX:i=>kind[i*2]},-MARK3D.meta.hands.n,cfg,headUv,cfg.base),{R,S,tf,th,side,H,D,ok,chin,zc,cx}=mould.fit;
 const V=new Float32Array(n*3),disp=new Float32Array(n*3),N=new Float32Array(n*3);
 for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],d=kind[i*2]<6&&y>1.5?mould(x,y,z):null;for(let a=0;a<3;a++){disp[i*3+a]=d?d[a]:0;V[i*3+a]=pos[i*3+a]+disp[i*3+a]}}
 // normals over welded places
 {const weld=new Map(),key=i=>Math.round(pos[i*3]*4e3)*73856093^Math.round(pos[i*3+1]*4e3)*19349663^Math.round(pos[i*3+2]*4e3)*83492791;const at=new Int32Array(n);for(let i=0;i<n;i++){const k=key(i);let j=weld.get(k);if(j===undefined)weld.set(k,j=i);at[i]=j}
  for(let t=0;t<idx.length;t+=3){const [a,b,c]=[idx[t],idx[t+1],idx[t+2]];if(kind[a*2]!==0)continue;const u=[0,1,2].map(k=>V[b*3+k]-V[a*3+k]),v=[0,1,2].map(k=>V[c*3+k]-V[a*3+k]),q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [a,b,c])for(let k=0;k<3;k++)N[at[i]*3+k]+=q[k]}
  for(let i=0;i<n;i++){const j=at[i];if(j!==i)for(let k=0;k<3;k++)N[i*3+k]=N[j*3+k]}
  for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;let s=1/l;const o=N[i*3]*(V[i*3]-cx)+N[i*3+2]*(V[i*3+2]-zc);if(o<0)s=-s;for(let k=0;k<3;k++)N[i*3+k]*=s}}
 const throwAt=(x,y,z)=>{const q=[(x-th[0])/S,(y-th[1])/S,(z-th[2])/S],a=R[0]*q[0]+R[3]*q[1]+R[6]*q[2]+tf[0],b=R[1]*q[0]+R[4]*q[1]+R[7]*q[2]+tf[1];return[side*a+.5,.5-b/1.25]};
 // what is left between the thrown points and the real ones
 const E=new Float32Array(936),T1=new Float32Array(468*3);for(const k of ok){for(let a=0;a<3;a++)T1[k*3+a]=H[k*3+a]+D[k*3+a];const q=throwAt(T1[k*3],T1[k*3+1],T1[k*3+2]);E[k*2]=U[k*2]-q[0];E[k*2+1]=U[k*2+1]-q[1]}
 const see=(x,y,z)=>{const q=throwAt(x,y,z);let w=1e-6,e=0,f=0;for(const k of ok){const d=(x-T1[k*3])**2+(y-T1[k*3+1])**2+(z-T1[k*3+2])**2;if(d>.0035)continue;const g=Math.exp(-d/9e-5)+.003*Math.exp(-d/9e-4);w+=g;e+=g*E[k*2];f+=g*E[k*2+1]}return[q[0]+e/w,q[1]+f/w]};
 const cam=[R[2],R[5],R[8]],A=new Float32Array(n*7),brow=(H[105*3+1]+H[334*3+1])/2,front=H[4*3+2],mouthY=(H[13*3+1]+H[14*3+1])/2,beard=face.look.beard;
 for(let i=0;i<n;i++){if(kind[i*2]!==0)continue;const x=V[i*3],y=V[i*3+1],z=V[i*3+2];if(y<chin-.06||z<zc-.05)continue;
  const zone=meStep(chin-.03,chin+.004,y)*meStep(zc+.014,zc+.044,z);if(zone<=0)continue;
  const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],f1=nx*cam[0]+ny*cam[1]+nz*cam[2],f2=-nx*cam[0]+ny*cam[1]+nz*cam[2],a=see(x,y,z),b=see(2*cx-x,y,z);
  const low=beard?1-meStep(mouthY+.01,mouthY+.03,y):0,e0=.3-.2*low,e1=.66-.26*low;A.set([a[0],a[1],meStep(e0,e1,f1),b[0],b[1],meStep(e0,e1,f2),zone],i*7)}
 const lit=u=>Math.max(.6,Math.min(1.6,Math.exp(-(u-ut.mid)*(ut.slope-bt.slope)*.85))),gain=goal.map((v,i)=>v/ut.t[i]),lb=meLum(...bt.t),rg=Math.log(bt.t[0]/bt.t[1]),gb=Math.log(bt.t[1]/bt.t[2]);
 // a mask over the photo: inside the outline of the face, so that neither hair nor background is taken
 const mask=(u,v)=>{const x=(u-U[2])*fw,y=(v-U[3])*fh;let q=1e9,inn=false;for(let j=0,i=35;j<36;i=j++){const a=ME_OVAL[i],b=ME_OVAL[j],ax=(U[a*2]-U[2])*fw,ay=(U[a*2+1]-U[3])*fh,bx=(U[b*2]-U[2])*fw,by=(U[b*2+1]-U[3])*fh,ex=bx-ax,ey=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey||1)));q=Math.min(q,Math.hypot(x-ax-ex*t,y-ay-ey*t));if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inn=!inn}return inn?q:0};
 const tall=Math.abs(U[305]-U[21])*fh,MW=80,MH=100,mk=new Float32Array(MW*MH);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const v=(j+.5)/MH,u=(i+.5)/MW,edge=beard&&v>U[5]?.012:.1;mk[j*MW+i]=meStep(0,edge*tall,mask(u,v))}
 const bil=(A,w,h,x,y)=>{x=Math.max(0,Math.min(w-1.01,x*w-.5));y=Math.max(0,Math.min(h-1.01,y*h-.5));const i=x|0,j=y|0,f=x-i,g=y-j,o=j*w+i;return(A[o]*(1-f)+A[o+1]*f)*(1-g)+(A[o+w]*(1-f)+A[o+w+1]*f)*g};
 const take=(u,v,c)=>{const X=Math.max(0,Math.min(fw-1.01,u*fw-.5)),Y=Math.max(0,Math.min(fh-1.01,v*fh-.5)),i=X|0,j=Y|0,f=X-i,g=Y-j,q=(j*fw+i)*4,l=lit(u);for(let k=0;k<3;k++)c[k]=Math.min(250,((src[q+k]*(1-f)+src[q+4+k]*f)*(1-g)+(src[q+fw*4+k]*(1-f)+src[q+fw*4+4+k]*f)*g)*gain[k]*l)};
 const was=new Uint8ClampedArray(O.length);was.set(O);const orig=face.base,hs=cam[0]>=0?1:-1,c1=[0,0,0],c2=[0,0,0];
 for(const cell of [0,1]){const zb=new Float32Array(size*size).fill(-9),P1=new Float32Array(size*size*3),P2=new Float32Array(size*size),P3=new Float32Array(size*size),P4=new Float32Array(size*size),ou=cell*2,ox=cell*size;
  for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2];if(kind[a*2]!==0||kind[b*2]!==0||kind[c*2]!==0)continue;if(cell&&(V[a*3]-cx)*hs+(V[b*3]-cx)*hs+(V[c*3]-cx)*hs<-.004)continue;
   const g=headUv.a,ax=g[a*4+ou]/65535*size,ay=g[a*4+ou+1]/65535*size,bx=g[b*4+ou]/65535*size,by=g[b*4+ou+1]/65535*size,qx=g[c*4+ou]/65535*size,qy=g[c*4+ou+1]/65535*size,den=(by-qy)*(ax-qx)+(qx-bx)*(ay-qy);if(Math.abs(den)<.02)continue;
   const da=cell?Math.abs(V[a*3]-cx):V[a*3+2],db=cell?Math.abs(V[b*3]-cx):V[b*3+2],dc=cell?Math.abs(V[c*3]-cx):V[c*3+2],live=A[a*7+6]+A[b*7+6]+A[c*7+6]>0;
   for(let y=Math.max(0,Math.floor(Math.min(ay,by,qy)));y<=Math.min(size-1,Math.ceil(Math.max(ay,by,qy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,qx)));x<=Math.min(size-1,Math.ceil(Math.max(ax,bx,qx)));x++){
    const u=((by-qy)*(x-qx)+(qx-bx)*(y-qy))/den,v=((qy-ay)*(x-qx)+(ax-qx)*(y-qy))/den,w=1-u-v;if(u<-.02||v<-.02||w<-.02)continue;const dp=u*da+v*db+w*dc,z=y*size+x;if(dp<zb[z])continue;zb[z]=dp;const o=(y*W+ox+x)*4;
    P3[z]=0;if(!live)continue;const f=k=>u*A[a*7+k]+v*A[b*7+k]+w*A[c*7+k],zone=Math.max(0,Math.min(1,f(6)));if(zone<.004)continue;
    const Y=u*V[a*3+1]+v*V[b*3+1]+w*V[c*3+1],Z=u*V[a*3+2]+v*V[b*3+2]+w*V[c*3+2];
    // hair of the head itself is left alone above the brows and in front of the ears
    let r0=1,g0=1,b0=1;for(let i=-6;i<=6;i+=4)for(let j=-6;j<=6;j+=4){const q=(Math.max(0,Math.min(size-1,y+i))*W+ox+Math.max(0,Math.min(size-1,x+j)))*4;r0+=orig[q]/16;g0+=orig[q+1]/16;b0+=orig[q+2]/16}const l=meLum(r0,g0,b0)/lb,e=((Math.log(r0/g0)-rg)/.32)**2+((Math.log(g0/b0)-gb)/.38)**2,skin=meStep(.66,.92,l)*Math.max(0,1-e*.4),high=meStep(brow+.012,brow+.03,Y),rim=1-meStep(zc+.03,zc+.052,Z),keep=Math.max(high,cfg.wig&&cfg.wig<5?0:rim*meStep(mouthY+.03,mouthY+.055,Y));
    const base=zone*(1-keep*(1-skin));if(base<.004)continue;
    const u1=f(0),v1=f(1),w1=f(2)*bil(mk,MW,MH,u1,v1),u2=f(3),v2=f(4),w2=f(5)*bil(mk,MW,MH,u2,v2)*(1-w1);if(w1>.003)take(u1,v1,c1);if(w2>.003)take(u2,v2,c2);
    const w3=w1+w2;for(let k=0;k<3;k++)P1[z*3+k]=c1[k]*w1+c2[k]*w2;P2[z]=w3;P3[z]=base;P4[z]=(1-meStep(zc+.018,zc+.05+.5*Math.max(0,Y-brow),Z))*meStep(mouthY+.036,mouthY+.056,Y)*(1-meStep(brow+.06,brow+.085,Y));
   }}
 // the temples: the short hair comes down to the ear
  const locks=!cfg.wig&&cell>=0?(()=>{let c=[0,0,0],n=0;for(let y=size*.08|0;y<size*.2;y+=4)for(let x=size*.4|0;x<size*.62;x+=4){const q=(y*W+x)*4;if(meLum(orig[q],orig[q+1],orig[q+2])<lb*.6){for(let k=0;k<3;k++)c[k]+=was[q+k];n++}}return n>20?c.map(v=>v/n*.97):null})():null;
  // average colours of the thrown photo on a coarse grid, spread outwards
  const G=8,gs=Math.ceil(size/G),A1=new Float32Array(gs*gs*4),B1=new Float32Array(gs*gs*3);for(let y=0;y<size;y+=2)for(let x=0;x<size;x+=2){const z=y*size+x,w=P2[z];if(w<.35)continue;const q=((y/G|0)*gs+(x/G|0))*4,c=[P1[z*3]/w,P1[z*3+1]/w,P1[z*3+2]/w],s=meSkinLike(...c,goal);if(s<.5)continue;for(let k=0;k<3;k++)A1[q+k]+=c[k]*w*s;A1[q+3]+=w*s}
  for(let y=0;y<gs;y++)for(let x=0;x<gs;x++){const c=[0,0,0];let n=0;for(const [rad,st,sg,am] of [[6,1,9,1],[24,3,150,.03]])for(let v=-rad;v<=rad;v+=st)for(let u=-rad;u<=rad;u+=st){const X=x+u,Y=y+v;if(X<0||Y<0||X>=gs||Y>=gs)continue;const q=(Y*gs+X)*4;if(!A1[q+3])continue;const e=am*Math.exp(-(u*u+v*v)/sg);for(let k=0;k<3;k++)c[k]+=A1[q+k]*e;n+=A1[q+3]*e}
   const f=n/(n+.25);for(let k=0;k<3;k++)B1[(y*gs+x)*3+k]=n?c[k]/n*f+goal[k]*(1-f):goal[k]}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const z=y*size+x,base=P3[z];if(base<.004)continue;const o=(y*W+ox+x)*4,rest=Math.max(0,1-P2[z]),X=Math.max(0,Math.min(gs-1.01,x/G-.5)),Y=Math.max(0,Math.min(gs-1.01,y/G-.5)),i=X|0,j=Y|0,f=X-i,g=Y-j,noise=(((x*73856093^y*19349663)>>>4)%9-4)*.9;for(let k=0;k<3;k++){const q=(j*gs+i)*3+k,v=(B1[q]*(1-f)+B1[q+3]*f)*(1-g)+(B1[q+gs*3]*(1-f)+B1[q+gs*3+3]*f)*g;O[o+k]+=(P1[z*3+k]+(v+noise)*rest-O[o+k])*base}
   if(locks&&P4[z]>.01){const h=(((x*7+(y>>3)*3)*2654435761>>>0)%97)/97,m=P4[z]*(.55+.3*h);for(let k=0;k<3;k++)O[o+k]+=(locks[k]*(.86+.28*h)-O[o+k])*m}}}
 return disp;
}
async function meAtlas(cfg,hero,headUv){if(cfg.ptz||!cfg.face)return mfAtlas(cfg,hero);   // the photo atlas of the base head, repainted with this player's skin, hair and face
 const key=JSON.stringify([cfg.base,cfg.face?.length,cfg.face?.slice(-80),cfg.pts?.slice(0,60),cfg.skin,cfg.hair,cfg.sex,cfg.ptz?.slice(0,40),cfg.like]);const old=ME.atlas.get(key);if(old)return old;
 const im=await meImage(hero.atlas),W=im.naturalWidth,H=im.naturalHeight,size=W/3|0,px=mePixels(im,W,H),d=px.d.data,B=meBase(cfg);
 const front={c:0};{const c=document.createElement('canvas');}
 const cell=new Uint8ClampedArray(size*size*4);for(let y=0;y<size;y++)cell.set(d.subarray(y*W*4,(y*W+size)*4),y*size*4);
 const bt=meTone(cell,size,size,B),light=1+cfg.skin*(cfg.skin<0?.5:.22);let goal=bt.t.slice(),face=null;const base0=cfg.face?d.slice():null;
 if(cfg.face){const fi=await meImage(cfg.face),fw=fi.naturalWidth,fh=fi.naturalHeight,fp=mePixels(fi,fw,fh),U=Float32Array.from(meB64(cfg.pts),v=>v/65535),ut=meTone(fp.d.data,fw,fh,U),look=meTidy(fp.d.data,fw,fh,U,ut),lu=meLum(...ut.t),lb=meLum(...bt.t),aim=Math.max(62,Math.min(205,lu*.72+lb*.28)),k=aim/Math.max(8,lu),bk=aim/lb;
  goal=ut.t.map((v,i)=>v*k*.9+bt.t[i]*bk*.1);face={fw,fh,fp,U,ut,look,base:base0}}
 goal=goal.map(v=>Math.min(238,v*light));
 const ratio=goal.map((v,i)=>v/bt.t[i]),lb=meLum(...bt.t),hair=cfg.hair?[1,3,5].map(i=>parseInt(cfg.hair.substr(i,2),16)):null;
 // base head: skin takes the new tone, hair may take a new colour
 const rg=Math.log(bt.t[0]/bt.t[1]),gb=Math.log(bt.t[1]/bt.t[2]);let hl=0,hn=0;if(hair)for(let y=size*.05|0;y<size*.24;y+=3)for(let x=size*.36|0;x<size*.68;x+=3){const o=(y*W+x)*4,q=meLum(d[o],d[o+1],d[o+2]);if(d[o+3]>200&&q<lb*.97&&q>4){hl+=q;hn++}}const Lh=hn>40?hl/hn:46;
 const smooth=(cfg.sex||face&&!face.look.beard)&&cfg.base!==1&&cfg.base!==6,top=size;for(let y=0;y<top;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,r=d[o]+1,g=d[o+1]+1,b=d[o+2]+1,l=meLum(r,g,b)/lb;
  const e=((Math.log(r/g)-rg)/.32)**2+((Math.log(g/b)-gb)/.38)**2;const shave=x<size&&smooth&&y>size*.6?meStep(.6,.66,y/size)*(1-meStep(.3,.42,Math.abs(x/size-B[2]))):0;let s=Math.max(meStep(.3,.62,l),shave*meStep(.06,.16,l))*Math.max(0,1-e*.45*(1-shave));if(hair&&y<size*.86){const h=1-s,m=Math.min(2.6,l*lb/Lh);const q=.3+.62*m;if(h>0){d[o]+=(hair[0]*q-d[o])*h;d[o+1]+=(hair[1]*q-d[o+1])*h;d[o+2]+=(hair[2]*q-d[o+2])*h}}
  if(s>0)for(let k=0;k<3;k++){const v=d[o+k];const L=l+(.96-l)*.72*shave;d[o+k]=v+((v*ratio[k]*.45*(1-.7*shave)+goal[k]*L*(.55+.45*.7*shave))-v)*s}}
 let disp=null;
 if(face&&cfg.ptz){const m=meHead(hero.head,headUv);disp=meProject(px,W,size,m,cfg,face,goal,bt,headUv,smooth)}
 else if(face){const {fw,fh,fp,U,ut}=face,paint={gain:goal.map((v,i)=>v/ut.t[i]),lit:u=>Math.max(.6,Math.min(1.6,Math.exp(-(u-ut.mid)*(ut.slope-bt.slope)*.85)))},al=new Float32Array(468);for(let k=0;k<468;k++){let q=1;for(let j=0;j<36;j++){const a=ME_OVAL[j],b=ME_OVAL[(j+1)%36],ax=B[a*2],ay=B[a*2+1],u=B[b*2]-ax,v=B[b*2+1]-ay,t=Math.max(0,Math.min(1,((B[k*2]-ax)*u+(B[k*2+1]-ay)*v)/(u*u+v*v||1)));q=Math.min(q,Math.hypot(B[k*2]-ax-u*t,B[k*2+1]-ay-v*t))}al[k]=meStep(.002,face.look.beard&&B[k*2+1]>B[5]?.014:.04,q)}for(const i of ME_OVAL)al[i]=0;
  meWarp(px.d,W,0,size,B,fp.d,fw,fh,U,al,paint);
  // profile: every face point is looked up on the head, there the side photo has its own place for it
  const {a,z,kind}=headUv,n=a.length/4,side=new Float32Array(936),sa=new Float32Array(468),best=new Float32Array(468).fill(9),half=(()=>{let L=0,R=0;for(const i of ME_OVAL){const q=U[i*2]-U[2];q<0?L-=q:R+=q}return L>R?-1:1})();
  for(let i=0;i<n;i++){if(kind[i*2]!==0||z[i*4+2]<8)continue;const u=a[i*4]/65535,v=a[i*4+1]/65535;for(let k=0;k<468;k++){const q=(u-B[k*2])**2+(v-B[k*2+1])**2;if(q<best[k]){best[k]=q;side[k*2]=a[i*4+2]/65535;side[k*2+1]=a[i*4+3]/65535}}}
  // the head is uneven there (locks, ears), so depth comes from the face points and is only fitted to the head
  {const Z=meB64(ME_BASE.z[cfg.base]),fit=(get,axis)=>{let L=[];for(let k=0;k<468;k++)if(best[k]<2e-4)L.push([get(k),side[k*2+axis]]);let a=0,b=0;for(let it=0;it<6;it++){let n=0,x=0,y=0,xx=0,xy=0;for(const [p,q] of L){n++;x+=p;y+=q;xx+=p*p;xy+=p*q}a=(n*xy-x*y)/(n*xx-x*x);b=(y-a*x)/n;const e=L.map(([p,q])=>Math.abs(a*p+b-q)).sort((p,q)=>p-q)[L.length*.72|0];L=L.filter(([p,q])=>Math.abs(a*p+b-q)<=e)}return[a,b]},[a1,b1]=fit(k=>Z[k]/65535,0),[a2,b2]=fit(k=>B[k*2+1],1);
   const nose=side[2];for(let k=0;k<468;k++){side[k*2]=a1*Z[k]/65535+b1;side[k*2+1]=a2*B[k*2+1]+b2}}
  const cx=B[2];let uEar=0,uNose=side[2];for(const k of [234,454])uEar+=side[k*2]/2;for(let k=0;k<468;k++){const s=(B[k*2]-cx)*half;sa[k]=s<-.004?0:meStep(0,.6,al[k])*meStep(uEar+(uNose-uEar)*.16,uEar+(uNose-uEar)*.52,side[k*2])}
  for(const i of ME_OVAL)sa[i]*=.25;sa[10]=sa[152]=.4;
  const keep=ME_TRI,ok=new Float32Array(468);for(let k=0;k<468;k++)ok[k]=(B[k*2]-cx)*half>-.012?sa[k]:0;
  meWarp(px.d,W,size,size,side,fp.d,fw,fh,U,ok,paint)}
 px.g.putImageData(px.d,0,0);const t=new T.CanvasTexture(px.c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const res={disp,t,tone:hero.head.tone.map((v,i)=>Math.min(.95,v*ratio[i])),arm:hero.head.arm.map((v,i)=>Math.min(.95,(v*ratio[i]+goal[i]/255*1.02)/2))};if(ME.atlas.size>5){const k=ME.atlas.keys().next().value;ME.atlas.get(k).t.dispose();ME.atlas.delete(k)}ME.atlas.set(key,res);return res;
}
/* ---- long hair: strands laid over the head from a parting and hanging down ---- */
const ME_WIG=['Своя короткая','Длинные прямые','Волнистые','Каре','С чёлкой','Хвост'];
let meStrands=null;
function meStrandMap(){if(meStrands)return meStrands;const W=512,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let q=7;const R=()=>(q=q*16807%2147483647)/2147483647;g.fillStyle='#8f8f8f';g.fillRect(0,0,W,H);
 for(let i=0;i<1500;i++){const x=R()*W,l=60+R()*135|0,w=.6+R()*2.2;g.strokeStyle=`rgba(${l},${l},${l},${.25+R()*.4})`;g.lineWidth=w;const b=(R()-.5)*14;for(const o of [-W,0,W]){g.beginPath();g.moveTo(x+o,0);g.bezierCurveTo(x+o+b,H*.3,x+o-b,H*.7,x+o+b*.4,H);g.stroke()}}
 const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#00000070');s.addColorStop(.1,'#00000018');s.addColorStop(.24,'#ffffff4a');s.addColorStop(.36,'#ffffff10');s.addColorStop(.7,'#00000010');s.addColorStop(1,'#00000050');g.fillStyle=s;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='destination-out';for(let x=0;x<W;x+=3){const l=R()*R()*90;g.fillRect(x,H-l,2+R()*2,l)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=PHONE?3:8;return meStrands=t}
function meHair(geo,bodyN,cfg){
 if(!cfg.wig)return null;const p=geo.attributes.position,C=[0,1.8,0];let top=0,z0=9,z1=-9,rx=0;
 // the skull as an ellipsoid; the short hair of the base head is pressed down under the long hair
 for(let i=bodyN;i<p.count;i++)if(Math.abs(p.getX(i))<.05&&p.getY(i)<2.2)top=Math.max(top,p.getY(i));
 {const X=[],Z=[];for(let i=bodyN;i<p.count;i++){const y=p.getY(i);if(y>top-.12&&y<top-.05&&Math.abs(p.getX(i))<.13){Z.push(p.getZ(i));if(y<top-.08)X.push(Math.abs(p.getX(i)))}}X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);rx=X[X.length*.9|0];z0=Z[Z.length*.001|0];z1=Z[Z.length*.975|0]}
 const drop=.012,ry=.128-drop,rz=(z1-z0)/2-.006;C[1]=top-.128;C[2]=(z0+z1)/2-.004;
 const R=(az,el)=>1/Math.hypot(Math.sin(az)*Math.cos(el)/rx,Math.sin(el)/ry,Math.cos(az)*Math.cos(el)/rz);
 for(let i=bodyN;i<p.count;i++){const x=p.getX(i)-C[0],y=p.getY(i)-C[1],z=p.getZ(i)-C[2];const rear=T.MathUtils.smoothstep(-z,-.01,.03)*T.MathUtils.smoothstep(y,-.1,-.04);if(cfg.wig!==5&&y<.12&&y>-.13&&Math.abs(x)>rx*.9)p.setX(i,C[0]+Math.sign(x)*rx*(.87+.02*Math.min(1,(Math.abs(x)/rx-.9)*3)));if(cfg.wig!==5&&y<.1&&y>-.05){const X=Math.abs(p.getX(i)-C[0]),g=(z/rz)**2;if(z>-.02&&X>rx*.62&&Math.hypot(X/rx,z/rz)>.92)p.setX(i,C[0]+Math.sign(x)*Math.max(rx*.6,rx*Math.sqrt(Math.max(.36,.846-g))))}if(y>.2||y<-.12)continue;const q=Math.hypot(x/rx,y/ry,z/rz),k=Math.max(rear,T.MathUtils.smoothstep(y,.03,.07));if(q>.965){const m=1+(.965/q-1)*k;p.setXYZ(i,C[0]+x*m,C[1]+y*m,C[2]+z*m)}}
 if(cfg.wig<4)for(let i=bodyN;i<p.count;i++){const x=p.getX(i),y=p.getY(i)-C[1],z=p.getZ(i)-C[2],q=Math.hypot(x/rx,y/ry,z/rz);if(q<=.98||y<-.07)continue;
  const el=Math.atan2(y,Math.hypot(x,z))*57.3,az=Math.abs(Math.atan2(x,z))*57.3,h=Math.pow(Math.max(0,Math.min(1,(50-el)/64)),1/1.15),edge=72*Math.pow(h,.62),k=T.MathUtils.smoothstep(az,edge-5,edge+5)*T.MathUtils.smoothstep(y,-.07,-.03);
  if(k>0){const f=1+(.98/q-1)*k;p.setXYZ(i,x*f,C[1]+y*f,C[2]+z*f)}}
 const pos=[],uv=[],idx=[],wave=cfg.wig===2?1:.16,D=Math.PI/180,NU=PHONE?20:30,NV=PHONE?22:32,on=(az,el,k)=>{const r=R(az,el)*k+.004;return[C[0]+Math.sin(az)*Math.cos(el)*r,C[1]+Math.sin(el)*r,C[2]+Math.cos(az)*Math.cos(el)*r]};
 const sheet=(fn,nu,nv,u0=0)=>{const b=pos.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){pos.push(...fn(i/nu,j/nv));uv.push(u0+i/nu*1.6,1-j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j;idx.push(a,a+1,a+nv+2,a,a+nv+2,a+nv+1)}};
 const end=cfg.wig===3?1.575:cfg.wig===2?1.33:1.3;
 if(cfg.wig!==5)for(const s of [-1,1])for(const [k,lift] of PHONE?[[1.09,0]]:[[1.09,0],[1.03,.5]])sheet((u,v)=>{
  // u: from the lock beside the face to the middle of the back; v: along the strand
  const az1=(72+108*u)*D,part=Math.min(1,u*2.1),el0=(50+40*part)*D,hang=.42,q=Math.min(1,v/hang),az=az1*(part>=1?1:Math.pow(q,mixN(.62,.03,part*part))),el=el0+(-14*D-el0)*Math.pow(q,1.15),side=s*az+(1-part)*.03;
  let P=on(side,el,k+.012*Math.sin(u*41+lift*9)*q);
  if(v>hang){const f=(v-hang)/(1-hang),y=P[1]+(end+top-1.913+.03*Math.sin(u*23+lift*5)-P[1])*f,back=T.MathUtils.smoothstep(top-.29-y,0,.1),z=-.115-.02*Math.sin(u*Math.PI)-.012*lift,x=P[0]*(1-.18*back)+s*.012*back*(1-u);
   if(cfg.wig===3)P=[P[0]*(1+.05*Math.sin(f*2.4)-.16*f*f),y,P[2]*(1-.04*f)];else P=[x,y,P[2]+(Math.min(P[2],z)-P[2])*back]}
  const w=wave*Math.max(0,v-.2);P[0]+=w*.018*Math.sin(v*21+u*9+lift*3)*(1-u*.3);P[2]+=w*.016*Math.cos(v*19+u*13)-(wave>.5?w*.02*u:0);return P},NU,NV,lift);
 // the parting: hair under the two halves instead of bare skin
 if(cfg.wig!==5&&cfg.wig!==4)sheet((u,v)=>on((u*2-1)*80*D,(90-(38+4*Math.sin(u*37))*v)*D,1.05),14,8,.3);
 if(cfg.wig===4)sheet((u,v)=>{const az=(u*2-1)*58*D,el=(60-(38+7*Math.abs(u*2-1)**2)*v)*D;const P=on(az*(.35+.65*v),el,1.075+.02*Math.sin(v*3));P[2]+=.004*Math.sin(u*40)*v;return P},PHONE?16:26,10);
 if(cfg.wig===5){const kx=0,ky=C[1]+R(Math.PI,14*D)*Math.sin(14*D),kz=C[2]-R(Math.PI,14*D)*Math.cos(14*D);for(const s of [-1,1])sheet((u,v)=>{const a0=(4+104*u)*D,e0=(52-50*u*u)*D,q=v,az=a0+(Math.PI-a0)*Math.pow(q,1),el=e0+(14*D-e0)*q+Math.sin(q*Math.PI)*(1-u)*(26*D);return on(s*az,el,1.045+.006*Math.sin(u*50))},NU,16);
  sheet((u,v)=>{const a=u*Math.PI*2,r=(.018+.03*Math.sin(Math.min(1,v*1.15)*Math.PI)**.7)*(1-v*.35)*(1+.12*Math.sin(u*31)),drop=v*v*.12+v*.3;return[kx+Math.sin(a)*r+.008*Math.sin(v*7),ky-drop+Math.cos(a)*r*(1-Math.min(1,v*3)),kz+.03-.085*Math.sin(Math.min(1,v*2.2)*Math.PI/2)-.015*v+Math.cos(a)*r*Math.min(1,v*3)]},16,18)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 {const n=g.attributes.normal;for(let i=0;i<n.count;i++){const x=pos[i*3],y=pos[i*3+1]-1.7,z=pos[i*3+2]+.01;if(cfg.wig!==5){const Y=pos[i*3+1]-C[1];if(Y>.03){const e=new T.Vector3(x/rx/rx,Y/ry/ry,(pos[i*3+2]-C[2])/rz/rz).normalize();n.setXYZ(i,e.x,e.y,e.z);continue}}if(n.getX(i)*x+n.getY(i)*(y>0?y:0)+n.getZ(i)*z<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}}
 const col=new T.Color(cfg.hair||'#3a2618');col.multiplyScalar(1.75);const m=new T.MeshStandardMaterial({map:meStrandMap(),color:col,roughness:.72,metalness:0,side:T.DoubleSide,alphaTest:.4});
 // both sides of a lock are lit as its outer side
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
 return{geo:g,mat:m}}
const mixN=(a,b,t)=>a+(b-a)*t;
function meCloth(m,cfg){   // a pattern on the shirt, drawn in the space of the resting body
 if(!cfg.pat)return m;const was=m.onBeforeCompile,B=new T.Color(cfg.topB);
 m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.second={value:B};s.fragmentShader=s.fragmentShader.replace('#include <common>','uniform vec3 second;\n#include <common>').replace('#include <normal_fragment_maps>',`{vec3 q=vFold;float k=${['0.','step(.5,fract(q.y*17.))','.5*(step(.5,fract(q.y*13.))+step(.5,fract((q.x+q.z*.6)*13.)))','step(q.y,1.25)'][cfg.pat]};diffuseColor.rgb=mix(diffuseColor.rgb,second,k);}\n#include <normal_fragment_maps>`)};
 m.customProgramCacheKey=()=>'meCloth'+cfg.pat;return m;
}
const meLinear=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};

/* ---- putting it together ---- */
async function meMake(id,cfg){   // -> true when the hero with this number is ready
 const n=(ME['n'+id]||0)+1;ME['n'+id]=n;cfg=await crResolve(cfg);if(ME['n'+id]!==n)return false;const hero=MARK3D.meta.heroes[cfg.base],raw=(markData(0),heroShared.raw),h=hero.head;
 const headUv={a:new Uint16Array(raw,h.uv[0],h.n*4),z:new Int8Array(raw,h.nrm,h.n*4),kind:new Uint8Array(raw,h.kind,h.n*2)};
 const atlas=await crHead(cfg,hero),wardrobe=await WARD.load();if(ME['n'+id]!==n)return false;
 const data=wardrobe?crMake(id,cfg,atlas,headUv):markData(id,cfg,atlas,headUv),old=heroAssets[id];heroAssets[id]=data;if(id===ME_ID)cfg.sup=supMine(cfg.sup);movesByHero[id]=cfg.sup;meSwap(id);if(old){old.geo.dispose();old.hair?.geo.dispose();old.hair?.mat.dispose()}if(id===ME_ID&&meBox.hidden)crPortrait();return true;
}
function meSwap(id){   // whoever wears this hero now gets the new body
 const k=kits[id];delete kits[id];
 if(actors.get(body)&&(choosing?candidate:selected)===id&&!duel){const a=actors.get(body);wear(body,skins,id,false);if(a&&a!==k&&!a.kit){a.model.geometry.dispose()}}
 if(k){k.model.geometry.dispose();k.model.skeleton.dispose()}
 if(NET.on)for(const p of NET.players.values())if(p.hero===id)netUndress(p);
}
function meNames(){let nick='';try{nick=(localStorage.getItem('bratva-name')||'').slice(0,14)}catch{}names[ME_ID]=ME.cfg?window.REG?.me?.h||nick||'Я':'Свой герой';skills[ME_ID]='Свой герой';movesByHero[ME_ID]=ME.cfg?.sup||'rebar'}
function mePortrait(){
 if(ME.cfg&&heroAssets[ME_ID]&&crPortrait())return;
 const c=portraits[ME_ID]??=document.createElement('canvas');c.width=c.height=144;const g=c.getContext('2d');g.fillStyle='#2b4a55';g.fillRect(0,0,144,144);
 const show=()=>{const url=c.toDataURL();portraitUrl[ME_ID]=url;const im=$('disc').querySelectorAll('img')[ME_ID];if(im)im.src=url;const b=$('disc').querySelectorAll('b')[ME_ID];if(b)b.textContent=names[ME_ID];if(selected===ME_ID)mechCard()};
 if(ME.cfg?.face)meImage(ME.cfg.face).then(im=>{const s=im.naturalWidth;g.drawImage(im,0,im.naturalHeight*.06,s,s,0,0,144,144);show()});
 else{g.strokeStyle='#f3f4f6';g.fillStyle='#f3f4f6';if(ME.cfg){g.beginPath();g.arc(72,56,26,0,7);g.fill();g.beginPath();g.ellipse(72,134,48,44,0,Math.PI,0);g.fill()}else{g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(72,38);g.lineTo(72,106);g.moveTo(38,72);g.lineTo(106,72);g.stroke()}show()}
}
names[ME_ID]='Свой герой';skills[ME_ID]='Свой герой';meNames();
readyFaces.then(()=>{mePortrait();if(ME.cfg&&renderer.isWebGLRenderer&&typeof MARK3D!=='undefined')meMake(ME_ID,ME.cfg).then(()=>{if(selected===0&&!started&&!choosing){selected=ME_ID;dress(body,skins,ME_ID);mechCard()}})});

/* ---- the editor ---- */
const meBox=document.createElement('section');meBox.id='me';meBox.hidden=true;meBox.innerHTML=`<div class="sheet"><header><b>Свой герой</b><nav></nav></header><div class="page"></div><footer><button data-m="cancel">Отмена</button><button data-m="save" class="main">Сохранить</button></footer></div>`;document.body.append(meBox);
const ME_FRAME='M50 14c15 0 25 13 25 32 0 21-12 38-25 38s-25-17-25-38c0-19 10-32 25-32z';
const meToon=(o={})=>{const {k=1,x=0,turn=0,dark=0,ok=0}=o;return `<svg viewBox="0 0 100 110"><rect width="100" height="110" rx="10" fill="${dark?'#10151b':'#5d7488'}"/><g transform="translate(${50+x} 60) scale(${k})"><path d="M-46 62c4-22 22-24 46-24s42 2 46 24z" fill="${dark?'#1b2530':'#2f4f79'}"/><path d="M-10 24h20v18h-20z" fill="${dark?'#3a3029':'#d3a07e'}"/><path d="M0-40c19 0 27 14 27 34C27 18 14 34 0 34S-27 18-27-6c0-20 8-34 27-34z" fill="${dark?'#463a31':'#e9b996'}"/><path d="M-28-8c-4-28 8-40 28-40s32 12 28 40c-3-16-8-22-14-24-10 4-22 4-30 0-6 4-10 10-12 24z" fill="${dark?'#15110e':'#4b2f1e'}"/><g transform="translate(${turn*13} 0)" fill="${dark?'#15110e':'#33261e'}"><ellipse cx="${-11+turn*3}" cy="-5" rx="${turn?2.4:3.4}" ry="3.4"/><ellipse cx="${11-turn*2}" cy="-5" rx="3.4" ry="3.4"/><path d="M-1-2l${turn*5-2} 13h5" fill="none" stroke="${dark?'#2b211b':'#b98360'}" stroke-width="2.4"/><path d="M-8 21q8 5 16 0" fill="none" stroke="${dark?'#2b211b':'#a4554a'}" stroke-width="3"/></g></g>${ok?'<circle cx="86" cy="14" r="11" fill="#43c77c"/><path d="M80 14l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.4"/>':'<circle cx="86" cy="14" r="11" fill="#e2574c"/><path d="M81 9l10 10M91 9l-10 10" stroke="#fff" stroke-width="3.4"/>'}</svg>`};
const meCam=document.createElement('section');meCam.id='meCam';meCam.hidden=true;meCam.innerHTML=`<video playsinline muted autoplay></video><canvas class="hand"></canvas><svg class="mask" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><path fill="#071218b8" fill-rule="evenodd" d="M-300-100h700v300h-700z${ME_FRAME}"/><path class="ring" fill="none" stroke="#f3f4f6" stroke-width="1" d="${ME_FRAME}"/><g class="marks" stroke="#f3f4f6" stroke-width=".6" stroke-dasharray="2 1.4" fill="none"><path d="M29 46h42M38 69h24"/><circle cx="39" cy="46" r="3.4"/><circle cx="61" cy="46" r="3.4"/></g></svg>
<div class="guide"><b>Как снять лицо</b><div class="how"><figure class="big">${meToon({ok:1})}<figcaption>Прямо, лицо крупно, светло</figcaption></figure><figure>${meToon({turn:1})}<figcaption>Не боком</figcaption></figure><figure>${meToon({k:.42})}<figcaption>Не издалека</figcaption></figure><figure>${meToon({dark:1})}<figcaption>Не в темноте</figcaption></figure></div><div class="why"></div></div>
<p></p><div class="row"><button data-c="close">Закрыть</button><button data-c="cam" class="main">Включить камеру</button><button data-c="shot" class="main">Снять</button><button data-c="phone">Снять обычной камерой</button><button data-c="file">Выбрать фото</button><button data-c="smaller" aria-label="Меньше">−</button><button data-c="bigger" aria-label="Больше">+</button><button data-c="left" >Влево</button><button data-c="right" >Вправо</button><button data-c="done" class="main">Готово</button></div><input type="file" accept="image/*" hidden><input type="file" accept="image/*" capture="user" hidden>`;document.body.append(meCam);
// what the sheet shows: guide (how to), live (camera), wait (looking for the face), hand (the player fits the photo himself)
const meSheet=(k,help='')=>{meCam.hidden=false;meCam.dataset.step=k;meCam.querySelector('.why').innerHTML=help;if(k==='guide')meSay('');if(!mfKeep.hidden){mfKeep.hidden=true;for(const b of meCam.querySelectorAll('[data-c=close]'))b.style.display=''}};
const ME_BUILD={'Худощавое':{fat:-.6,arms:-.5,shoulders:-.35,belly:0,legs:-.3},'Обычное':{fat:0,arms:0,shoulders:0,belly:0,legs:0},'Спортивное':{fat:-.15,arms:.7,shoulders:.6,belly:0,legs:.35},'Крепкое':{fat:.35,arms:.55,shoulders:.6,belly:.2,legs:.4},'Полное':{fat:.85,arms:.2,shoulders:.2,belly:.7,legs:.5}};
const ME_TABS={'Лицо':[['sex'],['cam'],['like','Точность формы',0],['fw','Ширина лица'],['jaw','Подбородок'],['cheek','Щёки'],['nose','Нос'],['line','Высота лба'],['skin','Тон кожи']],
 'Волосы':[['pick','wig',ME_WIG,'Длина и причёска'],['pick','base',ME_HAIR,'Короткая стрижка'],['color','hair','Цвет волос',['','#17130f','#3a2618','#6b4526','#a5743c','#d9b46a','#8f3a1c','#8d8d8d','#e9e6df','#3f62b8','#b0447c']]],
 'Тело':[['build'],['tall','Рост'],['fat','Полнота'],['arms','Мышцы'],['shoulders','Плечи'],['belly','Живот',0],['legs','Ноги'],['head','Размер головы']],
 'Одежда':[['pick','top',ME_TOP,'Верх'],['pick','pat',ME_PAT,'Рисунок'],['color','topA','Цвет верха',['#23406b','#8f1f2b','#1c1f24','#e9e4d6','#3f6a45','#c98a2b','#6b4a86','#5f7f94','#d86a4a']],['color','topB','Второй цвет',['#e9e4d6','#1c1f24','#8f1f2b','#c98a2b','#23406b','#3f6a45','#8d9296']],['color','pants','Брюки',['#2a2f38','#3f5675','#1a1b1e','#6d6247','#8a8d90','#4a3428']],['color','shoes','Обувь',['#e9e7e2','#6a6d72','#c2473a','#5d7fb0','#8c6a48']]],
 'Приём':[['sup']]};
let meDraft=null,meWas=null,meTab='Лицо',meTimer=0,meBusy=false,meMore=false;
async function meRefresh(){if(meBusy){meMore=true;return}meBusy=true;do{meMore=false;await meMake(ME_ID,meClean(meDraft)).catch(e=>console.warn(e))}while(meMore&&meDraft);meBusy=false}
const meTouch=()=>{clearTimeout(meTimer);meTimer=setTimeout(meRefresh,PHONE?90:40)};
function mePage(){
 const nav=meBox.querySelector('nav'),page=meBox.querySelector('.page');nav.replaceChildren(...Object.keys(ME_TABS).map(k=>{const b=document.createElement('button');b.textContent=k;b.className=k===meTab?'on':'';b.onclick=()=>{meTab=k;closeView=k==='Лицо'||k==='Волосы';$('detail').textContent=closeView?'В полный рост':'Крупный план';haptic?.('tap');mePage()};return b}));
 page.replaceChildren(...ME_TABS[meTab].filter(r=>!(r[0]==='like'&&!meDraft.face)&&!(r[1]==='topB'&&!meDraft.pat)&&!(r[1]==='base'&&meDraft.wig&&meDraft.wig<5)).map(r=>{const box=document.createElement('div');box.className='item';
  const label=t=>{const l=document.createElement('label');l.textContent=t;box.append(l)};
  const chips=(title,list,is,set)=>{if(title)label(title);const row=document.createElement('div');row.className='chips';for(const t of list){const b=document.createElement('button');b.textContent=t;b.className=is(t)?'on':'';b.onclick=()=>{set(t);haptic?.('tap');meTouch();mePage()};row.append(b)}box.append(row);return box};
  if(r[0]==='sex')return chips('',['Парень','Девушка'],t=>(t==='Девушка')===!!meDraft.sex,t=>{const w=t==='Девушка'?1:0;if(w===meDraft.sex)return;meDraft.sex=w;meDraft.wig=w?1:0;meDraft.base=4;meDraft.tall=w?-.35:0;if(w&&!meDraft.hair)meDraft.hair='#3a2618'});
  if(r[0]==='build')return chips('Телосложение',Object.keys(ME_BUILD),t=>Object.entries(ME_BUILD[t]).every(([k,v])=>Math.abs(meDraft[k]-v)<.04),t=>Object.assign(meDraft,ME_BUILD[t]));
  if(r[0]==='cam'){box.className='item cam';const b=document.createElement('button');b.className='main';b.textContent=meDraft.face?'Другое лицо':'Добавить моё лицо';b.onclick=()=>meSheet('guide');box.append(b);
   if(meDraft.face){const x=document.createElement('button');x.textContent='Убрать лицо';x.onclick=()=>{meDraft.face=meDraft.pts=meDraft.ptz=null;meTouch();mePage()};box.append(x);const s=document.createElement('label');s.className='check';s.innerHTML='<input type="checkbox"> Друзья в сетевой игре видят моё лицо';s.firstChild.checked=meDraft.share===true;s.firstChild.onchange=e=>meDraft.share=e.target.checked;box.append(s)}
   const p=document.createElement('small');p.textContent='Фото обрабатывается на твоём устройстве и хранится только здесь.';box.append(p);return box}
  if(r[0]==='pick'){label(r[3]);const row=document.createElement('div');row.className='chips';r[2].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.className=meDraft[r[1]]===i?'on':'';b.onclick=()=>{meDraft[r[1]]=i;meTouch();mePage()};row.append(b)});box.append(row);return box}
  if(r[0]==='sup'){label('Суперприём в бою');const row=document.createElement('div');row.className='chips';for(const k in movesSuperName){const b=document.createElement('button');b.textContent=movesSuperName[k];b.className=meDraft.sup===k?'on':'';b.onclick=()=>{meDraft.sup=k;mePage()};row.append(b)}box.append(row);return box}
  if(r[0]==='color'){label(r[2]);const row=document.createElement('div');row.className='dots';for(const c of r[3]){const b=document.createElement('button');b.style.background=c||'linear-gradient(135deg,#6b4526 50%,#17130f 50%)';b.title=c?'':'Как есть';b.className=meDraft[r[1]]===c?'on':'';b.onclick=()=>{meDraft[r[1]]=c;meTouch();mePage()};row.append(b)}
   const own=document.createElement('input');own.type='color';own.value=meDraft[r[1]]||'#6b4526';own.oninput=()=>{meDraft[r[1]]=own.value;meTouch()};row.append(own);box.append(row);return box}
  label(r[1]);const i=document.createElement('input');i.type='range';i.min=r[2]??-1;i.max=1;i.step=.02;i.value=meDraft[r[0]];i.oninput=()=>{const v=+i.value;meDraft[r[0]]=Math.abs(v)<.05&&(r[2]??-1)<0?0:v;meTouch()};i.ondblclick=()=>{i.value=ME_NUM[r[0]];i.oninput()};box.append(i);return box}));
}
function meOpen(){
 if(!renderer.isWebGLRenderer||typeof MARK3D==='undefined'){notify('Нужен WebGL');return}
 if(!choosing)openPick();if(!choosing)return;meWas=ME.cfg?{...ME.cfg}:null;meDraft=meClean(ME.cfg||{});meTab='Лицо';closeView=true;$('detail').textContent='В полный рост';meBox.hidden=false;document.body.classList.add('making');mePage();
 candidate=ME_ID;spin=0;meRefresh().then(()=>{if(!meBox.hidden){dress(body,skins,ME_ID)}});
}
function meClose(save){
 clearTimeout(meTimer);meBox.hidden=true;document.body.classList.remove('making');closeView=false;$('detail').textContent='Крупный план';
 if(save){ME.cfg=meClean(meDraft);if(!meSave())notify('Не хватило места для сохранения');meNames();mePortrait();meDraft=null;meMore=false;meMake(ME_ID,ME.cfg).then(()=>{showCandidate(ME_ID);netMe?.()});haptic('good')}
 else{meDraft=null;ME.cfg=meWas;if(meWas)meMake(ME_ID,meWas).then(()=>showCandidate(ME_ID));else showCandidate(selected===ME_ID?0:selected)}
}
meBox.addEventListener('click',e=>{const m=e.target.dataset?.m;if(m==='save'||m==='cancel')meClose(m==='save')});for(const n of ['keydown','keyup'])meBox.addEventListener(n,e=>e.stopPropagation());

/* ---- camera and face points ---- */
let meMesh=null,meStream=null,meLoop=0;
function meFinder(){return meMesh??=(async()=>{const at=window.ME_LIB||window.NET_LIB||'',simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])),joined={'face_mesh_solution_simd_wasm_bin.data':URL.createObjectURL(new Blob([]))};
  // the large files lie on the site in halves
  await Promise.all([netScript(at+'face_mesh.js'),...['face_mesh_solution_packed_assets.data',`face_mesh_solution_${simd?'simd_':''}wasm_bin.wasm`].map(async f=>{const b=await Promise.all([1,2].map(i=>fetch(at+f+'.'+i+'.bin').then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()})));joined[f]=URL.createObjectURL(new Blob(b,{type:f.endsWith('wasm')?'application/wasm':'application/octet-stream'}))})]);
  const m=new FaceMesh({locateFile:f=>joined[f]||at+f});m.setOptions({maxNumFaces:1,refineLandmarks:false,minDetectionConfidence:.35,minTrackingConfidence:.4,selfieMode:false});let done=null,line=Promise.resolve();m.onResults(r=>done?.(r.multiFaceLandmarks?.[0]||null));await m.initialize();
  const f=src=>line=line.catch(()=>{}).then(()=>new Promise((ok,no)=>{done=ok;m.send({image:src}).catch(no)}));f.clear=()=>{try{m.reset()}catch{}};return f})().catch(e=>{meMesh=null;throw e})}
function meSay(t){const p=meCam.querySelector('p');p.textContent=t;p.hidden=!t}
function meLook(P,w,h){   // is the face straight and large enough?
 const p=i=>[P[i].x*w,P[i].y*h],[lx,ly]=p(33),[rx,ry]=p(263),[tx,ty]=p(10),[cx,cy]=p(152),[nx]=p(1),[ax]=p(234),[bx]=p(454),tall=Math.hypot(tx-cx,ty-cy),turn=(nx-ax)/(bx-ax);
 return{tall:tall/h,roll:Math.atan2(ry-ly,rx-lx),turn,up:(P[1].y*h-(ly+ry)/2)/tall,cx:(ax+bx)/2,cy:(ty+cy)/2,px:tall};
}
function meTake(src,w,h,P){   // an upright piece of the photo around the face, and the points inside it
 const q=meLook(P,w,h),H=q.px*1.75,W=H*.8,c=document.createElement('canvas');c.width=640;c.height=800;const g=c.getContext('2d');g.fillStyle='#8a7466';g.fillRect(0,0,640,800);g.translate(320,400);g.scale(640/W,800/H);g.rotate(-q.roll);g.translate(-q.cx,-q.cy);g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);
 const co=Math.cos(-q.roll),s=Math.sin(-q.roll),pts=new Uint16Array(936),ptz=new Uint16Array(468);for(let i=0;i<468;i++){ptz[i]=Math.max(0,Math.min(65535,(P[i].z*w/W+.5)*65535));const x=P[i].x*w-q.cx,y=P[i].y*h-q.cy;pts[i*2]=Math.max(0,Math.min(65535,((x*co-y*s)/W+.5)*65535));pts[i*2+1]=Math.max(0,Math.min(65535,((x*s+y*co)/H+.5)*65535))}
 let url='';for(const k of [.9,.84,.76,.66,.5]){url=c.toDataURL('image/jpeg',k);if(url.length<125000)break}
 meDraft.face=url;meDraft.pts=meTo64(pts);if(!P.some(p=>p.z)){const m=mfHead().P,k=.2535;for(let i=0;i<468;i++)ptz[i]=Math.max(0,Math.min(65535,(.5-(m[i*3+2]-.15)/k)*65535))}meDraft.ptz=meTo64(ptz);let bad='';{const d=c.getContext('2d').getImageData(0,0,640,800).data,U=Float32Array.from(pts,v=>v/65535);meDraft.hair=meHairTone(d,640,800,U,meTone(d,640,800,U))||meDraft.hair;mfGuess(d,640,800,U,P);bad=mfCheck(d,640,800,P,U,q.px);}meDraft.like=1;meStop();meTab='Лицо';mePage();meTouch();haptic('good');mfWarn(bad);
}
// The finder looks for a face that fills a good part of the picture, so a small one is searched for piece by piece.
async function meSeek(c,find){
 const w=c.width,h=c.height,t=document.createElement('canvas'),g=t.getContext('2d',{willReadFrequently:true}),tries=[[0,0,Math.max(w,h),0]];tries[0][0]=(w-tries[0][2])/2;tries[0][1]=(h-tries[0][2])/2;
 for(const k of [.72,.5,.34]){const s=Math.max(w,h)*k,nx=Math.max(1,Math.ceil((w-s)/(s*.5))+1),ny=Math.max(1,Math.ceil((h-s)/(s*.5))+1),list=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)list.push([nx>1?(w-s)*i/(nx-1):(w-s)/2,ny>1?(h-s)*j/(ny-1):(h-s)/2,s,0]);list.sort((p,q)=>Math.hypot(p[0]+s/2-w/2,p[1]+s/2-h*.4)-Math.hypot(q[0]+s/2-w/2,q[1]+s/2-h*.4));tries.push(...list.slice(0,k>.6?6:k>.4?12:16))}
 for(const a of [1,3,2])tries.splice(a+5,0,[tries[0][0],tries[0][1],tries[0][2],a]);   // photos lying on the side
 find.clear?.();   // nothing is left of the face seen before
 const until=performance.now()+14000;
 for(const [x,y,s,a] of tries){if(performance.now()>until||meCam.hidden)break;t.width=t.height=640;g.fillStyle='#777';g.fillRect(0,0,640,640);g.save();g.translate(320,320);g.rotate(a*Math.PI/2);g.scale(640/s,640/s);g.drawImage(c,-x-s/2,-y-s/2);g.restore();
  let P=null;for(let i=0;i<2&&!P;i++)P=await find(t).catch(()=>null);if(!P)continue;P=await find(t).catch(()=>P)||P;
  const co=Math.cos(-a*Math.PI/2),si=Math.sin(-a*Math.PI/2);return P.map(p=>{const u=(p.x-.5)*s,v=(p.y-.5)*s;return{x:(u*co-v*si+x+s/2)/w,y:(u*si+v*co+y+s/2)/h,z:p.z}})}
 return null}
let mePhoto=null,meFit={x:0,y:0,k:1,a:0};
async function meFile(file){
 if(!file)return;meSheet('wait');meSay('Ищу лицо…');let c;
 try{const im=await createImageBitmap(file,{imageOrientation:'from-image'}),k=Math.min(1,1800/Math.max(im.width,im.height));c=document.createElement('canvas');c.width=im.width*k|0;c.height=im.height*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height)}
 catch(e){meSheet('guide','Это фото не открылось. Выбери обычный снимок (JPG или PNG).');return}
 const find=await meFinder().catch(()=>null),P=find&&await meSeek(c,find);if(meCam.hidden)return;
 if(P)meTake(c,c.width,c.height,P);else meHand(c)}
// No face found: the player moves the photo under the oval himself.
function meHand(c){mePhoto=c;const v=meCam.querySelector('.hand');v.width=innerWidth;v.height=innerHeight;if(document.body.clientWidth){v.width=meCam.clientWidth;v.height=meCam.clientHeight}
 meSheet('hand');v.width=meCam.clientWidth;v.height=meCam.clientHeight;meFit={x:0,y:0,k:Math.min(v.width,v.height)/Math.min(c.width,c.height),a:0};meSay('Подвинь фото: глаза в кружки, рот на нижнюю линию');meHandDraw()}
function meHandDraw(g=meCam.querySelector('.hand').getContext('2d')){const v=g.canvas,f=meFit;g.setTransform(1,0,0,1,0,0);g.fillStyle='#071218';g.fillRect(0,0,v.width,v.height);g.translate(v.width/2+f.x,v.height/2+f.y);g.rotate(f.a);g.scale(f.k,f.k);g.drawImage(mePhoto,-mePhoto.width/2,-mePhoto.height/2)}
async function meHandDone(){const v=meCam.querySelector('.hand'),m=Math.min(v.width,v.height)/100,c=document.createElement('canvas');c.width=c.height=800;const g=c.getContext('2d'),q=8/m;g.fillStyle='#777';g.fillRect(0,0,800,800);g.setTransform(q,0,0,q,400-v.width/2*q,400-v.height/2*q);const f=meFit;g.translate(v.width/2+f.x,v.height/2+f.y);g.rotate(f.a);g.scale(f.k,f.k);g.drawImage(mePhoto,-mePhoto.width/2,-mePhoto.height/2);
 meSay('Минутку…');const find=await meFinder().catch(()=>null);let P=null;for(let i=0;i<2&&!P&&find;i++)P=await find(c).catch(()=>null);
 if(!P){   // still nothing: a usual face laid on the marks (eyes at 46, mouth at 69 of 100)
  const B=ME_PTS[0],R=ME_RATIO,eye=[33,133,362,263].map(i=>[B[i*2]*R,B[i*2+1]]),ex=eye.reduce((s,e)=>s+e[0]/4,0),ey=eye.reduce((s,e)=>s+e[1]/4,0),my=(B[27]+B[29])/2,sx=22/Math.abs((eye[2][0]+eye[3][0]-eye[0][0]-eye[1][0])/2),sy=23/(my-ey);
  P=Array.from({length:468},(_,i)=>({x:(50+(B[i*2]*R-ex)*sx)/100,y:(46+(B[i*2+1]-ey)*sy)/100,z:0}))}
 meTake(c,800,800,P)}
{const v=meCam.querySelector('.hand'),on=new Map();const spot=e=>{const r=v.getBoundingClientRect();return e.offsetX!==undefined&&e.target===v?[e.offsetX,e.offsetY]:[e.clientX-r.left,e.clientY-r.top]};
 v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);on.set(e.pointerId,spot(e))};v.onpointerup=v.onpointercancel=e=>on.delete(e.pointerId);
 v.onpointermove=e=>{const was=on.get(e.pointerId);if(!was)return;const now=spot(e);if(on.size===1){meFit.x+=now[0]-was[0];meFit.y+=now[1]-was[1]}else{const o=[...on].find(([i])=>i!==e.pointerId)[1],a=[was[0]-o[0],was[1]-o[1]],b=[now[0]-o[0],now[1]-o[1]];meTurn(Math.hypot(...b)/Math.max(1,Math.hypot(...a)),Math.atan2(b[1],b[0])-Math.atan2(a[1],a[0]))}on.set(e.pointerId,now);meHandDraw()};
 v.onwheel=e=>{e.preventDefault();meTurn(Math.exp(-e.deltaY*.0012),0);meHandDraw()}}
function meTurn(k,a){const f=meFit,n=Math.max(.02,Math.min(20,f.k*k));k=n/f.k;f.k=n;f.a+=a;const c=Math.cos(a)*k,s=Math.sin(a)*k;[f.x,f.y]=[f.x*c-f.y*s,f.x*s+f.y*c]}
async function meCamera(){
 meSheet('live');meSay('Включаю камеру…');const v=meCam.querySelector('video'),mine=++meLoop;
 const ready=meFinder().catch(()=>null);
 try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'None'});meStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}},audio:false})}
 catch(e){if(mine!==meLoop)return;const app=/BratvaApp/.test(navigator.userAgent),other=' Или нажми «'+(PHONE?'Снять обычной камерой':'Выбрать фото')+'».';
  meSheet('guide',(e.name==='NotAllowedError'||e.name==='SecurityError'?'<b>Камера запрещена.</b> '+(app?'Открой настройки телефона → Приложения → Братва → Разрешения → Камера → Разрешить.':'Нажми значок слева от адреса сайта → Разрешения → Камера → Разрешить, потом снова «Включить камеру».'):e.name==='NotReadableError'||e.name==='AbortError'?'<b>Камера занята другой программой.</b> Закрой звонок или другую вкладку с камерой и попробуй снова.':e.name==='NotFoundError'?'<b>Камера не найдена.</b>':'<b>Камера здесь недоступна.</b>')+other);return}
 if(mine!==meLoop||meCam.hidden){meStop();return}v.srcObject=meStream;await v.play().catch(()=>{});meSay('Готовлю распознавание…');const find=await ready;if(mine!==meLoop)return;
 meCam.shoot=false;const c=document.createElement('canvas'),keep=document.createElement('canvas');let calm=0,last=null,best=null,since=0;
 const grab=to=>{to.width=v.videoWidth;to.height=v.videoHeight;to.getContext('2d').drawImage(v,0,0)};
 while(mine===meLoop&&!meCam.hidden){if(!v.videoWidth){await new Promise(r=>setTimeout(r,120));continue}grab(c);const w=c.width,h=c.height;
  if(!find){meSay('Поставь лицо в овал и нажми «Снять»');if(meCam.shoot){meStream.getTracks().forEach(t=>t.stop());meStream=null;meLoop++;meHand(c);return}await new Promise(r=>setTimeout(r,120));continue}
  const P=await find(c).catch(()=>null);if(mine!==meLoop)return;
  if(!P){calm=0;meSay('Покажи лицо в овале');
   if(meCam.shoot){meStream.getTracks().forEach(t=>t.stop());meStream=null;meLoop++;meSheet('wait');meSay('Ищу лицо…');const Q=await meSeek(c,find);if(meCam.hidden)return;if(Q)meTake(c,w,h,Q);else meHand(c);return}}
  else{const q=meLook(P,w,h),move=last?Math.hypot(q.cx-last.cx,q.cy-last.cy)/q.px:1,off=Math.abs(q.turn-.5);last=q;
   const hint=q.tall<.27?'Ближе':q.tall>.92?'Чуть дальше':off>.13?'Смотри прямо в камеру':q.up<.16?'Опусти подбородок':q.up>.47?'Подними подбородок':move>.05?'Замри':'';
   // the best frame so far is kept: whoever cannot please the rules gets his picture anyway
   const score=off*4+Math.max(0,.3-q.tall)*3+Math.max(0,q.tall-.9)*4+Math.abs(q.up-.31)*1.2+move*2;if(!best||score<best.score){[keep.width,keep.height]=[w,h];keep.getContext('2d').drawImage(c,0,0);best={score,P:P.map(p=>({...p}))}}since||=performance.now();
   if(meCam.shoot||!hint&&++calm>=(PHONE?4:6)){meTake(c,w,h,P);return}
   if(performance.now()-since>7000&&best.score<1){meTake(keep,keep.width,keep.height,best.P);return}
   if(hint)calm=Math.max(0,calm-1);meSay(hint||'Отлично, снимаю…')}
  meCam.classList.toggle('good',calm>0);await new Promise(r=>setTimeout(r,90))}
}
function meStop(){meLoop++;meStream?.getTracks().forEach(t=>t.stop());meStream=null;meCam.querySelector('video').srcObject=null;meCam.hidden=true;meCam.classList.remove('good')}
{const files=meCam.querySelectorAll('input'),halt=()=>{meLoop++;meStream?.getTracks().forEach(t=>t.stop());meStream=null},did={close:meStop,cam:()=>{halt();meCamera()},shot:()=>meCam.shoot=true,file:()=>files[0].click(),phone:()=>files[1].click(),smaller:()=>meTurn(1/1.08,0),bigger:()=>meTurn(1.08,0),left:()=>meTurn(1,-.05),right:()=>meTurn(1,.05),done:meHandDone};
 meCam.addEventListener('click',e=>{const c=e.target.dataset?.c;if(!c)return;did[c]();if(meCam.dataset.step==='hand'&&mePhoto&&c!=='done')meHandDraw()});
 for(const i of files)i.onchange=()=>{const f=i.files[0];i.value='';if(!f)return;halt();meFile(f)}}

/* ---- friends see it ---- */
const mePeers=new Map();let meFree=100;
function netMe(only){   // my record goes to everybody; the face only if I agreed
 if(!NET.on||!ME.cfg)return;const {face,pts,ptz,share,...c}=ME.cfg,parts=share===true&&face?(face+'|'+pts+'|'+(ptz||'')).match(/[\s\S]{1,3000}/g):[],v=ME.stamp=(ME.stamp||Date.now())+1;
 for(const id of only?[only]:NET.players.keys()){NET.bus.send(id,{k:'me',c,n:parts.length,v});
  parts.forEach((d,i)=>setTimeout(()=>{if(NET.on&&NET.players.has(id))NET.bus.send(id,{k:'mf',i,n:parts.length,d,v})},150+i*70))}   // little by little: moves must not wait
}
function netMeAsk(){if(!NET.on||selected!==ME_ID||!ME.cfg?.face||ME.cfg.share!==undefined||ME.asked)return;ME.asked=true;const b=document.createElement('div');b.id='meAsk';b.innerHTML='<b>Показать друзьям твоё лицо?</b><p>Фото лица увидят игроки в этой комнате.</p><button class="main">Да</button><button>Нет</button>';const [y,n]=b.querySelectorAll('button');const set=v=>{ME.cfg.share=v;meSave();b.remove();if(v)netMe()};y.onclick=()=>set(true);n.onclick=()=>set(false);document.body.append(b)}
function netMeGot(p,m){   // pieces may come in any order
 const n=Math.max(0,Math.min(60,m.n|0));if(!Number.isFinite(m.v))return;
 if(m.k==='me'){if(m.v<(p.mv||0))return;if(p.mv!==m.v){p.mv=m.v;p.mp=[]}p.mc=m.c;p.mk=true;if(!n){netMeBuild(p);return}}
 else{if(typeof m.d!=='string'||m.d.length>3000||!(m.i>=0&&m.i<n)||m.v<(p.mv||0))return;if(p.mv!==m.v){p.mv=m.v;p.mp=[];p.mk=false}p.mp[m.i|0]=m.d}
 if(p.mk&&n&&p.mp.filter(Boolean).length===n){const [face,pts,ptz]=p.mp.join('').split('|');p.mc={...p.mc,face,pts,ptz};p.mp=[];netMeBuild(p)}
}
function netMeBuild(p){const id=p.own??=meFree++;names[id]=p.who?.h||p.name;skills[id]='Свой герой';p.ready=false;meMake(id,meClean(p.mc)).then(ok=>{if(ok){p.ready=true;if(p.hero===ME_ID||p.hero>=100){p.hero=id;netUndress(p)}}}).catch(()=>{})}
const netHero=(p,h)=>h===ME_ID?(p?.ready?p.own:0):h;   // the number under which this player's hero is known here
function netMeGone(p){if(p.own===undefined)return;const d=heroAssets[p.own];if(d){d.geo.dispose();delete heroAssets[p.own]}}
/* The clean head of one's own hero: MakeHuman base mesh, CC0 (makehumancommunity.org), an average of its people. Made by tools/ex.py. */
const ME_CLEAN={"n":4198,"lo":[-0.119674,1.540261,-0.059653],"sz":[0.239348,0.34469,0.249607],"pos":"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","uv":"92IfZF9lCmQtYzljjmVDYx9jhGKdZZRi3WBoZMdgmWOLYP9iy17oZK5eJ2QgXpJjWV19Zc9c7GRLXGZkxFzKZdRbWWUeWxBlKFwpZiJb2mVfWrJl2VtqZrxaR2b6WVFm4FuyZrZauGbuWdpmDlwKZ/5aSmciWoZn8FyjZzxcb2iGWwlpR15IaLhdLmkRXb5pEGDRaKxf0mlDX3Nq5GHRaj9iM2p3YiNprWTyauRkTWofZSppWGfHamRnJWoqZ/xoqGlaaoRpzmlCadRosmxjaSlsI2kpa3lokWd0ZOJnsmMEaPliq2kgZQJqZmQ0as9jTGsNZs5rdmUPbN9k32wVZ5Zt6mYIbrpmLG2OZ9dtgGdJbm5nGG3fZ+xtBmhSbhxoimxDaKtte2gFbrhosVsNayVe6Ws3YXxsn2SVbNJnV2ycarBrQm4AaghbtGN7WapkhFiGZRtYWWb/VylnQ1gKaPdZ/2kFY25h92VeYR1g92FTXcBinWjVYQFrsWLjbMBjTW8FZutvJmfubyBod28dadVsP2YubfllJ2y4ZltuBmWOcHJlI3G/Zi9x8mevcA1phG8uZANyFWVzcppmTXIMaM1xZWkDcZtjhXMQZc9z32Z9c3Ro1HIearpyS2OjdOhtF3U4ZUZ1B2f9dBVpUnR/a4V0b2NGdkBtp3ZBZbd2B2eSdvhoVXb9amx2kmNReAdtUXhSZVF4DmdReOloUXjSalF4vWPKWs5rd13bbOpggW3KZI9tYWgVbW5rQmx/bydqCFpZY1JYVmQ+V2Zl01ZmZrlWWWcPV1lo6FiXajNj3WCEZsZg219QYbtcRWJUaShh0Gv/YehtBGPGVQll6FbcY85Yr2Jbbgd19HRocpF2RXJReDRyjG86YoxxvGGkc4thCHapYVF4mWGFY8ZfeWerX4ZfMWB1W2phrWoyYHVtHGHmYwten2jzXUNflV53WtdfjWylXoxvIGBGcbRvuFwvbphrJndIVT5mP1WFZ61VuWgeVHRkXFXwYoBXVmGCYNtunF4Hc4RTDmaEU7BnAFRPaSNWaGwIb312UnNTdM90RHRodkl0UXhodPhxnXQEba94hWS4W6hpilsdX2dc1lmvXQhvI1wachpfJFKvY7BTtmEuVqVfPFrscflyx25wUcZlcVH0Zw1SAGpJVJlt9VdvdFF4rF5PddteZ2TcWJtpWFjYXuBZe1lzW7hpUDhReAxbLXQkW/Jj9VVIaUFVYV5GV/FYRln4bgNYUXhzVxZ0rlcBb55UUXgtVPVzTFRXXpJJSmUISKdWtUs2T1RPCW1ETFF4hUsec7xLKlrMQo1iaUBzUf5Fz0iSSjBs80ZReDNGrnJcRrVP0WKfUXBg31TlXcRObGXMTj5oeE/Mav5RHm9MTS1ivU8uX6FTFVwTTGFlwj9iYH9DM1qqSFRUMD2dZt47vGzKO9VyFD8afgA9ylfVQaJQnD1nTslzSH0kdN98vXO0e0tzkXkqcyl4IXMTdoxxH3i1cUJ2x27oeBNv1nfkbVV64nJvgPlvpn9wcIN8oG3Dfr10GXZddiZ2UXg/duJ0bXmgdlV5UXhqeUp1qnvmdqZ7UXite/F0B35idfl9qHXhfBN3FX1ReBt9w3XKfjh2HX9Xdil+aneHflF4iX6sdW1/M3b1f+12jX+Xd+R/UXj3f5p0FoAidWqB63aJgKB35YBReCGB1m54fihvIn2mcCZ/kHGJfSlxL30EcKF9vHDifXFwhH6rb41+qHNrfaJ0/X1IdZd+J3Xpfkx0Jn/6cm9/F3FjgHdxhX/dcZF7iW5BfM9tkH2TcWR5oG7TefptqXqPdtOBbXctglF4X4JBccR+A3JrfVJxsH0McVF+gnOBfT101X2odCJ+rnQwfg90PX4Lc4R+6HHgfit02Ia7damGLncfh/tuhIDPcq6BvHCFgTloJI9ReESH9Gr5im5yEH2qcmN9znJkfTNygHyRaVCMIWhRjoBtupLdaiaRh2v/hV9pNpB8bEGIsGzUid5pFIikatmJE2mFi/BmUY7BZpeP1HHxfVdyF33KcVJ9gXH/fXlzd33fc4V9QHRkfSt0XX2sc2l9GnPSfW9y3X3+cvZ85HLcfFdyFn1qc9d8fXPmfAxzBX3Ec+Z8SWhVkf9pgZI6bUiU0Gg5jvVo0I76aZqPN2tekKRt4pHqaaiMO2uqizdyJ4iZbqSJ0GybinhrNowAbWyLz2umjDZtE4w4bCeNem3ljGVsSY2zbSCNbGzejNxtGI1WaQSOb2mGjmFq3Iy4ae6NxmlNjtJqHY1HatqNNWoDjlFrWY1nar2NS2rvjWVrTI1camCNNWqujXpr1oxYbJiNcGwGjgds/I6ga5uPcGofj8pqvo46ayWODWvbjcJq7I3Sa6aNtm6VitNuW4vybnmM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4maWaKZodmg3ahpoPmd2ZEZpMmV4agpm92ryZkBrTWcoa55npGrfZ8tqimbzYeRjWmTxY4pfPWSzXYZkWlwDZaxbZGVCW9BlGVsnZv1acmbsWrpmtFtiZ5RdCWhIX1VodWGsaF9kumhoZqZodGhRaMRpImgUZ1RkKWn/ZDJquWWxashm6WouZ/Bqb2eLar9nYmpdZhJiTGG+ZElhlV+5Ya5djWItXHdjGVtBZHpaAGUsWrxlBVp7ZhBaNGccW7popVzcaY5e/GpbYaBr62QZbI5nomtlafFqQ2vWaZBnBWLbaS1jT2tdZH5sTGaZbBZngmzaZyJswWgqbGhlXWFDX2tkNl+zXgtguFwhYRpbOmLwWVZjOFlwZMVYfmWcWIpmtViGZ69ZiWkLW/FqKF1tbCFgl20uZBBuRmdebUhpgWyia69qkGfcXz9qVmHva/JiOG3RZUpt7mYkbfZnoGw9adZsgWS1YCNe6GMDXv5dAF/nWylgSFpmYQlZlmJAWOJjyFc7ZahXb2azV51nf1jTachZbGvfWyBtC19sblpj8W65Zixu+Wg9bYlrO2svZ5NeMWoxYCps+WGRbWtlim20Zl5tA2iwbINpH23GYzxgnF1lY3ldgl1zXnJbq1/UWdVgmVgtYsBXhWM7V/lkEFdWZhRXkmfvV9lpHVmFayhbLW1EXpZun2IgbzNmYm58aG1tQ2tfa7RmHl6vaaNf02trYXVtE2WLbYFmP23yZ4Rsimn+bFxjzl9wXVNtTGYuXTZeYGshYXpZnGBPWOxh5lbOZLBWMWa9ZTZuhFfOaadYXWuUWvdsvV1hbjJi6G6/VnpnFGhVbeNqR2tsV1VjNmlbX01m710ZW2RfMG3AZP1iWl0GbclnQGx1aahs+GJ7X4Nd8mwQZvVcL166avhgS1l+YBJYw2HLVphklFb/ZU5l221BV3dpVlgHazlanmxfXfJtwGF/botWVWewZwRtfWoSaztXLmOkaFpfymUFXuRaTV/EbIRkj2JzXb1sjWfoa0BpAWy7YkBfyF1WbNNltlxPXv1p9WAgWXRg+lerYatWX2RrVrhly2RAbSlXDWksWIpqBFoIbA1dRW0zYb5tf1YGZwVngmztaa9qLVf7YtZneF8jZUleulpcXwJsSWQbYr5dGWxNZ01r6Gg9a5div15fXuRqjmWNXNVefmghYS1ZrWALWNdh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txlsdcwn72kzGtl3GhnJbZsan2UZGcBxkiqHdYcZM2gVJu9/gRxKf4Arc2qnI5RjtBxpY5IZkHWxG6RknChMfPoZ3WaaInKBxBujfIwroG+4Gs961ibOZE8Za2ojICJjzB76gLwp42YkGkB4JGUbZMhiF2Q7XBtmtFzCZTldcWW7XupkrWBzZHFnhmRHbMBnkmsQaL9qRmgCbAdnn2ucZmhsb2cMXW1n7WiDaBZntWgUawVmAGXbaItpMmV0Yt9oGWCTaHFeDmhCXOxmFVySZgtcW2YIamhopVwyZ6yNH2REiwpkdo05YxWLQ2OEjYRiBouUYsaPaGTcj5ljGJD/YtiR6GT1kSdkgpKSY0mTfWXUk+xkWJRmZN+TymXOlFllhZUQZXuUKWaBldplRJayZcqUambnlUdmqZZRZsOUsmbtlbhmtJbaZpWUCmellUpngZaGZ7OTo2dnlG9oHZUJaVySSGjrki5pkZO+aZOQ0Wj2kNJpYJFzar+O0WpkjjNqK44jafaL8mq/i01qhIsqaUuJx2o/iSVqeYn8aPuGWmofh85pYYfUaPGDY2l6hCNpeoV5aBKJdGTBiLJjn4j5YviGIGWhhmZkb4bPY1aFDWbVhHZllITfZMSDFWcNg+pmm4K6ZneDjmfMgoBnWoJuZ4qD32e3ggZoUYIcaBmEQ2j4gntonoK4aPKUDWt+kulrbI98bASMlWzRiFdsB4awa2GCAGqblbRjKJeqZB+YhmWImFlmpJgpZ2CYCmislv9pno1uYayKXmGGkPdhUJPAYgaI1WGihbFiwIPAY1aBBWa4gCZntYAgaCyBHWnOgz9mdYP5ZXyEuGZIggZlFIByZYB/v2Zzf/Jn9H8NaR+BLmSgfhVlMH6aZlZ+DGjWfmVpoH+bYx59EGXUfN9mJn10aM99HmrpfUtjAHzobYx7OGVdewdnpXsVaVF8f2sefG9jXHpAbfx5QWXseQdnEHr4aE56/Wo3epJj2ZXOayyT22y5j4Ft2YuPbUKIFW01hUJsJIEnapuWWWNRmFZkZZlmZdCZZmbqmVlnlJlZaLuXl2pwjd1gH4rGYMiQUGHok0ViT4coYdOE/2G7ggRj3ZoJZbuZ3GPVl69iSIIHda97aHISekVyF4E6Yhd/vGH/fIthm3qpYR6Nxl8qiatfHZExYC6VamH2hTJgLoMcYb2MC14DiPNdYJGVXiuW118WhKVeF4EgYF1/tG/rky9uC4Umd1qbPmZjm4Vn9pq5aIWcdGRHm/BiI5lWYSGQ224HkgdzH50OZh+dsGejnE9pgJpobJuBfXZRfVN01HtEdDt6SXSrfp10n4OveB6MuFv7hopbhpFnXM2Wr12bgSNciX4aX3+er2PynLZhdJqlX2eW7HGqfcduMp/GZTGf9GeWngBqWpyZba6Yb3RUe9tePIzcWAiHWFjLkeBZJ5dzW+uGUDh2fCRbsYz1VVuHQVVCkkZXspdGWaqBA1iNfK5XooGeVK58TFRMkpJJWYsISPyZtUtsoVRPmoNETIV9vEt4lsxCFo5pQDCf/kXUp5JKc4TzRvV9XEbuoNFiBJ9wYMSb5V3eoWxl16E+aCuhzGqlnh5vV6MtYuagLl8CnRVckKRhZeGwYmAkrTNa+adUVHOznWbFtLxs2bTVco+xGn6is8pXzq6iUAezZ07afEh9f3zffOZ8tHtYfZF5eX0peIJ9E3YXfx947n5CdtyB6HiQgdZ3v4JVesF9b4CqgKZ/M4CDfAODw37mexl2RnomdsF7bXkDelV5WXuqe7x5pnuyewd+QHv5fft64XyPeRV94HrKfmt6HX9Meil+OXmHfvd6bX9wevV/tnmNfwx55H8JfBaAgXtqgbd5iYADeeWAzYF4fnqBIn39fyZ/En+JfXl/L32fgKF953/ifTKAhH74gI1++3xrfQF8/X1be5d+fHvpfld8Jn+pfW9/jH9jgCx/hX/GfpF7GoJBfNOCkH0Qf2R5A4LTeamCqXoUetOBNnktgmJ/xH6gfmt9UX+wfZd/UX4hfYF9ZnzVfft7In71ezB+lHw9fph9hH66fuB+eHzYhuh6qYZ1eR+HqIGEgNR9roHnf4WBaogkj6+F+Yo1fhB9+X1jfdV9ZH1wfoB8EodQjIKIUY4jg7qSxoUmkRyF/4VEhzaQJ4RBiPOD1InFhhSI/4XZiZCHhYuziVGO4omXj89+8X1Mfhd92X5SfSJ//30pfXd9xHyFfWN8ZH14fF1993xpfYl90n00ft19pX32fL993HxMfhZ9OX3XfCZ95nyXfQV93nzmfFqIVZGkhoGSaYNIlNOHOY6uh9COqYaaj2yFXpD/guKRuYaojGiFqotrfieICoKkidODm4orhTaMo4Nsi9SEpoxtgxOMa4QnjSmD5Yw+hEmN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YJXQZYqVJ2amlXJmt5W6Zu+UYmcPkwloW5FVaC6PrGhEjLpoO4qmaC6IUWjfhiJoj4lUZHqH/2Rxhrll8oXIZrqFLmezhW9nGIa/Z0CGXWaRjkxh5YtJYQ6RuWH1ko1idpR3Y4mVQWQplgBld5a8ZZ6We2aTljRnh5W6aP6T3GkVkvxqSI+ga7iLGWwViaJrPofxamCF1mkTiQViyIYtY1SFXWQlhExmCoQWZyGE2meBhMFoeYRoZUWPQ184jDZf8JELYOuTIWGJlTpispZWY2uXcGTel35lB5iKZu6Xhmf0lolpmJXxanuTbWyCkJdtdYwQbl2JXm1ah4FsAYWvahOJ3F9jhlZhs4TyYmuD0WVZg+5mf4P2ZwOEPWnNg4Fk7o8jXruMA16lkgBfvJQpYFuWZmGal5ZiY5jiY9uYO2X7mG9m8JidZySY02nblmxrxJQgbZiRbG5JjfFu6YksbqqHPW0ahTtrc4mTXnKGMWB5hPlhEoNrZRmDtGZFgwNo84ODaYSDxmNnkJxdPo15XSGTc14xlatfz5bVYAqYLWLjmIVjaJn5ZJOZVmaPmZJntJjZaYaXhWt6lS1tX5KWbgSOIG9wimJuJ4htbWCFX2vviR5e9IajX9CEa2EugxNlGIOBZmSD8mcfhIpppYNcY9WQcF1Qg0xmdZM2XkOFIWEpl5xgVJjsYb2ZzmTzmTFm5oo2bh+Zzmn8l11rD5b3bOaSYW5xjuhu5Jl6Z4+IVW3AhUdrNplVY22HW19Wiu9dipVkX3ODwGSmjVpdnYPJZ2KEdWn7g/hiKJGDXbGDEGauky9e6YX4YFiXfmCRmMNh2JmYZA+a/2VVi9ttYpl3aU2YB2tqlp5sRJPybeOOf24YmlVn84gEbSaGEmtomS5j/4daX9mKBV6/lU1f34OEZBSOc13mg41nu4RAaaKEu2JjkchdTYTTZe2TT16mhvVgg5d0YKmYq2H4mV9kOJq4ZdiLQG15mQ1pd5iKap+WCGyWk0VtcI++bSSaBmeeiYJstoavanaZ+2LMiHhfgItJXuiVXF+hhElkiI6+XYmETWdWhehoZYWXYuSRX16/hY5lFpTVXiWIIWF2l61gmJjXYdaZN2T2mXtl8IwxbFSZgGhbmLtpppYUa+qTKWwrkJls8pmnZq+KmWsFiPRpVJn1YgiK11+CjN1e95WyXxuGF2RHj2Ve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+sCBW0bESmJt17J4nMqnazDXD3i9zPVsQNfIdzjO9m3u1lJ3rc8ib5zW0HVx0UZwLNZ4dEfU5m2J0tp2s9TfbdjRGHMq1BNrJdBRckvRkHPa1bl1ItXqdnrSP23F0/9ruc8CeBXWIWxl1t1tIdRCeNPT33hA0DBxj9GVbrrV72pf1W1qrNZAcqHWXnCh1pNzotRvd6TQM3nk1Fhqv9Dpb03WwXRx1S10v9OicvvT0nAt1C5w99TDbnXVm3kYz3VyKdUAZyjU8W630rhxgdaiaOTPOG0Y0c50otPWey/VsXWy1DV2kdXGby7V9m671XhwwNSkbjHTLnPC1etwUdWmb+TSXnKA1S11v9U6dALWLnLF01Zw99OVb4bV8W8Z1WJvRtXmdOrUH3XU1od2Jc+QbnDTBnQM1Dd259WtcObT1nNl1BN1DNaMcWTVS2/h1Dlv0dNhcbjVUnJf1Lpuw9MWdbTUGm/V00RzPtdjbOLSJ2oa0dF6wNV2cZvVSHP61AZ7SNf5b/jVEmenzm1wVdR4b8TTEXJz1BRvHNRpdPHWUGpf1Bd8IdepdE3XCnMe0RlsQNYneCTUi2gXzxh5zdTxb47Ul3Go1NFwV9SgciTUYnMM1P9xTdUhcUfV8nFP1T9wYtXWcjXV13On1PpyYdTjc17Ul3A41DJxiNTMb/HTynIV1QVw4tTgcfvUAXGG1XRwi9X3cYvVM3EF1QtzrdQjdOfPbHJA1at3TtMSa5TWPG3D02x5F9EgbgTWyGng1tJy0db1cxnU1Wn+0TN0DtYxdv3RrWyVzwB4W9Y5axLULnnBzwVxodW3aNHWZ3Ce1HF45dBeeQHV+2hI0JVvetZjdXTXk20H1p1kCNWWZHbXtnG7yBV2jMpzfMfWkmYI1xxoo8wXgI/QYIGi1B+AK9WSfNrH0nDFx9ps0NWVes3NnGZBy9NnVNdQavHQBWbb04dl4dOYgezWbHXXyO9pcNbZd4nXyW0I1p9litfAcRHGh3Uc1zNojsrvfyLUSn8jxXNq/MyUY+/TaWMR15B18tSkZAfITHyp1t1mCc5ygd/Uo3wXxaBv6tXPes3JzmRU12tqgNAiY9fR+oDnxuNmf9ZAeH+LG2TbjRdkaJQbZu6TwmVqk3Fl6JHqZPaPc2QyiYZkXITAZxGFEGjkhUZooYQHZwSFnGY7hG9nl5NtZ7aHg2iNibVoj4UFZqOL22gXhzJlLo7faIqQk2gykg5oYZTsZo6UkmaYlFtmmoZoaP6TMmcrPFPu6DgY7Tcz1uoiLy7pgS1L6Ck+lezYPK7pVTqR5Hs4+eCCN3/f6UCV7EhCrulIRJHkmkX54K9Ff9/bQlPuC0YY7XRL3erSTirpsE9L6NtCxfAARuPxXku786lOx/SZT+P03kB78jJCR/UbRA36bUUJ/YVF1v0WPnvyxTxA9Sw6A/pOOAn9XDfn/Ss8xfDZONzxFTO+8wgvx/RxLdz0DhhT7lEbGO0CIdbqFyUu6bkmS+gQFpXsYReu6eQZkeS+G/ngtxx/31ATlezxEa7p8Q+R5J8O+eCKDn/fXhFT7i4OGO3FCN3qZwUq6YkES+heEcXwOQ7j8dsIu/OQBcf0oATj9FsTe/IHEkf1HhAN+swOCf20Dtb9IxZ78nQXQPUNGgP66xsJ/d0c5/0OGMXwYBvc8SQhvvMxJcf0yCbc9KFWkN8kW5Dfp1+Q3ypkkN+taJDfMG2Q37NxkN82dpDfuXqQ3z1/kN/Ag5DfQ4iQ38aMkN9JkZDfzJWQ30+akN/SnpDfoVbV/SRb1f2nX9X9KmTV/a1o1f0wbdX9s3HV/TZ21f25etX9PX/V/cCD1f1DiNX9xozV/UmR1f3MldX9T5rV/dKe1f0F83eM/PLZlB/zYa9c80m5+vIrnQPzlaXD9NYzM/ckIuTyKYHx8i+G1/KRbvPyeWUK84BbP/P7UMbz60O+8pN0///5DrvzGr0R9NG/e/TuwpX0hsa68qp4zPLIfA==","idx":"CQUAAAEACQUBAAgFBAACAAMABAADAAUACgUJBQIACgUCAAcABwACAAQABwAEAAgACgAHAAgACgAIAAsACwUKBQcACwUHAAoADQAKAAsADQALAA4ADAULBQoADAUKAA0AEAANAA4AEAAOABEADQUMBQ0ADQUNABAAEwAQABEAEwARABQADgUNBRAADgUQABMAFgATABQAFgAUABcADwUOBRMADwUTABYAGQAWABcAGQAXABoAEAUPBRYAEAUWABkAHAAZABoAHAAaAB0AEQUQBRkAEQUZABwAWAUcAB0AWAUdAFcFigURBRwAigUcAFgFJQAiACMAJQAjACYAFAUTBSIAFAUiACUAFwUWBSsAFwUrAC4ALgArACoALgAqAC0AGAUXBS4AGAUuADEAMQAuAC0AMQAtADAAiwUYBTEAiwUxAFoFWgUxADAAWgUwAFwFGgUIBQEAGgUBADYAOAAFAAMAOAADADcAOwA4ADcAOwA3ADoAGwUaBTYAGwU2ADkAPgA7ADoAPgA6AD0AHAUbBTkAHAU5ADwAZQA+AD0AZQA9AGQAIQUcBTwAIQU8AGYARABBAEAARABAAEMAHgUdBT8AHgU/AEIARwBEAEMARwBDAEYAHwUeBUIAHwVCAEUASgBHAEYASgBGAEkAIAUfBUUAIAVFAEgALgUmACMALgUjADMFjQVcBTAAjQUwADIFMgUwAC0AMgUtADAFMAUvBU4AMAVOAE8AjAVXBR0AjAUdACwFLAUdABoALAUaACoFKgUaABcAKgUXACkFKQUXABQAKQUUACgFKAUUABEAKAURACcFJwURAA4AJwUOACYFOwULAAgAOwUIACUFOQUEAAUAOQUFADoFOgUFADgAOgU4ADgFJQUIAAQAJQUEADkFIwU7AD4AIwU+ACQFOAU4ADsAOAU7ACMFJgU7BVwAJgVcAFIANgVBAEQANgVEADcFNwVEAEcANwVHADUFNQVHAEoANQVKACIFNAU2BWAANAVgAGcAQQBlAGQAQQBkAEAAHQUhBWYAHQVmAD8AJAU0BWcAJAVnAF8AbABnAGAAbABgAGgAaABgAGEAaABhAGkAaQBhAGIAaQBiAGoAagBiAGMAagBjAGsAdgBxAG0AdgBtAHIAcwBuAG8AcwBvAHQAdABvAHAAdABwAHUAcgBtAG4AcgBuAHMAfAB2AHIAfAByAHgAeAByAHMAeABzAHkAeQBzAHQAeQB0AHoAegB0AHUAegB1AHsAggB8AHgAggB4AH4AdwB9AIEAdwCBAHsAfgB4AHkAfgB5AH8AfwB5AHoAfwB6AIAAgAB6AHsAgAB7AIEAiACCAH4AiAB+AIQAfQCDAIcAfQCHAIEAhAB+AH8AhAB/AIUAhQB/AIAAhQCAAIYAhgCAAIEAhgCBAIcATgCMAI0ATgCNAE8AjgBQAE8AjgBPAI0AXwVdBVAAXwVQAI4AigBMAEsAigBLAIkAkwBVAFQAkwBUAJIAlQBXAFYAlQBWAJQAkgBUAFMAkgBTAJEAlABWAFUAlABVAJMAkQBTAFIAkQBSAJAAmgBcAFsAmgBbAJkAmwBdAF4AmwBeAJwAmQBbAFkAmQBZAJcAmABaAF0AmABdAJsAnABeAF8AnABfAJ0AlwBZAFoAlwBaAJgAbACdAF8AbABfAGcAUgBcAJoAUgCaAJAAcQB2AKYAcQCmAKUAdgB8AKcAdgCnAKYAfACCAKgAfACoAKcAggCIAKkAggCpAKgAtACuAK8AtACvALUAsQCrAK4AsQCuALQAsgCsAKoAsgCqALAAswCtAKwAswCsALIAsACqAKsAsACrALEApQCmALUApQC1AK8AwgC6ALkAwgC5AMEAwQC5AJ4AwQCeALwAwwC7ALoAwwC6AMIAvACeAJ8AvACfAL0AvQCfAKAAvQCgAL4ArQCzAL4ArQC+AKAAzwCzALIAzwCyAM4AswDPANQAswDUAL4AzQCxALQAzQC0ANAA0AC0ALUA0AC1ANEA2ADCAMEA2ADBANcA1wDBALwA1wC8ANIA2QDDAMIA2QDCANgA0gC8AL0A0gC9ANMAzACwALEAzACxAM0AZAViBcMAZAXDANkA0wC9AL4A0wC+ANQAzgCyALAAzgCwAMwApgCnANEApgDRALUApwCoAN0ApwDdANEAqACpANwAqADcAN0A4QDPAM4A4QDOAOAA4ADOAMwA4ADMAN4A3gDMAM0A3gDNAN8A5ADdANwA5ADcAOMA6QDQAOQA6QDkAOsA5QDeAN8A5QDfAOYA0ADRAN0A0ADdAOQA6ADhAOAA6ADgAOcA6wDkAOMA6wDjAOoA5wDgAN4A5wDeAOUA7ADpAOsA7ADrAO4A7gDrAOoA7gDqAO0A8QXyAPEA8QXxAPAF8AXxAO8A8AXvAPIF8gXvAPAA8gXwAPMFAgHZANgAAgHYAAEBAAHXANIAAAHSAP0AAQHYANcAAQHXAAAB/gDTANQA/gDUAP8AZgVkBdkAZgXZAAIB/QDSANMA/QDTAP4ABQH+AP8ABQH/AAYBBAH9AP4ABAH+AAUBBwEAAf0ABwH9AAQB4QD/ANQA4QDUAM8A4QDoAAYB4QAGAf8A9AUJAQoB9AUKAfUF8QX5ABAB8QUQAfUFygXyAAoBygUKAdMF+gX0BQ8B+gUPAb0CxgIhAyADxgIgA8QCJgGRBdkCJgHZAiUBGAEWARcBGAEXARkBaQUYARkBaQUZAWgFxgDKABkBxgAZARcBaAUZAcoAaAXKAGMFIQFRBdkCIQHZAiIBIwHJAMgAIwHIACIByADHACEByAAhASIBUQUkASUBUQUlAdkCkQUjASIBkQUiAdkCxQDLAFAFxQBQBRsBxwDGABcBxwAXASEBEgEqASsBEgErARMBUAFRAT4BUAE+AT8BLAExATIBLAEyAS0BKgEvATABKgEwASsBMwEuAS0BMwEtATIBMQE2ATcBMQE3ATIBLwE0ATUBLwE1ATABOAEzATIBOAEyATcBNgE7ATwBNgE8ATcBNAE5AToBNAE6ATUBPQE4ATcBPQE3ATwBTQFoAWcBTQFnAR0BHgFNAU4BHgFOAUABbQFHARIBbQESAWwBRAFBAUIBRAFCAUMBRQFEAUMBRQFDAUYBKgESAUcBKgFHAUgBLwEqAUgBLwFIAUkBNAEvAUkBNAFJAUoBOQE0AUoBOQFKAUsBHQE5AUsBHQFLAUwBTQEdAUwBTQFMAU4BHgFAAUUBHgFFAUYBPgFGAUMBPgFDAT8BPwFDAUIBPwFCAR8BQQU/BSgBQQUoASkBbAFvAR8BbAEfAUIBFQEWARgBFQEYAVIBaQUaAVMBaQVTAWsFGgEcAVQBGgFUAVMBZgEeAUYBZgFGAT4BTgWeBZ8FTgWfBU8FOwFVAVYBOwFWATwBVwE9ATwBVwE8AVYBQAFYAVsBQAFbAUUBWAFAAU4BWAFOAWIBSgFfAWABSgFgAUsBRwFcAV0BRwFdAUgBWgFEAUUBWgFFAVsBSAFdAV4BSAFeAUkBbQFuAVwBbQFcAUcBSwFgAWEBSwFhAUwBWQFBAUQBWQFEAVoBYgFOAUwBYgFMAWEBSQFeAV8BSQFfAUoBUwVXAVYBUwVWAVIFeQF6AXABeQFwAWsBlQFzAXIBlQFyAZYBHQFnAToBHQE6ATkBaAFNAR4BaAEeAWYBQQFtAWwBQQFsAUIBEgETAW8BEgFvAWwBQQFZAW4BQQFuAW0BlAF1AXMBlAFzAZUBxwFqAWUBxwFlAcYBYQZTBVIFYQZSBWIGYAGFAYYBYAGGAWEBfwFaAVsBfwFbAYABhwFiAWEBhwFhAYYBWAF9AYABWAGAAVsBXAGBAYIBXAGCAV0BXQGCAYMBXQGDAV4BfQFYAWIBfQFiAYcBiAFuAVkBiAFZAX4BXgGDAYQBXgGEAV8BbgGIAYEBbgGBAVwBXwGEAYUBXwGFAWABfgFZAVoBfgFaAX8BiwGIAX4BiwF+AYkBiQF+AX8BiQF/AYoBjgGLAYkBjgGJAYwBjAGJAYoBjAGKAY0BiwGCAYEBiwGBAYgBfwGAAX0BfwF9AYoBfQGHAY0BfQGNAYoBjQGHAYYBjQGGAYUBjAGNAYUBjAGFAYQBjgGMAYQBjgGEAYMBiwGOAYMBiwGDAYIBdQGPAZABdQGQAXMBcwGQAZEBcwGRAXIBawFwAZcBawGXAZgBYwZiBlIFYwZSBVUFmAGcAZ0BmAGdAZsBnAGeAZ8BnAGfAZ0B8gGgAaEB8gGhAfEBoAGiAaMBoAGjAaEBogGkAaUBogGlAaMBqQGmAacBqQGnAaoB9AGpAaoB9AGqAfUBrwGsAa0BrwGtAbABsgGvAbABsgGwAbMBtwG6AbkBtwG5AbgBvgG9AbwBvgG8AbUBqAGcAZgBqAGYAZcBngGcAagBngGoAasB8gGeAasB8gGrAfMBogGgAa4BogGuAbEBpAGiAbEBpAGxAbQBcQFpAZMBcQGTAZIB9gH3AboB9gG6AbcBtQG8AbsBtQG7AbYBlAGVAbgBlAG4AbkBZAFjAcgBZAHIAcIBZga/AcABZgbAAWcGbAb4AcEBbAbBAWgGZAaVBVQFZAZUBWUGbwZfBpoBbwaaAWkG+gH5AcUB+gHFAcsByQHDAcQByQHEAcoB+wH6AcsB+wHLAc4BzAHJAcoBzAHKAc0B/AH7Ac4B/AHOAdEBzwHMAc0BzwHNAdAB/QH8AdEB/QHRAdQB0gHPAdAB0gHQAdMBbQbWAcUBbQbFAWgGywHFAdYBywHWAdcBzgHLAdcBzgHXAdgB0QHOAdgB0QHYAdkB1AHRAdkB1AHZAdoBaQaaAb8BaQa/AWYGwwHJAcgBwwHIAZkBwgHIAckBwgHJAcwBzAHPAcYBzAHGAcIBxwHGAc8BxwHPAdIB3QG3AbgB3QG4Ad4B2wG1AbYB2wG2AdwB/gH2AbcB/gG3Ad0BlQGWAd4BlQHeAbgB4AHkAd4B4AHeAZYB3QHeAeQB3QHkAeMB/gHdAeMB/gHjAf8B/wHiAdwB/wHcAf4B2wHcAeIB2wHiAeEBAAL/AeMBAALjAekB6QHjAeQB6QHkAeoBWwZaBt8BWwbfAeUB4AHmAeoB4AHqAeQB5wHhAeIB5wHiAegBngHyAfEBngHxAZ8BrAH0AfUBrAH1Aa0BoAHyAfMBoAHzAa4BtgG7AfcBtgH3AfYBZwbAAfgBZwb4AWwGygHEAfkBygH5AfoBzQHKAfoBzQH6AfsB0AHNAfsB0AH7AfwB0wHQAfwB0wH8Af0B3AG2AfYB3AH2Af4B4QEGAgcC4QEHAtsB6AHiAf8B6AH/AQACBgLhAecBBgLnAQUC1gEDAgIC1gECAtcB1wECAgoC1wEKAtgBbQZrBgMCbQYDAtYBBgIXAhgCBgIYAgcCvgG1AdsBvgHbAQcC2QEJAggC2QEIAtoB2AEKAgkC2AEJAtkBDgKyAbMBDgKzAQ8CCQIaAhkCCQIZAggCDAKkAbQBDAK0ARACAwIUAhMCAwITAgICEQK9Ab4BEQK+ARICCgIbAhoCCgIaAgkCFwIGAgUCFwIFAhYCAgITAhsCAgIbAgoCEgK+AQcCEgIHAhgCawZqBhQCawYUAgMCpAEMAg0CpAENAqUBFgIFAgsCFgILAhwCBQLnAe0BBQLtAQsC5wHoAe4B5wHuAe0BAQLuAegBAQLoAQACAALpAe8BAALvAQEC6QHqAfAB6QHwAe8B7AHwAeoB7AHqAeYB8wXwAPoA8wX6AAAGKQLlAd8BKQLfASgCHgIrAnwBHgJ8AXsBjwEvAjACjwEwApABkgGTAacBkgGnAaYBMAInApEBMAKRAZABLAItAkACLAJAAj4COwLTAtQCOwLUAjoCQwI/AkICQwJCAkQCRQJDAkQCRQJEAkYCRwJFAkYCRwJGAkgCSQJHAkgCSQJIAkoCSwJJAkoCSwJKAkwCTQJLAkwCTQJMAk4CUQJPAlACUQJQAlICUwJRAlICUwJSAlQCVQJTAlQCVQJUAlYCVwJVAlYCVwJWAlgCWQJXAlgCWQJYAloCWwJZAloCWwJaAlwCOgLUAtUCOgLVAjkCNANkAmMCNANjAjMDZAJoAmcCZAJnAmMCaAJsAmsCaAJrAmcCbAJxAm8CbAJvAmsCdgJ+AoQCdgKEAnACfQJ3An4CfQJ+AngCcQJ3AnUCcQJ1Am8CdwJ9AnsCdwJ7AnUCfAJ4An4CfAJ+AnYCdwJxAoQCdwKEAn4CfQKDAoECfQKBAnsCcAJjA24CcAJuAnQCdQJ7An8CdQJ/AnkCggJyAngCggJ4AnwCWQJbAmECWQJhAmACVwJZAmACVwJgAl8CVQJXAl8CVQJfAl4CZwJrAm0CZwJtAmkCPALSAtMCPALTAjsC+QDxBfAF+QDwBfgAPwJDAlICPwJSAlACQwJFAlQCQwJUAlICRQJHAlYCRQJWAlQCRwJJAlgCRwJYAlYCSQJLAloCSQJaAlgCSwJNAlwCSwJcAloCRAKHAogCRAKIAkYCTAKLAowCTAKMAk4CSgKKAosCSgKLAkwCSAKJAooCSAKKAkoCRgKIAokCRgKJAkgChwKNAo4ChwKOAogCiwKRApICiwKSAowCiAKOAo8CiAKPAokCiQKPApACiQKQAooCigKQApECigKRAosCjQKTApQCjQKUAo4CkQKXApgCkQKYApICjgKUApUCjgKVAo8CjwKVApYCjwKWApACkAKWApcCkAKXApECkwKZApoCkwKaApQClwKdAp4ClwKeApgClAKaApsClAKbApUClQKbApwClQKcApYClgKcAp0ClgKdApcCmQKfAqACmQKgApoCnQKjAqQCnQKkAp4CmgKgAqECmgKhApsCmwKhAqICmwKiApwCnAKiAqMCnAKjAp0CnwKlAqYCnwKmAqACowKpAqoCowKqAqQCoAKmAqcCoAKnAqECoQKnAqgCoQKoAqICogKoAqkCogKpAqMCTxCrAqwCTxCsAlAQURCvArACURCwAlIQUBCsAq0CUBCtAlMQUxCtAq4CUxCuAlQQVBCuAq8CVBCvAlEQHgO0AnQGHgN0Bm8DbwN0BnMGbwNzBlMDHANwBrMCHAOzAh0DRQNyBrUCRQO1AhoDHQOzArQCHQO0Ah4DGgO1ArYCGgO2AhsD9gX3BbkC9gW5AroC9wX4BbwC9wW8ArkCJQMnAygDJQMoAzEDAQb2BboCAQa6Am0F/gIFAwYD/gIGA/8C+AX6Bb0C+AW9ArwCwwIkAyEDwwIhA8YCJwMlAyQDJwMkA8MCBgMHAwADBgMAA/8C+wX8BdUC+wXVAtQCRAJCAssCRALLAocCjQKHAssCjQLLAswCkwKNAswCkwLMAs0CmQKTAs0CmQLNAs4CnwKZAs4CnwLOAs8CpQKfAs8CpQLPAtAC2wDVANsC2wDbAtwCXgVXAJUAXgWVAGAFigCJAN0CigDdArcAbgXeApYAbgWWAGAFbgW7AMMAbgXDAGIF3wK3AN0C3wLdAuAC2wLVAN8C2wLfAuACkACaAK0AkACtAKAAkwCSAJ4AkwCeALkAbABoAG0AbABtAHEAlQCUALoAlQC6ALsAmwCcAK8AmwCvAK4AaQBqAG8AaQBvAG4AlwCYAKsAlwCrAKoAkQCQAKAAkQCgAJ8AaABpAG4AaABuAG0AlACTALkAlAC5ALoAnACdAKUAnAClAK8AmACbAK4AmACuAKsAmgCZAKwAmgCsAK0AcQClAJ0AcQCdAGwAkgCRAJ8AkgCfAJ4AmQCXAKoAmQCqAKwAagBrAHAAagBwAG8AOQLVAuYCOQLmAuUC/AX9BeYC/AXmAtUCawJvAnMCawJzAm0CeQJzAm8CeQJvAnUCewKBAoUCewKFAn8CLQIsAu0CLQLtAuwC6ALqAvAC6ALwAu8C7gLnAu8C7gLvAvAC0QLwAuoC0QLqAusC0QI9Au4C0QLuAvACZgJqAvICZgLyAvEChAJkA2MDhAJjA3ACcQJsAmQDcQJkA4QCfQJ4AnICfQJyAoMCgAKGAoICgAKCAnwCegKAAnwCegJ8AnYCdgJwAnQCdgJ0AnoC8QLyAvMC8QLzAvQCOAM3A+cCOAPnAu4COAM5A2YCOANmAvEC6QI3AtMC6QLTAtICYAP1Al0CYANdAl8DXgJfAvcCXgL3AvYCXwJgAvgCXwL4AvcCYAJhAvkCYAL5AvgCPQM/A08CPQNPAl0COwM6A0ICOwNCAj8CPgM9A10CPgNdAvUCOwM8AzkCOwM5AuUCPwM8A1ACPwNQAk8CNgPLAkICNgNCAjoDGQOyAnIGGQNyBkUDvwK3ArICvwKyAhkDbAVtBboCbAW6ArECVRBWEHEGVRBxBh8DGwO2AnAGGwNwBhwD5QLmArsC5QK7ArgCFQN6BncGFQN3BhYDQAPMAssCQAPLAjYDVxAnBvwCVxD8AlgQIwdpA1oDIwdaAyIHJAcCA2kDJAdpAyMHIwYkBtACIwbQAs8CIgYjBs8CIgbPAs4CIQYiBs4CIQbOAs0CKAYhBs0CKAbNAswCZQOlAtACZQPQAmgDBgMNAw4DBgMOAwcDWRBaEBEDWRARAwoDBQMMAw0DBQMNAwYDCAMPAxADCAMQAwkDQgNDAwwDQgMMAwUDBwMOAw8DBwMPAwgDiAZEAxMDiAYTA4EGhAYVAxYDhAYWA4MGhQYUAxUDhQYVA4QGWxBcEBgDWxAYA4YGgQYTAxQDgQYUA4UGgwYWAxcDgwYXA4cGdwYdAx4DdwYeA3YGfQZFAxoDfQYaA3gGegYcAx0DegYdA3cGewYbAxwDewYcA3oGXRBVEB8DXRAfA3wGeAYaAxsDeAYbA3sGWwPIAscCWwPHAlYDIgPJAiADIgMgAyED+AD2ACoD+AAqAyYDIwMRARABIwMQAfkAIwP5APgAIwP4ACYDcgNwA8QCcgPEAiADBwMIAwEDBwMBAwADCAMJAwIDCAMCAwED/wX8APsA/wX7AP4FKgP2APcAKgP3ACsDAAb6APwAAAb8AP8FKAcjAyYDKAcmAyUHKAcpBxEBKAcRASMDAgMJA24DAgNuA2kDMgMvAyUDMgMlAzEDLwMwAyQDLwMkAyUDJQcmAyoDJQcqAyYHQAI0AzMDQAIzAz4CaQNuA1kDaQNZA1oD8QL0AjcD8QI3AzgD7gI9AjkD7gI5AzgDOwI6Aj8DOwI/Az0D5QI4AjoD5QI6AzsDPAI7Aj0DPAI9Az4DPwJQAjwDPwI8AzsDOgI5AjwDOgI8Az8DygI2AzoDygI6AzgC+wJAAzYD+wI2A8oCIAYoBswCIAbMAkADBAMLA0MDBANDA0IDggYSA0QDggZEA4gGeQYZA0UDeQZFA30GLwNIA0cDLwNHAzADLwMyA0kDLwNJA0gDXhBZEAoDXhAKAwMDMANHA0oDMANKAyIDLQdMA00DLQdNAysHagNdA1wDagNcA3EDxwLFAl8QxwJXA1YDLwcwB/0CLwf9AkEDZwPJAk4DZwNOA3QD5gDfAOkA5gDpAOwATAMuAy0DTAMtA00DbgNtA1gDbgNYA1kDyQIiA0oDyQJKA04DcwNRA10DcwNdA2oDfwZvA1MDfwZTA34GMAMiAyEDMAMhAyQDUgNLA8gCUgPIAlsDZgNeA08DZgNPA2sDZQNQA1EDZQNRA3MDigZsA1QDigZUA4kGqwJPEFgQqwJYEPwCcQNcA14DcQNeA2YDZwNbA1YDZwNWA3IDJgcsB04DJgdOA0oDzQDQAOkAzQDpAN8AcgGRAd8BcgHfAVoGKALfAZEBKAKRAScCWwblAesBWwbrAVwG5QEpAioC5QEqAusB6ALvAi0C6AItAuwC7wLnAkAC7wJAAi0CNANAAucCNAPnAjcDNwP0AmQCNwNkAjQDaAJkAvQCaAL0AvMCYwJnAmkCYwJpAmUCMwNjAmUCMwNlAjUDNQNiAj4CNQM+AjMDYgJBAiwCYgIsAj4C7QIsAkEC7QJBAjICjwU+BuMCjwXjAgIGMgbrAuoCMgbqAjEGMQbqAugCMQboAjAGMAboAuwCMAbsAi8GLwbsAu0CLwbtAi4GGgEbAVAFGgFQBRwBYgNgA18DYgNfA2EDTwJRAl8DTwJfA10CUQJTAmEDUQJhA18D8gJqAm4C8gJuAmMD8wLyAmMD8wJjA2QDbAJoAvMCbALzAmQDYgNhA14CYgNeAvYCUwJVAl4CUwJeAmEDCwMEA8ECCwPBAsICgAbAAhIDgAYSA4IGRAN9BngGRAN4BhMDLgNMA+IALgPiACwDLAPiACsDLAMrA/cAUANlA2gDUANoA1UDVgNXA3ADVgNwA3IDpwJqA3EDpwJxA6gCWwNnA3QDWwN0A1IDCQMQA20DCQNtA24DpgJzA2oDpgJqA6cCdgYeA28DdgZvA38GqQJmA2sDqQJrA6oCpQJlA3MDpQJzA6YChwYXA2wDhwZsA4oGqAJxA2YDqAJmA6kCyQJnA3IDyQJyAyADLQdSA3QDLQd0AzEHMQd0A04DMQdOAywHBQh1A3YDBQh2AwQIBwgPABIABwgSAAYICAgMAA8ACAgPAAcICQgJAAwACQgMAAgICggGAAkACggJAAkICwg2AAEACwgBAAQIDQhIAEUADQhFAAwIEAiOA4oDEAiKAw8IDAhFAEIADAhCABEIHghbBTUAHgg1AA4IEQhCAD8AEQg/AA8IFAgvADIAFAgyABMIEAhmADwAEAg8ABUIFggsAC8AFggvABQIFQg8ADkAFQg5ABcIFwg5ADYAFwg2AAsIGgghACQAGggkABkIHwhZBR4AHwgeABIIHAgYABsAHAgbABsIBQgAAAYABQgGAAoIHQgVABgAHQgYABwIBggSABUABggVAB0InQODA4QDnQOEA54DmgOAA4EDmgOBA5sDlQN7A3wDlQN8A5YDjwN1A3cDjwN3A5EDowOJA4gDowOIA6IDngOEA4UDngOFA58DlgN8A30DlgN9A5cDkQN3A3gDkQN4A5IDjgOoA6QDjgOkA4oDqAOOA4kDqAOJA6MDcwVxBYYDcwWGA6ADlwN9A34DlwN+A5gDkgN4A3kDkgN5A5MDpQOLA4oDpQOKA6QDcgVwBX8DcgV/A5kDkwN5A3oDkwN6A5QDpgOMA4sDpgOLA6UDoQOHA3YDoQN2A5ADlAN6A3sDlAN7A5UDdQOPA5ADdQOQA3YDpwONA4wDpwOMA6YDogOIA4cDogOHA6EDvAOiA6EDvAOhA7sDtwOdA54DtwOeA7gDtAOaA5sDtAObA7UDrwOVA5YDrwOWA7ADqQOPA5EDqQORA6sDvQOjA6IDvQOiA7wDuAOeA58DuAOfA7kDsAOWA5cDsAOXA7EDqwORA5IDqwOSA6wDqAPCA74DqAO+A6QDwgOoA6MDwgOjA70DdQVzBaADdQWgA7oDsQOXA5gDsQOYA7IDrAOSA5MDrAOTA60DvwOlA6QDvwOkA74DdAVyBZkDdAWZA7MDrQOTA5QDrQOUA64DwAOmA6UDwAOlA78DuwOhA5ADuwOQA6oDrgOUA5UDrgOVA68DjwOpA6oDjwOqA5ADwQOnA6YDwQOmA8AD2gPAA78D2gO/A9kD1QO7A6oD1QOqA8QDyAOuA68DyAOvA8kDqQPDA8QDqQPEA6oD2wPBA8AD2wPAA9oD1gO8A7sD1gO7A9UD0QO3A7gD0QO4A9IDzgO0A7UDzgO1A88DyQOvA7ADyQOwA8oDwwOpA6sDwwOrA8UD1wO9A7wD1wO8A9YD0gO4A7kD0gO5A9MDygOwA7EDygOxA8sDxQOrA6wDxQOsA8YDwgPcA9gDwgPYA74D3APCA70D3AO9A9cDdwV1BboDdwW6A9QDywOxA7IDywOyA8wDxgOsA60DxgOtA8cD2QO/A74D2QO+A9gDdgV0BbMDdgWzA80DxwOtA64DxwOuA8gD3QPDA8UD3QPFA98D8QPXA9YD8QPWA/AD7APSA9MD7APTA+0D5APKA8sD5APLA+UD3wPFA8YD3wPGA+AD3AP2A/ID3APyA9gD9gPcA9cD9gPXA/EDeQV3BdQDeQXUA+4D5QPLA8wD5QPMA+YD4APGA8cD4APHA+ED8wPZA9gD8wPYA/IDeAV2Bc0DeAXNA+cD4QPHA8gD4QPIA+ID9APaA9kD9APZA/MD7wPVA8QD7wPEA94D4gPIA8kD4gPJA+MDwwPdA94DwwPeA8QD9QPbA9oD9QPaA/QD8APWA9UD8APVA+8D6wPRA9ID6wPSA+wD6APOA88D6APPA+kD4wPJA8oD4wPKA+QD3QP3A/gD3QP4A94DDwT1A/QDDwT0Aw4ECgTwA+8DCgTvAwkEBQTrA+wDBQTsAwYEAgToA+kDAgTpAwME/QPjA+QD/QPkA/4D9wPdA98D9wPfA/kDCwTxA/ADCwTwAwoEBgTsA+0DBgTtAwcE/gPkA+UD/gPlA/8D+QPfA+AD+QPgA/oD9gMQBAwE9gMMBPIDEAT2A/EDEATxAwsEewV5Be4DewXuAwgE/wPlA+YD/wPmAwAE+gPgA+ED+gPhA/sDDQTzA/IDDQTyAwwEegV4BecDegXnAwEE+wPhA+ID+wPiA/wDDgT0A/MDDgTzAw0ECQTvA94DCQTeA/gD/APiA+MD/APjA/0DFQT7A/wDFQT8AxYE/AP9AyIE/AMiBBYE/QP+AxcE/QMXBCIE/wMABB8E/wMfBBgEKQQPBA4EKQQOBCgEegUBBBoEegUaBHwFAgQDBBwEAgQcBBsEBQQGBBkEBQQZBB4EEQT3A/kDEQT5AxMEBgQHBCAEBgQgBBkECQQkBCMECQQjBAoEFwT+A/8DFwT/AxgEDgQNBBIEDgQSBCgEEAQqBCYEEAQmBAwEDQQMBCYEDQQmBBIEfQV7BQgEfQUIBCEEEAQLBBQEEAQUBCoECwQKBCMECwQjBBQECQT4AycECQQnBCQEEQQnBPgDEQT4A/cD+QP6AyUE+QMlBBME+gP7AxUE+gMVBCUEAQQCBBsEAQQbBBoE6AMCBAEE6AMBBOcDzgPoA+cDzgPnA80DzQOzA7QDzQO0A84DFQQvBD8EFQQ/BCUEKgREBEAEKgRABCYEFAQuBEQEFAREBCoEfQV/BToEfQU6BCAEGQQzBDgEGQQ4BB4EJAQ+BD0EJAQ9BCMEHwQ5BDIEHwQyBBgEEwQtBCsEEwQrBBEEIwQ9BC4EIwQuBBQEfAV+BTkEfAU5BB8EFgQwBC8EFgQvBBUEJQQ/BC0EJQQtBBMEJwRBBD4EJwQ+BCQEEgQsBEIEEgRCBCgEHAQ2BDUEHAQ1BBsEIgQ8BDAEIgQwBBYEKARCBEMEKARDBCkEJgRABCwEJgQsBBIEIAQ6BDMEIAQzBBkEFwQxBDwEFwQ8BCIEEQQrBEEEEQRBBCcEGwQ1BDQEGwQ0BBoEGAQyBDEEGAQxBBcEfgWABVMEfgVTBDkEMARKBEkEMARJBC8EPgRYBFcEPgRXBD0EQgRcBF0EQgRdBEMELARGBFwELARcBEIENgRQBE8ENgRPBDUEPARWBEoEPARKBDAEKwRFBFsEKwRbBEEEQARaBEYEQARGBCwEOgRUBE0EOgRNBDMEMQRLBFYEMQRWBDwERAReBFoERARaBEAELgRIBF4ELgReBEQENQRPBE4ENQROBDQEMgRMBEsEMgRLBDEEPwRZBEcEPwRHBC0EPQRXBEgEPQRIBC4EfwWBBVQEfwVUBDoEMwRNBFIEMwRSBDgEOQRTBEwEOQRMBDIELQRHBEUELQRFBCsELwRJBFkELwRZBD8EQQRbBFgEQQRYBD4ERgRgBHYERgR2BFwEUARqBGkEUARpBE8EVgRwBGQEVgRkBEoERQRfBHUERQR1BFsEWgR0BGAEWgRgBEYEVARuBGcEVARnBE0ESwRlBHAESwRwBFYEXgR4BHQEXgR0BFoESARiBHgESAR4BF4ETwRpBGgETwRoBE4ETARmBGUETARlBEsEWQRzBGEEWQRhBEcEVwRxBGIEVwRiBEgEgQWDBW4EgQVuBFQETQRnBGwETQRsBFIEUwRtBGYEUwRmBEwERwRhBF8ERwRfBEUESQRjBHMESQRzBFkEWwR1BHIEWwRyBFgEgAWCBW0EgAVtBFMESgRkBGMESgRjBEkEWARyBHEEWARxBFcEXAR2BHcEXAR3BF0EPwadBJwEPwacBHkEjASJBH0EjAR9BJgElASBBEUGlARFBoYFRAaFBYQFRAaEBUMGmQR8BHsEmQR7BJoEhQVEBoMEhQWDBJIEfASZBJ4EfASeBEAGeQScBJsEeQSbBHoEggSTBJAEggSQBIUEQwaEBZUEQwaVBIAESAaJBYcFSAaHBUYGfwSWBI4EfwSOBIcEgQSUBJMEgQSTBIIEQAaeBJcEQAaXBH4EhwSOBI8EhwSPBIYEoARCBoAEoASABJUEigSLBJYEigSWBH8EiQSMBJ0EiQSdBD8GiQVIBoUEiQWFBJAEQgagBJ8EQgafBEEGiwSKBH4EiwR+BJcEhgSPBIgFhgSIBUcGjQSIBIQEjQSEBJEEmAR9BEEGmARBBp8EhgVFBogEhgWIBI0EegSbBJoEegSaBHsERwaIBZEERwaRBIQEiQVfBGEEiQVhBIcFbQSYBJ8EbQSfBGYEngRnBG4EngRuBJcEcQSUBIYFcQSGBWIEhwVhBHMEhwVzBJIEgwWLBJcEgwWXBG4EoARlBGYEoARmBJ8EmQRsBGcEmQRnBJ4EYgSGBY0EYgSNBHgEeASNBJEEeASRBHQEjASCBWgEjARoBJ0EZQSgBJUEZQSVBHAEnQRoBGkEnQRpBJwEiAVgBHQEiAV0BJEEXwSJBZAEXwSQBHUEbASZBJoEbASaBGsEhAVkBHAEhAVwBJUEnARpBGoEnARqBJsEjwR2BGAEjwRgBIgF2gADAdwC2gDcAtsC+QW7AuYC+QXmAv0FuAL6AjgCuAI4AuUCxADaANsCxADbAuAC4ALdAt4C4ALeAsQA3QKJAJYA3QKWAN4CWACWAIkAWACJAEsAMwUjACAAMwUgACsFHwAgACMAHwAjACIAEgUfACIAEgUiABMFGgiAA38DGgh/AxIIgAOaA5kDgAOZA38DmgO0A7MDmgOzA5kDpAT5AmECpARhAqUEowRyAoICowSCAqIExASDAnICxARyAqMEogSCAoYCogSGAsUEpgRbAlwCpgRcAsYEvwSYAp4CvwSeAr4EuQRrA08DuQRPA7oEwASSApgCwASYAr8EYBBSELACYBCwArsEawO5BLwEawO8BKoCwQSMApICwQSSAsAEwwRNAk4CwwROAsIEvQSkAqoCvQSqArwEwgROAowCwgSMAsEEvgSeAqQCvgSkAr0ErwTCBMEErwTBBLAEtAS9BLwEtAS8BLUErgTDBMIErgTCBK8EswS+BL0EswS9BLQEsgS/BL4EsgS+BLMEsQTABL8EsQS/BLIEuAS5BLoEuAS6BLcEsATBBMAEsATABLEEuQS4BLUEuQS1BLwEYRBgELsEYRC7BLYEYhBhELYEYhC2BKkErQSyBLMErQSzBKwErASzBLQErAS0BKsEqwS0BLUEqwS1BKoEuASnBKoEuASqBLUEpwS4BLcEpwS3BKgEygSkBKUEygSlBMsEyQSjBKIEyQSiBMgEyASiBMUEyATFBMcEWwKmBKUEWwKlBGECzASmBMYEzATGBM0EwwSuBM0EwwTNBMYEpgTMBMsEpgTLBKUEwwTGBFwCwwRcAk0CgQLOBM8EgQLPBIUCxATOBIECxASBAoMCYxBiEKkEYxCpBNIEpwTQBNMEpwTTBKoE0ASnBKgE0ASoBNEE1QSsBKsE1QSrBNQE1ASrBKoE1ASqBNME2QTUBNME2QTTBNgE0ATWBNgE0ATYBNME1gTQBNEE1gTRBNcE2gTbBPkC2gT5AqQE2wTcBPgC2wT4AvkC3ATdBPcC3AT3AvgC3QTeBPYC3QT2AvcC3gTfBGID3gRiA/YC3wTgBGAD3wRgA2ID4AThBPUC4AT1AmAD4gThBGYC4gRmAjkD4gTjBDwC4gQ8Aj4D5ATjBD0C5AQ9AtEC5ATlBOkC5ATpAtICNAblBOsCNAbrAjIGJgElAT8FJgE/BUEFQAU/BSUBQAUlASQB6ATnBC8C6AQvAo8BXQboBI8BXQaPAXUB6gTpBJQB6gSUAbkB6wTqBLkB6wS5AboB7ATrBLoB7AS6AfcB7ATtBK0B7AStAfUB7gTtBLsB7gS7AbwB7wTuBLwB7wS8Ab0B8ATvBL0B8AS9AREC8QTyBLIB8QSyAQ4C8wTyBLQB8wS0AbEB9ATzBLEB9ASxAa4B9QT0BK4B9QSuAfMB9QT2BKkB9QSpAfQB9wT2BKsB9wSrAagB9wT4BJIB9wSSAaYBXgb5BHsBXgZ7AXEB+QT6BB4C+QQeAnsBFQE9BUAFFQFABSQBFQFSAUQFFQFEBT0FBgXaBKQEBgWkBMoExQSGAtsExQTbBNoEhgKAAtwEhgLcBNsEgAJ6At0EgALdBNwEegJ0At4EegLeBN0EdAJuAt8EdALfBN4EbgJqAuAEbgLgBN8EagJmAuEEagLhBOAEPgP1AuEEPgPhBOIEOQM9AuMEOQPjBOIE0gI8AuME0gLjBOQE0QLrAuUE0QLlBOQEFAFPAW8BFAFvARMBjgVEBVIBjgVSAWsFjgVrBVMBjgVTAUIFfAErAucEfAHnBOgEaQF8AegEaQHoBF0GpwGTAekEpwHpBOoEqgGnAeoEqgHqBOsE9QGqAesE9QHrBOwE9wG7Ae0E9wHtBOwEsAGtAe0EsAHtBO4EswGwAe4EswHuBO8EDwKzAe8EDwLvBPAEEAK0AfIEEALyBPEErwGyAfIErwHyBPMErAGvAfMErAHzBPQE9AGsAfQE9AH0BPUE8wGrAfYE8wH2BPUEpgGpAfYEpgH2BPcEqAGXAfgEqAH4BPcEcAF6AfkEcAH5BF4GegEdAvoEegH6BPkEQwVCBVMBQwVTAVQBEwYSBvwEEwb8BPsEEgYRBv0EEgb9BPwEEQYQBv4EEQb+BP0EDwYOBgAFDwYABf8EDgbWAgEFDgYBBQAF1gJJBgIF1gICBQEFSQYUBgMFSQYDBQIFFAZKBgQFFAYEBQMFSgZLBgUFSgYFBQQFxwTFBNoExwTaBAYFygShBAcFygQHBQYFAgAJBQgFAgAIBQMABgAAAAkFBgAJBQoFCQAGAAoFCQAKBQsFDAAJAAsFDAALBQwFDwAMAAwFDwAMBQ0FEgAPAA0FEgANBQ4FFQASAA4FFQAOBQ8FGAAVAA8FGAAPBRAFGwAYABAFGwAQBREFWQUbABEFWQURBYoFJAAhABMFJAATBRQFLwAsABYFLwAWBRcFMgAvABcFMgAXBRgFWwUyABgFWwUYBYsFNwADAAgFNwAIBRoFOgA3ABoFOgAaBRsFPQA6ABsFPQAbBRwFZAA9ABwFZAAcBSEFQwBAAB0FQwAdBR4FRgBDAB4FRgAeBR8FSQBGAB8FSQAfBSAFQABkACEFQAAhBR0FHgASBRMFHgATBSEAWgA6BTgFWgA4BV0AUwAnBSYFUwAmBVIAUAAyBTAFUAAwBU8ATAAuBTMFTAAzBUsAXAA7BSUFXAAlBVsAYQA3BTUFYQA1BWIAYgA1BSIFYgAiBWMADgALADsFDgA7BSYFVQApBSgFVQAoBVQAPgBlADQFPgA0BSQFVgAqBSkFVgApBVUASwAzBSsFSwArBVgAXgWMBSwFXgUsBVcAYAA2BTcFYAA3BWEAWwAlBTkFWwA5BVkAWQA5BToFWQA6BVoAZQBBADYFZQA2BTQFXgAjBSQFXgAkBV8AVAAoBScFVAAnBVMALQAqAC8FLQAvBTAFXQA4BSMFXQAjBV4AXQWNBTIFXQUyBVAAVwAsBSoFVwAqBVYAHwBYBVcFHwBXBSAAPgVDBVQBPgVUARwBUAWWBT4FUAU+BRwBRwVGBUUFRwVFBUgFbwW2ANYAbwXWAGUFowBJBUsFowBLBaIAYQXhArYAYQW2AG8FowCiAMcAowDHAMgAUQFQAUIFUQFCBUMFpABKBUkFpABJBaMApACjAMgApADIAMkASAVFBeECSAXhAmEFUQEgAWYBUQFmAT4BOgY9BgMGOgYDBtwFBAUFBfQABAX0APUAAwUEBfUAAwX1APMAAgUDBfMAAgXzAB8CHwIgAgEFHwIBBQIFOgFnAVQFOgFUBZUFkgVUBWcBkgVnAWgBkwWUBWYBkwVmASABNQE6AVUBNQFVATsBMAE1ATsBMAE7ATYBKwEwATYBKwE2ATEBMQEsARMBMQETASsBEwEsAScBEwEnARQBJAFRBRYBJAEWARUBeQF4AR0CeQEdAnoBLAEtASgBLAEoAScBKQEoAS0BKQEtAS4BEgWKBVgFEgVYBR8AGQWLBVoFGQVaBTQANABaBVwFNABcBTMAMQUzAFwFMQVcBY0FKwUgAFcFKwVXBYwFjwBRAF0FjwBdBV8F2gDEAGIF2gBiBWQFAwHaAGQFAwFkBWYFGgFpBWgFGgFoBRsBGwFoBWMFGwFjBcUAIAIhAgAFIAIABQEFywCdBZYFywCWBVAFGAFpBWsFGAFrBVIB+QUBBm0F+QVtBbsCWABeBWAFWABgBZYAuwBuBWAFuwBgBZUA3gJuBWIF3gJiBcQABAZHBUgFBAZIBToGuAK7Am0FuAJtBWwFjgCNANwFjgDcBQMGEwgyAFsFEwhbBR4IGwgbAFkFGwhZBR8InwOFA3EFnwNxBXMFmAN+A3AFmANwBXIFuQOfA3MFuQNzBXUFsgOYA3IFsgNyBXQF0wO5A3UF0wN1BXcFzAOyA3QFzAN0BXYF7QPTA3cF7QN3BXkF5gPMA3YF5gN2BXgFBwTtA3kFBwR5BXsFAATmA3gFAAR4BXoFAAR6BXwFAAR8BR8EIAQHBHsFIAR7BX0FIQQ7BH8FIQR/BX0FGgQ0BH4FGgR+BXwFNAROBIAFNASABX4FOwRVBIEFOwSBBX8FVQRvBIMFVQSDBYEFTgRoBIIFTgSCBYAFjgR3BHYEjgR2BI8ElARxBHIElARyBJMEhQVjBGQEhQVkBIQFggWMBJgEggWYBG0EmwRqBGsEmwRrBJoElgRvBHcElgR3BI4EiwSDBW8EiwRvBJYEIQIiAv8EIQL/BAAFHgBZBYoFHgCKBRIFNQBbBYsFNQCLBRkFWAArBYwFWACMBV4FUQAxBY0FUQCNBV0FMQIzAioCMQIqAikC5gUEBjoG5gU6BtwFagVQAT8BagU/AR8BUQUhARcBUQUXARYBHwFvAU8BHwFPAWoFVQVVAToBVQU6AZUFxwVUBhMGxwUTBvsEkwUgAT4FkwU+BZYFVQFVBVIFVQFSBVYBKQIoAi4CKQIuAjEClgWdBVYFlgVWBZMFNAIuAigCNAIoAicCJwIwAtgCJwLYAjQC1wLYAjAC1wIwAi8CJwEoAT8FJwE/BUAFFAEnAUAFFAFABT0FPQVEBU8BPQVPARQBagVPAUQFagVEBY4FjgVCBVABjgVQAWoFoQC4AMsAoQDLAMUAIAFRAUMFIAFDBT4F5gTXAi8C5gQvAucE5wQrApkF5wSZBeYEmgWZBSsCmgUrAh4CmwWaBR4CmwUeAvoE+gQdApwF+gScBZsFHQJ4AQ0GHQINBpwFnQVOBU8FnQVPBVYFTQaYBdoCTQbaAkwGnQXLALgAnQW4AE4F4wJlBXsA4wJ7AHUA/gT/BCIC/gQiAiYCJgIlAv0EJgL9BP4EPgZvBWUFPgZlBeMCJQIjAvwEJQL8BP0EIwIkAvsEIwL7BPwEPQZhBW8FPQZvBT4GvAXYBdkFvAXZBaUF+wQkAsgF+wTIBccFxQXEBccFxQXHBcgFxAXFBcIFxAXCBcEFwQXCBb8FwQW/Bb4FvAW7Bb4FvAW+Bb8FowW7BbwFowW8BaUFNAY1BukCNAbpAuUE4QXeBa0F4QWtBagFgwB9AEkFgwBJBUoFfQB3AEsFfQBLBUkF5QXaBacF5QWnBaYFDAZLBXcADAZ3ANYA4gWyBbMF4gWzBeEF2gXfBa8F2gWvBacF5AW3BbAF5AWwBd0F4AWxBbIF4AWyBeIF3QWwBbEF3QWxBeAF4wXfBbQF4wW0BbUF5wXsBbYF5wW2BbMF4wW1BbcF4wW3BeQFsgXoBecFsgXnBbMFsQXpBegFsQXoBbIFTwZQBrsFTwa7BaMFvwXXBdgFvwXYBbwFUAZRBr4FUAa+BbsFUQZSBsEFUQbBBb4FCgYMBtYACgbWALYAtgDhAggGtgAIBgoGUgZTBsQFUgbEBcEFUwZUBscFUwbHBcQF1AXVBQwB1AUMAQ0B1QXOBQsB1QULAQwBAQEAAQcBAQEHAcYFAgEBAcYFAgHGBcMFZgUCAcMFZgXDBcAFwAW9BQMBwAUDAWYFvQW6BdwCvQXcAgMBugVNBdsAugXbANwC1gXUBQ0B1gUNAWcF/ADMBcsF/ADLBfsA+gDNBcwF+gDMBfwA7wDJBc8F7wDPBfAA8gDKBdAF8gDQBfEA8QDQBckF8QDJBe8A8ADPBc0F8ADNBfoACwHOBdEFCwHRBQgBCAHRBdIFCAHSBQkBCQHSBdMFCQHTBQoBZwUOAdcFZwXXBdYFDgHkAtgFDgHYBdcF5AI2AtkF5ALZBdgFjADmBdwFjADcBY0ApQXZBdsFpQXbBaQFswW2Bd4FswXeBeEFuAW5BdoFuAXaBeUFqQXiBeEFqQXhBagFuQW0Bd8FuQXfBdoFrAXkBd0FrAXdBasFqgXgBeIFqgXiBakFqwXdBeAFqwXgBaoFrgWvBd8FrgXfBeMFrgXjBeQFrgXkBawFsAXqBekFsAXpBbEFBgYIBuECBgbhAkUFBQYGBkUFBQZFBUYFPAWeBQUGPAUFBkYFPAWhBZ8FPAWfBZ4F5QWmBaAF5QWgBZcFtwXrBeoFtwXqBbAFtQXtBesFtQXrBbcFtQW0Be4FtQXuBe0FLgYzBuwFLgbsBecFtAW5Be8FtAXvBe4FNgY1Bu4FNgbuBe8F2wXZBTYC2wU2AjUC+ADwBfIF+ADyBfYA9gDyBfMF9gDzBfcADwH0BfUFDwH1BRAB8gDxBfUF8gD1BQoBCAEJAfQFCAH0BfoF9wDzBQAG9wAABiwDDQEMAfcFDQH3BfYFDAELAfgFDAH4BfcFZwUNAfYFZwX2BQEGCwEIAfoFCwH6BfgFNQI2AvwFNQL8BfsFNgLkAv0FNgL9BfwFLgP/Bf4FLgP+BS0DLAMABv8FLAP/BS4DDgH5Bf0FDgH9BeQCDgFnBQEGDgEBBvkF+wXUAtMC+wXTAjcC6wUyBjEG6wUxBuoFjgADBo8FjgCPBV8FXwWPBQIGXwUCBo8ASAVhBT0GSAU9BjoGdwB7AGUFdwBlBdYAowWlBaQFowWkBaIF2gKYBZcF2gKXBaAFngVOBbgAngW4AAUGnAWgBaYFnAWmBZsFpgWnBZoFpgWaBZsFBgYFBrgABga4AKEAoQAHBggGoQAIBgYGpwWvBZkFpwWZBZoFrwWuBeYErwXmBJkFYwUHBqEAYwWhAMUArgWsBdcCrgXXAuYEBwYJBgoGBwYKBggG2ALXAqwF2AKsBasFYwXKAAkGYwUJBgcGCwYJBsoACwbKAMYAogALBsYAogDGAMcACwYMBgoGCwYKBgkGDAYLBqIADAaiAEsFNALYAqsFNAKrBaoFLgI0AqoFLgKqBakFqQWoBTECqQUxAi4CqAWtBTMCqAUzAjECTAbaAg0GTAYNBlUG/wT+BBAG/wQQBg8GZBAhBxUGZBAVBmUQJQYXBhYGJQYWBiYGJAYYBhcGJAYXBiUGJwckBxgGJwcYBhkGKgcnBxkGKgcZBhoGLgcqBxoGLgcaBhsGMgcuBxsGMgcbBhwGLwcyBxwGLwccBh0GIAYfBh4GIAYeBh0GGQYYBiQGGQYkBiMGZRAVBicGZRAnBlcQHAYbBiEGHAYhBigGHQYcBigGHQYoBiAGaAMlBiYGaAMmBlUDGgYZBiMGGgYjBiIGGwYaBiIGGwYiBiEG0AIkBiUG0AIlBmgDQAP7Ah8GQAMfBiAGDQbaAqAFDQagBZwFKwYpBioGKwYqBiwG5QWXBSsG5QUrBrgFKQYrBpcFKQaXBZgFTQZXBikGTQYpBpgFKwYsBi0GKwYtBrgFLQbvBbkFLQa5BbgF6gUxBjAG6gUwBukF6QUwBi8G6QUvBugF6AUvBi4G6AUuBucF7QU0BjIG7QUyBusF7QXuBTUG7QU1BjQG7QIyAjMG7QIzBi4GNwLpAjUGNwI1BjYGogWkBTgGogU4BjkGOwY8BpAFOwaQBUwFNgbvBS0GNgYtBjcGPAZHBcAAPAbAAJAFNgY3BtsFNgbbBTUCPAU8BjsGPAU7BqEFRwU8BjwFRwU8BUYFNwY4BqQFNwakBdsFNwI2BjUCNwI1AvsFLAY4BjcGLAY3Bi0GAwY9Bj4GAwY+Bo8FOAYsBioGOAYqBjkGTAWQBdsATAXbAE0F1QDbAJAF1QCQBcAAwADiAt8CwADfAtUA4gK/ALcA4gK3AN8CigC3AL8AigC/AIsAiwBNAEwAiwBMAIoALgVMAE0ALgVNAC0FLQUnACYALQUmAC4FJQAmACcAJQAnACgAFAUlACgAFAUoABUFwgXWBdcFwgXXBb8FwgXFBdQFwgXUBdYFxQXIBdUFxQXVBdQFzgXVBcgFzgXIBSQC0QXOBSQC0QUkAiMC0gXRBSMC0gUjAiUC0wXSBSUC0wUlAiYCkwRyBHUEkwR1BJAEagRQBFEEagRRBGsEUAQ2BDcEUAQ3BFEEHQQ3BDYEHQQ2BBwEBAQdBBwEBAQcBAMEAwTpA+oDAwTqAwQE6QPPA9AD6QPQA+oDzwO1A7YDzwO2A9ADtQObA5wDtQOcA7YDmwOBA4IDmwOCA5wDGAiCA4EDGAiBAxkIFQUpACQAFQUkABQFJgIiAsoFJgLKBdMF0AXKBSIC0AUiAiECyQXQBSECyQUhAiACzwXJBSACzwUgAh8CHwLzAM0FHwLNBc8F8wD1AMwF8wDMBc0F9QD0AMsF9QDLBcwFYwSFBZIEYwSSBHMEawRRBFIEawRSBGwEXQR3BG8EXQRvBFUE4gLAAEcF4gJHBQQGBAbmBb8ABAa/AOICiwC/AOYFiwDmBYwAjABOAE0AjABNAIsAAgbjAnUAAgZ1AHAAjwACBnAAjwBwAGsAUQCPAGsAUQBrAGMARgaHBZIERgaSBIMESAZGBoIESAaCBIUERgaDBIEERgaBBIIEgwREBkUGgwRFBoEERAZDBogERAaIBEUGQwaABIQEQwaEBIgERwaEBIAERwaABEIGQgZBBoYEQgaGBEcGhwSGBEEGhwRBBn0EfwSHBH0EfwR9BIkEigR/BIkEigSJBD8GPwZ5BH4EPwZ+BIoEeQR6BEAGeQRABn4EfARABnoEfAR6BHsEUQQ3BDgEUQQ4BFIEHgQ4BDcEHgQ3BB0EHQQEBAUEHQQFBB4E6wMFBAQE6wMEBOoD6gPQA9ED6gPRA+sD0AO2A7cD0AO3A9EDnQO3A7YDnQO2A5wDgwOdA5wDgwOcA4IDFgiDA4IDFgiCAxgIFgUsACkAFgUpABUFFQUoACsAFQUrABYFKAAnACoAKAAqACsALwUqACcALwUnAC0FLQVNAE4ALQVOAC8FMQVRAGMAMQVjACIFIgVKADMAIgUzADEFNAAzAEoANABKAEkAGQU0AEkAGQVJACAFIAVIADUAIAU1ABkFDQiNA4YDDQiGAw4IoAOGA40DoAONA6cDugOgA6cDugOnA8EDwQPbA9QDwQPUA7oD7gPUA9sD7gPbA/UD9QMPBAgE9QMIBO4DDwQpBCEEDwQhBAgEOwQhBCkEOwQpBEMEQwRdBFUEQwRVBDsEogVOBk8GogVPBqMFKQZXBlYGKQZWBioGOQYqBlYGOQZWBlgGOQZYBk4GOQZOBqIFVQYNBngBVQZ4AXQBdgF0AXgBdgF4AXkBdwFrAZgBdwGYAZsBwgHGAWUBwgFlAWQBewF8AWkBewFpAXEBYwZkBmMBYwZjAWQByAFjAVkGyAFZBpkBXwZgBnYBXwZ2AXcB5gHgAVoG5gFaBlsGlgFyAVoGlgFaBuAB5gFbBlwG5gFcBuwB6QRdBnUB6QR1AZQB+AReBnEB+ARxAZIBkwFpAV0GkwFdBukElwFwAV4GlwFeBvgEdgF5AWsBdgFrAXcBoQGjAdUBoQHVAcEB8QGhAcEB8QHBAfgB+AHAAZ8B+AGfAfEBnQGfAcABnQHAAb8BmwGdAb8BmwG/AZoBdwGbAZoBdwGaAV8GVQZ0AZQFVQaUBZMFdgFgBpQFdgGUBXQBkwVWBUwGkwVMBlUGVgVPBU0GVgVNBkwGTwWfBVcGTwVXBk0GnwWhBVYGnwVWBlcGoQU7BlgGoQVYBlYGTgZYBjsGTgY7BkwFTAVNBU8GTAVPBk4GagFhBmIGagFiBmUBZAFlAWIGZAFiBmMGYwFkBmUGYwFlBlkGVQWVBWQGVQVkBmMG1QEEAmsG1QFrBm0G+QFsBmgG+QFoBsUBbgZvBlkGbgZZBmUGxAFnBmwGxAFsBvkBmQFpBmYGmQFmBsMBWQZvBmkGWQZpBpkBwwFmBmcGwwFnBsQB1QFtBmgG1QFoBsEBBAIVAmoGBAJqBmsGYAZfBm8GYAZvBm4GlAWSBWgBlAVoAWYBlAVgBm4GlAVuBpIFZQZUBZIFZQaSBW4GFQIEAqUBFQKlAQ0CowGlAQQCowEEAtUBUAZPBk0FUAZNBboFUQZQBroFUQa6Bb0FUgZRBr0FUga9BcAFUwZSBsAFUwbABcMFVAZTBsMFVAbDBcYFEwZUBsYFEwbGBQcBBwEEARIGBwESBhMGBAEFAREGBAERBhIGBQEGARAGBQEQBhEGDwYQBgYBDwYGAegA6ADnAA4G6AAOBg8G5wDlANYC5wDWAg4G5QDmAEkG5QBJBtYC5gDsABQG5gAUBkkG7ADuAEoG7ABKBhQG7gDtAEsG7gBLBkoGFgN3BnYGFgN2BhcDFAN7BnoGFAN6BhUDXBBdEHwGXBB8BhgDEwN4BnsGEwN7BhQDEgN5Bn0GEgN9BkQDbAN/Bn4GbAN+BlQDFwN2Bn8GFwN/BmwDvwIZA3kGvwJ5BnUGeQYSA8ACeQbAAnUGQQNCAwUDQQMFA/4C/QIEA0ID/QJCA0EDKQczB4sGKQeLBhEBjgZJAzIDjgYyA40GMQOMBo0GMQONBjIDjAaQBpEGjAaRBo0GMwc0B48GMwePBosGkgaOBo0GkgaNBpEGkAaUBpUGkAaVBpEGNAc1B5MGNAeTBo8GlgaSBpEGlgaRBpUGHwabBpoGHwaaBh4GMAc2B5kGMAeZBv0CygKXBpgGygKYBvsCmwYfBvsCmwb7ApgGygI4AvoCygL6ApcGwQIEA/0CwQL9ApkGvAK9Ao8GvAKPBpMGiwaPBr0Ciwa9Ag8BlAaQBikDlAYpA74CMQMoA0YDMQNGA4wGRgMpA5AGRgOQBowGDwEQAREBDwERAYsGuQK8ApMGuQKTBpwGsQK6ArkCsQK5ApwG9we3Ar8C9we/Au0H7AfCAsEC7AfBAu4H+AdsBbEC+AexAu8H2weiBqcG2wenBtoH+gf6ArgC+ge4AvEH+webBpgG+weYBvIH4QepBrIG4QeyBuAH3wexBrAG3wewBuIH/geWBpUG/geVBvQH7wexApwG7wecBvwH5wegBqoG5weqBuYH3QelBq0G3QetBugH5geqBqsG5gerBuMH7gfBApkG7geZBvYH6AetBq4G6AeuBt4H6gc3B6kG6gepBuEH5QeoBqIG5QeiBtsH7Qe/AnUG7Qd1BvkH2QemBp8G2QefBtwH6wc4B68G6wevBukHwgasBqsGwgarBsEGuwalBp8GuwafBrUGswadBrIGswayBsgGsQbHBsYGsQbGBrAGqgbABsEGqgbBBqsGvAamBp0GvAadBrMGqAa+BrgGqAa4BqIGpQa7BsMGpQbDBq0GNwc5B78GNwe/BqkGtwahBqcGtwanBr0GugakBqMGugajBrkGuQajBq8GuQavBsUGrQbDBsQGrQbEBq4Goga4Br0Goga9BqcGpga8BrUGpga1Bp8GoAa2BsAGoAbABqoGOAc6B8UGOAfFBq8GtAaeBqEGtAahBrcGqQa/BsgGqQbIBrIGxwaxBq4GxwauBsQGtgbMBtYGtgbWBsAGOgc8B9sGOgfbBsUGyga0BrcGyga3Bs0GvwbVBt4GvwbeBsgG3QbHBsQG3QbEBtoG2AbCBsEG2AbBBtcG0Qa7BrUG0Qa1BssGyQazBsgGyQbIBt4GxwbdBtwGxwbcBsYGwAbWBtcGwAbXBsEG0ga8BrMG0gazBskGvgbUBs4GvgbOBrgGuwbRBtkGuwbZBsMGOQc7B9UGOQfVBr8GzQa3Br0GzQa9BtMG0Aa6BrkG0Aa5Bs8Gzwa5BsUGzwbFBtsGwwbZBtoGwwbaBsQGuAbOBtMGuAbTBr0GvAbSBssGvAbLBrUGfwc9B+sGfwfrBpYHnAfvBvAGnAfwBpMHmwfkBukGmwfpBmcHogfoBuEGogfhBpAHoQfiBuwGoQfsBo8Hfgc+B/EGfgfxBp0HlgfrBvQGlgf0BmMHYgfzBvIGYgfyBqAHjwfsBu0GjwftBp8HjgfqBuQGjgfkBpsHagfnBu8GagfvBpwHxgffBvQGxgf0BrwHyQfoBt8GyQffBsYHzQfjBukGzQfpBsIHzgfmBuUGzgflBsMHwwflBvEGwwfxBsQH0QfgBuMG0QfjBs0HvQfzBvAGvQfwBs8HwQfuBu0GwQftBsgHwAfnBuEGwAfhBtAHHAeBB2wHHAdsBxQHDgcLB2YHDgdmBxgHYQcgBxoHYQcaB24HgQccB0IHgQdCB4sHDAcNBxEHDAcRB3YHGQdtB4YHGQeGBx8HhQceBxIHhQcSB3cHFAdsB2sHFAdrBxMHHweGB24HHwduBxoHgAcbB0QHgAdEB3EHggcdBx4HggceB4UHQQeKB2UHQQdlBxcHDQcMB3cHDQd3BxIHHgf7BgcHHgcHBxIHHQf8BvsGHQf7Bh4HIAf5Bv8GIAf/BhoHPwcOBxgHPwcYBwEHDgc/BwQHDgcEBxUH/QYcBxQH/QYUBwUHAAcZBx8HAAcfB/oGGwf+BvUGGwf1BkQHAgcXBxYHAgcWBwMHCQcQBxEHCQcRBwgHRAf1BgoHRAcKBw8HHAf9BvcGHAf3BkIHFQcEBwMHFQcDBxYHEAcJBwYHEAcGBxMHAQcYBw8HAQcPBwoHQwf2BvkGQwf5BiAHQAcNBxIHQAcSBwcH+AZBBxcH+AYXBwIHoQePB9YGoQfWBswGjwefB9cGjwfXBtYG2AbXBp8H2AafB2gHOwfYBmgHOwdoB38HfweWB9UGfwfVBjsHlgdjB94GlgfeBtUGyQbeBmMHyQZjB2kHFwYjByIHFwYiBxYGGAYkByMHGAYjBxcGSAMoByUHSAMlB0cDSANJAykHSAMpBygHRwMlByYHRwMmB0oDUgMtBysHUgMrB0sDHQYeBjAHHQYwBy8HKgMrAywHKgMsByYHTAMtBzEHTAMxB+IA4gAxBywH4gAsBysDXhADAyEHXhAhB2QQAQMCAyQHAQMkBycHAAMBAycHAAMnByoH/wIAAyoH/wIqBy4H/gL/Ai4H/gIuBzIHQQP+AjIHQQMyBy8HSQOOBjMHSQMzBykHjgaSBjQHjgY0BzMHkgaWBjUHkgY1BzQHHgaaBjYHHgY2BzAH5AesBjcH5Ac3B+oH4gewBjgH4gc4B+sHrAbCBjkHrAY5BzcHsAbGBjoHsAY6BzgHxgbcBjwHxgY8BzoHwgbYBjsHwgY7BzkHaAfuBj0HaAc9B38HoAfyBj4HoAc+B34H/gYbB0IH/gZCB/cG+gYfBxoH+gYaB/8GBQcUBxMHBQcTBwYHDQdABwgHDQcIBxEH0gbJBmkH0gZpB6IHogeQB8sGogfLBtIGvQdJB0gHvQdIB8cHvgdLB0oHvgdKB8gHvwdOB00HvwdNB8oHwAdQB08HwAdPB8sH0gdbB1EH0gdRB8wHywdPB1gHywdYB88HygdNB1MHygdTB8IHyQdMB1kHyQdZB9AHxQdFB0sHxQdLB74H0wdcB1cH0wdXB8QHzAdRB0YHzAdGB7wHwQdSB1sHwQdbB9IHxwdIB1wHxwdcB9MH5wZqB5AH5waQB+EG0QbLBpAH0QaQB2oHagecB9kGagfZBtEGnAeTB9oGnAfaBtkG3QbaBpMH3QaTB2IHYgegB9wGYgfcBt0G5QaeB50H5QadB/EGPAfcBqAHPAegB34HFwdlB3kHFwd5BxYHcQdEBw8HcQcPB3QH8wZiB5MH8waTB/AGcAdDByAHcAcgB2EH6AaiB2kH6AZpB98G5gaUB54H5gaeB+UGfgedB9sGfgfbBjwH4waVB2cH4wZnB+kGzwbbBp0HzwadB54H7gZoB58H7gafB+0G3wZpB2MH3wZjB/QG0AbPBp4H0AaeB5QH4AZkB5UH4AaVB+MGjgebB84GjgfOBtQGmwdnB9MGmwfTBs4GzQbTBmcHzQZnB5UHygbNBpUHygaVB2QHEAd1B3YHEAd2BxEHCwcOBxUHCwcVB3gHeAcVBxYHeAcWB3kHGweAB4sHGweLB0IHeAd5B2AHeAdgB18HGAdmB3QHGAd0Bw8HCwd4B18HCwdfB4gHiAeYB2YHiAdmBwsHmAdeB3QHmAd0B2YHcQd0B14HcQdeB40HgAdxB40HgAeNB4MHgweaB4sHgweLB4AHgQeLB5oHgQeaB4QHhAd9B2wHhAdsB4EHfQd8B2sHfQdrB2wHdQdrB3wHdQd8B10HdQcQBxMHdQcTB2sHXQeSB3YHXQd2B3UHDAd2B5IHDAeSB4kHiQeRB3cHiQd3BwwHhQd3B5EHhQeRB3IHggeFB3IHggdyB28HegdzB4YHegeGB20Hcwd7B24HcwduB4YHYQduB3sHYQd7B4cHcAdhB4cHcAeHB4wHmQeXB2UHmQdlB4oHlwdgB3kHlwd5B2UHuAe5B5EHuAeRB4kHsgewB2AHsgdgB5cH9gb4BkUH9gZFB1oHrAe4B4kHrAeJB5IHrQesB5IHrQeSB10H9gZDB0EH9gZBB/gGsQewB6UHsQelB6QHtAe2B6UHtAelB6MHmQeKB3AHmQdwB4wHqAexB6QHqAekB6YHsweoB6YHswemB6cHrweaB4MHrweDB6cHpgekB7UHpge1B64HQwdwB4oHQweKB0EHpAelB7YHpAe2B7UHrge1B6oHrgeqB7oHowelB7AHowewB7IHXwdgB7AHXwewB7EHiAdfB7EHiAexB6gHmAeIB6gHmAeoB7MHqgepB7kHqge5B7gHqwepB7YHqwe2B7QHpwemB64HpweuB68HjAeHB6MHjAejB7IHhwd7B7QHhwe0B6MHtQe2B6kHtQepB6oHsweNB14HswdeB5gHbwdyB7cHbwe3B3oHqwe0B3sHqwd7B3MHtwe5B6kHtwepB6sHrweuB7oHrwe6B7sHcgeRB7kHcge5B7cHuwe6B6wHuwesB60HugeqB7gHuge4B6wHuweEB5oHuweaB68HpweDB40HpweNB7MHXQd8B30HXQd9B60HrQd9B4QHrQeEB7sHRwfGB7wHRwe8B0YHTAfJB8YHTAfGB0cHVAfNB8IHVAfCB1MHVgfOB8MHVgfDB1UHVQfDB8QHVQfEB1cHWgfRB80HWgfNB1QHSQe9B88HSQfPB1gHUgfBB8gHUgfIB0oHUAfAB9AHUAfQB1kH8wa9B8cH8wbHB/IG7Aa+B8gH7AbIB+0G6ga/B8oH6gbKB+QG5wbAB8sH5wbLB+8GPQfSB8wHPQfMB+sG7wbLB88H7wbPB/AG5AbKB8IH5AbCB+kG6AbJB9AH6AbQB+EG4gbFB74H4ga+B+wGPgfTB8QHPgfEB/EG6wbMB7wH6wa8B/QG7gbBB9IH7gbSBz0H8gbHB9MH8gbTBz4HUgdKBwMHUgcDBwQHWwdSBwQHWwcEBz8HPwcBB1EHPwdRB1sHAQcKB0YHAQdGB1EHRwdGBwoHRwcKB/UGTAdHB/UGTAf1Bv4G/gb3BlkH/gZZB0wHUAdZB/cGUAf3Bv0G/QYFB08H/QZPB1AHBQcGB1gHBQdYB08HSQdYBwYHSQcGBwkHCQcIB0gHCQdIB0kHXAdIBwgHXAcIB0AHQAcHB1cHQAdXB1wHVQdXBwcHVQcHB/sGVgdVB/sGVgf7BvwGAAf6Bk0HAAdNB04H+gb/BlMH+gZTB00HVAdTB/8GVAf/BvkGWgdUB/kGWgf5BvYG+AYCB0sH+AZLB0UHAgcDB0oHAgdKB0sHngbWB9UHngbVB6EGpAbUB9cHpAbXB6MGpgbZB9gHpgbYB50G8AfbB9oH8AfaB/kHpQbdB9wHpQbcB58GsQbfB94HsQbeB64GygZkB6EHygahB8wG8wfhB+AH8wfgB/wH+wffB+IH+wfiB/0HrAbkB+MHrAbjB6sGnQbYB+AHnQbgB7IG9QfnB+YH9QfmBwAI+gfdB+gH+gfoBwEIAAjmB+MHAAjjB/QHZAfgBuIGZAfiBqEHowbXB+kHowbpB68GAQjoB94HAQjeB/IHAgjqB+EHAgjhB/MH/wflB9sH/wfbB/AHoQbVB9oHoQbaB6cG+AfZB9wH+AfcB/EHAwjrB+kHAwjpB/YH/gfkB+oH/gfqBwII/QfiB+sH/QfrBwMI1gf3B+0H1gftB9UH1AfsB+4H1AfuB9cH2Qf4B+8H2QfvB9gH3Qf6B/EH3QfxB9wH3wf7B/IH3wfyB94H5Af+B/QH5Af0B+MH2AfvB/wH2Af8B+AH1wfuB/YH1wf2B+kH1QftB/kH1Qf5B9oHegdtB4IHegeCB28HwALwB/kHwAL5B3UGxQfiBuAGxQfgBtEHkwbzB/wHkwb8B5wGmwb7B/0Hmwb9B5oGvgL1BwAIvgIACJQG+gL6BwEI+gIBCJcGlAYACPQHlAb0B5UGxQfRB1oHxQdaB0UHlwYBCPIHlwbyB5gGNQcCCPMHNQfzB5MGgAb/B/AHgAbwB8ACbAX4B/EHbAXxB7gCNgcDCPYHNgf2B5kGlgb+BwIIlgYCCDUHmgb9BwMImgYDCDYHtwerB3MHtwdzB3oHjAeyB5cHjAeXB5kHHQeCB20HHQdtBxkH/AYdBxkH/AYZBwAHAAdOB1YHAAdWB/wGzgdWB04HzgdOB78HvwfqBuYGvwfmBs4HlAfmBuoGlAfqBo4H0AaUB44H0AaOB9QGugbQBtQGugbUBr4GvgaoBqQGvgakBroG1AekBqgG1AeoBuUH7AfUB+UH7AflB/8H/weABsIC/wfCAuwHgAaCBgsDgAYLA8ICQwMLA4IGQwOCBogGiAaBBgwDiAYMA0MDgQaFBg0DgQYNAwwDzAa2BrQGzAa0BsoGnga0BrYGnga2BqAG1geeBqAG1gegBucH9wfWB+cH9wfnB/UH9Qe+ArcC9Qe3AvcHsgK3Ar4CsgK+AikDcgayAikDcgYpA0YDtQJyBkYDtQJGAygDtgK1AigDtgIoAycDcAa2AicDcAYnA8MCswJwBsMCswLDAsYCtAKzAsYCtALGAsQCdAa0AsQCdAbEAnADcwZ0BnADcwZwA1cDcQZWEF8QcQZfEMUChQaEBg4DhQYOAw0DhAaDBg8DhAYPAw4DgwaHBhADgwYQAw8DbQMQA4cGbQOHBooGigaJBlgDigZYA20DWxCGBhEDWxARA1oQAAAFCAQIAAAECAEAegMHCAYIegMGCHsDeQMICAcIeQMHCHoDeAMJCAgIeAMICHkDdwMKCAkIdwMJCHgDhwMLCAQIhwMECHYDjQMNCAwIjQMMCIwDZgAQCA8IZgAPCD8AjAMMCBEIjAMRCIsDcQUeCA4IcQUOCIYDiwMRCA8IiwMPCIoDhAMUCBMIhAMTCIUDjgMQCBUIjgMVCIkDgwMWCBQIgwMUCIQDiQMVCBcIiQMXCIgDiAMXCAsIiAMLCIcDgAMaCBkIgAMZCIEDcAUfCBIIcAUSCH8DfQMcCBsIfQMbCH4DdQMFCAoIdQMKCHcDfAMdCBwIfAMcCH0DewMGCB0IewMdCHwDIQAaCBIIIQASCB4AhQMTCB4IhQMeCHEFfgMbCB8IfgMfCHAFKQAYCBkIKQAZCCQALAAWCBgILAAYCCkASAANCA4ISAAOCDUA2wzaDCEI2wwhCCAIJAglCCMIJAgjCCII3AwnCCII3AwiCNsMJwgoCCQIJwgkCCIIKggrCCgIKggoCCcI3QwqCCcI3QwnCNwMLQguCCsILQgrCCoI3gwtCCoI3gwqCN0MMAgxCC4IMAguCC0I3wwwCC0I3wwtCN4MMwg0CDEIMwgxCDAI4AwzCDAI4AwwCN8MNgg3CDQINgg0CDMI4Qw2CDMI4QwzCOAMOQg6CDcIOQg3CDYI4gw5CDYI4gw2COEMPAg9CDoIPAg6CDkI4ww8CDkI4ww5COIMJw0mDT0IJw09CDwIWQ0nDTwIWQ08COMMRQhGCEMIRQhDCEII5gxFCEII5gxCCOUM6QxOCEsI6QxLCOgMTghNCEoITghKCEsI6gxRCE4I6gxOCOkMUQhQCE0IUQhNCE4IWg0pDVEIWg1RCOoMKQ0rDVAIKQ1QCFEI7AxWCCEI7AwhCNoMWAhXCCMIWAgjCCUIWwhaCFcIWwhXCFgI7QxZCFYI7QxWCOwMXghdCFoIXghaCFsI7gxcCFkI7gxZCO0MhQiECF0IhQhdCF4I8wyGCFwI8wxcCO4MZAhjCGAIZAhgCGEI8AxiCF8I8AxfCO8MZwhmCGMIZwhjCGQI8QxlCGII8QxiCPAMaghpCGYIaghmCGcI8gxoCGUI8gxlCPEMAA0FDUMIAA1DCEYIXA0EDVAIXA1QCCsNBA0CDU0IBA1NCFAIAg1vCG4IAg1uCAENWw3+DD0IWw09CCYN/gz8DDoI/gw6CD0I/Az7DDcI/Aw3CDoI+wz6DDQI+ww0CDcI+gz5DDEI+gwxCDQI+Qz4DC4I+QwuCDEIDQ33DCgIDQ0oCCsICw0MDSUICw0lCCQIDA0KDVgIDA1YCCUI9wwLDSQI9wwkCCgI9Qz2DF4I9QxeCFsICg31DFsICg1bCFgI+AxyCHwI+Ax8CA0NCA0JDWQICA1kCGEICQ0HDWcICQ1nCGQIBw30DGoIBw1qCGcIBg2HCIAIBg2ACAgNYQhgCIQIYQiECIUI7wxfCIYI7wyGCPMM9gx/CIcI9gyHCAYNjAiICIAIjAiACIcIiAiJCIEIiAiBCIAIiQiKCIIIiQiCCIEIigiLCIMIigiDCIIIlgiSCI0IlgiNCJEIkwiUCI8IkwiPCI4IlAiVCJAIlAiQCI8IkgiTCI4IkgiOCI0InAiYCJIInAiSCJYImAiZCJMImAiTCJIImQiaCJQImQiUCJMImgibCJUImgiVCJQIogieCJgIogiYCJwIlwibCKEIlwihCJ0IngifCJkIngiZCJgInwigCJoInwiaCJkIoAihCJsIoAibCJoIiACEAJ4IiACeCKIInQihCIcAnQiHAIMAhACFAJ8IhACfCJ4IhQCGAKAIhQCgCJ8IhgCHAKEIhgChCKAIbghvCKcIbginCKYIqAinCG8IqAhvCHAILg2oCHAILg1wCCwNpAijCGsIpAhrCGwIrQisCHQIrQh0CHUIrwiuCHYIrwh2CHcIrAirCHMIrAhzCHQIrgitCHUIrgh1CHYIqwiqCHIIqwhyCHMItAizCHsItAh7CHwItQi2CH4ItQh+CH0IswixCHkIswh5CHsIsgi1CH0Isgh9CHoItgi3CH8Itgh/CH4IsQiyCHoIsQh6CHkIjAiHCH8IjAh/CLcIcgiqCLQIcgi0CHwIkQi+CL8IkQi/CJYIlgi/CMAIlgjACJwInAjACMEInAjBCKIIogjBCKkAogipAIgAzAjNCMcIzAjHCMYIyQjMCMYIyQjGCMMIygjICMIIygjCCMQIywjKCMQIywjECMUIyAjJCMMIyAjDCMIIvgjHCM0IvgjNCL8I2gjZCNEI2gjRCNII2QjUCLgI2Qi4CNEI2wjaCNII2wjSCNMI1AjVCLkI1Ai5CLgI1QjWCLoI1Qi6CLkIxQi6CNYIxQjWCMsI5gjlCMoI5gjKCMsIywjWCOsIywjrCOYI5AjnCMwI5AjMCMkI5wjoCM0I5wjNCMwI7wjuCNkI7wjZCNoI7gjpCNQI7gjUCNkI8AjvCNoI8AjaCNsI6QjqCNUI6QjVCNQI4wjkCMkI4wjJCMgIMw3wCNsIMw3bCDEN6gjrCNYI6gjWCNUI5QjjCMgI5QjICMoIvwjNCOgIvwjoCMAIwAjoCPMIwAjzCMEIwQjzCNwAwQjcAKkA9wj2COUI9wjlCOYI9gj0COMI9gjjCOUI9Aj1COQI9AjkCOMI/gj/CPkI/gj5COcI+gj7CPUI+gj1CPQI5wj5CPMI5wjzCOgI/Qj8CPYI/Qj2CPcI/wjqAOMA/wjjAPkI/Aj6CPQI/Aj0CPYIAAkBCf8IAAn/CP4IAQntAOoAAQnqAP8Iug25DQQJug0ECQUJuQ27DQIJuQ0CCQQJuw28DQMJuw0DCQIJEwkSCe8IEwnvCPAIEQkOCekIEQnpCO4IEgkRCe4IEgnuCO8IDwkQCesIDwnrCOoINQ0TCfAINQ3wCDMNDgkPCeoIDgnqCOkIFgkXCRAJFgkQCQ8JFQkWCQ8JFQkPCQ4JGAkVCQ4JGAkOCREJ9wjmCOsI9wjrCBAJ9wgQCRcJ9wgXCf0IvQ2+DRsJvQ0bCRoJug2+DSEJug0hCQsJlg2eDRsJlg0bCQUJww2iCiAJww0gCb0NqgqpCvwKqgr8Cv0KJgE1CbsKJgG7CpEFKQkqCSgJKQkoCScJOA03DSoJOA0qCSkJ3ggoCSoJ3ggqCeEINw0yDeEINw3hCCoJMgkzCbsKMgm7CiENIwEzCeAIIwHgCMkA4AgzCTIJ4AgyCd8IIQ27CjUJIQ01CTQJkQW7CjMJkQUzCSMB3QgsCSAN3QggDeII3wgyCSgJ3wgoCd4IIwkkCTkJIwk5CTgJWglJCUgJWglICVsJOgk7CT8JOgk/CT4JOAk5CT0JOAk9CTwJMwE/CTsJMwE7CS4BPgk/CUMJPglDCUIJPAk9CUEJPAlBCUAJOAFDCT8JOAE/CTMBQglDCUcJQglHCUYJQAlBCUUJQAlFCUQJPQFHCUMJPQFDCTgBVwkuCXAJVwlwCXEJLwlKCVgJLwlYCVcJdQl0CSMJdQkjCVEJTglNCUwJTglMCUsJTwlQCU0JTwlNCU4JOAlSCVEJOAlRCSMJPAlTCVIJPAlSCTgJQAlUCVMJQAlTCTwJRAlVCVQJRAlUCUAJLglWCVUJLglVCUQJVwlYCVYJVwlWCS4JLwlQCU8JLwlPCUoJSAlJCU0JSAlNCVAJSQkwCUwJSQlMCU0JQQUpATcJQQU3CRENdAlMCTAJdAkwCXcJJglcCSkJJgkpCScJOA06DV0JOA1dCSsJKwldCV4JKwleCS0JbwlICVAJbwlQCS8JHg0fDW0NHg1tDWwNRglHCWAJRglgCV8JVwFgCUcJVwFHCT0BSglPCWQJSglkCWEJYQlrCVgJYQlYCUoJVAlVCWkJVAlpCWgJUQlSCWYJUQlmCWUJYwlkCU8JYwlPCU4JUglTCWcJUglnCWYJdQlRCWUJdQllCXYJVQlWCWoJVQlqCWkJYgljCU4JYglOCUsJawlqCVYJawlWCVgJUwlUCWgJUwloCWcJUwUiDWAJUwVgCVcBgQlzCXgJgQl4CYIJnQmeCXoJnQl6CXsJLglECUUJLglFCXAJcQlvCS8JcQkvCVcJSwlMCXQJSwl0CXUJIwl0CXcJIwl3CSQJSwl1CXYJSwl2CWIJnAmdCXsJnAl7CX0JxwHOCW4JxwFuCWoBYQYkDiINYQYiDVMFaQlqCY4JaQmOCY0JhwmICWQJhwlkCWMJjwmOCWoJjwlqCWsJYQlkCYgJYQmICYUJZQlmCYoJZQmKCYkJZglnCYsJZgmLCYoJhQmPCWsJhQlrCWEJkAmGCWIJkAliCXYJZwloCYwJZwmMCYsJdgllCYkJdgmJCZAJaAlpCY0JaAmNCYwJhgmHCWMJhgljCWIJkwmRCYYJkwmGCZAJkQmSCYcJkQmHCYYJlgmUCZEJlgmRCZMJlAmVCZIJlAmSCZEJkwmQCYkJkwmJCYoJhwmSCYUJhwmFCYgJhQmSCZUJhQmVCY8JlQmNCY4JlQmOCY8JlAmMCY0JlAmNCZUJlgmLCYwJlgmMCZQJkwmKCYsJkwmLCZYJfQl7CZgJfQmYCZcJewl6CZkJewmZCZgJcwmgCZ8JcwmfCXgJJQ4kDSINJQ4iDSQOoAmjCaUJoAmlCaQJpAmlCacJpAmnCaYJ7wnuCakJ7wmpCagJqAmpCasJqAmrCaoJqgmrCa0JqgmtCawJsQmyCa8JsQmvCa4J8QnyCbIJ8QmyCbEJtwm4CbUJtwm1CbQJugm7CbgJugm4CbcJvwnACcEJvwnBCcIJxgm9CcQJxgnECcUJsAmfCaAJsAmgCaQJpgmzCbAJpgmwCaQJ7wnwCbMJ7wmzCaYJqgm5CbYJqgm2CagJrAm8CbkJrAm5CaoJeQmaCZsJeQmbCXIJ8wm/CcIJ8wnCCfQJvQm+CcMJvQnDCcQJnAnBCcAJnAnACZ0JbQnKCc8JbQnPCWwJKA4pDsgJKA7ICccJLg4qDskJLg7JCfUJJg4nDiMNJg4jDWMNMQ4rDqIJMQ6iCSIO9wnSCc0J9wnNCfYJ0AnRCcwJ0AnMCcsJ+AnVCdIJ+AnSCfcJ0wnUCdEJ0wnRCdAJ+QnYCdUJ+QnVCfgJ1gnXCdQJ1gnUCdMJ/QHUAdgJ/QHYCfkJ0gHTAdcJ0gHXCdYJLw4qDs0JLw7NCdoJ0gnbCdoJ0gnaCc0J1QncCdsJ1QnbCdIJ2AndCdwJ2AncCdUJ1AHaAd0J1AHdCdgJKw4oDscJKw7HCaIJywmhCc8JywnPCdAJygnTCdAJygnQCc8J0wnKCc4J0wnOCdYJxwHSAdYJxwHWCc4J4AnhCcAJ4AnACb8J3gnfCb4J3gm+Cb0J+gngCb8J+gm/CfMJnQnACeEJnQnhCZ4J4wmeCeEJ4wnhCecJ4AnmCecJ4AnnCeEJ+gn7CeYJ+gnmCeAJ+wn6Cd8J+wnfCeUJ3gnkCeUJ3gnlCd8J/AnsCeYJ/AnmCfsJ7AntCecJ7AnnCeYJHw7oCeIJHw7iCR4O4wnnCe0J4wntCekJ6gnrCeUJ6gnlCeQJpgmnCe4JpgnuCe8JtAm1CfIJtAnyCfEJqAm2CfAJqAnwCe8JvgnzCfQJvgn0CcMJKQ4uDvUJKQ71CcgJ0Qn3CfYJ0Qn2CcwJ1An4CfcJ1An3CdEJ1wn5CfgJ1wn4CdQJ0wH9AfkJ0wH5CdcJ3wn6CfMJ3wnzCb4J5AneCQIK5AkCCgEK6wn8CfsJ6wn7CeUJAQoACuoJAQrqCeQJ2gnbCf0J2gn9Cf4J2wncCQQK2wkECv0JLw7aCf4JLw7+CS0OAQoCChEKAQoRChAKxgkCCt4JxgneCb0J3QnaAQgC3QkIAgMK3AndCQMK3AkDCgQKBwoICrsJBwq7CboJAAoLAu0BAArtAeoJBQoJCrwJBQq8CawJ/gn9CQwK/gkMCg0KCgoLCsYJCgrGCcUJBAoDChIKBAoSChMKEAoPCgAKEAoACgEK/QkEChMK/QkTCgwKCwoRCgIKCwoCCsYJLQ7+CQ0KLQ4NCiwOrAmtCQYKrAkGCgUK7AnvAfAB7AnwAe0JAQL8CesJAQLrCe4BHw5cBusBHw7rAegJvA3IDQwJvA0MCQMJIAofCuIJIAriCegJFQqDCYQJFQqECSEKlwmYCSYKlwkmCiUKmgmuCa8JmgmvCZsJJgqYCZkJJgqZCR4KIgoyCjQKIgo0CiMKLwouCrYKLwq2CrUKNgo3CjUKNgo1CjMKOAo5CjcKOAo3CjYKOgo7CjkKOgo5CjgKPAo9CjsKPAo7CjoKPgo/Cj0KPgo9CjwKQApBCj8KQAo/Cj4KRApFCkMKRApDCkIKRgpHCkUKRgpFCkQKSApJCkcKSApHCkYKSgpLCkkKSgpJCkgKTApNCksKTApLCkoKTgpPCk0KTgpNCkwKLgotCrcKLgq3CrYKDwsOC1UKDwtVClYKVgpVClgKVgpYClkKWQpYClsKWQpbClwKXApbCl4KXApeCmAKZApfCnAKZApwCmsKagpmCmsKagprCmUKYApeCmMKYApjCmUKZQpjCmgKZQpoCmoKaQpkCmsKaQprCmYKZQprCnAKZQpwCmAKagpoCm0KagptCm8KXwpiCl0KXwpdCjsLYwp5An8CYwp/AmgKbgppCmYKbgpmCmEKTApTClQKTApUCk4KSgpSClMKSgpTCkwKSApRClIKSApSCkoKWAppAm0CWAptAlsKMAovCrUKMAq1CrQKCwkKCbkNCwm5DboNMwpDCkUKMwpFCjYKNgpFCkcKNgpHCjgKOApHCkkKOApJCjoKOgpJCksKOgpLCjwKPApLCk0KPApNCj4KPgpNCk8KPgpPCkAKNwo5CnMKNwpzCnIKPwpBCncKPwp3CnYKPQo/CnYKPQp2CnUKOwo9CnUKOwp1CnQKOQo7CnQKOQp0CnMKcgpzCnkKcgp5CngKdgp3Cn0Kdgp9CnwKcwp0CnoKcwp6CnkKdAp1CnsKdAp7CnoKdQp2CnwKdQp8CnsKeAp5Cn8KeAp/Cn4KfAp9CoMKfAqDCoIKeQp6CoAKeQqACn8Kegp7CoEKegqBCoAKewp8CoIKewqCCoEKfgp/CoUKfgqFCoQKggqDCokKggqJCogKfwqACoYKfwqGCoUKgAqBCocKgAqHCoYKgQqCCogKgQqICocKhAqFCosKhAqLCooKiAqJCo8KiAqPCo4KhQqGCowKhQqMCosKhgqHCo0KhgqNCowKhwqICo4KhwqOCo0KigqLCpEKigqRCpAKjgqPCpUKjgqVCpQKiwqMCpIKiwqSCpEKjAqNCpMKjAqTCpIKjQqOCpQKjQqUCpMKKAspC6wCKAusAqsCNgsnC7ACNguwAq8CKQs1C60CKQutAqwCNQs0C64CNQuuAq0CNAs2C68CNAuvAq4C+wpHCzUO+wo1DpkKRwsrCzQORws0DjUO+Qr6CpgK+QqYCjIOHwv3CpoKHwuaCjMO+gr7CpkK+gqZCpgK9wr4CpsK9wqbCpoKvw2fCp4Kvw2eCsANwA2eCqEKwA2hCsENAQsMCwQLAQsECwMLyQ08DZ8KyQ2fCr8N3wrgCuYK3wrmCuUKwQ2hCqIKwQ2iCsMNqAqqCv0KqAr9CgALAwuoCgALAwsACwEL5grgCuEK5grhCucKxA22CrcKxA23CsUNNwpyCq0KNwqtCjUKeAquCq0KeAqtCnIKfgqvCq4KfgquCngKhAqwCq8KhAqvCn4KigqxCrAKigqwCoQKkAqyCrEKkAqxCooK8gi+Cr0K8gi9CuwILQ0vDa8ILQ2vCHcIpAjPCL8KpAi/CqMIPQ0vDbAIPQ2wCMAKPQ0xDdsIPQ3bCNMIwQrCCr8KwQq/Cs8IvQrCCsEKvQrBCuwIqgi6CMUIqgjFCLQIrQjRCLgIrQi4CKwIjAiRCI0IjAiNCIgIrwjTCNIIrwjSCK4ItQjGCMcItQjHCLYIiQiOCI8IiQiPCIoIsQjCCMMIsQjDCLIIqwi5CLoIqwi6CKoIiAiNCI4IiAiOCIkIrgjSCNEIrgjRCK0ItgjHCL4Itgi+CLcIsgjDCMYIsgjGCLUItAjFCMQItAjECLMIkQiMCLcIkQi3CL4IrAi4CLkIrAi5CKsIswjECMIIswjCCLEIigiPCJAIigiQCIsILQrHCsgKLQrICrcKxQ23CsgKxQ3ICsYNWwptAnMCWwpzAl4KeQJjCl4KeQJeCnMCaAp/AoUCaAqFAm0KIwrOCs8KIwrPCiIKygrRCtIKygrSCswK0ArSCtEK0ArRCskKswrNCswKswrMCtIKswrSCtAKswrQCjEKVwrTCtQKVwrUCloKcApfCjsLcAo7CzwLYApwCjwLYAo8C1wKagpvCmEKagphCmYKbAppCm4KbApuCnEKZwpkCmkKZwppCmwKZApnCmIKZApiCl8K0wrWCtUK0wrVCtQKEgvQCskKEgvJChELEgvTClcKEgtXChMLywq0CrUKywq1CisKOAs3C1AKOAtQCtcKUQrYCtkKUQrZClIKUgrZCtoKUgraClMKUwraCtsKUwrbClQKFwtQCkIKFwtCChkLFQszCjUKFQs1ChQLGAvXClAKGAtQChcLFQvHCi0KFQstChYLGQtCCkMKGQtDChYLEAsUCzUKEAs1Cq0K9gofCzMO9gozDpcKpAr2CpcKpAqXCpwKOw2WCp8KOw2fCjwNKwsfA3EGKwtxBjQO+Ar5CjIO+AoyDpsKxwqdCqAKxwqgCsgK8wr0CjgO8wo4DjsOGgsQC60KGgutCq4K7Q0tC/wC7Q38AicG4Q7gDjIL4Q4yC0EL4g7hDkEL4g5BC+MK6g2xCrIK6g2yCusN6Q2wCrEK6Q2xCuoN6A2vCrAK6A2wCukN7g2uCq8K7g2vCugNPQtAC7IKPQuyCpAK5grnCu0K5grtCuwKMQsKAxEDMQsRAzAL5QrmCuwK5QrsCusK6ArpCu8K6ArvCu4KHAvlCusKHAvrCh0L5wroCu4K5wruCu0KRw5BDvEKRw7xCh4LRA5DDvQKRA70CvMKRQ5EDvMKRQ7zCvIKSA6GBhgDSA4YAywLQQ5FDvIKQQ7yCvEKQw5GDvUKQw71CvQKOA43DvsKOA77CvoKPQ45DvcKPQ73Ch8LOw44DvoKOw76CvkKPA47DvkKPA75CvgKPg58Bh8DPg4fAysLOQ48DvgKOQ74CvcKMwsuC8cCMwvHAsgC/gr9CvwK/gr8CqsKCgkCCwYLCgkGCwgJ/woLCSEJ/wohCSIJ/woCCwoJ/woKCQsJSgv8CqkKSgupCkgL5wrhCuIK5wriCugK6AriCuMK6ArjCukKxw3+BfsAxw37AA0JBgsHCwkJBgsJCQgJyA3HDQ0JyA0NCQwJ5g7jDgIL5g4CC/8K5g7/CiIJ5g4iCecO4wpBC0YL4wpGC+kKDQsMCwELDQsBCwoLCgsBCwALCgsACwsL4w7kDgYL4w4GCwILNAoyCg4LNAoOCw8LQQsyCzELQQsxC0YL0woSCxEL0woRC9YK0AoSCxML0AoTCzEKLwoXCxkLLwoZCy4KxwoVCxQLxwoUCywKMAoYCxcLMAoXCy8KMwoVCxYLMwoWC0MKLgoZCxYLLgoWCy0KrAosChQLrAoUCxAL3QqsChAL3QoQCxoL5w0aC64K5w2uCu4N5AocCx0L5AodC+oKQg5HDh4LQg4eC/AKOg49Dh8LOg4fC/YKCgsLCyELCgshCyILCgsiCyMLCgsjCw0LMgsDAwoDMgsKAzELCwv+CiQLCwskCyEL6g4rB00D6g5NAyULQgtJCzQLQgs0CzULxwIuCy8LxwIvC8UC7A4bC94K7A7eCu0OPwtMCyYLPwsmC6sK+wgACf4I+wj+CPUIJQtNAy0DJQstAwkLRgsxCzALRgswC0ULqwomCyQLqwokC/4KSwtCCzULSws1CykLPw4+DisLPw4rC0cLCwsAC/0KCwv9Cv4KKgszC8gCKgvIAksDPgtDCycLPgsnCzYLPQtLCykLPQspCygLSQ5IDiwLSQ4sC0QLqwL8Ai0LqwItCygLSQs+CzYLSQs2CzQLPwtKCy4LPwsuCzML5A4kCyYL5A4mC+kO5Aj1CP4I5Aj+COcIegkeDuIJegniCZkJHwoeCpkJHwqZCeIJJwogCioCJwoqAjMCygrOCiMKygojCtEK0QojCjQK0Qo0CskKDwsRC8kKDwvJCjQKEQsPC1YKEQtWCtYKWQrVCtYKWQrWClYKVQplAmkCVQppAlgKDgs1A2UCDgtlAlUKNQMOCzIKNQMyCmICYgIyCiIKYgIiCkECzwoyAkECzwpBAiIKXg3KDcUKXg3FCgMO+A33DcwK+A3MCs0K9w32DcoK9w3KCswK9g31Dc4K9g3OCsoK9Q30Dc8K9Q3PCs4KKwktCSANKwkgDSwJOgs5CzcLOgs3CzgLQgpQCjcLQgo3C0QKRAo3CzkLRAo5C0YK1Ao7C10K1ApdCloK1Qo8CzsL1Qo7C9QKXAo8C9UKXArVClkKOgvYClEKOgtRCjkLRgo5C1EKRgpRCkgK6gqnCqYK6gqmCuQKQA5CDvAKQA7wCqUKHgvxCjkOHgs5Dj0OCQsIC/gICQv4CCULCAsJCQcLCAsHC/gIKAstC0ALKAtACz0LLgtKC0gLLgtICy8LkgqTCkkLkgpJC0ILMwsqC0wLMwtMCz8L6QpGC0UL6QpFC+8KkQqSCkILkQpCC0sLNw4/DkcLNw5HC/sKlAqVCkMLlApDCz4LkAqRCksLkApLCz0LRg5JDkQLRg5EC/UKkwqUCj4Lkwo+C0kLqwr8CkoLqwpKCz8L6g7uDkwL6g5MCyoL7g7pDiYL7g4mC0wLwg/BD04Lwg9OC00LxA/DDzIIxA8yCC8IxQ/EDy8IxQ8vCCwIxg/FDywIxg8sCCkIxw/GDykIxw8pCCYIyA/BDyEIyA8hCFYIyg/JD2UIyg9lCGgIzQ/MD2ILzQ9iC2YLyQ/OD2IIyQ9iCGUI2w/LD1UI2w9VCCoNzg/MD18Izg9fCGII0Q/QD1II0Q9SCE8IzQ/SD1wIzQ9cCIYI0w/RD08I0w9PCEwI0g/UD1kI0g9ZCFwI1A/ID1YI1A9WCFkI1w/WD0QI1w9ECEEI3A/PDz4I3A8+CCgN2Q/YDzsI2Q87CDgIwg/HDyYIwg8mCCAI2g/ZDzgI2g84CDUIww/aDzUIww81CDIIdQt2C1wLdQtcC1sLcgtzC1kLcgtZC1gLbQtuC1QLbQtUC1MLZwtpC08LZwtPC00Lewt6C2ALewtgC2ELdgt3C10LdgtdC1wLbgtvC1ULbgtVC1QLaQtqC1ALaQtQC08LZgtiC3wLZgt8C4ALgAt7C2ELgAthC2YLQg14C14LQg1eC0ANbwtwC1YLbwtWC1ULagtrC1ELagtRC1ALfQt8C2ILfQtiC2MLQQ1xC1cLQQ1XCz8NawtsC1ILawtSC1ELfgt9C2MLfgtjC2QLeQtoC04LeQtOC18LbAttC1MLbAtTC1ILTQtOC2gLTQtoC2cLfwt+C2QLfwtkC2ULegt5C18LegtfC2ALlAuTC3kLlAt5C3oLjwuQC3YLjwt2C3ULjAuNC3MLjAtzC3ILhwuIC24LhwtuC20LgQuDC2kLgQtpC2cLlQuUC3oLlQt6C3sLkAuRC3cLkAt3C3YLiAuJC28LiAtvC24LgwuEC2oLgwtqC2kLgAt8C5YLgAuWC5oLmguVC3sLmgt7C4ALRA2SC3gLRA14C0INiQuKC3ALiQtwC28LhAuFC2sLhAtrC2oLlwuWC3wLlwt8C30LQw2LC3ELQw1xC0ENhQuGC2wLhQtsC2sLmAuXC30LmAt9C34LkwuCC2gLkwtoC3kLhguHC20LhgttC2wLZwtoC4ILZwuCC4ELmQuYC34LmQt+C38LsguxC5cLsguXC5gLrQucC4ILrQuCC5MLoAuhC4cLoAuHC4YLgQuCC5wLgQucC5sLswuyC5gLswuYC5kLrgutC5MLrguTC5QLqQuqC5ALqQuQC48LpgunC40LpguNC4wLoQuiC4gLoQuIC4cLmwudC4MLmwuDC4ELrwuuC5QLrwuUC5ULqgurC5ELqguRC5ALogujC4kLoguJC4gLnQueC4QLnQuEC4MLmguWC7ALmguwC7QLtAuvC5ULtAuVC5oLRg2sC5ILRg2SC0QNowukC4oLowuKC4kLngufC4ULnguFC4QLsQuwC5YLsQuWC5cLRQ2lC4sLRQ2LC0MNnwugC4YLnwuGC4ULtQu3C50LtQudC5sLyQvIC64LyQuuC68LxAvFC6sLxAurC6oLvAu9C6MLvAujC6ILtwu4C54LtwueC50LtAuwC8oLtAvKC84LzgvJC68LzguvC7QLSA3GC6wLSA2sC0YNvQu+C6QLvQukC6MLuAu5C58LuAufC54LywvKC7ALywuwC7ELRw2/C6ULRw2lC0UNuQu6C6ALuQugC58LzAvLC7ELzAuxC7ILxwu2C5wLxwucC60Lugu7C6ELuguhC6ALmwucC7YLmwu2C7ULzQvMC7ILzQuyC7MLyAvHC60LyAutC64LwwvEC6oLwwuqC6kLwAvBC6cLwAunC6YLuwu8C6ILuwuiC6ELtQu2C9ALtQvQC88L5wvmC8wL5wvMC80L4gvhC8cL4gvHC8gL3QveC8QL3QvEC8ML2gvbC8EL2gvBC8AL1QvWC7wL1Qu8C7sLzwvRC7cLzwu3C7UL4wviC8gL4wvIC8kL3gvfC8UL3gvFC8QL1gvXC70L1gu9C7wL0QvSC7gL0Qu4C7cLzgvKC+QLzgvkC+gL6AvjC8kL6AvJC84LSg3gC8YLSg3GC0gN1wvYC74L1wu+C70L0gvTC7kL0gu5C7gL5QvkC8oL5QvKC8sLSQ3ZC78LSQ2/C0cN0wvUC7oL0wu6C7kL5gvlC8sL5gvLC8wL4QvQC7YL4Qu2C8cL1AvVC7sL1Au7C7oL7QvuC9QL7QvUC9ML1AvuC/oL1Av6C9UL1Qv6C+8L1QvvC9YL1wvwC/cL1wv3C9gLAQwADOYLAQzmC+cLSQ1LDfILSQ3yC9kL2gvzC/QL2gv0C9sL3Qv2C/EL3QvxC94L6QvrC9EL6QvRC88L3gvxC/gL3gv4C98L4QviC/sL4Qv7C/wL7wvwC9cL7wvXC9YL5gsADOoL5gvqC+UL6AvkC/4L6Av+CwIM5QvqC/4L5Qv+C+QLTA35C+ALTA3gC0oN6AsCDOwL6AvsC+ML4wvsC/sL4wv7C+IL4Qv8C/8L4Qv/C9AL6QvPC9AL6QvQC/8L0QvrC/0L0Qv9C9IL0gv9C+0L0gvtC9ML2QvyC/ML2QvzC9oLwAu/C9kLwAvZC9oLpgulC78Lpgu/C8ALpQumC4wLpQuMC4sL7Qv9CxcM7QsXDAcMAgz+CxgMAgwYDBwM7AsCDBwM7AscDAYMTA34CxIMTA0SDE4N8Qv2CxAM8QsQDAsM/Av7CxUM/AsVDBYM9wvwCwoM9wsKDBEM6wvpCwMM6wsDDAUM+wvsCwYM+wsGDBUMSw33CxEMSw0RDE0N7gvtCwcM7gsHDAgM/QvrCwUM/QsFDBcM/wv8CxYM/wsWDBkM6gsADBoM6gsaDAQM9AvzCw0M9AsNDA4M+gvuCwgM+gsIDBQMAAwBDBsMAAwbDBoM/gvqCwQM/gsEDBgM+AvxCwsM+AsLDBIM7wv6CxQM7wsUDAkM6Qv/CxkM6QsZDAMM8wvyCwwM8wsMDA0M8AvvCwkM8AsJDAoMTQ0RDCsMTQ0rDE8NCAwHDCEMCAwhDCIMFgwVDC8MFgwvDDAMGgwbDDUMGgw1DDQMBAwaDDQMBAw0DB4MDgwNDCcMDgwnDCgMFAwIDCIMFAwiDC4MAwwZDDMMAwwzDB0MGAwEDB4MGAweDDIMEgwLDCUMEgwlDCwMCQwUDC4MCQwuDCMMHAwYDDIMHAwyDDYMBgwcDDYMBgw2DCAMDQwMDCYMDQwmDCcMCgwJDCMMCgwjDCQMFwwFDB8MFwwfDDEMFQwGDCAMFQwgDC8MTg0SDCwMTg0sDFANCwwQDCoMCwwqDCUMEQwKDCQMEQwkDCsMBQwDDB0MBQwdDB8MBwwXDDEMBwwxDCEMGQwWDDAMGQwwDDMMHgw0DE4MHgxODDgMKAwnDEEMKAxBDEIMLgwiDDwMLgw8DEgMHQwzDE0MHQxNDDcMMgweDDgMMgw4DEwMLAwlDD8MLAw/DEYMIwwuDEgMIwxIDD0MNgwyDEwMNgxMDFAMIAw2DFAMIAxQDDoMJwwmDEAMJwxADEEMJAwjDD0MJAw9DD4MMQwfDDkMMQw5DEsMLwwgDDoMLww6DEkMUA0sDEYMUA1GDFINJQwqDEQMJQxEDD8MKwwkDD4MKww+DEUMHwwdDDcMHww3DDkMIQwxDEsMIQxLDDsMMwwwDEoMMwxKDE0MTw0rDEUMTw1FDFENIgwhDDsMIgw7DDwMMAwvDEkMMAxJDEoMNAw1DE8MNAxPDE4MBA5RDHQMBA50DHUMZAxwDFUMZAxVDGEMbAxVDQoObAwKDlkMCQ4IDlMNCQ5TDVQNcQxyDFMMcQxTDFQMVA1qDFsMVA1bDAkOVAwFDnYMVAx2DHEMUQxSDHMMUQxzDHQMWgxdDGgMWgxoDGsMCA5YDG0MCA5tDFMNDQ4LDlYNDQ5WDVgNVwxfDGYMVwxmDG4MWQxaDGsMWQxrDGwMBQ5WDG8MBQ5vDHYMXwxeDGcMXwxnDGYMeAxtDFgMeAxYDAcOYgxXDG4MYgxuDGMMYQwEDnUMYQx1DGQMWA1oDF0MWA1dDA0OBw4GDncMBw53DHgMYwxvDFYMYwxWDGIMXgwMDlcNXgxXDWcMZQxpDFwMZQxcDGAMcAx3DAYOcAwGDlUMVQ1lDGAMVQ1gDAoOUgxTDHIMUgxyDHMMDA5cDGkMDA5pDFcNWA1WDTkMWA05DDcMRQw+DHcMRQx3DHAMdgxvDEYMdgxGDD8MSQw6DFUNSQxVDWwMVg1qDEsMVg1LDDkMUg1GDG8MUg1vDGMMeAx3DD4MeAw+DD0McQx2DD8McQw/DEQMOgxQDGUMOgxlDFUNUAxMDGkMUAxpDGUMZAx1DEAMZAxADFENPQxIDG0MPQxtDHgMdQx0DEEMdQxBDEAMVw1pDEwMVw1MDDgMNwxNDGgMNwxoDFgNRAxDDHIMRAxyDHEMUw1tDEgMUw1IDDwMdAxzDEIMdAxCDEEMZwxXDTgMZww4DE4M8Qi9Cr4K8Qi+ChQJwg3GDcgKwg3ICqAKnQrHCiwKnQosCtwK3AjCCr0K3Ai9CvEIwgrcCMAKwgrACr8KvwrACrAIvwqwCKMIeAhrCKMIeAijCLAIBQ39DEAIBQ1ACEMIPwhCCEMIPwhDCEAI5AzlDEII5AxCCD8I1w/PD1cL1w9XC1gLWAtXC3ELWAtxC3ILcgtxC4sLcguLC4wLfAx9DFQKfAxUCtsKewx6DG4KewxuCmEKmQx7DGEKmQxhCm8KegyaDHEKegxxCm4KfgybDE8KfgxPCk4KlAyTDIkKlAyJCoMKjwyQDCcLjwwnC0MLlQyUDIMKlQyDCn0KkAy7BLACkAywAicLQwuVCpEMQwuRDI8MlgyVDH0Klgx9CncKmAyXDEEKmAxBCkAKkgyRDJUKkgyVCo8KlwyWDHcKlwx3CkEKkwySDI8KkwyPCokKhgyHDJYMhgyWDJcMiwyMDJEMiwyRDJIMhQyGDJcMhQyXDJgMigyLDJIMigySDJMMiQyKDJMMiQyTDJQMiAyJDJQMiAyUDJUMjgyNDJAMjgyQDI8MhwyIDJUMhwyVDJYMjwyRDIwMjwyMDI4MjQy2BLsEjQy7BJAMhAyDDIoMhAyKDIkMgwyCDIsMgwyLDIoMggyBDIwMggyMDIsMjgyMDIEMjgyBDH8MfwyADI0MfwyNDI4MnwygDH0Mnwx9DHwMngydDHoMngx6DHsMnQycDJoMnQyaDHoMTgpUCn0MTgp9DH4MoQyiDJsMoQybDH4MmAybDKIMmAyiDIUMfgx9DKAMfgygDKEMmAxACk8KmAxPCpsMbQqFAs8EbQrPBKMMmQxvCm0KmQxtCqMMpQzSBKkEpQypBIAMfwyBDKYMfwymDKQMpAylDIAMpAyADH8MqAynDIIMqAyCDIMMpwymDIEMpwyBDIIMrAyrDKYMrAymDKcMpAymDKsMpAyrDKkMqQyqDKUMqQylDKQMrQx8DNsKrQzbCq4MrgzbCtoKrgzaCq8MrwzaCtkKrwzZCrAMsAzZCtgKsAzYCrEMsQzYCjoLsQw6C7IMsgw6CzgLsgw4C7MMsww4C9cKswzXCrQMtQwTC1cKtQxXCrQMtQwYCzAKtQwwCrYMtwyzCjEKtwwxCrYMtwy0CssKtwzLCrgM+Q34Dc0K+Q3NCrgMJgFBBRENJgERDTUJEg00CTUJEg01CRENuwyXCSUKuwwlCroMIA59CZcJIA6XCbsMvQzBCZwJvQycCbwMvgzCCcEJvgzBCb0Mvwz0CcIJvwzCCb4MvwzyCbUJvwy1CcAMwQzECcMJwQzDCcAMwgzFCcQJwgzECcEMwwwKCsUJwwzFCcIMxAwHCroJxAy6CcUMxgy5CbwJxgy8CcUMxwy2CbkJxwy5CcYMyAzwCbYJyAy2CccMyAzxCbEJyAyxCckMygywCbMJygyzCckMygyuCZoJygyaCcsMIQ55CYMJIQ6DCcwMzAyDCRUKzAwVCs0MJgk0CRINJgkSDQ8NJgkPDRUNJgkVDVwJ2AyfDHwM2Ax8DK0MmgytDK4MmgyuDHEKcQquDK8McQqvDGwKbAqvDLAMbAqwDGcKZwqwDLEMZwqxDGIKYgqxDLIMYgqyDF0KXQqyDLMMXQqzDFoKWgqzDLQMWgq0DFcKGAu1DLQMGAu0DNcKEwu1DLYMEwu2DDEKtAq3DLYMtAq2DDAKswq3DLgMswq4DM0KJQkkCXcJJQl3CVkJXQ06DVwJXQ1cCRUNXQ0TDV0JXQ1dCToNhAm7DLoMhAm6DCEKcgkgDrsMcgm7DIQJrwm9DLwMrwm8DJsJsgm+DL0Msgm9DK8J8gm/DL4M8gm+DLIJ9Am/DMAM9AnADMMJuAnBDMAMuAnADLUJuwnCDMEMuwnBDLgJCArDDMIMCArCDLsJCQrEDMUMCQrFDLwJtwnGDMUMtwnFDLoJtAnHDMYMtAnGDLcJ8QnIDMcM8QnHDLQJ8AnIDMkM8AnJDLMJrgnKDMkMrgnJDLEJsAnKDMsMsAnLDJ8JeAkhDswMeAnMDIIJggnMDM0MggnNDBQKFA1eCV0JFA1dCRMN2w3ODM8M2w3PDNoN2g3PDNAM2g3QDNkN2Q3QDNEM2Q3RDNgN1w3SDNMM1w3TDNYN1g3TDNQM1g3UDLgKuArUDNUMuArVDA4ODg7VDNYMDg7WDNwN3A3WDNcM3A3XDA8OnAzYDK0MnAytDJoMnwzYDNkMnwzZDHkMIggjCNoMIgjaDNsMJgjcDNsMJgjbDCAIKQjdDNwMKQjcDCYILAjeDN0MLAjdDCkILwjfDN4MLwjeDCwIMgjgDN8MMgjfDC8INQjhDOAMNQjgDDIIOAjiDOEMOAjhDDUIOwjjDOIMOwjiDDgIKA1ZDeMMKA3jDDsIRAjmDOUMRAjlDEEITwjpDOgMTwjoDEwIUgjqDOkMUgjpDE8IKg1aDeoMKg3qDFIIVwjsDNoMVwjaDCMIWgjtDOwMWgjsDFcIXQjuDO0MXQjtDFoIhAjzDO4MhAjuDF0IYwjwDO8MYwjvDGAIZgjxDPAMZgjwDGMIaQjyDPEMaQjxDGYIYAjvDPMMYAjzDIQIPghBCOUMPgjlDOQMegh9CAoNeggKDQwNcwhyCPgMcwj4DPkMcAhvCAINcAgCDQQNbAhrCAUNbAgFDQANfAh7CPcMfAj3DA0NgQiCCAcNgQgHDQkNggiDCPQMggj0DAcNLgj4DA0NLggNDSsIdQh0CPoMdQj6DPsMXgj2DAYNXggGDYUIdgh1CPsMdgj7DPwMawh4CP0Mawj9DAUNLQ13CP4MLQ3+DFsNgAiBCAkNgAgJDQgNewh5CAsNewgLDfcMeQh6CAwNeQgMDQsNhQgGDQgNhQgIDWEIfgh/CPYMfgj2DPUMdAhzCPkMdAj5DPoMTQgCDQENTQgBDUoIfQh+CPUMfQj1DAoNLA1wCAQNLA0EDVwNdwh2CPwMdwj8DP4MPwhACCYNPwgmDScNEA0tCV4JEA1eCRQNIA0tCRANIA0QDWQNGA0ZDRYNGA0WDRcNPg00De0IPg3tCM4IvQi8CBsNvQgbDRoNMA0+Dc4IMA3OCMMKvQjgCN8IvQjfCLwIWwkUDRMNWwkTDVoJpAC9CBoNpAAaDUoFpADJAOAIpADgCL0IGQ0wDcMKGQ3DChYNWwlICW8JWwlvCTEJ/w2nDcsN/w3LDQIO1wwHCfQA1wz0AAUF1gwGCQcJ1gwHCdcM1QwWCgYJ1QwGCdYMFgrVDNQMFgrUDBcKRQljDSMNRQkjDXAJYA1xCXAJYA1wCSMNYQ0xCW8JYQ1vCWINQQlGCV8JQQlfCUUJPQlCCUYJPQlGCUEJOQk+CUIJOQlCCT0JPgk5CSQJPgkkCToJJAklCTYJJAk2CToJNAkmCScJNAknCSENgQmCCRQKgQkUCoAJOgk2CTcJOgk3CTsJKQEuATsJKQE7CTcJ5Aw/CCcN5AwnDVkN6wxUCCkN6wwpDVoNVAhTCCsNVAgrDSkNAw1cDSsNAw0rDVMI/QxbDSYN/QwmDUAIqQguDSwNqQgsDXEI8QgzDTEN8QgxDdwIFAk1DTMNFAkzDfEIKwksCTcNKwk3DTgNLAndCDINLAkyDTcNFwrUDNMMFwrTDBgK4gggDWQN4ghkDWsNKQlcCToNKQk6DTgNwg2gCjwNwg08DckNeAiwCC8NeAgvDS0N0wivCC8N0wgvDT0NwArcCDENwAoxDT0NzA3/DRkNzA0ZDRgNnQo7DTwNnQo8DaAKqAjLDacNqAinDacI0A/bDyoN0A8qDVII2A/cDygN2A8oDTsIdwtCDUANdwtADV0LcAtBDT8NcAs/DVYLkQtEDUINkQtCDXcLigtDDUENigtBDXALqwtGDUQNqwtEDZELpAtFDUMNpAtDDYoLxQtIDUYNxQtGDasLvgtHDUUNvgtFDaQL3wtKDUgN3wtIDcUL2AtJDUcN2AtHDb4L2Av3C0sN2AtLDUkN+AtMDUoN+AtKDd8L+QtMDU4N+QtODRMM8gtLDU0N8gtNDQwMDAxNDU8NDAxPDSYMEwxODVANEwxQDS0MLQxQDVINLQxSDUcMJgxPDVENJgxRDUAMZgxnDE4MZgxODE8MbAxrDEoMbAxKDEkMVA1TDTwMVA08DDsMUQ1FDHAMUQ1wDGQMcwxyDEMMcwxDDEIMbgxmDE8MbgxPDEcMYwxuDEcMYwxHDFINGArTDNIMGArSDBkKPgjkDFkNPghZDSgNVQjrDFoNVQhaDSoNeAgtDVsNeAhbDf0McQgsDVwNcQhcDQMNqw12Da0Fqw2tBd4FsA2nDf8NsA3/DcwNOQ0wCUkJOQ1JCVoJIQ0nCSgJIQ0oCTIJMAk5DVkJMAlZCXcJJA1jDUUJJA1FCV8Jkw3ODNsNkw3bDRgOYQ1kDRANYQ0QDTEJXwlgCSINXwkiDSQNIAonCiQKIAokCh8KZA1hDSUNZA0lDWsNKAoeCh8KKAofCiQKHgooCroKHgq6CiYKuQolCiYKuQomCroKNgkSDRENNgkRDTcJJQkPDRINJQkSDTYJDw0lCVkJDw1ZCRUNOQ1dDRUNOQ0VDVkJXQ05DVoJXQ1aCRMNuwjdCOIIuwjiCNAIMQkQDRQNMQkUDVsJuQy6DCUKuQwlCrkKugy5DGcNugxnDSEKaA0VCiEKaA0hCmcNaQ3NDBUKaQ0VCmgNzQxpDWoNzQxqDRQKFApqDdUNFArVDYAJaw0lDR8Naw0fDR4NEQ4QDrwKEQ68CmYNaw0eDdAIaw3QCOIIxQqVCJsIxQqbCDQN0QwdChkK0QwZCtIMHQrRDNAMHQrQDBwKAw7FCjQNAw40DT4NHArQDM8MHArPDBoKGgrPDM4MGgrODBsKAg4DDj4NAg4+DTANiA1zDaQNiA2kDaMNzgyTDZQNzgyUDRsKkQ2UDZMNkQ2TDZANkA2NDY4NkA2ODZENjQ2KDYsNjQ2LDY4NiA2LDYoNiA2KDYcNcQ1zDYgNcQ2IDYcN+Q24DMsK+Q3LCvoNsQ2ADbYFsQ22BewFgwBKBRoNgwAaDZ0InQgaDRsNnQgbDZcIrw10DXUNrw11DaUN1A3tCJcI1A2XCBsNrA2rDYANrA2ADX8NpQ11DXwNpQ18DakNrg2oDX0Nrg19DYMNqg2sDX8Nqg1/DX4NqA2qDX4NqA1+DX0NrQ2CDYENrQ2BDakNzwr0DTMGzwozBjICrQ2uDYMNrQ2DDYINfw2ADbENfw2xDbINfg1/DbINfg2yDbMNEw5xDYcNEw6HDRQOiw2IDaMNiw2jDaINFA6HDYoNFA6KDRUOFQ6KDY0NFQ6NDRYO0g3OCO0I0g3tCNQNzgjSDdANzgjQDcMKFg6NDZANFg6QDRcOFw6QDZMNFw6TDRgOnw0eCR0Jnw0dCaANoA0dCRwJoA0cCZkNEgmSDRgJEgkYCREJEwmPDZINEwmSDRIJNQ2MDY8NNQ2PDRMJjA01DRQJjA0UCYkNiQ0UCb4KiQ2+CoYNhg2+CvIIhg3yCB0NoQ02DR4JoQ0eCZ8NDQn7AMsFDQnLBZcNDAkNCZcNDAmXDZgNAgkDCZoNAgmaDZUNBQkECZsNBQmbDZYNBAkCCZUNBAmVDZsNAwkMCZgNAwmYDZoNHAkZCZwNHAmcDZkNGQkaCZ0NGQmdDZwNGgkbCZ4NGgmeDZ0NNg2hDaINNg2iDR8JHwmiDaMNHwmjDcYKxgqjDaQNxgqkDSoKpginCKcNpginDbANcw1yDaYNcw2mDaQNhA2vDaUNhA2lDYUNdw12DasNdw2rDawNhQ2lDakNhQ2pDYENeg15DagNeg2oDa4NeA13DawNeA2sDaoNeQ14DaoNeQ2qDagNew2tDakNew2pDXwNew16Da4New2uDa0NfQ1+DbMNfQ2zDbQNzg0WDcMKzg3DCtANzQ0XDRYNzQ0WDc4NDg0XDc0NDg3NDWwNDg1sDW0NDg1tDW8Nrw1lDW4Nrw1uDXQNgw19DbQNgw20DbUNgg2DDbUNgg21DbYNgg22DbcNgg23DYENgQ23DbgNgQ24DYUN+w24DbcN+w23DfoNpg0pCioKpg0qCqQNCgkICbsNCgm7DbkNCAkJCbwNCAm8DbsNIAkhCb4NIAm+Db0NBQkbCb4NBQm+DboNGQnDDb0NGQm9DRoJCQkIC8gNCQnIDbwNHgm/DcANHgnADR0JHQnADcENHQnBDRwJNg3JDb8NNg2/DR4JHAnBDcMNHAnDDRkJKQrEDcUNKQrFDSoKKgrFDcYNKgrGDcYKCQstA/4FCQv+BccNCAsJC8cNCAvHDcgNHwnGCsYNHwnGDcINHwnCDckNHwnJDTYNxA0rCrUKxA21CrYKtQ20DfcNtQ33DfgNqAguDV4NqAheDcsNLg2pCMoNLg3KDV4NGQ3/DQIOGQ0CDjANlwjtCDQNlwg0DZsIcQ1wDXINcQ1yDXMNvApuDWUNvAplDWYNbA3NDdAIbA3QCB4Nag1pDXQNag10DW4NdA1pDWgNdA1oDXUNzg27CNAIzg3QCM0NuwjODdANuwjQDc8NdQ1oDWcNdQ1nDXwNfA1nDbkMfA25DHsNMg3dCLsIMg27CM8New25DLkKew25CnoNzw3QDdINzw3SDdENugp5DXoNugp6DbkKMg3PDdENMg3RDeEI0w3eCOEI0w3hCNENvAjfCN4IvAjeCNMN0w3RDdIN0w3SDdQN1A0bDbwI1A28CNMNKAp4DXkNKAp5DboKJAp3DXgNJAp4DSgKdw0kCicKdw0nCnYNEA4ZDtUNEA7VDbwK0gzXDdgN0gzYDdEM4A7dDRUG4A4VBiEH7A3tDd0N7A3dDd4N6w3sDd4N6w3eDd8N5Q7gDd8N5Q7fDeIO6A7hDeAN6A7gDeUO6w7iDeEN6w7hDegO7w7jDeIN7w7iDesO7A7kDeMN7A7jDe8O5w3kDeUN5w3lDeYN4A3qDesN4A3rDd8N3Q3tDScG3Q0nBhUG4w3uDegN4w3oDeIN5A3nDe4N5A3uDeMNQAstC+0NQAvtDewN4Q3pDeoN4Q3qDeAN4g3oDekN4g3pDeENsgpAC+wNsgrsDesNGgvnDeYNGgvmDd0K1Q1qDW4N1Q1uDbwK8Q3yDfAN8Q3wDe8Nrw2EDfENrw3xDWUN7w1mDWUN7w1lDfENEQ5mDe8NEQ7vDRsO8Q2EDfMN8Q3zDfIN8w2EDYUN8w2FDbgNtA2zDfYNtA32DfcNsw2yDfUNsw31DfYNsg2xDfQNsg30DfUNtg21DfgNtg34DfkNtg35DfoNtg36DbcNKwr7DfoNKwr6DcsKcA3+Df0NcA39DXINAA4cDV8NAA5fDQEO+w38DfMN+w3zDbgNAQ5fDdgIAQ7YCBgN+w0pCqYN+w2mDfwNDg1vDQAODg0ADgEOGA0XDQ4NGA0ODQEO/A2mDXIN/A1yDf0NKwrEDSkKKwopCvsN8g3zDfwN8g38Df0Nyw1eDQMOyw0DDgIO/Q3+DfAN/Q3wDfINHA0dDfIIHA3yCF8N7AjYCF8N7AhfDfII2AjsCMEK2AjBCsQKxArBCs8IxArPCNcIpAilCNcIpAjXCM8IpQikCGwIpQhsCG0IAA3/DG0IAA1tCGwI/wwADUYI/wxGCEcIRQhICEcIRQhHCEYI5gznDEgI5gxICEUIjg2LDaINjg2iDaENjg2hDZ8Njg2fDZENkQ2fDaANkQ2gDZQNmQ0bCpQNmQ2UDaANnA0aChsKnA0bCpkNnQ0cChoKnQ0aCpwNng0dChwKng0cCp0NawxoDE0MawxNDEoMQgxDDCkMQgwpDCgMKAwpDA8MKAwPDA4M9Qv0Cw4M9QsODA8M3AvbC/QL3Av0C/UL2wvcC8IL2wvCC8ELwQvCC6gLwQuoC6cLpwuoC44LpwuOC40LjQuOC3QLjQt0C3MLcwt0C1oLcwtaC1kL1Q/WD1kL1Q9ZC1oL5wzmDEQI5wxECEkIHQqeDZYNHQqWDRkKmw0YChkKmw0ZCpYNlQ0XChgKlQ0YCpsNmg0WChcKmg0XCpUNFgqaDZgNFgqYDQYJBgmYDZcNBgmXDQcJAQkPDksGAQlLBu0AOwxLDGoMOwxqDFQNQwxEDCoMQwwqDCkMNQwtDEcMNQxHDE8MxArMDRgNxAoYDdgIzA3ECtcIzA3XCLANpQimCLANpQiwDdcIpgilCG0IpghtCG4Iyg2QCJUIyg2VCMUKqQiLCJAIqQiQCMoNcQiDCIsIcQiLCKkICw5bDGoMCw5qDFYNDQ5dDFoMDQ5aDAsOCw5aDFkMCw5ZDFsMWwxZDAoOWwwKDgkOCQ4KDmAMCQ5gDAgOCA5gDFwMCA5cDFgMDA4HDlgMDA5YDFwMBw4MDl4MBw5eDAYOXwxVDAYOXwwGDl4MVwxhDFUMVwxVDF8MYgwEDmEMYgxhDFcMBA5iDFYMBA5WDFEMUQxWDAUOUQwFDlIMVAxTDFIMVAxSDAUOKQwqDBAMKQwQDA8M9gv1Cw8M9gsPDBAM9Qv2C90L9QvdC9wLwwvCC9wLwwvcC90LwgvDC6kLwgupC6gLqAupC48LqAuPC44LdQt0C44LdQuOC48LWwtaC3QLWwt0C3UL0w/VD1oL0w9aC1sL6AznDEkI6AxJCEwI5wzoDEsI5wxLCEgISAhLCEoISAhKCEcIAQ3/DEcIAQ1HCEoI/wwBDW4I/wxuCG0IAw30DIMIAw2DCHEI9AwDDVMI9AxTCGoIVAhpCGoIVAhqCFMI6wzyDGkI6wxpCFQI8gzrDFUI8gxVCGgIyg/LD14Lyg9eC2ULeAt/C2ULeAtlC14LkguZC38Lkgt/C3gLmQuSC6wLmQusC7MLxgvNC7MLxguzC6wLzQvGC+ALzQvgC+cL5wvgC/kL5wv5CwEMEwwbDAEMEwwBDPkLGwwTDC0MGwwtDDUMcA1xDRMOcA0TDhIO7w3wDRoO7w0aDhsO/g0cDhoO/g0aDvAN/g1wDRIO/g0SDhwOGQ58CYAJGQ6ACdUNfgmBCYAJfgmACXwJfwmjCaAJfwmgCXMJygltCW4JygluCc4Jgwl5CXIJgwlyCYQJJQ5tCWwJJQ5sCSYOzwmhCR0OzwkdDmwJIg5/CX4JIg5+CSMO6QkfDh4O6QkeDuMJngnjCR4OngkeDnoJvAycCX0JvAx9CSAOywyaCXkJywx5CSEOmwm8DCAOmwkgDnIJnwnLDCEOnwkhDngJfgl/CXMJfglzCYEJqQnJCdkJqQnZCasJ7gn1CckJ7gnJCakJ9QnuCacJ9QmnCcgJpQnHCcgJpQnICacJowmiCccJownHCaUJfwkiDqIJfwmiCaMJGQ5hDWINGQ5iDXwJfgl8CWINfgliDSMOYQ0ZDhAOYQ0QDiUNJQ0QDhEOJQ0RDh8NHw0RDhsOHw0bDm0NbQ0bDhoObQ0aDm8Nbw0aDhwObw0cDgAOEg4cDQAOEg4ADhwOHA0SDhMOHA0TDh0NagFuCSQOagEkDmEGbQklDiQObQkkDm4JbAkdDicObAknDiYOJA0lDiYOJA0mDmMN2QkvDi0O2QktDv8J9gnNCSoO9gkqDi4OMA4nDh0OMA4dDjEOzAn2CS4OzAkuDikOoQnLCSgOoQkoDisOHQ6hCSsOHQ4rDjEOywnMCSkOywkpDigO2QnJCSoO2QkqDi8O/wktDiwO/wksDg4KIw4wDjEOIw4xDiIOYg1vCXEJYg1xCWANYg1gDTAOYg0wDiMOJw4wDmANJw5gDSMNDgoGCq0JDgqtCf8JqwnZCf8Jqwn/Ca0JFA6GDR0NFA4dDRMOFQ6JDYYNFQ6GDRQOFg6MDYkNFg6JDRUOFw6PDYwNFw6MDRYOGA6SDY8NGA6PDRcO2w0YCZIN2w2SDRgOGAnbDdoNGAnaDRUJFQnaDdkNFQnZDRYJFgnZDdgNFgnYDRcJ1w39CBcJ1w0XCdgN/QjXDdYN/QjWDfwI/AjWDbgK/Ai4CvoI+gi4Cg4O+ggODvsI+wgODtwN+wjcDQAJAAncDQ8OAAkPDgEJ9Ar1CjcO9Ao3DjgO8grzCjsO8go7DjwOLAsYA3wGLAt8Bj4O8QryCjwO8Qo8DjkO8AoeCz0O8Ao9DjoORAssCz4ORAs+Dj8O9QpECz8O9Qo/DjcOpAo2DjoOpAo6DvYKOg42DqUKOg6lCvAKGwvfCuUKGwvlChwL3gobCxwL3gocC+QK5w4iCUoO5w5KDvAOTQ5MDg0LTQ4NCyMLDAsNC0wODAtMDksOSw5MDlAOSw5QDk8O8A5KDk4O8A5ODvEOUQ5QDkwOUQ5MDk0OTw5QDlQOTw5UDlMO8Q5ODlIO8Q5SDvIOVQ5UDlAOVQ5QDlEO5g3lDVkO5g1ZDloO7Q7eClgO7Q5YDvMOrArdClcOrApXDlYOWg5XDt0KWg7dCuYNrApWDtwKrArcCiwKpgpYDt4KpgreCuQKoQpSDk4OoQpODqIKSg4gCaIKSg6iCk4OUw6jCgULUw4FC08ODAtLDiALDAsgCwQLIAtLDk8OIAtPDgULIAlKDiIJIAkiCSEJngpbDlIOngpSDqEKlgpbDp4KlgqeCp8KtA+qD6QKtA+kCpwKqQ+rD6YKqQ+mCqcKtQ+sD5YKtQ+WCjsNmA+XD2YOmA9mDmEOtw+uD50Ktw+dCtwKuA+vD1cOuA9XDloOng+dD3EOng9xDmgOnA+fD28OnA9vDnAOuw+xD1QOuw9UDlUOrA+5D1sOrA9bDpYKpA+jD2kOpA9pDl8Omg+lD2wOmg9sDmQOow+gD2oOow9qDmkOqw+zD1gOqw9YDqYKpQ+bD20OpQ9tDmwOpw+eD2gOpw9oDvQOog+YD2EOog9hDmcOqg+2DzYOqg82DqQKlg+ZD14Olg9eDmUOqA+mD24OqA9uDvUOgQ6ADmoOgQ5qDmsOeg50Dl4Oeg5eDmQOcg6HDnEOcg5xDlwOcA5vDoUOcA6FDoYOaQ5qDoAOaQ6ADn8Oew5yDlwOew5cDmUOZw5hDncOZw53Dn0OZA5sDoIOZA6CDnoO9A5oDn4O9A5+DvYOdg58DmYOdg5mDmAOeQ54DmIOeQ5iDmMOeA6EDm4OeA5uDmIObA5tDoMObA6DDoIOYQ5mDnwOYQ58DncOZQ5eDnQOZQ50DnsOXw5pDn8OXw5/DnUO9Q5uDoQO9Q6EDvcOcw52DmAOcw5gDl0OaA5xDocOaA6HDn4Ohg6DDm0Ohg5tDnAOdQ5/DpUOdQ6VDosO9w6EDpoO9w6aDvkOiQ6MDnYOiQ52DnMOfg6HDp0Ofg6dDpQOnA6ZDoMOnA6DDoYOlw6WDoAOlw6ADoEOkA6KDnQOkA50DnoOiA6dDocOiA6HDnIOhg6FDpsOhg6bDpwOfw6ADpYOfw6WDpUOkQ6IDnIOkQ5yDnsOfQ53Do0OfQ6NDpMOeg6CDpgOeg6YDpAO9g5+DpQO9g6UDvgOjA6SDnwOjA58DnYOjw6ODngOjw54DnkOjg6aDoQOjg6EDngOgg6DDpkOgg6ZDpgOdw58DpIOdw6SDo0Oew50DooOew6KDpEOPA9TD6oOPA+qDvoOWQ9QD68OWQ+vDq4OWA8kD6gOWA+oDqMOXw9ND6AOXw+gDqcOXg9MD6sOXg+rDqEOOw9aD7AOOw+wDvsOUw8gD7MOUw+zDqoOHw9dD7EOHw+xDrIOTA9cD6wOTA+sDqsOSw9YD6MOSw+jDqkOJw9ZD64OJw+uDqYOgw95D7MOgw+zDp4Ohg+DD54Ohg+eDqcOig9/D6gOig+oDqIOiw+AD6QOiw+kDqUOgA+BD7AOgA+wDqQOjg+KD6IOjg+iDp8Oeg+MD68Oeg+vDrIOfg+FD6wOfg+sDq0OfQ+ND6AOfQ+gDqYO2w7TDikP2w4pDz4PzQ7XDiMPzQ4jD8oOHg8rD9kOHg/ZDt8OPg9ID/8OPg//DtsOyw4zD9AOyw7QDswO2A7eDkMP2A5DDyoPQg80D9EOQg/RDt0O0w7SDigP0w4oDykP3g7ZDisP3g4rD0MPPQ8uDwEPPQ8BD9oOPw9CD90OPw/dDtwO/g7WDiIP/g4iD0cPzA7RDjQPzA40D8sO3Q7RDsYO3Q7GDroO3A7dDroO3A66DrsO3w7ZDr4O3w6+DrgO/A7ADtcO/A7XDs0OzQ7UDsMOzQ7DDvwOvA7EDtMOvA7TDtsOvw65Dt4Ovw7eDtgO2g4BD7QO2g60Dr0OwQ7CDtUOwQ7VDtYOyA7HDtAOyA7QDs8OAQ/ODskOAQ/JDrQO2w7/DrYO2w62DrwO1A7VDsIO1A7CDsMOzw7SDsUOzw7FDsgOwA7JDs4OwA7ODtcOAA/fDrgOAA+4DrUO/Q7GDtEO/Q7RDswOtw7BDtYOtw7WDv4OXg+LDpUOXg+VDkwPTA+VDpYOTA+WDlwPlw4lD1wPlw5cD5YO+A48DyUP+A4lD5cOPA/4DpQOPA+UDlMPUw+UDp0OUw+dDiAPiA4mDyAPiA4gD50O3g3dDeAO3g3gDuEO3w3eDeEO3w3hDuIOIgshC+MOIgvjDuYOIgvmDucOIgvnDiMLIQskC+QOIQvkDuMOKgtLAysHKgsrB+oO5A3sDu0O5A3tDuUNBgvkDukOBgvpDgcLJQv4CO4OJQvuDuoO+AgHC+kO+AjpDu4OMgvgDiEHMgshBwMD4grlDuIO4griDuMK4QroDuUO4QrlDuIK4ArrDugO4AroDuEK3wrvDusO3wrrDuAKGwvsDu8OGwvvDt8KIwvnDvAOIwvwDk0OTQ7wDvEOTQ7xDlEOUQ7xDvIOUQ7yDlUO5Q3tDvMO5Q3zDlkOoQ+nD/QOoQ/0DmsOnw+oD/UOnw/1Dm8Oaw70DvYOaw72DoEObw71DvcObw73DoUOhQ73DvkOhQ75DpsOgQ72DvgOgQ74DpcOJQ88D/oOJQ/6Dq0OXQ87D/sOXQ/7DrEOvQ62Dv8OvQ7/DtoOuQ6+DtkOuQ7ZDt4OxA7FDtIOxA7SDtMOzA7QDscOzA7HDv0OkQ5fDyYPkQ4mD4gOXw+RDooOXw+KDk0Peg+EDwUPeg8FDwYPew+FDwcPew8HDwgPfA+HDwoPfA8KDwsPfQ+IDwwPfQ8MDw0Pjw+JDw4Pjw8ODxgPiA+MDxUPiA8VDwwPhw9/DxAPhw8QDwoPhg+NDxYPhg8WDwkPgg97DwgPgg8IDwIPkA+BDxQPkA8UDxkPiQ95DwMPiQ8DDw4Pfg+PDxgPfg8YDw8PhA+QDxkPhA8ZDwUPpg6gDk0Ppg5NDycPkA4nD00PkA5ND4oOJw+QDpgOJw+YDlkPWQ+YDpkOWQ+ZDlAPnA4fD1APnA5QD5kOHw+cDpsOHw+bDl0PpA6wDloPpA5aD1sP+Q47D10P+Q5dD5sO1g7VDjYP1g42DyIPLg8xD84OLg/ODgEPsg6vDlAPsg5QDx8PLQ8eD98OLQ/fDgAPpw6eDiYPpw4mD18PpQ6kDlsPpQ5bD1EPOw/5DpoOOw+aDloPog6oDiQPog4kD1IPjg5bD1oPjg5aD5oOrQ6sDlwPrQ5cDyUPng6zDiAPng4gDyYPjw5RD1sPjw5bD44Onw6iDlIPnw5SDyEPSw+TDo0OSw+NDlgPWA+NDpIOWA+SDiQPjA5SDyQPjA4kD5IOiQ4hD1IPiQ5SD4wOzw7QDjMPzw4zDzIPyg41D9QOyg7UDs0ONQ82D9UONQ/VDtQO2g7/DkgP2g5IDz0PNQ8cDx0PNQ8dDzYP1w7ODjEP1w4xDyMPyg5FDxwPyg4cDzUPRQ/KDiMPRQ8jD1UPVQ8jDzEPVQ8xDxsPLg9KDxsPLg8bDzEPPQ9AD0oPPQ9KDy4PQA89D0gPQA9ID1cPPg9BD1cPPg9XD0gPQQ8+DykPQQ8pDzoPOg8pDygPOg8oDzkPMg8aDzkPMg85DygPMg8oD9IOMg/SDs8OGg8yDzMPGg8zD08Pyw5GD08Pyw5PDzMPRg/LDjQPRg80D04PQg8vD04PQg9ODzQPPw8sDy8PPw8vD0IPNw8qD0MPNw9DDzAPMA9DDysPMA8rDzgPHg9EDzgPHg84DysPLQ9JD0QPLQ9EDx4PVg9HDyIPVg8iD1QPVA8iDzYPVA82Dx0PdQ9GD04PdQ9OD3YPbw9UDx0Pbw8dD20PtQ4XDwIPtQ4CD7cOaQ9PD0YPaQ9GD3UPag8aD08Pag9PD2kPtQ63Dv4OtQ7+DgAPbg9hD2IPbg9iD20PcQ9gD2IPcQ9iD3MPVg9JDy0PVg8tD0cPZQ9jD2EPZQ9hD24PcA9kD2MPcA9jD2UPbA9kD0APbA9AD1cPYw9rD3IPYw9yD2EPAA/+DkcPAA9HDy0PYQ9yD3MPYQ9zD2IPaw93D2cPaw9nD3IPYA9vD20PYA9tD2IPHA9uD20PHA9tDx0PRQ9lD24PRQ9uDxwPVQ9wD2UPVQ9lD0UPZw91D3YPZw92D2YPaA9xD3MPaA9zD2YPZA9sD2sPZA9rD2MPSQ9vD2APSQ9gD0QPRA9gD3EPRA9xDzgPcg9nD2YPcg9mD3MPcA9VDxsPcA8bD0oPLA83D3QPLA90Dy8PaA8wDzgPaA84D3EPdA9oD2YPdA9mD3YPbA94D3cPbA93D2sPLw90D3YPLw92D04PeA9qD2kPeA9pD3cPdw9pD3UPdw91D2cPeA9sD1cPeA9XD0EPZA9wD0oPZA9KD0APGg9qDzoPGg86DzkPag94D0EPag9BDzoPBA8DD3kPBA95D4MPCQ8ED4MPCQ+DD4YPEQ8QD38PEQ9/D4oPEw8SD4APEw+AD4sPEg8UD4EPEg+BD4APFw8RD4oPFw+KD44PBg8VD4wPBg+MD3oPDw8HD4UPDw+FD34PDQ8WD40PDQ+ND30Psg6xDoQPsg6ED3oPqw6sDoUPqw6FD3sPqQ6jDocPqQ6HD3wPpg6uDogPpg6ID30P+g6qDokP+g6JD48Prg6vDowPrg6MD4gPow6oDn8Pow5/D4cPpw6gDo0Ppw6ND4YPoQ6rDnsPoQ57D4IP+w6wDoEP+w6BD5APqg6zDnkPqg55D4kPrQ76Do8PrQ6PD34PsQ77DpAPsQ6QD4QPDw/DDsIODw/CDgcPGA/8DsMOGA/DDg8P/A4YDw4P/A4OD8AOwA4ODwMPwA4DD8kOBA+0DskOBA/JDgMPCQ+9DrQOCQ+0DgQPvQ4JDxYPvQ4WD7YODQ+8DrYODQ+2DhYPvA4NDwwPvA4MD8QOxA4MDxUPxA4VD8UOBg/IDsUOBg/FDhUPyA4GDwUPyA4FD8cOGQ/9DscOGQ/HDgUP/Q4ZDxQP/Q4UD8YOEg+6DsYOEg/GDhQPEw+7DroOEw+6DhIPvw4LDwoPvw4KD7kOuQ4KDxAPuQ4QD74OEQ+4Dr4OEQ++DhAPFw+1DrgOFw+4DhEPtw4CDwgPtw4ID8EOwQ4IDwcPwQ4HD8IOXQ5gDpIPXQ6SD5MPYw5iDpQPYw6UD5EPZQ5cDpUPZQ6VD5YPrQ+2D5cPrQ+XD5gPZA5eDpkPZA6ZD5oPcA5tDpsPcA6bD5wPiQ6LDl4PiQ5eDyEPsA+5D50PsA+dD54PuA+6D58PuA+fD5wPaw5qDqAPaw6gD6EPXA5xDp0PXA6dD5UPsg+9D6MPsg+jD6QPtw++D6UPtw+lD5oPvQ+xD6APvQ+gD6MPIQ9eD6EOIQ+hDp8OYg5uDqYPYg6mD5QPvg+vD5sPvg+bD6UPvw+wD54Pvw+eD6cPvA+tD5gPvA+YD6IPYA5mDpcPYA6XD5IPtQ+uD5kPtQ+ZD5YPwA+zD6YPwA+mD6gPuw+/D6cPuw+nD6EPug/AD6gPug+oD58Pkw+SD6oPkw+qD7QPkQ+UD6sPkQ+rD6kPlg+VD6wPlg+sD7UPmg+ZD64Pmg+uD7cPnA+bD68PnA+vD7gPoQ+gD7EPoQ+xD7sPlQ+dD7kPlQ+5D6wPlA+mD7MPlA+zD6sPkg+XD7YPkg+2D6oPNw8sDz8PNw8/DyoPpQo2DrYPpQq2D60Pgg+OD58Ogg+fDqEOUg5bDrkPUg65D7APWg5ZDroPWg66D7gPowpTDr0Powq9D7IP3ApWDr4P3Aq+D7cPUw5UDrEPUw6xD70Pgg8CDxcPgg8XD44PVg5XDq8PVg6vD74P8g5SDrAP8g6wD78PQA6lCq0PQA6tD7wPOw2dCq4POw2uD7UP8w5YDrMP8w6zD8APVQ7yDr8PVQ6/D7sPWQ7zDsAPWQ7AD7oPdA83DzAPdA8wD2gPSQ9WD1QPSQ9UD28P3A7YDioP3A4qDz8Puw6/DtgOuw7YDtwOvw67DhMPvw4TDwsPiw98DwsPiw8LDxMPfA+LD6UOfA+lDqkOUQ9LD6kOUQ+pDqUOjw6TDksPjw5LD1EPeQ59DpMOeQ6TDo8OfQ55DmMOfQ5jDmcOkQ+iD2cOkQ9nDmMOqQ+8D6IPqQ+iD5EPvA+pD6cKvA+nCkAOQA6nCuoKQA7qCkIOHQtHDkIOHQtCDuoKRw4dC+sKRw7rCkEOQQ7rCuwKQQ7sCkUOiw6JDnMOiw5zDnUOXQ5fDnUOXQ51DnMOkw+kD18Okw9fDl0OtA+yD6QPtA+kD5MPsg+0D5wKsg+cCqMKlwoFC6MKlwqjCpwKMw4gCwULMw4FC5cKmgoECyALmgogCzMOmwoDCwQLmwoEC5oKMg6oCgMLMg4DC5sKmAqqCqgKmAqoCjIOmQqpCqoKmQqqCpgKNQ5IC6kKNQ6pCpkKNA4vC0gLNA5ICzUOcQbFAi8LcQYvCzQORQ7sCu0KRQ7tCkQORA7tCu4KRA7uCkMOQw7uCu8KQw7vCkYORQtJDkYORQtGDu8KSQ5FCzALSQ4wC0gOSA4wCxEDSA4RA4YGIAghCMEPIAjBD8IPUgtTC8MPUgvDD8QPUQtSC8QPUQvED8UPUAtRC8UPUAvFD8YPTwtQC8YPTwvGD8cPXwtOC8EPXwvBD8gPZQtkC8kPZQvJD8oPhghfCMwPhgjMD80PZAtjC84PZAvOD8kPQA1eC8sPQA3LD9sPYwtiC8wPYwvMD84PXAtdC9APXAvQD9EPZgthC9IPZgvSD80PWwtcC9EPWwvRD9MPYQtgC9QPYQvUD9IPYAtfC8gPYAvID9QPWAtZC9YPWAvWD9cPPw1XC88PPw3PD9wPVQtWC9gPVQvYD9kPTQtPC8cPTQvHD8IPVAtVC9kPVAvZD9oPUwtUC9oPUwvaD8MPQQg+CM8PQQjPD9cPXQtADdsPXQvbD9APVgs/DdwPVgvcD9gPSQhECNYPSQjWD9UPTAhJCNUPTAjVD9MPaAhVCMsPaAjLD8oPDw7XDAUFDw4FBUsG+QjjANwA+QjcAPMIDwocAgsCDwoLAgAK6gntAe4B6gnuAesJ/AkBAu8B/AnvAewJ7AHpCe0J7AHtCfAB6QnsAVwG6QlcBh8O6AnrASoC6AkqAiAKdg0nCjMCdg0zAq0FgA2rDd4FgA3eBbYF9A2xDewF9A3sBTMGBwmXDcsFBwnLBfQAgAypBLYEgAy2BI0MAwoIAhkCAwoZAhIKABD7D/YPABD2D/EP3Q8AEPEP3Q/xD+wP4g/dD+wP4g/sD+cP3Q/iD+MP3Q/jD94PABDdD94PABDeDwEQ/A/7DwAQ/A8AEAEQ9w/2D/sP9w/7D/wP8g/xD/YP8g/2D/cP7Q/sD/EP7Q/xD/IP6w/mD+UP6w/lD+oP/g/9DwIQ/g8CEAMQ/Q/8DwEQ/Q8BEAIQ4g/nD+gP4g/oD+MP5w/sD+0P5w/tD+gP9A/5D/oP9A/6D/UP3g/fDwIQ3g8CEAEQ3w/gDwMQ3w8DEAIQ8w/4D/kP8w/5D/QP+A/zD/IP+A/yD/cPAxDgD+EPAxDhDwQQ/Q/4D/cP/Q/3D/wP+A/9D/4P+A/+D/kP6w/qD+8P6w/vD/AP+Q/+D/8P+Q//D/oP6g/pD+4P6g/uD+8P6Q/oD+0P6Q/tD+4P7g/tD/IP7g/yD/MP7w/uD/MP7w/zD/QP7w/0D/UP7w/1D/AP5g/hD+AP5g/gD+UP5Q/gD98P5Q/fD+QP5A/fD94P5A/eD+MP6Q/kD+MP6Q/jD+gP6g/lD+QP6g/kD+kP/g8DEAQQ/g8EEP8PKBAZEB4QKBAeECMQBRAUEBkQBRAZECgQChAPEBQQChAUEAUQBRAGEAsQBRALEAoQKBApEAYQKBAGEAUQJBApECgQJBAoECMQHxAkECMQHxAjEB4QGhAfEB4QGhAeEBkQFRAaEBkQFRAZEBQQExASEA0QExANEA4QJhArECoQJhAqECUQJRAqECkQJRApECQQChALEBAQChAQEA8QDxAQEBUQDxAVEBQQHBAdECIQHBAiECEQBhApECoQBhAqEAcQBxAqECsQBxArEAgQGxAcECEQGxAhECAQIBAfEBoQIBAaEBsQKxAsEAkQKxAJEAgQJRAkEB8QJRAfECAQIBAhECYQIBAmECUQExAYEBcQExAXEBIQIRAiECcQIRAnECYQEhAXEBYQEhAWEBEQERAWEBUQERAVEBAQFhAbEBoQFhAaEBUQFxAcEBsQFxAbEBYQFxAYEB0QFxAdEBwQDhANEAgQDhAIEAkQDRAMEAcQDRAHEAgQDBALEAYQDBAGEAcQERAQEAsQERALEAwQEhAREAwQEhAMEA0QJhAnECwQJhAsECsQLRA+EC4QLhA+ED8QLhA/EC8QLxA/EEAQLxBAEDAQMBBAEEEQMBBBEDEQMRBBEEIQMRBCEDIQMhBCEEMQMhBDEDMQMxBDEEQQMxBEEDQQNBBEEEUQNBBFEDUQNRBFEEYQNRBGEDYQNhBGEEcQNhBHEDcQNxBHEEgQNxBIEDgQOBBIEEkQOBBJEDkQORBJEEoQORBKEDoQOhBKEEsQOhBLEDsQOxBLEEwQOxBMEDwQPBBMEE0QPBBNED0QPRBNEE4Q","kind":"CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoICAgICAgICAgICAgICAgICAgICAgICA==","si":"BAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMCBQMEAgUDBAIFAwQCBQMEAgUDBAIFAwIEBQMCBAUDAgUEAwIFBAMCBQYDAgUGBAMCAQQDAQAEAwIFBAMCBQMEAgUDBAIFAwQCBQMEAgUDAgQFAwIEBQMCBQQDAgUEAwIFBAMCBQQEAwIBAwQCBQMCBAUDAgUEAwIFBgQDAQAEAwIBBAMCAQQDAgEEAwIBBAMCBQQDAgUEAwIMBAMCBQQDAgUEAwIFBAMCDAMEAgUDAgQFAwQCBQMCBAUCAwUEAwQCDAMEAgUDAgQFAwIEBQMCBAUCAwQFAwIEDAMCBAUCAwQFAwIFBAIDBAUDAgQFAgMEDAMCBQQCAwUEAgMFBAIDBQQDAgQFAgMMBAIDBQQDBAIFAwQCBQMEAgUDAgQFAwIFBAMCBQYDBAIFAwQCBQMEAgUDAgQFAwIFBAMCBQQDBAIFAwQCBQMCBAUDAgQFAwIFBAMCBQQDBAIFAwQCBQMCBAUDAgQFAwIFBAMCBQQDBAIFAwQCBQMCBAUDAgQFAwIEBQMCBQQDBAIFAwQCBQMCBAUDAgQFAwIEBQMCBQQDBAIBAwQCAQMCBAEDAgQBAwIEAQIDBAEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwIFAwQCBQMEAgUDBAIFAwQCBQQDAQAEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAMCAQQDAgUEAwIFBAMCAQQDAgEDBAIFAwIEBQMCBQQDAgUEBAMBAAQDAQADBAIBBAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAgEEAwEABAMBAAQDAgEEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQIDBAEDBAIBAwQCAQQAAgEEAAIBBAACAQMEAgEEAAIBBAACAQQDAQAEAwEABAMBAAQAAgEDAgQBAwIEAQMCBAEEAwIFBAMCBQMEAgUDBAIFAwQCBQMEAgUDBAIBAwIEAQQAAgEDBAIBBAMBAAMCBAECAwQBBAACAQQDAQAEAwEABAACAQQAAgEDAgQBBAACAQMEAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBQIGAwIDBQYCAwUEBQMCBgUDAgYFAwIGAgMFBgIDBQQCAwUMAgMFBgIFAwYCBQMGAgUDBgUDBgIFAwYCBQMCBgUDAgYDAgUGAgMFBgIDBQYCAwUGAgMEBQIDBAUCAwUEAgMEBQIDBAECAwQBAgMFBAIDBQQDAgUEAwIFBgMCBQYDBQIGAwUCBgMFAgYCAwUEAgUDBgMFAgYCBQMGAgUDBgIFAwYFAgMGBQMCBgUDAgYFAwIGAgMFBAIDDAUCBQMGAgMFBAIDBQwCBQMGAgUDBgIFAwYCBQYAAgUBAAIFBgACBQYAAgUDBgMCBQQDAgUEAwIEBQMEAgUDBAIFBAMCBQQDAgEEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEFAgMGBQIGAwQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAMBAAQDAgEEAwIBBAMCAQQDAQAEAwEABAMBAAQDAQAEAwEAAwQCAQMEAgEDBAIBAwQCAQMEAQADBAEAAwQBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBBAACAQQDAQAEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAMBAAQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAMBAAQDAQAEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAACAQQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQDAQAEAAIBBAACAQQDAQAEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBBAMBAAQAAgEEAAIBBAACAQQDAQAEAAIBBAMBAAQAAgEEAwEABAACAQQDAQAEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAMBAAQAAgEEAwEABAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAwEABAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQCAQAEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAgwDBAIMAwQCDAMEAgwDBAIMAwQCDAMCBAwDAgQMAwIMBAMCDAQDAgwNAwIMDQQDAgEEAwEABAMCDAQDAgwDBAIMAwQCDAMEAgwDBAIMAwIEDAMCBAwDAgwEAwIMBAMCDAQDAgwEBAMCAQMEAgwDAgQMAwIMBAMCDA0EAwIBBAMCAQQDAgEEAwIMBAMCDAQDAgwEAwIMBAMCDAMEAgwDBAIMAwQCDAMEAgwCAwwEAwQCDAMCBAwDAgQMAwIEDAIDBAwDAgQMAgMEDAMCDAQCAwQMAwIEDAMCDAQCAwwEAgMMBAIDDAQDBAIMAgMMBAMEAgwDBAIMAwQCDAMCBAwDAgwEAwIMDQMEAgwDBAIMAwQCDAMCBAwDAgwEAwIMBAMEAgwDBAIMAwIEDAMCBAwDAgwEAwIMBAMEAgwDBAIMAwIEDAMCBAwDAgwEAwIMBAMEAgwDBAIMAwIEDAMCBAwDAgQMAwIMBAMEAgwDBAIMAwIEDAMCBAwDAgQMAwIMBAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAgwDBAIMAwQCDAMEAgwDBAIMBAMBAAQDAQAEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAwIBBAMCDAQDAgwEAwIBBAMCAQMEAgwDAgQMAwIMBAMCDAQEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwIBBAMBAAQDAgEEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgECAwQBAwQCAQMEAgEEAAIBBAACAQQAAgEDBAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBAwIEAQMCBAEDAgQBBAMCDAQDAgwDBAIMAwQCDAMEAgwDBAIMAwQCAQMCBAEEAAIBAwQCAQQDAQADAgQBAgMEAQQAAgEEAwEABAMBAAQAAgEEAAIBAwIEAQQAAgEDBAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQwCDQMCAwwNAgMMBAwDAg0MAwINDAMCDQIDDA0CAwwEAgMMDQIMAw0CDAMNAgwDDQwDDQIMAw0CDAMCDQwDAg0DAgwNAgMMDQIDDA0CAwwNAgMEDAIDDAQCAwQMAgMEAQIDDAQCAwwEAwIMBAMCDA0DAgwNAwwCDQMMAg0DDAINAgMMBAIMAw0DDAINAgwDDQIMAw0CDAMNDAIDDQwDAg0MAwINDAMCDQIDDAQCDAMNAgMMBAIMAw0CDAMNAgwDDQIMDQACDAEAAgwNAAIMDQACDAMNAwIMBAMCDAQDAgQMAwQCDAMEAgwEAwIMBAMCAQQDAQAEAwEABAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBDAIDDQwCDQMEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAMCAQQDAgEEAwIBBAMBAAQDAQAEAwEABAMBAAQDAQADBAIBAwQCAQMEAgEDBAIBAwQBAAMEAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAACAQQAAgEEAwEABAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAwEABAMBAAQDAQAEAwEABAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAMBAAQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAMBAAQDAQAEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAACAQQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAMBAAQDAQAEAwEABAACAQQDAQAEAAIBBAACAQQAAgEEAwEABAACAQQDAQAEAAIBBAMBAAQAAgEEAwEABAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAwEABAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQDAQAEAwEABAMBAAQAAgEEAAIBBAACAQQDAQAEAAIBBAMBAAQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAMBAAQAAgEEAwEABAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQDAQAEAAIBBAACAQQDAQAEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAwEABAMBAAQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQDAQAEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAMBAAQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEDBAIBAwQCAQMCBAECAwQBAwIEAQMCBAEEAAIBBAACAQMEAQADBAIBBAMBAAQDAQAEAAIBBAACAQQAAgEEAwEABAACAQIDBAECAwQFAgMFBAIDBQQEAwEABAMBAA==","sw":"/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPgHAAD4BwAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPUKAADqFQAA5xgAAOkWAADsEwAA7xAAAPINAACmWQAA8Q4AAPgHAACcYwAAfnMMAnt3DAGMVxcFklIZA5s4IwmhNSUFoC4hEKgvHwmcORsPpjcUDos/LwaaOSQIsksCALJNAACIZQ4EiGgMA39eGweDXRgHjj0nDZI8JQySMyQWljEkFY89IxCSOyIQe0I7B35COQazRwUAjD8oDJIzJRWPPSMReEQ7CfINAADHNwEAxDoBAMc3AQC8QwAAmk0XAJdQFwGaTRcAkFoSA21jLgFpZy0CbWMuAXBlJAZtSEgCeEI+B3FFRQSQThsHbUhIAnxCNgprZisDeFMnDW5gKQd1ZxIRbGUrA35JJxGFYBMHcGgVEX1jEgxxXCgLhWIUBXdaHBKnRA0Ie1kkB55GEwdzQ0MGqUYICGlgLweQYQwCoUEYBasqIgmuKxkOrDIXC501JAmWWgwCpT0YBa4nIgmvKxcOqzQWCpw9IgSkSBECrjEcBLMmHwiyLhIMrTgSCJ5CHAOpPxUCsSogBLQqGwaxNBAKqj8PB5lMFwOqPxUBsCokAbAyGwKqQRAEnlMHB4ZqDAOrPxUArismAKw4GwCjSxABlWEHAn18AwOnQxUAqi0oAKY9HQCbUxEAiW8HAJRoAwD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/QIAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/QIAAP0CAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA6BcAAIB/AACJcwMBll8JAZpYDAGbWAsAnlcLAPcIAAD3CAAA9gkAAPAPAADxDgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA9QoAAPcIAADvEAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA7hEAAPcIAAD3CAAAu0QAAJBZFAKSVRYCvkABALdEBACEQiwMiTonFYRGIxJsUDwH+QYAANgnAACYXQoA7BMAAOsUAADkGwAA1ygAANolAADYJwAA0i0AAO0SAADoFwAA5BsAAOkWAADqFQAA6BcAAOEeAAD4BwAA7RIAAPQLAAD4BwAA9wgAAPgHAAD5BgAA+wQAAPwDAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA5xgAAOYZAADnGAAAqlUAAOMcAADiHQAA4B8AAMM8AADRLgAA1ikAANQrAADZJgAA0ywAAKVaAADkGwAA6hUAAPAPAAD6BQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAJRoAwCnQxUAqi0oAP8AAAD/AAAA/wAAAJhdCgD/AAAA/wAAAPkGAADhHgAA0i0AAP8AAACbUxEApj0dAIlvBwCKYREDjV0RA3xgHAd2ZB4HbmQoBGpmKwSnQxUAj2kHAP8AAACZXAoA1SoAAKg6HQCLcQMA/wAAAPYJAADmGQAA/wAAAP8AAACfTxEA/wAAAKstJwD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAeTczHH0/PwWeNikDX0lGEl5UORRdWTkQwikTAd0gAQDdIQEBpSwpBJA7LgZwTzcJWlo1FmdELyVjUjAbWlEtJ1VQQBpUUU8LZFZBBIRJMAKaRx0ByTUBAMk1AQC3QQYBoVwBAK5PAQCuTwEAjGYLAXhqHAF7WikBfUwzA3lAPQl6QDITekItFmlOOBGvMB0DZExEC1xbOw5fXysXeFEoDp06IAdyPi8gdTUxJHU7LCN1PSgluS4UBLowCwrJHxQD7BADAOwQAQG2LBYHoTwXC4RNHBPPKwUA+wQAAMcuCwCzPBAAVFRID2dcNQd+UB8Sg0EnE4BCMQtzZCEGj1sSA7lEAgDcIwAA7hEAAPcIAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAABoTi0bcUkqG/8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA+AcAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAnWIAAJ1iAACcYwAAlGsAAJBvAACVagAAmGYAAMU6AADUKwAA4R4AANUqAAC8QwAAh3cBAItyAgCMcQEAkG4AAIt0AACIdwAAiHcAAKJdAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP0CAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD9AgAA9wgAAPoFAAD/AAAA/wAAAPwDAAD/AAAA/wAAAPgHAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPcIAADzDAAA+wQAAPkGAAD2CQAA/wAAAP8AAAD9AgAA/QIAAP0CAAD9AgAA/wAAAP8AAAD/AAAA9wgAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD0CwAA+QYAAPsEAAD/AAAA/wAAAP8AAAD/AAAA/QIAAP4BAAD/AAAA/QIAAP8AAAD/AAAA/wAAAPkGAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA9gkAAPgHAAD/AAAA/gEAAPwDAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPwDAAD8AwAA/wAAAP8AAAD9AgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAALtEAAC7RAAAvkEAAL5BAAD/AAAA/wAAAL1CAAD/AAAA/wAAALlGAAD/AAAA/wAAAP8AAAC+QQAA3iEAAOcYAAD/AAAA2iUAAP8AAAD/AAAA/wAAAPoFAAD/AAAA/AMAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD+AQAA/wAAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/QIAAP8AAAD/AAAA/AMAAP8AAAD/AAAA/wAAAP8AAAD9AgAA9wgAAP0CAAD9AgAA/wAAAP8AAAD9AgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD0CwAA/AMAAP8AAAD8AwAA/wAAAP8AAAD/AAAA/wAAAP8AAAD9AgAA+AcAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD5BgAA/QIAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD4BwAA+AcAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA9QoAAOoVAADnGAAA6RYAAOwTAADvEAAA8g0AAKZZAADxDgAAnGMAAH5zDAJ7dwwBjFcXBZJSGQObOCMJoTUlBaAuIRCoLx8JnTkbD6Y3FA6LPy8GmjkkCLJLAgCyTQAAiGUOBIhoDAN/XhsHg10YB449Jw2SPCUMkjMkFpYxJBWPPSMQkjsiEHtCOwd+QjkGs0cFAIw/KAySMyUVjz0jEXhEOwnHNwEAxDoBALxDAACaTRcBl1EWAZBaEgNtYy0CaWgsAnBlJAZtSEcDeEI+B3JFRASNURoHfEI2CmtkKwV4UycNcV4pB3NqEhF+SScRgmATCXBoFRF7ZhIMc1onC3daHBKjRBAIe1gkB5pKFAd1Q0EGaWAvB5BhDAKhQRgFqyoiCa4rGQ6sMhcLnTUkCZZaDAKlPRgFriciCa8rFw6rNBYKnD0iBKRIEQKuMRwEsyYfB7IvEgytOBIInkIcA6k/FQKxKiAEtCobBrE0EAqqPw8HmkwXA6o/FQGwKiQBsDIbAqpBEASeUwcHhmoLA6s/FQCuKyYArDgbAKNLEAGVYQcCfXwDA/8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD9AgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD9AgAA/QIAAP8AAAD/AAAA/wAAAP8AAADoFwAAgH8AAIlzAwGWXwkBmlgMAZtYCwCeVwsA9wgAAPcIAAD2CQAA8A8AAPEOAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD1CgAA9wgAAO8QAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAADuEQAA9wgAAPcIAAC7RAAAkFkUApJWFgK+QAEAt0QEAIVCLAyLOScVh0UiEnFOOQf5BgAA2CcAAOwTAADrFAAA5BsAANcoAADaJQAA2CcAAO0SAADoFwAA5BsAAOkWAADqFQAA6BcAAPgHAADtEgAA9AsAAPgHAAD3CAAA+AcAAPsEAAD8AwAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAOcYAADmGQAAqlUAAOMcAADiHQAA4B8AAMQ7AADRLgAA1ikAANQrAADZJgAA0ywAAKVaAADkGwAA6hUAAPAPAAD6BQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACUaAMAp0MVAKotKAD/AAAA/wAAAP8AAACYXQoA/wAAAP8AAAD5BgAA4R4AANItAAD/AAAAm1MRAKY9HQCJbwcAimERA41dEQN8YBwHdmQeB25kKARrZioEp0MVAI9pBwD/AAAAmVwKANUqAACoOh0Ai3EDAP8AAAD2CQAA5hkAAP8AAAD/AAAAn08RAP8AAACrLScA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAHY3Mx58Pz8FmjooA1lPRBJdVDkUXVk5EMIpEwHdIAEApSwpBJA7LgZwTzcJWlo1FmdELyVjUjAbWlEtJ1VQQBpUUU8LZFZBBIRJMAKaRx0ByTUBALdBBgGhXAEArk8BAIxmCwF4ahwBe1opAX1MMwN5QD0JekAyE3pCLRZpTjgRqzQdA2NMRAtcWzsOX18rF3hRKA6aOiQHbz4yIHU1MSR1OywjdT0oJbYvFgTJHxQD7BADALYsFgehPBcLhE0cE88rBQD7BAAAxy4LALM8EABUU0oPaVs0B39PHxKEQScTgUIxC3NkIQaPWxIDuUQCAN0iAADuEQAA9wgAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAZ04vG3BJKhz/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPgHAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAnWIAAJxjAACUawAAkG8AAJVqAACYZgAAxToAANQrAADhHgAA1SoAALxDAACHdwEAi3ICAIxxAQCQbgAAi3QAAIh3AACiXQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/QIAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/QIAAPcIAAD6BQAA/wAAAP8AAAD8AwAA/wAAAPgHAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPcIAADzDAAA+wQAAPkGAAD2CQAA/wAAAP8AAAD9AgAA/QIAAP0CAAD9AgAA/wAAAP8AAAD/AAAA9wgAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD0CwAA+QYAAPwDAAD/AAAA/wAAAP8AAAD/AAAA/QIAAP4BAAD/AAAA/QIAAP8AAAD/AAAA/wAAAPkGAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA9gkAAPgHAAD/AAAA/gEAAPwDAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPwDAAD8AwAA/wAAAP8AAAD9AgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAALtEAAC+QQAAvkEAAP8AAAD/AAAAvUIAAP8AAAD/AAAAuUYAAP8AAAD/AAAAvkEAAN4hAADnGAAA/wAAANolAAD/AAAA/wAAAP8AAAD6BQAA/wAAAPwDAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP4BAAD/AAAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP8AAAD/AAAA/gEAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP0CAAD/AAAA/wAAAPwDAAD/AAAA/wAAAP8AAAD/AAAA/QIAAPcIAAD9AgAA/QIAAP8AAAD/AAAA/QIAAP8AAAD/AAAA/wAAAP8AAAD/AAAA9AsAAPwDAAD/AAAA/AMAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/QIAAPgHAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA+QYAAP0CAAD/AAAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACnQxUAqi0oAIlvBwCUaAMApj0dAJtTEQD/AAAA/wAAAIh3AACYXQoA4R4AAPkGAAD/AAAA/wAAAP8AAADSLQAA/wAAAK5PAQDJNQEA3SABAOwQAwC7RAAAnWIAAA==","src":"AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AHgAfACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMAVABVAFYAVwBYAFkAWgBbAFwAXQBeAF8AYABhAGIAYwBkAGUAZgBnAGgAaQBqAGsAbABtAG4AbwBwAHEAcgBzAHQAdQB2AHcAeAB5AHoAewB8AH0AfgB/AIAAgQCCAIMAhACFAIYAhwCIAIkAigCLAIwAjQCOAI8AkACRAJIAkwCUAJUAlgCXAJgAmQCaAJsAnACdAJ4AnwCgAKEAogCjAKQApQCmAKcAqACpAKoAqwCsAK0ArgCvALAAsQCyALMAtAC1ALYAtwC4ALkAugC7ALwAvQC+AL8AwADBAMIAwwDEAMUAxgDHAMgAyQDKAMsAzADNAM4AzwDQANEA0gDTANQA1QDWANcA2ADZANoA2wDcAN0A3gDfAOAA4QDiAOMA5ADlAOYA5wDoAOkA6gDrAOwA7QDuAO8A8ADxAPIA8wD0APUA9gD3APgA+QD6APsA/AD9AP4A/wAAAQEBAgEDAQQBBQEGAQcBCAEJAQoBCwEMAQ0BDgEPARABEQESARMBFAEVARYBFwEYARkBGgEbARwBHQEeAR8BIAEhASIBIwEkASUBJgEnASgBKQEqASsBLAEtAS4BLwEwATEBMgEzATQBNQE2ATcBOAE5AToBOwE8AT0BPgE/AUABQQFCAUMBRAFFAUYBRwFIAUkBSgFLAUwBTQFOAU8BUAFRAVIBUwFUAVUBVgFXAVgBWQFaAVsBXAFdAV4BXwFgAWEBYgFjAWQBZQFmAWcBaAFpAWoBawFsAW0BbgFvAXABcQFyAXMBdAF1AXYBdwF4AXkBegF7AXwBfQF+AX8BgAGBAYIBgwGEAYUBhgGHAYgBiQGKAYsBjAGNAY4BjwGQAZEBkgGTAZQBlQGWAZcBmAGZAZoBmwGcAZ0BngGfAaABoQGiAaMBpAGlAaYBpwGoAakBqgGrAawBrQGuAa8BsAGxAbIBswG0AbUBtgG3AbgBuQG6AbsBvAG9Ab4BvwHAAcEBwgHDAcQBxQHGAccByAHJAcoBywHMAc0BzgHPAdAB0QHSAdMB1AHVAdYB1wHYAdkB2gHbAdwB3QHeAd8B4AHhAeIB4wHkAeUB5gHnAegB6QHqAesB7AHtAe4B7wHwAfEB8gHzAfQB9QH2AfcB+AH5AfoB+wH8Af0B/gH/AQACAQICAgMCBAIFAgYCBwIIAgkCCgILAgwCDQIOAg8CEAIRAhICEwIUAhUCFgIXAhgCGQIaAhsCHAIdAh4CHwIgAiECIgIjAiQCJQImAicCKAIpAioCKwIsAi0CLgIvAjACMQIyAjMCNAI1AjYCNwI4AjkCOgI7AjwCPQI+Aj8CQAJBAkICQwJEAkUCRgJHAkgCSQJKAksCTAJNAk4CTwJQAlECUgJTAlQCVQJWAlcCWAJZAloCWwJcAl0CXgJfAmACYQJiAmMCZAJlAmYCZwJoAmkCagJrAmwCbQJuAm8CcAJxAnICcwJ0AnUCdgJ3AngCeQJ6AnsCfAJ9An4CfwKAAoECggKDAoQChQKGAocCiAKJAooCiwKMAo0CjgKPApACkQKSApMClAKVApYClwKYApkCmgKbApwCnQKeAp8CoAKhAqICowKkAqUCpgKnAqgCqQKqAqsCrAKtAq4CrwKwArECsgKzArQCtQK2ArcCuAK5AroCuwK8Ar0CvgK/AsACwQLCAsMCxALFAsYCxwLIAskCygLLAswCzQLOAs8C0ALRAtIC0wLUAtUC1gLXAtgC2QLaAtsC3ALdAt4C3wLgAuEC4gLjAuQC5QLmAucC6ALpAuoC6wLsAu0C7gLvAvAC8QLyAvMC9AL1AvYC9wL4AvkC+gL7AvwC/QL+Av8CAAMBAwIDAwMEAwUDBgMHAwgDCQMKAwsDDAMNAw4DDwMQAxEDEgMTAxQDFQMWAxcDGAMZAxoDGwMcAx0DHgMfAyADIQMiAyMDJAMlAyYDJwMoAykDKgMrAywDLQMuAy8DMAMxAzIDMwM0AzUDNgM3AzgDOQM6AzsDPAM9Az4DPwNAA0EDQgNDA0QDRQNGA0cDSANJA0oDSwNMA00DTgNPA1ADUQNSA1MDVANVA1YDVwNYA1kDWgNbA1wDXQNeA18DYANhA2IDYwNkA2UDZgNnA2gDaQNqA2sDbANtA24DbwNwA3EDcgNzA3QDdQN2A3cDeAN5A3oDewN8A30DfgN/A4ADgQOCA4MDhAOFA4YDhwOIA4kDigOLA4wDjQOOA48DkAORA5IDkwOUA5UDlgOXA5gDmQOaA5sDnAOdA54DnwOgA6EDogOjA6QDpQOmA6cDqAOpA6oDqwOsA60DrgOvA7ADsQOyA7MDtAO1A7YDtwO4A7kDugO7A7wDvQO+A78DwAPBA8IDwwPEA8UDxgPHA8gDyQPKA8sDzAPNA84DzwPQA9ED0gPTA9QD1QPWA9cD2APZA9oD2wPcA90D3gPfA+AD4QPiA+MD5APlA+YD5wPoA+kD6gPrA+wD7QPuA+8D8APxA/ID8wP0A/UD9gP3A/gD+QP6A/sD/AP9A/4D/wMABAEEAgQDBAQEBQQGBAcECAQJBAoECwQMBA0EDgQPBBAEEQQSBBMEFAQVBBYEFwQYBBkEGgQbBBwEHQQeBB8EIAQhBCIEIwQkBCUEJgQnBCgEKQQqBCsELAQtBC4ELwQwBDEEMgQzBDQENQQ2BDcEOAQ5BDoEOwQ8BD0EPgQ/BEAEQQRCBEMERARFBEYERwRIBEkESgRLBEwETQROBE8EUARRBFIEUwRUBFUEVgRXBFgEWQRaBFsEXARdBF4EXwRgBGEEYgRjBGQEZQRmBGcEaARpBGoEawRsBG0EbgRvBHAEcQRyBHMEdAR1BHYEdwR4BHkEegR7BHwEfQR+BH8EgASBBIIEgwSEBIUEhgSHBIgEiQSKBIsEjASNBI4EjwSQBJEEkgSTBJQElQSWBJcEmASZBJoEmwScBJ0EngSfBKAEoQSiBKMEpASlBKYEpwSoBKkEqgSrBKwErQSuBK8EsASxBLIEswS0BLUEtgS3BLgEuQS6BLsEvAS9BL4EvwTABMEEwgTDBMQExQTGBMcEyATJBMoEywTMBM0EzgTPBNAE0QTSBNME1ATVBNYE1wTYBNkE2gTbBNwE3QTeBN8E4AThBOIE4wTkBOUE5gTnBOgE6QTqBOsE7ATtBO4E7wTwBPEE8gTzBPQE9QT2BPcE+AT5BPoE+wT8BP0E/gT/BAAFAQUCBQMFBAUFBQYFBwUIBQkFCgULBQwFDQUOBQ8FEAURBRIFEwUUBRUFFgUXBRgFGQUaBRsFHAUdBR4FHwUgBSEFIgUjBSQFJQUmBScFKAUpBSoFKwUsBS0FLgUvBTAFMQUyBTMFNAU1BTYFNwU4BTkFOgU7BTwFPQU+BT8FQAVBBUIFQwVEBUUFRgVHBUgFSQVKBUsFTAVNBU4FTwVQBVEFUgVTBVQFVQVWBVcFWAVZBVoFWwVcBV0FXgVfBWAFYQViBWMFZAVlBWYFZwVoBWkFagVrBWwFbQVuBW8FcAVxBXIFcwV0BXUFdgV3BXgFeQV6BXsFfAV9BX4FfwWABYEFggWDBYQFhQWGBYcFiAWJBYoFiwWMBY0FjgWPBZAFkQWSBZMFlAWVBZYFlwWYBZkFmgWbBZwFnQWeBZ8FoAWhBaIFowWkBaUFpgWnBagFqQWqBasFrAWtBa4FrwWwBbEFsgWzBbQFtQW2BbcFuAW5BboFuwW8Bb0FvgW/BcAFwQXCBcMFxAXFBcYFxwXIBckFygXLBcwFzQXOBc8F0AXRBdIF0wXUBdUF1gXXBdgF2QXaBdsF3AXdBd4F3wXgBeEF4gXjBeQF5QXmBecF6AXpBeoF6wXsBe0F7gXvBfAF8QXyBfMF9AX1BfYF9wX4BfkF+gX7BfwF/QX+Bf8FAAYBBgIGAwYEBgUGBgYHBggGCQYKBgsGDAYNBg4GDwYQBhEGEgYTBhQGFQYWBhcGGAYZBhoGGwYcBh0GHgYfBiAGIQYiBiMGJAYlBiYGJwYoBikGKgYrBiwGLQYuBi8GMAYxBjIGMwY0BjUGNgY3BjgGOQY6BjsGPAY9Bj4GPwZABkEGQgZDBkQGRQZGBkcGSAZJBkoGSwZMBk0GTgZPBlAGUQZSBlMGVAZVBlYGVwZYBlkGWgZbBlwGXQZeBl8GYAZhBmIGYwZkBmUGZgZnBmgGaQZqBmsGbAZtBm4GbwZwBnEGcgZzBnQGdQZ2BncGeAZ5BnoGewZ8Bn0GfgZ/BoAGgQaCBoMGhAaFBoYGhwaIBokGigaLBowGjQaOBo8GkAaRBpIGkwaUBpUGlgaXBpgGmQaaBpsGnAadBp4GnwagBqEGogajBqQGpQamBqcGqAapBqoGqwasBq0GrgavBrAGsQayBrMGtAa1BrYGtwa4BrkGuga7BrwGvQa+Br8GwAbBBsIGwwbEBsUGxgbHBsgGyQbKBssGzAbNBs4GzwbQBtEG0gbTBtQG1QbWBtcG2AbZBtoG2wbcBt0G3gbfBuAG4QbiBuMG5AblBuYG5wboBukG6gbrBuwG7QbuBu8G8AbxBvIG8wb0BvUG9gb3BvgG+Qb6BvsG/Ab9Bv4G/wYABwEHAgcDBwQHBQcGBwcHCAcJBwoHCwcMBw0HDgcPBxAHEQcSBxMHFAcVBxYHFwcYBxkHGgcbBxwHHQceBx8HIAchByIHIwckByUHJgcnBygHKQcqBysHLActBy4HLwcwBzEHMgczBzQHNQc2BzcHOAc5BzoHOwc8Bz0HPgc/B0AHQQdCB0MHRAdFB0YHRwdIB0kHSgdLB0wHTQdOB08HUAdRB1IHUwdUB1UHVgdXB1gHWQdaB1sHXAddB14HXwdgB2EHYgdjB2QHZQdmB2cHaAdpB2oHawdsB20HbgdvB3AHcQdyB3MHdAd1B3YHdwd4B3kHegd7B3wHfQd+B38HgAeBB4IHgweEB4UHhgeHB4gHiQeKB4sHjAeNB44HjweQB5EHkgeTB5QHlQeWB5cHmAeZB5oHmwecB50HngefB6AHoQeiB6MHpAelB6YHpweoB6kHqgerB6wHrQeuB68HsAexB7IHswe0B7UHtge3B7gHuQe6B7sHvAe9B74HvwfAB8EHwgfDB8QHxQfGB8cHyAfJB8oHywfMB80HzgfPB9AH0QfSB9MH1AfVB9YH1wfYB9kH2gfbB9wH3QfeB98H4AfhB+IH4wfkB+UH5gfnB+gH6QfqB+sH7AftB+4H7wfwB/EH8gfzB/QH9Qf2B/cH+Af5B/oH+wf8B/0H/gf/BwAIAQgCCAMIBAgFCAYIBwgICAkICggLCAwIDQgOCA8IEAgRCBIIEwgUCBUIFggXCBgIGQgaCBsIHAgdCB4IHwggCCEIIggjCCQIJQgmCCcIKAgpCCoIKwgsCC0ILggvCDAIMQgyCDMINAg1CDYINwg4CDkIOgg7CDwIPQg+CD8IQAhBCEIIQwhECEUIRghHCEgISQhKCEsITAhNCE4ITwhQCFEIUghTCFQIVQhWCFcIWAhZCFoIWwhcCF0IXghfCGAIYQhiCGMIZAhlCGYIZwhoCGkIaghrCGwIbQhuCG8IcAhxCHIIcwh0CHUIdgh3CHgIeQh6CHsIfAh9CH4IfwiACIEIggiDCIQIhQiGCIcIiAiJCIoIiwiMCI0IjgiPCJAIkQiSCJMIlAiVCJYIlwiYCJkImgibCJwInQieCJ8IoAihCKIIowikCKUIpginCKgIqQiqCKsIrAitCK4IrwiwCLEIsgizCLQItQi2CLcIuAi5CLoIuwi8CL0Ivgi/CMAIwQjCCMMIxAjFCMYIxwjICMkIygjLCMwIzQjOCM8I0AjRCNII0wjUCNUI1gjXCNgI2QjaCNsI3AjdCN4I3wjgCOEI4gjjCOQI5QjmCOcI6AjpCOoI6wjsCO0I7gjvCPAI8QjyCPMI9Aj1CPYI9wj4CPkI+gj7CPwI/Qj+CP8IAAkBCQIJAwkECQUJBgkHCQgJCQkKCQsJDAkNCQ4JDwkQCREJEgkTCRQJFQkWCRcJGAkZCRoJGwkcCR0JHgkfCSAJIQkiCSMJJAklCSYJJwkoCSkJKgkrCSwJLQkuCS8JMAkxCTIJMwk0CTUJNgk3CTgJOQk6CTsJPAk9CT4JPwlACUEJQglDCUQJRQlGCUcJSAlJCUoJSwlMCU0JTglPCVAJUQlSCVMJVAlVCVYJVwlYCVkJWglbCVwJXQleCV8JYAlhCWIJYwlkCWUJZglnCWgJaQlqCWsJbAltCW4JbwlwCXEJcglzCXQJdQl2CXcJeAl5CXoJewl8CX0Jfgl/CYAJgQmCCYMJhAmFCYYJhwmICYkJigmLCYwJjQmOCY8JkAmRCZIJkwmUCZUJlgmXCZgJmQmaCZsJnAmdCZ4JnwmgCaEJogmjCaQJpQmmCacJqAmpCaoJqwmsCa0JrgmvCbAJsQmyCbMJtAm1CbYJtwm4CbkJugm7CbwJvQm+Cb8JwAnBCcIJwwnECcUJxgnHCcgJyQnKCcsJzAnNCc4JzwnQCdEJ0gnTCdQJ1QnWCdcJ2AnZCdoJ2wncCd0J3gnfCeAJ4QniCeMJ5AnlCeYJ5wnoCekJ6gnrCewJ7QnuCe8J8AnxCfIJ8wn0CfUJ9gn3CfgJ+Qn6CfsJ/An9Cf4J/wkACgEKAgoDCgQKBQoGCgcKCAoJCgoKCwoMCg0KDgoPChAKEQoSChMKFAoVChYKFwoYChkKGgobChwKHQoeCh8KIAohCiIKIwokCiUKJgonCigKKQoqCisKLAotCi4KLwowCjEKMgozCjQKNQo2CjcKOAo5CjoKOwo8Cj0KPgo/CkAKQQpCCkMKRApFCkYKRwpICkkKSgpLCkwKTQpOCk8KUApRClIKUwpUClUKVgpXClgKWQpaClsKXApdCl4KXwpgCmEKYgpjCmQKZQpmCmcKaAppCmoKawpsCm0KbgpvCnAKcQpyCnMKdAp1CnYKdwp4CnkKegp7CnwKfQp+Cn8KgAqBCoIKgwqECoUKhgqHCogKiQqKCosKjAqNCo4KjwqQCpEKkgqTCpQKlQqWCpcKmAqZCpoKmwqcCp0KngqfCqAKoQqiCqMKpAqlCqYKpwqoCqkKqgqrCqwKrQquCq8KsAqxCrIKswq0CrUKtgq3CrgKuQq6CrsKvAq9Cr4KvwrACsEKwgrDCsQKxQrGCscKyArJCsoKywrMCs0KzgrPCtAK0QrSCtMK1ArVCtYK1wrYCtkK2grbCtwK3QreCt8K4ArhCuIK4wrkCuUK5grnCugK6QrqCusK7ArtCu4K7wrwCvEK8grzCvQK9Qr2CvcK+Ar5CvoK+wr8Cv0K/gr/CgALAQsCCwMLBAsFCwYLBwsICwkLCgsLCwwLDQsOCw8LEAsRCxILEwsUCxULFgsXCxgLGQsaCxsLHAsdCx4LHwsgCyELIgsjCyQLJQsmCycLKAspCyoLKwssCy0LLgsvCzALMQsyCzMLNAs1CzYLNws4CzkLOgs7CzwLPQs+Cz8LQAtBC0ILQwtEC0ULRgtHC0gLSQtKC0sLTAtNC04LTwtQC1ELUgtTC1QLVQtWC1cLWAtZC1oLWwtcC10LXgtfC2ALYQtiC2MLZAtlC2YLZwtoC2kLagtrC2wLbQtuC28LcAtxC3ILcwt0C3ULdgt3C3gLeQt6C3sLfAt9C34LfwuAC4ELgguDC4QLhQuGC4cLiAuJC4oLiwuMC40LjguPC5ALkQuSC5MLlAuVC5YLlwuYC5kLmgubC5wLnQueC58LoAuhC6ILowukC6ULpgunC6gLqQuqC6sLrAutC64LrwuwC7ELsguzC7QLtQu2C7cLuAu5C7oLuwu8C70Lvgu/C8ALwQvCC8MLxAvFC8YLxwvIC8kLygvLC8wLzQvOC88L0AvRC9IL0wvUC9UL1gvXC9gL2QvaC9sL3AvdC94L3wvgC+EL4gvjC+QL5QvmC+cL6AvpC+oL6wvsC+0L7gvvC/AL8QvyC/ML9Av1C/YL9wv4C/kL+gv7C/wL/Qv+C/8LAAwBDAIMAwwEDAUMBgwHDAgMCQwKDAsMDAwNDA4MDwwQDBEMEgwTDBQMFQwWDBcMGAwZDBoMGwwcDB0MHgwfDCAMIQwiDCMMJAwlDCYMJwwoDCkMKgwrDCwMLQwuDC8MMAwxDDIMMww0DDUMNgw3DDgMOQw6DDsMPAw9DD4MPwxADEEMQgxDDEQMRQxGDEcMSAxJDEoMSwxMDE0MTgxPDFAMUQxSDFMMVAxVDFYMVwxYDFkMWgxbDFwMXQxeDF8MYAxhDGIMYwxkDGUMZgxnDGgMaQxqDGsMbAxtDG4MbwxwDHEMcgxzDHQMdQx2DHcMeAx5DHoMewx8DH0Mfgx/DIAMgQyCDIMMhAyFDIYMhwyIDIkMigyLDIwMjQyODI8MkAyRDJIMkwyUDJUMlgyXDJgMmQyaDJsMnAydDJ4MnwygDKEMogyjDKQMpQymDKcMqAypDKoMqwysDK0MrgyvDLAMsQyyDLMMtAy1DLYMtwy4DLkMugy7DLwMvQy+DL8MwAzBDMIMwwzEDMUMxgzHDMgMyQzKDMsMzAzNDM4MzwzQDNEM0gzTDNQM1QzWDNcM2AzZDNoM2wzcDN0M3gzfDOAM4QziDOMM5AzlDOYM5wzoDOkM6gzrDOwM7QzuDO8M8AzxDPIM8wz0DPUM9gz3DPgM+Qz6DPsM/Az9DP4M/wwADQENAg0DDQQNBQ0GDQcNCA0JDQoNCw0MDQ0NDg0PDRANEQ0SDRMNFA0VDRYNFw0YDRkNGg0bDRwNHQ0eDR8NIA0hDSINIw0kDSUNJg0nDSgNKQ0qDSsNLA0tDS4NLw0wDTENMg0zDTQNNQ02DTcNOA05DToNOw08DT0NPg0/DUANQQ1CDUMNRA1FDUYNRw1IDUkNSg1LDUwNTQ1ODU8NUA1RDVINUw1UDVUNVg1XDVgNWQ1aDVsNXA1dDV4NXw1gDWENYg1jDWQNZQ1mDWcNaA1pDWoNaw1sDW0Nbg1vDXANcQ1yDXMNdA11DXYNdw14DXkNeg17DXwNfQ1+DX8NgA2BDYINgw2EDYUNhg2HDYgNiQ2KDYsNjA2NDY4Njw2QDZENkg2TDZQNlQ2WDZcNmA2ZDZoNmw2cDZ0Nng2fDaANoQ2iDaMNpA2lDaYNpw2oDakNqg2rDawNrQ2uDa8NsA2xDbINsw20DbUNtg23DbgNuQ26DbsNvA29Db4Nvw3ADcENwg3DDcQNxQ3GDccNyA3JDcoNyw3MDc0Nzg3PDdAN0Q3SDdMN1A3VDdYN1w3YDdkN2g3bDdwN3Q3eDd8N4A3hDeIN4w3kDeUN5g3nDegN6Q3qDesN7A3tDe4N7w3wDfEN8g3zDfQN9Q32DfcN+A35DfoN+w38Df0N/g3/DQAOAQ4CDgMOBA4FDgYOBw4IDgkOCg4LDgwODQ4ODg8OEA4RDhIOEw4UDhUOFg4XDhgOGQ4aDhsOHA4dDh4OHw4gDiEOIg4jDiQOJQ4mDicOKA4pDioOKw4sDi0OLg4vDjAOMQ4yDjMONA41DjYONw44DjkOOg47DjwOPQ4+Dj8OQA5BDkIOQw5EDkUORg5HDkgOSQ5KDksOTA5NDk4OTw5QDlEOUg5TDlQOVQ5WDlcOWA5ZDloOWw5cDl0OXg5fDmAOYQ5iDmMOZA5lDmYOZw5oDmkOag5rDmwObQ5uDm8OcA5xDnIOcw50DnUOdg53DngOeQ56DnsOfA59Dn4Ofw6ADoEOgg6DDoQOhQ6GDocOiA6JDooOiw6MDo0Ojg6PDpAOkQ6SDpMOlA6VDpYOlw6YDpkOmg6bDpwOnQ6eDp8OoA6hDqIOow6kDqUOpg6nDqgOqQ6qDqsOrA6tDq4Orw6wDrEOsg6zDrQOtQ62DrcOuA65DroOuw68Dr0Ovg6/DsAOwQ7CDsMOxA7FDsYOxw7IDskOyg7LDswOzQ7ODs8O0A7RDtIO0w7UDtUO1g7XDtgO2Q7aDtsO3A7dDt4O3w7gDuEO4g7jDuQO5Q7mDucO6A7pDuoO6w7sDu0O7g7vDvAO8Q7yDvMO9A71DvYO9w74DvkO+g77DvwO/Q7+Dv8OAA8BDwIPAw8EDwUPBg8HDwgPCQ8KDwsPDA8NDw4PDw8QDxEPEg8TDxQPFQ8WDxcPGA8ZDxoPGw8cDx0PHg8fDyAPIQ8iDyMPJA8lDyYPJw8oDykPKg8rDywPLQ8uDy8PMA8xDzIPMw80DzUPNg83DzgPOQ86DzsPPA89Dz4PPw9AD0EPQg9DD0QPRQ9GD0cPSA9JD0oPSw9MD00PTg9PD1APUQ9SD1MPVA9VD1YPVw9YD1kPWg9bD1wPXQ9eD18PYA9hD2IPYw9kD2UPZg9nD2gPaQ9qD2sPbA9tD24Pbw9wD3EPcg9zD3QPdQ92D3cPeA95D3oPew98D30Pfg9/D4APgQ+CD4MPhA+FD4YPhw+ID4kPig+LD4wPjQ+OD48PkA+RD5IPkw+UD5UPlg+XD5gPmQ+aD5sPnA+dD54Pnw+gD6EPog+jD6QPpQ+mD6cPqA+pD6oPqw+sD60Prg+vD7APsQ+yD7MPtA+1D7YPtw+4D7kPug+7D7wPvQ++D78PwA/BD8IPww/ED8UPxg/HD8gPyQ/KD8sPzA/ND84Pzw/QD9EP0g/TD9QP1Q/WD9cP2A/ZD9oP2w/cD90P3g/fD+AP4Q/iD+MP5A/lD+YP5w/oD+kP6g/rD+wP7Q/uD+8P8A/xD/IP8w/0D/UP9g/3D/gP+Q/6D/sP/A/9D/4P/w8AEAEQAhADEAQQBRAGEAcQCBAJEAoQCxAMEA0QDhAPEBAQERASEBMQFBAVEBYQFxAYEBkQGhAbEBwQHRAeEB8QIBAhECIQIxAkECUQJhAnECgQKRAqECsQLBAtEC4QLxAwEDEQMhAzEDQQNRA2EDcQOBA5EDoQOxA8ED0QPhA/EEAQQRBCEEMQRBBFEEYQRxBIEEkQShBLEEwQTRBOEFADUQNeA08DXQNcA1MDcwYmBlUDWQNYA4kGVAN+BloDVwO6BLcEqATRBCIHFgY=","ao":"yN743sfLzPDWwvrxu/7vw/v7zfn71fb30+/eyefi0e/10ff85P789Pbs8O7a6OTO1dK0vLyK3+jSzuTgt9vis9TXz+LUvMjVdbDO8/vz7efYwPz98vr9+PT17/Pr6+7r3dzFv9XYrurbxb6v8NXStLLj6NPLzOrt9Oni1vv0+fXv5Pry/vn05/vx8ffo49yy+vz+//318vLt+fjq7e/8/v7t7/L08Pb++//8+f3+9PT9/f//+vvX7eb9+/b//f7u9/76/Pnf5erw9eDv//7//////v3+9Nv//v76///9//////7///7//v////////3////+///+//////z++v3+//z8/vz//v3//fz//f37+fz///H9//z05uHYxMS7vtr01fDz+P///////9/0/v//1OX5+vvF6Ojr78DU8+Tv5O7Ux+7szuXx0MnLt66rwdP96NLuzLzh3+PIVWy4oaiuoIVyuOfN0dyzu/zP//DFU/v+/P3++P34/fr9/v3/mDNdkU1ZY2JbeXQsT39LdVZn/f//9/r3///8/Pr7//v87frC106dCxvZ3vHMtOZOS4IWEx4AAAEZY8zv27FUCwAB//zv7f//6fT09f//8P7/7f//5///7czT1MTIyyl/8/7+/2Wb7/7t+4a89P/r/32w+P/r4MukkKJ78/39+/r4z9Di1k1SJi4aASATHR8AAAAAAAAADQ8MEAcACgoME/3////+/v/9/f75+uHK/8/H9v/88dHs+f/+++/79vTp1cL0xcP39vbs9+ru9O7k6eXi8fLx8+fr8ezn8fHo5Obs7efx6r7Q08fo5ODo79TWyt7V4Obk2N7x7fLr8+Pv7O3r8Ojj6uPd7+799vDj6uj69vHz7Oj79e/v6uH89fXv7uf39fXv7+v19vf09O349Pn69vL7/////v7p8Pr8/Pz8/NzBqcD/////////0fD7//r7/ez4+vr+/f///Pr0+/L38ffj7sv+9f7G4fzz+unW0s/Z5erd5PLr5vHsl8D7xvj+///9/9D5///////g/f//////6fv///////v//////////v7///7//v///v////////39v8W78M3U2PXx+uvp9O3v9fT5+P////////////X37/////z////+/v/7/ffm7Ofn3dn29v/x//vx//3////5//H+U1c/Nx4QDAkFDhg1VFtUUkc7Q0VkcpBuRHQAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgEAAAAAAAAAAAAAAAAAAAIAAQEBAAAAAAEBAQAAAAAAAAAAAAACAQAAAAAAAAAAAAAAAQAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyuPq6ufe9PLw9fXw7NvV5N3b6+vq8vD06/Dy8Obk49jW1NT15dPs6unY5uPf6ur8/fX39vL9/fz36vDx5ODm6unj4/b6/v//+Ny+eEgNAAAABRZeo9L0+v7+/v/+///////////ayfv9/P7++/Xz7+zt8/727OLTr+3n69C+vZPozOvn5PHw/fv7+PD1+Ozqwdv84NLU3+nh4934/9v////cxfvf7+/c8/Lz///q9ND6zNLSzOzu5sm+nsHK8sfxxvfV/M7+99HT8dn69/vFEkQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADisfLM6cb9/Oji6srJ/v3+////5Pb8//z9/v3//fv8/P76/v7+//39///7//7//Pz////+//////r+//7//f///f/+/f7+//38/Pz+/Pz+//7/4Pv//////v/9/+v9/fv+//f///z////+/v/6+/35/f7++/////q63eLt6eHm5+Dq7vr++fz9/Pz//v39/fv3/Pjtwtbp8f72+Pj9/vf6/v38//P18fT94/79/v/9+dv98tbSAAAAAAAAAAAAAP///+78/f///v79/PP//v/w+vDv+/329b7C19ns//7v/A1I/cvw9f//////xv//+/P///////+1/+n/+/////n7//v+/v/8/////vz9+9ncwdXQ+vyz8qi1so+f+Pa7qfTG4O/rsYGnmfb4//D8///w/vv4///z8enr///v//n6+O/k8ezg//Hw7Nzm/PD79/r///3/7n64yZSzu+3g82nEzM2M0Pn69vn58ZlawjmhzvbM32Y97/XTqcnldFu2el+Ls4Z+26hEWZdHQ9bD1Mjb709JvqLu5/v+//7///z+/f/////+787/9fz6+8z3m/P37P33++iWwGTXcnS9KaWdtpIk5PuJht/n2Mvp9uGUNKrzyZ2mj4PN5Mqs2cPK/NP3dm6cvYDXiXyJoW+BeaOvZqKMluD9dmiOkYOIrq6cj+FvqZK/1eWFpe/kwOKVssKGz/j39fjlmKKNmIimmIZ3eIieobGKgXqSm4CLfoV/fJ+GivZw6LTvzv73hTr7rzjK/+S69fdipfb7dnlqgP3vhYPg04iL/O6T8PR55qaYd/aLn42t863kt/310cib9pG/w/zI6afsn/nFe2ZJUFNcaYLMjFrKsM1ccYSdh4aLg3RBRUFgVLnR9uTK0sTxy8L557z+7sD+/cL0+L/z+8rz7bDq6dn1/OH+/e/9+/j59PXy4+fsztbUsLG0gtLd2b/a3Mfg4Kzf4cnZz7fFz3Sxw/r89/Pg0rv9+/j46u758+ry9Njh4d7Rxrfg3sbl3cKst+bdxru55ubX1szo5fno4tf68Pzz7eL/+Pnx7eLTu/b7/Pjy8Pjv5/T36uvi/v756e/z5fD9+Pj7+/349/7+/v/7+tDy5Pvz9/38/u/u/Pv59OPk6/Pe5P///v////z++fjg/Pz8+/3+///////+/f///v7///////////7////+/f3//v///Pz9/f7+//////r9/f/+//zz///78+Xh28XRvbTV8NLu+//////X8///0OD7+MXm7e7B0u7w6Ovivensz+XnyLzIv7qnxMP74drlxr/i5Ms9bsmkmamifoWm4NvR3cC++v/zyk78/v39//r7+f76/Pr9/4s5X4NFV25uZHRpJFhxPW9zXvz9+/L6+/z7+v/5/P/8/+r2uNVPjwwP4NT0yK/hWk16FhQdCwUJFWHR9diyTBAAAv//4fT//+728///7///8v//7r3EzrG/NX/1//j/co73//T9drf6/+raxKWRqmz5+fz7+9jV6D07GzEaARQtCgoJAwkAAAwMCggDAAoM/v////79//z//v/74//Bx/L//ff9/v796Pf17+ncwve87Pj48ffz8O3k8vLo5PP28/Po7uvz8PPs5+Di7uXx7ubIz+jd2/DM2+Lb19zt2ezw6u7v9O315erq7+vd6/n08PDz6ezx8PLq6fjw8+vs7ff09uz17fb19/Dy7fX1+PHs7fr+///+/+Ps+fv3+fv70cCwyv////7b8vL++fX05vL4+Pj/+//9+fr98/bw9N3qyv3w+9Hb+u7z1cvX1t/i9ODc8tjw8OmvwtX7/v7/+9X8/v///uD8/f////L8//3///7//v/+//7//////v/+/v7///7////+/rvO7tTb3ej28/Ds8vLs8/P7/v7//////f/y9vf///73//////z+9fn27Oro5uLb+vL/9f/58////v//9f72/05SSSEZHSAXEg0PKFpkS0w9QkRBT32MZ05yAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAADAwEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOjW6uHj3Pj38+7t7N7f4tzY4PH19/Xy8fbq4N/g29rb69jd8e3h2+jk4Ov3+fLy9vn7+fTa6fTu2OXs6e3p8fj+/P3z1a+AQCEAAAgKE1202/b8//7//vz9/v///v/93tny9vv7/fvv6vLj8fz++vHnzabo3e3OtayW6MHc2t7z9vv58/3w9fv13cDS/N7M2tXi3efb8f/U///RvvLj7unX9vL//+Xu0PnOyc3q6OvJuJzByfbM+cb74PnM/fnT1e/a+Pj5yQw+AAAAAgAAAAABAAAAAAAAAAAAAAAAAAAA37b0w+DC+9Lh6NHO/vz8//7/6fH6+/v//f78/v7////8//////7+/v7+/f7///79//77/v/+///8//z//v///v3+//3//v38/v78+v/+3/r//////v//7/v6+/r7/v7+///+//z9+v77+Pr7/f39//S23Onq8ubo5uPo7fz//f3///3+//v/+vb9+/LJ0vD0//z4/f76/f7///vt7/X3+fz9+////+X+89/OAAAAAAAAAAAAAP3+8/n+//7//f7/8v/7/ej37Pz/9vTCzMzl//3s/A0++8Dy8//+///S/f/59P///P//tv/z//////v///z//P78/v3+/ff9/NbLyc/J+v2q+Ku+tYCd+vXCqPjF5/LlwYyssPj5//X7///w//31///w7+Tq///1/fz69uzj6+Xc/unx6tng9+378/7+//X/63+5w3mivezW92DEs8mG1fr38vv08JRNvCan3vPN4WpA7/LZr7/jb2GsfF6Pt4eD36Fca4hJQtC/1dfU7lFPtpzn6P/8/v/9//7+/f///OrF/vv//fzR8Jn0++n/9Pvkm8Zl2HR1vzKoibGTI+73movh397H6fbZjUKx6MGfqZKKy+XMsNO/1fnP+mR2qMBq1qZqiKp3iIOmq2aGcXLs+nJykomgirWTk5LMaZyQptToeZ3t1pjvoq+2i8v17vT65JOjhHqEsZuYdZiSpoiUgX9xf5yPjYCIi2yhn334deXF6sf/+G89/Kkyzf/hx/LzUq/z+X1vcX/863F06tN6hfvzj/X2ct2djXjzkbWaufKw26768c7BoveZuqn80PS556H7uXRgP0hFW1x6wo1YtKXHXmN4kYR9lJSCMT1CYkzFlwAAALlOAAAAun8AAADnvHwAAPj89GgA9e6tBATw4AELE+TRZwAB0YkAAAC9aAAAAMxsAAAA68VkAADu/viGAPHqpwYG6tIBBgrmwXUBBAATHUZaXDMSFBIaNUc+HQAKAAA1NUpqUT9eQGd4RRwOAAD37/f1/fv///38/v/7///+//Dw8v3+/Q==","ring":[527,526,1265,528,524,525,533,1642,532,531,539,538,537,2578,2579,2572,2573,3628,2574,2566,2565,2569,3268,2567,2568,527,1264,529,530,536,535,534,540,2575,2576,2577,2571,2570,3267,2568],"patch":[4141,17],"pts":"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","mate":[0,1,2,248,4,5,6,390,8,9,10,11,12,13,14,15,16,17,18,19,250,251,252,253,253,390,341,258,286,257,259,448,262,466,372,446,266,267,268,269,270,271,310,273,274,275,276,277,278,279,280,281,282,283,284,285,441,287,288,289,290,306,408,293,294,295,296,297,298,299,276,301,302,303,304,305,292,325,408,309,310,311,312,313,314,315,316,317,318,318,320,321,322,366,94,324,324,326,327,328,329,330,331,332,333,334,335,336,337,338,254,340,463,467,343,344,345,346,347,348,349,350,351,352,342,354,355,264,412,331,466,360,361,463,363,364,365,366,367,383,369,370,371,265,374,380,375,376,377,378,379,151,152,381,382,463,353,398,384,385,386,387,368,373,164,391,392,393,168,394,395,396,397,414,399,175,400,401,402,403,404,405,406,415,408,409,410,411,412,413,413,304,416,417,418,195,419,197,420,199,200,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,444,359,345,448,449,450,451,452,453,447,455,456,457,458,459,460,461,462,464,465,465,388,260,3,130,20,21,22,24,110,25,26,29,27,30,247,31,32,130,127,143,36,37,38,39,40,41,42,43,44,45,70,47,48,49,50,51,52,53,54,55,28,57,58,59,60,61,76,63,64,65,66,67,68,69,70,71,72,73,191,75,61,77,62,79,42,81,82,83,84,85,86,87,89,89,90,91,92,93,96,77,97,98,99,100,101,129,103,104,105,106,107,108,109,25,111,26,124,114,115,227,117,118,119,120,121,122,123,156,125,126,127,128,129,226,131,132,155,134,135,136,137,138,162,140,141,142,34,163,144,146,147,148,149,150,145,153,154,139,158,159,160,161,246,162,7,165,166,167,169,170,171,172,157,174,176,177,178,179,180,181,182,78,62,185,186,187,188,190,173,183,192,193,194,196,198,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,56,222,223,225,225,35,234,31,229,230,231,232,233,234,235,236,237,238,239,240,241,242,133,243,244,130,113],"lip":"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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGw8AFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeMz9TV1lXTzokyWBkZWViX1xXTUIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQGBIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHBUADwAjKzY0AAAAJAAAAAAAJBoAAAAABQkQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAFgAAADrK1E1TRjgeICYsUFloSH94YHAzQQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH9/f39/f39/f39/f39/f39/gYGBgYGBgYGBgYGBgYGBgYEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==","plip":"OAAAAAAAAAAAAABLX3+Bk6az4wAAAAAAAAAAAAAAAAAAAAAAAD5gSFRlbz8AAAAAAAAAAAAAAAAANgAAAAAAAAAAAAAAAAAAS1xcAACYAAB/f3/hs6aUgYGOn604AACB1AAAAAAAAAAAACoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADUAAAAAAAAAAAAAAAAAAAAAAAQHAAVAAAAAAAAAAAAAIGOm7DXaFxXNAAAAAB/AAD+AAAAAAAAAB4ADwAAAAAAAAAaAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPmBIVGVjPwAAAAAAAAAAAAAAAAA2AAAAAAAAAAAAAAAAAABLXGsAAJgAAH9/f+GzppSBgZGfrTgAgZgAAAAAAAAAAAAqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1AAAAAAAAAAAAAAAAAAAABwAFQAAAAAAAAAAgY6bsNdrXFc0AAAAAH8AAP4AAAAeAA8AAAAAAAAAGgAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA","mir":"IAghCCIIIwgkCCUIJggnCCgIKQgqCCsILAgtCC4ILwgwCDEIMggzCDQINQg2CDcIOAg5CDoIOwg8CD0IPgg/CEAIQQhCCEMIRAhFCEYIRwhICEkISghLCEwITQhOCE8IUAhRCFIIUwhUCFUIVghXCFgIWQhaCFsIXAhdCF4IXwhgCGEIYghjCGQIZQhmCGcIaAhpCGoIawhsCG0IbghvCHAIcQhyCHMIdAh1CHYIdwh4CHkIegh7CHwIfQh+CH8IgAiBCIIIgwiECIUIhgiHCIgIiQiKCIsIjAiNCI4IjwiQCJEIkgiTCJQIlQiWCJcImAiZCJoImwicCJ0IngifCKAIoQiiCIMAhACFAIYAhwCIAKMIpAilCKYIpwioCKkIqgirCKwIrQiuCK8IsAixCLIIswi0CLUItgi3CLgIuQi6CLsIvAi9CKQAvgi/CMAIwQipAMIIwwjECMUIxgjHCMgIyQjKCMsIzAjNCM4IzwjQCNEI0gjTCNQI1QjWCNcI2AjZCNoI2wjcCN0I3gjfCOAIyQDhCOII4wjkCOUI5gjnCOgI6QjqCOsI7AjtCO4I7wjwCPEI8gjcAPMI9Aj1CPYI9wj4COMA+Qj6CPsI/Aj9CP4I6gD/CAAJ7QABCQIJAwkECQUJBgn0AAcJCAkJCQoJCwkMCfsADQkOCQ8JEAkRCRIJEwkUCRUJFgkXCRgJGQkaCRsJHAkdCR4JHwkgCSEJIgkjCSQJJQkmCScJKAkpCSoJKwksCS0JLgkvCTAJMQkyCTMJIwE0CTUJJgE2CTcJKQE4CTkJOgk7CS4BPAk9CT4JPwkzAUAJQQlCCUMJOAFECUUJRglHCT0BSAlJCUoJSwlMCU0JTglPCVAJUQlSCVMJVAlVCVYJVwlYCVkJWglbCVwJXQleCV8JYAlXAWEJYgljCWQJZQlmCWcJaAlpCWoJawlsCW0JbglvCXAJcQlyCWoBcwl0CXUJdgl3CXgJeQl6CXsJfAl9CX4JfwmACYEJggmDCYQJhQmGCYcJiAmJCYoJiwmMCY0JjgmPCZAJkQmSCZMJlAmVCZYJlwmYCZkJmgmbCZwJnQmeCZ8JoAmhCaIJowmkCaUJpgmnCagJqQmqCasJrAmtCa4JrwmwCbEJsgmzCbQJtQm2CbcJuAm5CboJuwm8Cb0Jvgm/CcAJwQnCCcMJxAnFCcYJxwnICckJygnLCcwJzQnOCccBzwnQCdEJ0gnTCdQJ1QnWCdcJ2AnSAdMB1AHZCdoJ2wncCd0J2gHeCd8J4AnhCeIJ4wnkCeUJ5gnnCegJ6QnqCesJ7AntCesB7AHtAe4B7wHwAe4J7wnwCfEJ8gnzCfQJ9Qn2CfcJ+An5Cf0B+gn7CfwJAQL9Cf4J/wkACgEKAgoIAgMKBAoLAgUKBgoHCggKCQoKCgsKDAoNCg4KDwoQChEKGQISChMKHAIUChUKFgoXChgKGQoaChsKHAodCh4KHwogCioCIQoiCiMKJAolCiYKJwoyAjMCKAopCioKKwosCi0KLgovCjAKMQoyCjMKNApBAjUKNgo3CjgKOQo6CjsKPAo9Cj4KPwpACkEKQgpDCkQKRQpGCkcKSApJCkoKSwpMCk0KTgpPClAKUQpSClMKVApiAlUKVgplAlcKWApZCmkCWgpbClwKbQJdCl4KXwpgCmEKcwJiCmMKZAplCmYKeQJnCmgKaQpqCmsKfwJsCm0KbgpvCnAKhQJxCnIKcwp0CnUKdgp3CngKeQp6CnsKfAp9Cn4KfwqACoEKggqDCoQKhQqGCocKiAqJCooKiwqMCo0KjgqPCpAKkQqSCpMKlAqVCqsCrAKtAq4CrwKwApYKlwqYCpkKmgqbCpwKnQqeCp8KoAqhCqIKowqkCqUKpgqnCqgKqQrFAqoKxwLIAqsKrAqtCq4KrwqwCrEKsgqzCrQKtQq2CrcKuAq5CroKuwq8Cr0Kvgq/CsAKwQrCCsMKxArFCsYKxwrICskKygrLCswKzQrOCs8K0ArRCtIK0wrUCtUK1grXCtgK2QraCtsK3ArdCvwC3grfCuAK4QriCuMKAwPkCuUK5grnCugK6QoKA+oK6wrsCu0K7grvChED8ArxCvIK8wr0CvUKGAP2CvcK+Ar5CvoK+wofA/wK/Qr+Cv8KAAsBCwILAwsECwULBgsHCwgLLQMJCwoLCwsMCw0LDgsPCzUDEAsRCxILEwsUCxULFgsXCxgLGQsaCxsLHAsdCx4LHwsgCyELIgsjCyQLSwMlC00DJgsnCygLKQsqCysLLAstCy4LLwswCzELMgszCzQLNQs2CzcLOAs5CzoLOws8Cz0LPgs/C0ALQQtCC0MLRAtFC0YLRwtIC0kLSgtLC0wLTQtOC08LUAtRC1ILUwtUC1ULVgtXC1gLWQtaC1sLXAtdC14LXwtgC2ELYgtjC2QLZQtmC2cLaAtpC2oLawtsC20LbgtvC3ALcQtyC3MLdAt1C3YLdwt4C3kLegt7C3wLfQt+C38LgAuBC4ILgwuEC4ULhguHC4gLiQuKC4sLjAuNC44LjwuQC5ELkguTC5QLlQuWC5cLmAuZC5oLmwucC50LngufC6ALoQuiC6MLpAulC6YLpwuoC6kLqgurC6wLrQuuC68LsAuxC7ILswu0C7ULtgu3C7gLuQu6C7sLvAu9C74LvwvAC8ELwgvDC8QLxQvGC8cLyAvJC8oLywvMC80LzgvPC9AL0QvSC9ML1AvVC9YL1wvYC9kL2gvbC9wL3QveC98L4AvhC+IL4wvkC+UL5gvnC+gL6QvqC+sL7AvtC+4L7wvwC/EL8gvzC/QL9Qv2C/cL+Av5C/oL+wv8C/0L/gv/CwAMAQwCDAMMBAwFDAYMBwwIDAkMCgwLDAwMDQwODA8MEAwRDBIMEwwUDBUMFgwXDBgMGQwaDBsMHAwdDB4MHwwgDCEMIgwjDCQMJQwmDCcMKAwpDCoMKwwsDC0MLgwvDDAMMQwyDDMMNAw1DDYMNww4DDkMOgw7DDwMPQw+DD8MQAxBDEIMQwxEDEUMRgxHDEgMSQxKDEsMTAxNDE4MTwxQDFEMUgxTDFQMVQxWDFcMWAxZDFoMWwxcDF0MXgxfDGAMYQxiDGMMZAxlDGYMZwxoDGkMagxrDGwMbQxuDG8McAxxDHIMcwx0DHUMdgx3DHgMeQx6DHsMfAx9DH4MfwyADKkEgQyCDIMMhAyFDIYMhwyIDIkMigyLDIwMtgSNDI4MjwyQDLsEkQySDJMMlAyVDJYMlwyYDJkMmgybDJwMnQyeDJ8MoAyhDKIMowzPBKQMpQzSBKYMpwyoDKkMqgyrDKwMrQyuDK8MsAyxDLIMswy0DLUMtgy3DLgMuQy6DLsMvAy9DL4MvwzADMEMwgzDDMQMxQzGDMcMyAzJDMoMywzMDM0MzgzPDNAM0QzSDNMM1AzVDNYM1wwFBdgM2QzaDNsM3AzdDN4M3wzgDOEM4gzjDOQM5QzmDOcM6AzpDOoM6wzsDO0M7gzvDPAM8QzyDPMM9Az1DPYM9wz4DPkM+gz7DPwM/Qz+DP8MAA0BDQINAw0EDQUNBg0HDQgNCQ0KDQsNDA0NDQ4NDw0QDRENEg1BBRMNFA0VDRYNFw0YDRkNGg1KBRsNHA0dDR4NHw0gDSENIg1TBSMNJA0lDSYNJw0oDSkNKg0rDSwNLQ0uDS8NMA0xDTINMw00DTUNNg03DTgNOQ06DTsNPA09DT4NPw1ADUENQg1DDUQNRQ1GDUcNSA1JDUoNSw1MDU0NTg1PDVANUQ1SDVMNVA1VDVYNVw1YDVkNWg1bDVwNXQ1eDV8NkQVgDWENYg1jDWQNZQ1mDWcNaA1pDWoNaw1sDW0Nbg1vDXANcQ1yDXMNdA11DXYNdw14DXkNeg2tBXsNfA19DX4Nfw2ADYENgg22BYMNhA2FDYYNhw2IDYkNig2LDYwNjQ2ODY8NkA2RDZINkw2UDZUNlg3LBZcNmA2ZDZoNmw2cDZ0Nng2fDaANoQ2iDaMNpA2lDaYNpw2oDd4FqQ2qDasNrA2tDa4Nrw2wDbENsg2zDbQNtQ3sBbYNtw24DbkNug27DbwNvQ2+Db8NwA3BDcINww3EDcUNxg3+BccNyA3JDcoNyw3MDc0Nzg3PDdAN0Q3SDdMN1A3VDdYN1w3YDdkN2g3bDdwNFQbdDd4N3w3gDeEN4g3jDeQN5Q3mDecN6A3pDeoN6w3sDe0NJwbuDe8N8A3xDfIN8w30DfUN9g33DfgNMwb5DfoN+w38Df0N/g3/DQAOAQ4CDgMOBA4FDgYOBw4IDgkOCg4LDgwODQ4ODg8OSwYQDhEOEg4TDhQOFQ4WDhcOGA4ZDhoOGw4cDh0OHg4fDlwGIA4hDiIOIw5hBiQOJQ4mDicOKA4pDioOKw4sDi0OLg4vDjAOMQ4yDnEGMw40DjUONg43DjgOOQ46DjsOPA58Bj0OPg4/DkAOQQ5CDkMORA5FDoYGRg5HDkgOSQ5KDksOTA5NDk4OTw5QDlEOUg5TDlQOVQ5WDlcOWA5ZDloOWw5cDl0OXg5fDmAOYQ5iDmMOZA5lDmYOZw5oDmkOag5rDmwObQ5uDm8OcA5xDnIOcw50DnUOdg53DngOeQ56DnsOfA59Dn4Ofw6ADoEOgg6DDoQOhQ6GDocOiA6JDooOiw6MDo0Ojg6PDpAOkQ6SDpMOlA6VDpYOlw6YDpkOmg6bDpwOnQ6eDp8OoA6hDqIOow6kDqUOpg6nDqgOqQ6qDqsOrA6tDq4Orw6wDrEOsg6zDrQOtQ62DrcOuA65DroOuw68Dr0Ovg6/DsAOwQ7CDsMOxA7FDsYOxw7IDskOyg7LDswOzQ7ODs8O0A7RDtIO0w7UDtUO1g7XDtgO2Q7aDtsO3A7dDt4O3w4hB+AO4Q7iDuMO5A7lDuYO5w7oDisH6Q7qDusO7A7tDu4O7w7wDvEO8g7zDvQO9Q72DvcO+A75DvoO+w78Dv0O/g7/DgAPAQ8CDwMPBA8FDwYPBw8IDwkPCg8LDwwPDQ8ODw8PEA8RDxIPEw8UDxUPFg8XDxgPGQ8aDxsPHA8dDx4PHw8gDyEPIg8jDyQPJQ8mDycPKA8pDyoPKw8sDy0PLg8vDzAPMQ8yDzMPNA81DzYPNw84DzkPOg87DzwPPQ8+Dz8PQA9BD0IPQw9ED0UPRg9HD0gPSQ9KD0sPTA9ND04PTw9QD1EPUg9TD1QPVQ9WD1cPWA9ZD1oPWw9cD10PXg9fD2APYQ9iD2MPZA9lD2YPZw9oD2kPag9rD2wPbQ9uD28PcA9xD3IPcw90D3UPdg93D3gPeQ96D3sPfA99D34Pfw+AD4EPgg+DD4QPhQ+GD4cPiA+JD4oPiw+MD40Pjg+PD5APkQ+SD5MPlA+VD5YPlw+YD5kPmg+bD5wPnQ+eD58PoA+hD6IPow+kD6UPpg+nD6gPqQ+qD6sPrA+tD64Prw+wD7EPsg+zD7QPtQ+2D7cPuA+5D7oPuw+8D70Pvg+/D8APwQ/CD8MPxA/FD8YPxw/ID8kPyg/LD8wPzQ/OD88P0A/RD9IP0w/UD9UP1g/XD9gP2Q/aD9sP3A8AAAEAAgADAAQABQAGAAcACAAJAAoACwAMAA0ADgAPABAAEQASABMAFAAVABYAFwAYABkAGgAbABwAHQAeAB8AIAAhACIAIwAkACUAJgAnACgAKQAqACsALAAtAC4ALwAwADEAMgAzADQANQA2ADcAOAA5ADoAOwA8AD0APgA/AEAAQQBCAEMARABFAEYARwBIAEkASgBLAEwATQBOAE8AUABRAFIAUwBUAFUAVgBXAFgAWQBaAFsAXABdAF4AXwBgAGEAYgBjAGQAZQBmAGcAaABpAGoAawBsAG0AbgBvAHAAcQByAHMAdAB1AHYAdwB4AHkAegB7AHwAfQB+AH8AgACBAIIAiQCKAIsAjACNAI4AjwCQAJEAkgCTAJQAlQCWAJcAmACZAJoAmwCcAJ0AngCfAKAAoQCiAKMApQCmAKcAqACqAKsArACtAK4ArwCwALEAsgCzALQAtQC2ALcAuAC5ALoAuwC8AL0AvgC/AMAAwQDCAMMAxADFAMYAxwDIAMoAywDMAM0AzgDPANAA0QDSANMA1ADVANYA1wDYANkA2gDbAN0A3gDfAOAA4QDiAOQA5QDmAOcA6ADpAOsA7ADuAO8A8ADxAPIA8wD1APYA9wD4APkA+gD8AP0A/gD/AAABAQECAQMBBAEFAQYBBwEIAQkBCgELAQwBDQEOAQ8BEAERARIBEwEUARUBFgEXARgBGQEaARsBHAEdAR4BHwEgASEBIgEkASUBJwEoASoBKwEsAS0BLwEwATEBMgE0ATUBNgE3ATkBOgE7ATwBPgE/AUABQQFCAUMBRAFFAUYBRwFIAUkBSgFLAUwBTQFOAU8BUAFRAVIBUwFUAVUBVgFYAVkBWgFbAVwBXQFeAV8BYAFhAWIBYwFkAWUBZgFnAWgBaQFrAWwBbQFuAW8BcAFxAXIBcwF0AXUBdgF3AXgBeQF6AXsBfAF9AX4BfwGAAYEBggGDAYQBhQGGAYcBiAGJAYoBiwGMAY0BjgGPAZABkQGSAZMBlAGVAZYBlwGYAZkBmgGbAZwBnQGeAZ8BoAGhAaIBowGkAaUBpgGnAagBqQGqAasBrAGtAa4BrwGwAbEBsgGzAbQBtQG2AbcBuAG5AboBuwG8Ab0BvgG/AcABwQHCAcMBxAHFAcYByAHJAcoBywHMAc0BzgHPAdAB0QHVAdYB1wHYAdkB2wHcAd0B3gHfAeAB4QHiAeMB5AHlAeYB5wHoAekB6gHxAfIB8wH0AfUB9gH3AfgB+QH6AfsB/AH+Af8BAAICAgMCBAIFAgYCBwIJAgoCDAINAg4CDwIQAhECEgITAhQCFQIWAhcCGAIaAhsCHQIeAh8CIAIhAiICIwIkAiUCJgInAigCKQIrAiwCLQIuAi8CMAIxAjQCNQI2AjcCOAI5AjoCOwI8Aj0CPgI/AkACQgJDAkQCRQJGAkcCSAJJAkoCSwJMAk0CTgJPAlACUQJSAlMCVAJVAlYCVwJYAlkCWgJbAlwCXQJeAl8CYAJhAmMCZAJmAmcCaAJqAmsCbAJuAm8CcAJxAnICdAJ1AnYCdwJ4AnoCewJ8An0CfgKAAoECggKDAoQChgKHAogCiQKKAosCjAKNAo4CjwKQApECkgKTApQClQKWApcCmAKZApoCmwKcAp0CngKfAqACoQKiAqMCpAKlAqYCpwKoAqkCqgKxArICswK0ArUCtgK3ArgCuQK6ArsCvAK9Ar4CvwLAAsECwgLDAsQCxgLJAsoCywLMAs0CzgLPAtAC0QLSAtMC1ALVAtYC1wLYAtkC2gLbAtwC3QLeAt8C4ALhAuIC4wLkAuUC5gLnAugC6QLqAusC7ALtAu4C7wLwAvEC8gLzAvQC9QL2AvcC+AL5AvoC+wL9Av4C/wIAAwEDAgMEAwUDBgMHAwgDCQMLAwwDDQMOAw8DEAMSAxMDFAMVAxYDFwMZAxoDGwMcAx0DHgMgAyEDIgMjAyQDJQMmAycDKAMpAyoDKwMsAy4DLwMwAzEDMgMzAzQDNgM3AzgDOQM6AzsDPAM9Az4DPwNAA0EDQgNDA0QDRQNGA0cDSANJA0oDTANOA1IQTxBRA1IDVRBcEFUDVgNXA1oQWQNeEFsDXANTEF4DXwNgA2EDYgNjA2QDZQNmA2cDaANpA2oDawNsA20DbgNvA3ADcQNyA3MDdAN1A3YDdwN4A3kDegN7A3wDfQN+A38DgAOBA4IDgwOEA4UDhgOHA4gDiQOKA4sDjAONA44DjwOQA5EDkgOTA5QDlQOWA5cDmAOZA5oDmwOcA50DngOfA6ADoQOiA6MDpAOlA6YDpwOoA6kDqgOrA6wDrQOuA68DsAOxA7IDswO0A7UDtgO3A7gDuQO6A7sDvAO9A74DvwPAA8EDwgPDA8QDxQPGA8cDyAPJA8oDywPMA80DzgPPA9AD0QPSA9MD1APVA9YD1wPYA9kD2gPbA9wD3QPeA98D4APhA+ID4wPkA+UD5gPnA+gD6QPqA+sD7APtA+4D7wPwA/ED8gPzA/QD9QP2A/cD+AP5A/oD+wP8A/0D/gP/AwAEAQQCBAMEBAQFBAYEBwQIBAkECgQLBAwEDQQOBA8EEAQRBBIEEwQUBBUEFgQXBBgEGQQaBBsEHAQdBB4EHwQgBCEEIgQjBCQEJQQmBCcEKAQpBCoEKwQsBC0ELgQvBDAEMQQyBDMENAQ1BDYENwQ4BDkEOgQ7BDwEPQQ+BD8EQARBBEIEQwREBEUERgRHBEgESQRKBEsETARNBE4ETwRQBFEEUgRTBFQEVQRWBFcEWARZBFoEWwRcBF0EXgRfBGAEYQRiBGMEZARlBGYEZwRoBGkEagRrBGwEbQRuBG8EcARxBHIEcwR0BHUEdgR3BHgEeQR6BHsEfAR9BH4EfwSABIEEggSDBIQEhQSGBIcEiASJBIoEiwSMBI0EjgSPBJAEkQSSBJMElASVBJYElwSYBJkEmgSbBJwEnQSeBJ8EoAShBKIEowSkBKUEpgSnBGIQqgSrBKwErQSuBK8EsASxBLIEswS0BLUEtwS4BLkEYBC8BL0EvgS/BMAEwQTCBMMExATFBMYExwTIBMkEygTLBMwEzQTOBNAEYxDTBNQE1QTWBNcE2ATZBNoE2wTcBN0E3gTfBOAE4QTiBOME5ATlBOYE5wToBOkE6gTrBOwE7QTuBO8E8ATxBPIE8wT0BPUE9gT3BPgE+QT6BPsE/AT9BP4E/wQABQEFAgUDBQQFBgUHBQgFCQUKBQsFDAUNBQ4FDwUQBREFEgUTBRQFFQUWBRcFGAUZBRoFGwUcBR0FHgUfBSAFIQUiBSMFJAUlBSYFJwUoBSkFKgUrBSwFLQUuBS8FMAUxBTIFMwU0BTUFNgU3BTgFOQU6BTsFPAU9BT4FPwVABUIFQwVEBUUFRgVHBUgFSQVLBUwFTQVOBU8FUAVRBVIFVAVVBVYFVwVYBVkFWgVbBVwFXQVeBV8FYAVhBWIFYwVkBWUFZgVnBWgFaQVqBWsFbAVtBW4FbwVwBXEFcgVzBXQFdQV2BXcFeAV5BXoFewV8BX0FfgV/BYAFgQWCBYMFhAWFBYYFhwWIBYkFigWLBYwFjQWOBY8FkAWSBZMFlAWVBZYFlwWYBZkFmgWbBZwFnQWeBZ8FoAWhBaIFowWkBaUFpgWnBagFqQWqBasFrAWuBa8FsAWxBbIFswW0BbUFtwW4BbkFugW7BbwFvQW+Bb8FwAXBBcIFwwXEBcUFxgXHBcgFyQXKBcwFzQXOBc8F0AXRBdIF0wXUBdUF1gXXBdgF2QXaBdsF3AXdBd8F4AXhBeIF4wXkBeUF5gXnBegF6QXqBesF7QXuBe8F8AXxBfIF8wX0BfUF9gX3BfgF+QX6BfsF/AX9Bf8FAAYBBgIGAwYEBgUGBgYHBggGCQYKBgsGDAYNBg4GDwYQBhEGEgYTBhQGZRAXBhgGGQYaBhsGHAYdBh4GHwYgBiEGIgYjBiQGJQYmBigGKQYqBisGLAYtBi4GLwYwBjEGMgY0BjUGNgY3BjgGOQY6BjsGPAY9Bj4GPwZABkEGQgZDBkQGRQZGBkcGSAZJBkoGTAZNBk4GTwZQBlEGUgZTBlQGVQZWBlcGWAZZBloGWwZdBl4GXwZgBmIGYwZkBmUGZgZnBmgGaQZqBmsGbAZtBm4GbwZwBnIGVhB0BnUGdgZ3BngGeQZ6BnsGfQZ+Bn8GgAaBBoIGgwaEBoUGhwaIBlsQigaLBowGjQaOBo8GkAaRBpIGkwaUBpUGlgaXBpgGmQaaBpsGnAadBp4GnwagBqEGogajBqQGpQamBqcGqAapBqoGqwasBq0GrgavBrAGsQayBrMGtAa1BrYGtwa4BrkGuga7BrwGvQa+Br8GwAbBBsIGwwbEBsUGxgbHBsgGyQbKBssGzAbNBs4GzwbQBtEG0gbTBtQG1QbWBtcG2AbZBtoG2wbcBt0G3gbfBuAG4QbiBuMG5AblBuYG5wboBukG6gbrBuwG7QbuBu8G8AbxBvIG8wb0BvUG9gb3BvgG+Qb6BvsG/Ab9Bv4G/wYABwEHAgcDBwQHBQcGBwcHCAcJBwoHCwcMBw0HDgcPBxAHEQcSBxMHFAcVBxYHFwcYBxkHGgcbBxwHHQceBx8HIAciByMHJAclByYHJwcoBykHKgcsBy0HLgcvBzAHMQcyBzMHNAc1BzYHNwc4BzkHOgc7BzwHPQc+Bz8HQAdBB0IHQwdEB0UHRgdHB0gHSQdKB0sHTAdNB04HTwdQB1EHUgdTB1QHVQdWB1cHWAdZB1oHWwdcB10HXgdfB2AHYQdiB2MHZAdlB2YHZwdoB2kHagdrB2wHbQduB28HcAdxB3IHcwd0B3UHdgd3B3gHeQd6B3sHfAd9B34HfweAB4EHggeDB4QHhQeGB4cHiAeJB4oHiweMB40HjgePB5AHkQeSB5MHlAeVB5YHlweYB5kHmgebB5wHnQeeB58HoAehB6IHowekB6UHpgenB6gHqQeqB6sHrAetB64HrwewB7EHsgezB7QHtQe2B7cHuAe5B7oHuwe8B70Hvge/B8AHwQfCB8MHxAfFB8YHxwfIB8kHygfLB8wHzQfOB88H0AfRB9IH0wfUB9UH1gfXB9gH2QfaB9sH3AfdB94H3wfgB+EH4gfjB+QH5QfmB+cH6AfpB+oH6wfsB+0H7gfvB/AH8QfyB/MH9Af1B/YH9wf4B/kH+gf7B/wH/Qf+B/8HAAgBCAIIAwgECAUIBggHCAgICQgKCAsIDAgNCA4IDwgQCBEIEggTCBQIFQgWCBcIGAgZCBoIGwgcCB0IHggfCAUQBhAHEAgQCRAKEAsQDBANEA4QDxAQEBEQEhATEBQQFRAWEBcQGBAZEBoQGxAcEB0QHhAfECAQIRAiECMQJBAlECYQJxAoECkQKhArECwQ3Q/eD98P4A/hD+IP4w/kD+UP5g/nD+gP6Q/qD+sP7A/tD+4P7w/wD/EP8g/zD/QP9Q/2D/cP+A/5D/oP+w/8D/0P/g//DwAQARACEAMQBBA9EDwQOxA6EDkQOBA3EDYQNRA0EDMQMhAxEDAQLxAuEC0QThBNEEwQSxBKEEkQSBBHEEYQRRBEEEMQQhBBEEAQPxA+ECgLKQs2CycLNQs0CysLNA7tDS0LMQswC0gOLAs+DjILLwuQDI0MgAylDOAO3Q0=","size":[1024,1184,1024],"eyes":[[-0.03229,1.76635,0.14222],[0.03229,1.76635,0.14222]]};
/* Two faces for those who take no selfie: the average of about twenty painted (never existing) people each. Made by tools/avg.py. */
const MF_DEF=[{"face":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwQDAwQEBAQFBQQFBwsHBwYGBw4KCggLEA4RERAOEA8SFBoWEhMYEw8QFh8XGBsbHR0dERYgIh8cIhocHRz/2wBDAQUFBQcGBw0HBw0cEhASHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBz/wAARCAH0AZADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDvqKKK8E+jCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACijmm0AOzSZpKVVZyQisxH90ZoAM0ZqePT7uZcpAcf7RC/zrRg8LXkzrvngjQ9SCSR+GOfzpXQGNmjPvXVQ+C4hJme/keP0jjCnP1JP8qvr4F0tutzff99p/8TQK5w2fejPvXfDwDpJ63V//AN/E/wDiacPh/o5P/H1qH/fxP/iKYuZHn+fejPvXoY+Hmj/8/Wof9/E/+IoPw80f/n61D/v4n/xFFg50eeZ96M+9egH4f6OD/wAfWof9/E/+Ipp8A6SOl1f/APfxP/iaA5kcDn3ozXct4F0telzff99p/wDE1Qm8FxGTMF/IkfpJGGOfqCP5Uh3Ry2aM1sT+FryF32TwSIOhJIJ/DHH51nSafdwrl4Dj/ZIb+VF0MgzS5pGVkIDqyk/3hikpgOoptO5oAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACigDPSqN3fgfuoDukPVh0Wk3YC8SFGTwKZvXOBzVOBGPzOxZj3NXY0xjjmo5yrFiNVGDjJ96vW2WNQQQljk1owxgY4qbjsXLZea1oO1Z9snStKL5frTQmi0gywFXIxnvVSIGrkYyOatGbJlUVMo/Co06VIvvVozZIAMdaCBjrQMdKDjkUySNh+NQsoqZvao36UmUitIMd6puMMRV2QYHFU5QahmiKU/esm5XmtiX5vrWbcp1qDRIw7nKmqMiqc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/PtXWoqQxLDDGkUKDCxxqFVR7AVorIjlb3KWj6TbaDYi1tQSTzJK33pG9T/h2q7RRQWFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUA46UUUAUr/RtP1RxJdWymYDAlQlX6Y5I6498isK48L31mpewuhcqDxFL8r47fN0J/Kuqo6UBY4GXXp9Mna3vY2gmU4Kt/Q9D1HSrEfiqIgDeOa7kSsO9R3CRXkflXMMc8Wc7JVDDP0NKyDU5M+I42Aw4oHiONQcuK35dD0meJon0y0CsMEpEEb8CMEfhRFoekwRLEmmWhVRgF4g7fiTkn8aLINTl5PFUQBG8cVXi16fU51t7KNp5mOAq/1PQdD1rvbdIrOPyraGOCLOdkShRn6CpDKx707INTkrfwvfXih7+6FspPMUXzPjvlugP51u2GjafpbmS1tlExGDK5LP0xwT0z7YFXetFAWAnPWiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA//9k=","pts":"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","ptz":"NHFCXB9vAmJJWbZayGi6g9VpRWYXZ4VyTHWveFV6i3m7eNJ6lIN2YMxp658Xfqp+v3+HhMF+l3nHerB6ZH1LiImM7oQmn3iNoHsQckB2THYufAl5un4Kirtc5llkfzJ4LW0Db02Ewlw2csd3E5BHbJ9584kgxZNwjXDWiFiFW3pYcZpuEGxCcoGDZ24jgl+RUXNmd798OXL2h8aEOoWzZjh/9ntqeY6DJntfeW16LHslgcCA/H/AgWt9WbzaaSCF4YTdcFp3gXBHe4J98nLpgOV4l3IZh8xnYmgNahGCPY42f0SE7XRHZpSW3ojwgpN/6n05e8Fr4ZaLhrJgfHakskB1n3arhUtov8jffz9hP6M9sPqvM6qPlq+RSGpzeVGT8n/Lfj2Gg5tzlUqg2qYoZguUz367f+l/W4sxfrN8J3xGfX1/Y6fRgehxvHiwbVNyBWzpnZiXS4yHuz5+m2uti5eZv7GHfax8X3znfSSEs4MAg62CKIPojchwJXrge22APptWccOIul8qZpVkpW17hhmFA4bijRl9oYsIgHR/E4elh+pyw5SMkW2MCKBwk+ywEYR+cQtlyWyaX4t3QHaQdqZ5DXxviZ+huIbpgiWAyX7DffN8SblwcFln4l8/Y1pjWXOfYUFqS33leIN2BoIYgQJiR4bMaeufF36/fxGCE4ZgfrB6l3lkfRiBpYmJjDeHpLJRk6B7EHJAdkx2LnwJeTF+Coq7XOZZI4IyeC1tA29NhMJcNnLHdxOQR2zHevOJIMWTcI1wSYn2h1t6WHGabhBsQnKBg2duzYRfkVFzZndtgDly1oj1hHCHs2a6fvZ7anmOgyZ7X3lteix7wIBTgPx/wIFrfcbI4YTGhN1wWneBcEd7gn2fdumA5XiXchmHzGdiaA1qx4Q9jsF+i4btdEdmn6HeiPCCk3/qfTl7wWvhlluLsmB8dgK+c3lrem+JS2i/yEqAP2E/oz2w+q8zqmOnr5FIanN5Jp/RgfJ/PYaDm3OVSqDapst+z367f4+Ws3wnfEZ9fX8GgqKvuoO8eLBtU3LpnZiXS4yHuzF+m2uXmb+xh32sfF98530khGiFWIWtgiiD6I3IcOB7Pn6zgz6bVnHDiCpmpW0DhuKNGX2hiwiAdH8Th6WH6nLDlIyRbYwIoHCT7LARhH5xC2XJbJpfn3lAdpB2DXxdfniNSblLiOmCJYDJfsN983wJxnBwWWfiXz9jWmNZc59hQWrff0t95XirhUSE"},{"face":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwQDAwQEBAQFBQQFBwsHBwYGBw4KCggLEA4RERAOEA8SFBoWEhMYEw8QFh8XGBsbHR0dERYgIh8cIhocHRz/2wBDAQUFBQcGBw0HBw0cEhASHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBz/wAARCAH0AZADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDvqKKK8E+jCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAzSZoNIAT0GTQAuaM1JHazy/ciJ+vH86txaHdzAHdEmeoJOR+QpXAoZpM10UHhVGcGW7dk9EQKfzJP8qtr4RsD1nuv++l/+JoFzI5LPvRn3rsB4O08/8t7vH++v/wATTx4L04jme8/77X/4mmLmRxmfejPvXbDwRpp/5eL3/vtf/iaD4I00f8vF7/32v/xNFg5kcTn3oz712Z8F6cBxPef99r/8TTD4O08f8t7vH++v/wATQPmRx+aXNdY3hGwHSe6/76X/AOJqpP4VRXJiu3VPR0DH8wR/KkHMjns0Zq/Lod3CCd0T46AE5P5iqklrPF9+Ij6c/wAqBkeaXNNII6jB96UUwFooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiis/WtYg0S13SHdcyAiKIHlj6+wHrQBo7TgnsO9VmvYAxRX3uOCF55rjEu77VWBu52dSchFG1R7YH0HWuisYAiqMYxSegk7mrG5kIJAA9KuQLuNVYUzWnbQkY9KkZdt06elakIGKpwL0q/EvNCEy3HxirK81DEKsKM4NUiGSr0p4GaRRntUoGKokUYxQcYpRjNBxmgRCRimN0qcjNRMMdqBlZuKrSc5q2wxk1XlFSykZ0wGKy7hOvpWvKvNUJ161LLRgzrtNU5HMZJABHpWrcwk59KzJkxQMhW9gLBGfY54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7n3qSiiqAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAgubK3vNpmjyyfdYEgj8qqPY3NsM2splUfwSHDfgen8q0qKTVxp2Mn+22tZPLuFMcg7NVuPX4j0kH51cDEd6bIqTLtlRXXrtYZFLlK5ho1uM/wAY/Og63GP4x+dRPYWciFTawgHg7VCn8xzQlhZxoFFrCQOBuUMfzPNFg5hkmvxDrIPzqp/bbXUnl26mSQ9lrVjVIV2xIqL12qMCnFie9HKHMZiWNzcjN1KYlP8ABGct+J6fzq3bWVvZ7jDHhn+8xJJP51PRTSsS3cKKKKYgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA//Z","pts":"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","ptz":"NXABXINuUWLzWH9aIWlkhNdrKWlqa4Bx9nMad+94THiXd355boDEX1lpGqFufjZ/PIAkhf5+D3rZetp7q35uiZ+K24WyoMOOInskcfB0sXV5exd4PH6qiK1c7lkjgYN46myRbj6Eylxhc4d5kJEGbiN6aogEwx5w7m+Hhy6EA3w3cZ9vRG3VdPSEbXC5g6qSR3KodhJ8uHGwhoGDHYRKZr5+8Xr1d1GBIXp1eEh5BXoAgJB/x359gJ18CrxJadKDkoNPcOp21m9Ve8p9zXLqgbl5k3NBhtJp5WoMba+CHI9lf1yFSXX2ZZ+XlYmEgyCAQ36we0Jsd5fZh0Fga3YXtFx1SXaYhgxogMcBgA5hu6Far/mvJ6j2l4WPxWlTeeqUgIBPfwSFeZoPkhufUqadadaPUX8UgAeAvIxjfiJ99nxNfpSA+ahmgt1wSHhIbYRxJG3znL+WFYkkun5+6WsIh2OXh7DzfBp8xnuLfc2DjYL6gZ6BI4KhjBlxE3tYfJB/iJk0cpqHsl9eZn5kgm28gp2BfIPLjA18WYu6frp+34W6hMly2ZO2kHKLYJ7ekUKvMIOrccZkemydX1l4xXaLdxV7lH2FimWi04fVg9uADH8lfil9YbkfcLNnz1/sYh1jyXIwYYhpf309efh2C4NPglFiG4dZaRqhbn48gK+C6Ya6ftp7D3qrfk+CEoufijWIF7TqlCJ7JHHwdLF1eXsXeK59qoitXO5ZuYODeOpskW4+hMpcYXOHeZCRBm7ZemqIBMMecO5v+oewhgN8N3Gfb0Rt1XT0hG1wY4aqkkdyqHaQf7hxh4evgzWGSmY8fvF69XdRgSF6dXhIeQV6kH8rf8d+fYCdfGnIkoOBg09w6nbWb1V7yn1JduqBuXmTc0GG0mnlagxtloUcj/5+2YdJdfZlZaKViYSDIIBDfrB7Qmx3l7yMQWBrdl6/wXnFeYWKDGiAx5GADmG7oVqv+a8nqPmohY/FaVN5sqBmgoCABIV5mg+SG59Spk9/UX8UgPaXIn32fE1+lIALgx6yZIRIeEhthHHznL+WFYkkumN+6Wtjl4ew83wafMZ7i33NgzmELoSegSOCoYwZcVh8fn6NgoiZNHKah15mgm18g8uMDXxZi7p+un7fhbqEyXLZk7aQcotgnt6RQq8wg6txxmR6bJ1fI3rFdot3lH3Zf8OOYbluidWD24AMfyV+KX3exR9ws2fPX+xiHWPJcjBhiGkBgH99PXmYhlyF"}];
/* ---------- the face from a photo on a clean head (cleanhead.js) ---------- */
// The points found on the photo are laid over the head in space; the head takes the shape of the face, then the photo is
// thrown on it like light from a projector. Everything the camera did not see is spread from the skin around it, so there
// are no seams: ears, neck and the back belong to the same surface and the same colour.
let mfData=null;
function mfHead(){if(mfData)return mfData;const C=ME_CLEAN,n=C.n,q=meB64(C.pos),pos=new Float32Array(n*3),u=meB64(C.uv),uv=new Float32Array(n*2),pp=meB64(C.pts,Int16Array),P=new Float64Array(1404),l=meB64(C.lip,Int8Array),pl=meB64(C.plip,Int8Array);
 for(let i=0;i<q.length;i++)pos[i]=C.lo[i%3]+q[i]/65535*C.sz[i%3];for(let i=0;i<u.length;i++)uv[i]=u[i]/65535;for(let i=0;i<1404;i++)P[i]=pp[i]/30000+(i%3===1?1.5:0);
 const m=mfData={n,pos,uv,idx:meB64(C.idx),kind:meB64(C.kind,Uint8Array),si:meB64(C.si,Uint8Array),sw:meB64(C.sw,Uint8Array),ao:meB64(C.ao,Uint8Array),src:meB64(C.src),mir:meB64(C.mir),lip:Float32Array.from(l,v=>v/127*.016),P,plip:Float32Array.from(pl,v=>v/127*.016),mate:C.mate,ring:C.ring,size:C.size,eyes:C.eyes};
 // the system of the smooth field is always the same: solved once
 const A=[];for(let k=0;k<468;k++)A.push([P[k*3],P[k*3+1],P[k*3+2],m.plip[k]]);
 m.anchors=[[0,1.885,.05],[0,1.86,-.02],[0,1.79,-.045],[0,1.72,-.03],[.06,1.85,.05],[-.06,1.85,.05],[.085,1.80,.03],[-.085,1.80,.03],[.05,1.83,-.03],[-.05,1.83,-.03],[0,1.60,-.02],[.06,1.62,.0],[-.06,1.62,.0],[.06,1.56,.03],[-.06,1.56,.03],[0,1.555,.10],[.04,1.56,.08],[-.04,1.56,.08],[0,1.5,.12],[.1,1.5,0],[-.1,1.5,0],[0,1.5,-.08]];
 for(const a of m.anchors)A.push([...a,0]);m.A=A;const N=A.length+1,M=new Float64Array(N*N),piv=new Int32Array(N);
 for(let i=0;i<N-1;i++){for(let j=0;j<N-1;j++)M[i*N+j]=Math.hypot(A[i][0]-A[j][0],A[i][1]-A[j][1],A[i][2]-A[j][2],A[i][3]-A[j][3]);M[i*N+i]=-(i<468?MF.soft:.0005);M[i*N+N-1]=M[(N-1)*N+i]=1}
 for(let c=0;c<N;c++){let b=c;for(let r=c+1;r<N;r++)if(Math.abs(M[r*N+c])>Math.abs(M[b*N+c]))b=r;piv[c]=b;if(b!==c)for(let k=0;k<N;k++){const t=M[b*N+k];M[b*N+k]=M[c*N+k];M[c*N+k]=t}const d=1/M[c*N+c];for(let r=c+1;r<N;r++){const f=M[r*N+c]*=d;if(f)for(let k=c+1;k<N;k++)M[r*N+k]-=f*M[c*N+k]}}
 m.solve=R=>{const w=R.length/N;for(let c=0;c<N;c++){const b=piv[c];if(b!==c)for(let k=0;k<w;k++){const t=R[b*w+k];R[b*w+k]=R[c*w+k];R[c*w+k]=t}}for(let r=0;r<N;r++)for(let c=0;c<r;c++){const f=M[r*N+c];if(f)for(let k=0;k<w;k++)R[r*w+k]-=f*R[c*w+k]}for(let r=N-1;r>=0;r--){for(let c=r+1;c<N;c++){const f=M[r*N+c];for(let k=0;k<w;k++)R[r*w+k]-=f*R[c*w+k]}for(let k=0;k<w;k++)R[r*w+k]/=M[r*N+r]}return R};
 m.N=N;return m}
const MF={soft:.0022,sym:.8,skull:.85,deep:.45};
// photo points in space (x right, y up, z to the viewer; unit: width of the photo piece) over the head: turn, size, place
function mfFit(cfg){
 const m=mfHead(),P=m.P,U=Float64Array.from(meB64(cfg.pts),v=>v/65535),Z=meB64(cfg.ptz),F=new Float64Array(1404),W=new Float64Array(468).fill(1);
 for(let k=0;k<468;k++){F[k*3]=U[k*2]-.5;F[k*3+1]=-(U[k*2+1]-.5)*1.25;F[k*3+2]=-(Z[k]/65535-.5)}
 for(const k of ME_OVAL)W[k]*=.4;for(const k of [...ME_LIPUP,...ME_LIPLOW,13,14,78,308,80,81,82,310,311,312,87,88,95,178,317,318,324,402])W[k]*=.15;
 let R,S,tf,th;for(let it=0;it<3;it++){tf=[0,0,0];th=[0,0,0];const sw=W.reduce((a,b)=>a+b,0);for(let k=0;k<468;k++)for(let a=0;a<3;a++){tf[a]+=W[k]*F[k*3+a]/sw;th[a]+=W[k]*P[k*3+a]/sw}
  const M=new Float64Array(9);for(let k=0;k<468;k++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)M[a*3+b]+=W[k]*(P[k*3+a]-th[a])*(F[k*3+b]-tf[b]);
  const inv=m=>{const [a,b,c,d,e,f,g,h,i]=m,D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);return[(e*i-f*h)/D,(c*h-b*i)/D,(b*f-c*e)/D,(f*g-d*i)/D,(a*i-c*g)/D,(c*d-a*f)/D,(d*h-e*g)/D,(b*g-a*h)/D,(a*e-b*d)/D]};
  let Q=[...M];for(let q=0;q<40;q++){const I=inv(Q),g=Math.sqrt(Math.hypot(...I)/Math.hypot(...Q));Q=Q.map((v,i)=>.5*(v*g+I[(i%3)*3+(i/3|0)]/g))}R=Q;
  let up=0,dn=0;const e=new Float64Array(468);for(let k=0;k<468;k++)for(let a=0;a<3;a++){let q=0;for(let b=0;b<3;b++){q+=R[a*3+b]*(F[k*3+b]-tf[b]);dn+=W[k]*(F[k*3+b]-tf[b])**2/3}up+=W[k]*q*(P[k*3+a]-th[a])}S=up/dn;
  if(it<2)for(let k=0;k<468;k++){let s=0;for(let a=0;a<3;a++){let q=0;for(let b=0;b<3;b++)q+=R[a*3+b]*(F[k*3+b]-tf[b]);s+=(q*S+th[a]-P[k*3+a])**2}W[k]*=1/(1+s/6e-5)}}
 const T3=new Float64Array(1404);for(let k=0;k<468;k++)for(let a=0;a<3;a++){let q=0;for(let b=0;b<3;b++)q+=R[a*3+b]*(F[k*3+b]-tf[b]);T3[k*3+a]=q*S+th[a]}
 // the face is made even between left and right, a little of its own crookedness stays
 const mt=m.mate,like=Math.max(0,cfg.like??1),G=new Float64Array(1404);for(let k=0;k<468;k++)for(let a=0;a<3;a++){const s=a?1:-1,t=(T3[k*3+a]+s*T3[mt[k]*3+a])/2,v=t+(T3[k*3+a]-t)*(1-MF.sym);G[k*3+a]=v}
 const wide=(Q,l)=>l.reduce((s,[a,b])=>s+Math.abs(Q[a*3]-Q[b*3]),0),sides=[[234,454],[127,356],[162,389],[93,323]],kx=1+(Math.max(.86,Math.min(1.18,wide(G,sides)/wide(P,sides)))-1)*MF.skull*like;
 const place=(x,y,z)=>{const k=meStep(1.60,1.70,y);return[x*(1+(kx-1)*(.35+.65*k)),y,.045+(z-.045)*(1+(kx-1)*.5*k)]};
 const N=m.N,R1=new Float64Array(N*5);let rise=0;for(let k=0;k<468;k++){const p=place(P[k*3],P[k*3+1],P[k*3+2]);for(let a=0;a<3;a++)R1[k*5+a]=(G[k*3+a]-p[a])*like*(a===2?MF.deep:1);if(k===10||k===338||k===109)rise+=R1[k*5+1]/3}
 m.anchors.forEach((a,i)=>{if(a[1]>1.8)R1[(468+i)*5+1]=rise*.7*meStep(-.06,.05,a[2])});
 // sliders of the editor work on the same points
 mfSliders(cfg,(k,d)=>{for(let a=0;a<3;a++)R1[k*5+a]+=d[a]},P);
 const see=(x,y,z)=>{const q=[(x-th[0])/S,(y-th[1])/S,(z-th[2])/S];return[R[0]*q[0]+R[3]*q[1]+R[6]*q[2]+tf[0]+.5,.5-(R[1]*q[0]+R[4]*q[1]+R[7]*q[2]+tf[1])/1.25]};
 for(let k=0;k<468;k++){const p=place(P[k*3],P[k*3+1],P[k*3+2]),q=see(p[0]+R1[k*5],p[1]+R1[k*5+1],p[2]+R1[k*5+2]);R1[k*5+3]=U[k*2]-q[0];R1[k*5+4]=U[k*2+1]-q[1]}
 m.solve(R1);
 const n=m.n,V=new Float32Array(n*3),Q=new Float32Array(n*2),A=m.A;
 for(let i=0;i<n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],w=m.lip[i],o=[0,0,0,0,0];for(let k=0;k<N-1;k++){const a=A[k],r=Math.sqrt((x-a[0])**2+(y-a[1])**2+(z-a[2])**2+(w-a[3])**2);for(let c=0;c<5;c++)o[c]+=r*R1[k*5+c]}for(let c=0;c<5;c++)o[c]+=R1[(N-1)*5+c];
  const p=place(x,y,z),f=meStep(1.545,1.60,y);for(let a=0;a<3;a++)V[i*3+a]=p[a]+o[a]*f;const q=see(V[i*3],V[i*3+1],V[i*3+2]);Q[i*2]=q[0]+o[3];Q[i*2+1]=q[1]+o[4]}
 return{m,U,V,Q,cam:[R[2],R[5],R[8]],kx}}
function mfSliders(cfg,add,P){   // cheeks, jaw, nose: smooth bumps on the points
 const {fw,jaw,cheek,nose,line}=cfg;if(!fw&&!jaw&&!cheek&&!nose)return;const chin=P[152*3+1],tip=P[1*3+1],brow=P[9*3+1];
 for(let k=0;k<468;k++){const x=P[k*3],y=P[k*3+1],z=P[k*3+2],low=1-meStep(chin,tip,y),mid=meStep(chin-.01,chin+.03,y),c=Math.exp(-((Math.abs(x)-.048)**2+(y-1.735)**2)/6e-4),n=Math.exp(-(x*x*1.2+(y-tip)**2)/3e-4)*meStep(.155,.175,z);
  add(k,[x*(fw*.12*mid+jaw*.16*low+nose*.3*n)+Math.sign(x)*c*cheek*.007,-jaw*.004*low,c*cheek*.006+n*nose*.006])}}
/* ---- colour ---- */
function mfMask(d,w,h,U,ut,look){   // which part of the photo may be used: the face without hair, background and strands
 const mw=160,mh=200,M=new Float32Array(mw*mh),skin=new Float32Array(mw*mh),at=i=>[U[i*2]*mw,U[i*2+1]*mh],tall=Math.hypot(at(10)[0]-at(152)[0],at(10)[1]-at(152)[1]);
 const poly=(L,x,y)=>{let q=1e9,inn=false;for(let j=0,i=L.length-1;j<L.length;i=j++){const [ax,ay]=L[i],[bx,by]=L[j],ex=bx-ax,ey=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey||1)));q=Math.min(q,Math.hypot(x-ax-ex*t,y-ay-ey*t));if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inn=!inn}return inn?q:-q},oval=ME_OVAL.map(at);
 // brows, eyes, nose and mouth are always taken
 const hull=l=>{const p=l.map(at).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=q=>{const o=[];for(const s of q){while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(s[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(s[0]-o.at(-2)[0])<=0)o.pop();o.push(s)}o.pop();return o};return[...half(p),...half([...p].reverse())]};
 const keep=[hull([70,63,105,66,107,55,65,52,53,46,33,133,145,153,144,163,7,155]),hull([300,293,334,296,336,285,295,282,283,276,263,362,374,380,373,390,249,382]),hull([168,6,129,358,2,98,327,64,294]),hull([61,291,0,17,37,267,84,314,40,270,91,321,185,409,146,375])];
 const bl=Math.min(...[70,63,105,66,107].map(i=>at(i)[1])),br=Math.min(...[300,293,334,296,336].map(i=>at(i)[1])),above=(x,y)=>y<(x<at(9)[0]?bl:br)-tall*.01;
 for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const X=(x+.5)/mw*w|0,Y=(y+.5)/mh*h|0;let r=0,g=0,b=0,c=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const o=(Math.max(0,Math.min(h-1,Y+v*2))*w+Math.max(0,Math.min(w-1,X+u*2)))*4;r+=d[o];g+=d[o+1];b+=d[o+2];c++}
  const q=poly(oval,x+.5,y+.5);if(q<=0)continue;const s=skin[y*mw+x]=meSkinLike(r/c,g/c,b/c,ut.t);let k=0;for(const L of keep)k=Math.max(k,meStep(-tall*(look.fringe?.022:.035),-tall*.005,poly(L,x+.5,y+.5)));const gap=look.fringe&&x+.5>at(55)[0]+tall*.006&&x+.5<at(285)[0]-tall*.006&&y<at(6)[1];if(gap)k=0;if(look.beard&&y>at(2)[1]-tall*.02)k=Math.max(k,meStep(0,tall*.05,y-at(2)[1]));
  M[y*mw+x]=meStep(tall*.004,tall*.05,q)*Math.max(k,above(x,y)||gap?meStep(.55,.9,s):q>tall*.13?meStep(.10,.4,s):meStep(.35,.75,s))}
 {const cover=(i,s)=>{const p=i.map(at),x0=Math.min(...p.map(q=>q[0])),x1=Math.max(...p.map(q=>q[0]));let n=0,c=0;for(let x=x0;x<=x1;x+=1){let y=Math.min(...p.filter(q=>Math.abs(q[0]-x)<(x1-x0)*.3).map(q=>q[1]))-tall*.015;for(let k=0;k<tall*.05;k+=1){const o=(y-k|0)*mw+(x|0);c++;n+=skin[o]<.55?1:0}}return n/Math.max(1,c)},a=cover([70,63,105,66,107]),b=cover([300,293,334,296,336]);look.over=[a,b];if(Math.abs(a-b)>.3&&Math.min(a,b)<.45){const s=a>b?-1:1,ex=at(s<0?107:336)[0],ey=(s<0?at(159):at(386))[1]-tall*.035;for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if((x+.5-ex)*s>-tall*.01&&y<ey)M[y*mw+x]=0}}
 // one half in a hard shadow: the good half serves for both
 {let a=0,b=0,na=0,nb=0;const m0=at(168),m1=at(152),mid=y=>m0[0]+(m1[0]-m0[0])*(y-m0[1])/(m1[1]-m0[1]);for(let y=at(9)[1]|0;y<at(look.beard?2:17)[1];y++)for(let x=0;x<mw;x++){if(poly(oval,x+.5,y+.5)<tall*.05)continue;const v=skin[y*mw+x];if(x<mid(y)){a+=v;na++}else{b+=v;nb++}}a/=Math.max(1,na);b/=Math.max(1,nb);look.half=[a,b];const f=meStep(.10,.24,Math.abs(a-b));if(f>0&&Math.min(na,nb)>Math.max(na,nb)*.35){const s=a<b?-1:1;for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)M[y*mw+x]*=1-f*meStep(-tall*.03,tall*.05,(x+.5-mid(y+.5))*s)}}
 if(look.glass)mfFrames(M,mw,mh,d,w,h,at,tall,ut,keep.slice(0,2),poly);
 // a narrow rim around what was thrown out goes too
 const E=M.slice();for(let y=2;y<mh-2;y++)for(let x=2;x<mw-2;x++){let q=1;for(const [u,v] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]])q=Math.min(q,M[(y+v)*mw+x+u]);E[y*mw+x]=q}
 const B=E.slice();for(let y=1;y<mh-1;y++)for(let x=1;x<mw-1;x++){let q=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)q+=E[(y+v)*mw+x+u];B[y*mw+x]=Math.min(q/9,1)}
 return{M:B,skin,mw,mh}}
function mfFrames(M,mw,mh,d,w,h,at,tall,ut,eyes,poly){   // dark thin lines near the eyes that are neither eye nor brow
 const l=new Float32Array(mw*mh);for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){let mn=999;for(let v=0;v<3;v++)for(let u=0;u<3;u++){const k=(((y+(v+.5)/3)/mh*h|0)*w+((x+(u+.5)/3)/mw*w|0))*4;mn=Math.min(mn,meLum(d[k],d[k+1],d[k+2]))}l[y*mw+x]=mn}
 const e=[[33,133],[263,362]].map(([a,b])=>{const p=at(a),q=at(b);return[(p[0]+q[0])/2,(p[1]+q[1])/2,Math.abs(p[0]-q[0])]}),base=meLum(...ut.t),kill=[];const lid=[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]].map(L=>L.map(at)),brow=[[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]].map(L=>L.map(at));
 for(let y=6;y<mh-6;y++)for(let x=6;x<mw-6;x++){let near=9;for(const [ex,ey,r] of e)near=Math.min(near,Math.hypot((x-ex)/1.35,(y-ey)*1.0)/r);if(near>1.35)continue;const v=l[y*mw+x];let a=0;for(const [p,q] of [[5,0],[-5,0],[0,5],[0,-5],[4,4],[-4,-4],[4,-4],[-4,4]])a=Math.max(a,Math.min(l[(y+q)*mw+x+p],l[(y-q)*mw+x-p]));if(a<v*1.16||v>base*.95)continue;let ok=true;for(const L of lid)if(poly(L,x+.5,y+.5)>-tall*.022)ok=false;for(const L of brow)if(poly(L,x+.5,y+.5)>-tall*.026)ok=false;if(ok)kill.push(y*mw+x)}
 for(const o of kill)for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)M[o+v*mw+u]=0}
function mfSpread(A,w,h){   // A: colour*weight, weight (4 numbers). Fills the holes smoothly from what lies around.
 const L=[[A,w,h]];while(L.at(-1)[1]>2&&L.at(-1)[2]>2){const [a,aw,ah]=L.at(-1),bw=aw+1>>1,bh=ah+1>>1,b=new Float32Array(bw*bh*4);for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){const o=(y*aw+x)*4,q=((y>>1)*bw+(x>>1))*4;for(let k=0;k<4;k++)b[q+k]+=a[o+k]}for(let i=3;i<b.length;i+=4)if(b[i]>1){const s=1/b[i];b[i-3]*=s;b[i-2]*=s;b[i-1]*=s;b[i]=1}L.push([b,bw,bh])}
 for(let l=L.length-2;l>=0;l--){const [a,aw,ah]=L[l],[b,bw,bh]=L[l+1];for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){const o=(y*aw+x)*4,m=1-Math.min(1,a[o+3]);if(m<=0)continue;const X=Math.max(0,Math.min(bw-1.001,(x-.5)/2)),Y=Math.max(0,Math.min(bh-1.001,(y-.5)/2)),i=X|0,j=Y|0,f=X-i,g=Y-j,i1=Math.min(bw-1,i+1),j1=Math.min(bh-1,j+1);
   const c=[0,0,0,0];for(const [p,q,s] of [[i,j,(1-f)*(1-g)],[i1,j,f*(1-g)],[i,j1,(1-f)*g],[i1,j1,f*g]]){const t=(q*bw+p)*4;for(let k=0;k<4;k++)c[k]+=b[t+k]*s}if(c[3]>0)for(let k=0;k<3;k++)a[o+k]+=c[k]/c[3]*m;a[o+3]+=m}}
 return A}
// who takes no selfie gets an average face; the cuts with a beard bring one
const mfFill=cfg=>cfg.face&&cfg.ptz?cfg:{...cfg,...MF_DEF[cfg.sex?1:0],like:1};
async function mfAtlas(cfg,hero){cfg=mfFill(cfg);
 const key=JSON.stringify(['clean',cfg.face.length,cfg.face.slice(-80),cfg.pts.slice(0,60),cfg.ptz.slice(0,40),cfg.skin,cfg.hair,cfg.sex,cfg.like,cfg.fw,cfg.jaw,cfg.cheek,cfg.nose,cfg.line,cfg.wig,cfg.base,cfg.skinC,cfg.beard,cfg.beardA]),old=ME.atlas.get(key);if(old)return old;
 const t0=performance.now(),fi=await meImage(cfg.face),fw=fi.naturalWidth,fh=fi.naturalHeight,fp=mePixels(fi,fw,fh),src=fp.d.data,fit=mfFit(cfg),{m,U,V,Q,cam}=fit,n=m.n;
 const seen=meLum(...meTone(src,fw,fh,U).t);mfFlat(src,fw,fh,U);const ut=meTone(src,fw,fh,U),look=crLook(cfg,mfLook(src,fw,fh,U,ut)),mask=mfMask(src,fw,fh,U,ut,look);if(!cfg.wear&&(cfg.base===1||cfg.base===6)&&!cfg.wig&&!look.beard){const h=cfg.hair||'#3a2618',lift=meLum(...ut.t)/170;Object.assign(look,{beard:.95,sides:1,chin:.4,lip:.45,hair:[1,3,5].map(i=>Math.min(230,(parseInt(h.substr(i,2),16)*.9+14)*lift))})}
 // the skin of the hero: as on the photo, but never darker or bluer than light alone explains
 const lu=meLum(...ut.t)*.3+seen*.7,aim=Math.max(50,Math.min(205,lu<118?lu*.88+118*.12:lu*.72+150*.28+1.2)),raw=ut.t.map(v=>v*aim/Math.max(8,meLum(...ut.t))),a=Math.log(raw[0]/raw[1]),b=Math.log(raw[1]/raw[2]),a1=Math.max(.20,Math.min(lu<95?.39:.44,a)),b1=Math.max(.10,Math.min(.44,b)),light=1+cfg.skin*(cfg.skin<0?.5:.22);
 let goal=[Math.exp(a+(a1-a)*.8),1,Math.exp(-(b+(b1-b)*.8))];{const k=aim/meLum(...goal);goal=goal.map(v=>Math.min(238,v*k*light))}
 if(cfg.skinC)goal=crRgb(cfg.skinC).map(v=>v*light);const gain=goal.map((v,i)=>v/ut.t[i]),K=PHONE?.75:1,W=Math.round(m.size[0]*K),H=Math.round(m.size[1]*K),HH=Math.round(m.size[2]*K),PX=new Float32Array(W*H*4);
 // normals of the shaped head
 const N=mfNormals(m,V),mir=m.mir,vw=new Float32Array(n*2);for(let i=0;i<n;i++){const f=(nx,ny,nz)=>nx*cam[0]+ny*cam[1]+nz*cam[2];vw[i*2]=meStep(.12,.5,f(N[i*3],N[i*3+1],N[i*3+2]));vw[i*2+1]=meStep(.12,.5,f(-N[i*3],N[i*3+1],N[i*3+2]))}
 const turned=meStep(.13,.27,Math.abs(cam[0]));if(turned>0){const dw=112,dh=140,zb=new Float32Array(dw*dh).fill(-9),dp=new Float32Array(n);for(let i=0;i<n;i++)dp[i]=V[i*3]*cam[0]+V[i*3+1]*cam[1]+V[i*3+2]*cam[2];const id=m.idx;for(let t=0;t<id.length;t+=3){const a=id[t],b=id[t+1],c=id[t+2];if(m.kind[a]!==8)continue;const ax=Q[a*2]*dw,ay=Q[a*2+1]*dh,bx=Q[b*2]*dw,by=Q[b*2+1]*dh,qx=Q[c*2]*dw,qy=Q[c*2+1]*dh,den=(by-qy)*(ax-qx)+(qx-bx)*(ay-qy);if(Math.abs(den)<.001)continue;for(let y=Math.max(0,Math.floor(Math.min(ay,by,qy)));y<=Math.min(dh-1,Math.ceil(Math.max(ay,by,qy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,qx)));x<=Math.min(dw-1,Math.ceil(Math.max(ax,bx,qx)));x++){const u=((by-qy)*(x-qx)+(qx-bx)*(y-qy))/den,v=((qy-ay)*(x-qx)+(ax-qx)*(y-qy))/den;if(u<-.05||v<-.05||u+v>1.05)continue;const z=u*dp[a]+v*dp[b]+(1-u-v)*dp[c];if(z>zb[y*dw+x])zb[y*dw+x]=z}}
  const hid=new Float32Array(n);for(let i=0;i<n;i++){const x=Math.round(Q[i*2]*dw),y=Math.round(Q[i*2+1]*dh);if(x>1&&y>1&&x<dw-2&&y<dh-2){let q=9;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)q=Math.min(q,zb[(y+v)*dw+x+u]);hid[i]=q<-8?0:meStep(.002,.006,q-dp[i])}}for(const f of [1,.85,.5]){const h2=hid.slice();for(let t=0;t<id.length;t+=3)for(let k=0;k<3;k++){const a=id[t+k],b=id[t+(k+1)%3],q=Math.max(hid[a],hid[b])*f;if(q>h2[a])h2[a]=q;if(q>h2[b])h2[b]=q}hid.set(h2)}for(let i=0;i<n;i++){vw[i*2]*=1-hid[i]*turned;vw[i*2+1]*=1-hid[mir[i]]*turned}}
 const {M,mw,mh}=mask,soft=(u,v)=>{const x=Math.max(0,Math.min(mw-1.01,u*mw-.5)),y=Math.max(0,Math.min(mh-1.01,v*mh-.5)),i=x|0,j=y|0,f=x-i,g=y-j,o=j*mw+i;return(M[o]*(1-f)+M[o+1]*f)*(1-g)+(M[o+mw]*(1-f)+M[o+mw+1]*f)*g};
 const take=(u,v,c)=>{const X=Math.max(0,Math.min(fw-1.01,u*fw-.5)),Y=Math.max(0,Math.min(fh-1.01,v*fh-.5)),i=X|0,j=Y|0,f=X-i,g=Y-j,q=(j*fw+i)*4;for(let k=0;k<3;k++)c[k]=((src[q+k]*(1-f)+src[q+4+k]*f)*(1-g)+(src[q+fw*4+k]*(1-f)+src[q+fw*4+4+k]*f)*g)*gain[k]};
 const c1=[0,0,0],c2=[0,0,0],uv=m.uv,idx=m.idx,kind=m.kind,yy=new Float32Array(W*H),xz=new Float32Array(W*H*2),sh=new Float32Array(W*H).fill(1),zz=new Float32Array(W*H);
 for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2],ax=uv[a*2]*W,ay=uv[a*2+1]*H,bx=uv[b*2]*W,by=uv[b*2+1]*H,qx=uv[c*2]*W,qy=uv[c*2+1]*H,den=(by-qy)*(ax-qx)+(qx-bx)*(ay-qy);if(Math.abs(den)<.01)continue;const skin=kind[a]===8;if(skin&&m.ao[a]+m.ao[b]+m.ao[c]<150&&m.pos[a*3+2]>.12)continue;const ma=mir[a],mb=mir[b],mc=mir[c];
  for(let y=Math.max(0,Math.floor(Math.min(ay,by,qy)-.5));y<=Math.min(H-1,Math.ceil(Math.max(ay,by,qy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,qx)-.5));x<=Math.min(W-1,Math.ceil(Math.max(ax,bx,qx)));x++){
   const u=((by-qy)*(x+.5-qx)+(qx-bx)*(y+.5-qy))/den,v=((qy-ay)*(x+.5-qx)+(ax-qx)*(y+.5-qy))/den,w=1-u-v;if(u<-.03||v<-.03||w<-.03)continue;const o=y*W+x;
   const Z=u*m.pos[a*3+2]+v*m.pos[b*3+2]+w*m.pos[c*3+2];if(skin&&zz[o]&&zz[o]-1>Z+.004)continue;zz[o]=1+Z;xz[o*2]=u*m.pos[a*3]+v*m.pos[b*3]+w*m.pos[c*3];xz[o*2+1]=Z;sh[o]=(u*m.ao[a]+v*m.ao[b]+w*m.ao[c])/255;yy[o]=u*m.pos[a*3+1]+v*m.pos[b*3+1]+w*m.pos[c*3+1];
   const u1=u*Q[a*2]+v*Q[b*2]+w*Q[c*2],v1=u*Q[a*2+1]+v*Q[b*2+1]+w*Q[c*2+1];let w1=u*vw[a*2]+v*vw[b*2]+w*vw[c*2],w2=0;
   if(skin){w1*=soft(u1,v1);if(w1<.98){const u2=u*Q[ma*2]+v*Q[mb*2]+w*Q[mc*2],v2=u*Q[ma*2+1]+v*Q[mb*2+1]+w*Q[mc*2+1];w2=(u*vw[a*2+1]+v*vw[b*2+1]+w*vw[c*2+1])*soft(u2,v2)*(1-w1);if(w2>.003)take(u2,v2,c2)}if(w1>.003)take(u1,v1,c1)}else{take(u1,v1,c1);w1=1}
   for(let k=0;k<3;k++)PX[o*4+k]=(w1>.003?c1[k]*w1:0)+(w2>.003?c2[k]*w2:0);PX[o*4+3]=(w1>.003?w1:0)+(w2>.003?w2:0)}}
 // broad colour: spread from clean skin; far from the photo it goes over into the even tone
 const G=8,gw=Math.ceil(W/G),gh=Math.ceil(HH/G),wide=(only)=>{const A=new Float32Array(gw*gh*4);for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,w=PX[o+3];if(w<.3)continue;let s=w;if(only){s*=Math.max(0,meSkinLike(PX[o]/w,PX[o+1]/w,PX[o+2]/w,goal)-.35)*1.5;if(s<=0)continue}const q=((y/G|0)*gw+(x/G|0))*4,e=s/(G*G);for(let k=0;k<3;k++)A[q+k]+=PX[o+k]/w*e;A[q+3]+=e}
   for(let i=3;i<A.length;i+=4)if(A[i]>1){const s=1/A[i];A[i-3]*=s;A[i-2]*=s;A[i-1]*=s;A[i]=1}return A};
 const base=wide(true);{const c=[0,0,0];let q=0;for(let i=0;i<base.length;i+=4){for(let k=0;k<3;k++)c[k]+=base[i+k];q+=base[i+3]}if(q>4)goal=goal.map((v,k)=>v*.25+c[k]/q*.75)}{let s=0,q=0;for(let y=0;y<HH;y+=2)for(let x=0;x<W;x+=2){const o=(y*W+x)*4,w=PX[o+3];if(w<.6)continue;const Y=yy[y*W+x],r=PX[o]/w,g=PX[o+1]/w,b=PX[o+2]/w;if(Y<1.66||Y>1.80||meSkinLike(r,g,b,goal)<.12)continue;s+=Math.log(meLum(r,g,b)+4);q++}
  look.deep=q>200?Math.exp(s/q)/(meLum(...goal)+4):1;look.lu=lu;look.seen=seen;const f=1-(1-Math.max(.72,Math.min(1,look.deep)))*(1-meStep(158,186,lu));if(f<.97){goal=goal.map(v=>v*f);for(let i=0;i<base.length;i+=4)for(let k=0;k<3;k++)base[i+k]*=1-(1-f)*.75}}   // the points of the cheeks shine on dark skin: the rest of the head takes the middle brightness
 const near=new Float32Array(gw*gh);for(let i=0;i<near.length;i++)near[i]=base[i*4+3];mfBlur(near,gw,gh,7);mfBlur(near,gw,gh,7);mfSpread(base,gw,gh);{const T=[0,1,2].map(k=>{const c=new Float32Array(gw*gh);for(let i=0;i<c.length;i++)c[i]=base[i*4+k];mfBlur(c,gw,gh,2);return c});for(let i=0;i<near.length;i++)for(let k=0;k<3;k++){const f=Math.min(1,near[i]*2.2+.12);base[i*4+k]=T[k][i]*f+goal[k]*(1-f)}}
 const calm=new Float32Array(gw*gh*4);for(let k=0;k<3;k++){const c=new Float32Array(gw*gh);for(let i=0;i<c.length;i++)c[i]=base[i*4+k];mfBlur(c,gw,gh,9);mfBlur(c,gw,gh,6);for(let i=0;i<c.length;i++)calm[i*4+k]=c[i]}
 const cx=uv[0]*0+.47*W;   // the middle of the face in the unwrap
 // light from one side is taken out: both halves get the same broad brightness
 const all=mfSpread(wide(false),gw,gh),lum=new Float32Array(gw*gh);for(let i=0;i<lum.length;i++)lum[i]=Math.log(meLum(all[i*4],all[i*4+1],all[i*4+2])+4);mfBlur(lum,gw,gh,3);mfBlur(lum,gw,gh,3);
 const bil=(A,x,y,s,k)=>{x=Math.max(0,Math.min(gw-1.01,x/G-.5));y=Math.max(0,Math.min(gh-1.01,y/G-.5));const i=x|0,j=y|0,f=x-i,g=y-j,o=(j*gw+i)*s+k;return(A[o]*(1-f)+A[o+s]*f)*(1-g)+(A[o+gw*s]*(1-f)+A[o+gw*s+s]*f)*g};
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g2=cv.getContext('2d'),im=g2.createImageData(W,H),O=im.data;let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647-.5,mot=new Float32Array(gw*gh);for(let i=0;i<mot.length;i++)mot[i]=rnd();mfBlur(mot,gw,gh,1);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4;O[o+3]=255;if(y>=HH){const w=PX[o+3];for(let k=0;k<3;k++)O[o+k]=w?Math.min(250,PX[o+k]/w):goal[k]*.8;continue}
  const even=Math.exp(Math.max(-.42,Math.min(.42,(bil(lum,2*cx-x,y,1,0)-bil(lum,x,y,1,0))*.45))),w=Math.min(1,PX[o+3]),r=1-w,q0=Math.min(1,sh[y*W+x]*1.10+.02),dim=[.60+.40*q0,.52+.48*q0,.49+.51*q0],gr=r*(rnd()*.05+bil(mot,x,y,1,0)*.05);const deg=Math.abs((x+.5)/W/.94-.5)*2*99.5,e=meStep(26,50,deg)*(look.beard&&yy[y*W+x]<1.735?.35:.85);for(let k=0;k<3;k++){const b0=bil(base,x,y,4,k),b1=b0+(bil(calm,x,y,4,k)-b0)*e,v=(PX[o+k]*even*Math.max(.7,Math.min(1.45,b1/Math.max(8,b0)))+b1*even*(1+gr)*r*dim[k])/(w+r);O[o+k]=v>250?250:v}}
 const more={m,fit,W,H,HH,yy,xz,PX,gain,goal,look,O,rnd,N,src,fw,fh,U,ut};mfBeard(cfg,more);mfScalp(cfg,more);
 g2.putImageData(im,0,0);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const disp=new Float32Array(n*3);for(let i=0;i<disp.length;i++)disp[i]=V[i]-m.pos[i];disp.clean=true;
 const tone=goal.map(v=>v/255),lid=mfPatch(O,W,H,uv,P=>P,m);
 const res={disp,t:tex,clean:m,V,N,look,tone,arm:goal.map(v=>Math.min(.95,v/255*.97)),ms:performance.now()-t0};if(ME.atlas.size>5){const k=ME.atlas.keys().next().value;ME.atlas.get(k).t.dispose();ME.atlas.delete(k)}ME.atlas.set(key,res);ME.last=res;return res}
const mfPatch=()=>null;
function mfBlur(A,w,h,q){const B=new Float32Array(A.length);for(let y=0;y<h;y++){let s=0,n=0;for(let x=-q;x<w;x++){if(x+q<w){s+=A[y*w+x+q];n++}if(x-q-1>=0){s-=A[y*w+x-q-1];n--}if(x>=0)B[y*w+x]=s/n}}for(let x=0;x<w;x++){let s=0,n=0;for(let y=-q;y<h;y++){if(y+q<h){s+=B[(y+q)*w+x];n++}if(y-q-1>=0){s-=B[(y-q-1)*w+x];n--}if(y>=0)A[y*w+x]=s/n}}return A}
function mfNormals(m,V){const n=m.n,N=new Float32Array(n*3),{idx,src,kind}=m;for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,u=[V[b]-V[a],V[b+1]-V[a+1],V[b+2]-V[a+2]],v=[V[c]-V[a],V[c+1]-V[a+1],V[c+2]-V[a+2]],q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [idx[t],idx[t+1],idx[t+2]])for(let k=0;k<3;k++)N[src[i]*3+k]+=q[k]}
 for(let i=0;i<n;i++){const j=src[i];if(j!==i)for(let k=0;k<3;k++)N[i*3+k]=N[j*3+k]}for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++)N[i*3+k]/=l}return N}
// What the photo tells about the person: beard, glasses, height of the hairline, fringe, length of the hair.
function mfLook(d,w,h,U,ut){
 const base=meLum(...ut.t),at=i=>[U[i*2]*w,U[i*2+1]*h],px=(x,y,q=0)=>{let r=0,g=0,b=0,n=0;for(let v=-q;v<=q;v+=2)for(let u=-q;u<=q;u+=2){const k=(Math.max(0,Math.min(h-1,Math.round(y+v)))*w+Math.max(0,Math.min(w-1,Math.round(x+u))))*4;r+=d[k];g+=d[k+1];b+=d[k+2];n++}return[r/n,g/n,b/n]},lu=(x,y,q)=>meLum(...px(x,y,q))/base,L=(i,q=5)=>lu(...at(i),q);
 const mean=l=>l.reduce((s,i)=>s+L(i),0)/l.length,tall=Math.hypot(at(10)[0]-at(152)[0],at(10)[1]-at(152)[1]),out={};
 // beard: both cheeks low, the chin and the lip are darker and greyer than the skin
 const up=Math.max(mean([50,205]),mean([280,425])),lip=mean([164,167,393,165,391]),chin=mean([199,200,208,428,201,421]),jl=mean([58,172,136,150,135,214]),jr=mean([288,397,365,379,364,434]),jaw=Math.max(jl,jr);
 const red=l=>l.reduce((s,i)=>{const c=px(...at(i),5);return s+Math.log((c[0]+6)/(c[1]+6))},0)/l.length,dull=red([50,205,280,425,101,330])-red([200,199,208,428,214,434,136,365]);
 const f=(v,a,b)=>meStep(a,b,1-v/Math.max(.7,Math.min(1.25,up)));out.lip=lip;out.chin=chin;out.jaw=jaw;out.up=up;out.dull=dull;
 const ja=f(jaw,.2,.5),dark=base<128?.14:0,mu=Math.max(0,Math.min(1,(.74-dark-lip)/.3)),ch=Math.max(0,Math.min(1,(.95-dark-chin)/.35));out.beard=lip<.665-dark&&chin<.87-dark?Math.min(1,.2+Math.sqrt(mu*ch)*1.05):0;out.sides=out.beard?Math.max(ja,out.beard*.6):0;
 if(out.beard){const c=[199,200,208,428,164,167,393,...(ja>.4?[136,365,150,379]:[])].map(i=>px(...at(i),3)).sort((a,b)=>meLum(...a)-meLum(...b)),m=c.slice(0,Math.ceil(c.length*.6));out.hair=[0,1,2].map(k=>m.reduce((s,q)=>s+q[k],0)/m.length)}
 // glasses: a thin dark line around both eyes
 const eye=(c,o,i)=>{const [ox,oy]=at(o),[ix,iy]=at(i),ex=(ox+ix)/2,ey=(oy+iy)/2,r=Math.abs(ox-ix);let hit=0,n=0,dark=9,col=null;for(let a=0;a<=8;a++){const t=Math.PI*(.08+.84*a/8),cx=Math.cos(t),sy=Math.sin(t);let best=0,bc=null;for(let q=.62;q<1.5;q+=.03){const x=ex+cx*r*q*1.15,y=ey+sy*r*q,l=lu(x,y,0),e=(lu(x+cx*r*.11,y+sy*r*.11,0)+lu(x-cx*r*.11,y-sy*r*.11,0))/2,v=(e-l)/Math.max(e,.2);if(v>best&&q>.68){best=v;bc=px(x,y,0)}}n++;if(best>.2){hit++;if(meLum(...bc)<dark*999){col=!col||meLum(...bc)<meLum(...col)?bc:col}}}return{hit:hit/n,col}};
 const e1=eye(0,33,133),e2=eye(0,263,362);let br=0;for(const i of [168,6,197]){const [x,y]=at(i);let mn=9,mx=0;for(let v=-tall*.05;v<=tall*.05;v+=1){const l=lu(x,y+v,0);mn=Math.min(mn,l);mx=Math.max(mx,l)}br=Math.max(br,1-mn/mx)}out.ring=Math.min(e1.hit,e2.hit);out.bridge=br;out.glass=br>.7&&out.ring>=.3||out.ring>.5&&br>.5;out.sun=out.glass&&mean([230,450,110,339,23,253])<.55;out.frame=e1.col||[30,30,32];
 // hairline: from the brows upwards until the skin ends
 const [bx,by]=at(9),[tx,ty]=at(10),ux=tx-bx,uy=ty-by,pick=[];for(const side of [-.16,-.08,0,.08,.16]){const x0=bx+side*tall,y0=by;let t=0,miss=0,end=null;for(t=.15;t<2.6;t+=.03){const c=px(x0+ux*t,y0+uy*t,2);if(y0+uy*t<2)break;const s=meSkinLike(...c,ut.t);if(s<.35){if(++miss>=3){end=t-.06;break}}else miss=0}pick.push(end??1.2)}
 const srt=[...pick].sort((a,b)=>a-b);out.line=srt[2];out.fringe=srt[2]<.55;out.lines=pick;return out}
const MF_CHEEK=[[0,1.713],[10,1.712],[20,1.704],[32,1.700],[44,1.708],[56,1.728],[66,1.752],[74,1.752]];
function mfBeardAt(x,y,z,look){const a=Math.abs(mfTurn(x,z))*57.2958;if(a>76)return 0;let i=1;while(i<MF_CHEEK.length-1&&MF_CHEEK[i][0]<a)i++;const [a0,y0]=MF_CHEEK[i-1],[a1,y1]=MF_CHEEK[i],top=y0+(y1-y0)*Math.min(1,(a-a0)/(a1-a0)),side=meStep(24,40,a);
 return meStep(-.006,.006,top-y)*meStep(1.620,1.660,y-.050*meStep(24,60,a))*(1-side+side*look.sides)*(1-meStep(66,75,a))}
function mfBeard(cfg,{m,W,H,HH,O,yy,xz,look,gain,PX}){if(!look.beard)return;const c=look.hair.map((v,k)=>Math.min(235,v*gain[k]));let sd=5;for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const i=y*W+x,Y=yy[i];if(!Y||Y>1.76||Y<1.6)continue;const r=1-Math.min(1,PX[i*4+3]);if(r<.01)continue;const s=mfBeardAt(xz[i*2],Y,xz[i*2+1],look)*look.beard;if(s<=0)continue;const n=((sd=sd*16807%2147483647)/2147483647),k0=s*r*(look.beard>.8?.62+.38*n:.12+.52*n);for(let k=0;k<3;k++)O[i*4+k]+=(c[k]*(.8+.4*n)-O[i*4+k])*k0}}
function mfScalp(cfg,{m,W,H,HH,yy,O}){   // skin under the hair is darkened to its colour, so nothing shines through
 const c=new T.Color(cfg.hair||'#3a2618').convertLinearToSRGB(),h=[c.r*255*.68,c.g*255*.68,c.b*255*.68],zc=.045;let sd=11;for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const i=y*W+x,Y=yy[i];if(Y<1.66)continue;let u=(x+.5)/W/.94;let a=Math.abs(u-.5)*2;if(a>1)a=2-a;const th=(a<.76?a*.42/.76:.42+(a-.76)*.58/.24)*Math.PI,s=meStep(-.004,.012,Y-mfLine(th,cfg)+((sd=sd*16807%2147483647)/2147483647-.5)*.006);if(s<=0)continue;for(let k=0;k<3;k++)O[i*4+k]+=(h[k]-O[i*4+k])*s*.9}}
// Uneven light on the photo (one half in the shade, a lamp from above) is evened out before anything else.
function mfFlat(d,w,h,U){const I=[50,280,101,330,205,425,36,266,118,347,117,346,123,352,116,345,111,340,9,8,151,108,337,69,299,104,333,6,197,195,5,4,187,411,147,376,207,427,214,434,50,280,205,425],P=I.map(i=>{const x=U[i*2],y=U[i*2+1],l=[];for(let v=-6;v<=6;v+=3)for(let u=-6;u<=6;u+=3){const k=(Math.max(0,Math.min(h-1,y*h+v|0))*w+Math.max(0,Math.min(w-1,x*w+u|0)))*4;l.push([d[k],d[k+1],d[k+2]])}l.sort((a,b)=>meLum(...a)-meLum(...b));const c=[0,1,2].map(k=>{let s=0;for(let q=8;q<17;q++)s+=l[q][k];return s/9}),X=(x-U[2])*4,Y=(y-U[3])*4;return[[1,X,Y,X*X],Math.log(meLum(...c)+6),c.map(v=>Math.log(v+6))]}),W=P.map(()=>1);
 const fit=(val)=>{const A=Array.from({length:4},()=>new Float64Array(5)),c=[0,0,0,0];P.forEach((q,n)=>{const p=q[0],v=val(q);for(let i=0;i<4;i++){for(let j=0;j<4;j++)A[i][j]+=W[n]*p[i]*p[j];A[i][4]+=W[n]*p[i]*v}});for(let i=0;i<4;i++)A[i][i]+=[0,.2,1,1.2][i];for(let i=0;i<4;i++)for(let r=i+1;r<4;r++){const f=A[r][i]/A[i][i];for(let k=i;k<5;k++)A[r][k]-=f*A[i][k]}for(let i=3;i>=0;i--){let v=A[i][4];for(let k=i+1;k<4;k++)v-=A[i][k]*c[k];c[i]=v/A[i][i]}return c};
 for(let it=0;it<8;it++){const c=fit(q=>q[1]);P.forEach((q,n)=>{const e=q[1]-q[0].reduce((s,a,i)=>s+a*c[i],0);W[n]=1/(1+(e/(e<0?.09:.16))**2)})}
 const C=[0,1,2].map(k=>fit(q=>q[2][k]));mfFlat.c=C;if(C.every(c=>Math.abs(c[1])<.03&&Math.abs(c[2])<.03))return;
 for(let k=0;k<3;k++){const c=C[k];for(let y=0;y<h;y++){const Y=(y/h-U[3])*4*c[2]*.7;for(let x=0;x<w;x++){const X=(x/w-U[2])*4,e=Math.max(-.6,Math.min(.75,-(c[1]*X+Y+Math.max(-.12,Math.min(.12,c[3]*X*X)))*.92)),f=1+e+e*e*.5+e*e*e/6,o=(y*w+x)*4+k;d[o]=Math.min(252,d[o]*f)}}}}
// the head part of the body, in the form headsUnpack gives
function mfUnpack(raw,hands,clean){const m=mfHead(),h=headsUnpack(raw,hands,{n:0,ni:0,solid:0,lo:[0,0,0],sz:[1,1,1],pos:0,kind:0,sw:0,si:0,nrm:0,key:0,idx:0}),a=hands.n,n=a+m.n,grow=(A,s)=>{const o=new A.constructor(n*s);o.set(A);return o},o={n,pos:grow(h.pos,3),kind:grow(h.kind,2),si:grow(h.si,4),sw:grow(h.sw,4),nrm:grow(h.nrm,4),key:grow(h.key,4),uvA:grow(h.uvA,4),uvB:grow(h.uvB,4),idx:new Uint32Array(hands.ni+m.idx.length),solid:hands.ni+m.idx.length};
 o.idx.set(h.idx.subarray(0,hands.ni));for(let i=0;i<m.idx.length;i++)o.idx[hands.ni+i]=m.idx[i]+a;o.pos.set(m.pos,a*3);o.si.set(m.si,a*4);
 for(let i=0;i<m.n;i++){o.kind[(a+i)*2]=m.kind[i];for(let k=0;k<4;k++)o.sw[(a+i)*4+k]=m.sw[i*4+k]/255;o.uvA[(a+i)*4]=m.uv[i*2]*65535;o.uvA[(a+i)*4+1]=m.uv[i*2+1]*65535;o.uvA[(a+i)*4+2]=32768}
 return o}

// Hair as on the photo: colour, height of the forehead, length, fringe, waves. Hair is found by spreading from the hairline
// over everything of the same kind that hangs together.
function mfGuess(d,w,h,U,P){if(!P.some(p=>p.z))return;const ut=meTone(d,w,h,U),L=mfLook(d,w,h,U,ut),at=i=>[U[i*2]*w,U[i*2+1]*h],tall=Math.hypot(at(10)[0]-at(152)[0],at(10)[1]-at(152)[1]);ME.look=L;
 const y=1.788+L.line*(1.826-1.788);meDraft.line=L.fringe?-.25:Math.max(-1,Math.min(1,(y-1.836)/.030));
 const G=5,gw=w/G|0,gh=h/G|0,C=new Float32Array(gw*gh*3),edge=new Float32Array(gw*gh*2);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const q=(y*gw+x)*3;let gx=0,gy=0;for(let v=0;v<G;v++)for(let u=0;u<G;u++){const k=((y*G+v)*w+x*G+u)*4;for(let c=0;c<3;c++)C[q+c]+=d[k+c]/G/G;if(u&&v){gx+=Math.abs(d[k+1]-d[k-3]);gy+=Math.abs(d[k+1]-d[k+1-w*4])}}edge[(y*gw+x)*2]=gx;edge[(y*gw+x)*2+1]=gy}
 const cell=(x,y)=>{const X=Math.floor(x/G),Y=Math.floor(y/G);return X<0||Y<0||X>=gw||Y>=gh?-1:Y*gw+X},oval=ME_OVAL.map(at),inside=(x,y)=>{let q=false;for(let j=0,i=35;j<36;i=j++){const [ax,ay]=oval[i],[bx,by]=oval[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)q=!q}return q};
 const [bx,by]=at(9),[tx,ty]=at(10),ux=tx-bx,uy=ty-by,seed=[];L.lines.forEach((t0,i)=>{const x0=bx+(i-2)*.08*tall;for(let t=t0+.12;t<t0+.75;t+=.1){const o=cell(x0+ux*t,by+uy*t);if(o>=0)seed.push(o)}});for(const [i,s] of [[54,-1],[103,-1],[284,1],[332,1]]){const [x,y]=at(i);for(const k of [.07,.11]){const o=cell(x+s*k*tall,y-.02*tall);if(o>=0&&meSkinLike(C[o*3],C[o*3+1],C[o*3+2],ut.t)<.35)seed.push(o)}}
 if(seed.length<6)return;const col=o=>[C[o*3],C[o*3+1],C[o*3+2]],med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]},seeds=seed.map(col),dk=[...seeds].sort((a,b)=>meLum(...a)-meLum(...b)),m0=dk[dk.length*.36|0];
 const same=(c,m,t=1)=>{const l=meLum(...c)+6,q=meLum(...m)+6,e=Math.hypot(Math.log((c[0]+24)/(c[1]+24))-Math.log((m[0]+24)/(m[1]+24)),Math.log((c[1]+24)/(c[2]+24))-Math.log((m[1]+24)/(m[2]+24)));return e<.17*t&&l<q*1.9+20&&l>q*.28-6};
 const good=seed.filter(o=>same(col(o),m0));L.hairy=good.length/seed.length;if(good.length<4)return;const m1=[0,1,2].map(k=>med(good.map(o=>col(o)[k]))),R=new Uint8Array(gw*gh),line=[...good];L.m1=m1.map(Math.round);for(const o of good)R[o]=1;const skinny=o=>meSkinLike(...col(o),ut.t)>.62&&meLum(...col(o))>meLum(...m1)*1.25;
 while(line.length){const o=line.pop(),x=o%gw,y=o/gw|0,c=col(o);for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v,q=Y*gw+X;if(X<0||Y<0||X>=gw||Y>=gh||R[q]||inside((X+.5)*G,(Y+.5)*G)&&(Y+.5)*G>by-tall*.02)continue;const e=col(q),dl=Math.abs(Math.log((meLum(...e)+10)/(meLum(...c)+10)));if(dl>.42||!same(e,m1)||skinny(q))continue;R[q]=1;line.push(q)}}
 const px=[];for(let i=0;i<R.length;i++)if(R[i]&&i/gw*G<at(61)[1]){const c=col(i);const X=(i%gw+.5)*G,Y=(i/gw|0)*G;if(meSkinLike(...c,ut.t)<.35&&X>at(234)[0]-tall*.22&&X<at(454)[0]+tall*.22&&Y>ty-tall*.30&&same(c,m1,.8))px.push(c)}if(px.length>30){const s=px.sort((a,b)=>meLum(...a)-meLum(...b)),dim=meLum(...m1)>55,p=s.slice(s.length*(dim?.08:.18)|0,s.length*(dim?.40:.60)|0);let c=[0,1,2].map(k=>p.reduce((q,v)=>q+v[k],0)/p.length);const sat=(Math.max(...m1)-Math.min(...m1))/Math.max(...m1);if(meLum(...m1)>92&&sat<.215||meLum(...m1)>55&&sat<.08)c=c.map((v,k)=>v*.3+m1[k]*.7);   // the shine on the crown makes brown hair look grey; hair that is grey stays so
 if(c[2]>c[0]){const m=meLum(...c);c[0]=m*1.02;c[1]=m;c[2]=m*.97}meDraft.hair='#'+c.map(v=>Math.round(Math.max(10,Math.min(225,v))).toString(16).padStart(2,'0')).join('')}
 // the same colour in both upper corners is the wall behind, not hair: then the length cannot be told
 const corner=[0,1].map(q=>{let n=0,c=0;for(let y=0;y<gh*.10;y++)for(let x=0;x<gw*.10;x++){c++;n+=R[y*gw+(q?gw-1-x:x)]}return n/c}),rim=[0,1].map(q=>{let n=0,c=0;for(let y=gh*.42|0;y<gh*.62;y++)for(let x=0;x<3;x++){c++;n+=R[y*gw+(q?gw-1-x:x)]}return n/c});L.leak=Math.max(...corner)>.5&&Math.max(...rim)>.5;
 // how far down does it reach beside the face
 const reach=s=>{const ax=at(s<0?234:454)[0];let low=0,sum=0;for(let Y=at(s<0?234:454)[1]/G|0;Y<gh;Y++){let n=0;for(let k=-.10;k<.30;k+=G/tall){const o=cell(ax+s*k*tall,Y*G+2);if(o>=0&&R[o])n++}if(n*G>tall*.045){low=Y*G;sum+=n*G/tall}else if(Y*G-low>tall*.12&&low)break;else if(!low&&Y*G>at(s<0?234:454)[1]+tall*.16)break}return[low?(low-at(152)[1])/tall:-1,sum]},a=reach(-1),b=reach(1),far=Math.max(a[0],b[0]),other=Math.min(a[0],b[0]);L.a=a[0];L.b=b[0];
 L.long=!(L.leak&&!meDraft.sex)&&far>-.12&&(other>-.42||far>.12);
 let gx=0,gy=0,nn=0,up=0;for(let Y=0;Y<gh;Y++)for(let X=0;X<gw;X++){const o=Y*gw+X;if(!R[o]||(Y*G<by&&!L.long)&&0)continue;if(L.long?Y*G>by:Y*G<by){gx+=edge[o*2];gy+=edge[o*2+1];nn++}}L.wave=gy/Math.max(1,gx);L.rough=(gx+gy)/Math.max(1,nn)/Math.max(20,meLum(...m1));
 // second opinion: colour of the hair beside the jaw and along the neck, whether or not it hangs together
 if(!L.long&&!(L.leak&&!meDraft.sex)){const H=[1,3,5].map(i=>parseInt(meDraft.hair.substr(i,2),16)),like=(x,y)=>{const o=cell(x,y);if(o<0)return null;const c=col(o);return same(c,H,1.15)&&meSkinLike(...c,ut.t)<.6?1:0},part=pts=>{let n=0,q=0;for(const [x,y] of pts){const v=like(x,y);if(v!==null){n++;q+=v}}return n>4?q/n:0},jaw=s=>part((s<0?[132,58,172,136]:[361,288,397,365]).flatMap(i=>[.03,.06,.09,.12,.15].map(k=>[at(i)[0]+s*k*tall,at(i)[1]]))),A=jaw(-1),B=jaw(1),down=part([-1,1].flatMap(s=>[.05,.1,.15,.2,.25,.3].map(k=>[at(s<0?136:365)[0]+s*.09*tall,at(s<0?136:365)[1]+k*tall])));L.side=Math.max(A,B)*.6+Math.min(A,B)*.4;L.down=down;L.long=L.side>.5&&down>=.45||L.side>.88||far>-.21&&L.side>(L.beard?.95:.425)}else if(L.leak&&!L.beard&&Math.min(a[0],b[0])>.05&&far<.25)L.long=true;
 const x0=tx/G|0,top=(by+uy*L.line)/G|0;for(let Y=top;Y>=0;Y--){let n=0;for(let u=-3;u<=3;u++)if(R[Y*gw+x0+u])n++;if(n<3){if(up&&top-Y>3||(top-Y)*G>tall*.16)break;continue}up=(top-Y)*G/tall}L.up=up;
 if(!L.long&&meDraft.sex&&(L.side||0)>.085)L.long=true;if(L.long){const wide=far>.13&&(other>.0||far>.25)||L.down>=.45;meDraft.wig=L.fringe?4:wide?(L.wave>.92?2:1):3}else{meDraft.wig=0;meDraft.base=up>.24?4:0;if(L.fringe)meDraft.line=-.8}}

// Is the photo good enough? Says what is wrong in one line; the hero is made anyway and may be kept.
function mfCheck(d,w,h,P,U,px){const ut=meTone(d,w,h,U),L=ME.look||{},turn=Math.abs((P[1].x-P[234].x)/(P[454].x-P[234].x)-.5),l=meLum(...ut.t),at=i=>[U[i*2]*w|0,U[i*2+1]*h|0];
 let e=0,n=0;const [x0]=at(234),[x1]=at(454),y0=at(105)[1],y1=at(17)[1],lum=(x,y)=>{const k=(y*w+x)*4;return d[k]*.3+d[k+1]*.6+d[k+2]*.1};for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2)if(x>3&&y>3&&x<w-3&&y<h-3){const v=lum(x,y)*4-lum(x-2,y)-lum(x+2,y)-lum(x,y-2)-lum(x,y+2);e+=v*v;n++}const sharp=Math.sqrt(e/Math.max(1,n))/Math.max(20,l);
 let hid=0,c=0;for(const i of [164,18,200,199,205,425,187,411,50,280,214,434,61,291,0,17]){const [x,y]=at(i),k=(y*w+x)*4;c++;if(meSkinLike(d[k],d[k+1],d[k+2],ut.t)<.12)hid++}
 mfCheck.v={turn,l,sharp,hid:hid/c,px};
 return turn>.27?'<b>Лицо повёрнуто.</b> Посмотри прямо в камеру.':l<42?'<b>Слишком темно.</b> Встань лицом к окну или лампе.':l>238?'<b>Слишком ярко.</b> Отойди от лампы или солнца.':px<90?'<b>Лицо далеко.</b> Поднеси телефон ближе.':sharp<.028?'<b>Фото размытое.</b> Протри камеру и не двигайся.':L.sun?'<b>Тёмные очки.</b> Сними их, чтобы были видны глаза.':hid/c>.55&&!L.beard?'<b>Лицо чем-то закрыто.</b> Убери руку, маску или шарф.':''}
const mfKeep=document.createElement('button');mfKeep.dataset.c='close';mfKeep.textContent='Оставить это фото';mfKeep.hidden=true;
function mfWarn(t){if(!t)return;meSheet('guide',t+' Герой уже сделан, но выйдет лучше, если снять ещё раз.');meCam.querySelector('.row').prepend(mfKeep);mfKeep.hidden=false;meCam.querySelector('.row [data-c=close]:not(:first-child)').style.display='none'}
/* ---------- hair of the clean head: layers over the skull that follow the locks, and strands that hang ---------- */
// The hairline is a curve around the head (angle from the front, height); hair grows above it and thins out towards it.
const mfTurn=(x,z)=>Math.atan2(x,z-.045);
const MF_LINE=[[0,1.836],[14,1.8362],[26,1.833],[36,1.825],[45,1.811],[52,1.794],[58,1.775],[63,1.752],[67,1.740],[72,1.742],[75,1.772],[80,1.788],[95,1.792],[108,1.788],[116,1.765],[124,1.722],[136,1.702],[155,1.690],[180,1.686]];
function mfLine(a,cfg){a=Math.abs(a)*57.2958;let i=1;while(i<MF_LINE.length-1&&MF_LINE[i][0]<a)i++;const [a0,y0]=MF_LINE[i-1],[a1,y1]=MF_LINE[i],t=Math.max(0,Math.min(1,(a-a0)/(a1-a0)));let y=y0+(y1-y0)*(t*t*(3-2*t));
 const front=1-meStep(34,58,a);y+=(cfg.line||0)*.030*front;if(cfg.sex)y+=.012*meStep(56,64,a)*(1-meStep(72,76,a))+.003*Math.exp(-(((a-46)/14)**2));return y}
const mfScalpAt=(x,y,z,cfg)=>meStep(-.007,.012,y-mfLine(mfTurn(x,z),cfg));
// short cuts: length on the top, on the sides, at the nape (mm), curl, where the top is combed (forward + / back -), lift
const MF_CUT=[{top:20,side:8,nape:6,curl:0,comb:.55,up:.75},{top:20,side:8,nape:6,curl:0,comb:.5,up:.75},{top:30,side:16,nape:12,curl:1,comb:.2,up:1},{top:26,side:9,nape:7,curl:0,comb:-1,up:.8},{top:38,side:16,nape:12,curl:.15,comb:.35,up:1},{top:27,side:13,nape:9,curl:.8,comb:.3,up:1},{top:5,side:3.5,nape:3,curl:0,comb:.1,up:1}];
const MF_BASE={top:9,side:7,nape:6,curl:0,comb:-.9,up:.5};   // under long hair
let mfFurMap=null;
function mfFurTex(){   // r: locks, g: fine strands, b: curls; seamless
 if(mfFurMap)return mfFurMap;const N=512,lay=(fx,fy,seed)=>{const g=new Float32Array(fx*fy);let s=seed;for(let i=0;i<g.length;i++){s=s*16807%2147483647;g[i]=s/2147483647}const o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*fx,Y=y/N*fy,i=X|0,j=Y|0,f=X-i,h=Y-j,a=f*f*(3-2*f),b=h*h*(3-2*h),i1=(i+1)%fx,j1=(j+1)%fy;o[y*N+x]=(g[j*fx+i]*(1-a)+g[j*fx+i1]*a)*(1-b)+(g[j1*fx+i]*(1-a)+g[j1*fx+i1]*a)*b}return o};
 const A=lay(40,6,11),A2=lay(83,9,23),B=lay(256,10,5),B2=lay(170,18,77),C=lay(26,26,41),C2=lay(52,52,97),W=lay(8,5,3),d=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const sh=Math.round((W[y*N+x]-.5)*34),X=(x+sh+N)%N,o=y*N+X,p=(y*N+x)*4;d[p]=255*Math.max(0,Math.min(1,(A[o]*.65+A2[o]*.35-.5)*1.5+.5));d[p+1]=255*Math.max(0,Math.min(1,(B[o]*.6+B2[o]*.4-.5)*1.7+.5));const c=Math.abs(C[y*N+x]-.5)*2,e=Math.abs(C2[y*N+x]-.5)*2;d[p+2]=255*Math.max(0,1-Math.min(1,c*1.7)*.7-Math.min(1,e*1.6)*.35);d[p+3]=255}
 const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return mfFurMap=t}
function mfFur(at,cfg,cut,where=(x,y,z)=>mfScalpAt(x,y,z,cfg),beard=0){   // layers from the skin outwards
 const {clean:m,V,N}=at,n=m.n,layers=beard?(PHONE?5:9):PHONE?9:16,S=new Float32Array(n),L=new Float32Array(n),D=new Float32Array(n*3),use=[];
 for(let i=0;i<n;i++)S[i]=m.kind[i]===8?where(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]):0;
 for(let t=0;t<m.idx.length;t+=3){const a=m.idx[t],b=m.idx[t+1],c=m.idx[t+2];if(S[a]+S[b]+S[c]>.02)use.push(a,b,c)}
 const map=new Int32Array(n).fill(-1),V2=[];for(const i of use)if(map[i]<0){map[i]=V2.length;V2.push(i)}
 const k=V2.length,pos=new Float32Array(k*layers*3),nor=new Float32Array(k*layers*3),uv=new Float32Array(k*layers*2),ex=new Float32Array(k*layers*3),idx=new Uint32Array(use.length*layers);
 for(let q=0;q<k;q++){const i=V2[q],x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],a=mfTurn(x,z),A=Math.abs(a),top=meStep(1.80,1.862,y),low=1-meStep(1.70,1.755,y),front=(1-meStep(.5,1.15,A))*(1-meStep(1.86,1.885,y)*.4);
  let len=(cut.side+(cut.top-cut.side)*top+(cut.nape-cut.side)*low*meStep(1.9,2.4,A))/1000;const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];
  // near the ears and at the hairline hair lies close
  len*=.32+.68*S[i]*meStep(-.004,.02,y-mfLine(a,cfg));
  if(beard)len=beard*(.45+.55*S[i])*(.7+.5*(1-meStep(.2,.7,A)));
  let c=[0,-1,-.25*meStep(1.2,1.7,A)];const f=cut.comb;if(!beard)c=[c[0]*(1-top)+top*.12*Math.sign(x||1),c[1]*(1-top),c[2]*(1-top)+top*f];const dn=c[0]*nx+c[1]*ny+c[2]*nz;c=[c[0]-dn*nx,c[1]-dn*ny,c[2]-dn*nz];const cl=Math.hypot(...c)||1,bend=(1-cut.up*.55)*(.55+.45*Math.min(1,Math.abs(f)+1-top));
  const r=Math.hypot(x,z-.045),ang=y>1.80?.1*Math.atan2(y-1.80,r):0,vv=(y>1.80?1.80+ang*1.35:y);
  for(let l=0;l<layers;l++){const h=(l+.35)/(layers-.65),o=l*k+q,e=len*h,b=len*bend*h*h*1.25;for(let u=0;u<3;u++){const g=[nx,ny,nz][u],w=c[u]/cl;pos[o*3+u]=V[i*3+u]+g*(e*(1-bend*.35*h)+.0006)+w*b;nor[o*3+u]=g*(1-.25*h)+w*.25*h}uv[o*2]=a/(2*Math.PI);uv[o*2+1]=vv;ex[o*3]=h;ex[o*3+1]=S[i];ex[o*3+2]=len}}
 for(let l=0;l<layers;l++)for(let j=0;j<use.length;j++)idx[l*use.length+j]=map[use[j]]+l*k;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('fur',new T.BufferAttribute(ex,3));g.setIndex(new T.BufferAttribute(idx,1));return g}
function mfFurMat(color,curl){const m=new T.MeshLambertMaterial({color,side:T.DoubleSide,alphaToCoverage:true,toneMapped:false}),map=mfFurTex();
 m.onBeforeCompile=s=>{s.uniforms.fur={value:map};s.uniforms.curl={value:curl};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fur;varying vec3 vFur;varying vec2 vHair;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFur=fur;vHair=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D fur;uniform float curl;varying vec3 vFur;varying vec2 vHair;').replace('#include <map_fragment>',`
vec2 q=vec2(vHair.x*3.,vHair.y*9.);vec4 a=texture2D(fur,q),b=texture2D(fur,vec2(vHair.x*2.+.37,vHair.y*5.)),c=texture2D(fur,vec2(vHair.x*3.,vHair.y*4.8));
float lock=mix(a.r*.55+b.g*.45,c.b,curl),thin=mix(a.g,texture2D(fur,q*2.3).b*.5+a.g*.5,curl*.7);
float tall=mix(.42,1.05,lock)*mix(.8,1.12,thin),h=vFur.x;
float edge=vFur.y*1.25-(1.-thin)*.42;   // the hairline: single hairs first
float on=min(smoothstep(-.03,.05,tall-h),smoothstep(.06,.2,edge));if(on<.35)discard;
float deep=clamp(h/max(tall,.2),0.,1.),shine=smoothstep(.45,.95,a.g*.6+b.g*.4);
diffuseColor.rgb*=mix(.56,1.,deep*deep*.75+.25*lock)*(.82+.36*thin)*(1.+.35*shine*deep);diffuseColor.a=smoothstep(.35,.65,on);`)
  .replace('#include <output_fragment>',`float lum=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),1e-3);
gl_FragColor=vec4(diffuseColor.rgb*mix(1.,clamp(lum*1.15,.25,1.4),.75),diffuseColor.a);`)};
 m.customProgramCacheKey=()=>'mfFur';return m}
function mfJoin(parts){   // several pieces, one mesh
 const total=k=>parts.reduce((s,[g])=>s+g.attributes[k].array.length,0),g=new T.BufferGeometry(),mats=[];let v=0,i=0;for(const [k,w] of [['position',3],['normal',3],['uv',2],['fur',3]]){const a=new Float32Array(total(k));let o=0;for(const [p] of parts){a.set(p.attributes[k].array,o);o+=p.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,w))}
 const idx=new Uint32Array(parts.reduce((s,[p])=>s+p.index.count,0));parts.forEach(([p,m],q)=>{for(let j=0;j<p.index.count;j++)idx[i+j]=p.index.array[j]+v;g.addGroup(i,p.index.count,q);i+=p.index.count;v+=p.attributes.position.count;mats.push(m)});g.setIndex(new T.BufferAttribute(idx,1));mats.dispose=()=>mats.forEach(m=>m.dispose());return{geo:g,mat:mats}}
function mfHair(at,cfg){const col=new T.Color(cfg.hair||'#3a2618'),wig=cfg.wig,cut=wig?MF_BASE:MF_CUT[cfg.base]||MF_CUT[0],look=at.look,parts=[[mfFur(at,cfg,cut),mfFurMat(col,cut.curl)]];
 if(look.beard>.75&&look.chin<.55&&look.sides>.3){const c=new T.Color().setRGB(...look.hair.map(v=>v/255),T.SRGBColorSpace).multiplyScalar(1.5);parts.push([mfFur(at,cfg,{...MF_BASE,comb:0,up:.6},(x,y,z)=>Math.hypot(x/.036,(y-1.690)/.0135)<1&&z>.13?0:mfBeardAt(x,y,z,look)*(1-meStep(1.700,1.708,y)*(1-meStep(.35,.5,Math.abs(mfTurn(x,z)))))*look.beard,.0055),mfFurMat(c,.25)])}
 if(wig)parts.push(mfLong(at,cfg,col));if(look.glass)parts.push(mfGlasses(at,look));
 const o=mfJoin(parts),big=1+cfg.head*.07;if(big!==1)mfBig(o.geo.attributes.position,big);return o}
/* strands: each starts on the skull, runs along it and then hangs down */
function mfSkull(at){const {clean:m,V}=at,C=[0,1.785,.045],NA=36,NE=20,R=new Float32Array(NA*NE);for(let i=0;i<m.n;i++){if(m.kind[i]!==8||m.pos[i*3+1]<1.66)continue;const x=V[i*3]-C[0],y=V[i*3+1]-C[1],z=V[i*3+2]-C[2],r=Math.hypot(x,y,z);if(m.pos[i*3+1]<1.80&&Math.abs(m.pos[i*3])>.080)continue;const a=(Math.atan2(x,z)/(2*Math.PI)+1)%1*NA,e=(Math.asin(y/r)/Math.PI+.5)*(NE-1);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const A=(Math.floor(a)+u+NA)%NA,E=Math.round(e)+v;if(E<0||E>=NE)continue;R[E*NA+A]=Math.max(R[E*NA+A],r*(1-.01*(Math.abs(u)+Math.abs(v))))}}
 for(let k=0;k<40;k++)for(let i=0;i<R.length;i++)if(!R[i]){const a=i%NA,e=i/NA|0,q=[R[e*NA+(a+1)%NA],R[e*NA+(a+NA-1)%NA],e?R[(e-1)*NA+a]:0,e<NE-1?R[(e+1)*NA+a]:0].filter(v=>v);if(q.length)R[i]=q.reduce((s,v)=>s+v,0)/q.length}
 for(let k=0;k<3;k++){const Q=R.slice();for(let e=1;e<NE-1;e++)for(let a=0;a<NA;a++)R[e*NA+a]=Math.max(Q[e*NA+a]*.98,(Q[e*NA+a]*2+Q[e*NA+(a+1)%NA]+Q[e*NA+(a+NA-1)%NA]+Q[(e-1)*NA+a]+Q[(e+1)*NA+a])/6)}
 return{C,at:(az,el,add)=>{const a=((az/(2*Math.PI)+1)%1)*NA-.0,e=Math.max(0,Math.min(NE-1.001,(el/Math.PI+.5)*(NE-1))),i=Math.floor(a)%NA,i1=(i+1)%NA,j=e|0,f=a-Math.floor(a),g=e-j,r=(R[j*NA+i]*(1-f)+R[j*NA+i1]*f)*(1-g)+(R[(j+1)*NA+i]*(1-f)+R[(j+1)*NA+i1]*f)*g+add;return[C[0]+Math.sin(az)*Math.cos(el)*r,C[1]+Math.sin(el)*r,C[2]+Math.cos(az)*Math.cos(el)*r]}}}
function mfLong(at,cfg,col){const S=mfSkull(at),D=Math.PI/180,wig=cfg.wig,pos=[],nor=[],uv=[],fur=[],idx=[];let sd=17;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const NV=PHONE?12:18,strip=(path,w0,w1,tint,layer,mid)=>{const P=[];for(let j=0;j<=NV;j++)P.push(path(j/NV));const b=pos.length/3,u0=Math.floor(rnd()*6)/6;for(let j=0;j<=NV;j++){const p=P[j],a=P[Math.max(0,j-1)],c=P[Math.min(NV,j+1)],t=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],tl=Math.hypot(...t)||1;let o=mid?mid(p,j/NV):[p[0],Math.max(0,p[1]-1.77)*1.2,p[2]-.045];const ol=Math.hypot(...o)||1;o=o.map(v=>v/ol);let s=[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]];const sl=Math.hypot(...s)||1,w=(w0+(w1-w0)*Math.sin(Math.min(1,j/NV*1.25)*Math.PI/2))*(j/NV>.8?1-(j/NV-.8)*2.2:1);
   for(const e of [-1,0,1]){const k=e*w/2/sl,lift=e?0:.0022;pos.push(p[0]+s[0]*k+o[0]*lift,p[1]+s[1]*k+o[1]*lift,p[2]+s[2]*k+o[2]*lift);const n=[o[0]+s[0]/sl*e*.35,o[1]+.12,o[2]+s[2]/sl*e*.35],nl=Math.hypot(...n);nor.push(n[0]/nl,n[1]/nl,n[2]/nl);uv.push(u0+(e+1)/12,j/NV);fur.push(tint,j/NV,layer)}}
  for(let j=0;j<NV;j++)for(let e=0;e<2;e++){const q=b+j*3+e;idx.push(q,q+3,q+1,q+1,q+3,q+4)}};
 const end=wig===3?1.60:wig===2?1.40:1.37,part=wig===2?-6:4,wave=wig===2?1:.12,rows=PHONE?[[0,34,.029],[1,34,.026]]:[[0,34,.026],[1,40,.022],[2,36,.018]];
 if(wig!==5)for(const [layer,count,width] of rows)for(const s of [-1,1])for(let i=0;i<count;i++){const u=(i+rnd()*.7)/count,f=Math.min(1,u*1.9),el0=(46+44*f-layer*7+rnd()*5)*D,az1=(74+layer*3+106*Math.pow(u,1.05)+rnd()*5-2)*D,hang=.40+.04*rnd(),add=.013+layer*.0055+rnd()*.004,ph=rnd()*6.28,len=end+(rnd()-.5)*.05-(u>.5?.02:0),out=wig===3?.012:0,fr=wig===4?.0:0;
   strip(v=>{const q=Math.min(1,v/hang),az=s*(az1*Math.pow(q,.62-.55*f*f))+(1-f)*(1-q)*part*D,el=el0+(-20*D-el0)*Math.pow(q,1.12);let p=S.at(az,el,add*(.55+.45*Math.min(1,q*3)));if(v>hang){const t=(v-hang)/(1-hang),y=p[1]+(len-p[1])*t,back=meStep(0,.09,1.60-y),z=Math.min(p[2],-.085-.03*Math.sin(u*3.14)-.012*layer);p=[p[0]*(1-.10*t+(wig===3?.10*Math.sin(t*3):0)-.12*back),y,p[2]+(z-p[2])*back*(wig===3?.2:1)]}
    const w=wave*Math.max(0,v-.22);p[0]+=w*.026*Math.sin(v*17+ph)*(1+.3*s);p[2]+=w*.022*Math.cos(v*15+ph);return p},width*.7,width*(wig===2?1.25:1),.86+rnd()*.28,layer)}
 if(wig!==5)for(const s of [-1,1])for(let l=0;l<2;l++)for(let i=0;i<(PHONE?9:14);i++){const u=(i+rnd()*.6)/(PHONE?9:14),a0=(26+34*u)*D,x=Math.sin(a0),y0=mfLine(a0,cfg)+.004,e0=Math.atan2(y0-S.C[1],.092),az1=(66+20*u+rnd()*4)*D,len=end+(rnd()-.5)*.05,ph=rnd()*6.28,add=.007+l*.005+rnd()*.003;
  strip(v=>{const q=Math.min(1,v/.34),az=s*(a0+(az1-a0)*Math.pow(q,.8)),el=e0+(-24*D-e0)*Math.pow(q,1.15);let p=S.at(az,el,add*(.35+.65*Math.min(1,q*2.5))+.004*Math.sin(q*3.14));if(v>.34){const t=(v-.34)/.66,y=p[1]+(len-p[1])*t,back=meStep(0,.09,1.60-y);p=[p[0]*(1-.08*t+(wig===3?.08*Math.sin(t*3):0)-.05*back),y,p[2]+((-.03-.02*u)-p[2])*back*(wig===3?.3:1)]}const w=wave*Math.max(0,v-.2);p[0]+=w*.022*Math.sin(v*17+ph);p[2]+=w*.02*Math.cos(v*15+ph);return p},.013,.022,.86+rnd()*.28,l)}
 if(wig===4)for(let l=0;l<2;l++)for(let i=0;i<(PHONE?16:24);i++){const u=(i+rnd()*.6)/(PHONE?16:24)*2-1;strip(v=>{const az=u*(26+30*v)*D,el=(62-(50+7*u*u-l*2+0)*v)*D;return S.at(az,el,.010+.006*Math.sin(v*2.6)+l*.003)},.012,.017,.88+rnd()*.24,l)}
 if(wig===5){const Ke=20*D,K=S.at(Math.PI,Ke,.010),n=PHONE?30:46;for(const s of [-1,1])for(let l=0;l<2;l++)for(let i=0;i<n;i++){const u=(i+rnd()*.6)/n,a0=(2+168*u)*D,y0=mfLine(a0,cfg)+.006+l*.016,r0=Math.hypot(...S.at(a0,0,0).map((v,k)=>v-S.C[k])),e0=Math.atan2(y0-S.C[1],Math.max(.05,r0*.95)),lift=(1-u)*30*D;strip(v=>{const q=v,az=a0+(Math.PI-a0)*Math.pow(q,.95),el=e0+(Ke-e0)*q+Math.sin(q*Math.PI)*lift;return S.at(s*az,el,.0035+.0065*Math.min(1,q*3)+l*.0025)},.020,.013,.88+rnd()*.24,l)}
  for(let i=0;i<(PHONE?26:44);i++){const a=i*2.4,r=.004+.017*Math.sqrt(rnd()),ln=.24+rnd()*.05;strip(v=>{const o=1-(1-Math.min(1,v*2.4))**2,q=r*(.45+.75*Math.sin(Math.min(1,v*1.1+.08)*Math.PI));return[K[0]+Math.cos(a)*q,K[1]+.006*o-(v*v*.45+v*.55)*ln*(.35+.65*Math.min(1,v*3))+Math.sin(a)*q*(1-Math.min(1,v*3)),K[2]-.040*o+.006+Math.sin(a)*q*Math.min(1,v*3)]},.013,.019,.88+rnd()*.24,1,(p,v)=>[Math.cos(a)+1e-3,Math.sin(a)*(1-Math.min(1,v*3)),v<.33?-.3:Math.sin(a)])}
  for(let i=0;i<10;i++){const a=i/10*6.283;strip(v=>{const w=a+v*1.2;return[K[0]+Math.cos(w)*.0125,K[1]+Math.sin(w)*.0125,K[2]-.012]},.010,.010,.35,1)}}
 {const o=cfg.wear?.outer?.[0],push=(/hoodie|sweater|knit/.test(cfg.wear?.top?.[0]||'')?.014:0)+Math.max(0,cfg.fat||0)*.016+Math.max(0,cfg.back||0)*.012;
  if(push&&!o)for(let i=0;i<pos.length;i+=3)if(pos[i+1]<1.56){const z=pos[i+2]+.01,l=Math.hypot(pos[i]*.6,z)||1,t=Math.min(1,(1.56-pos[i+1])/.12),q=t*t*(3-2*t)*push;pos[i]+=pos[i]*.6/l*q;pos[i+2]+=z/l*q}}
 const g=new T.BufferGeometry();for(const [k,a,w] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['fur',fur,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,w));g.setIndex(idx);return[g,mfStrandMat(col)]}
let mfStrandTex=null;
function mfStrandMap(){if(mfStrandTex)return mfStrandTex;const N=6,W=768,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let sd=9;const R=()=>(sd=sd*16807%2147483647)/2147483647;   // six locks, thin at the edges and at the tips
 for(let q=0;q<N;q++)for(let i=0;i<150;i++){const m=W/N,e=(R()+R()+R())/3,x=q*m+m*(.06+.88*(e*.7+R()*.3)),x2=q*m+m*(.12+.76*((x-q*m)/m*.75+R()*.25)),l=70+R()*150|0,len=H*(.80+.2*R());g.strokeStyle=`rgba(${l},${l},${l},${.55+R()*.45})`;g.lineWidth=.8+R()*2.4;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+(R()-.5)*10,H*.3,x2+(R()-.5)*10,H*.7,x2,len);g.stroke()}
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=PHONE?3:8;return mfStrandTex=t}
function mfStrandMat(color){const m=new T.MeshLambertMaterial({color,side:T.DoubleSide,alphaToCoverage:true,toneMapped:false}),map=mfStrandMap();m.onBeforeCompile=s=>{s.uniforms.lock={value:map};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fur;varying vec3 vFur;varying vec2 vHair;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFur=fur;vHair=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D lock;varying vec3 vFur;varying vec2 vHair;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;').replace('#include <map_fragment>',`
vec4 a=texture2D(lock,vHair);if(a.a<.3)discard;float g=a.r/max(a.a,.3);diffuseColor.rgb*=vFur.x*(.45+.95*g)*mix(.62,1.,smoothstep(0.,.16,vFur.y))*(1.+.28*exp(-pow((vFur.y-.17)/.055,2.))*g);diffuseColor.a=smoothstep(.3,.6,a.a);`)
  .replace('#include <output_fragment>',`float lum=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),1e-3);
gl_FragColor=vec4(diffuseColor.rgb*mix(1.,clamp(lum*1.15,.25,1.4),.8),diffuseColor.a);`)};m.customProgramCacheKey=()=>'mfStrand';return m}
/* glasses in space: rounded frames in front of the eyes and arms to the ears */
function mfGlasses(at,look){const {clean:m,V}=at,P=m.P,near=k=>{let b=0,q=9;for(let i=0;i<m.n;i++){const e=(m.pos[i*3]-P[k*3])**2+(m.pos[i*3+1]-P[k*3+1])**2+(m.pos[i*3+2]-P[k*3+2])**2;if(e<q&&m.kind[i]===8){q=e;b=i}}return[V[b*3],V[b*3+1],V[b*3+2]]},ro=near(33),ri=near(133),nb=near(168),ch=near(117),br=near(105),pos=[],nor=[],uv=[],fur=[],idx=[];
 const cy=(ro[1]+ri[1])/2-.003,cx=(Math.abs(ro[0])+Math.abs(ri[0]))/2+.001,rx=Math.abs(ro[0]-ri[0])*.5+.0080,ryy=.0148,z0=Math.max(nb[2]+.001,ch[2]+.006,br[2]+.001),wrap=x=>-.9*Math.max(0,Math.abs(x)-.02)**1.5*2.2;
 const tube=(L,closed,r)=>{const n=L.length,b=pos.length/3,K=6;for(let i=0;i<n;i++){const p=L[i],a=L[(i-1+n)%n],c=L[(i+1)%n],A=!closed&&i===0?p:a,C=!closed&&i===n-1?p:c,t=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],tl=Math.hypot(...t)||1;const tx=t.map(v=>v/tl),up=Math.abs(tx[2])>.8?[0,1,0]:[0,0,1];let s=[tx[1]*up[2]-tx[2]*up[1],tx[2]*up[0]-tx[0]*up[2],tx[0]*up[1]-tx[1]*up[0]];const sl=Math.hypot(...s)||1;s=s.map(v=>v/sl);const w=[tx[1]*s[2]-tx[2]*s[1],tx[2]*s[0]-tx[0]*s[2],tx[0]*s[1]-tx[1]*s[0]];for(let k=0;k<K;k++){const q=k/K*6.2832,n1=s.map((v,j)=>v*Math.cos(q)+w[j]*Math.sin(q));pos.push(...p.map((v,j)=>v+n1[j]*r));nor.push(...n1);uv.push(0,0);fur.push(1,1,1)}}
  for(let i=0;i<(closed?n:n-1);i++)for(let k=0;k<K;k++){const a=b+i*K+k,c=b+i*K+(k+1)%K,d=b+((i+1)%n)*K+k,e=b+((i+1)%n)*K+(k+1)%K;idx.push(a,d,c,c,d,e)}};
 for(const s of [-1,1]){const L=[];for(let i=0;i<28;i++){const t=i/28*6.2832,c=Math.cos(t),q=Math.sin(t),e=.62,X=Math.sign(c)*Math.abs(c)**e*rx,Y=Math.sign(q)*Math.abs(q)**e*ryy*(q<0?1.02:.94);const x=s*(cx+X);L.push([x,cy+Y,z0+wrap(x)])}tube(L,true,look.ring>.72?.0018:.00115);const x=s*(cx+rx),h=near(s>0?356:127);tube([[x,cy+.006,z0+wrap(x)],[x+s*.004,cy+.007,z0+wrap(x)-.006],[Math.sign(s)*(Math.abs(h[0])+.004),cy+.006,.10],[Math.sign(s)*(Math.abs(h[0])+.007),cy+.004,.055],[Math.sign(s)*(Math.abs(h[0])+.007),cy+.001,.046]],false,.0013)}
 tube([[-(cx-rx),cy+.003,z0+wrap(cx-rx)],[-.004,cy+.007,z0+.003],[.004,cy+.007,z0+.003],[cx-rx,cy+.003,z0+wrap(cx-rx)]],false,.0011);
 if(look.sun)for(const s of [-1,1]){const b=pos.length/3;pos.push(s*cx,cy,z0+wrap(cx)+.0008);nor.push(0,0,1);uv.push(0,0);fur.push(1,1,1);for(let i=0;i<=28;i++){const t=i/28*6.2832,c=Math.cos(t),q=Math.sin(t),x=s*(cx+Math.sign(c)*Math.abs(c)**.62*rx);pos.push(x,cy+Math.sign(q)*Math.abs(q)**.62*ryy,z0+wrap(x));nor.push(s*.2,0,.98);uv.push(0,0);fur.push(1,1,1);if(i)idx.push(b,b+i,b+i+1)}}
 const g=new T.BufferGeometry();for(const [k,a,w] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['fur',fur,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,w));g.setIndex(idx);const c=new T.Color().setRGB(...look.frame.map(v=>Math.min(1,v/255*.8)),T.SRGBColorSpace);return[g,new T.MeshStandardMaterial({color:c,roughness:.35,metalness:.25,side:T.DoubleSide})]}
function mfBig(p,size){for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const big=1+(size-1)*meStep(1.56,1.66,y);p.setXYZ(i,x*big,1.6+(y-1.6)*(y>1.6?1+(size-1)*meStep(1.6,1.68,y):1),.02+(z-.02)*big)}}
/* ---------- own hero, part four: face and hair on the clean head (cleanhead.js, meface.js, mefur.js) ---------- */
// Paint goes on the front photo before it is thrown on the head, so it meets ears, neck and sides without seams.
const crPhotos=new Map(),crLoad=u=>meImage(u);
async function crPhoto(cfg){
 const want=[cfg.iris,cfg.irisA,cfg.brow,cfg.browC,cfg.lash,cfg.shad,cfg.shadC,cfg.lipsC,cfg.lipA,cfg.blush,cfg.freck,cfg.age,cfg.beard,cfg.beardA,cfg.beardC,cfg.skinC,cfg.beard||cfg.brow?cfg.hair:''];
 if(!cfg.iris&&!cfg.brow&&!cfg.browC&&!cfg.lash&&!cfg.shad&&!cfg.lipsC&&!cfg.blush&&!cfg.freck&&!cfg.age&&!cfg.beard&&!cfg.skinC)return cfg.face;
 const key=want.join()+cfg.face.length+cfg.face.slice(-60),old=crPhotos.get(key);if(old)return old;
 const im=await crLoad(cfg.face),W=640,H=800,size=W,SW=W,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,W,H);
 const img=g.getImageData(0,0,W,H),d=img.data,B=Float32Array.from(meB64(cfg.pts),v=>v/65535),X=i=>B[i*2]*W,Y=i=>B[i*2+1]*H;
 const bt=meTone(d,W,H,B),tone=bt.t,lb=meLum(...tone),eyeW=Math.hypot(X(33)-X(133),Y(33)-Y(133)),wide=Math.abs(X(454)-X(234)),tall=Y(152)-Y(10),mix=(o,c,k)=>{for(let q=0;q<3;q++)d[o+q]+=(c[q]-d[o+q])*k};
 const inside=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r},poly=l=>l.map(i=>[X(i),Y(i)]),lineD=(P,x,y)=>{let q=1e9,at=0;for(let i=0;i+1<P.length;i++){const ax=P[i][0],ay=P[i][1],ex=P[i+1][0]-ax,ey=P[i+1][1]-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey||1))),e=Math.hypot(x-ax-ex*t,y-ay-ey*t);if(e<q){q=e;at=(i+t)/(P.length-1)}}return[q,at]};
 const each=(x0,y0,x1,y1,f)=>{for(let y=Math.max(0,y0|0);y<Math.min(H,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(size,x1);x++)f(x,y,(y*SW+x)*4)};
 const skinAt=(x,y,r)=>{let s=[0,0,0],n=0;for(let v=-r;v<=r;v+=2)for(let u=-r;u<=r;u+=2){const o=(Math.max(0,Math.min(H-1,y+v|0))*SW+Math.max(0,Math.min(W-1,x+u|0)))*4,k=meSkinLike(d[o],d[o+1],d[o+2],tone);if(k<.4)continue;for(let q=0;q<3;q++)s[q]+=d[o+q]*k;n+=k}return n>1?s.map(v=>v/n):tone.slice()};
 // another skin tone: everything that looks like skin
 if(cfg.skinC){const goal=crRgb(cfg.skinC),r=goal.map((v,i)=>v/tone[i]),lg=meLum(...goal);for(let i=0;i<SW*H;i++){const o=i*4,x=i%SW,q=Math.max(meSkinLike(d[o],d[o+1],d[o+2],tone),0);let k=meStep(.05,.45,q);if(k<=0)continue;const l=meLum(d[o],d[o+1],d[o+2])/lb;for(let a=0;a<3;a++)d[o+a]+=(Math.min(250,d[o+a]*r[a]*.55+goal[a]*Math.pow(l,.9)*.45)-d[o+a])*k}
  tone.splice(0,3,...goal)}
 const Lb=meLum(...tone);
 // brows: taken off and drawn anew, or only tinted
 if(cfg.brow||cfg.browC){const bc=crRgb(cfg.browC||(cfg.hair&&cfg.hair!=='#e9e6df'?cfg.hair:'#3a2a20')).map(v=>v*(cfg.browC?1:.72));for(const [n,l] of CR_BROWLINE.entries()){const P=l.map(i=>[X(i),Y(i)]),x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1])),low=P.slice(0,5),up=P.slice(5),mid=low.map((p,i)=>[(p[0]+up[i][0])/2,(p[1]+up[i][1])/2]),th=eyeW*.21;
   if(!cfg.brow){each(x0-8,y0-10,x1+8,y1+8,(x,y,o)=>{const [q]=lineD(mid,x,y);let k=1-meStep(th*.9,th*1.5,q);if(k<=0)return;const l=meLum(d[o],d[o+1],d[o+2])/Lb,h=1-meStep(.5,.86,l);k*=h;if(k>.01){const m=.55+l*.9;mix(o,bc.map(v=>v*m),k*.85)}});continue}
   const a=skinAt((x0+x1)/2,y0-eyeW*.28,eyeW*.12|0),lid=skinAt((x0+x1)/2,y1+eyeW*.1,eyeW*.06|0),under=a.map((v,i)=>v*.8+lid[i]*.2);
   each(x0-eyeW*.2,y0-eyeW*.22,x1+eyeW*.2,y1+eyeW*.12,(x,y,o)=>{const [q]=lineD(mid,x,y),k=(1-meStep(th*1.05,th*1.75,q))*(1-meStep(y1+eyeW*.01,y1+eyeW*.12,y));if(k<=0)return;const f=(crHash(x*7+y*131)-.5)*5,t=meStep(y0-eyeW*.2,y1+eyeW*.1,y);mix(o,a.map((v,i)=>v*(1-t*.5)+under[i]*t*.5+f),k)});
   // hairs along the new line
   const S={1:[0,.10,1.],2:[.17,.10,.9],3:[.08,.095,.62],4:[.09,.155,1.15],5:[.13,.055,.9],6:[.2,.09,.95]}[cfg.brow],inn=mid[4],out=mid[0],n0=Math.hypot(out[0]-inn[0],out[1]-inn[1]),dirx=(out[0]-inn[0])/n0,diry=(out[1]-inn[1])/n0,lift=S[0]*n0,H0=S[1]*n0*1.35,at=t=>{const peak=cfg.brow===6?.42:.64,b=t<peak?Math.sin(t/peak*Math.PI/2):Math.cos((t-peak)/(1-peak)*Math.PI/2)**.8;return[inn[0]+dirx*n0*t*1.03,inn[1]+diry*n0*t-lift*b+(cfg.brow===6?n0*.05*(1-t):0)]},thick=t=>H0*(t<.12?.72+t*2.3:1-(t-.12)**1.6*.82);
   g.putImageData(img,0,0);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.lineCap='round';const N=Math.round(260*S[2]),s=n?1:-1;for(let i=0;i<N;i++){const t=crHash(i+n*991),e=(crHash(i*3+7+n)-.5),p=at(t),h=thick(t),q=at(Math.min(1.02,t+.05)),ang=Math.atan2(q[1]-p[1],q[0]-p[0])-(s>0?1:-1)*(1.0-t*.85)*(e>0?.5:1.),len=eyeW*(.1+.08*crHash(i*5)),v=.7+.6*crHash(i*11);g.strokeStyle=`rgba(${bc.map(c=>Math.min(255,c*v)|0).join()},${.34+.36*crHash(i*13)*S[2]})`;g.lineWidth=Math.max(.8,eyeW*.012);const x=p[0],y=p[1]+e*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(ang)*len*.6,y+Math.sin(ang)*len*.6,x+Math.cos(ang+(s>0?.25:-.25))*len,y+Math.sin(ang+(s>0?.25:-.25))*len);g.stroke()}
   // a soft shade under the hairs ties them together
   g.globalAlpha=.34*Math.min(1,S[2]);g.fillStyle=`rgb(${bc.map(v=>v|0).join()})`;g.filter=`blur(${eyeW*.03}px)`;g.beginPath();for(let t=0;t<=1.001;t+=.1){const p=at(t);t?g.lineTo(p[0],p[1]-thick(t)*.42):g.moveTo(p[0],p[1]-thick(t)*.4)}for(let t=1;t>=-.001;t-=.1){const p=at(t);g.lineTo(p[0],p[1]+thick(t)*.42)}g.fill();g.restore();d.set(g.getImageData(0,0,W,H).data)}}
 // eyes
 for(const [n,l] of CR_EYE.entries()){const P=poly(l),x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));
  if(cfg.iris){let mx=0,my=0,mn=0;const w=x1-x0,cx=(x0+x1)/2;each(x0,y0,x1,y1,(x,y,o)=>{if(Math.abs(x-cx)>w*.3||!inside(P,x,y))return;const l=meLum(d[o],d[o+1],d[o+2])/Lb,k=Math.max(0,.55-l)**2;mx+=x*k;my+=y*k;mn+=k});const icx=mn>.5?mx/mn*.7+cx*.3:cx,icy=(mn>.5?my/mn:(y0+y1)/2)*.5+(y0+y1)/2*.5,R=w*.215,col=crRgb(cfg.iris);
   each(icx-R-3,y0-1,icx+R+3,y1+2,(x,y,o)=>{if(!inside(P,x,y))return;const r=Math.hypot(x-icx,y-icy)/R;if(r>1.06)return;const l=meLum(d[o],d[o+1],d[o+2])/Lb,a=Math.atan2(y-icy,x-icx),fib=.82+.36*crHash((a*9|0)*17+(r*5|0)),shine=meStep(.95,1.35,l)*(r<.75?1:0),top=1-.42*(1-meStep(y0,y0+(y1-y0)*.45,y)),ring=1-.55*meStep(.74,1.,r),pup=meStep(.3,.42,r),m=ring*pup*top*fib*(1.12-.35*meStep(.4,.8,r)+(y>icy?.16:0)),k=(1-meStep(.94,1.05,r))*(1-shine)*(.55+.45*cfg.irisA);mix(o,col.map(c=>Math.min(255,c*m*.86+3)),k)})}
  const up=CR_UP[n].map(i=>[X(i),Y(i)]);
  if(cfg.shad){const col=crRgb(cfg.shadC||'#6b4a3a'),w=eyeW;each(x0-w*.3,y0-w*.42,x1+w*.3,y1,(x,y,o)=>{const [q]=lineD(up,x,y);if(inside(P,x,y)||y>up[4][1]+w*.1&&q>w*.08)return;const k=(1-meStep(w*.05,w*.3,q))*cfg.shad*.62*(y<lineY(up,x)+1?1:0);if(k>.004)mix(o,col,k)})}
  if(cfg.lash){const w=eyeW,o_=up[0],s=n?1:-1;each(x0-w*.28,y0-w*.2,x1+w*.28,y1+2,(x,y,o)=>{const [q,t]=lineD(up,x,y),h=w*(.012+.03*cfg.lash)*(1.15-t*.8);let k=(1-meStep(h*.55,h*1.35,q))*(.45+.5*cfg.lash);if(cfg.lash>.45){const dx=(x-o_[0])*s,dy=o_[1]-y;if(dx>0&&dx<w*.2){const L=Math.abs(dy-dx*.55),e=h*(1-dx/(w*.2));k=Math.max(k,(1-meStep(e*.5,e*1.3,L))*.8*(cfg.lash-.3))}}if(k>.01)mix(o,[24,18,18],Math.min(1,k))})}}
 function lineY(P,x){for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];if((x-a[0])*(x-b[0])<=0)return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1)}return 1e9}
 // lips
 if(cfg.lipsC){const O=poly(CR_LIPO),I=poly(CR_LIPI),col=crRgb(cfg.lipsC),x0=Math.min(...O.map(p=>p[0]))-6,x1=Math.max(...O.map(p=>p[0]))+6,y0=Math.min(...O.map(p=>p[1]))-6,y1=Math.max(...O.map(p=>p[1]))+6;let ml=0,mn=0;each(x0,y0,x1,y1,(x,y,o)=>{if(inside(O,x,y)&&!inside(I,x,y)){ml+=meLum(d[o],d[o+1],d[o+2]);mn++}});ml/=mn||1;const Oc=[...O,O[0]],Ic=[...I,I[0]];each(x0,y0,x1,y1,(x,y,o)=>{if(inside(I,x,y))return;const [q]=lineD(Oc,x,y),k0=inside(O,x,y)?meStep(-1,eyeW*.05,q):0;if(k0<=0)return;const [qi]=lineD(Ic,x,y),l=meLum(d[o],d[o+1],d[o+2])/ml,k=k0*meStep(-1,2,qi)*(.35+.6*cfg.lipA);mix(o,col.map(c=>Math.min(255,c*(.35+.65*l)*(l>1.35?1.12:1))),k)})}
 // cheeks, freckles, age
 const soft=(cx,cy,rx,ry,col,k)=>each(cx-rx*2,cy-ry*2,cx+rx*2,cy+ry*2,(x,y,o)=>{const e=Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));if(e*k>.004)mix(o,col.map((v,i)=>v*.55+d[o+i]*.45),e*k)});
 if(cfg.blush)for(const [i,s] of [[50,1],[280,-1]])soft(X(i),Y(i)-eyeW*.06,eyeW*.52,eyeW*.34,[tone[0]*1.02+10,tone[1]*.62,tone[2]*.66],cfg.blush*.62);
 if(cfg.freck){const dot=tone.map((v,i)=>v*[.72,.58,.48][i]),n=60+cfg.freck*320|0;for(let i=0;i<n;i++){const a=crHash(i*3.1),b=crHash(i*5.7+2),c0=crHash(i*9.3+4),s=a<.5?-1:1,near=crHash(i*1.7);let x=X(4)+(near<.3?(a-.5)*eyeW*.9:s*eyeW*(.35+1.35*b)),y=Y(6)+(near<.3?eyeW*(.35+.7*b):eyeW*(.55+.85*c0))+(crHash(i*2.3)-.5)*eyeW*.25;const r=eyeW*(.012+.02*crHash(i*13)),k=.25+.45*crHash(i*7);each(x-r*2,y-r*2,x+r*2+1,y+r*2+1,(u,v,o)=>{const e=Math.exp(-((u-x)**2+(v-y)**2)/(r*r));if(e>.05)mix(o,dot,e*k)})}}
 if(cfg.age){const dark=tone.map((v,i)=>v*[.55,.46,.43][i]),lite=tone.map(v=>Math.min(255,v*1.13)),line=(P,w,k)=>{const x0=Math.min(...P.map(p=>p[0]))-w*5,x1=Math.max(...P.map(p=>p[0]))+w*5,y0=Math.min(...P.map(p=>p[1]))-w*5,y1=Math.max(...P.map(p=>p[1]))+w*5;each(x0,y0,x1,y1,(x,y,o)=>{const [q,t]=lineD(P,x,y),f=Math.sin(Math.PI*Math.min(1,Math.max(0,t*.94+.03)))**.6,e=Math.exp(-(q*q)/(w*w)),h=Math.exp(-((q-w*2.1)**2)/(w*w*1.6));if(e*f*k>.004)mix(o,dark,e*f*k);if(h*f*k>.02)mix(o,lite,h*f*k*.3)})},A=cfg.age,p=(i,dx=0,dy=0)=>[X(i)+dx*eyeW,Y(i)+dy*eyeW],bez=(a,b,c)=>[0,.2,.4,.6,.8,1].map(t=>[(1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]]);
  for(const [al,mo,s] of [[129,61,-1],[358,291,1]])line(bez(p(al,s*.08,-.06),p(al,s*.42,.25),p(mo,s*.2,.02)),eyeW*.028,A*.6);
  for(const j of [0,1,2])if(A>j*.22)line(bez(p(109,-.1,.12+j*.2),p(10,0,.02+j*.21),p(338,.1,.12+j*.2)),eyeW*.022,(A-j*.18)*.46);
  for(const [e,s] of [[33,-1],[263,1]])for(const j of [-1,0,1])line(bez(p(e,s*.1,j*.07),p(e,s*.24,j*.13),p(e,s*.42,j*.24)),eyeW*.016,A*.42);
  for(const [a,b,c0] of [[133,145,33],[362,374,263]])line(bez(p(a,0,.14),p(b,0,.34),p(c0,0,.24)),eyeW*.032,A*.46);
  if(A>.5)for(const s of [-1,1])line([p(9,s*.1,-.1),p(9,s*.09,.05),p(8,s*.1,.05)],eyeW*.02,(A-.4)*.6)}
 // the beard: thousands of short hairs, on the front and on the side photo
 if(cfg.beard){const kind=cfg.beard,mouthY=(Y(13)+Y(14))/2,chinY=Y(152),noseY=Y(2),mx=(X(61)+X(291))/2,mw=Math.abs(X(291)-X(61))/2,face=[454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234].map(i=>[X(i),Y(i)]),O=poly(CR_LIPO),earY=Y(234)*.5+Y(454)*.5,hairC=crRgb(cfg.beardC||cfg.hair||'#2a1f18');
  const f=(x,y)=>{   // 0..1: how much beard grows here
   const dx=Math.abs(x-mx),[q]=lineD(face,x,y),under=y>chinY-4,edge=meStep(wide*.5,wide*.38,dx),jawline=meStep(wide*.2,wide*.1,q);
   const sl=meStep(mw*.9,wide*.46,dx),cheek=noseY+(mouthY-noseY)*(.42+.16*Math.sin(sl*Math.PI))+(earY+tall*.02-noseY-(mouthY-noseY)*.42)*sl**1.5,full=meStep(cheek-tall*.02,cheek+tall*.035,y)*meStep(chinY+tall*.17,chinY+tall*.05,y),mus=meStep(noseY+tall*.012,noseY+tall*.035,y)*meStep(mouthY+tall*.02,mouthY-tall*.005,y)*meStep(mw*1.28,mw*1.02,dx+Math.abs(y-(noseY+mouthY)/2)*-.15),side=meStep(wide*.37,wide*.42,dx)*meStep(earY-tall*.05,earY+tall*.02,y)*meStep(mouthY+tall*.1,mouthY,y),chinB=meStep(mw*1.12,mw*.86,dx)*meStep(mouthY+tall*.035,mouthY+tall*.075,y)*meStep(chinY+tall*.12,chinY+tall*.03,y),soul=meStep(mw*.3,mw*.16,dx)*meStep(mouthY+tall*.03,mouthY+tall*.05,y)*(y<chinY?1:0);
   const strap=jawline*meStep(earY-tall*.03,earY+tall*.03,y)*meStep(chinY+tall*.12,chinY+tall*.04,y),con=meStep(mw*.8,mw*.95,dx)*meStep(mw*1.2,mw*1.05,dx)*meStep(noseY+tall*.03,noseY+tall*.06,y)*meStep(chinY,chinY-tall*.05,y);
   if(kind===9)return full;return[0,Math.max(full,mus),Math.max(full,mus),Math.max(full,mus),Math.max(chinB,mus,con),mus,Math.max(mus,chinB*meStep(mw*.8,mw*.5,dx),soul),Math.max(strap,chinB),side][kind]||0};
  const lipO=[...O,O[0]],clear=(x,y)=>{if(inside(O,x,y))return 0;const [q]=lineD(lipO,x,y);return meStep(tall*.004,tall*.022,q)},dens=[0,.42,.8,1,.92,.95,.95,.92,.9][kind]||0,len=[0,.6,1,1.8,1.3,1.5,1.4,1.2,1.2][kind]||1;
  if(kind===9||kind){   // smooth skin first where another beard was
   const was=(x,y,o)=>{const l=meLum(d[o],d[o+1],d[o+2])/Lb;return 1-meStep(.62,.9,l)};const clean=skinAt(X(50),Y(50)+eyeW*.2,eyeW*.2|0).map((v,i)=>(v+skinAt(X(280),Y(280)+eyeW*.2,eyeW*.2|0)[i])/2);
   if(kind===9||kind>=4)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x,v=y;if(v<noseY||v>chinY+tall*.2)continue;const o=(y*SW+x)*4;let k=Math.max(meStep(noseY+tall*.01,noseY+tall*.04,v)*meStep(wide*.44,wide*.32,Math.abs(u-mx)),0)*(v<chinY+tall*.14?1:0)*clear(u,v)*was(u,v,o);if(k>.02){const n=(crHash(x*3+y*977)-.5)*6;mix(o,clean.map(c=>c*(1-.12*meStep(mouthY,chinY+tall*.1,v))+n),k*.94)}}}
 }
 g.putImageData(img,0,0);const url=c.toDataURL('image/jpeg',.94);if(crPhotos.size>5)crPhotos.delete(crPhotos.keys().next().value);crPhotos.set(key,url);return url}
// what the photo tells is overruled by the chosen beard; a full one also gets real volume (mfHair)
function crLook(cfg,look){const k=cfg.beard;if(!k||!cfg.wear)return look;const [b,sides,chin]=k===3?[1,1,.4]:[0,0,.9];look.beard=b*Math.max(.78,cfg.beardA??1);look.sides=sides;look.chin=chin;look.hair=crRgb(cfg.beardC||cfg.hair||'#2a1f18').map(v=>v*.8+12);return look}
// every slider of the face moves the 468 points; the head follows (mfFit)
const CR_MOVES=['fw','jaw','cheek','nose',...Object.keys(CR_FACE)];
function mfSliders(cfg,add,P){
 if(!CR_MOVES.some(k=>cfg[k]))return;const B=new Float32Array(936),{fw,jaw,cheek,nose}=cfg,chin=P[152*3+1],tip=P[1*3+1];for(let k=0;k<468;k++){B[k*2]=P[k*3];B[k*2+1]=-P[k*3+1]}
 const f=crField({...CR_FACE,...cfg},B,()=>[0,0,0]);
 for(let k=0;k<468;k++){const x=P[k*3],y=P[k*3+1],z=P[k*3+2],low=1-meStep(chin,tip,y),mid=meStep(chin-.01,chin+.03,y),c=Math.exp(-((Math.abs(x)-.048)**2+(y-1.735)**2)/6e-4),n=Math.exp(-(x*x*1.2+(y-tip)**2)/3e-4)*meStep(.155,.175,z),q=f(x,-y);
  add(k,[q[0]+x*(fw*.12*mid+jaw*.16*low+nose*.3*n)+Math.sign(x)*c*cheek*.007,-q[1]-jaw*.004*low,q[2]+c*cheek*.006+n*nose*.006])}}
let crShaped=[];
async function crHead(cfg,hero){   // colour is worked out once for a face; sliders only bend the head, so they answer at once
 const still={...cfg};for(const k of CR_MOVES)still[k]=0;if(still.face&&still.pts)still.face=await crPhoto(still);
 const at=await mfAtlas(still,hero),key=CR_MOVES.map(k=>cfg[k]||0).join()+cfg.like;if(!CR_MOVES.some(k=>cfg[k]))return at;
 const old=crShaped.find(q=>q.at===at&&q.key===key);if(old)return old.r;
 const m=at.clean,V=mfFit(mfFill(cfg)).V;
 if(cfg.earS||cfg.earO||cfg.skull){let ex=0;for(let i=0;i<m.n;i++)if(m.pos[i*3+1]>1.70&&m.pos[i*3+1]<1.80&&m.pos[i*3+2]<.09)ex=Math.max(ex,m.pos[i*3]);let ey=0,ez=0,c=0;for(let i=0;i<m.n;i++)if(m.pos[i*3]>ex-.012&&m.pos[i*3+1]>1.69&&m.pos[i*3+1]<1.82&&m.pos[i*3+2]<.09){ey+=m.pos[i*3+1];ez+=m.pos[i*3+2];c++}ey/=c;ez/=c;
  for(let i=0;i<m.n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2];if(y<1.6)continue;const s=x<0?-1:1,f=meStep(ex-.022,ex-.008,Math.abs(x))*Math.exp(-(((y-ey)/.036)**2)*.8)*Math.exp(-(((z-ez)/.034)**2)*.8);if(f>.002){V[i*3+1]+=(y-ey)*f*cfg.earS*.5;V[i*3+2]+=(z-ez)*f*cfg.earS*.45;V[i*3]+=s*f*(cfg.earO*.012+cfg.earS*.003)}
   if(cfg.skull)V[i*3+2]-=meStep(.03,-.05,z)*meStep(1.68,1.76,y)*cfg.skull*.012}}
 const disp=new Float32Array(m.n*3);for(let i=0;i<disp.length;i++)disp[i]=V[i]-m.pos[i];disp.clean=true;
 const r={...at,V,N:mfNormals(m,V),disp};crShaped.push({at,key,r});if(crShaped.length>3)crShaped.shift();return r}
/* ---- hair ---- */
const CR_CUT={pixie:{top:46,side:24,nape:16,curl:0,comb:.9,up:.45},curls:{top:46,side:34,nape:30,curl:1,comb:.1,up:1},afro:{top:62,side:56,nape:46,curl:1,comb:0,up:1},hawk:{top:66,side:40,nape:40,curl:0,comb:-.35,up:1},shaved:{top:2,side:2,nape:2,curl:0,comb:0,up:1}};
Object.assign(MF_CUT[1],{top:9,side:3,nape:2.5,comb:.3,up:.7});Object.assign(MF_CUT[2],{top:54,side:30,nape:24,curl:1,comb:.15,up:1});Object.assign(MF_CUT[3],{top:38,side:4.5,nape:4,comb:-1.5,up:.45});Object.assign(MF_CUT[5],{top:36,side:20,nape:14,curl:.9,comb:.5,up:.9});Object.assign(MF_CUT[4],{top:44,side:14,nape:10,comb:-.25,up:1});Object.assign(MF_CUT[6],{top:4,side:3,nape:2.5});
// a chosen beard is drawn on the finished head, in the measures of the head itself: the same on the front, the cheeks and under the jaw
const CR_STRAP=[[0,1.668],[16,1.668],[30,1.674],[45,1.690],[58,1.716],[68,1.750],[80,1.760]];
function crBeardAt(kind,x,y,z){
 const a=Math.abs(mfTurn(x,z))*57.2958,lip=meStep(.94,1.25,Math.hypot(x/.031,(y-1.690)/.0118))||(z<.12?1:0);if(kind<4)return mfBeardAt(x,y,z,{sides:1})*lip;
 if(kind===7){let i=1;while(i<CR_STRAP.length-1&&CR_STRAP[i][0]<a)i++;const [a0,y0]=CR_STRAP[i-1],[a1,y1]=CR_STRAP[i],t=y0+(y1-y0)*Math.min(1,(a-a0)/(a1-a0));return meStep(-.003,.004,t-y)*meStep(1.622,1.652,y-.045*meStep(24,60,a))*(1-meStep(68,75,a))}
 if(kind===8)return meStep(55,62,a+(y-1.71)*60)*(1-meStep(70,75,a))*meStep(1.692,1.702,y)*(1-meStep(1.775,1.79,y));
 if(z<.11)return 0;const X=Math.abs(x),mus=(1-meStep(.029,.037,X))*(1-meStep(1.7125-X*.16,1.7155-X*.16,y))*meStep(1.687,1.692,y),chin=w=>(1-meStep(w*.72,w,X))*meStep(1.640,1.652,y)*(1-meStep(1.676,1.681,y));
 if(kind===5)return mus*lip;if(kind===4)return Math.max(mus,chin(.036),(1-meStep(.036,.042,X))*meStep(.030,.033,X)*meStep(1.660,1.668,y)*(1-meStep(1.700,1.706,y)))*lip;return Math.max(mus,chin(.022))*lip}
function crBeardSkin(cfg,{W,HH,O,yy,xz}){const kind=cfg.beard;if(!kind||!cfg.wear||kind===9)return;const c=crRgb(cfg.beardC||cfg.hair||'#2a1f18'),base=kind===1?.26:.62,A=cfg.beardA??1;
 for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const i=y*W+x,Y=yy[i];if(!Y||Y>1.8||Y<1.6)continue;const s=crBeardAt(kind,xz[i*2],Y,xz[i*2+1])*A;if(s<.01)continue;const j=crHash(x*7.13),n=crHash(x*3.7+Math.floor((y+j*11)/(kind===1?4:7))*131.7),k=Math.min(.96,s*base*(kind===1?.35+1.5*(n>.55?n:0):.7+.55*n)),v=.55+.6*crHash(x*1.9+Math.floor((y+j*5)/6)*17.3);for(let q=0;q<3;q++)O[i*4+q]+=(c[q]*v-O[i*4+q])*k}}
const crScalpShare=(cfg,x)=>cfg.wig===CR_BALD?0:cfg.wig===7?.42+.58*(1-meStep(.012,.026,Math.abs(x))):1;
function mfScalp(cfg,{m,W,H,HH,yy,xz,O}){crBeardSkin(cfg,{W,HH,O,yy,xz});   // skin under the hair is darkened to its colour, so nothing shines through
 if(cfg.wig===CR_BALD)return;const c=new T.Color(cfg.hair||'#3a2618').convertLinearToSRGB(),h=[c.r*255*.5,c.g*255*.5,c.b*255*.5];let sd=11;for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const i=y*W+x,Y=yy[i];if(Y<1.66)continue;let u=(x+.5)/W/.94;let a=Math.abs(u-.5)*2;if(a>1)a=2-a;const th=(a<.76?a*.42/.76:.42+(a-.76)*.58/.24)*Math.PI,s=meStep(-.004,.012,Y-mfLine(th,cfg)+((sd=sd*16807%2147483647)/2147483647-.5)*.006)*crScalpShare(cfg,xz[i*2]);if(s<=0)continue;for(let k=0;k<3;k++)O[i*4+k]+=(h[k]-O[i*4+k])*s*.9}}
function crHair(geo,at,cfg,m,hs,hat,head){
 const hide=hat==='headscarf'||hat==='hood',k=cfg.wig;let o=null;
 if(hide)return null;
 if(k<6)o=mfHair(head,cfg);
 else{const big=1+cfg.head*.07,parts=[],col=new T.Color(cfg.hair||'#3a2618'),fur=(cut,where)=>parts.push([mfFur(head,cfg,cut,where),mfFurMat(col,cut.curl)]),beard={...cfg,wig:0,base:6};
  if(head.look.beard>.75&&head.look.chin<.55&&head.look.sides>.3){const q=mfHair(head,beard),g=q.geo,gr=g.groups[1];if(gr){const ix=g.index.array.slice(gr.start,gr.start+gr.count),lo=ix.reduce((a,b)=>Math.min(a,b)),hi=ix.reduce((a,b)=>Math.max(a,b)),p=new T.BufferGeometry();for(const [n,w] of [['position',3],['normal',3],['uv',2],['fur',3]])p.setAttribute(n,new T.BufferAttribute(g.attributes[n].array.slice(lo*w,(hi+1)*w),w));p.setIndex(new T.BufferAttribute(ix.map(i=>i-lo),1));if(big!==1)mfBig(p.attributes.position,1/big);parts.push([p,q.mat[1]])}}
  if(k===17)fur(CR_CUT.pixie);else if(k===18)fur(CR_CUT.curls);else if(k===6)fur(CR_CUT.afro);
  else if(k===7){fur(CR_CUT.hawk,(x,y,z)=>mfScalpAt(x,y,z,cfg)*(1-meStep(.012,.026,Math.abs(x))))}
  else if(k!==CR_BALD){fur(MF_BASE);parts.push(crStrands(head,cfg,col))}
  if(!parts.length)return null;o=mfJoin(parts);if(big!==1)mfBig(o.geo.attributes.position,big)}
 const p=o.geo.attributes.position;
 if(p.count&&(cfg.wear.outer||cfg.wear.top[0]==='hoodie')&&k&&![5,7,8,9,10,11,13,14].includes(k)){   // under a jacket or a coat loose hair goes inside the collar
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>1.67)continue;const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)||1,t=Math.min(1,(1.67-y)/.085),q=t*t*(3-2*t),f=1+(Math.min(r,.047)/r-1)*q;p.setX(i,x*f);p.setZ(i,z*f)}
  const g=o.geo,ix=g.index.array,out=[],from=[];for(const q of g.groups.length?g.groups:[{start:0,count:ix.length,materialIndex:0}]){const b=out.length;for(let i=q.start;i<q.start+q.count;i+=3)if(Math.max(p.getY(ix[i]),p.getY(ix[i+1]),p.getY(ix[i+2]))>1.575)out.push(ix[i],ix[i+1],ix[i+2]);from.push([b,out.length-b,q.materialIndex])}
  g.setIndex(out);if(g.groups.length){g.clearGroups();for(const q of from)g.addGroup(...q)}
 }else if(p.count&&k&&k!==7&&k!==8){   // what hangs lies on the clothes, not in them
  const q=geo.attributes.position,gx=30,gy=34,zF=new Float32Array(gx*gy).fill(-9),zB=new Float32Array(gx*gy).fill(9),top=new Float32Array(gx*gx).fill(-9);for(let i=0;i<at;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.floor((x+.30)/.02),b=Math.floor((y-1.02)/.02),c=Math.floor((z+.30)/.02);if(a<0||a>=gx)continue;if(b>=0&&b<gy){zF[b*gx+a]=Math.max(zF[b*gx+a],z);zB[b*gx+a]=Math.min(zB[b*gx+a],z)}if(c>=0&&c<gx&&y<1.6)top[c*gx+a]=Math.max(top[c*gx+a],y)}
  const near=(A,x,y,f,d)=>{const a=Math.floor((x+.30)/.02),b=Math.floor((y-1.02)/.02);let v=d;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(a+i>=0&&a+i<gx&&b+j>=0&&b+j<gy)v=f(v,A[(b+j)*gx+a+i]);return v};
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>1.62)continue;const f=near(zF,x,y,Math.max,-9),r=near(zB,x,y,Math.min,9);{const a=Math.floor((x+.30)/.02),c=Math.floor((z+.30)/.02);let t=-9;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(a+u>=0&&a+u<gx&&c+v>=0&&c+v<gx)t=Math.max(t,top[(c+v)*gx+a+u]);if(t>y-.004&&t-y<.055&&cfg.wig!==10){p.setY(i,t+.012);if(z<0)p.setZ(i,z-.004);continue}}if(f<-5||r>5||z>f+.006||z<r-.006)continue;p.setZ(i,z>(f+r)/2+.015&&cfg.wig!==11?f+.007+.004*crHash(i):r-(y>1.46?.013:.007)-.004*crHash(i))}}
 if(hs)for(let i=0;i<p.count;i++){const q=hs.press(p.getX(i),p.getY(i),p.getZ(i));if(q)p.setXYZ(i,...q)}
 return o}
// strands of the other long styles; same material as mfLong
function crStrands(at,cfg,col){
 const S=mfSkull(at),D=Math.PI/180,k=cfg.wig,pos=[],nor=[],uv=[],fur=[],idx=[],NV=PHONE?12:18;let sd=23;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,dirA=(az,el)=>[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],azel=d=>[Math.atan2(d[0],d[2]),Math.asin(Math.max(-1,Math.min(1,d[1])))],on=(d,o)=>S.at(...azel(d),o),slerp=(a,b,t)=>{const c=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),w=Math.acos(c);if(w<1e-3)return a;const s=Math.sin(w);return crNorm(crV(a.map(v=>v*Math.sin((1-t)*w)/s),b,Math.sin(t*w)/s))};
 const strip=(path,w0,w1,tint,layer,mid,nv=NV)=>{const P=[];for(let j=0;j<=nv;j++)P.push(path(j/nv));const b=pos.length/3,u0=Math.floor(rnd()*6)/6;for(let j=0;j<=nv;j++){const p=P[j],a=P[Math.max(0,j-1)],c=P[Math.min(nv,j+1)],t=crNorm(crV(c,a,-1)),o=crNorm(mid?mid(p,j/nv):[p[0],Math.max(0,p[1]-1.77)*1.2,p[2]-.045]),s=crNorm(crCross(t,o)),w=(w0+(w1-w0)*Math.sin(Math.min(1,j/nv*1.25)*Math.PI/2))*(j/nv>.8?1-(j/nv-.8)*2.2:1);
   for(const e of [-1,0,1]){pos.push(...crV(crV(p,s,e*w/2),o,e?0:.0022));nor.push(...crNorm(crV(crV(o,s,e*.35),[0,.12,0])));uv.push(u0+(e+1)/12,j/nv);fur.push(tint,j/nv,layer)}}
  for(let j=0;j<nv;j++)for(let e=0;e<2;e++){const q=b+j*3+e;idx.push(q,q+3,q+1,q+1,q+3,q+4)}},
 tube=(P,r,tint,n=6,flat=1)=>{const b=pos.length/3,h=P.length,u0=Math.floor(rnd()*6)/6+.04;P.forEach((p,j)=>{const a=P[Math.max(0,j-1)],c=P[Math.min(h-1,j+1)],t=crNorm(crV(c,a,-1)),q=Math.abs(t[1])>.7?[0,0,1]:[0,1,0],s=crNorm(crCross(t,q)),w=crCross(s,t),R=typeof r==='function'?r(j/(h-1)):r;for(let i=0;i<=n;i++){const g=i/n*CR_TAU,d=crV(s.map(v=>v*Math.cos(g)),w,Math.sin(g)*flat);pos.push(...crV(p,d,R));nor.push(...crNorm(d));uv.push(u0+.085*Math.abs(1-2*i/n),.12+.55*j/(h-1));fur.push(tint,.3+.5*j/(h-1),1)}});for(let j=0;j<h-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}};
 const line=a=>{const y=mfLine(a,cfg)+.005,r=Math.hypot(...crV(S.at(a,0,0),S.C,-1));return dirA(a,Math.atan2(y-S.C[1],Math.max(.05,r*.95)))},J=PHONE?.62:1;
 // combed from the hairline (and the parting) to one place
 const comb=(K,from,add=.0035,up=0)=>{for(let l=0;l<2;l++)for(const d0 of from)strip(v=>on(crNorm(crV(slerp(d0,K,Math.pow(v,.96)),[0,up*Math.max(0,d0[2]+.25),0],Math.sin(v*Math.PI))),add+.006*Math.min(1,v*3)+l*.0025+.004*Math.sin(v*Math.PI)),.020,.014,.86+rnd()*.26,l)},
 rim=(a0,a1,n)=>Array.from({length:Math.ceil(n*J)},(_,i)=>line((a0+(a1-a0)*(i+rnd()*.6)/Math.ceil(n*J))*D)),
 parting=(s,n)=>{const f=line(0),e0=Math.asin(f[1]);return Array.from({length:Math.ceil(n*J)},(_,i)=>{const e=e0+(Math.PI-e0+35*D)*(i+rnd()*.5)/Math.ceil(n*J);return crNorm([s*.035,Math.sin(e),Math.cos(e)])})},
 tail=(K,dir,L,cnt,spread=1,wave=0)=>{const q=at2=>{let p=K.slice(),v=dir.slice();const R=[p];for(let j=0;j<20;j++){p=crV(p,v,L/20);v=crNorm(crV(v,[0,-.34-.03*j,0]));R.push(p)}return R},mid=q();for(let i=0;i<cnt*J;i++){const a=i*2.4,r=Math.sqrt(rnd()),end=.78+.22*rnd(),ph=rnd()*6;strip(v=>{const t=v*end*19.99,j=t|0,c=crMix(mid[j],mid[j+1],t-j),f=(.006+.026*spread*Math.sin(Math.min(1,v*.95+.08)*Math.PI)**.8)*r;return[c[0]+Math.cos(a)*f+wave*v*Math.sin(v*14+ph),c[1]+Math.sin(a)*f*.4,c[2]+Math.sin(a)*f*.8]},.014,.020,.86+rnd()*.28,1,(p,v)=>[Math.cos(a)+1e-3,.25,Math.sin(a)-.2])}
  const d=crNorm(dir),u=crNorm(crCross(d,[.01,1,.02])),w=crCross(d,u);for(const o of [.004,.010])tube(Array.from({length:14},(_,j)=>{const g=j/13*CR_TAU;return crV(crV(crV(K,d,o),u,Math.cos(g)*.0125),w,Math.sin(g)*.0125)}),.0042,.42,5)},
 braid=(K,to,L,r)=>{const n=PHONE?36:56,c=t=>{const q=crMix(K,to,Math.min(1,t*2.4)**.75);return[q[0],K[1]-L*t,q[2]]},f=L/.062;for(let s=0;s<3;s++)tube(Array.from({length:n+1},(_,j)=>{const t=j/n,a=t*f*CR_TAU+s*CR_TAU/3,g=r*(1-.38*t),p=c(t);return[p[0]+Math.sin(a)*g*.62,p[1],p[2]+Math.sin(a*2)*g*.34]}),t=>r*.62*(1-.38*t)*(t>.97?.5:1),.86+s*.09,7,1);
  const e=c(1);tube(Array.from({length:12},(_,j)=>[e[0]+Math.cos(j/11*CR_TAU)*r*.45,e[1],e[2]+Math.sin(j/11*CR_TAU)*r*.45]),.0032,.35,5);for(let i=0;i<9*J;i++){const a=i*2.4;strip(v=>[e[0]+Math.cos(a)*(.004+.010*v),e[1]-.055*v,e[2]+Math.sin(a)*(.004+.008*v)],.011,.012,.9+rnd()*.2,1,()=>[Math.cos(a)+1e-3,.1,Math.sin(a)],6)}};
 if(k===9){const Kd=crNorm([0,.72,-.72]),K=on(Kd,.022),u=[1,0,0],w=crCross(Kd,u),R=.021,r0=.0165;comb(Kd,[...rim(2,178,46),...rim(-2,-178,46)]);for(let i=0;i<54*J;i++){const a=rnd()*CR_TAU,b=rnd()*CR_TAU,tw=1.1+rnd()*.7,ln=2.2+rnd();const P=v=>{const g=a+v*ln,t=b+v*tw,c=Math.cos(t)*r0+R;return crV(crV(crV(K,u,Math.cos(g)*c),w,Math.sin(g)*c),Kd,Math.sin(t)*r0*1.1+.004)};strip(P,.013,.016,.8+rnd()*.34,1,(p,v)=>{const g=a+v*ln,t=b+v*tw;return crV(crV(u.map(x=>x*Math.cos(g)*Math.cos(t)),w,Math.sin(g)*Math.cos(t)),Kd,Math.sin(t)+.15)})}}
 if(k===13){const Kd=crNorm([0,.86,-.62]),K=on(Kd,.012);comb(Kd,[...rim(2,178,48),...rim(-2,-178,48)]);tail(K,crNorm([0,.75,-.72]),.36,56,1.15,.004)}
 if(k===11){const Kd=crNorm([0,-.42,-.95]),K=on(Kd,.016);comb(Kd,[...rim(2,170,52),...rim(-2,-170,52)],.0035,.45);braid(K,[0,0,K[2]-.012],.40,.021)}
 if(k===10||k===14)for(const s of [-1,1]){const Kd=crNorm(k===14?[s*.92,.34,-.5]:[s*.80,-.34,-.62]),K=on(Kd,k===14?.016:.012);comb(Kd,[...rim(s*3,s*176,40),...parting(s,34)]);if(k===14)tail(K,crNorm([s*.95,.25,-.25]),.27,34,.95,.004);else braid(K,[s*.112,0,.07],.34,.0165)}
 if(k===12||k===16||k===15){const end={12:1.40,16:1.535,15:1.44}[k],wave=k===12?2.1:k===16?.25:0,part=4;
  if(k===15){for(let i=0;i<(PHONE?64:104);i++){const s=i%2?1:-1,u=1-rnd()**1.25,el0=(30+55*rnd())*D,a0=(8+171*u)*D,az1=Math.max(a0,(72+20*rnd())*D),len=end+(rnd()-.5)*.09,ph=rnd()*6,add=.007+rnd()*.012,P=[];for(let j=0;j<=16;j++){const v=j/16,q=Math.min(1,v/.4),az=s*(a0+(az1-a0)*Math.pow(q,.6)),el=el0+(-22*D-el0)*Math.pow(q,1.1);let p=S.at(az,el,add*(.4+.6*Math.min(1,q*3)));if(v>.4){const t=(v-.4)/.6;p=[p[0]*(1+.03*t),p[1]+(len-p[1])*t,p[2]+((u>.45?-.085:-.02)-p[2])*meStep(0,.12,1.62-p[1]-(len-p[1])*t)*.8]}p[0]+=.004*Math.sin(v*11+ph);p[2]+=.004*Math.cos(v*9+ph);P.push(p)}tube(P,t=>.0074*(1-.3*t)*(1+.10*Math.sin(t*60+ph)),.8+rnd()*.4,PHONE?5:6)}}
  else{const rows=PHONE?[[0,30,.024],[1,30,.022]]:[[0,34,.026],[1,40,.022],[2,36,.018]];
   for(const [layer,count,width] of rows)for(const s of [-1,1])for(let i=0;i<count;i++){const u=(i+rnd()*.7)/count,f=Math.min(1,u*1.9),el0=(46+44*f-layer*7+rnd()*5)*D,az1=(74+layer*3+106*Math.pow(u,1.05)+rnd()*5-2)*D,hang=.40+.04*rnd(),add=.013+layer*.0055+rnd()*.004+(k===12?.004:0),ph=rnd()*6.28,len=end+(rnd()-.5)*.05-(u>.5?.02:0);
    strip(v=>{const q=Math.min(1,v/hang),az=s*(az1*Math.pow(q,.62-.55*f*f))+(1-f)*(1-q)*part*D,el=el0+(-20*D-el0)*Math.pow(q,1.12);let p=S.at(az,el,add*(.55+.45*Math.min(1,q*3)));if(v>hang){const t=(v-hang)/(1-hang),y=p[1]+(len-p[1])*t,back=meStep(0,.09,1.60-y),z=Math.min(p[2],-.085-.03*Math.sin(u*3.14)-.012*layer);p=[p[0]*(1-.06*t+(k===16?.06*Math.sin(t*3):0)-.08*back),y,p[2]+(z-p[2])*back*(k===16?.55:1)]}const w=wave*Math.max(0,v-.18);p[0]+=w*.022*Math.sin(v*24+ph);p[2]+=w*.020*Math.cos(v*22+ph);return p},width*.7,width*(k===12?1.15:1),.86+rnd()*.28,layer,null,k===12?Math.round(NV*1.5):NV)}
   for(const s of [-1,1])for(let l=0;l<2;l++)for(let i=0;i<(PHONE?9:14);i++){const u=(i+rnd()*.6)/(PHONE?9:14),a0=(26+34*u)*D,y0=mfLine(a0,cfg)+.004,e0=Math.atan2(y0-S.C[1],.092),az1=(66+20*u+rnd()*4)*D,len=end+(rnd()-.5)*.05,ph=rnd()*6.28,add=.007+l*.005+rnd()*.003;
    strip(v=>{const q=Math.min(1,v/.34),az=s*(a0+(az1-a0)*Math.pow(q,.8)),el=e0+(-24*D-e0)*Math.pow(q,1.15);let p=S.at(az,el,add*(.35+.65*Math.min(1,q*2.5))+.004*Math.sin(q*3.14));if(v>.34){const t=(v-.34)/.66,y=p[1]+(len-p[1])*t,back=meStep(0,.09,1.60-y);p=[p[0]*(1-.05*t),y,p[2]+((-.03-.02*u)-p[2])*back*(k===16?.4:1)]}const w=wave*Math.max(0,v-.18);p[0]+=w*.020*Math.sin(v*24+ph);p[2]+=w*.018*Math.cos(v*22+ph);return p},.013,.022,.86+rnd()*.28,l,null,k===12?Math.round(NV*1.5):NV)}}}
 const g=new T.BufferGeometry();for(const [n,a,w] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['fur',fur,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,w));g.setIndex(idx);return[g,mfStrandMat(col)]}
/* ---------- online: friends on the campus and duels between phones ---------- */
// The one who invites is side 0 and counts the fight ("host"); the other sends buttons and shows the host's picture,
// moving his own hero at once so that the delay is not felt.
const NET={on:false,bus:null,players:new Map(),name:'',room:'',ask:null,asked:null,lastSent:0,online:true};window.NET=NET;
const netEl={};
{const box=document.createElement('div');box.id='net';box.innerHTML=`
<button id="netCount" hidden></button><button id="netFight" hidden></button><button id="netEye" hidden></button>
<div id="netAsk" hidden><b></b><button data-a="yes" class="main">Принять бой</button><button data-a="no">Не сейчас</button></div>
<div id="netPanel" hidden><div class="box"><header><nav><button data-n="who"><i class="ti i-people"></i>Игроки</button><button data-n="all"><i class="ti i-chat"></i>Общий чат</button><button data-n="own"><i class="ti i-phone"></i>Личное</button><button data-n="place"><i class="ti i-room"></i>Комната</button></nav><button data-n="close" class="ib i-close" aria-label="Закрыть" title="Закрыть"></button></header>
<section data-tab="who"><div class="voice"><p></p><button data-n="mic"></button></div><div id="netList"></div></section>
<section data-tab="talk"><div id="talkWith"></div><form id="talkForm"><input id="talkText" maxlength="140" autocomplete="off" enterkeyhint="send"><button class="ib i-send" aria-label="Отправить"></button></form><div id="talkFast"></div><div id="talkLog" aria-live="polite"></div></section>
<section data-tab="place"><p id="netState"></p><div class="quick"><button data-n="copy">Скопировать ссылку</button><button data-n="name"></button><button data-n="room"></button><button data-n="owner" hidden>Почты, IP и жалобы</button><button data-n="leave">Выйти из игры по сети</button></div></section></div></div>`;
 document.body.append(box);for(const id of ['netCount','netFight','netEye','netAsk','netPanel','netState','netList','talkWith','talkForm','talkText','talkFast','talkLog'])netEl[id]=$(id)}
const netTidy=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e<>]/g,'').trim().slice(0,n);
const netRoomName=s=>netTidy(s,24).toLowerCase().replace(/[^a-zа-яё0-9-]/g,'');
const netNum=(v,a,b,d=0)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
try{NET.name=netTidy(localStorage.getItem('bratva-name'),14);}catch{}
NET.room=netRoomName(new URLSearchParams(location.search).get('room')||'')||'bratva';
const netHome=/BratvaApp/.test(navigator.userAgent)||location.protocol==='file:'?'https://gradinarnick.github.io/bratva/':location.origin+location.pathname;
const netLink=()=>netHome+(NET.room==='bratva'?'':roomOwn()?'?closed='+encodeURIComponent(roomTitle()):'?room='+encodeURIComponent(NET.room));

/* ---- joining ---- */
async function netStart(){
 if($('start').disabled||NET.busy)return;
 if(!renderer.isWebGLRenderer){$('netBtn').textContent='Нужен WebGL';return}
 if(NET.on){if(!started)openPick();return}
 if(!regIn()||!NET.name){regOpen(netStart);return}
 if(heroNeeded())return;
 NET.busy=true;$('netBtn').textContent='Подключаюсь…';
 try{
  worldEnter();const common=/^bratva(-\d+)?$/.test(NET.room),open=()=>netOpen(NET.room,{n:NET.name,h:selected},{voice:voiceCame,join:netJoin,change:netInfo,leave:netGone,state:netState,message:netMessage,fast:netFast,online:up=>{NET.online=up;netPanel()},error:()=>notify('Сервер не пустил в комнату')});
  await ownerGate();for(let n=1;;n++)try{NET.bus=await open();break}catch(e){if(!e.full||!common||n>30)throw e;NET.room=n>0?'bratva-'+(n+1):NET.room}   // the common campus is full: the next one opens
  NET.on=true;document.body.classList.add('online');$('netBtn').textContent='По сети';if(!started)openPick();ownerSeen();lobbyPut();worldDb();
 }catch(e){$('netBtn').textContent=(e.message||'Не получилось')+'. Ещё раз';NET.bus=null}
 NET.busy=false;if(!NET.on)worldLeave();netPanel();
}
function netStop(){
 if(!NET.on)return;if(duel?.net)leaveDuel();NET.on=false;NET.show=null;NET.fans.clear();netEl.netEye.hidden=true;netEl.say.hidden=true;netEl.sayLog.replaceChildren();lobbyOff();NET.bus?.close();NET.bus=null;worldLeave();
 for(const id of [...NET.players.keys()])netGone(id);NET.ask=NET.asked=null;netEl.netAsk.hidden=netEl.netPanel.hidden=meetEl.hidden=rcEl.near.hidden=true;
 document.body.classList.remove('online','netpanel');mech.free();netPanel();
}
function netJoin(id,info){
 const p={id,name:nickShow(info.n)||'Игрок',hero:netHero(null,netNum(info.h|0,0,DOG_ID)),buf:[],off:null,root:null,cars:{},gait:0,run:0,stride:0,seen:performance.now()};
 NET.players.set(id,p);notify(p.name+' в игре');NET.bus?.state(netMine(),true);NET.bus?.send(id,{k:'cars',v:mech.moved()});NET.bus?.send(id,lifeSelf());{const g=JOB.piles.flatMap((p,i)=>p.gone&&!p.off?[i]:[]);if(g.length)NET.bus?.send(id,{k:'cleaned',v:g,s:JOB.slot})}NET.bus?.send(id,{k:'sea',v:phoneCfg.season,c:phoneCfg.clock,r:NET.seaRank??=-Date.now()});netMe(id);regSend(id);netPanel();
}
function netInfo(id,info){const p=NET.players.get(id);if(!p)return;p.name=nickShow(info.n)||p.name;if(p.own)names[p.own]=p.who?.h||p.name;const h=netHero(p,netNum(info.h|0,0,DOG_ID));if(h!==p.hero){p.hero=h;netUndress(p)}netTag(p);netPanel()}
function netGone(id){
 const p=NET.players.get(id);if(!p)return;NET.players.delete(id);NET.fans.delete(id);if(SAY.to===id)sayAim(null);if(NET.show?.id===id)NET.show=null;voiceGone(p);lifeToolsGone(p.life);p.mic?.material.dispose();netUndress(p);netMeGone(p);sayClear(p);if(p.tag){scene.remove(p.tag);if(!p.root){p.tag.material.map.dispose();p.tag.material.dispose()}}if(p.root){scene.remove(p.root);p.tag?.material.map?.dispose();p.tag?.material.dispose()}
 raceGone(id);mech.release(id);mech.dropOf(id);if(NET.on)notify(p.name+' вышел');
 if(NET.asked?.id===id)NET.asked=null;if(NET.ask?.id===id){NET.ask=null;netEl.netAsk.hidden=true}
 if(duel?.net?.peer===id)netOver(p.name+' вышел из игры');netPanel();
}

/* ---- my state for the others: [time,x,z,turn,height,hero,busy,car,x,z,turn,wheel,speed] ---- */
const netRound=(v,k=100)=>Math.round(v*k)/k;
function netMine(){
 const s=[Math.round(performance.now()),netRound(player.x),netRound(player.z),netRound(mark.rotation.y),netRound(jump),selected,duel?.net?(duel.net.watch?5:duel.net.side?3:2):duel?1:choosing||!started?1:mechRace?4:0];
 if(mech.atWheel){const o=mech.car;s.push(o.name,netRound(o.x),netRound(o.z),netRound(o.h),netRound(o.steer),netRound(o.u),netRound(o.slide>2?o.slide:mech.braking?-3:0))}
 else if(mech.riding)s.push('@'+mech.riding.seat,mech.riding.id);
 else if(!duel&&s[6]===0){const a=lifeAct();if(a)s.push('!'+a)}
 if(duel?.net?.watch){s[1]=netRound(NET.back?.[0]??player.x);s[2]=netRound(NET.back?.[1]??player.z);s[4]=0}
 else if(duel?.net){const f=duel.f[duel.net.side];const q=arenaPoint(f.x);s[1]=netRound(q[0]);s[2]=netRound(q[1]);s[3]=netRound(movesDir(duel.net.side)*1.38+ARENA.a);s[4]=netRound(f.y);s.push(f.kd?'down':f.attack||(f.guard?'guard':''),0)}
 return s;
}
function netState(id,s){
 const p=NET.players.get(id);if(!p||!Array.isArray(s)||s.length<7||!s.slice(0,7).every(Number.isFinite))return;
 const now=performance.now();p.seen=now;p.busy=s[6];
 const lag=now-s[0];p.off=p.off===null||lag<p.off?lag:p.off+(lag-p.off)*.02;
 if(p.buf.length&&s[0]<=p.buf.at(-1)[0]){if(p.buf.at(-1)[0]-s[0]>5000)p.buf.length=0;else return}
 const h=netHero(p,netNum(s[5]|0,0,DOG_ID));if(h!==p.hero){p.hero=h;netUndress(p);netPanel()}
 s[1]=netNum(s[1],-2500,2500);s[2]=netNum(s[2],-2500,2500);s[4]=netNum(s[4],0,4);
 if(typeof s[7]==='string'&&s[7][0]==='!')s.length=Object.hasOwn(lifeActs,s[7].slice(1))?8:7;
 else if(typeof s[7]==='string'&&s[7][0]==='@'){if(!/^@[1-3]$/.test(s[7])||typeof s[8]!=='string')s.length=7;else s.length=9}
 else if(typeof s[7]==='string'&&s.length>=13&&!s.slice(8,13).every(Number.isFinite))s.length=7;
 p.buf.push(s);if(p.buf.length>24)p.buf.shift();
}

/* ---- other players' bodies ---- */
// The nickname floats on its own, not on the body: it is there on foot, at the wheel, lying down, far away and whatever hero is chosen.
const nickHigh=new T.Vector3();
function nickPut(tag,x,y,z){const d=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z),k=Math.min(9,Math.max(.6,d/6.2))*Math.max(.72,camera.fov/55);tag.scale.set(1.5*k,.28*k,1);tag.position.set(x,y+.14*(k-1),z);tag.visible=true}
const nickMe={get name(){return NET.name||REG.me?.n||''},get tagColor(){return LIFE.c}};
function nickAbove(){   // over my own head, after the body has found its place
 if(!nickMe.name)return;netTag(nickMe);const t=nickMe.tag,hide=!started||duel||choosing||!$('intro').hidden||mech.firstPerson||mech.inside||document.body.classList.contains('closeup');if(hide){t.visible=false;return}
 if(mech.driving){const o=mech.riding?mech.riding.car:mech.car;nickPut(t,o.x,(o.y||0)+(/^(van|bus)/.test(o.name)?3.15:2.25)+(mech.riding?mech.riding.seat*.34:0),o.z)}else nickPut(t,mark.position.x,floorY+jump+(HIT.fall>.4?1.05:(selected===DOG_ID?1.0:2.12*(body.scale.y||1)))+.02,mark.position.z)}
// what is written in a fight: the nickname first, then the hero
function nickFight(i){const n=duel?.net,mine=n?n.watch?null:n.side===i:i===0,nick=n?.watch?NET.show?.info?.who?.[i]:mine?nickMe.name:n?NET.players.get(n.peer)?.name:'',hero=names[picks[i]]||'';return nick&&nick.toLowerCase()!==hero.toLowerCase()?nick+' · '+hero:nick||hero}
const nickShort=i=>{const s=nickFight(i);return s.split(' · ')[0]};
function netTag(p){
 const text=p.name;if(p.tag?.userData.text===text)return;
 if(p.tag){scene.remove(p.tag);p.tag.material.map.dispose();p.tag.material.dispose()}
 const map=tex(512,96,(g,w,h)=>{g.font='700 52px system-ui,sans-serif';const m=Math.min(w-12,g.measureText(text).width+52);g.fillStyle='#091522c8';g.beginPath();g.roundRect((w-m)/2,8,m,h-16,40);g.fill();g.fillStyle=LIFE_TAGS[p.tagColor]?.[2]||'#ffe0a6';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+3,w-40)});
 p.tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));p.tag.scale.set(1.5,.28,1);p.tag.visible=false;p.tag.renderOrder=6;p.tag.userData.text=text;scene.add(p.tag);
}
function netUndress(p){
 if(!p.rig)return;const a=actors.get(p.rig);p.root.remove(p.rig);actors.delete(p.rig);
 if(a){a.model.geometry.dispose();a.model.skeleton.dispose();if(a.shade.geometry!==a.model.geometry)a.shade.geometry.dispose()}p.rig=null;
}
function netBody(p){
 if(!p.root){p.root=new T.Group();p.root.rotation.order='YXZ';p.shadow=shadow.clone();p.shadow.material=shadow.material.clone();p.shadow.position.set(0,.104,0);p.root.add(p.shadow);scene.add(p.root);netTag(p)}
 if(!p.rig){p.rig=new T.Group();p.root.add(p.rig);bindMark(p.rig,[],p.hero)}
}
let netDressed=0;
const netTurn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function netPeople(dt){
 const now=performance.now(),list=[...NET.players.values()];
 for(const p of list){p.far=p.buf.length?Math.hypot(p.buf.at(-1)[1]-camera.position.x,p.buf.at(-1)[2]-camera.position.z):1e9}
 list.sort((a,b)=>(netSeat(a)?1:0)-(netSeat(b)?1:0)||a.far-b.far);p_rides(list);
 list.forEach((p,n)=>{
  if(!p.buf.length)return;
  // draw a little in the past, between two known positions
  const at=now-p.off-(NET.bus.isDirect(p.id)?130:320);while(p.buf.length>2&&p.buf[1][0]<=at)p.buf.shift();
  const a=p.buf[0],b=p.buf[1]||a,k=b===a?1:Math.min(1.15,Math.max(0,(at-a[0])/(b[0]-a[0]))),far=Math.hypot(b[1]-a[1],b[2]-a[2])>6;
  const x=far?b[1]:mix(a[1],b[1],k),z=far?b[2]:mix(a[2],b[2],k),turn=netTurn(a[3],b[3],k),up=Math.max(0,mix(a[4],b[4],k)),floor=campus.north.ground(x,z),ride=netSeat(p),driving=typeof b[7]==='string'&&b.length>=13||!!ride,fight=b[6]===2||b[6]===3;
  p.away=now-p.seen>15000;{const o=ride?(ride.id===NET.bus.id?mech.car:mech.carOf(ride.id)):null,at=o||{x,z},big=/^(van|bus)/.test(o?o.name:driving?String(b[7]):'');netTag(p);if(p.away||b[6]===1||duel||p.far>260)p.tag.visible=false;else nickPut(p.tag,at.x,floor+(driving?(big?3.15:2.25)+(ride?ride.seat*.34:0):up+(p.hero===DOG_ID?1.0:b[7]==='!down'?1.05:2.14)),at.z)}const show=!p.away&&n<(PHONE?5:9)&&p.far<120&&b[6]!==1&&!(duel&&Math.hypot(x-ARENA.x,z-ARENA.z)<8);
  if(!show){if(p.root)p.root.visible=false;if(p.life?.cart)p.life.cart.visible=p.life.broom.visible=false;if(driving&&!ride&&!p.away)netCar(p,a,b,k,dt);else mech.release(p.id);return}
  if(!p.rig){if(now-netDressed<350)return;netDressed=now}   // one new body at a time
  netBody(p);p.root.visible=true;if(p.bubble){p.bubble.visible=!duel;if(now>p.bubble.until)sayClear(p)}
  const speed=p.x===undefined||far?0:Math.hypot(x-p.x,z-p.z)/Math.max(dt,.001);p.speed=mix(p.speed||0,Math.min(9,speed),1-Math.exp(-9*dt));p.x=x;p.z=z;
  const joints=actors.get(p.rig).joints;p.root.rotation.set(0,turn,0);p.root.position.set(x,up+floor,z);p.rig.rotation.set(0,0,0);
  p.shadow.visible=!driving;p.shadow.position.y=.104-up;
  const was=[stride,gait,runBlend,mechAnim];stride=p.stride;gait=p.gait;runBlend=p.run;
  const real=driving||fight?0:p.speed;mechAnim={gait:up>.05?0:T.MathUtils.clamp(real/3.1,0,1),dstride:real*dt*mech.stride(real),crouch:0};const lie=driving||fight?null:WORLD.float(p,x,z,real,t+p.hero%9,dt);if(lie)mechAnim.swim=lie;const ice=!driving&&!fight&&WORLD.frozen&&campus.north.wet(x,z);p.ice=mix(p.ice||0,ice?1:0,1-Math.exp(-6*dt));if(p.ice>.02){mechAnim.skate={k:p.ice,v:Math.min(1,real/5),push:1};if(p.ice>.4)mechAnim.dstride=real>.4?dt*(3+real*.26):0}
  const act=typeof b[7]==='string'&&!ride?b[7]:'',street=!driving&&!fight&&act[0]==='!'?act.slice(1):'';{const a=!driving&&!fight?lifePose(p.life??={},lie?'':street,dt,t):null;if(a)mechAnim.act=a}
  pose(dt,real>.45,real>5.6,up,t+p.hero%9*1.7,fight?{act:0,duration:1,move:0,guard:false,stun:0,shape:netShape(p,act,dt)}:null,[],p.rig);
  p.stride=stride;p.gait=gait;p.run=runBlend;[stride,gait,runBlend,mechAnim]=was;
  if(fight&&act==='down')p.root.rotation.x=-1.35;if(lie)WORLD.lay(p.root,lie,turn);
  if(!driving&&!fight&&!lie)lifeFriend(p,street,dt,floor);else if(p.life?.cart)p.life.cart.visible=p.life.broom.visible=false;
  if(driving&&!ride)netCar(p,a,b,k,dt,joints);else mech.release(p.id);
 });
}
// Passengers: [.., '@seat', id of the driver]. They are seated last, when every car already stands where it will be drawn.
const netSeat=p=>{const b=p.buf.at(-1);return b&&!p.away&&typeof b[7]==='string'&&b[7][0]==='@'?{seat:+b[7][1],id:b[8]}:null};
function netRiders(id){const l=[];for(const p of NET.players.values()){const r=netSeat(p);if(r?.id===id)l.push({id:p.id,name:p.name,seat:r.seat})}if(mech.riding?.id===id)l.push({id:NET.bus.id,seat:mech.riding.seat});return l}
let netCrew='';
function p_rides(list){
 const mine=mech.riding;if(mine)for(const p of list){const r=netSeat(p);if(r&&r.id===mine.id&&r.seat===mine.seat&&p.id<NET.bus.id){const used=netRiders(mine.id).map(q=>q.seat);mine.seat=[1,2,3].find(n=>!used.includes(n))||mine.seat}}
 if(mech.atWheel){const now=netRiders(NET.bus.id).map(p=>p.name),line=now.join();if(line!==netCrew){const fresh=now.find(n=>!netCrew.split(',').includes(n));if(fresh){notify(fresh+' сел к тебе в машину');haptic('door')}netCrew=line}}else netCrew='';
}
function netSeats(){
 for(const p of NET.players.values()){const r=netSeat(p);if(!r||!p.rig||!p.root?.visible)continue;
  const o=r.id===NET.bus.id?(mech.atWheel?mech.car:null):mech.carOf(r.id);if(!o){p.rig.visible=true;continue}
  p.shadow.visible=false;mech.passenger(o,p.root,p.rig,actors.get(p.rig),r.seat);p.x=o.x;p.z=o.z}
}
function netShape(p,act,dt){  // what those who only watch the fight see
 p.shape??=movesPose();const goal=act==='down'?movesP.down:act==='guard'?movesP.block:movesAttacks[act]?.peak||movesStance,k=1-Math.exp(-16*dt);
 for(const i in p.shape)p.shape[i]+=((goal[i]??0)-p.shape[i])*k;return p.shape;
}
function netCar(p,a,b,k,dt,joints){
 const c=a.length>=13&&a[7]===b[7]?a:b,o=mech.ghost(p.id,b[7],mix(c[8],b[8],k),mix(c[9],b[9],k),netTurn(c[10],b[10],k),mix(c[11],b[11],k),b[12],dt,Number.isFinite(b[13])?b[13]:0);
 if(o&&joints&&p.rig)mech.passenger(o,p.root,p.rig,actors.get(p.rig));
}

/* ---- letters ---- */
const netFree=p=>p&&!p.busy&&NET.on&&!duel&&!choosing&&started;
function netInvite(id){
 const p=NET.players.get(id);if(!p||duel||choosing)return;
 if(p.busy){notify(p.name+' сейчас занят');return}
 netEl.netPanel.hidden=true;arenaAsk('Бой с '+p.name+': где?',a=>{if(!NET.players.has(id)||duel||choosing)return;NET.asked={id,arena:a.k,until:performance.now()+33000};NET.bus.send(id,{k:'ask',a:a.k,u:supWant()});notify('Жду ответа: '+p.name)});
}
function netMessage(id,m){
 const p=NET.players.get(id);if(!p||!m||typeof m!=='object')return;
 if(m.k==='ask'){
  if(duel||choosing||!started||NET.ask||mech.driving||raceBusy()){NET.bus.send(id,{k:'no',busy:1});return}
  p.sup=supClean(m.u);if(NET.asked?.id===id){if(NET.bus.id<id)netBegin(id,0);return}   // both pressed at once
  NET.ask={id,until:performance.now()+30000};netEl.netAsk.firstElementChild.textContent=p.name+' вызывает тебя на бой. '+arenaOf(m.a).n;netEl.netAsk.hidden=false;haptic('call')
 }else if(m.k==='sea'){   // one season for the whole room: the last change wins, else that of whoever came first
  worldGot(m);
 }else if(m.k==='yes'){p.sup=supClean(m.u);if(NET.asked?.id===id&&!duel&&!choosing&&started)netBegin(id,0);else NET.bus.send(id,{k:'bye'})}
 else if(m.k==='no'){if(NET.asked?.id===id){NET.asked=null;notify(m.busy?p.name+' занят':p.name+' отказался')}}
 else if(m.k==='go'){
  const h=[netHero(p,netNum(m.h?.[0]|0,0,DOG_ID)),netNum(m.h?.[1]|0,0,DOG_ID)];   // [the other one, me]
  if(duel?.net?.peer===id||!duel&&!choosing&&started&&(NET.yes===id||NET.asked?.id===id))netEnter(id,1,h,m.m|0,m.a,supClean(m.u));else NET.bus.send(id,{k:'bye'})}
 else if(m.k==='again'){const n=duel?.net;if(n?.peer===id&&!n.side&&duel.done)netBegin(id,n.mid+1)}
 else if(m.k==='bye'){if(duel?.net?.peer===id)netOver(p.name+' вышел из боя')}
 else if(m.k==='watch'){if(!duel?.net||duel.net.side||duel.net.watch){return}if(m.on===1&&NET.fans.size<8){NET.fans.add(id);netShow(id)}else NET.fans.delete(id)}
 else if(m.k==='show')netShown(id,m);
 else if(m.k==='end'){if(NET.show?.id===id)NET.show=null;if(duel?.net?.watch&&duel.net.peer===id){notify('Бой закончился');duel.net.closed=true;leaveDuel()}}
 else if(typeof m.k==='string'&&m.k.startsWith('race'))raceMessage(id,p,m);
 else if(m.k==='say')sayGot(p,m.t,m.own===1);
 else if(m.k==='vo')voiceGot(p,m);
 else if(m.k==='heard')voiceHeard(p,m);
 else if(/^(call|callyes|callend|callring|callhold|tel)$/.test(m.k))callGot(p,m);
 else if(m.k==='life')lifeGot(p,m);
 else if(m.k==='hit')lifeHurt(p,m);
 else if(m.k==='dog')petGot(id,m);
 else if(m.k==='nip')petBite();
 else if(m.k==='clean')lifeGone(m.i|0,m.s);
 else if(m.k==='cleaned'&&Array.isArray(m.v))for(const i of m.v.slice(0,90))lifeGone(i|0,m.s);
 else if(m.k==='id')regGot(p,m.v);
 else if(m.k==='me'||m.k==='mf')netMeGot(p,m);
 else if(m.k==='rmcar')mech.dropNamed(m.v,id);
 else if(m.k==='park')mech.parked(m.v,id);
 else if(m.k==='cars'&&Array.isArray(m.v))for(const v of m.v.slice(0,20))mech.parked(v,id);
}
netEl.netAsk.onclick=e=>{const a=e.target.dataset?.a;if(!a||!NET.ask)return;const id=NET.ask.id;NET.ask=null;netEl.netAsk.hidden=true;NET.yes=a==='yes'?id:null;NET.bus.send(id,{k:a,u:supWant()})};

/* ---- a fight ---- */
function netBegin(id,mid){const p=NET.players.get(id);if(!p)return;const h=[selected,p.hero],a=mid&&duel?.net?ARENA.k:NET.asked?.arena||'square';NET.bus.send(id,{k:'go',m:mid,h:h.map(v=>v>=100?ME_ID:v),a,u:supWant()});netEnter(id,0,h,mid,a,p.sup)}
function netEnter(id,side,h,mid,arena,sup){
 const p=NET.players.get(id);NET.ask=NET.asked=null;NET.yes=null;netEl.netAsk.hidden=netEl.netPanel.hidden=meetEl.hidden=true;document.body.classList.remove('netpanel');$('padPanel')?.querySelector('[data-do=close]')?.click();
 if(mech.driving)mech.toggleOut();
 cup=null;picks=[h[0],h[1]];arenaNext=arenaOf(arena);enterDuel(true);duel.kinds=side?[sup,supWant()]:[supWant(),sup];window.bratvaSide=side;
 duel.net={side,peer:id,mid,held:new Set(),taps:new Set(),queue:[],got:0,mySeq:0,mine:[],seq:0,last:0,snap:null,heard:performance.now(),events:[],eventId:0,eventGot:0,sent:0};
 for(const i of [0,1])$('label'+i).textContent=nickFight(i);
 NET.show=null;netEl.netEye.hidden=true;if(!side)for(const w of NET.fans)netShow(w);
 $('opponent').textContent=side?'ТЫ':'СОПЕРНИК';$('ring').classList.add('netduel');$('meters').querySelector('article small').textContent=side?'СОПЕРНИК':'ТЫ';
}
function netOver(text){if(duel?.net){duel.net.closed=true;leaveDuel()}notify(text)}
function netLeft(){  // called by leaveDuel
 const n=duel?.net;window.bratvaSide=0;$('ring').classList.remove('netduel');$('meters').querySelector('article small').textContent='ИГРОК 1';
 document.body.classList.remove('watching');if(n?.watch)return;
 if(n&&!n.side){for(const w of NET.fans)NET.bus?.send(w,{k:'end'});NET.fans.clear()}
 if(n&&!n.closed)NET.bus?.send(n.peer,{k:'bye'});
 if(n)netPlace=n.side?1.3:-1.3;
}
let netPlace=null;
const netSideOf={};movesKeys.forEach((k,i)=>Object.entries(k).forEach(([name,code])=>netSideOf[code]=[i,name]));
// Is a button down? In an online fight the codes of player 1 and 2 mean "side 0" and "side 1", whoever sits here.
function movesDown(code){const n=duel?.net,s=n&&netSideOf[code];if(n?.watch)return false;if(!s)return heldFight.has(code);return s[0]===n.side?heldFight.has(movesKeys[0][s[1]]):n.held.has(s[1])}
function movesTapped(code){const n=duel?.net,s=n&&netSideOf[code];if(n?.watch)return false;if(!s)return movesTaps.has(code);return s[0]===n.side?movesTaps.has(movesKeys[0][s[1]]):n.taps.has(s[1])}
function movesTapsClear(){movesTaps.clear();duel?.net?.taps.clear()}
const netButtons=Object.keys(movesKeys[0]),netFields=['x','y','v','vx','hp','meter','stun','kd','kdLen','dash','dashDir','act','duration','move'],netFlags=['hit','guard','crouch','kick','airUsed'];
const netPack=f=>[netFields.map(k=>netRound(f[k]||0,1000)),netFlags.reduce((s,k,i)=>s|(f[k]?1<<i:0),0),f.attack||0,f.queued||0,f.hurt||0];
function netUnpack(p,s,keep){
 netFields.forEach((k,i)=>{if(k!=='x'&&!keep?.includes(k)&&Number.isFinite(s[0][i]))p[k]=s[0][i]});if(keep)return;
 netFlags.forEach((k,i)=>p[k]=!!(s[1]>>i&1));p.attack=movesAttacks[s[2]]?s[2]:null;p.queued=movesAttacks[s[3]]?s[3]:null;p.hurt=s[4]==='hurtLow'?'hurtLow':'hurt';
}
// Sounds and sparks happen where the fight is counted and are repeated on the other phone.
let netMute=false;
function netFx(kind,args){const n=duel?.net;if(!n)return false;if(n.side)return netMute;if(!duel.cine&&n.live){n.events.push([++n.eventId,kind,...Array.from(args,v=>typeof v==='number'?netRound(v,1000):v)]);if(n.events.length>40)n.events.shift()}return false}
for(const k of Object.keys(movesSfx)){const f=movesSfx[k];movesSfx[k]=function(...a){if(netFx('s'+k,a))return;return f.apply(movesSfx,a)}}
function netFast(id,m){
 if(!duel&&NET.show?.id===id&&m&&Array.isArray(m.f)){netPeek(m);return}
 const n=duel?.net;if(!n||n.peer!==id||!m||m.m!==n.mid)return;n.heard=performance.now();
 if(!n.side){                                   // buttons of the guest
  if(!(m.q>n.last))return;n.last=m.q;n.held=new Set((m.h||[]).map(i=>netButtons[i]).filter(Boolean));
  for(const [seq,i] of m.t||[])if(seq>n.got){n.got=seq;if(netButtons[i]&&n.queue.length<8)n.queue.push(netButtons[i])}
  if(m.e>0)n.events=n.events.filter(v=>v[0]>m.e);
 }else if(m.q>n.last&&Array.isArray(m.f)){n.last=m.q;n.snap=m;n.fresh=true}
}
function netStep(dt){
 const n=duel.net,now=performance.now();
 if(now-n.heard>14000){netOver('Связь с соперником потеряна');return}
 if(!n.side){
  for(const b of n.queue.splice(0))n.taps.add(b);
  n.live=true;movesTick(dt);n.live=false;if(!duel?.net)return;
  const d=duel;if(now-n.sent>=31){n.sent=now;const snap={m:n.mid,q:++n.seq,a:n.got,r:d.round,w:d.wins,c:netRound(d.clock),wt:netRound(d.wait),e:netRound(d.end),dn:d.done?1:0,wn:d.winner??-1,b:$('banner').textContent,p:netRound(d.pause,1000),s:netRound(d.shake),
   k:d.cine?[d.cine.i,netRound(d.cine.t),netRound(d.cine.from[0]),netRound(d.cine.from[1]),supClean(d.cine.kind)]:0,h:netButtons.filter(b=>heldFight.has(movesKeys[0][b])).map(b=>netButtons.indexOf(b)),f:d.f.map(netPack),ev:n.events.slice(-14)};NET.bus.fast(n.peer,snap);for(const w of NET.fans)NET.bus.fast(w,snap)}
 }else if(n.watch){
  netGuest(dt);if(!duel?.net)return;$('again').hidden=true;
  if(n.auto){if(duel.cine)n.seen=true;else if((n.after=(n.after||0)+dt)>(n.seen?1.7:2.5)){leaveDuel();return}else if(!n.seen)n.wait=1;if(duel.cine)n.after=0}
 }else{
  for(const b of netButtons)if(movesTaps.has(movesKeys[0][b])){n.mine.push([++n.mySeq,netButtons.indexOf(b)]);n.hurry=true}
  const held=netButtons.filter(b=>heldFight.has(movesKeys[0][b])).map(b=>netButtons.indexOf(b)),line=held.join();if(line!==n.line){n.line=line;n.hurry=true}
  if(n.hurry||now-n.sent>=45){n.hurry=false;n.sent=now;NET.bus.fast(n.peer,{m:n.mid,q:++n.seq,h:held,t:n.mine.slice(-6),e:n.eventGot})}
  netGuest(dt);
 }
 const d=duel;if(d&&now-n.heard>2500&&!d.cine)$('banner').textContent=n.watch?'Жду картинку…':'Жду соперника…';
}
function netGuest(dt){
 const d=duel,n=d.net,s=n.snap;d.time+=dt;movesStepFx(dt);
 if(s&&n.fresh){
  n.fresh=false;n.mine=n.mine.filter(v=>v[0]>s.a);
  if(s.r!==d.round){d.round=s.r;newRound()}
  if(Array.isArray(s.w))d.wins=[s.w[0]|0,s.w[1]|0];
  if(s.k&&!d.cine&&n.cineDone!==s.r+':'+s.k[0]+':'+n.superNo){   // the host started a super
   const i=s.k[0]?1:0;d.f.forEach((f,j)=>{f.x=netNum(s.k[2+j],-3,3);f.stun=f.kd=0;f.thrown=0;f.y=0;if(f.hp<=0)f.hp=1});d.wait=d.end=0;d.f[i].meter=100;d.kinds??=[];d.kinds[i]=supClean(s.k[4]);
   if(movesStartSuper(i)){d.cine.t=Math.max(0,netNum(s.k[1],0,1.2));n.cineAt=n.cineDone=s.r+':'+s.k[0]+':'+n.superNo}
  }else if(!s.k&&n.cineAt&&!d.cine){n.superNo=(n.superNo||0)+1;n.cineAt=null}
  else if(!s.k&&d.cine&&d.cine.t>1&&(n.lone=(n.lone||0)+1)>45){movesAbort();n.lone=0;n.superNo=(n.superNo||0)+1;n.cineAt=null}
  if(!d.cine&&!s.k){
   n.lone=0;d.clock=netNum(s.c,0,99);d.wait=s.wt;d.end=s.e;d.done=!!s.dn;d.winner=s.wn;d.pause=s.p;d.shake=Math.max(d.shake,netNum(s.s,0,1));
   s.f.forEach((v,i)=>{const p=d.f[i],own=i===1&&!n.watch,waiting=own&&n.mine.length&&!v[0][7];   // my own fresh blow is not taken back while the host has not seen it
    netUnpack(p,v,waiting?['act','duration','move','dash','dashDir','y','v']:null);
    const e=v[0][0]-p.x;p.x+=Math.abs(e)>.7?e:e*(own?.22:.4)});
   if($('banner').textContent!==s.b)$('banner').textContent=netTidy(s.b,60);
   $('sec').textContent=String(Math.max(0,Math.ceil(d.clock))).padStart(2,'0');$('again').hidden=!d.done;
  }
  if(!d.cine)for(const v of s.ev||[])if(v[0]>n.eventGot){n.eventGot=v[0];netReplay(v)}
  if(d.cine)n.eventGot=Math.max(n.eventGot,...(s.ev||[]).map(v=>v[0]));
 }
 if(d.cine){movesCineStep(dt)}
 else if(!(d.pause>0&&(d.pause-=dt)>0)){                // both heroes go on by themselves until the next word from the host
  const held=i=>{const h={},t={};if(n.watch)return {held:h,tap:t};for(const b of netButtons){h[b]=i?heldFight.has(movesKeys[0][b]):!!s?.h?.includes(netButtons.indexOf(b));t[b]=i?movesTaps.has(movesKeys[0][b]):false}t.super=false;return {held:h,tap:t}};
  netMute=true;try{d.f.forEach((p,i)=>movesControl(p,i,d.wait>0||d.end?{held:{},tap:{}}:held(i),dt))}finally{netMute=false}
  const [a,b]=d.f;if(b.x-a.x<.62){const mid=T.MathUtils.clamp((a.x+b.x)/2,-2.24,2.24);a.x=mid-.31;b.x=mid+.31}
 }
 movesTaps.clear();d.f.forEach((p,i)=>movesDraw(p,i,dt));movesHud();movesCamera(dt);
}
function netReplay([,kind,...a]){
 if(kind==='p'){if(movesMats[a[3]]||a[3]==='dust')movesPuff(...a.slice(0,3).map(v=>netNum(v,-60,60)),a[3],netNum(a[4],0,30)|0,...a.slice(5,9).map(v=>netNum(v,0,12)))}
 else if(kind==='t')tone(netNum(a[0],30,3000,300),netNum(a[1],30,3000,300),netNum(a[2],.01,1,.2));
 else if(['sswing','shit','sblock','sthud'].includes(kind))movesSfx[kind.slice(1)](...a.map(v=>netNum(v,0,3)));
}

/* ---- looking at somebody else's fight ---- */
// A fight is counted by its host. Whoever stands near the ring silently asks him for the picture; when a super begins,
// the view switches to it and comes back afterwards. The button shows the whole fight.
NET.fans=new Set();NET.show=null;NET.back=null;
function netShow(id){const n=duel?.net,p=NET.players.get(n?.peer);if(!n||!p)return;NET.bus.send(id,{k:'show',m:n.mid,h:[selected,p.hero>=100?ME_ID:p.hero],g:n.peer,a:ARENA.k})}
function netShown(id,m){
 const a=NET.players.get(id),b=NET.players.get(m.g);if(!a||!Array.isArray(m.h))return;
 const h=[netHero(a,netNum(m.h[0]|0,0,DOG_ID)),b?netHero(b,netNum(m.h[1]|0,0,DOG_ID)):0],info={mid:m.m|0,h,arena:m.a,who:[a.name,b?.name||'Игрок']};
 if(duel?.net?.watch&&duel.net.peer===id){NET.show={id,info};netWatch(false);return}   // another round of the same pair
 if(NET.show?.id!==id)return;NET.show.info=info;if(NET.show.want&&!duel&&!choosing)netWatch(false);
}
const netHere=()=>started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden;
function netPeek(m){const s=NET.show;s.snap=m;if(!m.k){s.on=false;return}
 if(!s.on&&s.near&&!s.mute&&s.info&&m.m===s.info.mid&&m.k[1]<1.1&&netHere()&&!mech.driving&&!mech.riding){s.on=true;netWatch(true)}}
function netWatch(auto){
 const s=NET.show;if(!s?.info)return;if(mech.driving)mech.toggleOut();NET.back??=[player.x,player.z,yaw,mark.rotation.y];sayShow(false);
 cup=null;picks=s.info.h.slice();arenaNext=arenaOf(s.info.arena);enterDuel(true);duel.kinds=[null,null];window.bratvaSide=0;document.body.classList.add('watching');
 duel.net={side:1,watch:true,auto,peer:s.id,mid:s.info.mid,held:new Set(),taps:new Set(),queue:[],got:0,mySeq:0,mine:[],seq:0,last:0,snap:s.snap?.m===s.info.mid?s.snap:null,fresh:s.snap?.m===s.info.mid,heard:performance.now(),events:[],eventId:0,eventGot:Math.max(0,...(s.snap?.ev||[]).map(v=>v[0])),sent:0};
 s.info.h.forEach((h,i)=>$('label'+i).textContent=s.info.who[i]+' · '+names[h]);$('opponent').textContent='';$('meters').querySelector('article small').textContent='';$('ring').classList.add('netduel');
}
function netBack(){const b=NET.back;if(!b)return;NET.back=null;player.x=b[0];player.z=b[1];yaw=b[2];mark.rotation.y=b[3]}
function netEyes(now,roam){
 let host=null;if(roam)for(const p of NET.players.values())if(p.busy===2&&!p.away){host=p;break}
 const s=NET.show;if(!host){if(s&&roam)NET.show=null;if(!netEl.netEye.hidden)netEl.netEye.hidden=true;return}
 const hb=host.buf.at(-1)||[0,0,movesZ],q=Math.hypot(player.x-hb[1],player.z-hb[2]),near=q<(s?.near?24:18);
 if(s&&s.id!==host.id)NET.show=null;if(NET.show)NET.show.near=near;
 if(near&&!NET.show)NET.show={id:host.id,near,at:-1e9};
 const w=NET.show;if(w&&!w.info&&(near||w.want)&&now-w.at>2500){w.at=now;NET.bus.send(host.id,{k:'watch',on:1})}
 if(w&&!near&&!w.want){if(w.info)NET.bus.send(host.id,{k:'watch',on:0});NET.show=null}
 if(netEl.netEye.hidden||netEl.netEye.dataset.id!==host.id){netEl.netEye.dataset.id=host.id;netEl.netEye.textContent='Смотреть бой: '+host.name;netEl.netEye.hidden=false}
}
netEl.netEye.onclick=()=>{const id=netEl.netEye.dataset.id;if(!NET.players.has(id)||!netHere())return;NET.show=NET.show?.id===id?NET.show:{id,at:-1e9};NET.show.want=true;if(NET.show.info)netWatch(false);else notify('Подключаюсь к бою…')};

/* ---- chat: everybody in the room sees it, or one player when it is written from the list ---- */
{const box=document.createElement('div');box.id='say';box.hidden=true;box.innerHTML='<div id="sayLog" aria-live="polite"></div><form id="sayForm" hidden><button type="button" id="sayTo" hidden></button><input id="sayText" maxlength="140" autocomplete="off" enterkeyhint="send" placeholder="Сообщение всем"><button class="main" aria-label="Отправить"></button></form><div id="sayFast"></div><button id="sayOpen" aria-label="Чат"></button>';document.body.append(box);for(const id of ['say','sayLog','sayForm','sayText','sayOpen','sayTo','sayFast'])netEl[id]=$(id)}
const SAY_KEEP=40,SAY={to:null,log:[],un:new Map(),tab:'who',peer:null};let sayLast=0,sayHide=0;
const sayTidy=t=>netTidy(String(t??'').replace(/\s+/g,' '),140);
function sayLine(name,text,mine,own){   // own: the id of the other one, when nobody else sees it
 const p=document.createElement('p'),b=document.createElement('b');b.textContent=name+': ';p.append(b,text);if(mine)p.className='mine';if(own){p.classList.add('own');p.dataset.id=own;p.title='Ответить лично'}netEl.sayLog.append(p);while(netEl.sayLog.children.length>SAY_KEEP)netEl.sayLog.firstChild.remove();
 talkKeep(name,text,mine,own);
 netEl.sayLog.scrollTop=1e6;netEl.say.classList.add('fresh');clearTimeout(sayHide);sayHide=setTimeout(()=>netEl.say.classList.remove('fresh'),own&&!mine?14000:7000);
}
function sayClear(p){const o=p.bubble;if(!o)return;o.parent?.remove(o);o.material.map.dispose();o.material.dispose();p.bubble=null}
function sayBubble(p,text){   // a cloud above the head
 sayClear(p);if(!p.root)return;const words=text.split(' '),lines=[''];for(const w of words){const l=lines.at(-1);if((l+' '+w).length>24&&l)lines.push(w);else lines[lines.length-1]=l?l+' '+w:w}if(lines.length>4){lines.length=4;lines[3]=lines[3].slice(0,22)+'…'}
 const H=lines.length*50+44,map=tex(640,H,(g,w,h)=>{g.font='600 38px system-ui,sans-serif';const m=Math.min(w-8,Math.max(...lines.map(l=>g.measureText(l).width))+56),x=(w-m)/2;g.fillStyle='#fffdf6';g.beginPath();g.roundRect(x,4,m,h-24,26);g.moveTo(w/2-14,h-21);g.lineTo(w/2,h-3);g.lineTo(w/2+14,h-21);g.fill();g.fillStyle='#14202b';g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>g.fillText(l,w/2,34+i*50,w-40))});
 const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));s.scale.set(1.9,1.9*H/640,1);s.position.y=2.34+.95*H/640;s.until=performance.now()+4500+text.length*70;p.root.add(s);p.bubble=s;
}
function sayGot(p,t,own){t=sayTidy(t);if(!t)return;const now=performance.now();if(p.sayBase===undefined||now-p.sayBase>10000){p.sayBase=now;p.sayN=0}if(++p.sayN>12)return;   // no flood
 sayLine(own?p.name+' лично':p.name,t,false,own&&p.id);if(own){haptic('good');if(netEl.sayForm.hidden)document.body.classList.add('saynew');if(mechRace||duel)notify(p.name+' лично: '+t)}else{sayBubble(p,t);haptic('tap')}}
function sayAim(id){const p=NET.players.get(id);SAY.to=p?id:null;netEl.sayTo.hidden=!p;if(p){netEl.sayTo.textContent=p.name;netEl.sayTo.title='Писать всем'}netEl.sayText.placeholder=p?'Увидит только '+p.name:'Сообщение всем'}
// On a phone the keyboard takes half of the screen, so it comes only when the field is touched; short answers go without it.
function sayShow(on,to=null,type=!PHONE){if(on&&!NET.on)return;netEl.sayForm.hidden=!on;netEl.say.classList.toggle('typing',on);netEl.say.classList.remove('all');document.body.classList.toggle('saying',on);if(on){sayAim(to);document.body.classList.remove('saynew');keys.clear();netEl.sayLog.scrollTop=1e6;if(type)netEl.sayText.focus()}else{SAY.to=null;netEl.sayText.blur();if(!PHONE)renderer.domElement.focus()}}
function sayPut(t,to){   // -> true when it has gone
 t=sayTidy(t);const now=performance.now();if(!t||now-sayLast<700)return false;if(to&&!NET.players.has(to)){notify('Этот игрок уже вышел');return false}sayLast=now;
 if(to){sayLine('Ты → '+NET.players.get(to).name,t,true,to);NET.bus.send(to,{k:'say',t,own:1})}
 else{sayLine(NET.name||'Я',t,true);if(!NET.players.size)sayLine('Игра','Пока в комнате только ты. Отправь друзьям ссылку');for(const id of NET.players.keys())NET.bus.send(id,{k:'say',t})}return true}
function saySend(quick){const t=sayTidy(quick||netEl.sayText.value);if(!t){sayShow(false);return}if(SAY.to&&!NET.players.has(SAY.to)){sayAim(null);notify('Этот игрок уже вышел');return}if(!sayPut(t,SAY.to))return;if(!quick)netEl.sayText.value='';sayShow(false)}
for(const t of ['Привет','Иди сюда','Погнали','Подожди','Пока']){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>saySend(t);netEl.sayFast.append(b);const q=b.cloneNode(true);q.onclick=()=>sayPut(t,SAY.tab==='own'?SAY.peer:null);netEl.talkFast.append(q)}
netEl.sayTo.onclick=()=>{sayAim(null);if(!PHONE)netEl.sayText.focus()};
netEl.sayLog.onclick=e=>{const p=e.target.closest('p');if(p?.dataset.id&&NET.players.has(p.dataset.id)){sayShow(true,p.dataset.id);return}netEl.say.classList.toggle('all');netEl.sayLog.scrollTop=1e6};
// Esc closes; so does T while nothing is written yet (with Shift it is a letter)
window.sayKey=e=>{if(e.key==='Escape'||e.code==='KeyT'&&!e.target.value&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(e.repeat)return;if(e.target.id==='talkText')netShut();else sayShow(false)}};
netEl.sayForm.onsubmit=e=>{e.preventDefault();saySend()};netEl.sayOpen.onclick=()=>sayShow(netEl.sayForm.hidden);
addEventListener('keydown',e=>{if(e.repeat||!NET.on||choosing||!started||/INPUT|TEXTAREA/.test(e.target.tagName))return;const open=!netEl.netPanel.hidden;if(e.code==='KeyT'){e.preventDefault();if(open)netShut();else sayShow(netEl.sayForm.hidden)}else if(e.code==='KeyP'&&!mechRace&&!duel){e.preventDefault();open?netShut():netOpenTab()}else if(e.code==='Escape'){if(open)netShut();else if(!netEl.sayForm.hidden)sayShow(false)}});

/* ---- garage: any car, any colour, beside you ---- */
{let studio=null;const shots=new Map();
 // a real picture of the car in the chosen colour, taken with the game's own renderer
 const photo=k=>{const key=k+paint;if(shots.has(key))return shots.get(key);const W=288,H=162;
  if(!studio){const s=new T.Scene();s.add(new T.HemisphereLight('#dcebff','#8a8078',1.5));const d=new T.DirectionalLight('#fff3df',3);d.position.set(5,8,7);s.add(d);const cam=new T.PerspectiveCamera(24,W/H,.1,60);studio={s,cam,rt:new T.WebGLRenderTarget(W,H,{samples:PHONE?0:4}),buf:new Uint8Array(W*H*4)}}
  const {s,cam,rt,buf}=studio,big=k==='van'||k==='bus',g=mech.model(k+':'+paint.slice(1)+'~pic').group;g.position.set(0,0,0);g.rotation.set(0,.72,0);s.add(g);cam.position.set(0,1.75,big?9.6:7.9);cam.lookAt(0,big?1.02:.66,0);
  const was=renderer.getRenderTarget(),al=renderer.getClearAlpha(),dim=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;renderer.setClearAlpha(0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(s,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);renderer.setRenderTarget(was);renderer.setClearAlpha(al);renderer.shadowMap.needsUpdate=dim;s.remove(g);
  const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),im=q.createImageData(W,H),lin=v=>Math.round(255*Math.pow(Math.min(1,v/255*.95),1/2.2));for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=((H-1-y)*W+x)*4;im.data[i]=lin(buf[j]);im.data[i+1]=lin(buf[j+1]);im.data[i+2]=lin(buf[j+2]);im.data[i+3]=buf[j+3]}q.putImageData(im,0,0);if(shots.size>40)shots.clear();const url=c.toDataURL();shots.set(key,url);return url};
 const paints=['#123a86','#c48a16','#8f1622','#e6e8ea','#17191e','#7d868d','#1f5c3c','#d9641e','#6b3f9a','#1d8f9a','#d88aa6','#6b4a2c'],box=document.createElement('div');box.id='garage';box.hidden=true;document.body.append(box);let paint=phoneCfg.paint||paints[2];
 const art=k=>`<img alt="" width="144" height="81" src="${photo(k)}">`;
 const show=()=>{box.innerHTML='<div class="box"><header><span>Гараж</span><button data-x>Закрыть</button></header><div class="paints"></div><div class="list"></div><small>Машина появится рядом. Одновременно можно держать три, самая старая исчезает.</small></div>';
  const row=box.querySelector('.paints');for(const p of paints){const b=document.createElement('button');b.style.background=p;b.className=p===paint?'on':'';b.setAttribute('aria-label','Цвет '+p);b.onclick=()=>{paint=phoneCfg.paint=p;phoneSave();haptic('tap');show()};row.append(b)}
  const own=document.createElement('input');own.type='color';own.value=paint;own.onchange=()=>{paint=phoneCfg.paint=own.value;phoneSave();show()};row.append(own);
  mech.KINDS.forEach(k=>{const b=document.createElement('button');b.innerHTML=art(k);const n=document.createElement('b');n.textContent=k==='blue'?'Альфа':k==='yellow'?'Шмель':mech.specOf(k).title;b.append(n);b.onclick=()=>{if(mech.call(k,paint)){close();notify('«'+n.textContent+'» подана')}};box.querySelector('.list').append(b)});
  box.querySelector('[data-x]').onclick=close};
 const close=()=>{box.hidden=true;renderer.domElement.focus()},open=()=>{if(!started||duel||choosing||mechRace||!$('choose').hidden||!$('intro').hidden)return;if(!box.hidden){close();return}keys.clear();show();box.hidden=false};
 box.onclick=e=>{if(e.target===box)close()};$('garageOpen').onclick=open;NET.garage=open;NET.carPhoto=photo;
 addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&!/INPUT/.test(e.target.tagName)){open()}else if(e.code==='Escape'&&!box.hidden)close()});}

/* ---- every frame, and the buttons ---- */
function netFrame(dt){
 voiceStep(dt);
 if(!NET.on)return;const now=performance.now();
 const s=netMine(),still=NET.sentLine===s.slice(1).join();
 if(now-NET.lastSent>(still?1000:duel?110:75)){NET.lastSent=now;NET.sentLine=s.slice(1).join();NET.bus.state(s)}
 if(selected===ME_ID&&started)netMeAsk();
 if(NET.heroSent!==selected){NET.heroSent=selected;NET.bus.info({h:selected})}
 {const show=started&&!choosing&&$('intro').hidden&&$('choose').hidden;if(netEl.say.hidden===show)netEl.say.hidden=!show}
 if(!choosing)netPeople(dt);
 worldStep();
 if(NET.ask&&now>NET.ask.until){NET.bus.send(NET.ask.id,{k:'no'});NET.ask=null;netEl.netAsk.hidden=true}
 if(NET.asked&&now>NET.asked.until){NET.asked=null;notify('Нет ответа')}
 const roam=started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden;
 let close=null,best=3.4;if(roam&&!mech.driving&&!NET.ask)for(const p of NET.players.values())if(!p.busy&&!p.away&&p.buf.length&&p.buf.at(-1).length<9){const q=Math.hypot(p.buf.at(-1)[1]-player.x,p.buf.at(-1)[2]-player.z);if(q<best){best=q;close=p}}
 NET.close=close?.id;const label=close?(NET.asked?.id===close.id?'Жду ответа…':close.name):'';
 if(meetEl.hidden===!!close)meetEl.hidden=!close;if(close&&meetEl.firstChild.textContent!==label)meetEl.firstChild.textContent=label;
 raceNear(close,roam);netEyes(now,roam);if(netEl.netCount.hidden===roam)netEl.netCount.hidden=!roam;
}
// beside another player: his name and three small buttons
const uiIcon=(b,icon,name)=>{b.className='ib i-'+icon;b.textContent='';b.title=name;b.setAttribute('aria-label',name);return b};
const meetEl=document.createElement('div');meetEl.id='meet';meetEl.hidden=true;{const b=document.createElement('b'),say=document.createElement('button');uiIcon(netEl.netFight,'fight','Вызвать на бой'+(PHONE?'':' · G'));netEl.netFight.hidden=false;uiIcon(say,'chat','Написать лично');say.onclick=()=>NET.close&&sayShow(true,NET.close);meetEl.append(b,netEl.netFight,say);document.body.append(meetEl)}
netEl.netFight.onclick=()=>{if(NET.close&&!NET.asked)netInvite(NET.close)};
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!duel&&NET.close&&!NET.asked)netInvite(NET.close)});
const netShut=()=>{netEl.netPanel.hidden=true;document.body.classList.remove('netpanel');netEl.talkText.blur();if(!PHONE)renderer.domElement.focus()};
function netOpenTab(tab,peer){if(tab)SAY.tab=tab;else if(SAY.un.size)SAY.tab=[...SAY.un.keys()].some(k=>k!=='all')?'own':'all';else SAY.tab='who';if(peer)SAY.peer=peer;else if(!tab&&SAY.tab==='own')SAY.peer=[...SAY.un.keys()].find(k=>k!=='all');
 if(!netEl.sayForm.hidden)sayShow(false);keys.clear();netEl.netPanel.hidden=false;document.body.classList.add('netpanel');netPanel();if(!PHONE&&(SAY.tab==='all'||SAY.tab==='own'))netEl.talkText.focus()}
/* what has been said: one list for all and one for each player */
const talkOpen=k=>!netEl.netPanel.hidden&&(k==='all'?SAY.tab==='all':SAY.tab==='own'&&SAY.peer===k);
function talkKeep(name,text,mine,own){const k=own||'all';SAY.log.push({k,name:mine?'Ты':own?NET.players.get(own)?.name||name:name,text,mine,at:new Date().toTimeString().slice(0,5)});if(SAY.log.length>200)SAY.log.shift();if(!mine&&!talkOpen(k))SAY.un.set(k,(SAY.un.get(k)||0)+1);if(own&&!SAY.peer)SAY.peer=own;talkMarks();if(talkOpen(k))talkDraw()}
function talkMarks(){let own=0;for(const [k,v] of SAY.un)if(k!=='all')own+=v;netEl.netCount.classList.toggle('unread',own>0);for(const [k,v] of [['all',SAY.un.get('all')||0],['own',own]]){const b=netEl.netPanel.querySelector(`nav [data-n=${k}]`);if(v)b.dataset.new=v;else delete b.dataset.new}}
function talkDraw(){const own=SAY.tab==='own',k=own?SAY.peer:'all',p=own&&NET.players.get(k);if(k){SAY.un.delete(k);if(own)document.body.classList.remove('saynew')}talkMarks();
 const box=netEl.talkWith;box.hidden=!own;if(own){const l=[...NET.players.values()].map(q=>{const b=document.createElement('button');b.textContent=q.name;b.className=q.id===k?'on':'';if(SAY.un.get(q.id))b.dataset.new=SAY.un.get(q.id);b.onclick=()=>{SAY.peer=q.id;talkDraw();if(!PHONE)netEl.talkText.focus()};return b});box.replaceChildren(...l);if(p)box.append(callRow(p));if(!l.length)box.textContent='Пока в комнате никого, писать и звонить некому'}
 const off=own&&!p;netEl.talkForm.hidden=off;netEl.talkFast.hidden=off;netEl.talkText.placeholder=own?p?'Увидит только '+p.name:'':'Сообщение всем в комнате';
 const list=SAY.log.filter(m=>m.k===k).reverse().map(m=>{const e=document.createElement('p'),b=document.createElement('b'),t=document.createElement('small');b.textContent=m.name;t.textContent=m.at;e.className=m.mine?'mine':'';e.append(b,t,document.createElement('br'),m.text);return e});if(!list.length&&!off){const e=document.createElement('p');e.className='none';e.textContent=own?'С этим игроком вы ещё не переписывались':'Здесь появятся сообщения всей комнаты';list.push(e)}netEl.talkLog.replaceChildren(...list)}
netEl.talkForm.onsubmit=e=>{e.preventDefault();if(sayPut(netEl.talkText.value,SAY.tab==='own'?SAY.peer:null))netEl.talkText.value=''};
function netPanel(){
 netEl.netCount.textContent=NET.players.size+1;if(SAY.peer&&!NET.players.has(SAY.peer)){SAY.un.delete(SAY.peer);SAY.peer=null}if(!SAY.peer)SAY.peer=[...SAY.un.keys()].find(k=>k!=='all')||NET.players.keys().next().value||null;for(const k of SAY.un.keys())if(k!=='all'&&!NET.players.has(k))SAY.un.delete(k);talkMarks();
 const P=netEl.netPanel,talk=SAY.tab==='all'||SAY.tab==='own';for(const b of P.querySelectorAll('nav button'))b.classList.toggle('on',b.dataset.n===SAY.tab);for(const s of P.querySelectorAll('section'))s.hidden=s.dataset.tab!==(talk?'talk':SAY.tab);if(P.hidden)return;
 netEl.netState.textContent=!NET.on?'':(NET.online?'':'Связь пропала, подключаюсь снова. ')+'Комната: '+roomTitle();
 ownerMails();const mic=P.querySelector('[data-n=mic]');mic.textContent=VOICE.on?'Выключить микрофон':'Включить микрофон';mic.classList.toggle('main',!VOICE.on);P.querySelector('.voice p').textContent=!NET.players.size?'Пока ты один. Ссылка для друзей во вкладке «Комната».':VOICE.call?'Ты в личном разговоре: '+(NET.players.get(VOICE.call)?.name||'')+'. Остальные тебя не слышат.':'Голос рядом слышат все. Далеко: звони лично.';
 netEl.netList.replaceChildren(...[...NET.players.values()].map(p=>{const row=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span'),go=document.createElement('button');b.textContent=p.name;s.textContent=(names[p.hero]===p.name?'':names[p.hero])+(p.away?' · отошёл':p.busy===4?' · в гонке':p.busy>=2?' · дерётся':p.busy?' · занят':'')+(VOICE.call===p.id?' · говорит с тобой':performance.now()-(p.telAt||-1e9)<16000?' · говорит по телефону':'');go.disabled=!!p.busy;go.onclick=()=>netInvite(p.id);uiIcon(go,'fight','Вызвать на бой');const say=document.createElement('button');uiIcon(say,'chat','Написать лично');say.onclick=()=>netOpenTab('own',p.id);if(p.rating!==undefined)s.textContent='Рейтинг '+p.rating+(s.textContent?' · '+s.textContent.replace(/^ · /,''):'');const w=document.createElement('div');w.append(callRow(p),say,go,raceRow(p),voiceRow(p));if(ownerIs()){const u=uidOf(p.id),k=document.createElement('button');uiIcon(k,'own','Управлять игроком');k.classList.add('s-user');k.onclick=()=>{netShut();ownerOpen('here',u)};w.append(k);if(OWNER.mail[u]){const m=document.createElement('small');m.className='mail';m.textContent=OWNER.mail[u];row.classList.add('hasmail');row.append(b,s,m,w);return row}}row.append(b,s,w);return row}));
 if(talk)talkDraw();
 P.querySelector('[data-n=name]').textContent='Мой профиль: '+NET.name;P.querySelector('[data-n=room]').textContent='Другая комната';P.querySelector('[data-n=owner]').hidden=!modIs();
}
netEl.netCount.onclick=()=>netOpenTab();
netEl.netPanel.onclick=async e=>{if(e.target===netEl.netPanel){netShut();return}const k=e.target.closest('[data-n]')?.dataset.n;if(!k)return;const close=netShut;
 if(k==='who'||k==='all'||k==='own'||k==='place'){haptic('tap');netOpenTab(k);return}
 if(k==='mic'){await voiceToggle();netPanel();return}
 if(k==='close')close();
 if(k==='copy'){try{await navigator.clipboard.writeText(netLink());e.target.textContent='Ссылка скопирована'}catch{netEl.netState.textContent=netLink()}setTimeout(()=>e.target.textContent='Скопировать ссылку',2500)}
 if(k==='name'){close();regOpen()}
 if(k==='room'){close();roomOpen()}
 if(k==='owner'){close();ownerOpen()}
 if(k==='leave'){close();netStop();notify('Дальше играешь один')}};
NET.spin=v=>{spin=v};NET.draft=o=>{Object.assign(meDraft,o);mePage();meTouch()};   // used by the tests
/* ---------- who has which super ---------- */
var SUP_COMMON='exam';const supFree=()=>{try{return regMember()}catch{return true}};
const supMine=was=>supFree()?movesScripts[was]?was:SUP_COMMON:REG.sup||SUP_COMMON;
/* ---------- life on the campus: a blow in the street, cleaning with a broom and a wheelbarrow, rating and money ---------- */
const LIFE={r:0,m:0,c:'',own:[],n:0,s:0,f:0,w:0};window.LIFE=LIFE;

function lifeTake(o){LIFE.r=Math.round(netNum(+o.r,-500,1e6));LIFE.m=Math.round(netNum(+o.m,0,1e7));LIFE.n=Math.round(netNum(+o.n,0,1e6));LIFE.s=Math.round(netNum(+o.s,0,1e8));LIFE.f=Math.round(netNum(+o.f,0,1e6));LIFE.w=Math.round(netNum(+o.w,0,1e6));LIFE.own=Array.isArray(o.own)?o.own.filter(k=>LIFE_TAGS[k]).slice(0,20):[];LIFE.c=LIFE.own.includes(o.c)?o.c:''}
var LIFE_TAGS;function lifeRank(r){let n='Хулиган';for(const [k,t] of [[-10,'Новичок'],[30,'Свой человек'],[100,'Помощник'],[250,'Хозяин двора'],[600,'Гордость кампуса']])if(r>=k)n=t;return n}
const lifeAll=()=>({r:LIFE.r,m:LIFE.m,n:LIFE.n,c:LIFE.c,own:LIFE.own,s:Math.round(LIFE.s),f:LIFE.f,w:LIFE.w});
const lifeSelf=()=>({k:'life',r:LIFE.r,c:LIFE.c,s:Math.round(LIFE.s),f:LIFE.f,w:LIFE.w});
const lifeEl={};
{const d=document.createElement('div');d.id='lifeUI';d.innerHTML='<button id="lifeChip" hidden><i class="ico star"></i><b></b><i class="ico coin"></i><b></b></button><button id="jobPill" hidden></button><button id="jobEnd" hidden></button><section class="win" id="lifeWin" hidden></section>';document.body.append(d);for(const k of ['lifeChip','jobPill','jobEnd','lifeWin'])lifeEl[k]=$(k);document.querySelector('.mini').append(lifeEl.lifeChip)}
let lifeSaved=0,lifeShown=0;
function lifeKeep(){try{localStorage.setItem('bratva-life',JSON.stringify(lifeAll()))}catch{}clearTimeout(lifeSaved);lifeSaved=setTimeout(()=>{regCloudPut();topPut()},4000);if(NET.on)for(const id of NET.players.keys())NET.bus.send(id,lifeSelf());lifeChipSet()}
function lifeChipSet(){const [a,b]=lifeEl.lifeChip.querySelectorAll('b');a.textContent=LIFE.r;b.textContent=LIFE.m+' ₽'}
function lifeAdd(r,m,why){const was=lifeRank(LIFE.r);LIFE.r=Math.max(-500,LIFE.r+r);LIFE.m=Math.max(0,LIFE.m+m);lifeShown=performance.now()+7000;lifeKeep();const now=lifeRank(LIFE.r);
 notify(why+': '+[r?'рейтинг '+(r>0?'+':'−')+Math.abs(r):'',m?'+'+m+' ₽':''].filter(Boolean).join(', ')+(now!==was?'. Теперь ты «'+now+'»':''))}
function lifeGot(p,m){p.score={r:Math.round(netNum(+m.r,-500,1e6)),s:netNum(+m.s,0,1e8),f:netNum(+m.f,0,1e6),w:netNum(+m.w,0,1e6)};p.rating=Math.round(netNum(+m.r,-500,1e6));const c=LIFE_TAGS[m.c]?m.c:'';if(c!==p.tagColor){p.tagColor=c;if(p.tag)p.tag.userData.text='';netTag(p)}}

/* ---- poses shared by the own hero and by friends: what the arms do while the legs walk ---- */
const lifeCart=movesPose({sx:.16,hx:-.1,aR:-.5,aRz:.06,eR:-.3,aL:-.5,aLz:.06,eL:-.3,in:-.12}),lifeSweepA=movesPose({sx:.26,sy:.42,hx:.24,aR:-.62,aRz:-.12,eR:-1.95,aL:-.62,aLz:-.12,eL:-.38,in:.34}),lifeSweepB=movesPose({sx:.3,sy:-.38,hx:.24,aR:-.5,aRz:.05,eR:-1.9,aL:-.82,aLz:.12,eL:-.3,in:.18});
const lifeActs={jab:1,jab2:1,upper:1,hurt:1,down:2,sweep:1,cart:1};
/* figures on the ice: n name, T length, kind g glide, s on the spot, a in the air; p pose or pose(t); r(t) turn [round, over, sideways, lift]; w points; v how high it jumps */
const TRICKS=(()=>{
 const P=movesPose,PI2=Math.PI*2,run=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),soft=q=>q*q*(3-2*q),none=()=>[0,0],spin=(n,T)=>t=>[PI2*n*soft(run(t,0,T)),0],arms=(a,z,e=-.05)=>({aR:a,aRz:z,eR:e,aL:a,aLz:z,eL:e,in:0});
 const tuck={sx:.5,hx:.35,aR:-1.1,eR:-1.5,aL:-1.1,eL:-1.5,gR:-1.75,kR:2,gL:-1.75,kL:2,in:.2},wrap={sx:0,hx:0,aR:-.95,aRz:-.25,eR:-1.9,aL:-.95,aLz:-.25,eL:-1.9,gR:.02,kR:.06,gL:-.22,kL:.35,gLz:-.12,in:.6},line={sx:-.05,...arms(-2.95,.12),gR:.02,kR:.04,gL:.02,kL:.04};
 const D={
  swallow:['Ласточка',2.4,'g',80,{sx:1.02,hx:-.75,...arms(-.35,1.45),gR:-.12,kR:.12,gL:1.25,kL:.05},none],
  pistol:['Пистолетик',2.3,'g',80,{sx:.42,hx:-.35,...arms(-1.45,.12,-.1),gR:-1.75,kR:2.25,gL:-1.5,kL:.05,in:.05},none],
  eagle:['Кораблик',2.6,'g',110,{sx:-.22,hx:-.1,...arms(-.1,1.5),gR:-.25,gRz:.62,kR:.35,gL:-.25,gLz:.62,kL:.35},t=>[PI2*soft(run(t,0,2.6)),0]],
  bauer:['Ина Бауэр',2.4,'g',130,{sx:-.55,hx:-.5,...arms(-2.2,1.1),gR:-1.05,kR:1.25,gL:.75,kL:.05},none],
  split:['Шпагат',2.2,'g',150,{sx:.05,hx:-.05,...arms(-.1,1.5),gR:-1.5,kR:.02,gL:1.45,kL:.04},none],
  knees:['На коленях',2.2,'g',100,{sx:-.38,hx:-.3,...arms(-.4,1.35,-.2),gR:-.05,gRz:.12,kR:1.62,gL:-.05,gLz:.12,kL:1.62},none],
  hydro:['Гидроблейд',2.6,'g',160,{sx:.75,sz:.25,hx:-.5,aR:-.5,aRz:.9,eR:-.05,aL:-.3,aLz:1.4,eL:-.05,gR:-1.7,kR:2.2,gL:-.25,gLz:1.25,kL:.05,in:0},t=>[PI2*1.5*soft(run(t,0,2.6)),0]],
  back:['Спиной вперёд',2.6,'g',70,t=>P({sx:.22,hx:-.1,...arms(-.3,.6+.12*Math.sin(t*7),-.4),gR:-.3+.35*Math.sin(t*7),kR:.5-.3*Math.sin(t*7),gL:-.3-.35*Math.sin(t*7),kL:.5+.3*Math.sin(t*7)}),t=>[Math.PI*(soft(run(t,0,.35))+soft(run(t,2.25,2.6))),0]],
  whirl:['Волчок',2.6,'s',90,{sx:-.03,hx:-.12,...arms(-2.95,.16,-.12),gR:.02,kR:.04,gL:-.5,kL:1.25,gLz:-.1},spin(6,2.6)],
  sit:['Волчок сидя',2.6,'s',120,{sx:.55,hx:-.3,...arms(-1.4,.05,-.1),gR:-1.75,kR:2.25,gL:-1.45,kL:.06,in:.1},spin(5,2.6)],
  camel:['Либела',2.6,'s',130,{sx:1.05,hx:-.7,...arms(-.3,1.45),gR:-.1,kR:.1,gL:1.35,kL:.05},spin(4,2.6)],
  biel:['Бильман',2.6,'s',180,{sx:-.42,hx:-.35,...arms(-3.05,.05,-.35),gR:.05,kR:.05,gL:1.35,kL:1.75},spin(5,2.6)],
  dance:['Вприсядку',2.8,'s',140,t=>{const q=Math.sin(t*8.5),a=Math.max(0,q),b=Math.max(0,-q);return P({sx:.12,hx:-.1,aR:-1.25,aRz:.2,eR:-1.75,aL:-1.25,aLz:.2,eL:-1.75,in:.75,gR:-1.75+.3*a,kR:2.1-2*a,gL:-1.75+.3*b,kL:2.1-2*b})},none],
  breaks:['Брейк на спине',2.6,'s',200,{sx:.35,hx:.4,aR:-.7,aRz:.1,eR:-1.7,aL:-.7,aLz:.1,eL:-1.7,in:.5,gR:-1.5,kR:1.9,gL:-1.5,kL:1.9},t=>{const q=soft(run(t,0,.3))-soft(run(t,2.25,2.6));return[PI2*5*soft(run(t,.1,2.6)),-1.5*q,0,-.82*q]}],
  hands:['Стойка на руках',2.4,'s',220,t=>P({...line,sx:-.12,gR:.02-.35*Math.sin(t*5),gL:.02+.35*Math.sin(t*5)}),t=>[0,Math.PI*(soft(run(t,0,.4))+soft(run(t,2,2.4))),0,.3*(soft(run(t,0,.4))-soft(run(t,2,2.4)))]],
  axel:['Аксель',.9,'a',150,wrap,spin(3,.84),7.1],
  lutz:['Четверной лутц',1.02,'a',260,{...wrap,aR:-2.9,aL:-2.9,eR:-.4,eL:-.4,aRz:.05,aLz:.05},spin(4,.96),8],
  flip:['Сальто назад',.92,'a',200,tuck,t=>[0,-PI2*soft(run(t,.02,.84))],7.1],
  front:['Сальто вперёд',.92,'a',200,tuck,t=>[0,PI2*soft(run(t,.02,.84))],7.1],
  double:['Двойное сальто',1.12,'a',350,tuck,t=>[0,-PI2*2*run(t,.04,1.04)],8.8],
  side:['Боковое сальто',.92,'a',220,tuck,t=>[0,0,PI2*soft(run(t,.02,.84))],7.1],
  wheel:['Колесо',.92,'a',170,{...line,aRz:.45,aLz:.45,gRz:.6,gLz:.6},t=>[0,0,-PI2*soft(run(t,0,.86))],6.6],
  screw:['Винт',1.05,'a',320,{...wrap,gL:.02,kL:.05,gLz:0},t=>[PI2*2*run(t,.05,.98),-PI2*soft(run(t,.05,.96))],8.3],
  leap:['Прыжок в шпагат',.86,'a',140,t=>P({...arms(-.2,1.45),sx:.05,gR:-1.5*Math.sin(Math.PI*run(t,0,.86)),kR:.05,gL:1.4*Math.sin(Math.PI*run(t,0,.86)),kL:.05}),none,6.9],
  star:['Звезда',.86,'a',130,{...arms(-1.5,1.2),sx:.35,gR:-1.35,gRz:.85,kR:.03,gL:-1.35,gLz:.85,kL:.03},none,6.9],
  hero:['Полёт',.95,'a',180,{...line,sx:-.2,hx:-.6},t=>[0,1.35*Math.sin(Math.PI*run(t,0,.95))],7.4],
  fly:['Бабочка',1,'a',280,{sx:-.2,hx:-.3,...arms(-.1,1.45),gR:.35,gRz:.4,kR:.1,gL:.35,gLz:.4,kL:.1},t=>[PI2*2*run(t,.02,.96),1.3*Math.sin(Math.PI*run(t,0,.98))],7.8]};
 const o={};for(const k in D){const [n,T_,kind,w,p,r,v]=D[k];o[k]={n,T:T_,kind,w,p:typeof p==='function'?p:P(p),r,v:v||0};lifeActs[k]=1}return o})();
const TRICK={k:'',t:0,next:'',bags:{},run:[],sum:0,end:0,best:0};try{TRICK.best=+localStorage.getItem('bratva-tricks')||0}catch{}
// every figure once before any comes again; fast: jumps and glides, slow: spins as well, in the air: only jumps
function trickPick(){const kinds=jump>.05?'a':Math.hypot(vel.x,vel.z)>4.5?'ag':'asg',key=kinds;let b=TRICK.bags[key];if(!b?.length){b=TRICK.bags[key]=Object.keys(TRICKS).filter(k=>kinds.includes(TRICKS[k].kind));for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}}return b.pop()}
const trickCan=()=>mech.onIce&&lifeRoam()&&!JOB.on&&!HIT.down;
function trickGo(k=trickPick()){if(!trickCan()||!TRICKS[k])return;if(TRICK.k){TRICK.next=k;return}const Q=TRICKS[k];if(Q.kind==='a')vert=jump>.05?Math.max(vert,Q.v*.72):Q.v;else if(jump>.05)return;TRICK.k=k;TRICK.t=0;TRICK.next='';haptic('pick');
 const again=TRICK.run.filter(q=>q===k).length;TRICK.run.push(k);TRICK.sum+=Math.round(Q.w/(1+again));trickNote()}
const trickTotal=()=>TRICK.sum*Math.min(8,new Set(TRICK.run).size);
function trickNote(){const n=new Set(TRICK.run).size;notify(TRICKS[TRICK.run.at(-1)].n+(n>1?' · серия ×'+Math.min(8,n)+' · '+trickTotal():' · '+trickTotal()))}
function trickOver(){if(TRICK.run.length>1){const s=trickTotal(),top=s>TRICK.best;if(top){TRICK.best=s;try{localStorage.setItem('bratva-tricks',s)}catch{}haptic('good')}notify('Серия из '+TRICK.run.length+': '+s+(top?' · рекорд':' · рекорд '+TRICK.best))}TRICK.run=[];TRICK.sum=0;TRICK.end=0}
function trickStep(dt){
 if(TRICK.k){TRICK.t+=dt;const Q=TRICKS[TRICK.k],air=Q.kind==='a',down=air&&jump===0&&vert===0&&TRICK.t>.2;
  if(TRICK.t>Q.T&&(!air||down)||!lifeRoam()||!mech.onIce&&!air||down){if(down)haptic('good');TRICK.k='';TRICK.end=performance.now()+2600;if(TRICK.next&&trickCan())trickGo(TRICK.next);TRICK.next=''}}
 else if(TRICK.end&&(performance.now()>TRICK.end||!mech.onIce))trickOver();
 if(!trickEl.hidden&&(!mech.onIce||!lifeRoam()))trickList(false)}
// turns the whole figure, over the hips and not over the feet
function trickTurn(g,k,t){const [y,x,z=0,up=0]=TRICKS[k].r(Math.min(t,TRICKS[k].T));if(y)g.rotation.y+=y;const h=.98,a=g.rotation.y;g.position.y+=up;if(x){g.rotation.x+=x;g.position.y+=h-h*Math.cos(x);const b=-h*Math.sin(x);g.position.x+=Math.sin(a)*b;g.position.z+=Math.cos(a)*b}if(z){g.rotation.z+=z;g.position.y+=h-h*Math.cos(z);const b=h*Math.sin(z);g.position.x+=Math.cos(a)*b;g.position.z-=Math.sin(a)*b}}
/* the list of figures: hold the button (or R), touch a name; it stays open so that a series can be made */
const trickEl=document.createElement('div');trickEl.id='trickList';trickEl.hidden=true;document.body.append(trickEl);
{let n=0;for(const [kind,name] of [['a','Прыжки'],['s','На месте'],['g','Скольжение']]){const s=document.createElement('section'),h=document.createElement('b');h.textContent=name;s.append(h);for(const k in TRICKS)if(TRICKS[k].kind===kind){const b=document.createElement('button');b.type='button';b.textContent=TRICKS[k].n;b.dataset.k=k;if(n<10)b.dataset.key=(n+1)%10;n++;s.append(b)}trickEl.append(s)}
 trickEl.onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)trickGo(k);if(!PHONE)renderer.domElement.focus()}}
function trickList(on){trickEl.hidden=!on;document.body.classList.toggle('tricking',on)}
let trickHold=0,trickLong=false;
function trickPress(on){clearTimeout(trickHold);if(on){trickLong=false;trickHold=setTimeout(()=>{trickLong=true;haptic('pick');trickList(trickEl.hidden)},380)}else if(!trickLong)trickGo()}
window.trickGo=trickGo;window.trickPress=trickPress;window.icePush=()=>mechApi.icePush();
addEventListener('keydown',e=>{if(!mech.onIce||!lifeRoam()||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(!e.repeat&&/^Shift/.test(e.code))mech.icePush();else if(e.code==='KeyR'){e.preventDefault();if(!e.repeat)trickPress(true)}else if(e.code==='Escape'&&!trickEl.hidden)trickList(false)});
addEventListener('keyup',e=>{if(e.code==='KeyR'&&mech.onIce&&lifeRoam()&&!/INPUT|TEXTAREA/.test(e.target.tagName))trickPress(false);else if(e.code==='KeyR')clearTimeout(trickHold)});
// while the list is open the digits make the first ten figures
addEventListener('keydown',e=>{const m=/^Digit(\d)$/.exec(e.code);if(!m||trickEl.hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){const b=trickEl.querySelector(`[data-key="${m[1]}"]`);if(b)trickGo(b.dataset.k)}},true);
// o keeps the smoothed pose; returns {shape,k,legs} for animateActor
function lifePose(o,act,dt,time){
 let goal=null,legs=0;if(!TRICKS[act])o.tk='';if(act==='cart')goal=lifeCart;else if(act==='sweep'){const k=.5+.5*Math.sin(time*6.4);goal=o.mix??={};for(const i in lifeSweepA)goal[i]=lifeSweepA[i]+(lifeSweepB[i]-lifeSweepA[i])*k}else if(act==='down'){goal=movesP.down;legs=1}else if(TRICKS[act]){if(o.tk!==act){o.tk=act;o.at=0}else o.at+=dt;const q=TRICKS[act].p;goal=typeof q==='function'?q(o.at):q;legs=1}else if(act==='hurt')goal=movesP.hurt;else if(act)goal=movesAttacks[act]?.peak;
 o.shape??=movesPose({});if(goal){if(!o.k)for(const i in goal)o.shape[i]=goal[i]*.4+o.shape[i]*.6;const m=1-Math.exp(-(act==='down'?12:act==='sweep'||act==='cart'?14:30)*dt);for(const i in o.shape)o.shape[i]+=((goal[i]??0)-o.shape[i])*m}
 o.k=mix(o.k||0,goal?1:0,1-Math.exp(-(goal?24:9)*dt));if(o.k<.02&&!goal){o.k=0;return null}o.legs=mix(o.legs||0,legs,1-Math.exp(-12*dt));return{shape:o.shape,k:o.k,legs:o.legs,trick:!!TRICKS[act]}}
const lifeUpper=['spine','chest','neck','head','clav1','clav-1','arm1','arm-1','elbow1','elbow-1','palm1','palm-1'],lifeLower=['hips','leg1','leg-1','knee1','knee-1','foot1','foot-1'],lifeQ=new Map(),lifeTmp=new T.Quaternion();
function lifeBlend(j,a){   // called by animateActor
 for(const n of [...lifeUpper,...lifeLower])if(j[n]){let q=lifeQ.get(n);if(!q)lifeQ.set(n,q=new T.Quaternion());q.copy(j[n].quaternion)}
 movesApplyPose(j,a.shape);for(const n of lifeUpper)if(j[n]){lifeTmp.copy(j[n].quaternion);j[n].quaternion.copy(lifeQ.get(n)).slerp(lifeTmp,a.k)}for(const n of lifeLower)if(j[n]){lifeTmp.copy(j[n].quaternion);j[n].quaternion.copy(lifeQ.get(n)).slerp(lifeTmp,a.k*a.legs)}}

/* ---- tools ---- */
function lifeBarrow(){   // stands on the ground, handles towards -z; the hero is behind it
 const g=new T.Group(),steel=movesMat(0x2f6b45,{metalness:.35,roughness:.45,side:T.DoubleSide}),tube=movesMat(0x23272c,{metalness:.5,roughness:.5}),rubber=movesMat(0x17181a,{roughness:.95}),grip=movesMat(0xb5342c,{roughness:.8});
 const v=[[-.2,.34,.32],[.2,.34,.32],[.2,.34,.78],[-.2,.34,.78],[-.33,.66,.16],[.33,.66,.16],[.33,.7,1.1],[-.33,.7,1.1]],f=[[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],P=[];for(const [a,b,c,d] of f)for(const i of [a,b,c,a,c,d])P.push(...v[i]);
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.computeVertexNormals();g.add(new T.Mesh(b,steel));
 const rod=(a,c,r,m)=>{const A=new T.Vector3(...a),d=new T.Vector3(...c).sub(A),l=d.length(),o=new T.Mesh(new T.CylinderGeometry(r,r,l,8),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(o)};
 for(const s of [-1,1]){rod([s*.27,.8,-.42],[s*.24,.42,.42],.017,tube);rod([s*.24,.42,.42],[s*.07,.2,1.14],.017,tube);rod([s*.27,.8,-.42],[s*.268,.755,-.3],.023,grip);rod([s*.23,.44,.36],[s*.25,.02,.28],.015,tube);rod([s*.25,.02,.28],[s*.25,.02,.46],.015,tube);rod([s*.33,.66,.16],[s*.33,.7,1.1],.012,tube)}
 rod([-.33,.7,1.1],[.33,.7,1.1],.012,tube);rod([-.33,.66,.16],[.33,.66,.16],.012,tube);
 const wheel=new T.Group();wheel.position.set(0,.2,1.14);const tyre=new T.Mesh(new T.TorusGeometry(.15,.05,10,24),rubber);tyre.rotation.y=Math.PI/2;wheel.add(tyre);const hub=new T.Mesh(new T.CylinderGeometry(.1,.1,.05,14),grip);hub.rotation.z=Math.PI/2;wheel.add(hub);g.add(wheel);
 const heap=new T.Mesh(new T.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2),movesMat(0x8a5a2b,{roughness:1}));heap.position.set(0,.6,.6);g.add(heap);
 g.userData={wheel,heap,load(n,color){heap.visible=n>0;heap.scale.set(.27,.07+.055*n,.36);if(color)heap.material.color.set(color)}};g.userData.load(0);g.traverse(o=>{o.castShadow=false});return g}
const lifeA=new T.Vector3(),lifeB=new T.Vector3(),lifeC=new T.Vector3(),lifeUp=new T.Vector3(0,1,0);
function lifeTools(o,act,root,rig,floor,dt,load){   // o keeps the tools of one hero; root stands where he stands
 const use=act==='cart'||act==='sweep';if(!use){if(o.cart){o.cart.visible=false;o.broom.visible=false}return}
 if(!o.cart){o.cart=lifeBarrow();o.broom=broomModel();scene.add(o.cart,o.broom)}
 o.cart.visible=true;const h=root.rotation.y,x=root.position.x,z=root.position.z;
 if(act==='cart'){const wx=x+Math.sin(h)*.62,wz=z+Math.cos(h)*.62,d=Math.hypot(wx-o.cart.position.x,wz-o.cart.position.z);o.cart.position.set(wx,floor+.06,wz);o.cart.rotation.set(0,h,0);if(d<1)o.cart.userData.wheel.rotation.x+=d/.2;
  o.broom.visible=true;o.broom.quaternion.setFromEuler(new T.Euler(Math.PI/2-.18,h,0,'YXZ'));o.broom.position.set(x+Math.sin(h)*1.95+Math.cos(h)*.17,floor+.98,z+Math.cos(h)*1.95-Math.sin(h)*.17);o.broom.rotateX(Math.PI)}
 else{const j=actors.get(rig)?.joints;if(!j)return;o.broom.visible=true;j['palm1'].getWorldPosition(lifeA);j['palm-1'].getWorldPosition(lifeB);lifeC.copy(lifeA).sub(lifeB);lifeC.y=Math.max(lifeC.y,1.35*Math.hypot(lifeC.x,lifeC.z),.1);lifeC.normalize();const k=Math.max(.1,(lifeB.y-floor-.05)/lifeC.y);o.broom.position.copy(lifeB).addScaledVector(lifeC,-Math.min(1.05,k));o.broom.quaternion.setFromUnitVectors(lifeUp,lifeC)}
 o.cart.userData.load(load,lifeLeaf())}
function lifeToolsGone(o){if(o?.cart){scene.remove(o.cart,o.broom);for(const g of [o.cart,o.broom])g.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose()}});o.cart=o.broom=null}}

/* ---- rubbish: the same heaps for everybody in the room, a new set every ten minutes ---- */
// places of long work: two minutes without a break, the hero goes from heap to heap himself. [name, sign, eight heaps]
const SITES=[
 ['Перед админкорпусом',[4.6,27.2],[[-4.6,24.6],[-3.4,19.6],[-4.4,14.6],[-9.5,12.8],[4.4,13.2],[3.6,18],[8.6,20.6],[5,24]]],
 ['Возле админкорпуса',[32.6,14],[[30,24],[31.2,19],[29.2,14.6],[30.6,9.6],[29.6,4.6],[30.8,-.4],[29.6,-5.4],[30.4,-10]]],
 ['Сзади админкорпуса',[-6.4,-17.4],[[-17,-14.8],[-12,-13.4],[-7,-14.8],[-2,-13.4],[3,-14.8],[8.4,-13.4],[13.6,-14.8],[19,-13.6]]],
 ['Перед НУКом',[-27,-26.6],[[-29.4,-25.4],[-26.6,-29.6],[-28.6,-32.4],[-24.8,-33.4],[-28.8,-37.4],[-25.4,-38.6],[-21.4,-35.6],[-21,-29.8]]],
 ['У гаража',[-17.4,-46.4],[[-24,-54.4],[-20,-54.8],[-18.4,-50.6],[-22.6,-49.6],[-24,-45.6],[-19.6,-45],[-22.6,-41.6],[-18.8,-40.6]]],
 ['Перед корпусом Мак-Нилоса',[46.4,-49],[[47.8,-68],[48.6,-63.6],[47,-59.4],[48.4,-55],[47.2,-46],[48.6,-41.6],[47,-37],[48.2,-32.4]]],
 ['Возле 16-квартирного дома',[35.4,-37],[[36,-22],[35.6,-28],[36,-34],[35.8,-41],[36,-48],[35.8,-55],[36,-62],[35.8,-69]]],
 ['Возле МФК',[6.6,62.8],[[-19,65],[-14.6,68.6],[-10,64.4],[-6,69.6],[-1.6,65],[2.6,70],[6.6,66.4],[9.4,71.4]]]];
const SITE={now:null,need:120,wait:0};window.SITE=SITE;
const LIFE_SMALL=8,LIFE_PILES=LIFE_SMALL+SITES.length*8,LIFE_BITS=44,lifeLeaf=()=>({summer:'#51452a',autumn:'#4e3119',winter:'#eef3f7'})[phoneCfg.season]||'#a4622a';
const JOB={on:false,load:0,sweep:0,slot:-1,piles:[],stand:null,spot:null,tools:{},body:{}};window.JOB=JOB;
let lifeMesh=null,lifeSpots=null;
function lifeRand(s){return()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296}}
function lifePlaces(){   // the edges of the campus lanes that can be reached on foot
 if(lifeSpots)return lifeSpots;const l=[],ok=(x,z)=>[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].every(([a,b])=>!campus.blocked(x+a,z+b));
 for(const [a,b,c,d,w=3] of campus.roads.slice(0,14)){const L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;for(let s=3;s<L-2;s+=5)for(const q of [-1,1]){const x=a+u*s-v*q*(w/2+.7),z=b+v*s+u*q*(w/2+.7);if(Math.abs(x)<75&&z>-125&&z<52&&ok(x,z)&&!l.some(p=>Math.hypot(p[0]-x,p[1]-z)<6))l.push([x,z])}}
 let at=null;for(const [x,z] of [[9.5,24.5],[-9.5,24.5],[8,28.6],[12,24],[-12,28.4],[6,29],[14,29]])if(!at&&ok(x,z)&&ok(x+1.6,z)&&ok(x-1.6,z))at=[x,z];JOB.stand=at||l.reduce((a,b)=>Math.hypot(b[0],b[1]-24)<Math.hypot(a[0],a[1]-24)?b:a);
 lifeStand();siteSigns();return lifeSpots=l.filter(p=>Math.hypot(p[0]-JOB.stand[0],p[1]-JOB.stand[1])>5)}
function lifeStand(){   // a green container, and the tools beside it
 const g=new T.Group(),green=movesMat(0x2c5a3d,{metalness:.25,roughness:.6}),dark=movesMat(0x1d2126,{roughness:.8}),lid=movesMat(0x24282d,{roughness:.6});
 movesBox(g,green,0,.62,0,1.25,.86,.8);for(const x of [-.42,-.14,.14,.42])movesBox(g,green,x,.62,.41,.06,.8,.05);movesBox(g,dark,0,1.06,0,1.32,.05,.88);movesBox(g,lid,0,1.13,-.1,1.28,.05,.66,-.16);for(const x of [-.5,.5])for(const z of [-.3,.3]){const w=movesCyl(g,dark,x,.1,z,.09,.09,.06,14);w.rotation.z=Math.PI/2}for(const s of [-1,1])movesCyl(g,dark,s*.68,.85,0,.02,.02,.5,8,Math.PI/2);
 const cart=lifeBarrow(),broom=broomModel();cart.position.set(1.35,0,-.35);broom.position.set(-.86,.02,.1);broom.rotation.z=-.16;g.add(cart,broom);g.userData={cart,broom};
 const [x,z]=JOB.stand;g.position.set(x,campus.north.ground(x,z)+.06,z);g.rotation.y=x>0?-.35:.35;scene.add(g);JOB.group=g}
function siteFree(x,z){const ok=(a,b)=>[[0,0],[.55,0],[-.55,0],[0,.55],[0,-.55]].every(([u,v])=>!campus.blocked(a+u,b+v));if(ok(x,z))return[x,z];for(let r=.5;r<5;r+=.5)for(let a=0;a<6.28;a+=.52)if(ok(x+Math.cos(a)*r,z+Math.sin(a)*r))return[x+Math.cos(a)*r,z+Math.sin(a)*r];return[x,z]}
const siteClean=i=>JOB.piles.filter(p=>p.site===i).every(p=>p.gone);
function siteSigns(){   // a small board on two legs at every place of work
 const post=movesMat(0x24282d,{metalness:.3,roughness:.6});for(const s of SITES){const [x,z]=siteFree(...s[1]),g=new T.Group(),mid=s[2].reduce((a,q)=>[a[0]+q[0]/8,a[1]+q[1]/8],[0,0]);for(const k of [-1,1])movesCyl(g,post,k*.5,.6,0,.022,.022,1.2,8);
  const map=tex(640,320,(c,W,H)=>{c.fillStyle='#1f4a34';c.fillRect(0,0,W,H);c.strokeStyle='#ffffffd0';c.lineWidth=8;c.strokeRect(14,14,W-28,H-28);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 76px Golos,system-ui';c.fillText('ОТРАБОТКА',W/2,104);c.font='600 44px Golos,system-ui';const w=s[0].split(' '),L=[''];for(const q of w)if((L.at(-1)+' '+q).length>20&&L.at(-1))L.push(q);else L[L.length-1]+=(L.at(-1)?' ':'')+q;L.forEach((q,i)=>c.fillText(q,W/2,(L.length>1?186:212)+i*56))});
  movesBox(g,post,0,1.12,-.012,1.16,.6,.02);for(const k of [1,-1])movesPart(g,new T.PlaneGeometry(1.12,.56),new T.MeshStandardMaterial({map,roughness:.7}),0,1.12,k>0?.004:-.028,0,k>0?0:Math.PI);
  g.position.set(x,campus.north.ground(x,z)+.05,z);g.rotation.y=Math.atan2(mid[0]-x,mid[1]-z)+Math.PI*(Math.hypot(mid[0]-x,mid[1]-z)<.5?0:0);scene.add(g);s.sign=g;s.mid=mid}}
function siteStart(i){lifeAudio();if(!JOB.on){JOB.on=true;JOB.load=0}const own=JOB.piles.map((p,n)=>[p,n]).filter(([p])=>p.site===i);let at=[player.x,player.z];const path=[];while(own.length){own.sort((a,b)=>Math.hypot(a[0].x-at[0],a[0].z-at[1])-Math.hypot(b[0].x-at[0],b[0].z-at[1]));const q=own.shift();path.push(q[1]);at=[q[0].x,q[0].z]}
 for(const n of path){JOB.piles[n].gone=false;JOB.piles[n].k=1}SITE.now={i,path,n:0,t:0,go:true,stuck:0};lifeDraw();haptic('good');notify('Отработка началась. Две минуты, без перерыва')}
function siteStop(done){const s=SITE.now;if(!s)return;SITE.now=null;if(done){for(const n of s.path)JOB.piles[n].gone=true;lifeDraw();haptic('good');LIFE.n+=8;if(NET.on)for(const id of NET.players.keys())NET.bus.send(id,{k:'cleaned',v:s.path,s:JOB.slot});JOB.on=false;lifeTools(JOB.tools,'',mark,body,0,0,0);lifeAdd(10,120,'Отработка сдана')}else{for(const n of s.path){JOB.piles[n].gone=false;JOB.piles[n].k=1}lifeDraw();lifeEnd('Отработка прервана, придётся начать сначала')}}
// where he goes now; called with the wish of the player, which does not count during this work
function siteWalk(d){const s=SITE.now;if(!s)return;d.set(0,0,0);if(!s.go||HIT.down)return;const p=JOB.piles[s.path[s.n]],x=p.x-player.x,z=p.z-player.z,q=Math.hypot(x,z);if(q>1.05){d.set(x/q,0,z/q);if(s.turn){const c=Math.cos(s.turn),n=Math.sin(s.turn);d.set(d.x*c-d.z*n,0,d.x*n+d.z*c)}}}
function siteStep(dt,now){const s=SITE.now;if(!s)return;if(HIT.down)return;s.t+=dt;const p=JOB.piles[s.path[s.n]],q=Math.hypot(p.x-player.x,p.z-player.z),part=SITE.need/8;
 if(s.go){if(vel.length()<.3){if((s.stuck+=dt)>.8){s.stuck=0;s.tries=(s.tries||0)+1;s.turn=s.tries%2?1.1:-1.1;s.back=now+900}}if(s.back&&now>s.back){s.back=0;s.turn=0}if(q<1.2||s.tries>7){s.go=false;s.tries=0;s.turn=0;s.from=s.t;vel.set(0,0,0)}}
 else{const end=(s.n+1)*part,k=Math.max(0,Math.min(1,(end-s.t)/Math.max(1,end-s.from))),a=Math.atan2(p.x-player.x,p.z-player.z)+.45*Math.sin(now*.0011);mark.rotation.y+=Math.atan2(Math.sin(a-mark.rotation.y),Math.cos(a-mark.rotation.y))*Math.min(1,dt*4);if((s.rub=(s.rub||0)-dt)<0){s.rub=.49;movesNoise(0,.3,.1,3200,.8,'bandpass',1700);if(Math.random()<.5)movesPuff(p.x,.2,p.z,'dust',2,.6,.04,1,.4);p.k=.2+.8*k;lifeDraw(s.path[s.n])}
  if(s.t>=end){p.gone=true;p.k=1;lifeDraw(s.path[s.n]);s.n++;if(s.n>=8){siteStop(true);return}s.go=true;s.stuck=0}}}
function lifeSlot(now=Date.now()){return Math.floor(now/6e5)}
function lifeNew(slot){const rnd=lifeRand(slot*7919+13),l=[...lifePlaces()];JOB.slot=slot;JOB.piles=[];while(JOB.piles.length<LIFE_SMALL&&l.length){const [x,z]=l.splice(Math.floor(rnd()*l.length),1)[0];if(JOB.piles.some(p=>Math.hypot(p.x-x,p.z-z)<9)||SITES.some(s=>s[2].some(q=>Math.hypot(q[0]-x,q[1]-z)<7)))continue;JOB.piles.push({x,z,k:1,gone:false})}while(JOB.piles.length<LIFE_SMALL)JOB.piles.push({x:0,z:-400,k:0,gone:true,off:1});
 SITES.forEach((s,i)=>{for(const [x,z] of s.spots??=s[2].map(q=>siteFree(...q)))JOB.piles.push({x,z,k:1,gone:false,site:i})});lifeDraw()}
function lifeDraw(only=-1){
 const n=JOB.piles.length*LIFE_BITS;if(!lifeMesh){const s=new T.Shape();s.moveTo(0,-.5);s.quadraticCurveTo(.42,-.1,0,.5);s.quadraticCurveTo(-.42,-.1,0,-.5);const g=new T.ShapeGeometry(s,5);g.rotateX(-Math.PI/2);lifeMesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide}),LIFE_PILES*LIFE_BITS);lifeMesh.frustumCulled=false;scene.add(lifeMesh);
  const hg=new T.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2);JOB.heaps=new T.InstancedMesh(hg,new T.MeshStandardMaterial({roughness:1}),LIFE_PILES);JOB.heaps.frustumCulled=false;scene.add(JOB.heaps)}
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(),col=new T.Color(),set={summer:['#8c7a3a','#6b5a2c','#a89a55','#e4e0d2','#7a4f2a'],autumn:['#8a5524','#6e3a1c','#a47c30','#5a2e1a','#93652a'],winter:['#ffffff','#e6edf3','#dfe7ee','#f4f7fa']}[phoneCfg.season]||['#b8742c'],snow=phoneCfg.season==='winter';JOB.look=phoneCfg.season;
 JOB.piles.forEach((p,i)=>{if(only>=0&&i!==only)return;const y=campus.north.ground(p.x,p.z)+.085,rnd=lifeRand(i*31+7),k=p.gone?0:p.k;for(let b=0;b<LIFE_BITS;b++){const r=Math.sqrt(rnd())*.72*(.5+.5*k),a=rnd()*6.283,s=(.13+rnd()*.1)*Math.min(1,k*1.4)*(snow?1.2:1);v.set(p.x+Math.cos(a)*r,y+Math.max(0,(snow?.3:.19)*Math.sqrt(Math.max(0,1-(r/.5)**2)))*k+.012+rnd()*.035,p.z+Math.sin(a)*r);q.setFromEuler(e.set((rnd()-.5)*.9,rnd()*6.28,(rnd()-.5)*.9));m.compose(v,q,sc.set(s,s,s));lifeMesh.setMatrixAt(i*LIFE_BITS+b,m);lifeMesh.setColorAt(i*LIFE_BITS+b,col.set(set[b%set.length]))}
  m.compose(v.set(p.x,y-.03,p.z),q.identity(),sc.set(.52*k+.001,(snow?.3:.17)*k+.001,.48*k+.001));JOB.heaps.setMatrixAt(i,m)});
 JOB.heaps.material.color.set(lifeLeaf());JOB.heaps.count=JOB.piles.length;JOB.heaps.instanceMatrix.needsUpdate=true;lifeMesh.count=n;lifeMesh.instanceMatrix.needsUpdate=true;if(lifeMesh.instanceColor)lifeMesh.instanceColor.needsUpdate=true}
function lifeGone(i,slot){if(slot===JOB.slot&&JOB.piles[i]&&!JOB.piles[i].gone){JOB.piles[i].gone=true;lifeDraw()}}
WORLD.jobs=()=>!JOB.stand?[]:[...(JOB.on?JOB.piles.filter(p=>!p.gone&&(p.site===undefined||SITE.now?.i===p.site)).map(p=>[p.x,p.z,0]):[]),...SITES.flatMap((s,i)=>s.mid&&!siteClean(i)?[[...s.mid,2,s[0]]]:[]),[...JOB.stand,1]];
function lifeStart(){if(JOB.on)return;JOB.on=true;JOB.load=0;haptic('pick');lifeAudio();movesNoise(0,.1,.2,1800,2);notify(JOB.piles.every(p=>p.gone)?'Сейчас чисто. Скоро нападает снова':'Убирай кучи, они отмечены на карте. Полную тачку вези сюда')}
function lifeEnd(text='Смена закончена'){if(SITE.now){siteStop(false);return}if(!JOB.on)return;JOB.on=false;JOB.sweep=0;JOB.load=0;lifeKeep();lifeTools(JOB.tools,'',mark,body,0,0,0);notify(text)}
function lifeAudio(){try{sound??=new AudioContext();sound.resume()}catch{}}
function lifeJob(){const s=JOB.spot;if(s===null)return;if(typeof s==='string'&&s.startsWith('site')){siteStart(+s.slice(4));return}if(s==='take')lifeStart();else if(s==='dump'){const n=JOB.load;JOB.load=0;lifeAudio();movesSfx.rustle(0,.7,.2);haptic('good');lifeAdd(n>=5?5:n,n*12,'Тачка пустая')}else if(s==='end')lifeEnd();else if(typeof s==='number'){if(JOB.load>=5){notify('Тачка полная. Отвези её к контейнеру');return}JOB.sweep=2.3;JOB.at=s;lifeAudio();vel.set(0,0,0)}}
lifeEl.jobPill.onclick=()=>{lifeJob();PHONE||renderer.domElement.focus()};lifeEl.jobEnd.onclick=()=>{lifeEnd();PHONE||renderer.domElement.focus()};

/* ---- blows ---- */
const HIT={act:'',until:0,n:0,last:0,down:0,safe:0,soon:0,pose:{},fall:0,from:new Map(),sent:new Map()};
const lifeRoam=()=>started&&!duel&&!choosing&&!mechRace&&!mech.driving&&$('choose').hidden&&$('intro').hidden;
function streetHit(){
 const now=performance.now();if(!lifeRoam()||now<HIT.until||HIT.down||JOB.on||mechAnim?.swim)return JOB.on&&notify('Руки заняты. Сначала закончи смену');lifeAudio();
 HIT.n=now-HIT.last<900?(HIT.n+1)%3:0;HIT.last=now;HIT.act=['jab','jab2','upper'][HIT.n];HIT.until=now+(HIT.n===2?520:330);HIT.soon=now+120;movesSfx.swing();haptic('tap')}
function lifeStrike(){
 const f=mark.rotation.y,fx=Math.sin(f),fz=Math.cos(f),near=(x,z)=>{const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);return d<1.7&&(d<.5||(dx*fx+dz*fz)/d>.35)?d:9};let best=9,who=null,man=null;
 if(NET.on)for(const p of NET.players.values()){if(p.x===undefined||p.busy||p.away||!p.root?.visible||p.buf.at(-1)?.length>8)continue;const d=near(p.x,p.z);if(d<best){best=d;who=p;man=null}}
 for(const p of mech.people){if(p.down>0)continue;const d=near(p.x,p.z);if(d<best){best=d;man=p;who=null}}
 if(!who&&!man)return;const big=HIT.n===2,x=(who||man).x,z=(who||man).z;mark.rotation.y=Math.atan2(x-player.x,z-player.z);movesSfx.hit(big?1.2:.8);haptic(big?'heavy':'hit');movesPuff(x-fx*.2,1.45,z-fz*.2,'white',big?8:4,1.4,.022,4,.25);
 if(man){man.hits=(man.hits||0)+1;if(big||man.hits>2){man.down=2.6;man.hits=0;man.face=f}else man.stun=.5;man.scare=6;if(!(performance.now()-(HIT.fine||0)<4000)){HIT.fine=performance.now();lifeAdd(-5,0,'Ударил прохожего')}}
 else{NET.bus.send(who.id,{k:'hit',n:HIT.n});const back=performance.now()-(HIT.from.get(who.id)||-1e9)<25000;if(!back&&performance.now()-(HIT.sent.get(who.id)||-1e9)>8000){HIT.sent.set(who.id,performance.now());lifeAdd(-1,0,'Начал драку')}}}
function lifeHurt(p,m){
 const now=performance.now();if(!lifeRoam()||HIT.down||now<HIT.safe||p.x===undefined||Math.hypot(p.x-player.x,p.z-player.z)>3.4||now-(p.hitAt||0)<220)return;p.hitAt=now;HIT.from.set(p.id,now);lifeAudio();movesSfx.hit(.9);haptic('hurt');JOB.sweep=0;
 HIT.hurts=now-(HIT.hurtAt||0)<2500?(HIT.hurts||0)+1:1;HIT.hurtAt=now;const dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz)||1;if(m.n===2||HIT.hurts>=3){HIT.hurts=0;HIT.down=1.7;HIT.push=[dx/d*2.2,dz/d*2.2];movesSfx.thud();mark.rotation.y=Math.atan2(-dx,-dz);notify(p.name+' сбил тебя с ног')}else{HIT.act='hurt';HIT.until=now+320;HIT.push=[dx/d*1.6,dz/d*1.6]}}
addEventListener('keydown',e=>{if(e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName)||!lifeRoam())return;if(e.code==='KeyJ'){e.preventDefault();streetHit()}else if(e.code==='KeyQ'&&JOB.spot!==null){e.preventDefault();lifeJob()}});

/* ---- every frame ---- */
const lifeHold=()=>!!HIT.down||JOB.sweep>0||!!SITE.now&&!SITE.now.go;   // the hero stays where he is
const lifeSlow=()=>JOB.on;
const lifeAct=()=>HIT.down?'down':TRICK.k?TRICK.k:performance.now()<HIT.until?HIT.act:JOB.sweep>0||SITE.now&&!SITE.now.go?'sweep':JOB.on&&lifeRoam()&&!mechAnim?.swim?'cart':'';
let lifeWait=0,lifePrize=null;
function lifeDuel(){if(duel?.done&&duel!==lifePrize){lifePrize=duel;const n=duel.net;if(!n?.watch&&(n||!duel.two)&&duel.winner===(n?n.side:0))setTimeout(()=>{LIFE.f++;lifeAdd(n?3:1,n?60:30,'Победа в бою')},600)}}
function lifeStep(dt){   // before the pose of the own hero
 const now=performance.now(),roam=lifeRoam();
 lifeDuel();
 // working time: only while he moves or sweeps, a pause longer than ten seconds does not count
 if(JOB.on&&roam&&!document.hidden){if(JOB.sweep>0||SITE.now||vel.lengthSq()>.2)JOB.busy=now;if(now-(JOB.busy||0)<1e4)LIFE.s+=dt}
 if(SITE.now){if(roam)siteStep(dt,now);else siteStop(false)}
 if(mech.driving&&JOB.on)lifeEnd('Инструмент вернулся на место');if(!started&&JOB.on)JOB.on=false;
 trickStep(dt);if(!roam)mech.glideOff();
 if(HIT.soon&&now>HIT.soon){HIT.soon=0;if(roam)lifeStrike()}
 if(HIT.push){const [x,z]=HIT.push;if(!blocked(player.x+x*dt,player.z))player.x+=x*dt;if(!blocked(player.x,player.z+z*dt))player.z+=z*dt;const k=Math.exp(-7*dt);HIT.push=Math.hypot(x,z)<.1?null:[x*k,z*k]}
 if(HIT.down){HIT.down=Math.max(0,HIT.down-dt);if(!HIT.down){HIT.safe=now+3000}if(!roam)HIT.down=0}
 HIT.fall=mix(HIT.fall,HIT.down>.35?1:0,1-Math.exp(-(HIT.down>.35?11:7)*dt));if(!roam)HIT.fall=0;
 const act=roam?lifeAct():'';if(mechAnim){const a=lifePose(HIT.pose,act,dt,t);if(a)mechAnim.act=a}
 if(JOB.sweep>0){const p=JOB.piles[JOB.at];JOB.sweep-=dt;if(!p||p.gone)JOB.sweep=0;else{mark.rotation.y+=Math.atan2(Math.sin(Math.atan2(p.x-player.x,p.z-player.z)-mark.rotation.y),Math.cos(Math.atan2(p.x-player.x,p.z-player.z)-mark.rotation.y))*Math.min(1,dt*8);const k=Math.max(0,JOB.sweep/2.3);if((JOB.rub=(JOB.rub||0)-dt)<0){JOB.rub=.49;movesNoise(0,.3,.13,3200,.8,'bandpass',1700);movesPuff(p.x,.2,p.z,'dust',3,.7,.04,1,.4);p.k=.25+.75*k;lifeDraw()}
   if(JOB.sweep<=0){JOB.sweep=0;p.gone=true;p.k=1;JOB.load++;LIFE.n++;lifeDraw();haptic('good');if(NET.on)for(const id of NET.players.keys())NET.bus.send(id,{k:'clean',i:JOB.at,s:JOB.slot});lifeAdd(2,15,JOB.load>=5?'Тачка полная, вези к контейнеру':'Чисто')}}}
 if(!started)return;
 if((lifeWait-=dt)<0){lifeWait=.2;const s=lifeSlot();if(s!==JOB.slot&&JOB.sweep<=0&&!SITE.now)lifeNew(s);if(JOB.look!==phoneCfg.season)lifeDraw();
  let spot=null,text='';if(roam&&!SITE.now&&!lifeHold()&&!NET.ask){const q=Math.hypot(player.x-JOB.stand[0],player.z-JOB.stand[1]);if(q<2.9){spot=!JOB.on?'take':JOB.load?'dump':'end';text={take:'Взять метлу и тачку',dump:'Высыпать в контейнер',end:'Вернуть метлу и тачку'}[spot]}
   else if(JOB.on){let b=2.1;JOB.piles.forEach((p,i)=>{const d=Math.hypot(p.x-player.x,p.z-player.z);if(!p.gone&&p.site===undefined&&d<b){b=d;spot=i}});if(spot!==null)text=JOB.load>=5?'Тачка полная':phoneCfg.season==='winter'?'Убрать снег':'Подмести'}
   if(spot===null){let b=5;SITES.forEach((s,i)=>{const d=Math.min(...(s.spots||[]).map(q=>Math.hypot(q[0]-player.x,q[1]-player.z)));if(d<b&&!siteClean(i)){b=d;spot='site'+i;text='Отработать 2 минуты'}})}}
  JOB.spot=spot;const on=spot!==null;if(lifeEl.jobPill.hidden===on)lifeEl.jobPill.hidden=!on;if(on){const l=text+(PHONE?'':' · Q');if(lifeEl.jobPill.textContent!==l)lifeEl.jobPill.textContent=l}
  const work=JOB.on&&roam;if(lifeEl.jobEnd.hidden===work)lifeEl.jobEnd.hidden=!work;if(work){const S=SITE.now,left=S?Math.max(0,Math.ceil(SITE.need-S.t)):0;lifeEl.jobEnd.style.setProperty('--part',S?S.t/SITE.need*100+'%':'0%');const l=S?SITES[S.i][0]+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · Прервать':'В тачке '+JOB.load+' из 5 · Закончить';if(lifeEl.jobEnd.textContent!==l)lifeEl.jobEnd.textContent=l}
  const chip=roam&&(JOB.on||now<lifeShown);if(lifeEl.lifeChip.hidden===chip)lifeEl.lifeChip.hidden=!chip;
  if(JOB.group){JOB.group.userData.cart.visible=JOB.group.userData.broom.visible=!JOB.on;JOB.group.visible=!duel}}
}
function lifeAfter(dt){   // after the pose: lying on the ground, tools in the hands
 if(TRICK.k)trickTurn(mark,TRICK.k,TRICK.t);
 if(HIT.fall>.01){mark.rotation.x-=1.42*HIT.fall;mark.position.y+=.17*HIT.fall}
 const act=lifeRoam()?lifeAct():'';if(JOB.on||JOB.tools.cart?.visible){lifeTools(JOB.tools,JOB.on?act||'cart':'',mark,body,floorY,dt,JOB.load);if(JOB.tools.broom&&mech.firstPerson)JOB.tools.broom.visible=act==='sweep'}}
function lifeFriend(p,act,dt,floor){   // the same for a friend; his body has just been posed
 const o=p.life??={};if(TRICKS[act]){o.tt=o.tk===act?(o.tt||0)+dt:0;o.tk=act;trickTurn(p.root,act,Math.min(o.tt,TRICKS[act].T))}else o.tk='';o.fall=mix(o.fall||0,act==='down'?1:0,1-Math.exp(-(act==='down'?11:7)*dt));if(o.fall>.01){p.root.rotation.x=-1.42*o.fall;p.root.position.y+=.17*o.fall}
 if(act==='cart'||act==='sweep'||o.cart){p.root.updateMatrixWorld(true);lifeTools(o,act,p.root,p.rig,floor,dt,3)}}

/* ---- the window: rating, money, what they are for ---- */
LIFE_TAGS={sky:['Небесный',200,'#8fd0ff'],mint:['Мятный',200,'#9be8bd'],rose:['Розовый',300,'#ffb3c7'],lilac:['Сиреневый',300,'#cdb4ff'],gold:['Золотой',800,'#ffd766'],red:['Красный',800,'#ff8379']};
try{const o=JSON.parse(localStorage.getItem('bratva-life')||'null');if(o)lifeTake(o)}catch{}lifeChipSet();
const lifeHead=on=>`<header><nav><button data-l="me" class="${on?'':'on'}">Мой счёт</button><button data-l="top" class="${on?'on':''}">Лучшие игроки</button></nav><button data-x class="main">Закрыть</button></header>`;
function lifeOpen(){const w=lifeEl.lifeWin;w.innerHTML=`<div class="box">${lifeHead(false)}<div class="sums"><p><span>Рейтинг</span><b>${LIFE.r}</b><small>${lifeRank(LIFE.r)}</small></p><p><span>Деньги</span><b>${LIFE.m} ₽</b><small>Убрано мест: ${LIFE.n}</small></p><p><span>Отработано</span><b>${topTime(LIFE.s)}</b><small>С метлой и тачкой</small></p><p><span>Победы</span><b>${LIFE.f+LIFE.w}</b><small>Бои: ${LIFE.f}, гонки: ${LIFE.w}</small></p></div>
 <dl><div><dt>Отработка, 2 минуты</dt><dd>рейтинг +10, 120 ₽</dd></div><div><dt>Подмести кучу</dt><dd>рейтинг +2, 15 ₽</dd></div><div><dt>Отвезти полную тачку</dt><dd>рейтинг +5, 60 ₽</dd></div><div><dt>Победить друга в бою</dt><dd>рейтинг +3, 60 ₽</dd></div><div><dt>Победить компьютер</dt><dd>рейтинг +1, 30 ₽</dd></div><div><dt>Выиграть гонку</dt><dd>рейтинг +3, 100 ₽</dd></div><div><dt>Ударить прохожего</dt><dd>рейтинг −5</dd></div></dl>
 <h3>Места отработки</h3><div class="sites"></div><p>Маленькие кучи можно убирать самому, метла и тачка стоят у контейнера рядом с главным входом.</p><h3>Цвет имени над головой</h3><div class="tags"></div></div>`;
 w.querySelector('.sites').replaceChildren(...SITES.map((s,i)=>{const b=document.createElement('button'),t=document.createElement('b'),e=document.createElement('small'),q=s.mid||s[1];t.textContent=s[0];e.textContent=siteClean(i)?'Чисто':started?Math.round(Math.hypot(q[0]-player.x,q[1]-player.z))+' м':'';b.append(t,e);b.onclick=()=>{WORLD.setTarget(q[0],q[1],s[0]);w.hidden=true;notify('Метка поставлена: '+s[0])};return b}));
 const box=w.querySelector('.tags'),add=(k,name,price,color)=>{const own=!k||LIFE.own.includes(k),b=document.createElement('button');b.innerHTML='<i></i><b></b><small></small>';b.querySelector('i').style.background=color;b.querySelector('b').textContent=name;b.querySelector('small').textContent=LIFE.c===k?'Выбран':own?'Есть':price+' ₽';b.className=LIFE.c===k?'on':'';b.disabled=!own&&LIFE.m<price;b.onclick=()=>{if(!own){LIFE.m-=price;LIFE.own.push(k)}LIFE.c=k;lifeKeep();haptic('pick');lifeOpen()};box.append(b)};
 add('','Обычный',0,'#ffe0a6');for(const [k,[n,p,c]] of Object.entries(LIFE_TAGS))add(k,n,p,c);w.hidden=false}
/* the best players in four lists; kept in the database, without it the lists hold those who are in the room */
const TOPS=[['r','Рейтинг',v=>String(v)],['s','Часы работы',v=>topTime(v)],['f','Бои',v=>v+' '+topWord(v)],['w','Гонки',v=>v+' '+topWord(v)]];
function topWord(n){const a=n%10,b=n%100;return a===1&&b!==11?'победа':a>1&&a<5&&(b<12||b>14)?'победы':'побед'}
function topTime(s){const m=Math.floor(s/60),h=Math.floor(m/60);return h?h+' ч '+m%60+' мин':m+' мин'}
function topPut(){const u=netApp?.auth?.().currentUser;if(!u||u.isAnonymous||!NET.name)return;netApp.database().ref('top/'+u.uid).set({n:NET.name,r:LIFE.r,s:Math.round(LIFE.s),f:LIFE.f,w:LIFE.w}).catch(()=>{})}
let topKey='r';
async function topOpen(k=topKey){topKey=k;const w=lifeEl.lifeWin,def=TOPS.find(t=>t[0]===k),mine=REG.acc?.u||'me';w.innerHTML=`<div class="box">${lifeHead(true)}<nav class="kinds">${TOPS.map(t=>`<button data-k="${t[0]}" class="${t[0]===k?'on':''}">${t[1]}</button>`).join('')}</nav><ol class="top"><li><span>Загружаю…</span></li></ol><p></p></div>`;w.hidden=false;
 const all={};for(const p of NET.players.values())if(p.score)all[uidOf(p.id)]={n:p.name,...p.score};let far=false;
 try{const db=netApp?.database();if(db&&!NET_CONFIG.test){const v=await Promise.race([db.ref('top').orderByChild(k).limitToLast(50).get(),new Promise((_,no)=>setTimeout(no,4000))]);v.forEach(s=>{const o=s.val();if(o&&typeof o.n==='string')all[s.key]??=o});far=true}}catch{}
 if(topKey!==k||w.hidden||!w.querySelector('.top'))return;all[mine]={n:NET.name||REG.me?.n||'Ты',r:LIFE.r,s:LIFE.s,f:LIFE.f,w:LIFE.w};
 const list=Object.entries(all).map(([id,o])=>({id,n:nickShow(o.n)||'Player',v:Math.round(+o[k]||0)})).sort((a,b)=>b.v-a.v),row=(o,i)=>{const li=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span'),e=document.createElement('em');b.textContent=i+1;s.textContent=o.n;e.textContent=def[2](o.v);li.append(b,s,e);if(o.id===mine)li.className='me';return li},at=list.findIndex(o=>o.id===mine),L=list.slice(0,20).map(row);if(at>=20)L.push(row(list[at],at));
 w.querySelector('.top').replaceChildren(...L);w.querySelector('.box>p').textContent=(k==='s'?'Время идёт, пока ты с метлой и тачкой и не стоишь без дела. ':k==='f'?'Считаются победы над друзьями и над компьютером. ':k==='w'?'Считаются первые места, с друзьями и с компьютером. ':'')+(far?'':'Здесь те, кто сейчас с тобой в комнате.')}
window.lifeOpen=lifeOpen;window.streetHit=streetHit;lifeEl.lifeWin.onclick=e=>{if(e.target===lifeEl.lifeWin||e.target.closest('[data-x]')){lifeEl.lifeWin.hidden=true;return}const l=e.target.closest('[data-l]')?.dataset.l,k=e.target.closest('[data-k]')?.dataset.k;if(l==='me')lifeOpen();else if(l==='top')topOpen();else if(k)topOpen(k)};lifeEl.lifeChip.onclick=lifeOpen;
/* ---------- rooms with a password, voice, the owner's tools ---------- */
const hex256=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(v=>v.toString(16).padStart(2,'0')).join('');
// Rooms. The common one is "bratva"; a room of the players lives at an address made of its name (o…) or of its name and password (x…),
// so a closed room cannot be found without the password. Who is where is told in the "lobby": one short line per player, gone when he leaves.
const ROOMS={list:[],live:[],stop:null,make:{v:'winter',c:'evening'}};try{ROOMS.list=(JSON.parse(localStorage.getItem('bratva-rooms')||'[]')||[]).filter(r=>r&&/^[xo][0-9a-f]{20}$/.test(r.id)&&typeof r.t==='string').slice(0,8)}catch{}
const roomKeep=()=>{try{localStorage.setItem('bratva-rooms',JSON.stringify(ROOMS.list))}catch{}};
const roomClosed=()=>/^x[0-9a-f]{20}$/.test(NET.room),roomOwn=()=>/^[xo][0-9a-f]{20}$/.test(NET.room),roomCommon=()=>/^bratva(-\d+)?$/.test(NET.room);
const roomId=async(t,p)=>p?'x'+(await hex256('bratva-room|'+t.toLowerCase()+'|'+p)).slice(0,20):'o'+(await hex256('bratva-open|'+t.toLowerCase())).slice(0,20);
window.roomTitle=()=>roomOwn()?ROOMS.list.find(r=>r.id===NET.room)?.t||'Своя комната':roomCommon()?'Общая'+(NET.room==='bratva'?'':' '+NET.room.slice(7)):NET.room;
const SEASONS={summer:'Лето',autumn:'Осень',winter:'Зима'},HOURS={msk:'Московское время',run:'Быстрое время',day:'День',evening:'Вечер',night:'Ночь'};

/* ---- the season and the hour belong to the room: in the common one only the owner of the game changes them ---- */
const COMMON={v:'winter',c:'msk'};
const worldMine=()=>!NET.on||ownerIs()||!roomCommon()&&(!roomOwn()||!!ROOMS.list.find(r=>r.id===NET.room)?.o);window.worldMine=()=>worldMine();
function worldSet(v,c,tell){const was=NET.sea!==undefined&&(NET.sea!==v||NET.clk!==c);phoneCfg.season=NET.sea=v;phoneCfg.clock=NET.clk=c;if(started&&!duel)WORLD.touch();if(tell&&was)notify('В комнате '+SEASONS[v].toLowerCase()+', '+HOURS[c].toLowerCase());airAsk()}
function worldEnter(){NET.solo??={season:phoneCfg.season,clock:phoneCfg.clock};NET.sea=NET.clk=undefined;NET.seaRank=undefined;const r=ROOMS.list.find(q=>q.id===NET.room),l=ROOMS.live.find(q=>q.r===NET.room)||(r&&ROOMS.live.find(q=>q.l&&q.t.toLowerCase()===r.t.toLowerCase())),w=roomCommon()?COMMON:roomOwn()?l&&SEASONS[l.v]&&HOURS[l.c]?l:r?.v?r:COMMON:NET.solo&&{v:NET.solo.season,c:NET.solo.clock};worldSet(w.v,w.c)}
function worldLeave(){NET.worldOff?.();NET.worldOff=null;NET.worldFixed=false;const s=NET.solo;if(!s)return;NET.solo=null;NET.sea=NET.clk=undefined;phoneCfg.season=s.season;phoneCfg.clock=s.clock;WORLD.weather(null);if(!duel)WORLD.touch()}
function worldGot(m){const c=HOURS[m.c]?m.c:phoneCfg.clock;if(NET.worldFixed&&roomCommon()||!SEASONS[m.v]||!(+m.r>(NET.seaRank??=-Date.now())))return;NET.seaRank=Math.min(+m.r,Date.now()+6e4);if(phoneCfg.season!==m.v||phoneCfg.clock!==c)worldSet(m.v,c,true)}
function worldStep(){   // somebody has moved the switches in the settings
 if(phoneCfg.season===NET.sea&&phoneCfg.clock===NET.clk)return;if(NET.sea!==undefined&&!worldMine()){phoneCfg.season=NET.sea;phoneCfg.clock=NET.clk;WORLD.touch();notify(roomCommon()?'В общей комнате это меняет только администратор':'Это меняет тот, кто создал комнату');return}
 NET.sea=phoneCfg.season;NET.clk=phoneCfg.clock;NET.seaRank=Date.now();for(const id of NET.players.keys())NET.bus?.send(id,{k:'sea',v:NET.sea,c:NET.clk,r:NET.seaRank});const r=ROOMS.list.find(q=>q.id===NET.room);if(r){r.v=NET.sea;r.c=NET.clk;roomKeep()}lobbySay();airAsk();
 if(roomCommon()&&ownerIs()&&!NET_CONFIG.test)netApp?.database().ref('world').set({v:NET.sea,c:NET.clk}).catch(()=>{})}
// what the owner has chosen for the common room is kept in the database, also when nobody is there
function worldDb(){if(!roomCommon()||NET_CONFIG.test)return;const r=netApp.database().ref('world'),f=s=>{const o=s.val();if(!o){NET.worldFixed=true;return}if(!SEASONS[o.v]||!HOURS[o.c])return;NET.worldFixed=true;if(o.v!==phoneCfg.season||o.c!==phoneCfg.clock)worldSet(o.v,o.c,true)};r.on('value',f,()=>{});NET.worldOff=()=>r.off('value',f)}
// the weather of Moscow for the common room: snow falls when it falls there. No answer means light snow, as always
let airAt=0;async function airAsk(){if(!NET.on&&!NET.busy||!roomCommon()||phoneCfg.season!=='winter'||NET_CONFIG.test){WORLD.weather(null);return}if(Date.now()-airAt<9e5&&WORLD.air)return;airAt=Date.now();try{const o=(await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=55.75&longitude=37.62&current=snowfall,weather_code,cloud_cover')).json()).current,k=+o.weather_code,snow=k>=71&&k<=77||k===85||k===86;if(roomCommon()&&phoneCfg.season==='winter')WORLD.weather({cloud:Math.max(0,Math.min(1,+o.cloud_cover/100||0)),snow:snow?Math.min(1,.25+(+o.snowfall||0)):0})}catch{}}
setInterval(()=>{if(NET.on)airAsk()},3e5);

/* ---- the lobby ---- */
const lobbyRef=()=>netApp.database().ref('rooms/lobby/s');let lobbyMine=null,lobbyTimer=0;
function lobbySay(){if(!lobbyMine)return;const r=ROOMS.list.find(q=>q.id===NET.room);lobbyMine.set(JSON.stringify({t:roomTitle(),r:roomClosed()?'':NET.room,l:roomClosed()?1:0,v:NET.sea,c:NET.clk,u:Date.now(),o:r?.o?1:0})).catch(()=>{})}
function lobbyPut(){lobbyOff();if(!roomOwn()&&!roomCommon())return;lobbyMine=lobbyRef().child(NET.bus.id);lobbyMine.onDisconnect().remove();lobbySay();lobbyTimer=setInterval(lobbySay,25000)}
function lobbyOff(){clearInterval(lobbyTimer);if(!lobbyMine)return;lobbyMine.onDisconnect().cancel();lobbyMine.remove().catch(()=>{});lobbyMine=null}
function lobbyRead(v){const by=new Map();for(const line of Object.values(v||{})){let o;try{o=JSON.parse(line)}catch{continue}if(!o||typeof o.t!=='string'||Date.now()-o.u>12e4)continue;const t=netTidy(o.t,20),r=/^o[0-9a-f]{20}$|^bratva(-\d+)?$/.test(o.r)?o.r:'';if(!t||!r&&!o.l||nickRude(t))continue;const k=r||'x|'+t.toLowerCase(),q=by.get(k);if(!q)by.set(k,{t,r,l:r?0:1,v:o.v,c:o.c,n:1,u:o.o?1:0});else{q.n++;if(o.o&&!q.u){q.v=o.v;q.c=o.c;q.u=1}}}return[...by.values()].sort((a,b)=>b.n-a.n||a.t.localeCompare(b.t))}
async function lobbyWatch(on){ROOMS.stop?.();ROOMS.stop=null;try{await netLogin();const r=lobbyRef(),f=s=>{ROOMS.live=lobbyRead(s.val());on()};r.on('value',f,()=>on(true));ROOMS.stop=()=>r.off('value',f)}catch{on(true)}}

/* ---- the window ---- */
const roomBox=document.createElement('section');roomBox.id='rooms';roomBox.className='win';roomBox.hidden=true;document.body.append(roomBox);
{const q=new URLSearchParams(location.search).get('closed');if(q)ROOMS.want=netTidy(q,20)}
const roomHide=()=>{roomBox.hidden=true;ROOMS.stop?.();ROOMS.stop=null},roomWord=n=>n+' '+(n%10===1&&n%100!==11?'игрок':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'игрока':'игроков');
function roomOpen(tab='list',o={}){
 if(NET.busy||duel)return;keys.clear();const make=tab==='new',ask=tab==='pass',M=ROOMS.make;
 roomBox.innerHTML=`<div class="box"><header><b></b><button data-x class="main">${tab==='list'?'Закрыть':'Назад'}</button></header>`+(tab==='list'?`<div class="rows"><button data-r="common" class="big"><b>Общая комната</b><small></small></button><button data-r="new" class="big"><b>Создать комнату</b><small>С паролем или открытую для всех</small></button></div><h3>Комнаты игроков</h3><div class="live"><p>Загружаю список…</p></div>`
  :`<form autocomplete="off">${make?'<div class="two"><label><span>Название</span><input name="t" maxlength="20" placeholder="Например, Наш двор"></label><label><span>Пароль из цифр, можно без него</span><input name="p" maxlength="8" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="Войдёт любой"></label></div><div class="field"><span>Время года</span><div class="pick" data-p="v"></div></div><div class="field"><span>Время</span><div class="pick" data-p="c"></div></div>':'<label><span>Пароль</span><input name="p" maxlength="8" inputmode="numeric" pattern="[0-9]*" autocomplete="off"></label>'}<p class="bad" role="alert"></p><button class="main big">${make?'Создать и войти':'Войти'}</button></form>`)+'</div>';
 roomBox.querySelector('header b').textContent=make?'Новая комната':ask?o.t:'Играть по сети';const f=roomBox.querySelector('form');roomBox.hidden=false;
 if(f){const bad=t=>f.querySelector('.bad').textContent=t;bad(o.bad||'');f.p.oninput=()=>{const v=f.p.value.replace(/\D/g,'');if(v!==f.p.value)f.p.value=v};
  if(make)for(const [k,set] of [['v',SEASONS],['c',HOURS]]){const row=f.querySelector('[data-p='+k+']');for(const [id,t] of Object.entries(set)){const b=document.createElement('button');b.type='button';b.textContent=t.replace(' время','');b.className=M[k]===id?'on':'';b.onclick=()=>{M[k]=id;for(const q of row.children)q.className=q===b?'on':''};row.append(b)}}
  f.onsubmit=async e=>{e.preventDefault();const t=make?netTidy(f.t.value,20).replace(/\s+/g,' '):o.t,p=f.p.value.replace(/\D/g,'');if(t.length<2){bad('Напиши название');return}if(make&&nickRude(t)){bad('Такое название нельзя. Придумай другое');return}if(make&&(ROOMS.live.some(r=>r.t.toLowerCase()===t.toLowerCase())||/^общая/i.test(t))){bad('Комната с таким названием уже есть');return}if((ask||p)&&p.length<4){bad('В пароле должно быть от 4 до 8 цифр');return}
   document.activeElement?.blur();const id=await roomId(t,p),r={id,t,...(make?{o:1,v:M.v,c:M.c}:{})};ROOMS.list=[r,...ROOMS.list.filter(q=>q.id!==id)].slice(0,8);roomKeep();ROOMS.want='';ROOMS.fresh=make?'new':'in';roomGo(id)};if(!PHONE)(make?f.t:f.p).focus();return}
 const draw=fail=>{if(roomBox.hidden||!roomBox.querySelector('.live'))return;const n=ROOMS.live.filter(r=>/^bratva/.test(r.r)).reduce((a,r)=>a+r.n,0);roomBox.querySelector('[data-r=common] small').textContent=n?'Сейчас там '+roomWord(n):'Все игроки вместе';const box=roomBox.querySelector('.live'),L=ROOMS.live.filter(r=>!/^bratva/.test(r.r)),say=t=>{const p=document.createElement('p');p.textContent=t;box.replaceChildren(p)};
  if(fail){say('Список не загрузился. Проверь интернет и открой окно ещё раз.');return}if(!L.length){say('Пока ни одной. Создай первую.');return}
  box.replaceChildren(...L.map(r=>{const b=document.createElement('button'),t=document.createElement('b'),s=document.createElement('small'),i=document.createElement('i'),known=r.l&&ROOMS.list.find(q=>q.id[0]==='x'&&q.t.toLowerCase()===r.t.toLowerCase());t.textContent=r.t;s.textContent=roomWord(r.n)+' · '+(SEASONS[r.v]||'')+' · '+(HOURS[r.c]||'').replace(' время','');i.textContent=r.l?'С паролем':'Открытая';i.className=r.l?'shut':'';b.append(t,s,i);
   b.onclick=()=>{if(!r.l){ROOMS.list=[{id:r.r,t:r.t,...(ROOMS.list.find(q=>q.id===r.r)||{})},...ROOMS.list.filter(q=>q.id!==r.r)].slice(0,8);roomKeep();roomGo(r.r)}else if(known){ROOMS.fresh='in';roomGo(known.id)}else roomOpen('pass',{t:r.t})};return b}));
  if(ROOMS.want){const r=L.find(q=>q.t.toLowerCase()===ROOMS.want.toLowerCase());if(r){ROOMS.want='';box.children[L.indexOf(r)].click()}}};
 lobbyWatch(draw)}
roomBox.onclick=e=>{if(e.target===roomBox){roomHide();return}const b=e.target.closest('button');if(!b)return;if('x'in b.dataset){if(roomBox.querySelector('form'))roomOpen();else roomHide();return}const k=b.dataset.r;if(k==='common')roomGo('bratva');else if(k)roomOpen(k)};
async function roomGo(id){
 roomHide();if(NET.on&&NET.room===id){if(!started)openPick();return}const back=NET.on;if(back)netStop();NET.room=id;if(started)notify('Подключаюсь…');await netStart();
 if(!NET.on){if(started)notify($('netBtn').textContent);return}const n=NET.bus.found,t=roomTitle();
 if(roomClosed()&&ROOMS.fresh==='in'&&!n){   // nobody there: the password does not fit
  ROOMS.fresh='';ROOMS.list=ROOMS.list.filter(r=>r.id!==id||r.o);roomKeep();netStop();NET.room='bratva';if(choosing)$('cancelPick').click();roomOpen('pass',{t,bad:'Пароль не подошёл, или из комнаты уже все вышли'});return}
 if(!roomCommon())notify('Комната «'+t+'»'+(n?': '+roomWord(n+1):''));ROOMS.fresh=''}
for(const n of ['keydown','keyup'])roomBox.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')roomHide()});
$('netBtn').onclick=()=>{if(!regIn()||!NET.name){regOpen(()=>roomOpen());return}if(heroNeeded())return;if(!roomCommon()&&!roomOwn()&&!NET.on&&new URLSearchParams(location.search).get('room'))netStart();else roomOpen()};
$('netJoin').onclick=()=>{if(!NET.on&&!duel)roomOpen()};

/* ---- voice ----
   Straight from phone to phone where that is possible (WebRTC). Where it is not (two mobile networks, for example), or where the
   straight way turns out to be silent, small packets go the same way as the letters of the game: 12 kHz, 4 bits a sample.
   Who gets my voice is decided here, at the speaker: those who stand near, everybody in a room with a password, or only the one I am calling. */
const VOICE={on:false,track:null,stream:null,mute:new Set(),busy:false,call:null,ask:null,wait:null,level:0,ctx:null,hold:false,had:false,since:0};window.VOICE=VOICE;try{for(const u of JSON.parse(localStorage.getItem('bratva-mute')||'[]'))VOICE.mute.add(u)}catch{}
const VO_RATE=12000,VO_PACK=2400,VO_FAR=46,VO_TALK=.007;
const uidOf=id=>id.slice(0,id.lastIndexOf('_'));
const micBtn=document.createElement('button');micBtn.id='micBtn';micBtn.setAttribute('aria-label','Микрофон');micBtn.title='Микрофон · Y';
function voiceLook(){micBtn.classList.toggle('on',VOICE.on);document.body.classList.toggle('talking',VOICE.on);if(!VOICE.on)document.body.style.setProperty('--lv',0)}
const voCtx=()=>{try{VOICE.ctx??=new (window.AudioContext||webkitAudioContext)();if(VOICE.ctx.state!=='running')VOICE.ctx.resume().catch(()=>{})}catch{}return VOICE.ctx};
for(const n of ['pointerup','keydown','touchend'])addEventListener(n,()=>{if(NET.on)voCtx()},{passive:true,capture:true});

// 4 bits a sample (IMA ADPCM): small, and every browser can do it
const VO_STEP=Array.from({length:89},(_,i)=>Math.min(32767,Math.round(7*1.1**i))),VO_MOVE=[-1,-1,-1,-1,2,4,6,8];
function voPack(pcm,s){const out=new Uint8Array(pcm.length>>1);let p=s.p,i=s.i;for(let n=0;n<pcm.length;n++){const v=Math.max(-32768,Math.min(32767,pcm[n]*32767)),st=VO_STEP[i];let d=v-p,c=0;if(d<0){c=8;d=-d}let q=st>>3;if(d>=st){c|=4;d-=st;q+=st}if(d>=st>>1){c|=2;d-=st>>1;q+=st>>1}if(d>=st>>2){c|=1;q+=st>>2}p=Math.max(-32768,Math.min(32767,c&8?p-q:p+q));i=Math.max(0,Math.min(88,i+VO_MOVE[c&7]));out[n>>1]|=n&1?c<<4:c}s.p=p;s.i=i;return out}
function voOpen(bytes,p,i){const out=new Float32Array(bytes.length*2);for(let n=0;n<out.length;n++){const c=n&1?bytes[n>>1]>>4:bytes[n>>1]&15,st=VO_STEP[i];let q=st>>3;if(c&4)q+=st;if(c&2)q+=st>>1;if(c&1)q+=st>>2;p=Math.max(-32768,Math.min(32767,c&8?p-q:p+q));i=Math.max(0,Math.min(88,i+VO_MOVE[c&7]));out[n]=p/32768}return out}

/* the microphone: it is listened to by the game itself, so a silent one is noticed at once */
const MIC={src:null,node:null,buf:new Float32Array(VO_PACK),n:0,rest:0,sum:0,cnt:0,peak:0,since:0,said:false,hush:0,enc:{p:0,i:0},seq:0,tries:0};
function micListen(){
 const c=voCtx();if(!c)return;micQuiet();const src=MIC.src=c.createMediaStreamSource(VOICE.stream),node=MIC.node=c.createScriptProcessor(2048,1,1),none=c.createGain();none.gain.value=0;src.connect(node);node.connect(none);none.connect(c.destination);
 Object.assign(MIC,{n:0,rest:0,sum:0,cnt:0,peak:0,since:performance.now(),said:false,hush:0});const step=c.sampleRate/VO_RATE;
 node.onaudioprocess=e=>{const a=e.inputBuffer.getChannelData(0);let s=0;for(let i=0;i<a.length;i++)s+=a[i]*a[i];const l=Math.sqrt(s/a.length);VOICE.level=Math.max(l,VOICE.level*.8);MIC.peak=Math.max(MIC.peak,l);if(l>VO_TALK){MIC.hush=performance.now()+700;VOICE.spoke??=performance.now()}
  // every step samples become one: their mean is a simple filter against hiss
  for(let i=0;i<a.length;i++){MIC.sum+=a[i];MIC.cnt++;MIC.rest++;if(MIC.rest>=step){MIC.rest-=step;MIC.buf[MIC.n++]=MIC.sum/MIC.cnt;MIC.sum=MIC.cnt=0;if(MIC.n===VO_PACK){MIC.n=0;micSend()}}}};
}
function micQuiet(){try{MIC.node&&(MIC.node.onaudioprocess=null);MIC.src?.disconnect();MIC.node?.disconnect()}catch{}MIC.src=MIC.node=null;VOICE.level=0;VOICE.spoke=undefined}
function micSend(){if(!NET.on||VOICE.hold||performance.now()>MIC.hush)return;const to=[...NET.players.values()].filter(p=>p.sending&&p.relay);if(!to.length)return;const {p,i}=MIC.enc,b=voPack(MIC.buf,MIC.enc);let s='';for(const v of b)s+=String.fromCharCode(v);const m={k:'vo',s:++MIC.seq,p,i,d:btoa(s)};for(const q of to)NET.bus.send(q.id,m)}
const micWhy=e=>/NotAllowed|Security|Permission/.test(e?.name)?(regApp&&!regDesk?'Микрофон запрещён. Настройки телефона → Приложения → Братва → Разрешения → Микрофон':'Микрофон запрещён. Нажми на значок слева от адреса сайта и разреши микрофон'):/NotReadable|Abort/.test(e?.name)?'Микрофон занят другим приложением. Закрой звонок или запись и нажми ещё раз':/NotFound|Overconstrained/.test(e?.name)?'Микрофон не найден':'Микрофон не включился. Нажми ещё раз';
async function micTake(plain){
 VOICE.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});const media=navigator.mediaDevices;if(!media?.getUserMedia)throw{name:'NotFoundError'};
 let s;try{s=await media.getUserMedia({audio:plain?true:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})}catch(e){if(plain||/NotAllowed|Security/.test(e?.name))throw e;s=await media.getUserMedia({audio:true})}
 VOICE.stream=s;VOICE.track=s.getAudioTracks()[0];VOICE.track.enabled=!VOICE.hold;VOICE.track.onended=()=>{if(VOICE.on){voiceToggle(false);notify('Телефон забрал микрофон. Включи его ещё раз')}};micListen();
 for(const p of NET.players.values())if(p.sending)NET.bus?.voiceTo(p.id,VOICE.track)}
async function voiceToggle(on=!VOICE.on){
 if(VOICE.busy)return false;if(!on){if(VOICE.call||VOICE.wait)callEnd(true);micQuiet();VOICE.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});VOICE.stream=VOICE.track=null;for(const p of NET.players.values()){p.sending=false;NET.bus?.voiceTo(p.id,null)}if(VOICE.on){VOICE.on=false;if(!VOICE.quiet)notify('Микрофон выключен')}voiceLook();return false}
 if(!NET.on){notify('Голосовой чат работает в игре по сети');return false}VOICE.busy=true;voCtx();
 try{await micTake();VOICE.on=true;MIC.tries=0;for(const p of NET.players.values()){p.heard=0;p.told=false}haptic('good');if(!VOICE.call&&!VOICE.wait)notify(roomClosed()?'Микрофон включён. Тебя слышит вся комната':'Микрофон включён. Тебя слышат те, кто рядом')}
 catch(e){notify(micWhy(e));VOICE.on=false}
 VOICE.busy=false;voiceLook();return VOICE.on}
const micPress=()=>{if(VOICE.call&&VOICE.on)callHold(!VOICE.hold);else voiceToggle()};micBtn.onclick=()=>{micPress();PHONE||renderer.domElement.focus()};window.voiceToggle=voiceToggle;
addEventListener('keydown',e=>{if(e.code==='KeyY'&&!e.repeat&&NET.on&&started&&!choosing&&!/INPUT/.test(e.target.tagName)){e.preventDefault();micPress()}});
// the question of the phone about the microphone hides the page for a moment: that is not leaving
document.addEventListener('visibilitychange',()=>{if(document.hidden)setTimeout(()=>{if(document.hidden&&VOICE.on&&!VOICE.call&&!VOICE.wait)voiceToggle(false)},1500)});
// each time it is switched on: is there any sound at all, and does it reach anybody
function micCheck(now){
 if(VOICE.hold){MIC.since=now;document.body.style.setProperty('--lv',0);return}
 document.body.style.setProperty('--lv',Math.min(1,VOICE.level*9).toFixed(2));
 if(!MIC.said&&VOICE.spoke){MIC.said=true;if(!VOICE.call&&!VOICE.wait)notify('Микрофон работает, голос слышно')}
 if(!MIC.said&&now-MIC.since>3500&&MIC.peak<.0004){   // not even noise: the phone gives an empty sound
  if(MIC.tries++<1){MIC.since=now;micTake(true).catch(e=>{notify(micWhy(e));voiceToggle(false)})}else{MIC.said=true;notify('Микрофон включён, но молчит. Проверь, не отключён ли он в телефоне и не занят ли звонком')}}
}

/* hearing */
function voiceCame(id,receiver){const p=NET.players.get(id);if(!p)return;p.ear?.pause?.();const a=p.ear=new Audio();a.autoplay=true;a.playsInline=true;a.srcObject=new MediaStream([receiver.track]);p.hear=receiver;a.volume=0;a.play().catch(()=>{})}
function voiceGone(p){if(p.ear){p.ear.pause();p.ear.srcObject=null;p.ear=null}p.hear=null;try{p.vg?.disconnect()}catch{}p.vg=null;if(VOICE.call===p.id||VOICE.wait?.id===p.id||VOICE.ask?.id===p.id){notify(p.name+' вышел');callEnd(false)}}
function voiceGot(p,m){   // a packet that came like a letter
 if(typeof m.d!=='string'||m.d.length>2000||!(m.s>(p.vs||0)||m.s<(p.vs||0)-40))return;p.vs=m.s;const c=voCtx();if(!c)return;let s;try{s=atob(m.d)}catch{return}const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
 const pcm=voOpen(b,netNum(m.p|0,-32768,32767),netNum(m.i|0,0,88)),buf=c.createBuffer(1,pcm.length,VO_RATE);buf.copyToChannel(pcm,0);let l=0;for(const v of pcm)l+=v*v;p.packLevel=Math.sqrt(l/pcm.length);p.packAt=performance.now();
 if(!p.vg){p.vg=c.createGain();p.vg.gain.value=voiceVolume(p);p.vg.connect(c.destination)}const now=c.currentTime;if(!(p.vt>now+.02)||p.vt>now+1.2)p.vt=now+.22;const q=c.createBufferSource();q.buffer=buf;q.connect(p.vg);q.start(p.vt);p.vt+=buf.duration}
// where he really is by his last word: a far figure is not moved in the picture any more
const voiceDist=p=>{const b=p.buf?.at?.(-1),x=b?b[1]:p.x,z=b?b[2]:p.z;return Number.isFinite(x)&&Number.isFinite(z)?Math.hypot(x-player.x,z-player.z):1e9},voiceTight=p=>roomClosed()||duel?.net?.peer===p.id||mechRace&&p.busy===4||mech.riding?.id===p.id||netSeat(p)?.id===NET.bus?.id;
function voiceVolume(p){if(VOICE.mute.has(uidOf(p.id)))return 0;if(VOICE.call===p.id||voiceTight(p))return 1;const n=Math.max(0,Math.min(1,1-(voiceDist(p)-6)/(VO_FAR-6)));return n*n*(VOICE.call?.4:1)}
const voiceWant=p=>VOICE.on&&!VOICE.wait&&(VOICE.call?p.id===VOICE.call:voiceTight(p)||voiceDist(p)<VO_FAR+4);
let voiceWait=0,voiceTex=null,telTex=null;
function voiceStep(dt){
 if(!NET.on){if(VOICE.on)voiceToggle(false);if(VOICE.call||VOICE.ask||VOICE.wait)callEnd(false);return}if((voiceWait-=dt)>0)return;voiceWait=.12;const now=performance.now();
 if(VOICE.on)micCheck(now);callStep(now);
 for(const p of NET.players.values()){
  const want=voiceWant(p);if(want!==!!p.sending){p.sending=want;p.sentAt=now;NET.bus.voiceTo(p.id,want?VOICE.track:null)}
  // no straight way, or he has not heard me for five seconds of talking: the packets
  if(want){if(VOICE.spoke&&now<MIC.hush){p.talk=(p.talk||0)+.12;if(now-(p.heard||0)<6000)p.talk=0}const far=!NET.bus.isDirect(p.id);if(far)p.relay=true;else if(!p.relay&&p.talk>5)p.relay=true;else if(p.relay&&!far&&p.heard&&p.way==='rtc')p.relay=false}else p.talk=0;
  const v=voiceVolume(p),packs=now-(p.packAt||-1e9)<900;if(p.vg&&Math.abs(p.vg.gain.value-v)>.01)p.vg.gain.value=v;
  let loud=packs?p.packLevel||0:0;if(p.ear){const w=packs?0:v;if(Math.abs(p.ear.volume-w)>.01)p.ear.volume=w;p.ear.muted=w<.01;if(p.ear.paused&&w>0)p.ear.play().catch(()=>{});const l=p.hear.getSynchronizationSources?.()[0];if(!packs&&l&&performance.timeOrigin+now-l.timestamp<400)loud=l.audioLevel||0}
  p.lv=Math.max(loud,(p.lv||0)*.7);if(loud>.012){p.loud=now;if(v>.01&&now-(p.toldAt||-1e9)>3000&&(packs||p.ear&&!p.ear.paused)){p.toldAt=now;NET.bus.send(p.id,{k:'heard',w:packs?'pack':'rtc'})}}
  const show=v>.01&&now-(p.loud||-1e9)<420;
  if(show&&!p.mic&&p.root){voiceTex??=tex(96,96,g=>{g.fillStyle='#b5342c';g.beginPath();g.arc(48,48,44,0,7);g.fill();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=6;g.lineCap='round';g.beginPath();g.roundRect(38,20,20,34,10);g.fill();g.beginPath();g.arc(48,46,19,.15,Math.PI-.15);g.moveTo(48,66);g.lineTo(48,76);g.stroke()});p.mic=new T.Sprite(new T.SpriteMaterial({map:voiceTex,transparent:true,depthWrite:false}));p.mic.scale.set(.24,.24,1);p.mic.position.y=2.44;p.root.add(p.mic)}if(p.mic)p.mic.visible=show&&!p.bubble&&!p.tel?.visible;
  // everybody sees who is on the phone
  const tel=now-(p.telAt||-1e9)<16000;if(tel&&!p.tel&&p.root){telTex??=tex(96,96,g=>{g.fillStyle='#2f8f4e';g.beginPath();g.arc(48,48,44,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';g.beginPath();g.arc(66,30,42,Math.PI*.62,Math.PI*.98);g.stroke();g.lineWidth=17;g.beginPath();g.moveTo(26,32);g.lineTo(34,27);g.moveTo(58,72);g.lineTo(66,66);g.stroke()});p.tel=new T.Sprite(new T.SpriteMaterial({map:telTex,transparent:true,depthWrite:false}));p.tel.scale.set(.27,.27,1);p.tel.position.y=2.44;p.root.add(p.tel)}if(p.tel)p.tel.visible=tel&&!p.bubble}}
function voiceHeard(p,m){p.heard=performance.now();p.way=m.w==='pack'?'pack':'rtc';p.talk=0;if(!p.told&&VOICE.on&&p.sending){p.told=true;if(VOICE.call!==p.id)notify(p.name+' тебя слышит')}}

/* a private talk: the plate always tells what is going on now, with the time, both voices and the reason when something is wrong */
const callEl=document.createElement('div');callEl.id='call';callEl.hidden=true;callEl.innerHTML='<i class="who"></i><div><b></b><small></small></div><i class="lv me" title="Твой голос"><u></u><u></u><u></u></i><i class="lv him"><u></u><u></u><u></u></i><button data-a="yes"></button><button data-a="mute"></button><button data-a="end"></button>';document.body.append(callEl);
const callBt=k=>callEl.querySelector('[data-a='+k+']');uiIcon(callBt('yes'),'phone','Ответить');uiIcon(callBt('end'),'hang','Закончить');uiIcon(callBt('mute'),'mic','Выключить свой микрофон');
// quiet tones: he is called, I am waiting, we are joined, it is over
function callTone(kind){const c=voCtx();if(!c)return;const t0=c.currentTime+.02;for(const [f,t,l,v] of {in:[[660,0,.16,.11],[880,.2,.16,.11],[660,.4,.16,.11],[880,.6,.2,.11]],wait:[[425,0,.9,.05]],yes:[[520,0,.09,.09],[780,.1,.16,.09]],end:[[520,0,.1,.08],[390,.12,.18,.08]]}[kind]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(v,t0+t+.02);g.gain.setValueAtTime(v,t0+t+l-.04);g.gain.linearRampToValueAtTime(0,t0+t+l);o.connect(g).connect(c.destination);o.start(t0+t);o.stop(t0+t+l+.02)}}
const callId=()=>VOICE.call||VOICE.wait?.id||VOICE.ask?.id,callClock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function callNote(p,now){
 if(VOICE.ask)return'Звонит тебе лично';
 if(VOICE.wait)return VOICE.busy||!VOICE.on?'Включаю микрофон':VOICE.wait.rang?'Звонит, жду ответа':'Вызываю';
 if(VOICE.hold&&!VOICE.busy)return'Ты без микрофона';if(VOICE.busy||!VOICE.on)return'Включаю микрофон';if(p.hold)return'Без микрофона';
 if(now-(p.loud||-1e9)<600)return'Говорит';if((p.talk||0)>3.5)return'Налаживаю связь';if(now<MIC.hush&&now-(p.heard||-1e9)<5000)return'Тебя слышно';
 return p.heard>VOICE.since||p.loud>VOICE.since?'На связи':'Соединяю голос'}
function callDraw(now=performance.now()){const p=NET.players.get(callId());if(!p)return;const q=callEl.querySelector('small'),t=(VOICE.call?callClock(now-VOICE.since)+' · ':VOICE.wait?callClock(now-VOICE.wait.from)+' · ':'')+callNote(p,now);if(q.textContent!==t)q.textContent=t;
 callEl.style.setProperty('--me',VOICE.hold?0:Math.min(1,VOICE.level*9).toFixed(2));callEl.style.setProperty('--him',now-(p.loud||-1e9)<500?Math.min(1,.25+(p.lv||0)*6).toFixed(2):0);callEl.classList.toggle('hears',now-(p.loud||-1e9)<600)}
let callOn=false;
function callLook(){const id=callId(),p=NET.players.get(id);callEl.hidden=!p;document.body.classList.toggle('calling',!!p);callEl.className=VOICE.call?'live':VOICE.wait?'wait':'ask';
 if(!!VOICE.call!==callOn){callOn=!!VOICE.call;try{musicBox.volume()}catch{}callTell()}
 if(p){callEl.querySelector('b').textContent=p.name;const u=portraitUrl?.[p.hero]||$('disc').querySelectorAll('img')[p.hero]?.src;callEl.querySelector('.who').style.backgroundImage=u?'url('+u+')':'';callBt('yes').hidden=!VOICE.ask;callBt('mute').hidden=!VOICE.call;const m=callBt('mute');uiIcon(m,VOICE.hold?'mute':'mic',VOICE.hold?'Включить свой микрофон':'Выключить свой микрофон');m.classList.toggle('off',VOICE.hold);callDraw()}
 if(NET.on&&!netEl.netPanel.hidden)netPanel()}
const callTell=()=>{if(NET.on)for(const id of NET.players.keys())NET.bus.send(id,{k:'tel',v:VOICE.call?1:0})};
function callJoin(id){VOICE.ask=VOICE.wait=null;VOICE.call=id;VOICE.since=performance.now();VOICE.hold=false;if(VOICE.track)VOICE.track.enabled=true;const p=NET.players.get(id);if(p){p.hold=false;p.talk=0;p.heard=0;p.loud=0}for(const q of NET.players.values())q.told=false;haptic('good');callTone('yes');callLook()}
async function callStart(id){
 const p=NET.players.get(id);if(!p)return;if(VOICE.call===id||VOICE.wait?.id===id){callEnd(true);return}if(VOICE.ask?.id===id){callYes();return}if(VOICE.call||VOICE.wait||VOICE.ask){notify('Сначала закончи этот разговор');return}
 const now=performance.now();VOICE.had=VOICE.on;VOICE.hold=false;VOICE.wait={id,from:now,until:now+40000,sent:now};voCtx();callLook();NET.bus.send(id,{k:'call'});   // it rings there at once, while the microphone is still being switched on here
 if(!VOICE.on&&!await voiceToggle(true)){if(VOICE.call===id||VOICE.wait?.id===id)callEnd(true)}else callLook()}
async function callYes(){const id=VOICE.ask?.id;if(!NET.players.has(id))return;VOICE.had=VOICE.on;callJoin(id);NET.bus.send(id,{k:'callyes'});if(!VOICE.on&&!await voiceToggle(true)&&VOICE.call===id)callHold(true)}
// without a microphone one may still listen
function callHold(v){VOICE.hold=v;if(VOICE.track)VOICE.track.enabled=!v;MIC.hush=0;if(VOICE.call)NET.bus?.send(VOICE.call,{k:'callhold',v:v?1:0});callLook()}
function callEnd(tell){const id=callId(),was=VOICE.call||VOICE.wait,talk=VOICE.call;VOICE.call=VOICE.wait=VOICE.ask=null;VOICE.hold=false;if(VOICE.track)VOICE.track.enabled=true;if(tell&&id)NET.bus?.send(id,{k:'callend'});if(was)callTone('end');if(talk)notify('Разговор окончен · '+callClock(performance.now()-VOICE.since));callLook();if(was&&VOICE.on&&!VOICE.had){VOICE.quiet=true;voiceToggle(false);VOICE.quiet=false}}
function callGot(p,m){
 if(m.k==='tel'){p.telAt=m.v?performance.now():-1e9;if(!netEl.netPanel.hidden)netPanel();return}
 if(m.k==='callring'){if(VOICE.wait?.id===p.id){VOICE.wait.rang=true;callDraw()}return}
 if(m.k==='callhold'){if(VOICE.call===p.id){p.hold=!!m.v;callDraw()}return}
 if(m.k==='call'){if(VOICE.wait?.id===p.id){callJoin(p.id);NET.bus.send(p.id,{k:'callyes'});return}if(VOICE.call===p.id){NET.bus.send(p.id,{k:'callyes'});return}
  if(VOICE.ask?.id===p.id){NET.bus.send(p.id,{k:'callring'});return}   // the same call once more: letters may get lost
  if(VOICE.call||VOICE.wait||VOICE.ask||VOICE.mute.has(uidOf(p.id))||!started||choosing||duel){NET.bus.send(p.id,{k:'callend',busy:VOICE.call?2:1});return}VOICE.ask={id:p.id,until:performance.now()+41000};haptic('call');NET.bus.send(p.id,{k:'callring'});callLook()}
 else if(m.k==='callyes'){if(VOICE.wait?.id!==p.id){if(VOICE.call!==p.id)NET.bus.send(p.id,{k:'callend'});return}callJoin(p.id)}
 else if(callId()===p.id){if(!VOICE.call)notify(m.busy===2?p.name+' уже разговаривает':m.busy?p.name+' сейчас занят':VOICE.wait?p.name+' не ответил':p.name+' больше не звонит');callEnd(false)}}
let callNext=0,telNext=0;
function callStep(now){const a=VOICE.ask||VOICE.wait;if(a&&now>a.until){if(VOICE.wait)notify('Нет ответа');callEnd(true);return}
 if(VOICE.wait&&!VOICE.wait.rang&&now-VOICE.wait.sent>4000){VOICE.wait.sent=now;NET.bus.send(VOICE.wait.id,{k:'call'})}
 if(a&&now>callNext){callNext=now+(VOICE.ask?2600:3400);callTone(VOICE.ask?'in':'wait');if(VOICE.ask)haptic('call')}
 if(VOICE.call&&now>telNext){telNext=now+6000;callTell()}if(callId())callDraw(now)}
callEl.onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(a==='yes')callYes();else if(a==='end')callEnd(true);else if(a==='mute'){if(!VOICE.on&&!VOICE.busy)voiceToggle(true).then(v=>{if(v&&VOICE.call)callHold(false)});else callHold(!VOICE.hold)}};
const callRow=p=>{const b=document.createElement('button'),on=VOICE.call===p.id||VOICE.wait?.id===p.id;uiIcon(b,on?'hang':'phone',on?'Закончить разговор':VOICE.ask?.id===p.id?'Ответить':'Позвонить');if(on)b.classList.add('red');b.onclick=()=>{if(!on){netEl.netPanel.hidden=true;document.body.classList.remove('netpanel')}callStart(p.id)};return b};
function voiceRow(p){const b=document.createElement('button'),u=uidOf(p.id),set=()=>uiIcon(b,VOICE.mute.has(u)?'mute':'sound',VOICE.mute.has(u)?'Вернуть голос':'Заглушить голос');set();b.onclick=()=>{VOICE.mute.has(u)?VOICE.mute.delete(u):VOICE.mute.add(u);try{localStorage.setItem('bratva-mute',JSON.stringify([...VOICE.mute].slice(-60)))}catch{}set()};return b}

/* ---- the owner: who played, bans, new nicknames. The database gives these lists to his account only ---- */
const OWNER={ip:'',ban:null,off:null,mail:{},asked:0,open:''};window.OWNER=OWNER;
const mailKey=m=>String(m).trim().toLowerCase().replaceAll('.',',');
// the owner sees the address of a player right in the list of players
function ownerMails(){if(!ownerIs()||!NET.on||NET_CONFIG.test&&!OWNER.test)return;const no=[...NET.players.keys()].some(id=>!OWNER.mail[uidOf(id)]);if(!no||Date.now()-OWNER.asked<8000)return;OWNER.asked=Date.now();ownDb()?.ref('seen').get().then(s=>{const v=s.val()||{};for(const u in v)if(v[u].e)OWNER.mail[u]=netTidy(v[u].e,80);netPanel()}).catch(()=>{})}
// a: 1 the owner, 2 an administrator: sees the same lists and settles nicknames, but cannot ban, only complain to the owner
const ownerIs=()=>REG.acc?.a===1,modIs=()=>REG.acc?.a===1||REG.acc?.a===2,ownDb=()=>netApp?.database();
// the address as the internet sees it, from the same service that joins two phones
function ownerIp(){if(OWNER.ip||typeof RTCPeerConnection==='undefined')return Promise.resolve(OWNER.ip);return new Promise(r=>{let done=false;const pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}),end=()=>{if(done)return;done=true;pc.close();r(OWNER.ip)};pc.createDataChannel('i');pc.onicecandidate=e=>{const c=e.candidate;if(!c){end();return}const m=/ (\S+) \d+ typ srflx/.exec(c.candidate);if(m){OWNER.ip=m[1];end()}};pc.createOffer().then(o=>pc.setLocalDescription(o)).catch(end);setTimeout(end,4000)})}
async function ownerSeen(){const u=netApp?.auth?.().currentUser;if(!u||u.isAnonymous||!REG.me)return;const ip=await ownerIp();ownDb().ref('seen/'+u.uid).update({n:NET.name,e:u.email||'',ip:ip||'',t:firebase.database.ServerValue.TIMESTAMP,r:roomTitle()}).catch(()=>{})}
async function ownerGate(){if(NET_CONFIG.test||!regNeed)return;await window.regUser?.();ownerWatch();const u=netApp?.auth?.().currentUser;if(!u)return;const v=await Promise.race([ownDb().ref('bans/'+u.uid+'/t').get().then(s=>+s.val()||0).catch(()=>0),new Promise(r=>setTimeout(r,3000,0))]);if(v>Date.now())throw Error(banText(v).replace(/\.$/,''));await nickSettle()}
const banText=v=>v>=8e15?'Владелец закрыл тебе игру по сети.':'Владелец удалил тебя из комнаты. Вернуться можно в '+new Date(v).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'.';
function ownerWatch(){const u=netApp?.auth?.().currentUser;if(!u||u.isAnonymous||OWNER.off)return;const r=ownDb().ref('bans/'+u.uid+'/t'),f=s=>{const v=+s.val()||0;OWNER.ban=v>Date.now()?v:null;if(OWNER.ban&&NET.on){if(duel?.net)leaveDuel();netStop();notify(banText(v));$('netBtn').textContent='Играть по сети'}};r.on('value',f,()=>{});const n=ownDb().ref('names/'+u.uid),g=s=>{const v=s.val();if(typeof v==='string'&&v&&REG.me&&(v!==REG.me.n||!REG.me.k)){const other=v!==REG.me.n;regKeep({...REG.me,n:v,h:v,k:1});meNames();mePortrait();if(NET.on){NET.bus.info({n:v});netPanel()}if(other)notify('Твой никнейм теперь '+v)}};n.on('value',g,()=>{});const jr=ownDb().ref('bans/'+u.uid+'/j'),jf=s=>{if(!REG.acc)return;REG.acc.bj=s.val()===1?1:0;regRoles()};jr.on('value',jf,()=>{});const rr=u.email?ownDb().ref('roles/'+mailKey(u.email)):null,rf=s=>{if(!REG.acc)return;REG.acc.r=roleClean(s.val());regRoles()};rr?.on('value',rf,()=>{});OWNER.off=()=>{r.off('value',f);jr.off('value',jf);rr?.off('value',rf);n.off('value',g);OWNER.off=null}}
const ownerBox=document.createElement('section');ownerBox.id='ownerWin';ownerBox.className='win';ownerBox.hidden=true;document.body.append(ownerBox);
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<2?'сейчас':m<60?m+' мин назад':m<1440?Math.round(m/60)+' ч назад':Math.round(m/1440)+' дн назад'};
let ownerTab='here';
// one line to write, inside the game: the windows of the browser do not exist in the programs for Mac and Windows
const askEl=document.createElement('section');askEl.id='askWin';askEl.className='win';askEl.hidden=true;askEl.innerHTML='<form class="box" novalidate><header><b></b></header><input autocomplete="off" autocapitalize="off" spellcheck="false"><div class="two"><button type="button" data-q="no">Отмена</button><button class="main">Готово</button></div></form>';document.body.append(askEl);
let askDone=null;const askEnd=v=>{askEl.hidden=true;const f=askDone;askDone=null;f?.(v)};
const askText=(title,was='',max=200,type='text')=>new Promise(r=>{askDone?.(null);askDone=r;askEl.querySelector('b').textContent=title;const i=askEl.querySelector('input');i.type=type;i.inputMode=type==='email'?'email':'text';i.maxLength=max;i.value=was;askEl.hidden=false;i.focus()});
askEl.querySelector('form').onsubmit=e=>{e.preventDefault();askEnd(askEl.querySelector('input').value.trim())};askEl.onclick=e=>{if(e.target===askEl||e.target.closest('[data-q=no]'))askEnd(null)};
for(const n of ['keydown','keyup'])askEl.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')askEnd(null)});
// a nickname given by the owner or an administrator; the player gets it at once
async function nickSet(u,w){const db=ownDb(),k=nickKey(w),q=(await db.ref('nicks/'+k).get()).val();if(q&&q!==u){notify('Никнейм '+w+' уже занят');return}const was=(await db.ref('names/'+u).get()).val(),up={['nicks/'+k]:u,['names/'+u]:w,['seen/'+u+'/w']:null,['seen/'+u+'/n']:w};if(was&&nickKey(was)!==k)up['nicks/'+nickKey(was)]=null;await db.ref().update(up)}
async function ownerOpen(tab=ownerTab,only=''){ownerTab=tab;if(only)OWNER.open=only;const db=ownDb();ownerBox.hidden=false;
 ownerBox.innerHTML=`<div class="box wide"><header><b>Игроки</b><button data-x class="main">Закрыть</button></header><nav>${[['here','В этой комнате'],['all','Все'],...(ownerIs()?[['adm','Права']]:[]),['ask','Смена никнейма'],['ban','Забанены'],...(ownerIs()?[['rep','Жалобы']]:[])].map(([k,t])=>`<button data-t="${k}" class="${k===tab?'on':''}">${t}</button>`).join('')}</nav><div class="list"><p>Загружаю…</p></div></div>`;
 const list=ownerBox.querySelector('.list'),say=t=>{const p=document.createElement('p');p.textContent=t;list.replaceChildren(p)};let seen,bans,reps={},roles={},base={};
 try{if(!db)throw 0;[seen,bans]=(await Promise.all([db.ref('seen').get(),db.ref('bans').get()])).map(s=>s.val()||{});if(ownerIs()){[reps,roles]=(await Promise.all(['reports','roles'].map(k=>db.ref(k).get().catch(()=>null)))).map(s=>s?.val()||{});base=await fetch((regApp?REG_SITE:'')+'members.json?'+Date.now(),{cache:'no-store'}).then(r=>r.json()).catch(()=>({}))}}catch{say('База пока не отдаёт этот список. Нужны правила в Firebase.');return}
 if(ownerTab!==tab)return;const here=new Set([...NET.players.keys()].map(uidOf)),me=REG.acc?.u,now=Date.now(),byMail={};for(const u in seen)if(seen[u].e){byMail[mailKey(seen[u].e)]=u;OWNER.mail[u]=netTidy(seen[u].e,80)}
 // people who were given something by their address before they came: shown under that address
 for(const k in roles)if(!byMail[k]){const u='@'+k;seen[u]={e:roles[k].e||k.replaceAll(',','.'),n:roles[k].n||''};byMail[k]=u}
 const have={};if(ownerIs())for(const u in seen){const k=mailKey(seen[u].e||''),r=roles[k]||{},h=k?await regPrint(seen[u].e):'',l=n=>Array.isArray(base[n])&&base[n].includes(h);have[u]={k,own:l('admin'),a:(r.a??(l('mods')?2:0))===2,m:(r.m??(l('list')?1:0))===1,j:(r.j??(bans[u]?.j===1||l('jackie')?1:0))===1,s:r.s??base.supers?.[h]??''}}
 if(ownerTab!==tab)return;const real=u=>u[0]!=='@';
 let ids=Object.keys(seen).filter(u=>u!==me);if(tab==='here')ids=ids.filter(u=>here.has(u));if(tab==='all')ids=ids.filter(real);if(tab==='adm')ids=ids.filter(u=>have[u]&&(have[u].a||have[u].m||have[u].j||have[u].s)&&!have[u].own);if(tab==='ask')ids=ids.filter(u=>seen[u].w);if(tab==='ban')ids=Object.keys(bans).filter(u=>bans[u].t>now);if(tab==='rep')ids=Object.keys(reps);ids.sort((a,b)=>(seen[b]?.t||0)-(seen[a]?.t||0));
 const act=async(f,b)=>{b.disabled=true;try{await f();haptic('good')}catch{notify('База не приняла изменение')}ownerOpen()};
 const give=(u,o)=>{const e=netTidy(seen[u]?.e,80),k=mailKey(e);if(!k)throw 0;return db.ref('roles/'+k).update({...o,e,n:netTidy(seen[u]?.n,14),t:firebase.database.ServerValue.TIMESTAMP})};
 const add=()=>{const d=document.createElement('div'),i=document.createElement('div'),n=document.createElement('b'),s=document.createElement('small'),row=document.createElement('span'),b=document.createElement('button');n.textContent='Назначить по почте';s.textContent='Можно заранее, пока человек ещё не заходил в игру';b.textContent='Сделать админом';b.className='main';b.onclick=async()=>{const m=await askText('Почта Google нового админа','',80,'email');if(m===null)return;if(!/^[^\s@\/#$\[\]]+@[^\s@\/#$\[\]]+\.[a-z]{2,}$/i.test(m)){notify('Это не похоже на почту');return}act(()=>db.ref('roles/'+mailKey(m)).update({a:2,e:m.toLowerCase(),t:firebase.database.ServerValue.TIMESTAMP}),b)};i.append(n,s);row.append(b);d.append(i,row);return d};
 if(!ids.length){say({here:'В комнате больше никого.',all:'Пока никто не заходил.',adm:'Прав пока никому не дано.',ask:'Просьб нет.',ban:'Никто не забанен.',rep:'Жалоб нет.'}[tab]);if(tab==='adm')list.prepend(add());return}
 list.replaceChildren(...(tab==='adm'?[add()]:[]),...ids.slice(0,200).map(u=>{const o=seen[u]||{},h=have[u],d=document.createElement('div'),i=document.createElement('div'),n=document.createElement('b'),s=document.createElement('small'),row=document.createElement('span'),bt=(t,f,c='')=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=()=>act(f,b);row.append(b);return b},banned=bans[u]?.t>now;
  n.textContent=netTidy(o.n,14)||bans[u]?.n||(real(u)?'Игрок':'Ещё не заходил');const mail=netTidy(o.e,80)||bans[u]?.e;if(mail){const m=document.createElement('small');m.className='mail';m.textContent=mail;i.append(n,m)}else i.append(n);s.textContent=[o.ip?'IP '+netTidy(o.ip,45):'',o.t?ago(o.t):'',netTidy(o.r,24)].filter(Boolean).join(' · ');if(s.textContent)i.append(s);
  const tags=h?[h.own?'владелец':h.a?'админ':'',h.m?'братва':'',h.j?'Джеки':'',h.s&&movesSuperName[h.s]?'супер «'+movesSuperName[h.s].toLowerCase()+'»':'',banned?'забанен':''].filter(Boolean):[];if(tags.length){const w=document.createElement('small');w.className='tags';for(const t of tags){const q=document.createElement('i');q.textContent=t;w.append(q)}i.append(w)}
  if(o.w){const w=document.createElement('small');w.textContent='Хочет никнейм: '+netTidy(o.w,14);i.append(w)}
  const ban=t=>db.ref('bans/'+u).update({t,n:netTidy(o.n,14)||bans[u]?.n||'',e:netTidy(o.e,80)||bans[u]?.e||''});if(tab==='rep'){const w=document.createElement('small');w.textContent=netTidy(reps[u].b,14)+': '+(netTidy(reps[u].w,200)||'без пояснения')+' · '+ago(reps[u].t);i.append(w);if(!banned)bt('Забанить',async()=>{await ban(9e15);await db.ref('reports/'+u).remove()},'red');bt('Убрать жалобу',()=>db.ref('reports/'+u).remove());d.append(i,row);return d}
  if(o.w&&tab!=='ban'){bt('Разрешить',()=>nickSet(u,netTidy(o.w,14)),'main');bt('Отказать',()=>db.ref('seen/'+u+'/w').remove())}
  if(tab==='ask');else if(!ownerIs()){if(!banned){const b=bt('Пожаловаться',()=>0);b.onclick=async()=>{const w=await askText('За что? Владелец увидит твою жалобу');if(w===null)return;act(async()=>{await db.ref('reports/'+u).set({b:NET.name,w:netTidy(w,200),t:firebase.database.ServerValue.TIMESTAMP});notify('Жалоба отправлена владельцу')},b)}}}
  else if(tab==='ban')bt('Вернуть',()=>bans[u]?.j===1?ban(0):db.ref('bans/'+u).remove(),'main');
  else{const open=OWNER.open===u,m=document.createElement('button');m.textContent=open?'Свернуть':'Управлять';m.className=open?'':'main';m.onclick=()=>{OWNER.open=open?'':u;ownerOpen()};row.append(m);
   if(open){d.append(i,row);const all=document.createElement('span');all.className='all';row.after(all);const r2=(t,f,c)=>{const b=bt(t,f,c);all.append(b);return b};
    if(h?.k&&!h.own){r2(h.a?'Снять админа':'Сделать админом',()=>give(u,{a:h.a?0:2}));r2(h.m?'Убрать из братвы':'Взять в братву',()=>give(u,{m:h.m?0:1}));r2(h.j?'Забрать Джеки':'Дать Джеки',()=>give(u,{j:h.j?0:1}))}
    if(real(u)){const b=r2('Сменить никнейм',()=>0);b.onclick=async()=>{const w=await askText('Новый никнейм',netTidy(o.n,14),14);if(w===null||w===o.n)return;const v=netTidy(w,14).replace(/\s+/g,' ');if(v.length<2){notify('Напиши хотя бы две буквы');return}act(()=>nickSet(u,v),b)};
     if(here.has(u))r2('Выгнать на 10 минут',()=>ban(Date.now()+6e5));if(banned)r2('Вернуть в игру',()=>bans[u]?.j===1?ban(0):db.ref('bans/'+u).remove());else r2('Забанить',()=>ban(9e15),'red')}
    if(h?.k&&!h.own){const p=document.createElement('p');p.textContent='Личный суперудар';const sw=document.createElement('span');sw.className='all';for(const [k,t] of [['','Общий'],...Object.entries(movesSuperName).filter(([k])=>movesScripts[k]&&k!==SUP_COMMON)]){const b=document.createElement('button');b.textContent=t?t[0]+t.slice(1).toLowerCase():k;b.dataset.bare='1';b.className=(h.s||'')===k?'on':'';b.onclick=()=>act(()=>give(u,{s:k}),b);sw.append(b)}all.after(p,sw)}
    return d}}
  d.append(i,row);return d}))}
ownerBox.onclick=e=>{if(e.target===ownerBox||e.target.closest('[data-x]')){ownerBox.hidden=true;OWNER.open='';return}const t=e.target.closest('[data-t]');if(t){OWNER.open='';ownerOpen(t.dataset.t)}};

/* ---- a nickname is chosen once; the database keeps it and lets nobody take it twice ---- */
const nickKey=n=>n.toLowerCase().replace(/[^a-zа-яё0-9_-]/g,'_');
const RUEN={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const nickLatin=s=>netTidy([...String(s||'')].map(c=>{const l=c.toLowerCase(),r=RUEN[l];return r===undefined?c:l===c?r:r[0]?r[0].toUpperCase()+r.slice(1):''}).join('').replace(/[^A-Za-z0-9 _.-]/g,''),14);
// rude words, also in Latin letters, with figures for letters, stretched or split by signs
const NICK_RUDE=/ху[йеёяию]|пизд|пидо?р|педик|[её]бан|[её]бат|(?<!л)[её]бал|[её]буч|[её]блан|уеб|бляд|блят|бля$|мудак|муди?л|гандон|гондон|залуп|шлюх|говн|жоп|дроч|сучк|^сук|сука|мраз|чмо|даун|(?<![cs])(hu[iyj]|huy|xu[yij])|huev|huev|hueso|pi[zs]d|pido?r|pidar|pedik|(?<![dr])[ey]?eba[ntl]|ebuch|eblan|uebok|uebis|dolboe|blyad|blyat|bliad|bliat|blea[dt]|^bly?a$|mudak|mudil|gandon|gondon|zalup|shlyu[hx]|shlu[hx]|govn|gavno|zhop|jop[aeu]|droch|suchk|^suka|suka$|fuck|fuk|fck|shit|bitch|cunt|nig+[ae]|fag+ot|^fag|dick(?!en|son)|pussy|whore|slut|porn|^sex|rapist|nazi$|hitler|gitler|penis|vagin|as+hole|jerkof|wank/;
const NICK_OWNER=/admin|moderat|vladelec|owner|gradinar|админ|модерат|владелец/;
const nickRude=n=>{const low=String(n||'').toLowerCase(),plain=low.replace(/[^a-zа-яё0-9@$!|]/g,''),map=(s,t)=>s.replace(/[0134678@$!|]/g,c=>t[c]||c),forms=[plain,map(plain,{0:'o',1:'i',3:'e',4:'a',6:'b',7:'t',8:'b','@':'a',$:'s','!':'i','|':'i'}),map(plain,{0:'o',1:'l',3:'z',4:'ch',6:'b',7:'t',8:'v','@':'a',$:'s'}),map(plain,{0:'о',3:'з',4:'ч',6:'б','@':'а'}),low.replace(/[^a-zа-яё]/g,'')];return forms.some(f=>NICK_RUDE.test(f)||NICK_RUDE.test(f.replace(/(.)\1+/g,'$1')))};
const nickShow=n=>{const t=netTidy(n,14);return t&&nickRude(t)?'Player':t};
const nickBad=n=>n.length<2?'Напиши никнейм, хотя бы две буквы':nickRude(n)?'Такой никнейм нельзя. Придумай другой.':NICK_OWNER.test(n.toLowerCase())&&!modIs()&&regNeed?'Этот никнейм занят владельцем игры.':!regMember()&&!/^[A-Za-z0-9][A-Za-z0-9 _.-]*$/.test(n)?'Никнейм пиши английскими буквами':'';
// {ok} taken for good, {busy} somebody has it, {off} the database does not keep names
async function nickTake(n){const u=netApp?.auth?.().currentUser;if(!u||u.isAnonymous)return{off:1};const db=ownDb(),k=nickKey(n);try{const mine=(await db.ref('names/'+u.uid).get()).val();if(mine)return{ok:mine};const who=(await db.ref('nicks/'+k).get()).val();if(who&&who!==u.uid)return{busy:1};await db.ref('nicks/'+k).set(u.uid);await db.ref('names/'+u.uid).set(n);return{ok:n}}catch(e){return{off:1}}}
async function nickMine(uid){try{return(await ownDb().ref('names/'+uid).get()).val()||''}catch{return''}}
const nickAsk=n=>{const u=netApp?.auth?.().currentUser;return u?ownDb().ref('seen/'+u.uid).update({w:n,n:NET.name,e:u.email||'',t:firebase.database.ServerValue.TIMESTAMP}):Promise.reject()};
// a player from before the nicknames were kept: his name is written down now, or he is asked for another one
async function nickSettle(){if(!REG.me?.n||REG.me.k&&!nickGuess(REG.me))return;const again=t=>{regBox.classList.add('first');regOpen(()=>roomOpen());regBad(t);throw Error('Нужен новый никнейм')};if(nickGuess(REG.me))again('Придумай себе никнейм');if(nickBad(REG.me.n))again('Никнейм пиши английскими буквами');const r=await nickTake(REG.me.n);if(r.busy)again('Такой никнейм уже есть. Придумай другой');if(r.ok)regKeep({...REG.me,n:r.ok,h:r.ok,k:1})}
// only for the owner: his own nickname may be changed at once
async function nickOwn(n){const u=netApp?.auth?.().currentUser;if(!u)return{off:1};const db=ownDb(),k=nickKey(n);try{const who=(await db.ref('nicks/'+k).get()).val();if(who&&who!==u.uid)return{busy:1};const was=(await db.ref('names/'+u.uid).get()).val(),up={['nicks/'+k]:u.uid,['names/'+u.uid]:n};if(was&&nickKey(was)!==k)up['nicks/'+nickKey(was)]=null;await db.ref().update(up);return{ok:n}}catch{return{off:1}}}
/* ---------- who is playing: filled in once, kept on the device ---------- */
// me: l surname, f first name, n nickname (over the head and in the chat), h name of the own hero.
// A player is recognised by the number his browser got from the server (the first part of his id, checked by the server).
const REG={me:null,known:{}};window.REG=REG;
const regClean=o=>{if(!o||typeof o!=='object')return null;const w=(s,n)=>netTidy(s,n).replace(/\s+/g,' ');const r={l:w(o.l,24),f:w(o.f,20),n:w(o.n,14),h:w(o.h,14)};if(o.g===1)r.g=1;if(o.k===1)r.k=1;if(o.c===1)r.c=1;return r.n?r:null};
try{REG.me=regClean(JSON.parse(localStorage.getItem('bratva-id')||'null'));REG.known=JSON.parse(localStorage.getItem('bratva-known')||'{}')||{}}catch{}
if(REG.me)NET.name=REG.me.n;meNames();
// Google is the only way in, once per device. acc: {u number of the account, h print of the address, m may play the heroes of the bratva}.
const regNeed=!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!NET_CONFIG.test&&!window.BRATVA_FILE||new URLSearchParams(location.search).has('gate'),regApp=/BratvaApp|BratvaDesk/.test(navigator.userAgent),regDesk=/BratvaDesk/.test(navigator.userAgent),REG_SITE='https://gradinarnick.github.io/bratva/';
// r: what the owner has given this player in the game: a administrator, m bratva, j Jackie, s a super of his own. It stands over members.json
function roleClean(o){if(!o||typeof o!=='object')return null;const r={};if(o.a===0||o.a===2)r.a=o.a;if(o.m===0||o.m===1)r.m=o.m;if(o.j===0||o.j===1)r.j=o.j;if(typeof o.s==='string'&&o.s.length<17)r.s=o.s;return Object.keys(r).length?r:null}
REG.acc=null;try{const a=JSON.parse(localStorage.getItem('bratva-acc')||'null');if(a&&typeof a.u==='string'&&a.p===NET_CONFIG.projectId)REG.acc={u:a.u,p:a.p,h:String(a.h||''),m:a.m===1?1:0,a:a.a===1||a.a===2?a.a:0,j:a.j===1?1:0,r:roleClean(a.r),bj:a.bj===1?1:0}}catch{}
const regIn=()=>!regNeed||!!REG.acc,regMember=()=>!regNeed||REG.acc?.m===1||REG.acc?.a>0,jackieMay=()=>!regNeed||ownerIs()||REG.acc?.j===1||!!REG.jl,heroOk=id=>id===DOG_ID?jackieMay():id===ME_ID||id>DOG_ID||regMember();
// c: the player has written the nickname himself. Without it nobody gets into the game: everybody writes his own once.
// a name written down before version 49 that only repeats the Google account: the game took it by itself
const nickAuto=(n,o)=>[o.f,...String(o.l||'').split(' ')].filter(Boolean).some(v=>[v.toLowerCase(),nickLatin(v).toLowerCase()].includes(String(n).toLowerCase()));
const nickGuess=o=>regNeed&&!!o?.n&&!o.c;
const regAccKeep=()=>{try{if(REG.acc)localStorage.setItem('bratva-acc',JSON.stringify(REG.acc));else localStorage.removeItem('bratva-acc')}catch{}};
const regPrint=async mail=>{let [a,b]=String(mail).trim().toLowerCase().split('@');if(/^(gmail|googlemail)\.com$/.test(b)){a=a.split('+')[0].replace(/\./g,'');b='gmail.com'}const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bratva|'+a+'@'+b));return[...new Uint8Array(d)].map(v=>v.toString(16).padStart(2,'0')).join('')};
async function regList(){if(!REG.acc)return;try{const o=await (await fetch((regApp?REG_SITE:'')+'members.json?'+Date.now(),{cache:'no-store'})).json(),has=k=>Array.isArray(o[k])&&o[k].includes(REG.acc.h);REG.jl=has('jackie');REG.base={m:has('list')?1:0,a:has('admin')?1:has('mods')?2:0,s:Object.hasOwn(movesScripts,o.supers?.[REG.acc.h]||'')?o.supers[REG.acc.h]:''}}catch{}regRoles()}
function regRoles(){const c=REG.acc;if(!c)return;const b=REG.base,r=c.r||{},was=[c.m,c.a,c.j].join();if(b||r.m!==undefined)c.m=r.m??b.m;if(b||r.a!==undefined)c.a=b?.a===1||c.a===1&&!b?1:r.a??b.a;c.j=r.j??(c.bj||0);REG.sup=r.s!==undefined?Object.hasOwn(movesScripts,r.s)?r.s:'':b?.s||'';if(was!==[c.m,c.a,c.j].join()){const [m,a,j]=was.split(',').map(Number);if(c.m&&!m)notify('Герои братвы открыты');else if(c.a===2&&a!==2)notify('Ты теперь администратор игры. Герои братвы открыты');else if(a===2&&!c.a)notify('Ты больше не администратор');if(c.j&&!j){jackieLoad();notify('Тебе открыта Джеки: выбери её в круге героев')}}regAccKeep();regHeroes();if(NET.on)netPanel()}
// where Google does not let anybody sign in: windows inside other apps
const regInside=!regApp&&/; wv\)|FBAN|FBAV|Instagram|TelegramBot|Telegram-|VKAndroidApp|Viber|WhatsApp|Line\//.test(navigator.userAgent);
const regBox=document.createElement('section');regBox.id='reg';regBox.hidden=true;regBox.innerHTML=`<form novalidate><header><b></b></header><p class="lead"></p>
<div class="or"><button type="button" data-r="google"><svg viewBox="0 0 48 48" width="22" height="22"><path fill="#4285F4" d="M45.100 24.500c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800c-.5 2.700-2.100 5-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c6 0 11-2 14.600-5.400l-7.100-5.500c-2 1.300-4.500 2.100-7.500 2.100-5.700 0-10.600-3.900-12.300-9.100H4.300v5.700C8 41.100 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.700 28.100c-.4-1.300-.7-2.700-.7-4.100s.2-2.800.7-4.100v-5.700H4.300C2.800 17.200 2 20.500 2 24s.8 6.800 2.300 9.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300C35 4.200 30 2 24 2 15.400 2 8 6.900 4.300 14.200l7.400 5.700c1.700-5.200 6.600-9.100 12.300-9.100z"/></svg><span>Войти через Google</span></button><button type="button" data-r="chrome" class="main">Открыть в браузере</button></div>
<label><span>Никнейм</span><input name="n" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Например, Falcon77"></label><p class="bad" role="alert"></p>
<p class="see">Владелец и администратор игры видят почту, никнейм и IP-адрес игроков.</p><footer><button type="button" data-r="close">Закрыть</button><button class="main">Играть</button></footer><p class="tip"></p><button type="button" data-r="out">Сменить аккаунт</button></form>`;document.body.append(regBox);
let regThen=null,regFireOn=null;window.regOpen=(...a)=>regOpen(...a);
const regForm=regBox.querySelector('form'),regBad=t=>regBox.querySelector('.bad').textContent=t,regQ=k=>regBox.querySelector('[data-r='+k+']');
// the login window may only be opened straight from the press, so its scripts are fetched beforehand
const regFire=()=>regFireOn??=(async()=>{if(!window.firebase?.database)for(const f of ['firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js'])await netScript((window.NET_LIB||'')+f);netApp??=firebase.initializeApp(NET_CONFIG,'bratva');return netApp})().catch(e=>{regFireOn=null;throw e});
function regShow(){const inn=regIn(),full=[REG.me?.f,REG.me?.l].filter(Boolean).join(' ');regBox.classList.toggle('gate',!inn);
 regBox.querySelector('header b').textContent=!inn?'Братва: Заокский':REG.me?.n&&!regBox.classList.contains('first')?'Мой профиль':'Придумай никнейм';
 const lead=regBox.querySelector('.lead');lead.hidden=inn;lead.textContent=regInside?'Эта страница открыта внутри другого приложения, а Google разрешает вход только в обычном браузере.':'Вход через Google нужен один раз на этом устройстве.';
 regBox.querySelector('.or').hidden=inn;regQ('google').hidden=regInside;regQ('chrome').hidden=!regInside;regBox.querySelector('label').hidden=regBox.querySelector('footer').hidden=!inn;
 regForm.querySelector('footer .main').textContent=REG.me?.n&&!regBox.classList.contains('first')?'Сохранить':'Дальше';regQ('close').hidden=!REG.me?.n||regBox.classList.contains('first');
 {const set=!!REG.me?.k&&regNeed&&!modIs()&&!regBox.classList.contains('first');regBox.querySelector('label span').textContent=set?'Никнейм (сменить может только владелец игры)':regMember()?'Никнейм':'Никнейм английскими буквами';if(set&&inn)regForm.querySelector('footer .main').textContent='Попросить сменить';regBox.querySelector('.see').hidden=inn&&!regBox.classList.contains('first')}
 const tip=regBox.querySelector('.tip');tip.textContent=inn&&full?'Аккаунт Google: '+full:'';tip.hidden=!tip.textContent;regQ('out').hidden=!(regNeed&&inn)||regBox.classList.contains('first')}
function regOpen(then=null){regThen=then;{const v=regBox.classList.contains('first')?'':REG.me?.n||'';regForm.n.value=regMember()||REG.me?.k?v:nickLatin(v)}regShow();regBad('');keys.clear();regBox.hidden=false;if(!regIn()&&!regApp&&!regInside)regFire().catch(()=>{});if(regIn()&&!PHONE)regForm.n.focus()}
function regKeep(o){REG.me=regClean(o);NET.name=REG.me.n;try{localStorage.setItem('bratva-id',JSON.stringify(REG.me));localStorage.setItem('bratva-name',NET.name);return true}catch{return false}}
let regBusy=false;
regForm.onsubmit=async e=>{e.preventDefault();if(!regIn()||regBusy)return;const n=netTidy(regForm.n.value,14).replace(/\s+/g,' '),first=regBox.classList.contains('first'),set=!!REG.me?.k&&regNeed&&!first,done=()=>{document.activeElement?.blur();regBox.classList.remove('first');regBox.hidden=true;const go=regThen;regThen=null;if(go)go();else if(first&&!ME.cfg&&!regMember())meOpen()};
 if(set&&n===REG.me.n){done();return}const bad=nickBad(n);if(bad){regBad(bad);regForm.n.focus();return}
 let name=n,sure=0;regBusy=true;regBad('');try{if(set&&!modIs()){try{if(!netApp)await regFire();await window.regUser();await nickAsk(n);regBad('Просьба отправлена. Никнейм сменится, когда владелец разрешит.')}catch{regBad('Просьба не отправилась. Попробуй позже.')}return}
  if(regNeed){try{if(!netApp)await regFire()}catch{}const r=await Promise.race([modIs()?nickOwn(n):nickTake(n),new Promise(r=>setTimeout(r,6000,{off:1}))]);if(r.busy){regBad('Такой никнейм уже есть. Придумай другой.');regForm.n.focus();return}name=r.ok||n;sure=r.ok?1:0;if(first&&name!==n){await nickAsk(n).catch(()=>{});notify('За тобой уже записан никнейм '+name+'. Просьба сменить его на '+n+' отправлена администратору')}}}finally{regBusy=false}
 const kept=regKeep({...REG.me,n:name,h:name,k:sure,c:1,...(REG.acc?{g:1}:{})});navigator.storage?.persist?.().catch(()=>{});meNames();mePortrait();if(!choosing&&started)mechCard();
 if(NET.on){NET.bus.info({n:NET.name});for(const id of NET.players.keys())regSend(id);netPanel()}
 if(!kept)notify('Браузер не разрешил сохранить никнейм');regCloudPut();done()};
// the nickname lives in the account: with no answer from the database nobody is asked again, he is told to try once more
const nickRead=async uid=>{try{return(await netApp.database().ref('names/'+uid).get()).val()||''}catch(e){if(/permission/i.test(e?.message||e?.code||''))return'';throw{code:'network'}}};
async function regEnter(user){   // the account is known: from now on this device stays signed in
 REG.acc={u:user.uid,p:NET_CONFIG.projectId,h:await regPrint(user.email||''),m:0,a:0};regAccKeep();const w=(user.displayName||'').trim().split(/\s+/),[saved,named]=await Promise.all([Promise.race([regCloudGet(user.uid),new Promise(r=>setTimeout(r,3500))]),Promise.race([nickRead(user.uid),new Promise((_,r)=>setTimeout(r,9000,{code:'network'}))])]);
 await regList();const mine={...saved?.id,...REG.me,f:(user.displayName||'').trim().split(/\s+/)[0]||'',l:(user.displayName||'').trim().split(/\s+/).slice(1).join(' ')},kept=mine.n||'',own=named&&nickAuto(named,mine)&&!saved?.id?.c&&!REG.me?.c,old=named&&!own?named:nickGuess(mine)?'':nickBad(kept)?'':kept;if(saved?.life&&!LIFE.r&&!LIFE.m){lifeTake(saved.life);lifeChipSet()}REG.me=regClean({...saved?.id,...REG.me,n:old||w[0]||'Игрок',h:old||w[0]||'Игрок',k:named?1:0,c:old?1:0,f:w[0]||'',l:w.slice(1).join(' '),g:1});if(old){regKeep(REG.me);if(!named)nickTake(old).then(r=>{if(r.ok)regKeep({...REG.me,n:r.ok,h:r.ok,k:1})})}
 if(saved?.me&&!ME.cfg){ME.cfg=meClean(saved.me);meSave();meMake(ME_ID,ME.cfg).then(()=>{mePortrait();meNames()})}
 const then=regThen;if(old){regBox.hidden=true;regThen=null;meNames();notify('Ты вошёл как '+old);if(then)then();else if(!ME.cfg&&!regMember())meOpen()}else{regBox.classList.add('first');regOpen(then)}}
const regWhy=e=>{const c=e?.code||'';return /popup-closed|cancelled-popup/.test(c)?'':/unauthorized-domain|operation-not-allowed/.test(c)?'Вход через Google для этого адреса не включён.':/popup-blocked/.test(c)?'Браузер закрыл окно входа. Разреши всплывающие окна и нажми ещё раз.':/network/.test(c)?'Нет интернета. Для первого входа он нужен.':'Не получилось войти. Нажми ещё раз.'};
async function regGoogle(){const b=regQ('google');regBad('');b.disabled=true;
 try{if(regApp){   // Google signs nobody in inside an app: the browser does it and brings the player back
   const s=[...crypto.getRandomValues(new Uint8Array(12))].map(v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem('bratva-login',s);location.href=REG_SITE+'login.html?s='+s+(regDesk?'&d=1':'');regBad('Войди в открывшемся браузере, потом игра откроется снова.')}
  else{const app=netApp||await regFire(),p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await regEnter((await app.auth().signInWithPopup(p)).user)}}
 catch(e){regBad(regWhy(e))}
 b.disabled=false}
window.regToken=async(s,t)=>{let want='';try{want=localStorage.getItem('bratva-login');localStorage.removeItem('bratva-login')}catch{}if(!want||want!==s||!t)return;regBad('Вхожу…');
 try{const app=netApp||await regFire();await regEnter((await app.auth().signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t))).user)}catch(e){regBad(regWhy(e)||'Не получилось войти. Нажми ещё раз.')}};
{const m=/^#login=([0-9a-f]+),([\w.-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>regToken(m[1],m[2]),300)}}
async function regOut(){if(NET.on)netStop();OWNER.off?.();REG.acc=null;regAccKeep();REG.me=null;NET.name='';try{localStorage.removeItem('bratva-id');localStorage.removeItem('bratva-name')}catch{}try{(netApp||await regFire()).auth().signOut()}catch{}if(started)$('menuBack').click();regHeroes();regOpen()}
// the online game asks for the same account
window.regUser=async()=>{if(!regNeed)return null;const app=await regFire(),u=app.auth().currentUser||await new Promise(r=>{const off=app.auth().onAuthStateChanged(v=>{off();r(v)})});if(u&&!u.isAnonymous)return u;REG.acc=null;regAccKeep();regOpen(netStart);throw Error('Войди через Google')};
// the profile in the account: works when the database allows it, otherwise everything stays on the device
async function regCloudGet(uid){try{return JSON.parse((await netApp.database().ref('players/'+uid+'/p').get()).val()||'null')}catch{return null}}
function regCloudPut(){if(nickGuess(REG.me)||regBox.classList.contains('first'))return;const u=REG.me?.g&&netApp?.auth().currentUser;if(!u||u.isAnonymous)return;netApp.database().ref('players/'+u.uid+'/p').set(JSON.stringify({id:REG.me,me:ME.cfg,life:lifeAll()})).catch(()=>{})}
regBox.onclick=e=>{const k=e.target.closest('[data-r]')?.dataset.r;if(k==='close')regBox.hidden=true;if(k==='google')regGoogle();if(k==='out')regOut();
 if(k==='chrome'){const u=location.host+location.pathname+location.search;if(/Android/.test(navigator.userAgent))location.href='intent://'+u+'#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';else{navigator.clipboard?.writeText('https://'+u).catch(()=>{});regBad('Ссылка скопирована. Вставь её в Safari или Chrome.')}}};
for(const n of ['keydown','keyup'])regBox.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape'&&REG.me?.n&&regIn()&&!regBox.classList.contains('first'))regBox.hidden=true});
// nothing behind the entrance may be used before it
addEventListener('keydown',e=>{if(!regIn()&&!regBox.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}},true);
/* the heroes of the bratva are only for the bratva: everybody else plays the hero he has made, with the common super.
   members.json may give somebody a super of his own: "supers": {"print of the address": "name of the script"} */
function regHeroes(){const own=!regMember();if(ME.cfg){ME.cfg.sup=supMine(ME.cfg.sup);movesByHero[ME_ID]=ME.cfg.sup}document.body.classList.toggle('ownhero',own);if(own&&selected!==ME_ID&&!(selected===DOG_ID&&heroOk(DOG_ID))&&ME.cfg&&!duel&&!choosing){selected=ME_ID;dress(body,skins,ME_ID);mechCard()}}
window.heroNeeded=()=>{if(heroOk(selected)&&(selected!==ME_ID||ME.cfg))return false;if(ME.cfg){selected=ME_ID;if(!choosing&&!duel){dress(body,skins,ME_ID);mechCard()}return false}notify('Сначала создай своего героя');meOpen();return true};
readyFaces.then(()=>setTimeout(()=>{regHeroes();regList();if(GPU_NONE&&!NET_CONFIG.test)notify('В браузере выключено аппаратное ускорение, поэтому игра идёт медленно. Включи его в настройках браузера, раздел «Система»')},0));
function regSend(id){if(!REG.me)return;setTimeout(()=>{if(NET.on&&NET.players.has(id))NET.bus.send(id,{k:'id',v:{n:REG.me.n,h:REG.me.h}})},250)}
function regGot(p,v){const r=regClean(v);if(!r)return;r.f=r.l='';delete r.g;r.n=nickShow(r.n);r.h=nickShow(r.h);p.who=r;if(p.own)names[p.own]=r.h||p.name;netPanel()}
if(!regIn())regOpen();else if(!REG.me||nickGuess(REG.me)){regBox.classList.add('first');regOpen();
 // perhaps the account has its nickname already
 (async()=>{try{const app=netApp||await regFire(),u=app.auth().currentUser||await new Promise(r=>{const off=app.auth().onAuthStateChanged(v=>{off();r(v)})});if(!u||u.isAnonymous)return;const [n,saved]=await Promise.all([nickRead(u.uid),regCloudGet(u.uid)]),w=(u.displayName||'').trim().split(/\s+/);if(!n||!regBox.classList.contains('first')||nickAuto(n,{f:w[0],l:w.slice(1).join(' ')})&&!saved?.id?.c)return;regKeep({...saved?.id,...REG.me,n,h:n,k:1,c:1,g:1});regBox.classList.remove('first');regBox.hidden=true;meNames();notify('Ты вошёл как '+n)}catch{}})()}
// the list of the bratva may be known only later: they keep the names they have
// written down on the device but not yet in the account (there was no connection then): it is sent there quietly, nobody is asked
if(regNeed&&regIn()&&REG.me?.c&&!REG.me.k)setTimeout(async()=>{try{const app=netApp||await regFire(),u=app.auth().currentUser||await new Promise(r=>{const off=app.auth().onAuthStateChanged(v=>{off();r(v)})});if(!u||u.isAnonymous)return;const r=await nickTake(REG.me.n);if(r.ok)regKeep({...REG.me,n:r.ok,h:r.ok,k:1})}catch{}},4000);
{const b=document.createElement('button');b.id='regBtn';b.textContent='Мой профиль';b.onclick=()=>regOpen();$('netBtn').after(b)}

/* ---------- settings on a computer (the phone has its own, phone.js): key O or the gear, also at the wheel ---------- */
if(!PHONE){
 const gear=document.createElement('button');gear.id='padGear';gear.title='Настройки · O';gear.setAttribute('aria-label','Настройки');gear.hidden=true;document.body.append(gear);
 const box=document.createElement('div');box.id='padPanel';box.hidden=true;document.body.append(box);let tab='game';
 const seg=(n,t,l)=>`<div class="row"><span><i class="si s-${n}"></i>${t}</span><div class="seg" data-seg="${n}">${l.map(([v,x])=>`<button data-v="${v}">${x}</button>`).join('')}</div></div>`,slide=(n,t,a,b,low,high)=>`<label class="row"><span><i class="si s-${n}"></i>${t}</span><div class="slide"><small>${low}</small><input type="range" name="${n}" min="${a}" max="${b}" step=".1"><small>${high}</small></div></label>`;
 const KEYS=[['Идти и ехать','W A S D или стрелки'],['Прыжок, ручник','Пробел'],['Бегом','Shift'],['Сесть в машину, выйти','F'],['Вызвать машину','B'],['Дрифт','C'],['Звук мотора','X'],['Вид камеры, из машины','V'],['Осмотреть','E'],['Карта','M'],['Музыка','N'],['Чат: открыть и закрыть','T'],['Игроки, личные чаты и звонки','P'],['Удар на улице','J'],['Работа: метла и тачка','Q'],['Микрофон','Y'],['На коньках: разгон','Shift много раз'],['На коньках: трюк','R'],['На коньках: выбрать трюк','держать R'],['Вызвать на бой','G'],['Сменить героя','1–7'],['Настройки','O'],['Камера','Тяни мышью']];
 box.innerHTML=`<div class="box"><header><div class="tabs"><button data-tab="game">Игра</button><button data-tab="car">Машина</button><button data-tab="keys">Клавиши</button></div><button data-do="close" class="main">Играть дальше</button></header>
 <section data-page="game"><div class="quick"><button data-do="helpBtn" data-in="duel">Приёмы</button><button data-do="exitRing" data-in="duel">В кампус</button><button data-do="netJoin" data-in="walk">Играть по сети</button><button data-do="life">Рейтинг и деньги</button><button data-do="placesOpen" data-in="walk">Куда поехать</button><button data-do="reg">Мой профиль</button><button data-do="atlas" data-in="walk">С высоты</button><button data-do="menuBack" data-in="walk">Главное меню</button><button data-do="full">На весь экран</button></div>
 ${seg('music','Музыка',[[0,'Нет'],[.25,'Тихо'],[.45,'Средне'],[.75,'Громко']])}${seg('season','Время года',[['summer','Лето'],['autumn','Осень'],['winter','Зима']])}${seg('clock','Время',[['msk','Московское'],['run','Быстрое'],['day','День'],['evening','Вечер'],['night','Ночь']])}${seg('gfx','Графика',[['auto','Сама'],['fast','Быстрая'],['full','Красивая']])}${slide('look','Скорость камеры',.4,2.2,'медленно','быстро')}${slide('top','Размер кнопок',.6,1.5,'меньше','больше')}${slide('topAlpha','Видимость кнопок',.15,1,'еле видно','ярко')}</section>
 <section data-page="car">${slide('steer','Чувствительность руля',.4,1.8,'плавно','резко')}${seg('drift','Режим дрифта',[[0,'Выключен'],[1,'Включён']])}${seg('engine','Звук мотора',[[0,'Выключен'],[1,'Включён']])}${slide('engineVol','Громкость мотора',0,1.5,'тише','громче')}${slide('dash','Размер спидометра',.6,1.7,'меньше','больше')}<div class="quick"><button data-do="garage" data-in="walk" class="main">Вызвать другую машину</button></div></section>
 <section data-page="keys"><dl>${KEYS.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>`;
 const show=()=>{const real=duel?'duel':'walk';for(const i of box.querySelectorAll('input'))i.value=phoneCfg[i.name];for(const b of box.querySelectorAll('[data-in]'))b.hidden=b.dataset.in!==real||b.dataset.do==='netJoin'&&NET.on;
  for(const b of box.querySelectorAll('[data-tab]'))b.classList.toggle('on',b.dataset.tab===tab);for(const p of box.querySelectorAll('[data-page]'))p.hidden=p.dataset.page!==tab;
  for(const k of ['season','clock'])box.querySelector('[data-seg='+k+']').parentElement.hidden=!worldMine();
  for(const g of box.querySelectorAll('[data-seg]')){const v=g.dataset.seg==='drift'?+mech.drift:phoneCfg[g.dataset.seg];for(const b of g.children)b.classList.toggle('on',b.dataset.v===String(v))}
  box.querySelector('[data-do=full]').textContent=document.fullscreenElement?'Обычный экран':'На весь экран'};
 const can=()=>started&&!choosing&&$('intro').hidden&&regBox.hidden&&meBox.hidden,open=on=>{keys.clear();box.hidden=!on;phonePaused=on;if(on){tab=mech.driving?'car':'game';show()}else renderer.domElement.focus()};
 gear.onclick=()=>open(true);phoneLook=phoneCfg.look;
 box.oninput=e=>{phoneCfg[e.target.name]=+e.target.value;phoneLook=phoneCfg.look;uiTop();phoneSave()};
 box.onclick=async e=>{if(e.target===box){open(false);return}const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;show();return}
  if(b.dataset.v!==undefined){const k=b.parentElement.dataset.seg,v=+b.dataset.v;if(k==='gfx'){if(phoneCfg.gfx!==b.dataset.v){phoneCfg.gfx=b.dataset.v;phoneSave();if(NET.on)netStop();location.reload()}return}if(k==='season'||k==='clock'){phoneCfg[k]=b.dataset.v;WORLD.touch()}else if(k==='drift')mech.setDrift(!!v);else if(k==='engine')mech.setEngine(!!v);else{phoneCfg.music=v;musicBox.start();musicBox.volume()}phoneSave();show();return}
  const d=b.dataset.do;if(d==='full'){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});else await document.documentElement.requestFullscreen?.().catch(()=>{});show();return}
  open(false);if(d==='reg')regOpen();else if(d==='life')lifeOpen();else if(d==='garage')NET.garage();else if(d!=='close')$(d).click()};
 addEventListener('keydown',e=>{if(e.repeat||/INPUT/.test(e.target.tagName)&&e.target.type!=='range')return;if(!box.hidden){if(e.code==='KeyO'||e.code==='Escape'){e.preventDefault();open(false)}e.stopImmediatePropagation();return}if(e.code==='KeyO'&&can()){e.preventDefault();open(true)}},true);
 setInterval(()=>{const h=!can()||$('ring').classList.contains('cine');if(gear.hidden!==h)gear.hidden=h},250);
}
/* ---------- opened inside another app: a way out to the browser ---------- */
{const alone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches,own=new URLSearchParams(location.search).has('app')||/BratvaApp/.test(navigator.userAgent),guest=document.referrer.startsWith('android-app://')||alone&&!own&&!document.fullscreenElement;
 if(guest&&/Android/.test(navigator.userAgent)&&!own){const a=document.createElement('a');a.id='outBtn';a.textContent='Открыть в Chrome';a.href='intent://'+location.host+location.pathname+location.search+'#Intent;scheme=https;package=com.android.chrome;end';$('netBtn').after(a)}}

/* ---------- races: closed tracks on the real streets, equal cars, turbo, damage, bots and friends ---------- */
// mech.js asks `mechRace` for the walls, the shared performance of the cars, damage and the clock. Everything else is here.
// Letters: race (invitation), raceyes, raceno, racego (grid), racep (clock), racerdy, racelight (start time), racefin, racebye, raceagain.
const RC_DEFS=[
 {id:'hosp',t:'Кампус — больница',p:'@122,56 @0,56 @-129,56 @-160,63 -215,-183 -277,-176 -485,-160 -517,-146 -553,-121 -595,-71 -712,106 -154,527 -41,664 67,790'},
 {id:'back',t:'Больница — кампус',p:'-250,455 -154,527 -41,664 82,597 166,535 382,368 412,326 505,214 509,195 502,158 493,146 450,111 290,-16 267,-34 231,-62 213,-84 @43,-150 @42,-128 @42,52'},
 {id:'town',t:'Кампус — посёлок',p:'@122,56 @0,56 @-129,56 @-160,63 -215,-183 -277,-176 -485,-160 -517,-146 -553,-121 -595,-71 -712,106 -741,89 -831,43 -869,64 -900,96 -951,185 -1001,276 -1136,530 -1185,618 -1234,706'},
 {id:'home',t:'Посёлок — кампус',p:'-1234,706 -1185,618 -1136,530 -1001,276 -951,185 -900,96 -869,64 -831,43 -741,89 -712,106 -595,-71 -553,-121 -517,-146 -485,-160 -277,-176 -215,-183 @-160,63 @-129,56 @0,56 @122,56'},
 {id:'ring',t:'Большой круг',p:'@40,56 @0,56 @-129,56 @-160,63 -215,-183 -277,-176 -485,-160 -517,-146 -553,-121 -595,-71 -712,106 -154,527 -41,664 82,597 166,535 382,368 412,326 505,214 509,195 502,158 493,146 450,111 290,-16 267,-34 231,-62 213,-84 @43,-150 @42,-128 @42,40 @32,56 @-60,56'}];
const RC_STEP=2,RC_START=26,RC_RUNOUT=56,RC_R=.93,RC_LIGHTS=[-3.6,-2.4,-1.2,0];
const RC_BASE={wheelbase:2.8,grip:12,lat:15,low:.55,high:.155,roll:.009,yaw:8,drive:7,vmax:31,brake:15,reverse:6};   // the same for every car
const rcTracks={},rcAngle=a=>Math.atan2(Math.sin(a),Math.cos(a)),rcClamp=T.MathUtils.clamp;
let RC=null,rcAsk=null,rcAsked=null,rcPick={t:'hosp',c:'sedan',solo:3,to:null},rcHeld=new Set(),rcLoaded=null;
try{Object.assign(rcPick,JSON.parse(localStorage.getItem('bratva-race')||'{}'),{to:null})}catch{}
if(!RC_DEFS.some(d=>d.id===rcPick.t))rcPick.t='hosp';
let rcBest={};try{rcBest=JSON.parse(localStorage.getItem('bratva-race-best')||'{}')||{}}catch{}
const rcTime=t=>t==null||!isFinite(t)?'—':Math.floor(t/60)+':'+(t%60<10?'0':'')+(Math.floor(t%60*10)/10).toFixed(1);
const rcPaint=()=>/^#[0-9a-f]{6}$/i.test(phoneCfg.paint||'')?phoneCfg.paint.toLowerCase():'#8f1622';

/* ---- the line of a track: waypoints are laid on the middle of the real street and rounded ---- */
const rcShapes={},rcShape=id=>rcShapes[id]??=(t=>{const p=rcPath(t),i=Math.round(t.end/RC_STEP);return {name:t.name,len:t.len,svg:`<path d="${p.d}"/><circle cx="${p.x(t.X[i]).toFixed(1)}" cy="${p.z(t.Z[i]).toFixed(1)}" r="7"/>`}})(rcTrack(id,true));
function rcTrack(id,shape){
 if(rcTracks[id])return rcTracks[id];const def=RC_DEFS.find(d=>d.id===id),N=campus.north;
 const way=def.p.split(' ').map(p=>p[0]==='@'?p.slice(1).split(',').map(Number):N.conv(...p.split(',').map(Number)));
 const roads=N.roads.concat([[-130,56,130,56,7.5],[-62,56,-62,-130,6],[42,56,42,-130,5.5]]).filter(r=>r[4]>=3.6),cell=new Map(),C=30;
 for(const r of roads)for(let i=Math.floor((Math.min(r[0],r[2])-10)/C);i<=Math.floor((Math.max(r[0],r[2])+10)/C);i++)for(let j=Math.floor((Math.min(r[1],r[3])-10)/C);j<=Math.floor((Math.max(r[1],r[3])+10)/C);j++){const k=i*4096+j;(cell.get(k)||cell.set(k,[]).get(k)).push(r)}
 const even=(p,step)=>{const o=[p[0].slice()];let rest=step;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let q=rest;for(;q<=L;q+=step){const k=q/L;o.push(a.map((v,n)=>v+(b[n]-v)*k))}rest=q-L}return o};
 let pts=even(way,RC_STEP);
 pts=pts.map(([x,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;let q=11,o=[x,z,6];
  for(const [e,f,g,h,w] of cell.get(Math.floor(x/C)*4096+Math.floor(z/C))||[]){const U=g-e,V=h-f,L=Math.hypot(U,V);if(L<.5||Math.abs((U*u+V*v)/L)<.8)continue;const t=rcClamp(((x-e)*U+(z-f)*V)/(L*L),0,1),d=Math.hypot(x-e-U*t,z-f-V*t);if(d<q){q=d;o=[e+U*t,f+V*t,w]}}return o});
 for(let n=0;n<16;n++)pts=pts.map((p,i)=>i&&i<pts.length-1?p.map((v,k)=>v*.5+(pts[i-1][k]+pts[i+1][k])*.25):p);
 pts=even(pts,RC_STEP);const n=pts.length,X=new Float32Array(n),Z=new Float32Array(n),H=new Float32Array(n),K=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n),W=new Float32Array(n);
 pts.forEach((p,i)=>{X[i]=p[0];Z[i]=p[1];W[i]=p[2]});
 const turnAll=()=>{for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);H[i]=Math.atan2(X[b]-X[a],Z[b]-Z[a])}
 for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);K[i]=rcAngle(H[b]-H[a])/((b-a)*RC_STEP)}};turnAll();   // K: + is a turn to the left
 if(shape)return {n,X,Z,L:(n-1)*RC_STEP,end:(n-1)*RC_STEP-RC_RUNOUT,len:(n-1)*RC_STEP-RC_RUNOUT-RC_START,name:def.t};
 // room on both sides (A: left, +x of the car; B: right): the street and a bit of its edge, but nothing solid
 const bad=[],own=mech.solids.filter(([a,b,c,d])=>{for(let i=0;i<n;i+=8)if(X[i]>a-24&&X[i]<b+24&&Z[i]>c-24&&Z[i]<d+24)return true;return false});
 const probe=()=>{bad.length=0;for(let i=0;i<n;i++){const list=new Set(),box=own.filter(([a,b,c,d])=>X[i]>a-7&&X[i]<b+7&&Z[i]>c-7&&Z[i]<d+7);for(const e of [-5,0,5])for(const f of [-5,0,5])for(const o of N.near(X[i]+e,Z[i]+f)){if(o.h===1.5&&Math.abs(o.w-.875)<.01||Math.hypot(o.x-X[i],o.z-Z[i])>7+Math.hypot(o.w,o.d))continue;list.add(o)}
  const free=(x,z)=>{for(const o of list){const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c-dz*o.s)-o.w<.28&&Math.abs(dx*o.s+dz*o.c)-o.d<.28)return false}return !box.some(([a,b,c,d])=>x>a-.28&&x<b+.28&&z>c-.28&&z<d+.28)};
  for(const s of [1,-1]){const want=rcClamp(W[i]/2+1.5,3.9,5.4);let d=.4;if(list.size||box.length){const nx=Math.cos(H[i])*s,nz=-Math.sin(H[i])*s;while(d<want&&free(X[i]+nx*d,Z[i]+nz*d))d+=.25;d=Math.min(want,d-.1)}else d=want;if(d<3){bad.push([i,s,+d.toFixed(1),Math.round(X[i]),Math.round(Z[i])]);d=3}(s>0?A:B)[i]=d}}};probe();
 // something stands too close to the middle: the line steps aside there
 if(bad.length){const S=new Float32Array(n);for(const [i,k,d] of bad)for(let j=-12;j<=12;j++){const q=rcClamp(i+j,0,n-1),v=(3.3-d)*rcClamp(1.5-Math.abs(j)/8,0,1);if(v>Math.abs(S[q]))S[q]=-k*v}for(let q=0;q<4;q++){const w=S.slice();for(let i=1;i<n-1;i++)S[i]=w[i]*.5+(w[i-1]+w[i+1])*.25}for(let i=0;i<n;i++){X[i]+=Math.cos(H[i])*S[i];Z[i]-=Math.sin(H[i])*S[i]}turnAll();probe()}
 for(const q of [A,B]){const m=q.map((v,i)=>{let o=v;for(let j=-3;j<=3;j++)o=Math.min(o,q[rcClamp(i+j,0,n-1)]);return o});for(let i=0;i<n;i++){let o=0;for(let j=-3;j<=3;j++)o+=m[rcClamp(i+j,0,n-1)];q[i]=o/7}}
 const V=new Float32Array(n);for(let i=0;i<n;i++){let k=0;for(let j=-2;j<=2;j++)k=Math.max(k,Math.abs(K[rcClamp(i+j,0,n-1)]));V[i]=Math.min(31,Math.sqrt(12.5/Math.max(k,.001)))}for(let i=n-2;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[i+1]**2+2*9*RC_STEP));
 const L=(n-1)*RC_STEP,end=L-RC_RUNOUT;return rcTracks[id]={id,name:def.t,n,X,Z,H,K,A,B,V,L,end,len:end-RC_START,gates:[.25,.5,.75].map(k=>RC_START+(end-RC_START)*k),bad}
}
// Where on the track is this point? The search goes on from the last known place, so crossing streets do not confuse it.
function rcAt(t,x,z,i,span=14){let q=1e9,o=i;for(let j=Math.max(0,i-span);j<=Math.min(t.n-1,i+span);j++){const d=(t.X[j]-x)**2+(t.Z[j]-z)**2;if(d<q){q=d;o=j}}return o}
const rcAlong=(t,x,z,i)=>i*RC_STEP+(x-t.X[i])*Math.sin(t.H[i])+(z-t.Z[i])*Math.cos(t.H[i]),rcSide=(t,x,z,i)=>(x-t.X[i])*Math.cos(t.H[i])-(z-t.Z[i])*Math.sin(t.H[i]);
function rcPoint(t,s,d=0){const q=rcClamp(s/RC_STEP,0,t.n-1.001),i=Math.floor(q),k=q-i,h=t.H[i]+rcAngle(t.H[i+1]-t.H[i])*k;return [t.X[i]+(t.X[i+1]-t.X[i])*k+Math.cos(h)*d,t.Z[i]+(t.Z[i+1]-t.Z[i])*k-Math.sin(h)*d,h]}

/* ---- what stands on the street during a race ---- */
let rcArt=null;
function rcMats(){
 if(rcArt)return rcArt;const wall=tex(1024,256,(g,w,h)=>{
   g.fillStyle='#eceded';g.fillRect(0,0,w,h/2);g.fillStyle='#b5342c';g.fillRect(0,0,w,20);g.fillRect(0,h/2-16,w,16);g.fillStyle='#15181d';g.font='900 66px Golos,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('БРАТВА',w*.25,h*.255);g.fillText('ЗАОКСКИЙ',w*.75,h*.255);g.fillStyle='#9a9c9e';for(const x of [2,w/2])g.fillRect(x-2,0,4,h/2);
   for(let i=0;i<8;i++){g.fillStyle=i%2?'#c22f27':'#f1f1ee';g.fillRect(i*w/8,h/2,w/8,h/2)}g.fillStyle='#0000002e';g.fillRect(0,h-14,w,14)});
 wall.wrapS=T.RepeatWrapping;
 const arrow=tex(256,160,(g,w,h)=>{g.fillStyle='#b5342c';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);g.lineWidth=26;g.lineJoin='miter';for(const x of [62,140]){g.beginPath();g.moveTo(x,30);g.lineTo(x+50,h/2);g.lineTo(x,h-30);g.stroke()}});
 const word=(text,bg,fg,check)=>tex(1024,160,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);if(check)for(let i=0;i<26;i++)for(let j=0;j<4;j++)if((i+j)%2&&(i<6||i>19)){g.fillStyle='#fff';g.fillRect(i*40,j*40,40,40)}g.fillStyle=fg;g.font='900 104px Golos,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+6)});
 const lit=(map,o)=>new T.MeshStandardMaterial({map,roughness:.6,...o});
 return rcArt={wall:lit(wall,{side:T.DoubleSide}),arrow:lit(arrow,{side:T.DoubleSide,emissive:'#ffffff',emissiveMap:arrow,emissiveIntensity:.07}),start:lit(word('СТАРТ','#15181d','#fff')),finish:lit(word('ФИНИШ','#15181d','#fff',true),{emissive:'#ffffff',emissiveIntensity:.0}),gate:[1,2,3].map(n=>lit(word('ЭТАП '+n,'#b5342c','#fff'))),dark:new T.MeshStandardMaterial({color:'#1b1f25',roughness:.55,metalness:.4}),
  check:new T.MeshBasicMaterial({map:tex(256,64,(g,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f4f4f2':'#121315';g.fillRect(i*16,j*16,16,16)}}),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),line:new T.MeshBasicMaterial({color:'#f4f4f2',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
  flame:new T.MeshBasicMaterial({color:'#a9d2ff',transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false})}
}
const rcLift=(x,z)=>campus.north.railway.lift(x,z);
function rcBuild(t){
 const g=new T.Group(),m=rcMats(),lamps=[];g.name='race';
 const cross=(i,s,off)=>{const x=t.X[i]+Math.cos(t.H[i])*s*off,z=t.Z[i]-Math.sin(t.H[i])*s*off;for(let j=0;j<t.n;j+=3)if(Math.abs(j-i)*RC_STEP>34){const dx=x-t.X[j],dz=z-t.Z[j];const q=dx*dx+dz*dz,h=Math.min(t.A[j],t.B[j]);if(q<49&&q<(h+(j<i?.5:-.5))**2)return true}return false};
 const turn=i=>{for(let j=-5;j<=5;j++)if(Math.abs(t.K[rcClamp(i+j,0,t.n-1)])>.014)return true;return false};
 for(let from=0;from<t.n-1;from+=60){const p=[],u=[],n=[],idx=[];
  for(const s of [1,-1]){let last=-1;for(let i=from;i<=Math.min(from+60,t.n-1);i++){const half=(s>0?t.A:t.B)[i];if(cross(i,s,half)){last=-1;continue}
    const c=Math.cos(t.H[i])*s,e=-Math.sin(t.H[i])*s,b=p.length/3,q=i*RC_STEP/16*s,v=turn(i)?0:.5;
    for(const [o,y,k] of [[0,.03,.02],[.14,.88,.42],[.14,.88,.42],[.34,.88,.48],[.34,.88,.42],[.5,.03,.02]]){p.push(t.X[i]+c*(half+o),y+rcLift(t.X[i],t.Z[i]),t.Z[i]+e*(half+o));u.push(q,v+k)}
    n.push(-c,.16,-e,-c,.16,-e,0,1,0,0,1,0,c,.16,e,c,.16,e);
    if(last>=0)for(const a of [0,2,4])idx.push(last+a,last+a+1,b+a,b+a,last+a+1,b+a+1);last=b}}
  if(!idx.length)continue;const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setIndex(idx);const w=new T.Mesh(o,m.wall);w.receiveShadow=!PHONE;g.add(w)}
 // arrows on the outside of the turns
 const signs=[[],[]];for(let i=8;i<t.n-8;i+=3){const k=t.K[i];if(Math.abs(k)<.022)continue;const s=k>0?-1:1,half=(s>0?t.A:t.B)[i];if(!cross(i,s,half+.3))signs[k>0?0:1].push([i,s,half+.32])}
 signs.forEach((list,left)=>{if(!list.length)return;const q=new T.PlaneGeometry(1.75,1.1);if(!left){const uv=q.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,1-uv.getX(i))}const o=new T.InstancedMesh(q,m.arrow,list.length),M=new T.Object3D();
  list.forEach(([i,s,d],n)=>{M.position.set(t.X[i]+Math.cos(t.H[i])*s*d,1.5+rcLift(t.X[i],t.Z[i]),t.Z[i]-Math.sin(t.H[i])*s*d);M.rotation.y=t.H[i]+Math.PI+s*.75;M.updateMatrix();o.setMatrixAt(n,M.matrix)});o.frustumCulled=false;g.add(o)});
 // gates across the street
 const arch=(s,face,opt={})=>{const [x,z,h]=rcPoint(t,s),i=Math.round(s/RC_STEP),a=t.A[i]+.6,b=t.B[i]+.6,o=new T.Group(),w=a+b,mid=(a-b)/2,box=(X,Y,D,px,py,pz,k)=>{const q=new T.Mesh(new T.BoxGeometry(X,Y,D),k);q.position.set(px,py,pz);o.add(q);return q};
  o.position.set(x,rcLift(x,z),z);o.rotation.y=h;for(const px of [a,-b])for(const pz of [-.28,.28])box(.13,5.6,.13,px,2.8,pz,m.dark);for(const px of [a,-b])for(let y=.6;y<5.4;y+=.8)box(.07,.07,.62,px,y,0,m.dark);
  box(w+.3,.12,.62,mid,5.55,0,m.dark);box(w+.3,.12,.62,mid,4.3,0,m.dark);const p=new T.Mesh(new T.PlaneGeometry(Math.min(w-.2,7.4),1.15),face);p.position.set(mid,4.92,-.34);p.rotation.y=Math.PI;o.add(p);
  if(opt.lights){p.position.y=6.25;box(w+.3,.12,.3,mid,6.9,0,m.dark);const hold=box(3.5,1.06,.3,mid,4.92,-.2,m.dark);for(let k=0;k<4;k++){const l=new T.Mesh(new T.CircleGeometry(.36,24),new T.MeshBasicMaterial({color:'#2a2e34'}));l.position.set(mid+1.26-k*.84,4.92,-.37);l.rotation.y=Math.PI;o.add(l);lamps.push(l.material)}}
  if(opt.ground){const f=new T.Mesh(new T.PlaneGeometry(w-1.2,opt.ground),opt.check?m.check:m.line);f.rotation.x=-Math.PI/2;f.position.set(mid,.085,opt.at||0);f.renderOrder=1;o.add(f)}g.add(o)};
 arch(RC_START+15,m.start,{lights:1});arch(t.end,m.finish,{ground:1.8,check:1});t.gates.forEach((s,i)=>arch(s,m.gate[i]));
 for(let k=0;k<4;k++){const [x,z,h]=rcPoint(t,RC_START-Math.floor(k/2)*7+2.7,k%2?-1.75:1.75),f=new T.Mesh(new T.PlaneGeometry(2.1,.16),m.line);f.rotation.order='YXZ';f.rotation.set(-Math.PI/2,h,0);f.position.set(x,.085,z);g.add(f)}
 {const [x,z,h]=rcPoint(t,RC_START+3.4),i=RC_START/RC_STEP|0,f=new T.Mesh(new T.PlaneGeometry(t.A[i]+t.B[i],.35),m.line);f.rotation.order='YXZ';f.rotation.set(-Math.PI/2,h,0);f.position.set(x+Math.cos(h)*(t.A[i]-t.B[i])/2,.085,z-Math.sin(h)*(t.A[i]-t.B[i])/2);g.add(f)}
 g.traverse(o=>{o.userData.noCast=true;if(o!==g){o.updateMatrix();o.matrixAutoUpdate=false}});g.updateMatrixWorld(true);return {g,lamps}
}
// Cars standing at the kerb go away for the time of the race (only on this screen).
function rcClearStreet(t){
 const undo=[],zero=new T.Matrix4().makeScale(0,0,0),M=new T.Matrix4(),near=(x,z)=>{for(let j=0;j<t.n;j+=2){const d=(t.X[j]-x)**2+(t.Z[j]-z)**2;if(d<81&&d<(Math.max(t.A[j],t.B[j])+1.7)**2)return true}return false},gone=new Set(),flat=[];
 scene.traverse(o=>{if(!o.isInstancedMesh)return;if(o.material===campus.north.carM&&o.count>0&&!o.parent?.parent?.userData?.x){let hit=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const x=M.elements[12],z=M.elements[14];if(Math.abs(x)+Math.abs(z)<.01||!near(x,z))continue;undo.push([o,i,M.clone()]);o.setMatrixAt(i,zero);gone.add(x.toFixed(1)+','+z.toFixed(1));hit=true}if(hit)o.instanceMatrix.needsUpdate=true}else if(o.geometry.type==='PlaneGeometry')flat.push(o)});
 if(gone.size)for(const o of flat){let hit=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(gone.has(M.elements[12].toFixed(1)+','+M.elements[14].toFixed(1))){undo.push([o,i,M.clone()]);o.setMatrixAt(i,zero);hit=true}}if(hit)o.instanceMatrix.needsUpdate=true}
 const cars=mech.cars.filter(o=>o.root.visible&&!o.taken&&near(o.x,o.z));for(const o of cars)o.root.visible=o.shade.visible=false;
 return ()=>{for(const [o,i,q] of undo){o.setMatrixAt(i,q);o.instanceMatrix.needsUpdate=true}for(const o of cars)if(mech.cars.includes(o))o.root.visible=o.shade.visible=true};
}

/* ---- screens ---- */
const rcEl={};
{const box=document.createElement('div');box.id='rcAll';const S=(d,vb='0 0 24 24')=>`<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
 box.innerHTML=`<div id="rcHud" hidden><div class="rush"></div><div class="top"><div class="pos"><b>1</b><small>/4</small></div><div class="time"><b>0:00.0</b><small></small></div></div>
<svg class="car" viewBox="0 0 64 104"><path class="body" d="M14 22Q14 8 32 8T50 22V84Q50 96 32 96T14 84Z"/><path class="body" d="M18 40Q32 33 46 40L43 50H21ZM21 76H43L45 85Q32 90 19 85Z"/>
<path data-p="bumper" d="M12 14Q32 -4 52 14L48 18Q32 5 16 18Z"/><rect data-p="engine" x="22" y="17" width="20" height="16" rx="3"/><path data-p="gearbox" d="M28 37H36V52L40 57V68H24V57L28 52Z"/><rect data-p="fl" x="4" y="22" width="9" height="19" rx="3"/><rect data-p="fr" x="51" y="22" width="9" height="19" rx="3"/><rect data-p="rl" x="4" y="66" width="9" height="19" rx="3"/><rect data-p="rr" x="51" y="66" width="9" height="19" rx="3"/></svg>
<svg class="map" viewBox="0 0 100 100"><path class="a"/><path class="b"/><g></g></svg><div class="turn" hidden>${S('<path d="M6 21V13Q6 8 11 8H19M14 3L19 8L14 13" stroke-width="3"/>')}</div>
<div class="lights" hidden><i></i><i></i><i></i><i></i></div><div class="msg" hidden></div><div class="boost"><span>${PHONE?"Турбо":"Турбо · Shift"}</span><i><u></u></i></div></div>
<button id="rcNear" hidden></button>
<div id="rcAsk" hidden><b></b><div class="what"></div><div class="btns"><button data-a="yes" class="main">Принять гонку</button><button data-a="no">Не сейчас</button></div></div>
<div id="rcMenu" class="rcwin" hidden><div class="box"></div></div><div id="rcEnd" class="rcwin" hidden><div class="box"></div></div>
<div id="rcQuit" class="rcwin" hidden><div class="box small"><h3>Сойти с трассы?</h3><div class="btns"><button data-q="stay" class="main">Ехать дальше</button><button data-q="reset">Вернуть машину на дорогу</button><button data-q="leave">Сойти</button></div></div></div>`;
 document.body.append(box);const hud=box.querySelector('#rcHud'),q=s=>hud.querySelector(s);
 Object.assign(rcEl,{hud,pos:q('.pos b'),of:q('.pos small'),time:q('.time b'),best:q('.time small'),rush:q('.rush'),map:q('.map'),dots:q('.map g'),lights:q('.lights'),msg:q('.msg'),boost:q('.boost'),turn:q('.turn'),parts:Object.fromEntries([...hud.querySelectorAll('[data-p]')].map(e=>[e.dataset.p,e])),near:$('rcNear'),ask:$('rcAsk'),menu:$('rcMenu'),end:$('rcEnd'),quit:$('rcQuit')})}
const rcPath=t=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<t.n;i++){a=Math.min(a,t.X[i]);b=Math.max(b,t.X[i]);c=Math.min(c,t.Z[i]);d=Math.max(d,t.Z[i])}const k=88/Math.max(b-a,d-c),x=v=>50+(v-(a+b)/2)*k,z=v=>50+(v-(c+d)/2)*k;let s='';for(let i=RC_START/RC_STEP|0;i<=t.end/RC_STEP;i+=5)s+=(s?'L':'M')+x(t.X[i]).toFixed(1)+' '+z(t.Z[i]).toFixed(1);return {d:s,x,z}};
const rcSay=(text,sec=1.6,kind='')=>{if(!RC)return;rcEl.msg.textContent=text;rcEl.msg.className='msg '+kind;rcEl.msg.hidden=false;RC.msgT=sec};
const rcHero=()=>nickMe.name||names[selected]||'Ты';

/* ---- going to the grid ---- */
function raceBusy(){return !!RC||!!rcAsk}
const RC_SKILL=[[.87,.83,.79],[.985,.95,.915],[1.045,1.02,.99]],RC_LEVEL=['Легко','Нормально','Сложно'];   // how close to the limit the machine drives
function rcStart(o){   // {t,c,paint,grid,peer,host,bots}
 if(RC)rcFinish(true);if(duel||choosing)return;if(!started){started=true;reset();$('intro').hidden=true}
 let t;try{t=rcTrack(o.t)}catch(e){console.error(e);notify('Трасса не построилась');return}
 for(const e of [rcEl.menu,rcEl.end,rcEl.quit,rcEl.ask,rcEl.near])e.hidden=true;rcAsk=rcAsked=null;keys.clear();rcHeld.clear();$('garage').hidden=true;$('journal').hidden=true;netEl.netPanel.hidden=true;document.body.classList.remove('netpanel');$('padPanel')?.querySelector('[data-do=close]')?.click();
 overview=false;portraitMode=false;const back=[player.x,player.z];if(mech.riding||mech.driving)mech.toggleOut();back[0]=player.x;back[1]=player.z;
 const built=rcBuild(t),restore=rcClearStreet(t);scene.add(built.g);campus.north.railway.race=true;
 RC={t,o,back,built,restore,phase:'wait',clock:0,t0:o.peer?null:4.9,hold:true,fov:0,lamp:-1,msgT:0,hudT:0,parts:{bumper:0,engine:0,gearbox:0,fl:0,fr:0,rl:0,rr:0},boost:.4,clean:0,on:false,gear:0,shift:0,wall:0,lost:0,stuck:0,i:0,s:0,gate:0,splits:[],rivals:[],hits:0,cool:{},smoke:0,spec:{},place:1};
 const at=k=>rcPoint(t,RC_START-Math.floor(k/2)*7,k%2?-1.75:1.75),name=`${o.c}:${o.paint.slice(1)}~r${Math.random().toString(36).slice(2,8).padEnd(6,'x')}`;
 const [x,z,h]=at(o.grid);mechRace=RC_API;const car=mech.raceIn(name,x,z,h);if(!car){mechRace=null;RC.dead=true;rcFinish(true);notify('Машин слишком много, гонка не началась');return}
 RC.car=car;RC.i=rcAt(t,x,z,Math.round(RC_START/RC_STEP),30);
 if(o.peer)RC.rivals.push({id:o.peer,name:NET.players.get(o.peer)?.name||'Соперник',color:o.other,i:RC.i,s:RC_START,fin:null});
 const other=['#c48a16','#123a86','#e6e8ea','#1f5c3c','#6b3f9a'].filter(p=>p!==o.paint&&p!==o.other),kinds=mech.KINDS.filter(k=>k!=='bus'&&k!=='van');let grid=o.peer?2:0;
 for(let n=0;n<(o.bots||0);n++){if(grid===o.grid)grid++;const id=(selected+2+n*2)%7;RC.rivals.push({bot:1,id:'racebot'+n,name:names[id]||'Соперник '+(n+1),color:other[n],car0:`${kinds[(kinds.indexOf(o.c)+1+n*2+kinds.length)%kinds.length]}:${other[n].slice(1)}~bot${n}`,s:RC_START-Math.floor(grid/2)*7,lane:grid%2?-1.75:1.75,aim:0,u:0,skill:RC_SKILL[o.level??1][n],far:!!o.peer&&!o.host,i:RC.i,fin:null});grid++}
 for(const b of RC.rivals)if(b.bot)rcBotDraw(b,.001);
 {const c=new T.ConeGeometry(.13,1.1,10,1,true);c.rotateX(-Math.PI/2);c.translate(0,0,-.55);RC.flames=[-.45,.45].map(q=>{const f=new T.Mesh(c,rcMats().flame);f.position.set(q,.33,-car.spec.half+.05);f.visible=false;f.userData.noCast=true;car.root.add(f);return f});
  RC.bumper=new T.Mesh(new T.BoxGeometry(1.5,.2,.07),new T.MeshStandardMaterial({color:o.paint,roughness:.5}));RC.bumper.visible=false;RC.bumper.userData.noCast=true;car.root.add(RC.bumper);RC.tail=RC.bumper.clone();car.root.add(RC.tail);
  RC.puffs=Array.from({length:PHONE?5:9},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:rcPuff(),color:'#6d6f72',transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.life=0;scene.add(s);return s})}
 const p=rcPath(t);RC.view=p;for(const e of rcEl.map.querySelectorAll('path'))e.setAttribute('d',p.d);rcEl.dots.innerHTML=RC.rivals.map(r=>`<circle r="4.6" fill="${r.color}" stroke="#fff" stroke-width="1.4"/>`).join('')+'<circle r="6" fill="#fff" stroke="#b5342c" stroke-width="3"/>';
 for(const e of Object.values(rcEl.parts)){e.setAttribute('class','');e.dataset.lv=0}rcEl.hud.hidden=false;rcEl.lights.hidden=false;for(const l of rcEl.lights.children)l.className='';rcEl.of.textContent='/'+(RC.rivals.length+1);rcEl.hud.classList.toggle('alone',!RC.rivals.length);
 rcEl.best.textContent=rcBest[t.id]?'Рекорд '+rcTime(rcBest[t.id].t):(t.len/1000).toFixed(1).replace('.',',')+' км';document.body.classList.add('racing');rcSay(t.name,2.2,'title');rcHud();musicBox?.start?.();renderer.domElement.focus();
}
let rcPuffMap=null;const rcPuff=()=>rcPuffMap??=tex(64,64,(g)=>{const a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'#ffffffcc');a.addColorStop(.5,'#ffffff55');a.addColorStop(1,'#ffffff00');g.clearRect(0,0,64,64);g.fillStyle=a;g.fillRect(0,0,64,64)});
function rcFinish(quiet){   // leave the race: everything as it was before
 const r=RC;if(!r)return;RC=null;mechRace=null;scene.remove(r.built.g);r.built.g.traverse(o=>o.geometry?.dispose());for(const p of r.puffs||[]){scene.remove(p);p.material.dispose()}
 for(const b of r.rivals)if(b.bot)mech.dropOf(b.id);if(!r.dead)mech.raceOut(...r.back);r.restore();campus.north.railway.race=false;
 if(r.o.peer&&!r.gone)NET.bus?.send(r.o.peer,{k:'racebye'});
 if(r.car&&NET.on){const name=r.car.name;for(const ms of [900,2500])setTimeout(()=>{for(const id of NET.players.keys())NET.bus?.send(id,{k:'rmcar',v:name})},ms)}   // late pictures of it may have come after the first word
 rcEl.hud.hidden=rcEl.end.hidden=rcEl.quit.hidden=true;document.body.classList.remove('racing');keys.clear();rcHeld.clear();if(!quiet)renderer.domElement.focus();
}

/* ---- what mech.js asks ---- */
const RC_API={
 get hold(){return !RC||RC.hold||!rcEl.quit.hidden&&!RC.o.peer},get fov(){return RC?.fov||0},
 spec(car){const r=RC,p=r.parts,q=r.spec;if(q.of!==car){Object.assign(q,car.spec,RC_BASE);q.of=car}
  const slip=r.draft?1.06:1;q.vmax=(r.on?39:31)*slip*(1-.2*p.engine-.07*Math.max(p.rl,p.rr)-.05*p.bumper);q.drive=(r.on?12.5:7)*(1-.3*p.engine)*(r.shift>0?.12:1);q.lat=15*(1-.16*Math.max(p.fl,p.fr));q.grip=12*(1-.38*Math.max(p.rl,p.rr));
  if(r.phase==='done')q.drive=0;return q},
 steer(v,dt){const r=RC,c=r.car;if(!r.auto)return v+(r.parts.fl-r.parts.fr)*1.15*dt*Math.min(1,Math.abs(c.u)/8);
  const u=Math.max(4,Math.abs(c.u)),far=5+u*.42,[x,z]=rcPoint(r.t,r.s+far,(r.line||0)),a=rcAngle(Math.atan2(x-c.x,z-c.z)-c.h),k=RC_BASE.low+(RC_BASE.high-RC_BASE.low)*rcClamp(u/20,0,1);
  return c.steer+(rcClamp(Math.atan(RC_BASE.wheelbase*2*Math.sin(a)/far)/k,-1,1)-c.steer)*(1-Math.exp(-14*dt))},
 collide(car,off,at,hit,R,circles){
  const r=RC,t=r.t;let [x,z]=at();const i=rcAt(t,x,z,rcClamp(r.i+Math.round(off/RC_STEP),0,t.n-1),7),h=t.H[i],nx=Math.cos(h),nz=-Math.sin(h),d=rcSide(t,x,z,i);
  if(d>t.A[i]-R){r.wall=.16;hit(off,-nx,-nz,d-t.A[i]+R)}else if(d<R-t.B[i]){r.wall=.16;hit(off,nx,nz,R-t.B[i]-d)}
  const s=rcAlong(t,x,z,i);if(s<1)hit(off,Math.sin(h),Math.cos(h),1-s);else if(s>t.L-1)hit(off,-Math.sin(h),-Math.cos(h),s-t.L+1);
  for(const b of r.rivals){const o=b.car;if(!o||!o.root.visible||Math.abs(o.x-car.x)+Math.abs(o.z-car.z)>12)continue;for(const k of circles(o)){[x,z]=at();const dx=x-o.x-Math.sin(o.h)*k,dz=z-o.z-Math.cos(o.h)*k,q=Math.hypot(dx,dz);
   if(q<R*1.95&&q>1e-4){const vx=o.vx||0,vz=o.vz||0;car.vx-=vx;car.vz-=vz;r.soft=true;hit(off,dx/q,dz/q,R*1.95-q);r.soft=false;car.vx+=vx;car.vz+=vz}}}
 },
 hurt(off,nx,nz,v){   // which part took the blow
  const r=RC;if(!r||r.phase!=='go'||r.hold)return;if(v>2.2)r.clean=0;const a=Math.min(.42,(v-(r.soft?4.5:4))*(r.soft?.03:.042));if(a<=0)return;
  const c=r.car,s=Math.sin(c.h),k=Math.cos(c.h),front=nx*s+nz*k,left=nx*k-nz*s,p=r.parts,add=(n,q)=>{if(q>.012&&!(r.cool[n]>0)){r.cool[n]=.3;p[n]=Math.min(1,p[n]+q);(r.fresh??=new Set).add(n)}};
  if(front<-.35){add('bumper',a*1.5);add('engine',a*.75);add(left>.0?'fr':'fl',a*.45*(1-Math.abs(front)*.4))}
  if(Math.abs(left)>.45){add((off>0?'f':off<0?'r':'r')+(left>0?'r':'l'),a*1.15*Math.abs(left));if(!off)add('gearbox',a*.8);else add('gearbox',a*.3)}
  if(front>.5){add('rl',a*.5);add('rr',a*.5);add('gearbox',a)}r.hits++;r.boost=Math.max(0,r.boost-a*.25)},
 exit(){if(!RC)return;if(RC.phase==='done'){if(rcEl.end.hidden)rcResult();return}rcHeld.clear();keys.clear();rcEl.quit.hidden=!rcEl.quit.hidden},
 step(dt){rcStep(dt)}};
window.raceTurbo=on=>on?rcHeld.add('pad'):rcHeld.delete('pad');

/* ---- every frame ---- */
function rcReset(){const r=RC,c=r.car,[x,z,h]=rcPoint(r.t,Math.max(3,r.s-2));Object.assign(c,{x,z,h,vx:0,vz:0,u:0,w:0,steer:0});r.stuck=r.lost=0;r.boost=Math.max(r.boost,.15);r.kept=null;mech.raceSnap();rcSay('Машина снова на дороге',1.2)}
let rcDark=null,rcTold=0;   // nobody sits in the cars of the machine, so their glass is dark
function rcBotDraw(b,dt){const [x,z,h]=rcPoint(RC.t,b.s,b.lane),turn=RC.t.K[rcClamp(Math.round(b.s/RC_STEP),0,RC.t.n-1)];b.car=mech.ghost(b.id,b.car0,x,z,h+rcClamp((b.slip||0)/Math.max(b.u,6),-.25,.25),rcClamp(turn*9,-1,1),b.u,dt,0);if(b.car){if(!b.dark){b.dark=1;const m=rcDark??=Object.assign(CARS.glassMat().clone(),{opacity:.93});b.car.root.traverse(o=>{if(o.material===CARS.glassMat())o.material=m})}b.car.vx=Math.sin(h)*b.u;b.car.vz=Math.cos(h)*b.u}}
function rcBots(dt){
 const r=RC,t=r.t,me={s:r.s,lane:rcSide(t,r.car.x,r.car.z,r.i),u:r.car.u};
 if(r.o.peer){const h=r.rivals[0];h.lane=h.car?rcSide(t,h.car.x,h.car.z,h.i):0;h.u=h.car?.u||0;if(r.o.host&&!r.gone&&(r.botAt=(r.botAt||0)-dt)<=0&&r.rivals.length>1){r.botAt=.16;NET.bus.send(r.o.peer,{k:'racebots',v:r.rivals.slice(1).map(b=>[+b.s.toFixed(1),+b.lane.toFixed(2),+b.u.toFixed(1),b.fin==null?0:+b.fin.toFixed(2)])})}}
 for(const b of r.rivals)if(b.bot&&b.far&&!r.gone){b.s=Math.min(t.L-6,b.s+b.u*dt);if(b.to){b.to[0]+=b.u*dt;b.s+=(b.to[0]-b.s)*Math.min(1,dt*5);b.lane+=(b.to[1]-b.lane)*Math.min(1,dt*5);b.u+=(b.to[2]-b.u)*Math.min(1,dt*6)}rcBotDraw(b,dt)}
 else if(b.bot){
  const i=rcClamp(Math.round(b.s/RC_STEP),0,t.n-1),ahead=rcClamp(i+Math.round(4+b.u*.4),0,t.n-1),gap=me.s-b.s;let v=0;
  if(!r.hold)v=t.V[ahead<t.n?Math.min(i+2,t.n-1):i]*b.skill*(1+rcClamp(gap/240,-.2,.08));if(b.fin!=null)v=Math.max(0,Math.min(12,(t.L-8-b.s)*.6));
  let aim=rcClamp(t.K[ahead]*60,-1,1)*(Math.min(t.A[i],t.B[i])-1.9);
  for(const o of [me,...r.rivals.filter(q=>q!==b&&(q.bot||q.car&&!q.out))]){const d=o.s-b.s;if(d>0&&d<13+b.u*.25){const side=b.lane-o.lane;if(Math.abs(side)<2.15){aim=o.lane+(side>=0?2.3:-2.3);if(aim>t.A[i]-1.15)aim=o.lane-2.3;if(aim<-t.B[i]+1.15)aim=o.lane+2.3;if(d<6.2)v=Math.min(v,Math.max(3,o.u-1.5));else if(d<9)v=Math.min(v,o.u+1)}}else if(d>-5&&d<=0&&Math.abs(b.lane-o.lane)<2.3)aim=b.lane+(b.lane>=o.lane?1.5:-1.5)}
  if(!r.hold||b.fin!=null){b.u+=rcClamp(v-b.u,-13*dt,(b.u<8?6.4:5.6*(1-(b.u/36)**3))*dt);b.u=Math.max(0,b.u)}
  aim=rcClamp(aim,-t.B[i]+1.15,t.A[i]-1.15);const want=rcClamp((aim-b.lane)*1.6,-2.6,2.6)*Math.min(1,b.u/8);b.slip=(b.slip||0)+(want-(b.slip||0))*Math.min(1,dt*5);b.lane=rcClamp(b.lane+b.slip*dt,-t.B[i]+1.05,t.A[i]-1.05);b.s=Math.min(t.L-6,b.s+b.u*dt);
  if(b.fin==null&&b.s>=t.end-2.2)b.fin=r.time;rcBotDraw(b,dt)}
}
function rcStep(dt){
 const r=RC;if(!r)return;const t=r.t,c=r.car;if(!rcEl.quit.hidden&&!r.o.peer){dt=0;r.kept??=[c.vx,c.vz,c.w];c.vx=c.vz=c.w=0}else if(r.kept){[c.vx,c.vz,c.w]=r.kept;r.kept=null}
 r.clock+=dt;const now=r.o.peer?performance.now()/1000:r.clock;r.time=r.t0==null?-9:now-r.t0;
 // the lights: red, red, yellow, green, the same on the gantry and on the screen
 let lamp=-1;RC_LIGHTS.forEach((q,i)=>{if(r.time>=q)lamp=i});
 if(lamp!==r.lamp){r.lamp=lamp;const col=['#ff2a1f','#ff2a1f','#ffd92e','#35e567'];r.built.lamps.forEach((m,i)=>m.color.set(lamp===3?(i===3?col[3]:'#2a2e34'):i<=lamp?col[i]:'#2a2e34'));[...rcEl.lights.children].forEach((e,i)=>e.className=(lamp===3?i===3:i<=lamp)?['r','r','y','g'][i]:'');
  if(lamp>=0){tone(lamp===3?920:lamp===2?520:430,lamp===3?920:lamp===2?520:430,lamp===3?.55:.16);haptic(lamp===3?'good':'tap')}if(lamp===3){r.phase='go';r.hold=false;rcSay('Вперёд!',.9,'go');r.greenT=1.1;if(!rcTold){rcTold=1;setTimeout(()=>{if(RC===r)rcSay(PHONE?'Турбо: держи кнопку с молнией':'Турбо: держи Shift',4)},2600)}}}
 if(r.greenT>0&&(r.greenT-=dt)<=0)rcEl.lights.hidden=true;
 if(r.hold){c.vx=c.vz=c.w=0}
 r.i=rcAt(t,c.x,c.z,r.i,Math.ceil(4+Math.abs(c.u)*.1)+6);r.s=rcAlong(t,c.x,c.z,r.i);
 for(const k in r.cool)r.cool[k]-=dt;
 if(r.fresh?.size){const list=[...r.fresh].sort((a,b)=>r.parts[a]-r.parts[b]);r.fresh.clear();for(const n of list){const v=r.parts[n],lv=v<.2?0:v<.45?1:v<.72?2:3,e=rcEl.parts[n],was=+(e.dataset.lv||0);e.setAttribute('class','h'+lv+' pop');clearTimeout(e.off);e.off=setTimeout(()=>e.setAttribute('class','h'+lv),420);if(lv!==was&&lv>1&&r.phase==='go')rcSay({bumper:'Бампер',engine:'Двигатель',gearbox:'Коробка передач',fl:'Левое переднее колесо',fr:'Правое переднее колесо',rl:'Левое заднее колесо',rr:'Правое заднее колесо'}[n]+(lv>2?' · сильная поломка':' · повреждение'),1.5,'bad');e.dataset.lv=lv}}
 const dir=t.H[r.i],turn=rcAngle(dir-c.h);
 if(r.wall>0){r.wall-=dt;if(Math.abs(turn)<1.3&&Math.abs(c.u)>1.5)c.h=rcAngle(c.h+turn*Math.min(1,dt*2.6))}
 if(r.phase==='go'){
  // turbo: filled by slides, by clean driving and in the slipstream of a rival
  const up=keys.has('KeyW')||keys.has('ArrowUp'),press=rcHeld.size>0;r.clean+=dt;r.draft=false;
  for(const b of r.rivals)if(b.car){const f=b.s-r.s;if(f>4&&f<16&&Math.abs(rcSide(t,b.car.x,b.car.z,b.i)-rcSide(t,c.x,c.z,r.i))<1.5&&c.u>14)r.draft=true}
  const fill=(c.slide>2.2&&c.u>6?.24:0)+(r.clean>2&&c.u>18?.042:0)+(r.draft?.09:0);
  if(!r.on)r.boost=Math.min(1,r.boost+fill*dt);const can=press&&up&&r.boost>(r.on?0:.06);if(can&&!r.on){tone(180,760,.35);haptic('door')}r.on=can;if(can)r.boost=Math.max(0,r.boost-.36*dt);
  // gears: a damaged gearbox shifts slowly
  const gear=[6,12,18.5,25].filter(q=>c.u>q).length;if(gear>r.gear)r.shift=.05+.6*r.parts.gearbox;r.gear=gear;r.shift-=dt;
  // wrong way, stuck
  const go=c.vx*Math.sin(dir)+c.vz*Math.cos(dir);if(Math.abs(turn)>1.9&&Math.hypot(c.vx,c.vz)>1.5&&go<0||Math.abs(turn)>2.2){r.lost+=dt;if(r.lost>.9)rcSay('Едешь обратно',.4,'bad')}else r.lost=0;
  if(up&&Math.abs(c.u)<1.2)r.stuck+=dt;else r.stuck=Math.max(0,r.stuck-dt*2);if(r.stuck>2.2||r.lost>4)rcReset();
  while(r.gate<3&&r.s>=t.gates[r.gate]){r.splits.push(r.time);const old=rcBest[t.id]?.s?.[r.gate],d=old?r.time-old:null;r.gate++;tone(660,880,.14);haptic('pick');rcSay('Этап '+r.gate+' · '+rcTime(r.time)+(d==null?'':'  '+(d<=0?'−':'+')+Math.abs(d).toFixed(1)),1.7,d==null?'':d<=0?'good':'bad')}
  if(r.s>=t.end-2.2&&r.gate===3){r.phase='done';r.fin=r.time;r.auto=true;r.on=false;r.endT=1.5;rcOver();if(r.o.peer)NET.bus.send(r.o.peer,{k:'racefin',v:+r.fin.toFixed(2)})}
 }else if(r.phase==='done'){const f=Math.exp(-dt*(r.s>t.L-20?2.6:.7));c.vx*=f;c.vz*=f;if(r.endT>0&&(r.endT-=dt)<=0)rcResult()}
 if(r.pilot&&r.phase==='go'){r.auto=true;const v=Math.min(t.V[Math.min(r.i+1,t.n-1)],t.V[Math.min(r.i+Math.round(c.u*.25),t.n-1)]);keys[c.u<v?'add':'delete']('KeyW');keys[c.u>v+2?'add':'delete']('KeyS')}
 if(r.time>-2||r.hold)rcBots(dt);
 for(const b of r.rivals)if(!b.bot){const o=mech.carOf(b.id);b.car=o?.root.visible?o:null;if(b.car){b.i=rcAt(t,o.x,o.z,b.i,26);b.s=rcAlong(t,o.x,o.z,b.i)}}
 // looks
 r.fov+=((r.on?11:0)-r.fov)*Math.min(1,dt*6);for(const f of r.flames){f.visible=r.on;if(r.on){f.scale.set(1,1,.8+Math.random()*.7)}}
 {const d=r.parts.bumper,b=r.bumper;r.tail.visible=b.visible=d>.72;if(b.visible){r.tail.position.set(-.1,.25+Math.sin(r.clock*17)*.02*Math.min(1,c.u/10),-c.spec.half-.04);r.tail.rotation.set(-.3,0,-.24+Math.sin(r.clock*11)*.04);b.position.set(.12,.27+Math.sin(r.clock*19)*.02*Math.min(1,c.u/10),c.spec.half+.03);b.rotation.set(.35,0,.2+Math.sin(r.clock*13)*.04)}}
 const e=r.parts.engine;if(e>.45&&(r.smoke-=dt)<=0&&r.phase!=='wait'){r.smoke=e>.72?.09:.2;const s=r.puffs[r.puffN=((r.puffN||0)+1)%r.puffs.length];s.visible=true;s.life=1;s.material.color.set(e>.72?'#9b9ea2':'#d3d5d7');s.position.set(c.x+Math.sin(c.h)*1.5,1,c.z+Math.cos(c.h)*1.5)}
 for(const s of r.puffs)if(s.visible){s.life-=dt*.95;if(s.life<=0){s.visible=false;continue}s.position.y+=dt*1.5;s.position.x+=c.vx*.62*dt;s.position.z+=c.vz*.62*dt;s.scale.setScalar(.9+(1-s.life)*2.4);s.material.opacity=.85*Math.sqrt(s.life)}
 if(r.msgT>0&&(r.msgT-=dt)<=0)rcEl.msg.hidden=true;
 if(r.o.peer)rcNetStep();
 if((r.hudT-=dt)<=0){r.hudT=.066;rcHud()}
}
function rcOrder(){const r=RC,l=[{me:1,name:rcHero(),color:r.o.paint,s:r.s,fin:r.fin??null},...r.rivals];return l.sort((a,b)=>a.fin!=null&&b.fin!=null?a.fin-b.fin:a.fin!=null?-1:b.fin!=null?1:(a.out?1:0)-(b.out?1:0)||b.s-a.s)}
function rcHud(){
 const r=RC,t=r.t,l=rcOrder(),p=l.findIndex(q=>q.me)+1,put=(e,v)=>{if(e.textContent!==v)e.textContent=v};put(rcEl.pos,String(p));put(rcEl.time,rcTime(Math.max(0,r.fin??r.time)));
 const full=Math.round(r.boost*100);rcEl.boost.style.setProperty('--full',full+'%');rcEl.boost.classList.toggle('on',r.on);const pad=document.querySelector('.padbtn[data-pad=turbo]');if(pad){pad.style.setProperty('--full',full+'%');pad.classList.toggle('ready',full>=25)}
 rcEl.rush.style.opacity=r.on?.85:c0(r.car.u);const d=rcEl.dots.children;r.rivals.forEach((b,i)=>{const [x,z]=b.car?[b.car.x,b.car.z]:rcPoint(t,b.s);d[i].setAttribute('transform',`translate(${r.view.x(x).toFixed(1)} ${r.view.z(z).toFixed(1)})`)});d[r.rivals.length].setAttribute('transform',`translate(${r.view.x(r.car.x).toFixed(1)} ${r.view.z(r.car.z).toFixed(1)})`);
 // the next sharp turn
 let k=0;const far=Math.min(t.n-1,r.i+Math.round((16+r.car.u*2.1)/RC_STEP));for(let i=r.i+4;i<far;i++)if(Math.abs(t.K[i])>.028){k=t.K[i];break}const show=!!k&&r.phase==='go';if(rcEl.turn.hidden===show)rcEl.turn.hidden=!show;if(show)rcEl.turn.classList.toggle('left',k>0);
}
const c0=u=>Math.max(0,Math.min(.3,(u-26)*.05)).toFixed(2);
function rcOver(){   // my own finish: the record
 const r=RC,id=r.t.id,old=rcBest[id]?.t;r.record=!old||r.fin<old;r.old=old;if(r.record){rcBest[id]={t:+r.fin.toFixed(2),s:r.splits.map(v=>+v.toFixed(2)),c:r.o.c};try{localStorage.setItem('bratva-race-best',JSON.stringify(rcBest))}catch{}}
 const p=rcOrder().findIndex(q=>q.me)+1;rcSay(r.rivals.length?p+' место · '+rcTime(r.fin):'Финиш · '+rcTime(r.fin),2.5,'title');tone(520,1040,.5);haptic('good');
}
const rcEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function rcResult(){
 const r=RC;if(!r)return;const l=rcOrder(),p=l.findIndex(q=>q.me)+1,net=!!r.o.peer,box=rcEl.end.firstElementChild;
 box.innerHTML=`<header><div><small>${rcEsc(r.t.name)}</small><h3>${r.fin==null?'Не доехал':r.rivals.length?p+' место':'Финиш'}</h3></div><div class="res"><b>${rcTime(r.fin)}</b><small>${r.fin==null?'':r.record?(r.old?'Новый рекорд, быстрее на '+(r.old-r.fin).toFixed(1)+' с':'Первое время на этой трассе'):'Рекорд '+rcTime(r.old)}</small></div></header>
 <ol>${l.map((q,i)=>`<li class="${q.me?'me':''}"><b>${i+1}</b><i style="background:${q.color}"></i><span>${rcEsc(q.name)}</span><em>${q.fin!=null?rcTime(q.fin):q.out?'сошёл':q.me?'—':'едет'}</em></li>`).join('')}</ol>
 <div class="btns"><button data-e="again" class="main">${net?(r.wantMe?'Жду соперника…':r.wantHim?'Реванш! Соперник готов':'Реванш'):'Ещё раз'}</button>${net?'':'<button data-e="menu">Другая трасса</button>'}<button data-e="leave">Выйти</button></div>`;
 rcEl.end.hidden=false;rcEl.msg.hidden=true;
 if(!r.paid&&r.fin!=null&&p===1&&l.length>1){r.paid=true;LIFE.w++;lifeAdd(3,100,'Победа в гонке')}
}
setInterval(()=>{if(RC&&!rcEl.end.hidden&&RC.rivals.some(b=>b.fin==null&&!b.out)&&!phonePaused){const b=rcEl.end.querySelectorAll('li').length;if(b)rcResult()}},1000);
rcEl.end.onclick=e=>{const k=e.target.closest('[data-e]')?.dataset.e;if(!k||!RC)return;const o=RC.o;haptic('tap');
 if(k==='leave'){rcFinish()}else if(k==='menu'){rcFinish();rcMenu()}else if(o.peer){const r=RC;if(r.gone){notify('Соперник уже ушёл');return}if(r.wantMe)return;r.wantMe=true;NET.bus.send(o.peer,{k:'raceagain'});rcResult();rcAgain()}else rcStart({...o})};
rcEl.quit.onclick=e=>{const k=e.target.closest('[data-q]')?.dataset.q;if(!k)return;haptic('tap');rcEl.quit.hidden=true;if(!RC)return;if(k==='leave')rcFinish();else{if(k==='reset')rcReset();renderer.domElement.focus()}};

/* ---- choosing a track and a car ---- */
function rcMenu(to=null){
 if(RC||duel||choosing||!$('choose').hidden||heroNeeded())return;rcPick.to=to;if(!mech.KINDS.includes(rcPick.c))rcPick.c='sedan';keys.clear();const p=to&&NET.players.get(to);
 const draw=()=>{const box=rcEl.menu.firstElementChild,keep=box.querySelector('.cars')?.scrollLeft||0;
  box.innerHTML=`<header><h3>${p?'Гонка: '+rcEsc(p.name):'Гонка'}</h3><button data-m="close" aria-label="Закрыть">Закрыть</button></header>
  <div class="tracks">${RC_DEFS.map(d=>{const t=rcShape(d.id);return `<button data-t="${d.id}" class="${d.id===rcPick.t?'on':''}"><svg viewBox="0 0 100 100">${t.svg}</svg><b>${d.t}</b><small>${(t.len/1000).toFixed(1).replace('.',',')} км${rcBest[d.id]?' · '+rcTime(rcBest[d.id].t):''}</small></button>`}).join('')}</div>
  <div class="cars">${mech.KINDS.map(k=>`<button data-c="${k}" class="${k===rcPick.c?'on':''}"><img alt="" src="${rcPhoto(k)}"><b>${k==='blue'?'Альфа':k==='yellow'?'Шмель':mech.specOf(k).title}</b></button>`).join('')}</div>
  <footer><div class="seg">${(p?[[0,'Вдвоём'],[2,'И два бота']]:[[3,'Три бота'],[1,'Один бот'],[0,'На время']]).map(([v,x])=>`<button data-s="${v}" class="${v===(p?rcPick.bots||0:rcPick.solo)?'on':''}">${x}</button>`).join('')}</div>${(p?rcPick.bots:rcPick.solo)?`<div class="seg">${RC_LEVEL.map((x,v)=>`<button data-l="${v}" class="${v===(rcPick.level??1)?'on':''}">${x}</button>`).join('')}</div>`:''}<button data-m="go" class="main">${p?'Вызвать на гонку':'На старт'}</button></footer>`;
  box.querySelector('.cars').scrollLeft=keep};
 draw();rcEl.menu.hidden=false;netEl.netPanel.hidden=true;document.body.classList.remove('netpanel');
 rcEl.menu.onclick=e=>{if(e.target===rcEl.menu){close();return}const b=e.target.closest('button');if(!b)return;haptic('tap');const d=b.dataset;
  if(d.t)rcPick.t=d.t;if(d.c)rcPick.c=d.c;if(d.s){if(p)rcPick.bots=+d.s;else rcPick.solo=+d.s}if(d.l)rcPick.level=+d.l;if(d.t||d.c||d.s||d.l){draw();return}
  if(d.m==='close'){close();return}
  if(d.m==='go'){try{localStorage.setItem('bratva-race',JSON.stringify({t:rcPick.t,c:rcPick.c,solo:rcPick.solo,level:rcPick.level??1,bots:rcPick.bots||0}))}catch{}close();if(to)rcInvite(to);else rcStart({t:rcPick.t,c:rcPick.c,paint:rcPaint(),grid:rcPick.solo,bots:rcPick.solo,level:rcPick.level??1})}};
 const close=()=>{rcEl.menu.hidden=true;if(started)renderer.domElement.focus()};rcEl.menu.close=close;
}
const rcShots={};function rcPhoto(k){const key=k+rcPaint();if(rcShots[key])return rcShots[key];try{return rcShots[key]=NET.carPhoto(k)}catch{return ''}}

/* ---- with a friend ---- */
const rcOk=m=>RC_DEFS.some(d=>d.id===m.t)&&mech.KINDS.includes(m.c),rcHex=(v,d='#123a86')=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():d;
function rcInvite(id){const p=NET.players.get(id);if(!p||RC||duel)return;if(p.busy){notify(p.name+' сейчас занят');return}
 rcAsked={id,t:rcPick.t,c:rcPick.c,bots:rcPick.bots||0,level:rcPick.level??1,until:performance.now()+33000};NET.bus.send(id,{k:'race',t:rcPick.t,c:rcPick.c,p:rcPaint(),n:rcPick.bots||0});notify('Вызов отправлен, жду ответа: '+p.name)}
const rcPair=(a,b)=>a===b?(b==='#e6e8ea'?'#17191e':'#e6e8ea'):b;   // two cars of one colour cannot be told apart
function rcHost(id,paint,o){const mine=rcPaint(),his=rcPair(mine,rcHex(paint));NET.bus.send(id,{k:'racego',t:o.t,c:o.c,p:his,q:mine,n:o.bots||0});rcStart({t:o.t,c:o.c,paint:mine,other:his,grid:0,peer:id,host:true,bots:o.bots||0,level:o.level??1});if(RC)RC.ping=[]}
function raceMessage(id,p,m){
 const mine=RC?.o.peer===id;
 if(m.k==='race'){if(!rcOk(m))return;if(rcAsked?.id===id){if(NET.bus.id<id){const o=rcAsked;rcAsked=null;rcHost(id,m.p,o)}return}
  if(RC||rcAsk||NET.ask||duel||choosing||!started){NET.bus.send(id,{k:'raceno',busy:1});return}
  rcAsk={id,t:m.t,c:m.c,p:rcHex(m.p),until:performance.now()+30000};const t=rcShape(m.t),k=m.c;rcEl.ask.firstElementChild.textContent=p.name+' вызывает тебя на гонку';
  rcEl.ask.querySelector('.what').innerHTML=`<svg viewBox="0 0 100 100">${t.svg}</svg><div><b>${t.name}</b><small>${(t.len/1000).toFixed(1).replace('.',',')} км</small></div><img alt="" src="${rcPhoto(k)}"><div><b>${k==='blue'?'Альфа':k==='yellow'?'Шмель':mech.specOf(k).title}</b><small>${m.n===2?'И два бота':'Машины равны'}</small></div>`;rcEl.ask.hidden=false;haptic('call')}
 else if(m.k==='raceyes'){const o=rcAsked;if(o?.id===id&&!duel&&!choosing&&started&&!RC){rcAsked=null;rcHost(id,m.p,o)}else NET.bus.send(id,{k:'racebye'})}
 else if(m.k==='raceno'){if(rcAsked?.id===id){rcAsked=null;notify(m.busy?p.name+' сейчас занят':p.name+' отказался от гонки')}}
 else if(m.k==='racego'){if(!rcOk(m))return;if(!(NET.raceYes===id||rcAsked?.id===id||mine&&RC.wantMe)||duel||choosing){NET.bus.send(id,{k:'racebye'});return}NET.raceYes=null;if(mine)RC.gone=true;
  rcStart({t:m.t,c:m.c,paint:rcHex(m.p),other:rcHex(m.q),grid:1,peer:id,host:false,bots:m.n===2?2:0,level:1});if(RC){RC.ping=[];NET.bus.send(id,{k:'racep',a:Math.round(performance.now())})}}
 else if(m.k==='racep'&&mine){const now=performance.now();if(RC.o.host){NET.bus.send(id,{k:'racep',a:m.a,b:Math.round(now)});return}   // the guest learns the difference of the clocks
  if(!Number.isFinite(m.a)||!Number.isFinite(m.b))return;const rtt=now-m.a;RC.ping.push([rtt,m.b+rtt/2-now]);if(RC.ping.length<5)NET.bus.send(id,{k:'racep',a:Math.round(performance.now())});else{RC.off=RC.ping.sort((a,b)=>a[0]-b[0])[0][1];NET.bus.send(id,{k:'racerdy'})}}
 else if(m.k==='racerdy'&&mine&&RC.o.host&&RC.t0==null){const at=performance.now()+5200;RC.t0=at/1000;NET.bus.send(id,{k:'racelight',at:Math.round(at)})}
 else if(m.k==='racelight'&&mine&&!RC.o.host&&Number.isFinite(m.at))RC.t0=(m.at-(RC.off||0))/1000;
 else if(m.k==='racefin'&&mine&&Number.isFinite(m.v)){const b=RC.rivals[0];b.fin=Math.max(5,m.v);b.s=RC.t.end;if(RC.phase==='go'){rcSay(b.name+' финишировал. У тебя 60 секунд',2.6);RC.left=performance.now()+60000}if(!rcEl.end.hidden)rcResult()}
 else if(m.k==='racebots'&&mine&&!RC.o.host&&Array.isArray(m.v)){m.v.slice(0,3).forEach((v,i)=>{const b=RC.rivals[i+1];if(!b||!Array.isArray(v)||!v.every(Number.isFinite))return;b.to=[rcClamp(v[0],0,RC.t.L),rcClamp(v[1],-6,6),rcClamp(v[2],0,60)];if(v[3]&&b.fin==null)b.fin=v[3]})}
 else if(m.k==='racebye'){if(rcAsk?.id===id){rcAsk=null;rcEl.ask.hidden=true}if(mine&&!RC.gone){RC.gone=true;RC.rivals[0].out=RC.rivals[0].fin==null;if(RC.t0==null){const n=p.name;rcFinish();notify(n+' вышел из гонки')}else{rcSay(p.name+' сошёл с трассы',2);if(!rcEl.end.hidden)rcResult()}}}
 else if(m.k==='raceagain'&&mine){RC.wantHim=true;if(!rcEl.end.hidden)rcResult();rcAgain()}
}
function rcAgain(){const r=RC;if(r?.wantMe&&r.wantHim&&r.o.host){r.gone=true;const {peer,other,t,c,bots,level}=r.o;rcHost(peer,other,{t,c,bots,level})}}
function raceGone(id){if(rcAsk?.id===id){rcAsk=null;rcEl.ask.hidden=true}if(rcAsked?.id===id)rcAsked=null;if(rcPick.to===id)rcEl.menu.hidden=true;if(RC?.o.peer===id&&!RC.gone){RC.gone=true;RC.rivals[0].out=RC.rivals[0].fin==null;RC.rivals[0].car=null;if(RC.t0==null)rcFinish();else{rcSay('Соперник отключился',2);if(!rcEl.end.hidden)rcResult()}}}
function rcNetStep(){const r=RC,now=performance.now();r.born??=now;if(r.t0==null&&now-r.born>20000){rcFinish();notify('Соперник не вышел на старт');return}if(r.left&&now>r.left&&r.phase==='go'){r.left=0;r.phase='done';r.auto=true;r.endT=.4}}
rcEl.ask.onclick=e=>{const a=e.target.dataset?.a;if(!a||!rcAsk)return;const id=rcAsk.id;rcAsk=null;rcEl.ask.hidden=true;if(a==='yes'){NET.raceYes=id;NET.bus.send(id,{k:'raceyes',p:rcPaint()});notify('Едем на старт…')}else NET.bus.send(id,{k:'raceno'})};
function raceRow(p){const b=document.createElement('button');uiIcon(b,'flag','Вызвать на гонку');b.disabled=!!p.busy;b.onclick=()=>{netEl.netPanel.hidden=true;document.body.classList.remove('netpanel');rcMenu(p.id)};return b}
function raceNear(p,roam){const now=performance.now();if(rcAsk&&now>rcAsk.until){NET.bus.send(rcAsk.id,{k:'raceno'});rcAsk=null;rcEl.ask.hidden=true}if(rcAsked&&now>rcAsked.until){rcAsked=null;notify('Нет ответа')}
 const show=!!p&&!RC&&!rcAsk&&rcEl.menu.hidden;if(rcEl.near.hidden===show)rcEl.near.hidden=!show;if(show){rcEl.near.to=p.id;rcEl.near.classList.toggle('wait',rcAsked?.id===p.id)}}
uiIcon(rcEl.near,'flag','Вызвать на гонку'+(PHONE?'':' · H'));netEl.netFight.after(rcEl.near);
rcEl.near.onclick=()=>{if(!rcAsked)rcMenu(rcEl.near.to)};

/* ---- buttons and keys ---- */
{const b=document.createElement('button');b.id='raceBtn';b.textContent='Гонка';b.onclick=()=>rcMenu();$('start').after(b);
 const d=document.createElement('button');d.id='raceOpen';d.onclick=()=>rcMenu(!rcEl.near.hidden?rcEl.near.to:null);document.body.append(d);const x=document.createElement('button');x.id='raceExit';x.onclick=()=>RC_API.exit();x.setAttribute('aria-label','Сойти с трассы');document.body.append(x);
 const flag=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'><path d='M5 21V3.500M5 4.500h14v10H5'/><path d='M5 4.500h4.700v3.300H5zM14.300 4.500H19v3.300h-4.700zM9.700 7.800h4.600v3.400H9.700zM5 11.200h4.700v3.300H5zM14.300 11.200H19v3.300h-4.700z' fill='#000' stroke='none'/></svg>`,door=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M13 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M4 12h10M10.500 8.500L14 12l-3.500 3.500'/></svg>`,st=document.createElement('style'),u=s=>`url("data:image/svg+xml,${encodeURIComponent(s).replace(/'/g,'%27')}")`;st.textContent=`#raceOpen,.i-flag{--i:${u(flag)}}#raceExit{--i:${u(door)}}`;document.head.append(st);
 setTimeout(()=>{const dock=$('dock');d.title='Гонка'+(PHONE?'':' · H');d.setAttribute('aria-label','Гонка');$('garageOpen')?.after(d);dock.append(x);for(const q of document.querySelectorAll('#padPanel [data-page=game] .quick')){const g=document.createElement('button');g.textContent='Гонка';g.dataset.in=PHONE?'walk car':'walk';g.onclick=e=>{e.stopPropagation();q.closest('#padPanel').querySelector('[data-do=close]').click();if(RC)RC_API.exit();else rcMenu()};q.prepend(g)}
  document.querySelector('#padPanel dl')?.insertAdjacentHTML('beforeend','<div><dt>Гонка, вызвать на гонку</dt><dd>H</dd></div><div><dt>Турбо в гонке</dt><dd>Shift</dd></div>')},0);
 const roam=()=>started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden&&regBox.hidden&&meBox.hidden;
 addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(!rcEl.menu.hidden){if(e.code==='Escape'||e.code==='KeyH'){stop();rcEl.menu.close()}else if(e.code==='Enter'){stop();rcEl.menu.querySelector('[data-m=go]').click()}else if(!/^Tab$/.test(e.code))e.stopImmediatePropagation();return}
  if(!RC){if(e.code==='KeyH'&&!e.repeat&&roam()){stop();rcMenu(!rcEl.near.hidden?rcEl.near.to:null)}return}
  if(/^Shift/.test(e.code)){rcHeld.add('key');e.preventDefault();return}
  if(e.code==='Escape'){stop();RC_API.exit();return}if(e.code==='Enter'&&!rcEl.end.hidden){stop();rcEl.end.querySelector('[data-e=again]').click();return}
  if(e.code==='KeyR'){stop();if(!e.repeat&&RC.phase==='go'&&Math.abs(RC.car.u)<6)rcReset();return}
  if(/^(KeyB|KeyM|KeyG|KeyH|KeyE|Tab|Digit\d|Numpad\d)$/.test(e.code))stop()},true);
 addEventListener('keyup',e=>{if(/^Shift/.test(e.code))rcHeld.delete('key')},true);addEventListener('blur',()=>rcHeld.clear());
 $('menuBack').addEventListener('click',()=>rcFinish(true),true);
}
window.__race={start:rcStart,track:rcTrack,defs:RC_DEFS,menu:rcMenu,result:()=>rcResult(),leave:()=>rcFinish(),get now(){return RC},pilot(v=true){if(RC)RC.pilot=v}};   // for the tests
window.CR_SPRITE={"face.1":[0.0,0.0],"face.2":[6.667,0.0],"face.3":[13.333,0.0],"face.4":[20.0,0.0],"face.5":[26.667,0.0],"face.6":[33.333,0.0],"face.7":[40.0,0.0],"face.8":[46.667,0.0],"face.9":[53.333,0.0],"face.10":[60.0,0.0],"face.11":[66.667,0.0],"face.12":[73.333,0.0],"face.13":[80.0,0.0],"face.14":[86.667,0.0],"face.15":[93.333,0.0],"face.16":[100.0,0.0],"cut.0.4":[0.0,11.111],"cut.0.3":[6.667,11.111],"cut.0.0":[13.333,11.111],"cut.0.5":[20.0,11.111],"cut.0.2":[26.667,11.111],"cut.0.1":[33.333,11.111],"cut.0.6":[40.0,11.111],"cut.17.4":[46.667,11.111],"cut.18.4":[53.333,11.111],"cut.6.4":[60.0,11.111],"cut.7.4":[66.667,11.111],"cut.16.4":[73.333,11.111],"cut.15.4":[80.0,11.111],"cut.4.4":[86.667,11.111],"cut.5.4":[93.333,11.111],"cut.13.4":[100.0,11.111],"cut.14.4":[0.0,22.222],"cut.9.4":[6.667,22.222],"cut.11.4":[13.333,22.222],"cut.10.4":[20.0,22.222],"cut.8.4":[26.667,22.222],"brow.1":[33.333,22.222],"brow.2":[40.0,22.222],"brow.3":[46.667,22.222],"brow.4":[53.333,22.222],"brow.5":[60.0,22.222],"brow.6":[66.667,22.222],"beard.1":[73.333,22.222],"beard.2":[80.0,22.222],"beard.3":[86.667,22.222],"beard.4":[93.333,22.222],"beard.5":[100.0,22.222],"beard.6":[0.0,33.333],"beard.7":[6.667,33.333],"beard.8":[13.333,33.333],"beard.9":[20.0,33.333],"top.tee":[26.667,33.333],"top.longsleeve":[33.333,33.333],"top.tank":[40.0,33.333],"top.crop":[46.667,33.333],"top.polo":[53.333,33.333],"top.shirt":[60.0,33.333],"top.shirtshort":[66.667,33.333],"top.blouse":[73.333,33.333],"top.sweater":[80.0,33.333],"top.turtleneck":[86.667,33.333],"top.hoodie":[93.333,33.333],"top.dress":[100.0,33.333],"top.sundress":[0.0,44.444],"top.longdress":[6.667,44.444],"top.knitdress":[13.333,44.444],"outer.denimjacket":[20.0,44.444],"outer.leatherjacket":[26.667,44.444],"outer.bomber":[33.333,44.444],"outer.blazer":[40.0,44.444],"outer.cardigan":[46.667,44.444],"outer.vest":[53.333,44.444],"outer.puffer":[60.0,44.444],"outer.coat":[66.667,44.444],"outer.parka":[73.333,44.444],"bot.jeans":[80.0,44.444],"bot.slim":[86.667,44.444],"bot.wide":[93.333,44.444],"bot.classic":[100.0,44.444],"bot.joggers":[0.0,55.556],"bot.cargo":[6.667,55.556],"bot.shorts":[13.333,55.556],"bot.sportshorts":[20.0,55.556],"bot.leggings":[26.667,55.556],"bot.skirt":[33.333,55.556],"bot.pleated":[40.0,55.556],"bot.pencil":[46.667,55.556],"bot.longskirt":[53.333,55.556],"shoe.sneakers":[60.0,55.556],"shoe.hightops":[66.667,55.556],"shoe.boots":[73.333,55.556],"shoe.classicshoes":[80.0,55.556],"shoe.loafers":[86.667,55.556],"shoe.heels":[93.333,55.556],"shoe.flats":[100.0,55.556],"shoe.highboots":[0.0,66.667],"shoe.winterboots":[6.667,66.667],"shoe.sandals":[13.333,66.667],"hat.cap":[20.0,66.667],"hat.capback":[26.667,66.667],"hat.beanie":[33.333,66.667],"hat.pompom":[40.0,66.667],"hat.earflap":[46.667,66.667],"hat.fedora":[53.333,66.667],"hat.straw":[60.0,66.667],"hat.bandana":[66.667,66.667],"hat.headscarf":[73.333,66.667],"hat.headband":[80.0,66.667],"hat.hood":[86.667,66.667],"hat.phones":[93.333,66.667],"eye.round":[100.0,66.667],"eye.square":[0.0,77.778],"eye.thin":[6.667,77.778],"eye.sun":[13.333,77.778],"eye.drops":[20.0,77.778],"eye.sport":[26.667,77.778],"neck.scarf":[33.333,77.778],"neck.tie":[40.0,77.778],"neck.bow":[46.667,77.778],"neck.chain":[53.333,77.778],"neck.cross":[60.0,77.778],"neck.beads":[66.667,77.778],"ear.studs":[73.333,77.778],"ear.rings":[80.0,77.778],"ear.pend":[86.667,77.778],"wrist.watch":[93.333,77.778],"wrist.band":[100.0,77.778],"wrist.both":[0.0,88.889],"back.pack":[6.667,88.889],"back.sling":[13.333,88.889],"hand.gloves":[20.0,88.889],"hand.mitts":[26.667,88.889],"waist.belt":[33.333,88.889],"fit.0":[40.0,88.889],"fit.1":[46.667,88.889],"fit.2":[53.333,88.889],"fit.3":[60.0,88.889],"fit.4":[66.667,88.889],"fit.5":[73.333,88.889],"fit.6":[80.0,88.889],"fit.7":[86.667,88.889],"fit.8":[93.333,88.889],"fit.9":[100.0,88.889],"fit.10":[0.0,100.0],"fit.11":[6.667,100.0]};
/* ---------- own hero, part three: the editor ---------- */
NET.look=()=>meDraft;NET.first=(s,k)=>crFirst(s,k);NET.face=i=>{crTakeFace(i);meTouch();crPage()};NET.fit=i=>{meDraft.wear=crWear(JSON.parse(JSON.stringify(CR_FITS[i][1])))};NET.view=v=>{crView=v;crNow=null};let crView=null;NET.cam=(c,t,z)=>{crCat=c;crTab=t;crZoom=z||1;crNow=null;crPage()};   // used by the tests
const CR_SVG={face:'<path d="M12 3c4 0 6.500 3 6.500 7.500S15.500 20 12 20s-6.500-5-6.500-9.500S8 3 12 3z"/><path d="M9 10.500v.6M15 10.500v.6M9.500 15c1.600 1.300 3.400 1.300 5 0"/>',hair:'<path d="M5 14c-1-7 2-11 7-11s8 4 7 11"/><path d="M8 12c2-.4 4-1.800 5-4 .8 2 2 3 3.500 3.500"/><path d="M5 14v6M19 14v6"/>',body:'<circle cx="12" cy="4.800" r="2.300"/><path d="M7 21l1.500-7L6 9.500c3-1.300 9-1.300 12 0L15.500 14 17 21M9 14h6"/>',wear:'<path d="M8.500 4L3 7.500l2 4 2.500-1V20h9v-9.500l2.500 1 2-4L15.500 4c-1.500 2-5.500 2-7 0z"/>',gear:'<circle cx="7" cy="13.500" r="3.500"/><circle cx="17" cy="13.500" r="3.500"/><path d="M10.500 13c1-.8 2-.8 3 0M3.500 12L5 7.500M20.500 12L19 7.500"/>',move:'<path d="M13 3L5 13.500h6L10 21l9-11.500h-6.500z"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M8.600 8.600h.01M15.400 8.600h.01M12 12h.01M8.600 15.400h.01M15.400 15.400h.01" stroke-width="2.600"/>',undo:'<path d="M9 7L4.500 11.500 9 16"/><path d="M5 11.500h9c3.500 0 5.500 2 5.500 4.500S18 20 15.500 20H11"/>',reset:'<path d="M19 12a7 7 0 1 1-2.200-5.100"/><path d="M19.500 3.500v4.200h-4.200"/>',plus:'<path d="M12 6v12M6 12h12"/>',minus:'<path d="M6 12h12"/>',cam:'<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.400"/>',none:'<circle cx="12" cy="12" r="7.500"/><path d="M6.800 17.200L17.200 6.800"/>'},crI=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${CR_SVG[k]}</svg>`;
const CR_PAL={cloth:['#f1eee6','#c9ccd0','#8d9296','#4a4f57','#1c1f24','#23406b','#3a6ea5','#6fa3c7','#2f7f86','#3f6a45','#6b7a3a','#8f1f2b','#c23a3a','#d98a94','#6b4a86','#7a4a2c','#b08a5a','#dcc79a','#d9b23a'],hair:['#17130f','#2a1c14','#3a2618','#5a3b22','#6b4526','#8b6a48','#a88860','#c6ab80','#e6d8b8','#7a3420','#96452c','#8d8d8d','#d9d6ce','#3f62b8','#2f8f78','#b0447c'],skin:['#f3d6c2','#ecc4a8','#e2b08e','#d39b78','#c08560','#a66c48','#8a5638','#6d422b','#523222'],iris:['#4a86c8','#7fb0d8','#5a7f8a','#3f8f5a','#7a8f3f','#a07a3a','#6b4526','#3a2618','#1c1712','#7a7f86'],lips:['#c4626a','#b5474f','#a8242f','#7a1c2c','#d98a8a','#c9705a','#8f4a5a','#5a2438'],shad:['#6b4a3a','#3a3a42','#5a4a6a','#3a5a7a','#4a6a4a','#8a5a6a','#b08a5a'],metal:['#d8b25a','#c9ccd0','#b87a5a','#2a2a2e']};
const CR_TINT={hat:CR_PAL.cloth,neck:CR_PAL.cloth,eye:['#1c1f24','#5a3b22','#8f1f2b','#c9ccd0','#d8b25a','#f1eee6','#23406b'],ear:CR_PAL.metal,wrist:['#1c1f24','#5a3b22','#8f1f2b','#c9ccd0','#d8b25a','#23406b','#f1eee6']};
const CR_FIRST={hat:{cap:['#8f1f2b','#1c1f24'],capback:['#23406b','#f1eee6'],beanie:['#3f6a45','#f1eee6'],pompom:['#8f1f2b','#f1eee6'],earflap:['#4a3428','#8a7258'],fedora:['#5a4a3a','#1c1f24'],straw:['#dcc79a','#8f1f2b'],bandana:['#8f1f2b','#f1eee6',6],headscarf:['#dcc79a','#8f1f2b',10],headband:['#f1eee6','#8f1f2b'],hood:['#4a4f57','#1c1f24'],phones:['#1c1f24','#8f1f2b']},eye:{round:['#1c1f24','#1c1f24'],square:['#1c1f24','#1c1f24'],thin:['#c9ccd0','#1c1f24'],sun:['#1c1f24','#15181c'],drops:['#d8b25a','#1e2a22'],sport:['#8f1f2b','#1c2026']},neck:{scarf:['#8f1f2b','#f1eee6',1],tie:['#8f1f2b','#1c1f24'],bow:['#1c1f24','#8f1f2b'],chain:['#d8b25a','#d8b25a'],cross:['#d8b25a','#d8b25a'],beads:['#8f1f2b','#dcc79a']},ear:{studs:['#d8b25a','#f1eee6'],rings:['#d8b25a','#d8b25a'],pend:['#d8b25a','#2f7f86']},wrist:{watch:['#5a3b22','#c9ccd0'],band:['#1c1f24','#8f1f2b'],both:['#1c1f24','#c9ccd0']},back:{pack:['#23406b','#8f1f2b'],sling:['#7a4a2c','#3a2618']},hand:{gloves:['#1c1f24','#4a4f57'],mitts:['#8f1f2b','#f1eee6']},waist:{belt:['#5a3b22','#c9ccd0']},
 top:{tee:['#23406b','#f1eee6'],longsleeve:['#4a4f57','#f1eee6'],tank:['#f1eee6','#1c1f24'],crop:['#d98a94','#f1eee6'],polo:['#3f6a45','#f1eee6'],shirt:['#f1eee6','#23406b'],shirtshort:['#6fa3c7','#f1eee6'],blouse:['#f1eee6','#d98a94'],sweater:['#dcc79a','#7a4a2c'],turtleneck:['#1c1f24','#8d9296'],hoodie:['#8f1f2b','#f1eee6'],dress:['#8f1f2b','#1c1f24'],sundress:['#2f7f86','#f1eee6',6],longdress:['#3f6a45','#1c1f24'],knitdress:['#b08a5a','#7a4a2c']},outer:{denimjacket:['#3a6ea5','#f1eee6'],leatherjacket:['#1c1f24','#c9ccd0'],bomber:['#6b7a3a','#1c1f24'],blazer:['#23406b','#1c1f24'],cardigan:['#8d9296','#4a4f57'],vest:['#23406b','#1c1f24'],puffer:['#8f1f2b','#1c1f24'],coat:['#b08a5a','#4a3428'],parka:['#6b7a3a','#1c1f24']},
 bot:{jeans:['#3f5675','#1c1f24'],slim:['#1c1f24','#4a4f57'],wide:['#6fa3c7','#f1eee6'],classic:['#2a2f38','#1c1f24'],joggers:['#4a4f57','#f1eee6'],cargo:['#6b7a3a','#1c1f24'],shorts:['#b08a5a','#f1eee6'],sportshorts:['#1c1f24','#f1eee6'],leggings:['#1c1f24','#4a4f57'],skirt:['#23406b','#f1eee6'],pleated:['#4a4f57','#f1eee6'],pencil:['#1c1f24','#4a4f57'],longskirt:['#3f6a45','#f1eee6']},shoe:{sneakers:['#f1eee6','#f1eee6'],hightops:['#8f1f2b','#f1eee6'],boots:['#7a4a2c','#2a2420'],classicshoes:['#1c1f24','#1c1f24'],loafers:['#5a3b22','#2a1c14'],heels:['#1c1f24','#1c1f24'],flats:['#8f1f2b','#1c1f24'],highboots:['#3a2618','#1c1712'],winterboots:['#b08a5a','#f1eee6'],sandals:['#7a4a2c','#4a3428']}};
const crFirst=(s,k)=>{const f=CR_FIRST[s]?.[k]||['#23406b','#f1eee6'];return[k,f[0],f[1],f[2]||0]};
const CR_PATS=['Гладкий','Полоска','Клетка','Низ другой','Тонкая полоска','В полосочку','Горох','Окно','Камуфляж','Спорт','Цветы'];
const CR_FITS=[['На каждый день',{top:['tee','#23406b','#f1eee6',0],bot:['jeans','#3f5675','#1c1f24',0],shoe:['sneakers','#f1eee6','#f1eee6',0]}],['Спорт',{top:['hoodie','#1c1f24','#f1eee6',0],bot:['joggers','#4a4f57','#f1eee6',0],shoe:['sneakers','#8f1f2b','#f1eee6',0],hat:['cap','#8f1f2b','#1c1f24',0]}],['Деловой',{top:['shirt','#f1eee6','#f1eee6',0],outer:['blazer','#23406b','#1c1f24',0],bot:['classic','#23406b','#1c1f24',0],shoe:['classicshoes','#1c1f24','#1c1f24',0],neck:['tie','#8f1f2b','#1c1f24',0],waist:['belt','#1c1f24','#c9ccd0',0]}],['Город',{top:['tee','#f1eee6','#1c1f24',0],outer:['denimjacket','#3a6ea5','#f1eee6',0],bot:['slim','#1c1f24','#4a4f57',0],shoe:['hightops','#1c1f24','#f1eee6',0],eye:['sun','#1c1f24','#15181c',0]}],['Зима',{top:['turtleneck','#8d9296','#4a4f57',0],outer:['parka','#6b7a3a','#1c1f24',0],bot:['jeans','#23406b','#1c1f24',0],shoe:['winterboots','#b08a5a','#f1eee6',0],hat:['pompom','#8f1f2b','#f1eee6',0],neck:['scarf','#8f1f2b','#f1eee6',1],hand:['gloves','#1c1f24','#4a4f57',0]}],['Лето',{top:['shirtshort','#6fa3c7','#f1eee6',10],bot:['shorts','#b08a5a','#f1eee6',0],shoe:['sandals','#7a4a2c','#4a3428',0],hat:['straw','#dcc79a','#8f1f2b',0],eye:['drops','#d8b25a','#1e2a22',0]}],['Платье',{top:['dress','#8f1f2b','#1c1f24',6],bot:['jeans','#3f5675','#1c1f24',0],shoe:['heels','#1c1f24','#1c1f24',0],ear:['pend','#d8b25a','#8f1f2b',0]}],['Сарафан',{top:['sundress','#2f7f86','#f1eee6',10],bot:['jeans','#3f5675','#1c1f24',0],shoe:['sandals','#7a4a2c','#4a3428',0],hat:['straw','#dcc79a','#2f7f86',0]}],['Блузка и юбка',{top:['blouse','#f1eee6','#d98a94',0],bot:['skirt','#23406b','#f1eee6',0],shoe:['flats','#23406b','#1c1f24',0],neck:['beads','#d98a94','#f1eee6',0]}],['Поход',{top:['longsleeve','#6b7a3a','#1c1f24',0],outer:['vest','#4a4f57','#1c1f24',0],bot:['cargo','#b08a5a','#1c1f24',0],shoe:['boots','#7a4a2c','#2a2420',0],back:['pack','#6b7a3a','#b08a5a',0],hat:['bandana','#8f1f2b','#f1eee6',6]}],['Пальто',{top:['turtleneck','#1c1f24','#8d9296',0],outer:['coat','#b08a5a','#4a3428',0],bot:['classic','#1c1f24','#1c1f24',0],shoe:['highboots','#3a2618','#1c1712',0],neck:['scarf','#dcc79a','#7a4a2c',2]}],['Рок',{top:['tee','#1c1f24','#f1eee6',0],outer:['leatherjacket','#1c1f24','#c9ccd0',0],bot:['slim','#1c1f24','#4a4f57',0],shoe:['boots','#1c1f24','#1c1f24',0],hand:['mitts','#1c1f24','#4a4f57',0],neck:['chain','#c9ccd0','#c9ccd0',0]}]];
const CR_FACES=[['Тёмные',4,0,'#2a1c14'],['Русый, борода',3,0,'#7d5f40'],['Шатен',0,0,'#4a3220'],['Смуглый',4,0,'#17130f'],['Чёрные',4,0,'#17130f'],['Каштан',3,0,'#2a211b'],['Седой',6,0,'#8d8d8d'],['Очень смуглый',6,0,'#17130f'],['Тёмные',4,1,'#3a2618'],['Светлые',4,1,'#c6ab80'],['Русые',4,2,'#8b6a48'],['Кудри',4,12,'#2a1c14'],['Чёрные',4,1,'#17130f'],['Косички',4,15,'#17130f'],['Каре',4,3,'#17130f'],['Седые',4,3,'#c9c6c0']];
const CR_CUTS=[[0,4,'Объёмная'],[0,3,'Зачёс'],[0,0,'Взъерошенная'],[0,5,'Завитки'],[0,2,'Кудри'],[0,1,'Под машинку'],[0,6,'Ёжик'],[17,4,'Пикси'],[18,4,'Кудряшки'],[6,4,'Афро'],[7,4,'Ирокез'],[16,4,'До плеч'],[15,4,'Дреды'],[1,4,'Длинные прямые'],[2,4,'Волнистые'],[12,4,'Длинные кудри'],[3,4,'Каре'],[4,4,'С чёлкой'],[5,4,'Хвост'],[13,4,'Высокий хвост'],[14,4,'Два хвостика'],[9,4,'Пучок'],[11,4,'Коса'],[10,4,'Две косы'],[8,4,'Без волос']];
const CR_BUILD={'Худощавая':{fat:-.75,arms:-.5,belly:-.2,shoulders:-.2},'Обычная':{fat:0,arms:0,belly:0,shoulders:0},'Спортивная':{fat:-.3,arms:.65,belly:-.3,shoulders:.35},'Сильная':{fat:.1,arms:1,belly:0,shoulders:.7},'Крепкая':{fat:.45,arms:.45,belly:.25,shoulders:.45},'Полная':{fat:.9,arms:0,belly:.6,shoulders:.1}};
const CR_UI=[['face','Лицо',[['Основа','head',[['sex'],['cam'],['faces'],['like','Точность формы',0]]],['Кожа','head',[['c','skinC','Цвет кожи',CR_PAL.skin,1],['skin','Светлее или темнее'],['freck','Веснушки',0],['blush','Румянец',0],['age','Возраст',0]]],['Глаза','eyes',[['c','iris','Цвет глаз',CR_PAL.iris,1],['eyeS','Размер'],['eyeW','Ширина'],['eyeH','Открытость'],['eyeD','Расстояние'],['eyeY','Высота'],['eyeT','Наклон'],['lash','Ресницы',0],['shad','Тени',0],['c','shadC','Цвет теней',CR_PAL.shad]]],['Брови','eyes',[['tiles','brow',CR_BROWS,'brow'],['c','browC','Цвет бровей',CR_PAL.hair,1],['browT','Толщина'],['browY','Высота'],['browA','Изгиб'],['browD','Расстояние']]],['Нос','head',[['nosW','Ширина'],['nosL','Длина'],['nosD','Выступ'],['nosT','Кончик'],['nosB','Переносица'],['nose','Крылья']]],['Губы','mouth',[['c','lipsC','Помада',CR_PAL.lips,1],['lipA','Яркость помады',0],['lipF','Полнота'],['lipW','Ширина'],['lipY','Высота'],['lipC','Уголки']]],['Овал','head',[['fw','Ширина лица'],['jaw','Челюсть'],['chinW','Подбородок, ширина'],['chinL','Подбородок, длина'],['chinF','Подбородок, выступ'],['cheekB','Скулы'],['cheek','Щёки'],['line','Высота лба'],['foreH','Выступ лба'],['head','Размер головы'],['skull','Затылок']]],['Уши','ear',[['earS','Размер'],['earO','Отстоят']]]]],
 ['hair','Волосы',[['Причёска','hair',[['cuts']]],['Цвет волос','hair',[['c','hair','Цвет волос',CR_PAL.hair,1]]],['Борода','mouth',[['tiles','beard',CR_BEARD,'beard'],['c','beardC','Цвет бороды',CR_PAL.hair,1],['beardA','Густота',0]]]]],
 ['body','Тело',[['Фигура','body',[['builds'],['tall','Рост'],['fat','Вес'],['arms','Мышцы']]],['Верх','bust',[['shoulders','Плечи'],['bust','Грудь'],['back','Спина'],['neck','Шея']]],['Живот и бёдра','waist',[['waist','Талия'],['belly','Живот'],['hips','Бёдра'],['butt','Ягодицы']]],['Руки','arms',[['upper','Плечо'],['fore','Предплечье'],['hands','Кисти']]],['Ноги','legs',[['legs','Бедро'],['calf','Икры'],['feet','Ступни']]]]],
 ['wear','Одежда',[['Образы','body',[['fits'],['mine']]],['Верх','bust',[['wear','top'],['txt']]],['Куртки','bust',[['wear','outer']]],['Низ','legs',[['wear','bot']]],['Обувь','feet',[['wear','shoe']]]]],
 ['gear','Вещи',[['Шапки','hair',[['wear','hat']]],['Очки','head',[['wear','eye']]],['На шею','bust',[['wear','neck']]],['Серьги','ear',[['wear','ear']]],['Руки','arms',[['wear','wrist'],['wear','hand']]],['Сумки','back',[['wear','back']]],['Ремень','waist',[['wear','waist']]]]],
 ['move','Приём',[['Суперприём','body',[['sup']]]]]];
// what the camera looks at: height of the middle, height of the picture, turn of the hero
const CR_CAM={head:[1.772,.42,0],eyes:[1.79,.27,0],mouth:[1.735,.30,.12],ear:[1.75,.32,1.15],hair:[1.79,.56,.5],body:[.985,2.16,.3],bust:[1.36,.84,.25],waist:[1.08,.8,.4],arms:[1.12,.95,.75],legs:[.56,1.24,.35],feet:[.16,.5,.75],back:[1.24,1.02,3.5]};
let crCat=0,crTab=0,crZoom=1,crNow=null,crUndo=[],crScroll={},crTurn=null;
function crShow(r){   // the camera of the editor; false: use the usual one
 const [y0,h0]=CR_CAM[CR_UI[crCat][2][crTab][1]],k=1+((meDraft?.tall||0)*.075),wide=r>1,full=innerHeight<520||!wide?2.5:2.2,zh=Math.min(full*1.05,(h0>2?full:h0)*crZoom),y=y0*k,want=crView?{y:crView[0],h:crView[1]}:{y:zh>1.9?.985*k:y,h:zh*k};crNow??={...want};for(const q in want)crNow[q]+=(want[q]-crNow[q])*.16;if(crTurn!==null){spin+=(crTurn-spin)*.14;if(Math.abs(crTurn-spin)<.004)crTurn=null}
 const lens=20;if(eye.fov!==lens){eye.fov=lens;eye.updateProjectionMatrix()}const area=wide?1:.42,W=host.clientWidth,H=host.clientHeight,H2=wide?1:1/area,slim=wide?Math.max(1,crNow.h*.62/((1-crPart())*r*crNow.h)):1,hh=crNow.h*H2*slim*(wide?1.06:1.02);
 eye.position.set(crView?.[2]||0,crNow.y,hh/(2*Math.tan(Math.PI*lens/360)));eye.lookAt(crView?.[2]||0,crNow.y,0);eye.setViewOffset(W,H,wide?-W*crPart()/2:0,wide?0:H*(1-area)/2,W,H);return true}
const crPart=()=>{const b=meBox.firstElementChild?.getBoundingClientRect();return b?Math.min(.7,b.right/innerWidth):.5};
const crPush=()=>{const s=JSON.stringify(meDraft);if(crUndo.at(-1)!==s){crUndo.push(s);if(crUndo.length>30)crUndo.shift()}};
const crDefault=(o,k)=>k in ME_NUM?ME_NUM[k]:k in CR_AMT?CR_AMT[k]:'';
const crThumbs=(k,cls='')=>{const q=window.CR_SPRITE?.[k];return q?`<i class="pic ${cls}" style="background-position:${q[0]}% ${q[1]}%"></i>`:'<i class="pic none"></i>'};
const crTile=(k,name,on,f,extra='')=>{const b=document.createElement('button');b.className='tile'+(on?' on':'')+extra;b.innerHTML=(k==='none'?`<i class="pic no">${crI('none')}</i>`:crThumbs(k))+`<span>${name}</span>`;b.onclick=()=>{crPush();f();haptic?.('tap');meTouch();crPage()};return b};
function crColors(label,list,val,set,own){const box=document.createElement('div');box.className='item';if(label){const l=document.createElement('label');l.textContent=label;box.append(l)}const row=document.createElement('div');row.className='dots';if(own){const b=document.createElement('button');b.className='asis'+(val?'':' on');b.innerHTML=crI('none');b.title='Свой цвет, как есть';b.onclick=()=>{crPush();set('');haptic?.('tap');meTouch();crPage()};row.append(b)}
 for(const c of list){const b=document.createElement('button');b.style.setProperty('background',c,'important');b.className=val===c?'on':'';b.setAttribute('aria-label',c);b.onclick=()=>{crPush();set(c);haptic?.('tap');meTouch();crPage()};row.append(b)}
 const w=document.createElement('label');w.className='any'+(val&&!list.includes(val)?' on':'');w.title='Любой цвет';const i=document.createElement('input');i.type='color';i.value=val||'#6b4526';i.onfocus=crPush;i.oninput=()=>{set(i.value);meTouch()};w.append(i);row.append(w);box.append(row);return box}
function crSlider(k,label,min=-1){const box=document.createElement('label');box.className='slide';const s=document.createElement('span'),i=document.createElement('input');s.textContent=label;i.type='range';i.min=min;i.max=1;i.step=.02;i.value=meDraft[k];const paint=()=>i.style.setProperty('--v',((+i.value-min)/(1-min)*100)+'%');paint();i.onpointerdown=()=>crPush();i.oninput=()=>{const v=+i.value;meDraft[k]=min<0&&Math.abs(v)<.05?0:v;paint();meTouch()};i.ondblclick=()=>{i.value=crDefault(meDraft,k);i.oninput()};if(min<0)i.classList.add('mid');box.append(s,i);return box}
const crMine=()=>{try{const a=JSON.parse(localStorage.getItem('bratva-looks')||'[]');return Array.isArray(a)?a:[]}catch{return[]}};
function crWearItem(slot){const box=document.createElement('div');box.className='item';const grid=document.createElement('div');grid.className='tiles';const now=meDraft.wear[slot],dress=CR_DRESS.has(meDraft.wear.top[0]);
 if(slot==='bot'&&dress){const p=document.createElement('p');p.className='note';p.textContent='Сейчас на герое платье. Выбери низ, и платье сменится на футболку.';box.append(p)}
 if(!CR_MUST[slot])grid.append(crTile('none','Без',!now,()=>{delete meDraft.wear[slot]}));
 for(const [k,name] of CR_ITEMS[slot])grid.append(crTile(slot+'.'+k,name,now?.[0]===k&&!(slot==='bot'&&dress),()=>{const f=crFirst(slot,k);meDraft.wear[slot]=now&&slot!=='hat'&&slot!=='eye'&&slot!=='neck'?[k,now[1],now[2],now[3]]:f;if(slot==='bot'&&dress)meDraft.wear.top=crFirst('top','tee')}));
 box.append(grid);if(!now||slot==='bot'&&dress)return[box];const pal=CR_TINT[slot]||CR_PAL.cloth,out=[box,crColors('Цвет',pal,now[1],c=>{now[1]=c})],plain=['shoe','eye','ear','wrist','hand','waist','back'].includes(slot);
 out.push(crColors(slot==='shoe'?'Подошва и шнурки':slot==='eye'?'Стёкла':'Второй цвет',pal,now[2],c=>{now[2]=c}));
 if(!plain&&!['chain','cross','beads','fedora','straw','phones','earflap','hood'].includes(now[0])){const it=document.createElement('div');it.className='item';it.innerHTML='<label>Рисунок</label>';const r=document.createElement('div');r.className='pats';CR_PATS.forEach((t,i)=>{if(i===3&&slot!=='top'&&slot!=='outer')return;const b=document.createElement('button');b.className='pat'+(now[3]===i?' on':'');b.title=t;b.setAttribute('aria-label',t);b.innerHTML=crPatIcon(i,now[1],now[2]);b.onclick=()=>{crPush();now[3]=i;haptic?.('tap');meTouch();crPage()};r.append(b)});it.append(r);out.push(it)}
 return out}
const crPatIcon=(i,a,b)=>{const S=[ '',`<path d="M0 8h40M0 20h40M0 32h40" stroke="${b}" stroke-width="6"/>`,`<path d="M0 10h40M0 30h40M10 0v40M30 0v40" stroke="${b}" stroke-width="9" opacity=".6"/>`,`<path d="M0 22h40v18H0z" fill="${b}"/>`,`<path d="M0 5h40M0 13h40M0 21h40M0 29h40M0 37h40" stroke="${b}" stroke-width="2.200"/>`,`<path d="M6 0v40M15 0v40M24 0v40M33 0v40" stroke="${b}" stroke-width="1.400"/>`,`<g fill="${b}"><circle cx="8" cy="10" r="3.500"/><circle cx="24" cy="10" r="3.500"/><circle cx="16" cy="23" r="3.500"/><circle cx="32" cy="23" r="3.500"/><circle cx="8" cy="36" r="3.500"/><circle cx="24" cy="36" r="3.500"/></g>`,`<path d="M0 10h40M0 30h40M10 0v40M30 0v40" stroke="${b}" stroke-width="2"/>`,`<path d="M-2 8c10-9 16 6 24 1s14 4 8 9-20-3-26 2-10-6-6-12zM10 34c8-8 18-2 26-6s8 12-4 13-26 0-22-7z" fill="${b}"/>`,`<path d="M0 14h40" stroke="${b}" stroke-width="8"/><path d="M0 25h40" stroke="${b}" stroke-width="3"/>`,`<g fill="${b}"><path d="M10 6l2.500 4 4.500 1-3 3.500.5 4.500-4.500-2-4.500 2 .5-4.500L3 11l4.500-1zM30 20l2.500 4 4.500 1-3 3.500.5 4.500-4.500-2-4.500 2 .5-4.500L23 25l4.500-1z"/></g>`];return`<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${a}"/>${S[i]}</svg>`};
function crPage(){
 if(!meDraft)return;const cat=CR_UI[crCat],tab=cat[2][crTab],page=meBox.querySelector('.page'),key=crCat+'.'+crTab,keep=page.dataset.key===key?page.scrollTop:crScroll[key]||0;
 meBox.querySelector('.rail').replaceChildren(...CR_UI.map(([k,t],i)=>{const b=document.createElement('button');b.className=i===crCat?'on':'';b.innerHTML=crI(k)+`<span>${t}</span>`;b.setAttribute('aria-label',t);b.onclick=()=>{crScroll[key]=page.scrollTop;crCat=i;crTab=0;crGo()};return b}));
 const nav=meBox.querySelector('nav');nav.replaceChildren(...cat[2].map(([t],i)=>{const b=document.createElement('button');b.textContent=t;b.className=i===crTab?'on':'';b.onclick=()=>{crScroll[key]=page.scrollTop;crTab=i;crGo()};return b}));nav.hidden=cat[2].length<2;nav.querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'});
 const L=[],item=(t)=>{const d=document.createElement('div');d.className='item';if(t)d.innerHTML=`<label>${t}</label>`;L.push(d);return d},chips=(d,list,on,f)=>{const r=document.createElement('div');r.className='chips';for(const t of list){const b=document.createElement('button');b.textContent=t;b.className=on(t)?'on':'';b.onclick=()=>{crPush();f(t);haptic?.('tap');meTouch();crPage()};r.append(b)}d.append(r)};
 for(const r of tab[2]){const k=r[0];
  if(k==='sex')chips(item(),['Парень','Девушка'],t=>(t==='Девушка')===!!meDraft.sex,t=>{const w=t==='Девушка'?1:0;if(w!==meDraft.sex)crSex(w)});
  else if(k==='cam'){const d=item();d.className='item cam';const b=document.createElement('button');b.className='main';b.innerHTML=crI('cam')+(meDraft.face?'Другое фото':'Моё лицо с фото');b.onclick=()=>{crPush();meSheet('guide')};d.append(b);if(meDraft.face){const x=document.createElement('button');x.textContent='Убрать фото';x.onclick=()=>{crPush();meDraft.face=meDraft.pts=meDraft.ptz=null;meDraft.fid=meDraft.sex?9:3;meTouch();crPage()};d.append(x);const s=document.createElement('label');s.className='check';s.innerHTML='<input type="checkbox"> Друзья в сетевой игре видят моё лицо';s.firstChild.checked=meDraft.share===true;s.firstChild.onchange=e=>meDraft.share=e.target.checked;d.append(s)}const p=document.createElement('small');p.textContent='Фото обрабатывается на твоём устройстве и хранится только здесь.';d.append(p)}
  else if(k==='faces'){const d=item('Готовые лица'),g=document.createElement('div');g.className='tiles faces';CR_FACES.forEach((f,i)=>{if((i>7)!==!!meDraft.sex)return;g.append(crTile('face.'+(i+1),f[0],!meDraft.face&&meDraft.fid===i+1,()=>crTakeFace(i+1)))});d.append(g)}
  else if(k==='cuts'){const d=item(),g=document.createElement('div');g.className='tiles faces';const list=meDraft.sex?[...CR_CUTS.slice(13),...CR_CUTS.slice(0,13)]:CR_CUTS;for(const [w,b,t] of list)g.append(crTile('cut.'+w+'.'+b,t,meDraft.wig===w&&(w>0||meDraft.base===b),()=>{meDraft.wig=w;meDraft.base=b}));d.append(g)}
  else if(k==='tiles'){const d=item(),g=document.createElement('div');g.className='tiles faces';r[2].forEach((t,i)=>g.append(crTile(i?r[3]+'.'+i:'none',t,meDraft[r[1]]===i,()=>{meDraft[r[1]]=i})));d.append(g)}
  else if(k==='c')L.push(crColors(r[2],r[3],meDraft[r[1]],c=>{meDraft[r[1]]=c;if(r[1]==='shadC'&&!meDraft.shad)meDraft.shad=.6},r[4]));
  else if(k==='builds'){const d=item(),names_=Object.keys(CR_BUILD);chips(d,names_,t=>Object.entries(CR_BUILD[t]).every(([q,v])=>Math.abs(meDraft[q]-v)<.04),t=>Object.assign(meDraft,CR_BUILD[t]))}
  else if(k==='wear')L.push(...crWearItem(r[1]));
  else if(k==='fits'){const d=item('Готовые образы'),g=document.createElement('div');g.className='tiles';CR_FITS.forEach(([t,w],i)=>g.append(crTile('fit.'+i,t,JSON.stringify(crWear(w))===JSON.stringify(meDraft.wear),()=>{meDraft.wear=crWear(JSON.parse(JSON.stringify(w)))})));d.append(g)}
  else if(k==='mine'){const d=item('Мои образы'),row=document.createElement('div');row.className='mine';const M=crMine();for(let i=0;i<3;i++){const b=document.createElement('div');const w=M[i];b.innerHTML=`<b>${i+1}</b>`;const a=document.createElement('button');a.textContent=w?'Надеть':'Пусто';a.disabled=!w;a.onclick=()=>{crPush();meDraft.wear=crWear(w);meTouch();crPage()};const s=document.createElement('button');s.textContent=w?'Заменить':'Сохранить';s.onclick=()=>{const m=crMine();while(m.length<3)m.push(null);m[i]=JSON.parse(JSON.stringify(meDraft.wear));try{localStorage.setItem('bratva-looks',JSON.stringify(m));notify('Образ '+(i+1)+' сохранён')}catch{notify('Не хватило места')}crPage()};b.append(a,s);row.append(b)}d.append(row)}
  else if(k==='txt'){const d=item('Надпись на одежде, до 8 знаков'),i=document.createElement('input');i.type='text';i.maxLength=8;i.value=meDraft.txt||'';i.placeholder='Например, KOLYA 7';i.className='line';i.onfocus=crPush;i.oninput=()=>{meDraft.txt=i.value;meTouch()};d.append(i)}
  else if(k==='sup'&&!supFree()){const d=item('Суперудар'),b=document.createElement('p');b.className='supnote';b.innerHTML='<b></b><span>Свои суперудары есть только у персонажей братвы. У остальных он общий.</span><span>Хочешь личный? Напиши Коле в личные сообщения и коротко опиши, каким он должен быть.</span>';b.firstChild.textContent=movesSuperName[supMine()];d.append(b)}
  else if(k==='sup')chips(item('Суперприём в бою'),Object.values(movesSuperName),t=>movesSuperName[meDraft.sup]===t,t=>{meDraft.sup=Object.keys(movesSuperName).find(q=>movesSuperName[q]===t)});
  else if(k==='like'&&!meDraft.face)continue;else L.push(crSlider(k,r[1],r[2]??-1))}
 page.dataset.key=key;page.replaceChildren(...L);page.scrollTop=keep;meBox.querySelector('[data-m=undo]').disabled=!crUndo.length}
function crGo(){crZoom=1;crTurn=CR_CAM[CR_UI[crCat][2][crTab][1]][2];haptic?.('tap');crPage()}
function crTakeFace(id){const f=CR_FACES[id-1],own=meDraft;own.face=own.pts=own.ptz=null;own.fid=id;own.sex=id>8?1:0;own.base=f[1];own.wig=f[2];own.hair=f[3];own.skinC='';own.beard=0}
function crSex(w){const d=meDraft;d.sex=w;d.tall=w?-.35:0;if(!d.face)crTakeFace(w?9:3);else{d.wig=w?1:0;d.base=4}if(w&&d.wear.top[0]==='tee'&&!d.txt)d.wear=crWear({...d.wear,top:['tee','#d98a94','#f1eee6',0],bot:['slim','#23406b','#1c1f24',0]})}
function crRandom(){const R=Math.random,pick=a=>a[R()*a.length|0],d=meDraft,soft=(k,a=.5)=>{d[k]=Math.round((R()+R()-1)*a*50)/50};if(!d.face)crTakeFace((d.sex?9:1)+(R()*8|0));
 if(R()<.6){const c=pick((d.sex?CR_CUTS.slice(13,24):CR_CUTS.slice(0,13)));d.wig=c[0];d.base=c[1]}if(R()<.5)d.hair=pick(CR_PAL.hair.slice(0,11));for(const k of ['eyeS','eyeT','browY','nosW','nosL','lipF','lipW','chinW','chinL','cheekB','jaw','fw'])soft(k,.45);for(const k of ['shoulders','waist','hips','bust','belly','legs'])soft(k,.5);soft('fat',.7);soft('arms',.7);soft('tall',.7);if(d.sex)d.tall=Math.max(-1,d.tall-.3);if(!d.face&&R()<.5)d.iris=pick(CR_PAL.iris);
 if(!d.sex)d.beard=R()<.35?1+(R()*7|0):0;else{d.beard=0;d.lash=R()<.5?.5:0;d.lipsC=R()<.4?pick(CR_PAL.lips):''}
 const girl=!!d.sex,fits=CR_FITS.filter((_,i)=>girl?true:![6,7,8].includes(i));if(R()<.45)d.wear=crWear(JSON.parse(JSON.stringify(pick(fits)[1])));else{const w={},put=(s,l)=>{const f=crFirst(s,pick(l));f[1]=pick(CR_PAL.cloth);w[s]=f};put('top',girl?['tee','crop','blouse','sweater','hoodie','shirt','dress','longsleeve']:['tee','longsleeve','polo','shirt','sweater','hoodie','shirtshort']);put('bot',girl?['jeans','slim','wide','skirt','pleated','leggings']:['jeans','slim','wide','classic','joggers','cargo']);w.bot[1]=pick(['#1c1f24','#23406b','#3f5675','#4a4f57','#b08a5a','#6b7a3a']);put('shoe',girl?['sneakers','hightops','flats','boots','heels']:['sneakers','hightops','boots','loafers']);w.shoe[1]=pick(['#f1eee6','#1c1f24','#7a4a2c','#8f1f2b']);w.shoe[2]='#f1eee6';if(R()<.3)put('outer',['denimjacket','leatherjacket','bomber','cardigan']);if(R()<.35)w.hat=crFirst('hat',pick(['cap','beanie','capback','fedora']));if(R()<.3)w.eye=crFirst('eye',pick(['round','square','thin','sun']));if(R()<.25)w.top[3]=pick([1,2,4,6]);d.wear=crWear(w)}}
/* the frame of the editor */
meBox.innerHTML=`<div class="sheet"><div class="rail"></div><div class="mainpart"><nav></nav><div class="page"></div></div></div><div class="tools"><button data-m="random" title="Случайный герой">${crI('dice')}<span>Случайный</span></button><button data-m="undo" title="Шаг назад">${crI('undo')}</button><button data-m="reset" title="Сбросить раздел">${crI('reset')}</button></div><div class="zoom"><button data-m="in" aria-label="Ближе">${crI('plus')}</button><button data-m="out" aria-label="Дальше">${crI('minus')}</button></div><div class="ends"><button data-m="cancel">Отмена</button><button data-m="save" class="main">Сохранить</button></div>`;
mePage=crPage;
meBox.addEventListener('click',e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(!m||!meDraft)return;if(m==='random'){crPush();crRandom();haptic?.('good');meTouch();crPage()}
 if(m==='undo'&&crUndo.length){meDraft=JSON.parse(crUndo.pop());meTouch();crPage()}
 if(m==='reset'){crPush();for(const r of CR_UI[crCat][2][crTab][2]){const k=r[0];if(k==='c'||k==='tiles')meDraft[r[1]]=r[1]==='hair'?meDraft.hair:k==='tiles'?0:'';else if(k==='wear'){if(CR_MUST[r[1]])meDraft.wear[r[1]]=crFirst(r[1],CR_MUST[r[1]]);else delete meDraft.wear[r[1]]}else if(k==='builds')Object.assign(meDraft,CR_BUILD['Обычная']);else if(k==='txt')meDraft.txt='';else if(k in ME_NUM||k in CR_AMT)meDraft[k]=crDefault(meDraft,k)}meTouch();crPage()}
 if(m==='in')crZoom=Math.max(.45,crZoom*.8);if(m==='out')crZoom=Math.min(5,crZoom*1.25)});
$('turn').addEventListener('wheel',e=>{if(!meBox.hidden){crZoom=Math.max(.45,Math.min(5,crZoom*(1+e.deltaY*.0012)));e.preventDefault()}},{passive:false});
{const pts=new Map();let was=0;const el=$('turn');el.addEventListener('pointerdown',e=>{crTurn=null;pts.set(e.pointerId,[e.clientX,e.clientY]);was=0});el.addEventListener('pointermove',e=>{if(meBox.hidden||!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){turnX=null;const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(was)crZoom=Math.max(.45,Math.min(5,crZoom*was/d));was=d}});for(const n of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{pts.delete(e.pointerId);was=0})}
{const was=meOpen;meOpen=function(){const fresh=!ME.cfg;crUndo=[];crNow=null;crZoom=1;crCat=crTab=0;crScroll={};crFaceFile();was();if(meBox.hidden)return;if(fresh){crTakeFace(3);meDraft.wear=crWear(JSON.parse(JSON.stringify(CR_FITS[0][1])));meTouch()}crTurn=0;crPage()};$('makeMe').onclick=meOpen}
/* ---- the round portrait: the finished head itself ---- */
let crStage=null;
function crPortrait(){
 if(!renderer.isWebGLRenderer||!heroAssets[ME_ID]||duel)return false;try{
  if(!crStage){const sc=new T.Scene();sc.background=new T.Color('#34545f');sc.add(new T.HemisphereLight(0xf0f6ff,0xa8917b,1.15));for(const [x,y,z,c,v] of [[4,5,4,0xffecd5,1.6],[-3,3,-4,0xc2dfff,1.6],[-4,1,4,0xffe4cf,.55]]){const l=new T.DirectionalLight(c,v);l.position.set(x,y,z);sc.add(l)}crStage={sc,cam:new T.PerspectiveCamera(14,1,.1,12)}}
  const g=new T.Group();bindMark(g,[],ME_ID);g.rotation.y=-.18;crStage.sc.add(g);g.updateMatrixWorld(true);const a=actors.get(g);a.shade.visible=false;const k=g.scale.x,cam=crStage.cam;cam.position.set(0,1.765*k+.01,1.75*k);cam.lookAt(0,1.765*k,0);
  const size=Math.min(288,renderer.domElement.width,renderer.domElement.height),v=new T.Vector4(),s=new T.Vector4(),st=renderer.getScissorTest(),pr=renderer.getPixelRatio(),au=renderer.shadowMap.autoUpdate;renderer.getViewport(v);renderer.getScissor(s);renderer.shadowMap.autoUpdate=false;const q=size/pr;renderer.setViewport(0,0,q,q);renderer.setScissor(0,0,q,q);renderer.setScissorTest(true);renderer.render(crStage.sc,cam);
  const c=portraits[ME_ID]??=document.createElement('canvas');c.width=c.height=144;const d=renderer.domElement;c.getContext('2d').drawImage(d,0,d.height-size,size,size,0,0,144,144);
  renderer.setViewport(v);renderer.setScissor(s);renderer.setScissorTest(st);renderer.shadowMap.autoUpdate=au;crStage.sc.remove(g);actors.delete(g);a.model.geometry.dispose();a.model.skeleton.dispose();
  const url=c.toDataURL('image/webp',.86);portraitUrl[ME_ID]=url;const im=$('disc').querySelectorAll('img')[ME_ID];if(im)im.src=url;const b=$('disc').querySelectorAll('b')[ME_ID];if(b)b.textContent=names[ME_ID];if(selected===ME_ID)mechCard();return true}catch(e){console.warn(e);return false}}
/* ---------- the look of the game: own icons, one row of buttons, version ---------- */
const UI_VERSION=64;
// size and transparency of the buttons that are not under the thumbs
function uiTop(){const s=document.documentElement.style;s.setProperty('--tz',phoneCfg.top);s.setProperty('--ta',phoneCfg.topAlpha)}uiTop();window.uiTop=uiTop;
{const L=(d,f='')=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${d.split('|').map(p=>`<path d='${p}'/>`).join('')}${f}</svg>`,dot=(x,y,r)=>`<circle cx='${x}' cy='${y}' r='${r}' fill='#000' stroke='none'/>`;
 const I={gear:L('M4 7h9M17 7h3M4 12h3M11 12h9M4 17h10M18 17h2',"<circle cx='15' cy='7' r='2'/><circle cx='9' cy='12' r='2'/><circle cx='16' cy='17' r='2'/>"),
  car:L('M3 16v-3.2l2-1.3 2.2-4.3C7.500 6.500 8 6.200 8.800 6.200h6c.7 0 1.300.3 1.700.9l2.700 4.400 1.800 1.300V16|M9.500 16.500h5M3 16.200h1.500M19.500 16.200H21M6 11.500h12',"<circle cx='7' cy='16.8' r='2'/><circle cx='17' cy='16.8' r='2'/>"),
  chat:L('M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z|M8 9.500h8M8 12.800h5'),
  people:L('M3 20c0-3.600 2.600-5.800 6-5.800s6 2.200 6 5.800|M16 14.500c2.900.2 5 2.200 5 5.300M15.500 4.300a3.600 3.600 0 0 1 0 6.900',"<circle cx='9' cy='8' r='3.6'/>"),
  sound:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z|M15.500 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400'),mute:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z|M16 9.500l5 5M21 9.500l-5 5'),
  map:L('M9 4L3.500 6.500v13L9 17l6 3 5.500-2.500v-13L15 7z|M9 4v13M15 7v13'),door:L('M13 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5|M4 12h10M10.500 8.500L14 12l-3.500 3.500'),
  wheel:L('M4 11.500c5-2.600 11-2.600 16 0M10.500 14.500L8 19.500M13.500 14.500L16 19.500',"<circle cx='12' cy='12' r='8.700'/><circle cx='12' cy='13' r='1.8'/>"),
  drift:L('M5 20c0-6 3-6.500 6-9s3-5 3-7|M10 20c0-5 3-6 5.500-8.500S19 7 19 4'),eye:L('M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z',"<circle cx='12' cy='12' r='3'/>"),
  view:L('M4.500 7h9A1.500 1.500 0 0 1 15 8.500v7a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 3 15.500v-7A1.500 1.500 0 0 1 4.500 7z|M15 10.600l6-3v8.800l-6-3',dot(6.6,10.2,1.1)),mic:L('M12 3.500a2.800 2.800 0 0 1 2.800 2.800v5a2.800 2.800 0 0 1-5.600 0v-5A2.800 2.800 0 0 1 12 3.500z|M5.500 11.500c0 8 13 8 13 0M12 17.500v3M8.500 20.500h7'),more:L('M9 5.500L15.500 12 9 18.500'),star:L('M12 3.800l2.500 5.300 5.700.7-4.200 4 1.100 5.700-5.100-2.800-5.100 2.800L8 13.800l-4.200-4 5.700-.7z'),coin:L('M10 16.500V8h3a2.400 2.400 0 0 1 0 4.800H8.700M8.700 14.800h4',"<circle cx='12' cy='12' r='8.7'/>"),
  phone:L('M6.500 3.500h3l1.700 4.500-2.200 1.700a12 12 0 0 0 5.300 5.300l1.700-2.200 4.500 1.700v3a2.500 2.500 0 0 1-2.700 2.500C10.500 19.500 4.500 13.500 4 6.200A2.500 2.500 0 0 1 6.500 3.500z'),hang:L('M3.500 14.500c-.8-1-.6-2.600.5-3.500 4.700-3.600 11.300-3.600 16 0 1.100.9 1.300 2.500.5 3.500l-1.300 1.500-3.700-1.600-.3-2.700a10.500 10.500 0 0 0-6.400 0l-.3 2.700L4.800 16z'),
  fight:L('M4.500 4.500l10 10M19.500 4.500l-10 10M4.500 4.500l.4 3.200M4.500 4.500l3.200.4M19.500 4.500l-.4 3.200M19.500 4.500l-3.200.4M12.300 17l4.700-4.700M7 12.300l4.700 4.700M15 15l4 4M9 15l-4 4'),
  hit:L('M5 11.500V9a1.800 1.800 0 0 1 3.500 0M8.500 9.500V7.500a1.800 1.800 0 0 1 3.500 0V9.500M12 9.500v-1.700a1.800 1.800 0 0 1 3.500 0v2M15.500 10a1.700 1.700 0 0 1 3.400 0v4c0 3.500-2.300 6-6 6h-2C7.500 20 5 17.800 5 14.500v-3h5.500a1.700 1.700 0 0 1 0 3.400H8'),up:L('M12 19V6M6.500 11L12 5.500 17.500 11|M5 20.500h14'),send:L('M4 12L20 4l-5 16-3.500-6.500z|M11.500 13.500L20 4')};
 Object.assign(I,{set_music:L('M9 18V6l10-2v12',"<circle cx='6.5' cy='18' r='2.5'/><circle cx='16.5' cy='16' r='2.5'/>"),set_gfx:L('M4 5h16v14H4z|M4 16l4.500-5 3.500 4 2.500-2.500L20 17',dot(15.5,9,1.5)),set_season:L('M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500'),set_clock:L('M12 7v5.300l3.500 2.200',"<circle cx='12' cy='12' r='8.7'/>"),set_power:L('M4 9h13v8H4zM20 11.500v3|M10.800 10.500L8.500 13.500h3l-1.500 2.500'),set_buzz:L('M8.500 4.500h7v15h-7zM5 8.500v7M2.300 10.500v3M19 8.500v7M21.700 10.500v3'),set_look:L('M12 3.500v17M3.500 12h17M9.500 6L12 3.500 14.500 6M9.500 18l2.500 2.500 2.500-2.500M6 9.500L3.500 12 6 14.500M18 9.500l2.500 2.500-2.500 2.500'),set_wheel:I.wheel,set_drift:I.drift,set_engineVol:I.sound,set_view:L('M3 7h18v10H3zM18 11v2'),set_steer:L('M4 14a8.200 8.200 0 0 1 16 0M4 14l-1.500-3M4 14l3-1.300M20 14l1.500-3M20 14l-3-1.300M12 10v8'),set_engine:L('M6 9h3l1.500-2h5L17 9h2v3h2v4h-2v2h-9l-2-2H6zM3 10v5M9.500 4.500h6'),set_dash:L('M4.500 18a9 9 0 1 1 15 0M12 14l4-5',dot(12,14.3,1.6)),set_size:L('M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7'),set_alpha:L('M12 3.500c4 4.700 6 7.500 6 10.300a6 6 0 0 1-12 0c0-2.800 2-5.600 6-10.300zM12 6v13.500M12 11h4.500M12 15h5.500'),set_top:L('M3.500 5h17v14h-17z|M6.500 8.500h.1M10 8.500h.1M13.500 8.500h.1M8 15.500h8'),set_topAlpha:I.eye,set_left:L('M12 9.500V15M5 19.500h14a2 2 0 0 0-2-4.500H7a2 2 0 0 0-2 4.500z',"<circle cx='12' cy='6.500' r='3'/>"),wave:L('M4 10v4M8 6v12M12 3.500v17M16 7v10M20 10v4'),room:L('M4 20V10l8-6 8 6v10zM9.500 20v-6h5v6'),close:L('M6 6l12 12M18 6L6 18'),spin:I.drift});
 const css=(sel,k)=>`${sel}{--i:url("data:image/svg+xml,${encodeURIComponent(I[k]).replace(/'/g,'%27')}")}`,st=document.createElement('style');
 st.textContent=[['#padGear','gear'],['#garageOpen','car'],['#sayOpen','chat'],['#netCount,#netJoin','people'],['#viewBtn','view'],['#engineBtn','sound'],['#engineBtn.off','mute'],['#placesOpen','map'],['#mechCar','wheel'],['.mech-driving #mechCar,.mech-riding #mechCar','door'],['#mechDrift','drift'],['#inspect','eye'],['#atlas','up'],['#sayForm button','send'],['#micBtn','mic'],['.i-chat','chat'],['.i-sound','sound'],['.i-mute','mute'],['.i-fight','fight'],['.i-phone','phone'],['.i-hang','hang'],['#hitBtn','hit'],['#dockMore','more'],['.i-send','send'],['.i-people','people'],['.i-room','room'],['.i-close','close'],['.i-mic','mic'],...Object.keys(I).filter(k=>k.startsWith('set_')).map(k=>['.s-'+k.slice(4),k]),['.ico.star','star'],['.ico.coin','coin']].map(a=>css(...a)).join('\n')+'\n#sayForm button.main::before{content:"";width:23px;height:23px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}#musicBtn,#reset,#phoneFull{display:none!important}';document.head.append(st);
 const dock=document.createElement('nav');dock.id='dock';document.body.append(dock);const hero=document.createElement('button');hero.id='heroChip';hero.title='Сменить героя · Tab';hero.setAttribute('aria-label','Сменить героя');hero.onclick=()=>document.querySelector('.char').click();dock.append(hero);{const h=document.createElement('button');h.id='homeBtn';h.type='button';h.title='Главное меню';h.innerHTML='<i class="bi s-home"></i>Меню';h.onclick=()=>{haptic('tap');homeAsk()};dock.append(h)}{const m=document.createElement('button');m.id='dockMore';m.setAttribute('aria-label','Показать кнопки');const set=()=>{document.body.classList.toggle('dockoff',!phoneCfg.dock);m.title=phoneCfg.dock?'Свернуть кнопки':'Показать кнопки'};m.onclick=()=>{phoneCfg.dock=phoneCfg.dock?0:1;phoneSave();haptic('tap');set()};set();dock.append(m)}
 {const box=document.createElement('div');box.id='people';for(const [id,name] of [['netJoin','Играть по сети'],['netCount','Игроки, чат и звонки']]){const b=$(id);if(!b)continue;b.title=name+(id==='netCount'&&!PHONE?' · P':'');b.setAttribute('aria-label',name);box.append(b)}for(const n of ['click','pointerdown','pointerup','touchstart'])box.addEventListener(n,e=>e.stopPropagation());document.querySelector('.mini').append(box)}
 {const b=document.createElement('button');b.id='viewBtn';b.onclick=()=>{mechApi.view();PHONE||renderer.domElement.focus()};document.body.append(b)}
 for(const [id,name,key] of [['padGear','Меню и настройки','O'],['garageOpen','Гараж','B'],['placesOpen','Карта','M'],['engineBtn','Звук мотора','X']]){const b=$(id);if(!b)continue;b.title=name+(key&&!PHONE?' · '+key:'');b.setAttribute('aria-label',name);dock.append(b)}
 for(const [id,name,key] of [['mechCar','Сесть в машину или выйти','F'],['mechDrift','Дрифт','C'],['inspect','Осмотреть','E'],['atlas','Посмотреть с высоты','']]){const b=$(id);b.title=name;b.setAttribute('aria-label',name);if(key)b.dataset.key=key}
 {const talk=document.createElement('div');talk.id='talk';document.body.append(talk);for(const [b,n,k] of [[micBtn,'Микрофон','Y'],[$('sayOpen'),'Чат','T']]){b.title=n+' · '+k;b.setAttribute('aria-label',n);b.dataset.key=k;talk.append(b)}const v=$('viewBtn');v.title='Вид камеры · V';v.setAttribute('aria-label','Вид камеры');v.dataset.key='V';document.querySelector('.actions').append(v);const h=document.createElement('button');h.id='hitBtn';h.title='Удар · J';h.setAttribute('aria-label','Удар');h.dataset.key='J';h.onclick=()=>{streetHit();renderer.domElement.focus()};document.querySelector('.actions').prepend(h)}
 document.querySelector('.mini').append($('place'));$('place').after(lifeEl.lifeChip);
 let face='';setInterval(()=>{const gear=$('padGear');if(gear&&gear.parentElement!==dock){gear.title='Меню и настройки';$('dockMore').after(gear)}const u=portraitUrl[selected]||$('disc').querySelectorAll('img')[selected]?.src;if(u&&u!==face){face=u;hero.style.setProperty('background-image','url('+u+')','important')}},400);
 const v=document.createElement('div');v.id='version';v.textContent='Версия '+UI_VERSION;document.body.append(v);
 // a new version: asked for at the start, every hour and on coming back to the page. In an idle main menu the page takes it by itself, in play a small notice waits for a tap
 {const app=/BratvaApp/.test(navigator.userAgent),site=app?'https://gradinarnick.github.io/bratva/':'';let last=0,touched=0,first=true,box=null;
  for(const n of ['pointerdown','keydown'])addEventListener(n,()=>touched=Date.now(),true);
  const take=v=>{let was=0;try{was=+sessionStorage.getItem('bratva-new')||0}catch{}if(was===v)return false;try{sessionStorage.setItem('bratva-new',v)}catch{return false}const q=new URLSearchParams(location.search);q.set('v',v);location.replace(location.pathname+'?'+q);return true};
  const say=v=>{if(box?.v===v)return;box?.remove();box=document.createElement('div');box.v=v;box.id='newVer';box.innerHTML='<span>Вышла версия '+v+'</span><button type="button" class="main" data-n="go"><i class="bi s-again"></i>Обновить</button><button type="button" data-n="no"><i class="bi s-close"></i>Позже</button>';
   box.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.n==='go'){if(app)location.href=site+'install/#android';else{try{sessionStorage.removeItem('bratva-new')}catch{}take(v)}}box.hidden=true};document.body.append(box)};
  const ask=async()=>{if(Date.now()-last<6e4)return;last=Date.now();try{const r=await fetch(site+'version.json?'+Date.now(),{cache:'no-store'}),o=r.ok?await r.json():null,at=first;first=false;if(!o||!(o.v>UI_VERSION))return;
    if(!app&&!started&&!NET.on&&(at||Date.now()-touched>12e4)&&take(o.v))return;say(o.v)}catch{}};
  if(location.protocol.startsWith('http')&&!window.BRATVA_FILE){ask();setInterval(ask,window.__hour||36e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>12e5)ask()})}}
}

/* the way to the main menu; it asks first when there is something to lose */
function homeAsk(){const go=()=>{document.exitPointerLock?.();$('menuBack').click()};if(!NET.on&&!mech.driving){go();return}keys.clear();homeEl.hidden=false;document.body.classList.add('netpanel')}
const homeEl=document.createElement('div');homeEl.id='homeAsk';homeEl.hidden=true;homeEl.innerHTML='<div class="box"><b>Выйти в главное меню?</b><div><button type="button" data-h="go"><i class="bi s-home"></i>В меню</button><button type="button" data-h="stay" class="main"><i class="bi s-play"></i>Остаться</button></div></div>';document.body.append(homeEl);
homeEl.onclick=e=>{const k=e.target===homeEl?'stay':e.target.closest('button')?.dataset.h;if(!k)return;homeEl.hidden=true;document.body.classList.remove('netpanel');if(k==='go')$('menuBack').click();else if(!PHONE)renderer.domElement.focus()};
addEventListener('keydown',e=>{if(homeEl.hidden)return;e.stopImmediatePropagation();if(e.code==='Escape')homeEl.click();else if(e.code==='Enter')homeEl.querySelector('[data-h=go]').click()},true);
/* ---------- the instrument of a racing game: revs on the dial, speed in figures, gear, handbrake, drift points ---------- */
{const P=(r,a)=>{const t=(a-90)*Math.PI/180;return (110+Math.cos(t)*r).toFixed(1)+' '+(110+Math.sin(t)*r).toFixed(1)},arc=(r,a,b)=>`M${P(r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${P(r,b)}`,A0=-130,A1=100,span=A1-A0;
 const el=document.createElement('div');el.id='dash';el.hidden=true;document.body.append(el);
 el.innerHTML=`<svg viewBox="0 0 220 220" aria-hidden="true"><circle class="face" cx="110" cy="110" r="106"/><path class="rail" d="${arc(98,A0,A1)}"/><g class="marks"></g><path class="live" pathLength="100" d="${arc(98,A0,A1)}"/>
 <g class="needle"><path d="M107.600 62L110 17L112.400 62Z"/></g><text class="speed" x="110" y="124">0</text><text class="unit" x="110" y="145">км/ч</text><g class="gearbox"><rect x="93" y="157" width="34" height="38" rx="7"/><text x="110" y="185">N</text></g></svg>
 <button type="button" aria-label="Ручник"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><circle cx="24" cy="24" r="12.500"/><path d="M24 17.500V25.500M9 11Q1 24 9 37M39 11Q47 24 39 37"/><circle cx="24" cy="30.500" r="2.200" fill="currentColor" stroke="none"/></svg></button><div class="drift" hidden><b>0</b><span>дрифт</span></div>`;
 const q=s=>el.querySelector(s),needle=q('.needle'),live=q('.live'),speed=q('.speed'),gear=q('.gearbox text'),hand=q('button'),drift=q('.drift'),sum=q('.drift b');let red=0,top=7000,last={},angleNow=A0,time=0;
 const put=(k,v,f)=>{if(last[k]!==v){last[k]=v;f(v)}};
 // the scale belongs to the car: a bus ends at 3, a sports car at 8
 function marks(r){red=r;top=Math.ceil(r/1000+.35)*1000;const n=top/1000;let s='';for(let i=0;i<=n*4;i++){const v=i/4,a=A0+span*v/n,big=i%4===0,hot=v*1000>=r-120;s+=`<path class="${big?'big':'small'}${hot?' hot':''}" d="M${P(big?80:87,a)}L${P(93,a)}"/>`;if(big)s+=`<text class="${hot?'hot':''}" x="${P(67,a).split(' ')[0]}" y="${+P(67,a).split(' ')[1]+5.5}">${v}</text>`}q('.marks').innerHTML=`<path class="zone" d="${arc(98,A0+span*r/top,A1)}"/>`+s}
 mechDash=s=>{if(s===0||s===1){el.hidden=!s;document.body.classList.toggle('dashed',!!s);if(!s)press(false);if(s)place();return}
  if(s.red!==red)marks(s.red);const now=performance.now(),a=A0+span*Math.min(1,s.rpm/top);angleNow+=(a-angleNow)*Math.min(1,(now-time)/45);time=now;
  put('a',Math.round(angleNow*2)/2,v=>{needle.setAttribute('transform',`rotate(${v} 110 110)`);live.setAttribute('stroke-dasharray',((v-A0)/span*100).toFixed(1)+' 200')});
  put('v',Math.round(s.speed),v=>speed.textContent=v);put('g',s.gear,v=>gear.textContent=v);put('hot',s.rpm>s.red*.93,v=>el.classList.toggle('hot',v));put('h',!!s.hand,v=>hand.classList.toggle('on',v));put('guest',!!s.guest,v=>hand.hidden=v);
  put('p',s.points,v=>{drift.hidden=!v;if(v)sum.textContent=v});if(now-placed>400)place()};
 // the handbrake works while it is held, like the space bar
 const press=on=>{if(on){keys.add('Space');haptic('tap')}else if(last.held)keys.delete('Space');last.held=on};
 hand.onpointerdown=e=>{e.preventDefault();e.stopPropagation();hand.setPointerCapture(e.pointerId);press(true)};for(const n of ['pointerup','pointercancel','lostpointercapture'])hand.addEventListener(n,()=>press(false));hand.oncontextmenu=e=>e.preventDefault();
 // small and out of the way: on a phone at the top beside the map, on a computer in the lower corner; the size is chosen in the settings
 let placed=0;function place(){placed=performance.now();const k=phoneCfg.dash||1;if(!PHONE){const d=Math.round(144*k);put('place',d,()=>{el.style.width=el.style.height=d+'px';document.documentElement.style.setProperty('--dash',d+'px')});return}
  const {w,h}=phoneView,d=Math.round(Math.min(150,Math.max(74,Math.min(w,h)*.225))*k),map=document.querySelector('.mini'),right=map&&map.offsetWidth?map.offsetLeft:w-150,x=Math.max(8,right-d-10-((document.getElementById('people')?.offsetWidth||0)+8)),y=10;
  put('place',x+' '+y+' '+d,()=>{el.style.cssText=`left:${x}px;top:${y}px;width:${d}px;height:${d}px`})}
}
/* ---------- every button of every menu has its own picture. The words of a button choose the picture ---------- */
{const L=(d,f='')=>[d,f],C=(x,y,r)=>`<circle cx='${x}' cy='${y}' r='${r}'/>`,D=(x,y,r=1.2)=>`<circle cx='${x}' cy='${y}' r='${r}' fill='#000' stroke='none'/>`;
const P={
 play:L('M7 4.500l12 7.500-12 7.500z'),globe:L('M3.300 12h17.400M12 3.300c5 5 5 12.400 0 17.400M12 3.300c-5 5-5 12.400 0 17.400',C(12,12,8.7)),two:L('M2.500 20c0-3.400 2-5.500 5-5.500s5 2.100 5 5.500M12.500 14.900c4-1.600 9 .3 9 5.100',C(7.5,8.5,3.2)+C(16.500,8,3.2)),bot:L('M5 9h14v10H5zM12 9V5M2.500 12.500v3.500M21.500 12.500v3.500M9 16h6',C(12,4,1.2)+D(9,12.8)+D(15,12.8)),cup:L('M7 4h10v5.500a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.300 4.800 3.800 5M17 6h3.500c0 3-1.300 4.800-3.800 5M12 14.500V18M8 20.500h8M9.500 18h5'),
 user:L('M4.500 20.500c0-4.200 3-6.500 7.500-6.500s7.500 2.300 7.500 6.500',C(12,8,4)),hero:L('M12 8.500v6M7 10.500l5-1.500 5 1.500M12 14.500l-3.500 6M12 14.500l3.500 6M19 3v4M17 5h4',C(12,5,2.6)),out:L('M10 4H5v16h5M9.500 12H20M16 8l4 4-4 4'),back:L('M20 12H5M10.500 6.500L5 12l5.500 5.500'),close:L('M6 6l12 12M18 6L6 18'),check:L('M4.500 12.500l5 5L19.500 7'),
 link:L('M10 14a4 4 0 0 0 5.800.3l3-3a4 4 0 0 0-5.700-5.700l-1.300 1.300M14 10a4 4 0 0 0-5.800-.3l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.300'),door:L('M6 20.500V4h12v16.500M3.500 20.500h17',D(14.500,12.500)),plus:L('M12 5v14M5 12h14'),lock:L('M5.500 11h13v9.500h-13zM8 11V8a4 4 0 0 1 8 0v3M12 14.800v2'),open:L('M5.500 11h13v9.500h-13zM8 11V8a4 4 0 0 1 7.600-1.800'),mail:L('M3.500 5.500h17v13h-17zM4 6.500l8 6.500 8-6.500'),ban:L('M6 6l12 12',C(12,12,8.7)),flag:L('M5.500 21V4M5.500 4.500h13l-3 4 3 4h-13'),fight:L('M4.500 4.500l10 10M19.500 4.500l-10 10M12.300 17l4.700-4.700M7 12.300l4.700 4.700M15 15l4 4M9 15l-4 4'),
 star:L('M12 3.800l2.500 5.300 5.700.7-4.200 4 1.100 5.700-5.100-2.800-5.100 2.800L8 13.800l-4.200-4 5.700-.7z'),coin:L('M10 16.500V8h3a2.400 2.400 0 0 1 0 4.800H8.700M8.700 14.800h4',C(12,12,8.7)),map:L('M9 4L3.500 6.500v13L9 17l6 3 5.500-2.500v-13L15 7zM9 4v13M15 7v13'),pin:L('M12 21c-5-6-6.500-8.500-6.500-11.500a6.500 6.500 0 0 1 13 0C18.500 12.500 17 15 12 21z',C(12,9.500,2.3)),route:L('M8 18.500h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500',C(5.500,18.500,2.2)+C(18,4.500,2.2)),jump:L('M12 20V5M6 11l6-6 6 6M5 21h14'),sky:L('M12 13.500v5M8.500 21.500h7M3.500 9.500C6 6 18 6 20.500 9.500',C(12,10,3.4)),home:L('M4 20.500V10.500L12 4l8 6.500v10zM9.500 20.500V14h5v6.500'),full:L('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),small:L('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'),
 car:L('M3 16v-3.200l2-1.300 2.200-4.300C7.500 6.500 8 6.200 8.800 6.200h6c.7 0 1.300.3 1.700.9l2.700 4.400 1.800 1.300V16M9.500 16.500h5M6 11.500h12',C(7,16.8,2)+C(17,16.8,2)),keys:L('M3 6.500h18v11H3zM6.500 10h.1M10 10h.1M13.500 10h.1M17 10h.1M8 14h8'),game:L('M7 8h10a4.500 4.500 0 0 1 4.300 5.800l-.8 2.700a2.200 2.200 0 0 1-3.900.7L15 15H9l-1.600 2.200a2.200 2.200 0 0 1-3.900-.7l-.8-2.700A4.500 4.500 0 0 1 7 8zM8 10v3.200M6.400 11.600h3.200',D(15.500,10.700)+D(17.500,12.800)),hand:L('M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 10.500V4.800a1.500 1.500 0 0 1 3 0V11M13 10.500V6a1.500 1.500 0 0 1 3 0v6M16 9.500a1.500 1.500 0 0 1 3 0V15c0 3.500-2.500 6-6 6-3 0-4.500-1.300-6-4l-2.500-4.300a1.400 1.400 0 0 1 2.400-1.400L7 12.500'),arrange:L('M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500'),moves:L('M5 4.500h14v15H5zM8.500 9h7M8.500 12.500h7M8.500 16h4'),
 mute:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5'),low:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 10.500v3'),mid:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6'),loud:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400'),auto:L('M4.500 12a7.500 7.500 0 0 1 13-5.200L20 9M20 4.500V9h-4.500M19.500 12a7.500 7.500 0 0 1-13 5.200L4 15M4 19.500V15h4.500'),bolt:L('M13.500 3L5.500 13.500H11L10 21l8.500-11H13z'),gem:L('M7 4.500h10l4 5-9 10.500L3 9.500zM3 9.500h18M9 9.500l3 10 3-10'),
 sun:L('M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700',C(12,12,4.2)),leaf:L('M5 19C4 10 9 4.500 20 4c.5 10-5 16-13 14M5 20.500C7.500 15 11 11 15 9'),snow:L('M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500'),tower:L('M9 21V9h6v12M10.500 9V5.500h3V9M12 5.500V2.500M6 21h12',C(12,13,1.4)),fast:L('M4 6l7 6-7 6zM12 6l7 6-7 6z'),dusk:L('M3 17h18M6.500 17a5.500 5.500 0 0 1 11 0M12 4v4M9.800 6L12 8.200 14.200 6M6 21h12'),moon:L('M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z'),cool:L('M10 13.500V5a2 2 0 0 1 4 0v8.500a4 4 0 1 1-4 0zM17 6h3M17 9.500h3'),none:L('M5 12h14'),soft:L('M9.500 5.500h5v13h-5zM6 9.500v5M18 9.500v5'),hard:L('M8.500 4.500h7v15h-7zM5 8.500v7M2.300 10.500v3M19 8.500v7M21.700 10.500v3'),
 stick:L('M12 9.500V15M5 19.500h14a2 2 0 0 0-2-4.500H7a2 2 0 0 0-2 4.500z',C(12,6.500,3)),btns:L('M4 12h6M7 9v6',C(17,9,2)+C(17,15.5,2)+C(7,12,4.500)),tilt:L('M7.500 3.500l11 3-4 15-11-3zM19.500 13a9 9 0 0 1-1.500 5'),off:L('M12 4v7M7 6.500a7.500 7.500 0 1 0 10 0'),left:L('M14.500 5.500L8 12l6.500 6.500'),right:L('M9.500 5.500L16 12l-6.500 6.500'),land:L('M3 7h18v10H3zM18 11v2'),free:L('M7.500 3h9v18h-9zM11 18.500h2M2.500 9.500C3 7 4 5.500 5.500 4.500M21.500 14.500c-.5 2.500-1.500 4-3 5'),broom:L('M14.500 3.500L11 11.500M7 11l8 3.500-2 6L4.500 17zM9 16l-1 2.500M12 17.500l-.8 2'),
 mic:L('M12 3.500a2.800 2.800 0 0 1 2.800 2.800v5a2.800 2.800 0 0 1-5.600 0v-5A2.800 2.800 0 0 1 12 3.500zM5.500 11.500c0 8 13 8 13 0M12 17.500v3M8.500 20.500h7'),chat:L('M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 9.500h8M8 12.800h5'),hi:L('M8 13V6.500a1.500 1.500 0 0 1 3 0V11M11 10V5a1.500 1.500 0 0 1 3 0v6M14 10.500V7a1.500 1.500 0 0 1 3 0v7c0 4-2 6.500-5.500 6.500-3 0-4.300-1.500-5.500-4L4.300 13A1.400 1.400 0 0 1 6.700 12L8 14M19.500 4.500c1 .8 1.600 1.800 1.800 3'),come:L('M12 20.500v-9M7.500 16L12 20.500 16.500 16',C(12,6,3)),wait:L('M7 3.500h10M7 20.500h10M8 3.500c0 5 8 6 8 8.500s-8 3.500-8 8.500M16 3.500c0 5-8 6-8 8.500s8 3.500 8 8.500'),
 camera:L('M4 7.500h3.500L9 5h6l1.500 2.500H20v11.500H4z',C(12,13,3.5)),photo:L('M4 5h16v14H4zM4 16l4.500-5 3.500 4 2.500-2.500L20 17',D(15.500,9,1.5)),dice:L('M5 5h14v14H5z',D(9,9,1.4)+D(15,15,1.4)+D(12,12,1.4)),save:L('M4.500 4.500h12l3 3v12h-15zM8 4.500v5h7v-5M8 19.500v-6h8v6'),undo:L('M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9'),face:L('M9 15c1.500 1.600 4.500 1.600 6 0M9 10h.1M15 10h.1',C(12,12,8.5)),hair:L('M5 13C4 6 8 3.500 12 3.500S20 6 19 13M5 13c2-1 3-3 3.500-5 3 2.500 7 2.500 10.500 5M7 14.500c.5 4 2.500 6 5 6s4.500-2 5-6'),body:L('M8 8.500h8l1 6h-2v6H9v-6H7z',C(12,4.800,2.3)),shirt:L('M8.500 4L3.500 7l1.800 4L8 10v10h8V10l2.700 1 1.800-4-5-3c-1.500 2.500-5.500 2.500-7 0z'),hat:L('M3 17.500c4 2 14 2 18 0M6.500 17V11a5.500 5.500 0 0 1 11 0v6M6.500 13.500c3 1.500 8 1.500 11 0'),shoe:L('M3.500 8v9.500h17c0-3-2-4-5-4.500L10.500 9 9 10.500 6.500 8zM3.500 15h9'),glass:L('M3 10.500h18M10.500 12.500h3',C(7,13.5,3.4)+C(17,13.5,3.4)),
 fist:L('M5 11.500V9a1.800 1.800 0 0 1 3.500 0M8.500 9.500V7.500a1.800 1.800 0 0 1 3.500 0V9.500M12 9.500v-1.700a1.800 1.800 0 0 1 3.500 0v2M15.500 10a1.700 1.700 0 0 1 3.400 0v4c0 3.500-2.300 6-6 6h-2C7.500 20 5 17.800 5 14.500v-3h5.500a1.700 1.700 0 0 1 0 3.400H8'),leg:L('M6 3.500l1 7.500 7 3 6 .5v3H9.500L3.500 13zM9.500 17.500V20.500H20'),shield:L('M12 3.500l7.500 3v5.500c0 4.500-3 7.300-7.500 9-4.500-1.700-7.500-4.500-7.500-9V6.500zM12 3.500V21'),
 man:L('M14 10l6-6M15.500 4H20v4.500',C(9.500,14.500,5.5)),woman:L('M12 14.500V21M9 18h6',C(12,9,5.5)),brow:L('M3.500 11c2-3.500 5-4 7-2.500M13.500 8.500c2-1.500 5-1 7 2.500M7 15h.1M17 15h.1'),eyes:L('M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z',C(12,12,3)),lips:L('M3 12c3-4 6-5 9-3 3-2 6-1 9 3-3 5-6 6.500-9 6.500S6 17 3 12zM3.500 12h17'),nose:L('M12.500 4c-.5 5-4 8-4 11 0 2 1.500 2.500 3 2.500s3.500 1 5-1'),ears:L('M8 20c-1-4-3-5-3-10a6.500 6.500 0 0 1 13 0c0 5-4 4.500-4.500 8.500-.3 2-3 3-5.500 1.500M9 10a2.700 2.700 0 0 1 5.500 0c0 2-2.500 2-2.500 4'),drop:L('M12 3.500c4 4.700 6 7.500 6 10.300a6 6 0 0 1-12 0c0-2.800 2-5.600 6-10.300z'),oval:L('M12 3c4 0 6.500 3 6.500 7.500S15.500 21 12 21s-6.500-6-6.500-10.500S8 3 12 3z'),
 super:L('M13.500 3L5.500 13.500H11L10 21l8.500-11H13zM3 5l2 1.500M21 19l-2-1.500'),dog:L('M5 10L3.500 4.500 8.500 6.500h7l5-2L19 10v4.500c0 3.500-3 6-7 6s-7-2.500-7-6zM10 16.500c1.200 1.200 2.800 1.200 4 0M12 14v2.500',D(9,11.500)+D(15,11.500)),easy:L('M9 15c1.500 1.600 4.500 1.600 6 0M9 10h.1M15 10h.1',C(12,12,8.5)),norm:L('M8.500 15h7M9 10h.1M15 10h.1',C(12,12,8.5)),evil:L('M9 16c1.500-1.600 4.500-1.600 6 0M8 8.500l3 1.500M16 8.500L13 10',C(12,12,8.5)),clock:L('M12 7v5.300l3.500 2.200',C(12,12,8.7)),tree:L('M12 21v-5M12 3.500L5.500 16h13z'),info:L('M12 11v5.500M12 7.800h.1',C(12,12,8.7)),again:L('M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9.500M20 4.500v5h-5'),
 ar_square:L('M3 20.500h18M4.500 20.500V10M19.500 20.500V10M3.500 10L12 4l8.500 6zM10 20.500V14h4v6.500'),ar_pond:L('M3 15c4-8 14-8 18 0M3 11.500c4-7 14-7 18 0M7.500 8.800V12M12 7v3.500M16.500 8.800V12M3 19c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0 3 1 4.500 0'),ar_shore:L('M3 12c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0 3 1 4.500 0M3 16c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0 3 1 4.500 0M3 20c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0 3 1 4.500 0',C(16,5.500,2.500)),ar_fountain:L('M4 17h16M6 17c0 4 12 4 12 0M12 17V8M12 8C9 3 4.500 6 5 11M12 8c3-5 7.500-2 7 3'),ar_nuk:L('M3.500 7.500c3-1.500 6-1.500 8.500.5 2.500-2 5.500-2 8.500-.5V19c-3-1.500-6-1.500-8.500.5-2.500-2-5.500-2-8.500-.5zM12 8v11.500'),ar_mfk:L('M4 20.500V9h3V5.500h10V9h3v11.500zM7 20.500V9M17 20.500V9M10 20.500V16h4v4.500M10 9.500h4M10 12.500h4'),ar_rail:L('M4 6.500l16 8M20 6.500l-16 8M12 14v7M8.500 21h7'),ar_station:L('M6 4h12v12H6zM6 11h12M8.500 16L6 20.500M15.500 16l2.500 4.500M7 19h10M9.500 7h5',D(9,13.500)+D(15,13.500)),ar_ekat:L('M8.500 20.500L10.500 4M15.500 20.500L13.500 4M12 6v2M12 11v2.500M12 17v2.500M3 20.500V14l2.500-2L8 14')};
const url=([d,f])=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/>${f}</svg>`).replace(/'/g,'%27')}")`,st=document.createElement('style');
st.textContent=Object.entries(P).map(([k,v])=>`.s-${k}{--i:${url(v)}}`).join('\n');document.head.append(st);
// the words -> the picture; the first line that fits wins
const W=[[/админ|^права$/i,'shield'],[/братв/i,'star'],[/^управлять/i,'arrange'],[/^свернуть/i,'small'],[/^выгнать/i,'out'],[/^в этой комнате/i,'door'],[/^все$/i,'globe'],[/^апперкот/i,'jump'],[/^бросок/i,'again'],[/^подсечка/i,'shoe'],[/^рука/i,'fist'],[/^нога/i,'leg'],[/^блок/i,'shield'],[/^супер(\s|$|пр)/i,'super'],[/^(войти|играть)$|^играть дальше|^в кампус$|^на старт|^начать|^поехали/i,'play'],[/^выйти|^выход|прервать/i,'out'],[/по сети/i,'globe'],[/(^|\s)бот/i,'bot'],[/^парень|^мужч/i,'man'],[/^девушка|^женщ/i,'woman'],[/^бров/i,'brow'],[/^глаза?$/i,'eyes'],[/^губы/i,'lips'],[/^нос/i,'nose'],[/^уши/i,'ears'],[/^кожа/i,'drop'],[/^овал/i,'oval'],[/^основа/i,'face'],[/^(возле|перед|сзади|у входа)/i,'broom'],[/против компьютера|компьютер/i,'bot'],[/^вдво[её]м|^двое/i,'two'],[/кубок|турнир|лучшие|рекорд/i,'cup'],[/профил|сменить ник|никнейм/i,'user'],[/свой герой|сменить героя|^герои?$|создать/i,'hero'],[/^выйти|^выход|прервать/i,'out'],[/^назад|^отмена|не сейчас|не надо|^вернуть$/i,'back'],[/^закрыть|убрать метку|^удалить/i,'close'],[/^готово|^сохранить$|^да\b|^разрешить|^принять|^хорошо|^понятно/i,'check'],[/ссылк|в chrome/i,'link'],[/другая комната|комнат[ыау]? друз|^комнат|общая/i,'door'],[/новая|создать комнату|добавить/i,'plus'],[/парол|закрыт/i,'lock'],[/открыть в браузере/i,'link'],[/открыт/i,'open'],[/почт|жалоб/i,'mail'],[/забан|^бан|отказать/i,'ban'],[/гонк|трасс|круг|реванш гон/i,'flag'],[/реванш|ещ[её] раз|заново|переснять|повтор/i,'again'],[/бой|удар на|поединок/i,'fight'],[/рейтинг/i,'star'],[/деньг|₽|мой сч[её]т/i,'coin'],[/куда поехать|^карта/i,'map'],[/ехать самому/i,'route'],[/перенестись/i,'jump'],[/с высоты/i,'sky'],[/главное меню/i,'home'],[/обычный экран/i,'small'],[/весь экран/i,'full'],[/другую машину|^машин|гараж/i,'car'],[/клавиш/i,'keys'],[/^игра$/i,'game'],[/расставить/i,'arrange'],[/^кнопки$/i,'btns'],[/при[её]мы/i,'moves'],[/^нет$/i,'none'],[/^тихо/i,'low'],[/^средне|^средн/i,'mid'],[/^громко/i,'loud'],[/^сама$/i,'auto'],[/^быстр/i,'fast'],[/^красив/i,'gem'],[/^лето/i,'sun'],[/^осень/i,'leaf'],[/^зима/i,'snow'],[/^московск/i,'tower'],[/^день/i,'sun'],[/^вечер/i,'dusk'],[/^ночь/i,'moon'],[/60 кадров/i,'bolt'],[/не греть/i,'cool'],[/^л[её]гкая/i,'soft'],[/^сильная/i,'hard'],[/^джойстик/i,'stick'],[/^наклон/i,'tilt'],[/^выключен/i,'off'],[/^включ[её]н/i,'check'],[/^слева/i,'left'],[/^справа/i,'right'],[/^горизонтально/i,'land'],[/^как держу/i,'free'],[/микрофон/i,'mic'],[/чат|сообщен|написать/i,'chat'],[/^привет/i,'hi'],[/^иди сюда/i,'come'],[/^погнали/i,'bolt'],[/^подожди/i,'wait'],[/^пока/i,'hi'],[/фото|файл/i,'photo'],[/камер|селфи|сн[ия]т|снимок/i,'camera'],[/случайн/i,'dice'],[/сохран/i,'save'],[/сброс|отменить/i,'undo'],[/л[её]гк/i,'easy'],[/обычн|нормальн/i,'norm'],[/сложн|тяж[её]л|мастер|ж[её]стк/i,'evil'],[/волос|прич[её]ск/i,'hair'],[/лицо|крупный|глаз/i,'face'],[/полный рост|тело|фигур/i,'body'],[/одежд|образ/i,'shirt'],[/голов|шапк/i,'hat'],[/обув/i,'shoe'],[/вещи|очки/i,'glass'],[/супер/i,'super'],[/джеки/i,'dog'],[/метл|подмести|отработ|снег|тачк|контейнер/i,'broom'],[/врем/i,'clock'],[/подробн|справк|помощ/i,'info']];
const iconFor=t=>{for(const [r,k] of W)if(r.test(t))return k;return''};window.iconFor=iconFor;
const skip='#disc,#select0,#select1,.char,#dock,#people,#talk,.actions,#bigMap .tools,.ib,.shut,#pads,#mechStrip,.paints,#trickList,#lifeChip,.tile,.sw,#sayTo,#sayFast,#talkFast,#meet,#note';
function dress1(b){if(b.closest(skip)||b.querySelector(':scope>i,:scope>img,:scope>canvas,:scope>svg'))return;const t=b.textContent.trim();if(t.length<2)return;let k=iconFor(t);if(!k&&b.closest('#talkWith'))k='user';if(!k){b.dataset.bare=1;return}const i=document.createElement('i');i.className='bi s-'+k;b.prepend(i);delete b.dataset.bare;b.classList.add('iconed')}
const all=r=>{if(r.nodeType!==1)return;if(r.matches('button,a.btn,#outBtn'))dress1(r);else for(const b of r.querySelectorAll('button,#outBtn'))dress1(b)};all(document.body);
let todo=new Set(),queued=false;new MutationObserver(l=>{for(const m of l){if(m.type==='childList'){const b=m.target.closest?.('button');if(b)todo.add(b);else for(const n of m.addedNodes)if(n.nodeType===1)todo.add(n)}}if(todo.size&&!queued){queued=true;queueMicrotask(()=>{queued=false;const q=todo;todo=new Set();for(const n of q)if(n.isConnected)all(n)})}}).observe(document.body,{childList:true,subtree:true});}

let selected=0,candidate=0,choosing=false,spin=0,closeView=false,turnX=null,freeze=null;
const studio=new T.Scene(),eye=new T.PerspectiveCamera(33,1,.04,25);
studio.background=tex(768,512,(g,w,h)=>{
 const a=g.createRadialGradient(w*.73,h*.39,0,w*.73,h*.39,w*.65);a.addColorStop(0,'#647f83');a.addColorStop(.34,'#304b55');a.addColorStop(1,'#081319');g.fillStyle=a;g.fillRect(0,0,w,h);
 for(let i=0;i<18000;i++){g.fillStyle='#fff1';g.fillRect(Math.random()*w,Math.random()*h,1,1)}
});
studio.add(new T.HemisphereLight(0xf0f6ff,0xa8917b,1.13));
for(const [x,y,z,c,v] of [[4,5,4,0xffecd5,1.62],[-3,3,-4,0xc2dfff,1.8],[-4,1,4,0xffe4cf,.55]]){
 const l=new T.DirectionalLight(c,v);l.position.set(x,y,z);studio.add(l)
}
const floorShade=shadow.clone();floorShade.scale.set(1.29,1.15,1);floorShade.position.set(0,.069,0);studio.add(floorShade);
function showCandidate(id){
 candidate=(id+heroAll())%heroAll();if(!heroOk(candidate))candidate=ME_ID;if(candidate===ME_ID&&!ME.cfg){candidate=selected;meOpen();return}$('roster').classList.toggle('only',!regMember()&&!heroOk(DOG_ID));spin=0;$('makeMe').textContent=ME.cfg?'Свой герой':'+ Свой герой';dress(body,skins,candidate);
 $('who').textContent=names[candidate];$('slot').textContent='0'+(candidate+1)+' / 0'+heroAll();
 $('disc').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.id===candidate));
}
const heroAll=()=>HEROES+(heroOk(DOG_ID)?1:0),heroList=()=>[...Array(heroAll()).keys()].filter(i=>heroOk(i));
function loadRoster(){
 $('disc').querySelectorAll('button').forEach(b=>b.remove());const L=heroList();L.forEach((i,at)=>{const p=portraits[i];if(!p)return;
 const b=document.createElement('button'),a=at*Math.PI*2/L.length;b.dataset.id=i;
 b.style.left=50+35.5*Math.sin(a)+'%';b.style.top=50-35.5*Math.cos(a)+'%';
 const img=document.createElement('img');img.src=i===0?DETAIL:p.toDataURL();img.alt=names[i];
 const label=document.createElement('b');label.textContent=names[i];b.append(img,label);b.onclick=()=>showCandidate(i);$('disc').append(b);
 });
}
function openPick(){
 if(duel||choosing||!$('choose').hidden||$('start').disabled)return;
 originals??=body.children.map(o=>o.material);originalBases??=skins.map(o=>o.base);
 if($('disc').querySelectorAll('button').length!==heroList().length)loadRoster();
 freeze={pos:mark.position.clone(),rot:mark.rotation.clone(),walk:started};
 mech.suspend();keys.clear();drag=null;choosing=true;closeView=false;turnX=null;$('detail').textContent='Крупный план';
 $('roster').hidden=false;document.body.classList.add('choosing');studio.add(mark);mark.position.set(0,0,0);
 showCandidate(selected);
}
function closePick(commit){
 if(!choosing)return;
 if(commit)selected=candidate;
 else dress(body,skins,selected);
 scene.add(mark);mark.position.copy(freeze.pos);mark.rotation.copy(freeze.rot);
 document.body.classList.remove('choosing');$('roster').hidden=true;choosing=false;keys.clear();
 mech.resume();
 if(commit){
 if(!freeze.walk){started=true;reset();$('intro').hidden=true}
 overview=portraitMode=false;$('journal').hidden=true;
 mechCard();
 notify(names[selected]+' · 1–8 — сменить героя')
 }
 renderer.domElement.focus();
}
var portraitUrl=[];
function mechCard(){
 const card=document.querySelector('.char');card.querySelector('b').textContent=names[selected];
 card.querySelector('.face').style.backgroundImage='url('+(selected?portraitUrl[selected]??=portraits[selected].toDataURL():DETAIL)+')';
 card.querySelector('.face').style.backgroundSize='cover';
}
function mechHero(id){  // change hero where he stands, without the selection wheel
 if(id!==DOG_ID||!heroOk(id))id=(id+heroN())%heroN();if(!heroOk(id)){if(ME.cfg&&selected!==ME_ID)id=ME_ID;else{meOpen();return}}if(id===selected||$('start').disabled)return;
 originals??=body.children.map(o=>o.material);originalBases??=skins.map(o=>o.base);
 selected=id;dress(body,skins,id);mechCard();notify(names[id]);warmAround(id);
}
function mechDriver(id){  // a separate hero body, for mechApi.model()
 if(!renderer.isWebGLRenderer||typeof MARK3D==='undefined')return null;
 const group=new T.Group();bindMark(group,[],id);return {group,actor:actors.get(group)};
}
function showcase(dt){
 const r=host.clientWidth/host.clientHeight;eye.aspect=r;
 if(!meBox.hidden&&crShow(r)){mark.rotation.set(0,spin,0);pose(dt,false,false,0,t);renderer.render(studio,eye);return}
 const target=closeView?1.84*body.scale.y+.056:1.00,tall=r<.8&&closeView;$('roster').classList.toggle('near',tall);
 const height=(closeView?.53:2.58)*Math.max(1,(closeView?.7:.8)/r);
 const lens=closeView?6:33;if(eye.fov!==lens){eye.fov=lens;eye.updateProjectionMatrix()}eye.position.set(0,target+.009,height/(2*Math.tan(Math.PI*lens/360)));eye.lookAt(0,target,0);
 eye.setViewOffset(host.clientWidth,host.clientHeight,tall?0:-host.clientWidth*(r<.8?.26:.23),tall?host.clientHeight*.235:0,host.clientWidth,host.clientHeight);
 mark.rotation.set(0,spin,0);pose(dt,false,false,0,t);dogFrame(dt);renderer.render(studio,eye)
}
$('turn').onpointerdown=e=>{turnX=e.clientX;$('turn').setPointerCapture(e.pointerId)};
$('turn').onpointermove=e=>{if(turnX!==null){spin+=(e.clientX-turnX)*.013;turnX=e.clientX}};
$('turn').onlostpointercapture=()=>turnX=null;
$('detail').onclick=()=>{closeView=!closeView;$('detail').textContent=closeView?'В полный рост':'Крупный план'};
$('go').onclick=()=>closePick(true);$('cancelPick').onclick=()=>closePick(false);
$('makeMe').onclick=meOpen;$('start').onclick=()=>{netStop();openPick()};document.querySelector('.char').onclick=openPick;
addEventListener('keydown',e=>{
 if(duel||!$('choose').hidden||!meBox.hidden||!meCam.hidden)return;
 if(!choosing&&!(started&&e.code==='Tab'))return;
 e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;
 if(!choosing){openPick();return}
 if(/^Digit[1-9]$/.test(e.code)&&+e.code.at(-1)<=heroAll())showCandidate(+e.code.at(-1)-1);
 if(e.code==='ArrowRight')showCandidate(candidate+1);
 if(e.code==='ArrowLeft')showCandidate(candidate-1);
 if(e.code==='KeyR'&&!mechApi.onIce)spin=Math.round(spin*4/Math.PI-1)*Math.PI/4;
 if(e.code==='KeyV')$('detail').click();
 if(e.code==='Escape')closePick(false);
 if(e.code==='Enter'||e.code==='Tab')closePick(true);
},true);

const vel=new T.Vector3();
const mech=mechInit({T,scene,camera,host,$,keys,player,vel,mark,shadow,collide,batch,notify,blocked,north:campus.north,rig:body,actor:()=>actors.get(body),hero:mechHero,driver:mechDriver,heroId:()=>selected,
 get yaw(){return yaw},set yaw(v){yaw=v},get pitch(){return pitch},set pitch(v){pitch=v},get zoom(){return zoom},
 get jump(){return jump},set jump(v){jump=v},get vert(){return vert},set vert(v){vert=v},jumpReset(){jump=vert=0},
 get stride(){return stride},get dragging(){return !!drag},focus:()=>renderer.domElement.focus(),
 netId:()=>NET.on,myNet:()=>NET.bus?.id||'',onPark:v=>{if(NET.on)for(const id of NET.players.keys())NET.bus.send(id,{k:'park',v})},
 onDrop:v=>{if(NET.on)for(const id of NET.players.keys())NET.bus.send(id,{k:'rmcar',v})},solid:(x,z)=>campus.blocked(x,z),nameOf:id=>NET.players.get(id)?.name||'друг',riders:id=>netRiders(id),
 active:()=>started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden});
worldInit({T,scene,renderer,sun,sky,camera,campus,player,mech,$,notify,grassMesh,glass:dark,free:()=>started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden,jump:()=>jump,yaw:()=>yaw,heading:()=>mark.rotation.y,skip:()=>[mark,...mech.cars.map(o=>o.root)],
 halt:()=>{keys.clear();drag=null;touches.clear();phoneStick.x=phoneStick.y=phoneStick.wheel=0;phoneStick.on=false},back:()=>renderer.domElement.focus(),friends:()=>NET.on?[...NET.players.values()].filter(p=>p.buf.length&&!p.away).map(p=>{const b=p.buf.at(-1);return{x:b[1],z:b[2],h:b[3],name:p.name}}):[]});
phoneInit.jump=()=>{if(jump===0&&!lifeSlow()&&!lifeHold())vert=5.9};phoneInit.air=()=>jump;
phoneInit({renderer,resize,keys,driving:()=>mech.driving,riding:()=>!!mech.riding,drift:()=>mech.drift,tap:code=>movesTap(code),hold:(code,on)=>on?heldFight.add(code):heldFight.delete(code),redraw:()=>renderer.render(scene,camera)});
function loop(now){requestAnimationFrame(loop);if(!phoneTick(now))return;phoneFrame(now);if(phonePaused&&!NET.on){last=now;return}const dt=T.MathUtils.clamp((now-last)/1000,0,NET.on?.09:.05);last=now;t+=dt;mechAnim=null;netFrame(dt);musicBox.mood(duel?'fight':mech.driving?'car':'walk');if(choosing){if(nickMe.tag)nickMe.tag.visible=false;showcase(dt);return}if(duel){stepDuel(dt);lifeDuel();return}
 let moving=false,sprint=false;if(started){const by=camBase(dt);front.set(-Math.sin(by),0,-Math.cos(by));right.set(Math.cos(by),0,-Math.sin(by));if(CAM.steer)right.set(0,0,0);delta.set(0,0,0);
 const held=(a,b)=>keys.has(a)||keys.has(b);
 if(held('KeyW','ArrowUp'))delta.add(front);if(held('KeyS','ArrowDown'))delta.sub(front);if(held('KeyD','ArrowRight'))delta.add(right);if(held('KeyA','ArrowLeft'))delta.sub(right);
 if(phoneStick.on&&!mech.driving)delta.addScaledVector(front,-phoneStick.y).addScaledVector(right,phoneStick.x);
 if(lifeHold())delta.set(0,0,0);siteWalk(delta);let pressed=delta.lengthSq()>0;const face=Math.atan2(delta.x,delta.z);
 if(mech.driving){mech.update(dt);moving=sprint=false;}
 else{mech.update(dt);const step=mech.walk(dt,delta,!lifeSlow()&&(held('ShiftLeft','ShiftRight')||Math.hypot(phoneStick.x,phoneStick.y)>.94));moving=step.moving;sprint=step.sprint;camTrail(dt,now,pressed,face)}
 const nearest=metas.reduce((a,b)=>Math.hypot(player.x-b.x,player.z-b.z)<Math.hypot(player.x-a.x,player.z-a.z)?b:a);
 near=Math.hypot(player.x-nearest.x,player.z-nearest.z)<3.25?nearest:null;if($('inspect').hidden===!!near)$('inspect').hidden=!near;
 $('place').textContent=(Math.abs(player.x)<4&&Math.abs(player.z)<5.9)?'Вестибюль':near?.title||(campus.north.street(player.x,player.z)||'Заокский университет');if(now>noticeUntil){$('note').hidden=!near||player.z<6;$('note').textContent=near?(PHONE?'':'E / ')+'Осмотреть · '+near.title:'';}
 if(pressed)overview=false;if(pressed||overview||mech.driving)portraitMode=false;
 if(portraitMode){mark.visible=true;tmp.set(player.x+Math.sin(mark.rotation.y+faceYaw)*faceZoom*3.35,1.82*body.scale.y+jump+faceHeight,player.z+Math.cos(mark.rotation.y+faceYaw)*faceZoom*3.35);camPos.lerp(tmp,Math.min(1,dt*8.5));aim.set(player.x,1.81*body.scale.y+jump,player.z);}
 else if(!overview)mech.follow(dt,camPos,aim);
 else if(!mech.driving)mark.visible=!mech.firstPerson;
 }else{camPos.set(-11+Math.sin(t*.14)*1.6,4.2,27.4);aim.set(-1,6,4);}
 const rail=campus.north.railway;rail.foot=jump+floorY;if(!mech.driving){if(rail.carry&&rail.flat&&jump===0&&Math.abs(floorY-rail.lift(player.x,player.z))<.1&&rail.onFlat(player.x,player.z)){player.x+=rail.carry[0];player.z+=rail.carry[1]}const q=rail.touch(player.x,player.z,.32,rail.foot);if(q){player.x+=q[0]*q[2];player.z+=q[1]*q[2]}}const lift=mech.driving?mech.carY:campus.north.ground(player.x,player.z),up=lift-floorY;if(mech.driving)floorY=lift;else if(jump>0&&Math.abs(up)>.25){const n=Math.max(0,jump-up);floorY+=jump-n;jump=n}else floorY+=up*Math.min(1,dt*14);if(duel)floorY=0;mark.position.copy(player);mark.position.y=jump+floorY;if(started){mech.body();if(mechAnim?.swim)WORLD.lay(mark,mechAnim.swim,mark.rotation.y);mech.peopleStep(dt);mech.hud();}else mech.peopleStep(dt);lifeStep(dt);pose(dt,moving,sprint,jump,t);mech.seat();lifeAfter(dt);nickAbove();if(NET.on)netSeats();
 shadow.position.y=.104;shadow.position.x=player.x;shadow.position.z=player.z;shadow.material.opacity=(WORLD.frozen?.55:1)*(1-jump*.38)*(1-(mechAnim?.swim?.deep||0));
 pins.forEach((p,i)=>{p.pin.position.y=.75+Math.sin(t*2.3+i)*.15;p.pin.rotation.y=t+i;p.pin.visible=!seen.has(metas[i].id);});
 if(overview){
 if(player.z>-130){camera.position.set(-128,112,66);camera.lookAt(4,0,-24)}else{camera.position.set(player.x+92,96,player.z+98);camera.lookAt(player.x,0,player.z)}
 }else{camera.position.copy(camPos);camera.position.y+=floorY;tmp.copy(aim);tmp.y+=floorY;camera.lookAt(tmp)}
 scene.fog.near=overview?250:phoneFar()*.255;scene.fog.far=overview?520:phoneFar();document.body.classList.toggle("aerial",overview);if(overview!==lastView){$("atlas").textContent=overview?"К герою":"С высоты";lastView=overview}document.body.classList.toggle("closeup",portraitMode);const lens=portraitMode?12:overview?Math.max(28,2*Math.atan(.38/camera.aspect)*180/Math.PI):mech.driving?mech.lens():mech.firstPerson?68:53+7*T.MathUtils.clamp((vel.length()-4.3)/3.9,0,1);if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix()}
 if(window.__free){const f=window.__free;camera.position.set(f[0],f[1],f[2]);camera.lookAt(f[3],f[4],f[5])}
 dogFrame(dt);petStep(dt);WORLD.frame(dt,t);stage(player.x,player.z,t);
 renderer.render(scene,camera);if(Math.floor(t*15)!==Math.floor((t-dt)*15))minimap();}
window.__map={over(v){overview=v},info(){return {calls:renderer.info.render.calls,tris:renderer.info.render.triangles}}};
readyFaces.then(()=>{if(PHONE)warmList=[0,1,6];setTimeout(warmNext,400)});
minimap();requestAnimationFrame(loop);
})();
