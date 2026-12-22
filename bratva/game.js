(()=>{"use strict";
const $=id=>document.getElementById(id), host=$('game'), T=THREE;
let renderer;try{renderer=new T.WebGLRenderer({antialias:!(PHONE&&devicePixelRatio>1.9),powerPreference:'low-power'});}catch{renderer=new CampusCanvasRenderer(T);}
renderer.setPixelRatio(Math.min(devicePixelRatio,PHONE?phoneCool()?1.15:1.4:1.55));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.71;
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
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=PHONE?T.PCFShadowMap:T.PCFSoftShadowMap;
 sun.castShadow=true;sun.position.set(-84,66,66);sun.target.position.set(0,0,-16);scene.add(sun.target);
 Object.assign(sun.shadow.camera,{left:-108,right:108,top:92,bottom:-92,near:1,far:300});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(PHONE?1024:2048,PHONE?1024:2048);
 sun.shadow.normalBias=.06;sun.shadow.bias=-.00025;
 scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=o!==grassMesh&&o.material!==campus.noShadow&&!o.userData.noCast}});
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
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
 const h=headsUnpack(raw,meta.hands,hero.head),bodyN=P.length/3,total=bodyN+h.n;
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
 const hair=own?meHair(geo,bodyN,own):null;const done={hair,geo,materials:list,sole,solid:headStart+h.solid,bones,collar:long,tall:own?1+own.tall*.075:1,shirt:own?.topA};return own?done:heroAssets[id]=done;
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
 if(fighter?.shape)movesApplyPose(j,fighter.shape);if(mechAnim?.swim)WORLD.stroke(j,mechAnim.swim.k,mechAnim.swim.deep,time);
 const skate=!fighter&&!choosing&&mechAnim?.skate,own=actors.get(group);if(skate)skatePose(own,skate.k*(1-air*.5),skate.v,skate.push);else if(own.blades)for(const m of own.blades)m.visible=false;
 group.updateWorldMatrix(true,false);group.updateMatrixWorld(true);
 const v=new T.Vector3();let bottom=2;
 for(const i of sole){v.fromBufferAttribute(model.geometry.attributes.position,i);model.applyBoneTransform(i,v);bottom=Math.min(bottom,v.y)}
 group.position.y=.074-Math.min(.12,bottom)*group.scale.y*(1-air)+air*.02+(skate?.047*skate.k*(1-air):0);if(mechAnim?.swim)group.position.y=mix(group.position.y,0,mechAnim.swim.deep);
}

let stride=0,gait=0,runBlend=0;
function pose(dt,moving,sprint,jump,time,fighter=null,list=skins,rig=body){
 const bodyRig=rig;
 if(fighter){gait=0;runBlend=0}
 gait=mix(gait,mechAnim?mechAnim.gait:+moving,1-Math.exp(-14*dt));runBlend=mix(runBlend,+sprint,1-Math.exp(-10*dt));
 stride+=mechAnim?mechAnim.dstride:dt*(8.8+4.3*runBlend)*gait;
 const swing=Math.sin(stride)*gait,air=fade(0,1,jump),twist=swing*.115;
 bodyRig.position.y=.056+gait*(.027-.028*Math.cos(2*stride))+.003*Math.sin(time*2.3);
 if(actors.has(rig))return animateActor(rig,time,air,swing,fighter);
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
addEventListener('keydown',e=>{if(!started)return;if(interactive.includes(e.code))e.preventDefault();keys.add(e.code);if(!e.repeat){if(e.code==='Space'&&jump===0)vert=(Math.abs(player.x)<4&&player.z<8&&player.z>-6)?4.6:5.9;if(e.code==='KeyE')inspect();if(e.code==='KeyM')$('placesOpen').click();if(e.code==='KeyR')spin=Math.round(spin*4/Math.PI-1)*Math.PI/4;
 if(e.code==='KeyC')overview=!overview;}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();drag=null;});
$('start').onclick=()=>{started=true;reset();$('intro').hidden=true;renderer.domElement.focus();};
$('reset').onclick=()=>{if(started)reset();};$('inspect').onclick=inspect;$('atlas').onclick=()=>{if(started)overview=!overview;};
for(const bt of document.querySelectorAll('[data-k]')){const k=bt.dataset.k;bt.addEventListener('pointerdown',e=>{bt.setPointerCapture(e.pointerId);if(k==="Space"&&jump===0)vert=5.9;keys.add(k);});for(const n of ['pointerup','pointercancel','lostpointercapture'])bt.addEventListener(n,()=>keys.delete(k));}
const touches=new Map();let pinch=0;
host.addEventListener('pointerdown',e=>{if(!started)return;host.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;pinch=0;});
host.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p||!drag)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(portraitMode){faceYaw-=dx*.009;faceHeight=T.MathUtils.clamp(faceHeight+dy*.002,-.19,.21);return}
 if(touches.size>1){const [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom=T.MathUtils.clamp(zoom-(d-pinch)*.018,2.45,8);pinch=d;return}
 mech.look(dx*phoneLook,dy*phoneLook,e.pointerType==='touch');});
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
 names.slice(0,heroN()).forEach((name,j)=>{
 if(!n&&!heroOk(j)||n&&j===picks[0])return;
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
 pendingMode=two;$('vs').textContent=tournament?'Кубок Заокского':two?'Вдвоём':'Против компьютера';$('choose').hidden=false;choose(0,picks[0])}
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
function enterDuel(two){
 if($('start').disabled)return;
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
 duel={two,round:1,wins:[0,0],time:0};newRound();duel.camPos=null;movesTick(0);tone(360,760,.28);
}
function leaveDuel(){
 cup=null;$('progressCup').hidden=$('champ').hidden=true;$('again').textContent='Реванш';
 netLeft();movesReset();$('moveHelp').hidden=true;dress(body,skins,selected);duel=null;keys.clear();heldFight.clear();echo.visible=echoShadow.visible=false;
 $('ring').hidden=true;document.body.classList.remove('fighting');
 mark.rotation.z=0;mark.rotation.y=Math.PI;shadow.position.y=.104+floorY;camera.fov=53;camera.updateProjectionMatrix();reset();if(netPlace!==null){player.x=netPlace;netPlace=null}netBack()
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
  const label=full?(d.net?'СУПЕР ГОТОВ':'СУПЕР ГОТОВ · '+(i?'0':'ПРОБЕЛ')):movesSuperName[movesByHero[picks[i]]];
  if($('supername'+i).textContent!==label)$('supername'+i).textContent=i&&!d.two?movesSuperName[movesByHero[picks[i]]]:label;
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
 $('banner').textContent=w<0?'НИЧЬЯ':names[picks[w]].toUpperCase()+(d.done?' · ПОБЕДА':' · РАУНД');d.caption=0;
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
 if(duel.net)netStep(Math.max(0,dt));else if(!duel.frozen)movesTick(Math.max(0,dt));
 if(!duel)return;
 overview=false;stage(0,16,performance.now()/1000);renderer.render(scene,camera);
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
   for(const o of c.props){scene.remove(o);o.traverse(n=>{if(n.isMesh&&!n.userData.shared){n.skeleton?.dispose();n.geometry.dispose();for(const m of [].concat(n.material)){m.map?.dispose();m.dispose()}}})}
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
function movesStartSuper(i){
 const d=duel,p=d.f[i],o=d.f[1-i];
 if(d.cine||d.wait>0||d.end||p.meter<100||p.stun||p.kd||p.thrown||!p.hp||!o.hp)return false;
 if(o.kd){movesSay('ПОДОЖДИ, ПОКА ВСТАНЕТ',.5);return false}
 p.meter=0;
 for(const f of d.f){f.attack=null;f.act=0;f.y=0;f.v=0;f.vx=0;f.stun=0;f.dash=0;f.queued=null;f.crouch=false;f.guard=false;f.kd=0}
 const kind=movesByHero[picks[i]],dir=movesDir(i);
 // step back to a fixed spacing so every scene has room
 const mid=T.MathUtils.clamp((p.x+o.x)/2,-.7,.7);
 const c={kind,i,dir,t:0,p,o,mid,ax:mid-dir*1.15,vx:mid+dir*1.15,from:[p.x,o.x],skins:[],props:[],done:new Set(),script:movesScripts[kind],hit:false,blockTap:9};
 d.cine=c;d.pause=0;d.shake=0;d.caption=0;
 $('banner').textContent='';$('ring').classList.add('cine');
 $('supertitle').hidden=false;$('supername').textContent=movesSuperName[kind];
 $('superwho').textContent=names[picks[i]].toUpperCase()+' · СУПЕРУДАР';
 $('superhint').textContent=(1-i===0||d.two)?names[picks[1-i]]+': жми БЛОК перед ударом'+(d.net?'':' ('+(1-i?'3':'L')+')'):'';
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
function movesProp(c,o){scene.add(o);c.props.push(o);return o}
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
const ME_NUM={tall:0,fat:0,arms:0,shoulders:0,belly:0,legs:0,head:0,fw:0,jaw:0,cheek:0,nose:0,line:0,skin:0,like:1},ME_STR={topA:'#23406b',topB:'#e9e4d6',pants:'#2a2f38',shoes:'#e9e7e2',hair:''};
function meClean(o){   // the record may come from another player: only known fields, only sane values
 const c={v:1};if(!o||typeof o!=='object')o={};for(const k in ME_NUM){const v=+o[k];c[k]=Number.isFinite(v)?Math.max(-1,Math.min(1,v)):ME_NUM[k]}
 for(const k in ME_STR)c[k]=/^#[0-9a-f]{6}$/i.test(o[k])?o[k]:ME_STR[k];c.base=o.base>=0&&o.base<=6?o.base|0:4;c.top=o.top===1?1:0;c.pat=o.pat>=0&&o.pat<=3?o.pat|0:0;
 c.sex=o.sex===1?1:0;c.wig=o.wig>=0&&o.wig<=5?o.wig|0:0;c.sup=Object.hasOwn(movesSuperName,o.sup)?o.sup:'rebar';c.face=typeof o.face==='string'&&o.face.length<140000&&/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(o.face)?o.face:null;
 c.pts=typeof o.pts==='string'&&o.pts.length>2400&&o.pts.length<2600&&/^[A-Za-z0-9+/=]+$/.test(o.pts)?o.pts:null;if(!c.pts)c.face=null;c.ptz=c.pts&&typeof o.ptz==='string'&&o.ptz.length===1248&&/^[A-Za-z0-9+/=]+$/.test(o.ptz)?o.ptz:null;c.share=o.share===true||o.share===false?o.share:undefined;return c;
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
function meBody(cfg){   // moves any point of the resting body; arm says how much the point belongs to an arm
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
 let c=0,su=0,sx=0,suu=0,sux=0,sv=0,sy=0,svv=0,svy=0;const {a:ua,z:nz}=headUv;
 const first=bodyN+MARK3D.meta.hands.n;for(let i=first;i<n;i++){const j=(i-first)*4;if(uv.getX(i)!==0||nz[j+2]<70)continue;const u=ua[j]/65535,v=ua[j+1]/65535,x=p.getX(i),y=p.getY(i);c++;su+=u;sx+=x;suu+=u*u;sux+=u*x;sv+=v;sy+=y;svv+=v*v;svy+=v*y}
 const mx=(c*sux-su*sx)/(c*suu-su*su),bx=(sx-mx*su)/c,my=(c*svy-sv*sy)/(c*svv-sv*sv),by=(sy-my*sv)/c,field=meGrid(cfg,base),mould=disp?null:meMould(p,uv,bodyN,cfg,headUv,base),size=1+cfg.head*.07;
 for(let i=0;i<n;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),arm=0;for(let k=0;k<4;k++)arm+=sw.array[i*4+k]*isArm[si.array[i*4+k]];
  if(i>=bodyN&&uv.getX(i)<5.5){const j=(i-first)*3,d=disp?j>=0?[disp[j],disp[j+1],disp[j+2]]:null:mould&&Math.abs(x)<.2&&y>1.5?mould(x,y,z):null;if(cfg.line&&Math.abs(x)<.2){const l=cfg.line*.027*meStep(-.02,.1,z);y+=y<1.838?l*meStep(1.795,1.838,y):l*(1-.6*meStep(1.838,1.915,y))}const u=(x-bx)/mx,v=(y-by)/my,neck=meStep(1.585,1.66,y);
   if(neck>0&&u>-.2&&u<1.2){const [dx,dy,dz]=field(u,v),front=.35+.65*meStep(-.06,.06,z);x+=dx*mx*front*neck;y+=dy*my*front*neck*meStep(-.09,.03,z);z+=dz*meStep(.02,.09,z)}
   if(d){x+=d[0];y+=d[1];z+=d[2]}
   const big=1+(size-1)*meStep(1.56,1.66,y);x*=big;z=.02+(z-.02)*big;y=1.6+(y-1.6)*(y>1.6?1+(size-1)*meStep(1.6,1.68,y):1);}
  const q=move(x,y,z,arm);p.setXYZ(i,q[0],q[1],q[2]);}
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
async function meAtlas(cfg,hero,headUv){   // the photo atlas of the base head, repainted with this player's skin, hair and face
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
 const n=(ME['n'+id]||0)+1;ME['n'+id]=n;const hero=MARK3D.meta.heroes[cfg.base],raw=(markData(0),heroShared.raw),h=hero.head;
 const headUv={a:new Uint16Array(raw,h.uv[0],h.n*4),z:new Int8Array(raw,h.nrm,h.n*4),kind:new Uint8Array(raw,h.kind,h.n*2)};
 const atlas=await meAtlas(cfg,hero,headUv);if(ME['n'+id]!==n)return false;
 const data=markData(id,cfg,atlas,headUv),old=heroAssets[id];heroAssets[id]=data;movesByHero[id]=cfg.sup;meSwap(id);if(old){old.geo.dispose();old.hair?.geo.dispose();old.hair?.mat.dispose()}return true;
}
function meSwap(id){   // whoever wears this hero now gets the new body
 const k=kits[id];delete kits[id];
 if(actors.get(body)&&(choosing?candidate:selected)===id&&!duel){const a=actors.get(body);wear(body,skins,id,false);if(a&&a!==k&&!a.kit){a.model.geometry.dispose()}}
 if(k){k.model.geometry.dispose();k.model.skeleton.dispose()}
 if(NET.on)for(const p of NET.players.values())if(p.hero===id)netUndress(p);
}
function meNames(){let nick='';try{nick=(localStorage.getItem('bratva-name')||'').slice(0,14)}catch{}names[ME_ID]=ME.cfg?window.REG?.me?.h||nick||'Я':'Свой герой';skills[ME_ID]='Свой герой';movesByHero[ME_ID]=ME.cfg?.sup||'rebar'}
function mePortrait(){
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
const meSheet=(k,help='')=>{meCam.hidden=false;meCam.dataset.step=k;meCam.querySelector('.why').innerHTML=help;if(k==='guide')meSay('')};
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
meBox.addEventListener('click',e=>{const m=e.target.dataset?.m;if(m)meClose(m==='save')});for(const n of ['keydown','keyup'])meBox.addEventListener(n,e=>e.stopPropagation());

/* ---- camera and face points ---- */
let meMesh=null,meStream=null,meLoop=0;
function meFinder(){return meMesh??=(async()=>{const at=window.ME_LIB||window.NET_LIB||'',simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])),joined={'face_mesh_solution_simd_wasm_bin.data':URL.createObjectURL(new Blob([]))};
  // the large files lie on the site in halves
  await Promise.all([netScript(at+'face_mesh.js'),...['face_mesh_solution_packed_assets.data',`face_mesh_solution_${simd?'simd_':''}wasm_bin.wasm`].map(async f=>{const b=await Promise.all([1,2].map(i=>fetch(at+f+'.'+i+'.bin').then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()})));joined[f]=URL.createObjectURL(new Blob(b,{type:f.endsWith('wasm')?'application/wasm':'application/octet-stream'}))})]);
  const m=new FaceMesh({locateFile:f=>joined[f]||at+f});m.setOptions({maxNumFaces:1,refineLandmarks:false,minDetectionConfidence:.35,minTrackingConfidence:.4,selfieMode:false});let done=null,line=Promise.resolve();m.onResults(r=>done?.(r.multiFaceLandmarks?.[0]||null));await m.initialize();
  return src=>line=line.catch(()=>{}).then(()=>new Promise((ok,no)=>{done=ok;m.send({image:src}).catch(no)}))})().catch(e=>{meMesh=null;throw e})}
function meSay(t){const p=meCam.querySelector('p');p.textContent=t;p.hidden=!t}
function meLook(P,w,h){   // is the face straight and large enough?
 const p=i=>[P[i].x*w,P[i].y*h],[lx,ly]=p(33),[rx,ry]=p(263),[tx,ty]=p(10),[cx,cy]=p(152),[nx]=p(1),[ax]=p(234),[bx]=p(454),tall=Math.hypot(tx-cx,ty-cy),turn=(nx-ax)/(bx-ax);
 return{tall:tall/h,roll:Math.atan2(ry-ly,rx-lx),turn,up:(P[1].y*h-(ly+ry)/2)/tall,cx:(ax+bx)/2,cy:(ty+cy)/2,px:tall};
}
function meTake(src,w,h,P){   // an upright piece of the photo around the face, and the points inside it
 const q=meLook(P,w,h),H=q.px*1.75,W=H*.8,c=document.createElement('canvas');c.width=640;c.height=800;const g=c.getContext('2d');g.fillStyle='#8a7466';g.fillRect(0,0,640,800);g.translate(320,400);g.scale(640/W,800/H);g.rotate(-q.roll);g.translate(-q.cx,-q.cy);g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);
 const co=Math.cos(-q.roll),s=Math.sin(-q.roll),pts=new Uint16Array(936),ptz=new Uint16Array(468);for(let i=0;i<468;i++){ptz[i]=Math.max(0,Math.min(65535,(P[i].z*w/W+.5)*65535));const x=P[i].x*w-q.cx,y=P[i].y*h-q.cy;pts[i*2]=Math.max(0,Math.min(65535,((x*co-y*s)/W+.5)*65535));pts[i*2+1]=Math.max(0,Math.min(65535,((x*s+y*co)/H+.5)*65535))}
 let url='';for(const k of [.9,.84,.76,.66,.5]){url=c.toDataURL('image/jpeg',k);if(url.length<125000)break}
 meDraft.face=url;meDraft.pts=meTo64(pts);meDraft.ptz=P.some(p=>p.z)?meTo64(ptz):null;{const d=c.getContext('2d').getImageData(0,0,640,800).data,U=Float32Array.from(pts,v=>v/65535);meDraft.hair=meHairTone(d,640,800,U,meTone(d,640,800,U))||meDraft.hair;meDraft.line=Math.max(0,Math.min(1,(meHairTone.line-.04)/.17));}meDraft.like=1;meStop();meTab='Лицо';mePage();meTouch();haptic('good');
}
// The finder looks for a face that fills a good part of the picture, so a small one is searched for piece by piece.
async function meSeek(c,find){
 const w=c.width,h=c.height,t=document.createElement('canvas'),g=t.getContext('2d',{willReadFrequently:true}),tries=[[0,0,Math.max(w,h),0]];tries[0][0]=(w-tries[0][2])/2;tries[0][1]=(h-tries[0][2])/2;
 for(const k of [.72,.5,.34]){const s=Math.max(w,h)*k,nx=Math.max(1,Math.ceil((w-s)/(s*.5))+1),ny=Math.max(1,Math.ceil((h-s)/(s*.5))+1),list=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)list.push([nx>1?(w-s)*i/(nx-1):(w-s)/2,ny>1?(h-s)*j/(ny-1):(h-s)/2,s,0]);list.sort((p,q)=>Math.hypot(p[0]+s/2-w/2,p[1]+s/2-h*.4)-Math.hypot(q[0]+s/2-w/2,q[1]+s/2-h*.4));tries.push(...list.slice(0,k>.6?6:k>.4?12:16))}
 for(const a of [1,3,2])tries.splice(a+5,0,[tries[0][0],tries[0][1],tries[0][2],a]);   // photos lying on the side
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
/* ---------- online: friends on the campus and duels between phones ---------- */
// The one who invites is side 0 and counts the fight ("host"); the other sends buttons and shows the host's picture,
// moving his own hero at once so that the delay is not felt.
const NET={on:false,bus:null,players:new Map(),name:'',room:'',ask:null,asked:null,lastSent:0,online:true};window.NET=NET;
const netEl={};
{const box=document.createElement('div');box.id='net';box.innerHTML=`
<button id="netCount" hidden></button><button id="netFight" hidden></button><button id="netEye" hidden></button>
<div id="netAsk" hidden><b></b><button data-a="yes" class="main">Принять бой</button><button data-a="no">Не сейчас</button></div>
<div id="netPanel" hidden><div class="box"><header><b>Играем вместе</b><button data-n="close" class="main">Закрыть</button></header>
<p id="netState"></p><div id="netList"></div>
<div class="quick"><button data-n="copy">Скопировать ссылку</button><button data-n="name"></button><button data-n="room"></button><button data-n="leave">Выйти из игры по сети</button></div></div></div>`;
 document.body.append(box);for(const id of ['netCount','netFight','netEye','netAsk','netPanel','netState','netList'])netEl[id]=$(id)}
const netTidy=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e<>]/g,'').trim().slice(0,n);
const netRoomName=s=>netTidy(s,24).toLowerCase().replace(/[^a-zа-яё0-9-]/g,'');
const netNum=(v,a,b,d=0)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
try{NET.name=netTidy(localStorage.getItem('bratva-name'),14);}catch{}
NET.room=netRoomName(new URLSearchParams(location.search).get('room')||'')||'bratva';
const netHome=/BratvaApp/.test(navigator.userAgent)||location.protocol==='file:'?'https://gradinarnick.github.io/bratva/':location.origin+location.pathname;
const netLink=()=>netHome+(NET.room==='bratva'?'':'?room='+encodeURIComponent(NET.room));

/* ---- joining ---- */
async function netStart(){
 if($('start').disabled||NET.busy)return;
 if(!renderer.isWebGLRenderer){$('netBtn').textContent='Нужен WebGL';return}
 if(NET.on){openPick();return}
 if(!regIn()||!NET.name){regOpen(netStart);return}
 if(heroNeeded())return;
 NET.busy=true;$('netBtn').textContent='Подключаюсь…';
 try{
  const common=/^bratva(-\d+)?$/.test(NET.room),open=()=>netOpen(NET.room,{n:NET.name,h:selected},{join:netJoin,change:netInfo,leave:netGone,state:netState,message:netMessage,fast:netFast,online:up=>{NET.online=up;netPanel()},error:()=>notify('Сервер не пустил в комнату')});
  for(let n=1;;n++)try{NET.bus=await open();break}catch(e){if(!e.full||!common||n>30)throw e;NET.room=n>0?'bratva-'+(n+1):NET.room}   // the common campus is full: the next one opens
  NET.on=true;document.body.classList.add('online');$('netBtn').textContent='По сети';openPick();
 }catch(e){$('netBtn').textContent=(e.message||'Не получилось')+'. Ещё раз';NET.bus=null}
 NET.busy=false;netPanel();
}
function netStop(){
 if(!NET.on)return;if(duel?.net)leaveDuel();NET.on=false;NET.show=null;NET.fans.clear();netEl.netEye.hidden=true;netEl.say.hidden=true;netEl.sayLog.replaceChildren();NET.bus?.close();NET.bus=null;
 for(const id of [...NET.players.keys()])netGone(id);NET.ask=NET.asked=null;netEl.netAsk.hidden=netEl.netPanel.hidden=netEl.netFight.hidden=true;
 document.body.classList.remove('online','netpanel');mech.free();netPanel();
}
function netJoin(id,info){
 const p={id,name:netTidy(info.n,14)||'Игрок',hero:netHero(null,netNum(info.h|0,0,HEROES-1)),buf:[],off:null,root:null,cars:{},gait:0,run:0,stride:0,seen:performance.now()};
 NET.players.set(id,p);notify(p.name+' в игре');NET.bus?.state(netMine(),true);NET.bus?.send(id,{k:'cars',v:mech.moved()});NET.bus?.send(id,{k:'sea',v:phoneCfg.season,r:NET.seaRank??=-Date.now()});netMe(id);regSend(id);netPanel();
}
function netInfo(id,info){const p=NET.players.get(id);if(!p)return;p.name=netTidy(info.n,14)||p.name;if(p.own)names[p.own]=p.who?.h||p.name;const h=netHero(p,netNum(info.h|0,0,HEROES-1));if(h!==p.hero){p.hero=h;netUndress(p)}netTag(p);netPanel()}
function netGone(id){
 const p=NET.players.get(id);if(!p)return;NET.players.delete(id);NET.fans.delete(id);if(NET.show?.id===id)NET.show=null;netUndress(p);netMeGone(p);sayClear(p);if(p.root){scene.remove(p.root);p.tag?.material.map?.dispose();p.tag?.material.dispose()}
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
 if(duel?.net?.watch){s[1]=netRound(NET.back?.[0]??player.x);s[2]=netRound(NET.back?.[1]??player.z);s[4]=0}
 else if(duel?.net){const f=duel.f[duel.net.side];s[1]=netRound(f.x);s[2]=movesZ;s[3]=netRound(movesDir(duel.net.side)*1.38);s[4]=netRound(f.y);s.push(f.kd?'down':f.attack||(f.guard?'guard':''),0)}
 return s;
}
function netState(id,s){
 const p=NET.players.get(id);if(!p||!Array.isArray(s)||s.length<7||!s.slice(0,7).every(Number.isFinite))return;
 const now=performance.now();p.seen=now;p.busy=s[6];
 const lag=now-s[0];p.off=p.off===null||lag<p.off?lag:p.off+(lag-p.off)*.02;
 if(p.buf.length&&s[0]<=p.buf.at(-1)[0]){if(p.buf.at(-1)[0]-s[0]>5000)p.buf.length=0;else return}
 const h=netHero(p,netNum(s[5]|0,0,HEROES-1));if(h!==p.hero){p.hero=h;netUndress(p);netPanel()}
 s[1]=netNum(s[1],-2500,2500);s[2]=netNum(s[2],-2500,2500);s[4]=netNum(s[4],0,4);
 if(typeof s[7]==='string'&&s[7][0]==='@'){if(!/^@[1-3]$/.test(s[7])||typeof s[8]!=='string')s.length=7;else s.length=9}
 else if(typeof s[7]==='string'&&s.length>=13&&!s.slice(8,13).every(Number.isFinite))s.length=7;
 p.buf.push(s);if(p.buf.length>24)p.buf.shift();
}

/* ---- other players' bodies ---- */
function netTag(p){
 if(!p.root)return;const text=p.name;if(p.tag?.userData.text===text)return;
 if(p.tag){p.root.remove(p.tag);p.tag.material.map.dispose();p.tag.material.dispose()}
 const map=tex(512,96,(g,w,h)=>{g.font='700 52px system-ui,sans-serif';const m=Math.min(w-12,g.measureText(text).width+52);g.fillStyle='#091522c8';g.beginPath();g.roundRect((w-m)/2,8,m,h-16,40);g.fill();g.fillStyle='#ffe0a6';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+3,w-40)});
 p.tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));p.tag.scale.set(1.5,.28,1);p.tag.position.y=2.12;p.tag.userData.text=text;p.root.add(p.tag);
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
  p.away=now-p.seen>15000;const show=!p.away&&n<(PHONE?5:9)&&p.far<120&&b[6]!==1&&!(duel&&Math.abs(x)<4.6&&Math.abs(z-movesZ)<4.5);
  if(!show){if(p.root)p.root.visible=false;if(driving&&!ride&&!p.away)netCar(p,a,b,k,dt);else mech.release(p.id);return}
  if(!p.rig){if(now-netDressed<350)return;netDressed=now}   // one new body at a time
  netBody(p);p.root.visible=true;p.tag.visible=!duel;if(p.bubble){p.bubble.visible=!duel;if(now>p.bubble.until)sayClear(p)}
  const speed=p.x===undefined||far?0:Math.hypot(x-p.x,z-p.z)/Math.max(dt,.001);p.speed=mix(p.speed||0,Math.min(9,speed),1-Math.exp(-9*dt));p.x=x;p.z=z;
  const joints=actors.get(p.rig).joints;p.root.rotation.set(0,turn,0);p.root.position.set(x,up+floor,z);p.rig.rotation.set(0,0,0);
  p.shadow.visible=!driving;p.shadow.position.y=.104-up;
  const was=[stride,gait,runBlend,mechAnim];stride=p.stride;gait=p.gait;runBlend=p.run;
  const real=driving||fight?0:p.speed;mechAnim={gait:up>.05?0:T.MathUtils.clamp(real/3.1,0,1),dstride:real*dt*mech.stride(real),crouch:0};const lie=driving||fight?null:WORLD.float(p,x,z,real,t+p.hero%9,dt);if(lie)mechAnim.swim=lie;const ice=!driving&&!fight&&WORLD.frozen&&campus.north.wet(x,z);p.ice=mix(p.ice||0,ice?1:0,1-Math.exp(-6*dt));if(p.ice>.02){mechAnim.skate={k:p.ice,v:Math.min(1,real/5),push:1};if(p.ice>.4)mechAnim.dstride=real>.4?dt*(3+real*.26):0}
  const act=typeof b[7]==='string'&&!ride?b[7]:'';
  pose(dt,real>.45,real>5.6,up,t+p.hero%9*1.7,fight?{act:0,duration:1,move:0,guard:false,stun:0,shape:netShape(p,act,dt)}:null,[],p.rig);
  p.stride=stride;p.gait=gait;p.run=runBlend;[stride,gait,runBlend,mechAnim]=was;
  if(fight&&act==='down')p.root.rotation.x=-1.35;if(lie)WORLD.lay(p.root,lie,turn);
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
 NET.asked={id,until:performance.now()+33000};NET.bus.send(id,{k:'ask'});notify('Жду ответа: '+p.name);netEl.netPanel.hidden=true;document.body.classList.remove('netpanel');
}
function netMessage(id,m){
 const p=NET.players.get(id);if(!p||!m||typeof m!=='object')return;
 if(m.k==='ask'){
  if(duel||choosing||!started||NET.ask||mech.driving||raceBusy()){NET.bus.send(id,{k:'no',busy:1});return}
  if(NET.asked?.id===id){if(NET.bus.id<id)netBegin(id,0);return}   // both pressed at once
  NET.ask={id,until:performance.now()+30000};netEl.netAsk.firstElementChild.textContent=p.name+' вызывает тебя на бой';netEl.netAsk.hidden=false;haptic('call')
 }else if(m.k==='sea'){   // one season for the whole room: the last change wins, else that of whoever came first
  if(['summer','autumn','winter'].includes(m.v)&&+m.r>(NET.seaRank??=-Date.now())){NET.seaRank=Math.min(+m.r,Date.now()+6e4);if(phoneCfg.season!==m.v){const was=NET.sea!==undefined;phoneCfg.season=NET.sea=m.v;WORLD.touch();if(was)notify({summer:'В комнате лето',autumn:'В комнате осень',winter:'В комнате зима'}[m.v])}}}else if(m.k==='yes'){if(NET.asked?.id===id&&!duel&&!choosing&&started)netBegin(id,0);else NET.bus.send(id,{k:'bye'})}
 else if(m.k==='no'){if(NET.asked?.id===id){NET.asked=null;notify(m.busy?p.name+' занят':p.name+' отказался')}}
 else if(m.k==='go'){
  const h=[netHero(p,netNum(m.h?.[0]|0,0,HEROES-1)),netNum(m.h?.[1]|0,0,HEROES-1)];   // [the other one, me]
  if(duel?.net?.peer===id||!duel&&!choosing&&started&&(NET.yes===id||NET.asked?.id===id))netEnter(id,1,h,m.m|0);else NET.bus.send(id,{k:'bye'})}
 else if(m.k==='again'){const n=duel?.net;if(n?.peer===id&&!n.side&&duel.done)netBegin(id,n.mid+1)}
 else if(m.k==='bye'){if(duel?.net?.peer===id)netOver(p.name+' вышел из боя')}
 else if(m.k==='watch'){if(!duel?.net||duel.net.side||duel.net.watch){return}if(m.on===1&&NET.fans.size<8){NET.fans.add(id);netShow(id)}else NET.fans.delete(id)}
 else if(m.k==='show')netShown(id,m);
 else if(m.k==='end'){if(NET.show?.id===id)NET.show=null;if(duel?.net?.watch&&duel.net.peer===id){notify('Бой закончился');duel.net.closed=true;leaveDuel()}}
 else if(typeof m.k==='string'&&m.k.startsWith('race'))raceMessage(id,p,m);
 else if(m.k==='say')sayGot(p,m.t);
 else if(m.k==='id')regGot(p,m.v);
 else if(m.k==='me'||m.k==='mf')netMeGot(p,m);
 else if(m.k==='rmcar')mech.dropNamed(m.v,id);
 else if(m.k==='park')mech.parked(m.v,id);
 else if(m.k==='cars'&&Array.isArray(m.v))for(const v of m.v.slice(0,20))mech.parked(v,id);
}
netEl.netAsk.onclick=e=>{const a=e.target.dataset?.a;if(!a||!NET.ask)return;const id=NET.ask.id;NET.ask=null;netEl.netAsk.hidden=true;NET.yes=a==='yes'?id:null;NET.bus.send(id,{k:a})};

/* ---- a fight ---- */
function netBegin(id,mid){const p=NET.players.get(id);if(!p)return;const h=[selected,p.hero];NET.bus.send(id,{k:'go',m:mid,h:h.map(v=>v>=100?ME_ID:v)});netEnter(id,0,h,mid)}
function netEnter(id,side,h,mid){
 const p=NET.players.get(id);NET.ask=NET.asked=null;NET.yes=null;netEl.netAsk.hidden=netEl.netPanel.hidden=netEl.netFight.hidden=true;document.body.classList.remove('netpanel');$('padPanel')?.querySelector('[data-do=close]')?.click();
 if(mech.driving)mech.toggleOut();
 cup=null;picks=[h[0],h[1]];enterDuel(true);window.bratvaSide=side;
 duel.net={side,peer:id,mid,held:new Set(),taps:new Set(),queue:[],got:0,mySeq:0,mine:[],seq:0,last:0,snap:null,heard:performance.now(),events:[],eventId:0,eventGot:0,sent:0};
 const who=[NET.name,p.name];$('label'+side).textContent=names[h[side]].toUpperCase()+' · '+NET.name;$('label'+(1-side)).textContent=names[h[1-side]].toUpperCase()+' · '+p.name;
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
   k:d.cine?[d.cine.i,netRound(d.cine.t),netRound(d.cine.from[0]),netRound(d.cine.from[1])]:0,h:netButtons.filter(b=>heldFight.has(movesKeys[0][b])).map(b=>netButtons.indexOf(b)),f:d.f.map(netPack),ev:n.events.slice(-14)};NET.bus.fast(n.peer,snap);for(const w of NET.fans)NET.bus.fast(w,snap)}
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
   const i=s.k[0]?1:0;d.f.forEach((f,j)=>{f.x=netNum(s.k[2+j],-3,3);f.stun=f.kd=0;f.thrown=0;f.y=0;if(f.hp<=0)f.hp=1});d.wait=d.end=0;d.f[i].meter=100;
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
function netShow(id){const n=duel?.net,p=NET.players.get(n?.peer);if(!n||!p)return;NET.bus.send(id,{k:'show',m:n.mid,h:[selected,p.hero>=100?ME_ID:p.hero],g:n.peer})}
function netShown(id,m){
 const a=NET.players.get(id),b=NET.players.get(m.g);if(!a||!Array.isArray(m.h))return;
 const h=[netHero(a,netNum(m.h[0]|0,0,HEROES-1)),b?netHero(b,netNum(m.h[1]|0,0,HEROES-1)):0],info={mid:m.m|0,h,who:[a.name,b?.name||'Игрок']};
 if(duel?.net?.watch&&duel.net.peer===id){NET.show={id,info};netWatch(false);return}   // another round of the same pair
 if(NET.show?.id!==id)return;NET.show.info=info;if(NET.show.want&&!duel&&!choosing)netWatch(false);
}
const netHere=()=>started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden;
function netPeek(m){const s=NET.show;s.snap=m;if(!m.k){s.on=false;return}
 if(!s.on&&s.near&&!s.mute&&s.info&&m.m===s.info.mid&&m.k[1]<1.1&&netHere()&&!mech.driving&&!mech.riding){s.on=true;netWatch(true)}}
function netWatch(auto){
 const s=NET.show;if(!s?.info)return;if(mech.driving)mech.toggleOut();NET.back??=[player.x,player.z,yaw,mark.rotation.y];sayShow(false);
 cup=null;picks=s.info.h.slice();enterDuel(true);window.bratvaSide=0;document.body.classList.add('watching');
 duel.net={side:1,watch:true,auto,peer:s.id,mid:s.info.mid,held:new Set(),taps:new Set(),queue:[],got:0,mySeq:0,mine:[],seq:0,last:0,snap:s.snap?.m===s.info.mid?s.snap:null,fresh:s.snap?.m===s.info.mid,heard:performance.now(),events:[],eventId:0,eventGot:Math.max(0,...(s.snap?.ev||[]).map(v=>v[0])),sent:0};
 s.info.h.forEach((h,i)=>$('label'+i).textContent=names[h].toUpperCase()+' · '+s.info.who[i]);$('opponent').textContent='';$('meters').querySelector('article small').textContent='';$('ring').classList.add('netduel');
}
function netBack(){const b=NET.back;if(!b)return;NET.back=null;player.x=b[0];player.z=b[1];yaw=b[2];mark.rotation.y=b[3]}
function netEyes(now,roam){
 let host=null;if(roam)for(const p of NET.players.values())if(p.busy===2&&!p.away){host=p;break}
 const s=NET.show;if(!host){if(s&&roam)NET.show=null;if(!netEl.netEye.hidden)netEl.netEye.hidden=true;return}
 const q=Math.hypot(player.x,player.z-movesZ),near=q<(s?.near?24:18);
 if(s&&s.id!==host.id)NET.show=null;if(NET.show)NET.show.near=near;
 if(near&&!NET.show)NET.show={id:host.id,near,at:-1e9};
 const w=NET.show;if(w&&!w.info&&(near||w.want)&&now-w.at>2500){w.at=now;NET.bus.send(host.id,{k:'watch',on:1})}
 if(w&&!near&&!w.want){if(w.info)NET.bus.send(host.id,{k:'watch',on:0});NET.show=null}
 if(netEl.netEye.hidden||netEl.netEye.dataset.id!==host.id){netEl.netEye.dataset.id=host.id;netEl.netEye.textContent='Смотреть бой: '+host.name;netEl.netEye.hidden=false}
}
netEl.netEye.onclick=()=>{const id=netEl.netEye.dataset.id;if(!NET.players.has(id)||!netHere())return;NET.show=NET.show?.id===id?NET.show:{id,at:-1e9};NET.show.want=true;if(NET.show.info)netWatch(false);else notify('Подключаюсь к бою…')};

/* ---- chat: everybody in the room sees it ---- */
{const box=document.createElement('div');box.id='say';box.hidden=true;box.innerHTML='<div id="sayLog" aria-live="polite"></div><form id="sayForm" hidden><input id="sayText" maxlength="140" autocomplete="off" enterkeyhint="send" placeholder="Сообщение всем"><button class="main" aria-label="Отправить"></button></form><button id="sayOpen" aria-label="Чат"></button>';document.body.append(box);for(const id of ['say','sayLog','sayForm','sayText','sayOpen'])netEl[id]=$(id)}
const SAY_KEEP=40;let sayLast=0,sayHide=0;
const sayTidy=t=>netTidy(String(t??'').replace(/\s+/g,' '),140);
function sayLine(name,text,mine){
 const p=document.createElement('p'),b=document.createElement('b');b.textContent=name+': ';p.append(b,text);if(mine)p.className='mine';netEl.sayLog.append(p);while(netEl.sayLog.children.length>SAY_KEEP)netEl.sayLog.firstChild.remove();
 netEl.sayLog.scrollTop=1e6;netEl.say.classList.add('fresh');clearTimeout(sayHide);sayHide=setTimeout(()=>netEl.say.classList.remove('fresh'),9000);
}
function sayClear(p){const o=p.bubble;if(!o)return;o.parent?.remove(o);o.material.map.dispose();o.material.dispose();p.bubble=null}
function sayBubble(p,text){   // a cloud above the head
 sayClear(p);if(!p.root)return;const words=text.split(' '),lines=[''];for(const w of words){const l=lines.at(-1);if((l+' '+w).length>24&&l)lines.push(w);else lines[lines.length-1]=l?l+' '+w:w}if(lines.length>4){lines.length=4;lines[3]=lines[3].slice(0,22)+'…'}
 const H=lines.length*50+44,map=tex(640,H,(g,w,h)=>{g.font='600 38px system-ui,sans-serif';const m=Math.min(w-8,Math.max(...lines.map(l=>g.measureText(l).width))+56),x=(w-m)/2;g.fillStyle='#fffdf6';g.beginPath();g.roundRect(x,4,m,h-24,26);g.moveTo(w/2-14,h-21);g.lineTo(w/2,h-3);g.lineTo(w/2+14,h-21);g.fill();g.fillStyle='#14202b';g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>g.fillText(l,w/2,34+i*50,w-40))});
 const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));s.scale.set(1.9,1.9*H/640,1);s.position.y=2.34+.95*H/640;s.until=performance.now()+4500+text.length*70;p.root.add(s);p.bubble=s;
}
function sayGot(p,t){t=sayTidy(t);if(!t)return;const now=performance.now();if(p.sayBase===undefined||now-p.sayBase>10000){p.sayBase=now;p.sayN=0}if(++p.sayN>12)return;   // no flood
 sayLine(p.name,t);sayBubble(p,t);haptic('tap')}
function sayShow(on){if(on&&!NET.on)return;netEl.sayForm.hidden=!on;netEl.say.classList.toggle('typing',on);if(on){keys.clear();netEl.sayText.focus()}else{netEl.sayText.blur();if(!PHONE)renderer.domElement.focus()}}
function saySend(){
 const t=sayTidy(netEl.sayText.value),now=performance.now();if(!t){sayShow(false);return}if(now-sayLast<700)return;sayLast=now;
 netEl.sayText.value='';sayLine(NET.name||'Я',t,true);if(!NET.players.size)sayLine('Игра','Пока в комнате только ты. Отправь друзьям ссылку');for(const id of NET.players.keys())NET.bus.send(id,{k:'say',t});if(!PHONE)sayShow(false);
}
window.sayKey=e=>{if(e.key==='Escape'){e.preventDefault();sayShow(false)}};
netEl.sayForm.onsubmit=e=>{e.preventDefault();saySend()};netEl.sayOpen.onclick=()=>sayShow(netEl.sayForm.hidden);
addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat&&NET.on&&!choosing&&started&&!/INPUT/.test(e.target.tagName)){e.preventDefault();sayShow(true)}});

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
 if(!NET.on)return;const now=performance.now();
 const s=netMine(),still=NET.sentLine===s.slice(1).join();
 if(now-NET.lastSent>(still?1000:duel?110:75)){NET.lastSent=now;NET.sentLine=s.slice(1).join();NET.bus.state(s)}
 if(selected===ME_ID&&started)netMeAsk();
 if(NET.heroSent!==selected){NET.heroSent=selected;NET.bus.info({h:selected})}
 {const show=started&&!choosing&&$('intro').hidden&&$('choose').hidden;if(netEl.say.hidden===show)netEl.say.hidden=!show}
 if(!choosing)netPeople(dt);
 if(phoneCfg.season!==NET.sea){if(NET.sea!==undefined){NET.seaRank=Date.now();for(const id of NET.players.keys())NET.bus?.send(id,{k:'sea',v:phoneCfg.season,r:NET.seaRank})}NET.sea=phoneCfg.season}
 if(NET.ask&&now>NET.ask.until){NET.bus.send(NET.ask.id,{k:'no'});NET.ask=null;netEl.netAsk.hidden=true}
 if(NET.asked&&now>NET.asked.until){NET.asked=null;notify('Нет ответа')}
 const roam=started&&!duel&&!choosing&&$('choose').hidden&&$('intro').hidden;
 let close=null,best=3.4;if(roam&&!mech.driving&&!NET.ask)for(const p of NET.players.values())if(!p.busy&&!p.away&&p.buf.length&&p.buf.at(-1).length<9){const q=Math.hypot(p.buf.at(-1)[1]-player.x,p.buf.at(-1)[2]-player.z);if(q<best){best=q;close=p}}
 NET.close=close?.id;const label=close?(NET.asked?.id===close.id?'Жду ответа…':'Вызвать на бой: '+close.name+(PHONE?'':' · G')):'';
 if(netEl.netFight.hidden===!!close)netEl.netFight.hidden=!close;if(close&&netEl.netFight.textContent!==label)netEl.netFight.textContent=label;
 raceNear(close,roam);netEyes(now,roam);if(netEl.netCount.hidden===roam)netEl.netCount.hidden=!roam;
}
netEl.netFight.onclick=()=>{if(NET.close&&!NET.asked)netInvite(NET.close)};
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!duel&&NET.close&&!NET.asked)netInvite(NET.close)});
function netPanel(){
 netEl.netCount.textContent=NET.players.size+1;
 netEl.netState.textContent=!NET.on?'':(NET.online?'':'Связь пропала, подключаюсь снова. ')+'Комната «'+NET.room+'». '+(NET.players.size?'Подойди к другу или вызови его отсюда.':'Пока ты один. Отправь друзьям ссылку.');
 netEl.netList.replaceChildren(...[...NET.players.values()].map(p=>{const row=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span'),go=document.createElement('button');b.textContent=p.name;if(p.who){const i=document.createElement('i');i.textContent=(p.who.f+' '+p.who.l).trim()+(p.who.mark||'');b.append(i)}s.textContent=(names[p.hero]===p.name?'':names[p.hero])+(p.away?' · отошёл':p.busy===4?' · в гонке':p.busy>=2?' · дерётся':p.busy?' · занят':'');go.textContent='Вызвать на бой';go.disabled=!!p.busy;go.onclick=()=>netInvite(p.id);row.append(b,s,go,raceRow(p));return row}));
 netEl.netPanel.querySelector('[data-n=name]').textContent='Мой профиль: '+NET.name;netEl.netPanel.querySelector('[data-n=room]').textContent='Комната: '+NET.room;
}
netEl.netCount.onclick=()=>{netPanel();netEl.netPanel.hidden=false;document.body.classList.add('netpanel')};
netEl.netPanel.onclick=async e=>{const k=e.target.dataset?.n;if(!k)return;const close=()=>{netEl.netPanel.hidden=true;document.body.classList.remove('netpanel')};
 if(k==='close')close();
 if(k==='copy'){try{await navigator.clipboard.writeText(netLink());e.target.textContent='Ссылка скопирована'}catch{netEl.netState.textContent=netLink()}setTimeout(()=>e.target.textContent='Скопировать ссылку',2500)}
 if(k==='name'){close();regOpen()}
 if(k==='room'){const r=netRoomName(window.prompt('Название комнаты. Друзья должны ввести такое же или открыть твою ссылку',NET.room));if(r&&r!==NET.room){close();netStop();$('menuBack').click();NET.room=r;netStart()}}
 if(k==='leave'){close();netStop();notify('Дальше играешь один')}};
$('netBtn').onclick=netStart;
$('netJoin').onclick=async()=>{if(NET.on||NET.busy||duel)return;notify('Подключаюсь…');await netStart();if(!NET.on)notify($('netBtn').textContent)};
NET.spin=v=>{spin=v};NET.draft=o=>{Object.assign(meDraft,o);mePage();meTouch()};   // used by the tests
/* ---------- who is playing: filled in once, kept on the device ---------- */
// me: l surname, f first name, n nickname (over the head and in the chat), h name of the own hero.
// A player is recognised by the number his browser got from the server (the first part of his id, checked by the server).
const REG={me:null,known:{}};window.REG=REG;
const regClean=o=>{if(!o||typeof o!=='object')return null;const w=(s,n)=>netTidy(s,n).replace(/\s+/g,' ');const r={l:w(o.l,24),f:w(o.f,20),n:w(o.n,14),h:w(o.h,14)};if(o.g===1)r.g=1;return r.n?r:null};
try{REG.me=regClean(JSON.parse(localStorage.getItem('bratva-id')||'null'));REG.known=JSON.parse(localStorage.getItem('bratva-known')||'{}')||{}}catch{}
if(REG.me)NET.name=REG.me.n;meNames();
// Google is the only way in, once per device. acc: {u number of the account, h print of the address, m may play the heroes of the bratva}.
const regNeed=!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!NET_CONFIG.test||new URLSearchParams(location.search).has('gate'),regApp=/BratvaApp/.test(navigator.userAgent),REG_SITE='https://gradinarnick.github.io/bratva/';
REG.acc=null;try{const a=JSON.parse(localStorage.getItem('bratva-acc')||'null');if(a&&typeof a.u==='string')REG.acc={u:a.u,h:String(a.h||''),m:a.m===1?1:0}}catch{}
const regIn=()=>!regNeed||!!REG.acc,regMember=()=>!regNeed||REG.acc?.m===1,heroOk=id=>id===ME_ID||id>=HEROES||regMember();
const regAccKeep=()=>{try{if(REG.acc)localStorage.setItem('bratva-acc',JSON.stringify(REG.acc));else localStorage.removeItem('bratva-acc')}catch{}};
const regPrint=async mail=>{let [a,b]=String(mail).trim().toLowerCase().split('@');if(/^(gmail|googlemail)\.com$/.test(b)){a=a.split('+')[0].replace(/\./g,'');b='gmail.com'}const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bratva|'+a+'@'+b));return[...new Uint8Array(d)].map(v=>v.toString(16).padStart(2,'0')).join('')};
async function regList(){if(!REG.acc)return;try{const o=await (await fetch((regApp?REG_SITE:'')+'members.json?'+Date.now(),{cache:'no-store'})).json(),m=Array.isArray(o.list)&&o.list.includes(REG.acc.h)?1:0;if(m!==REG.acc.m){REG.acc.m=m;regAccKeep();if(m)notify('Герои братвы открыты')}}catch{}regHeroes()}
// where Google does not let anybody sign in: windows inside other apps
const regInside=!regApp&&/; wv\)|FBAN|FBAV|Instagram|TelegramBot|Telegram-|VKAndroidApp|Viber|WhatsApp|Line\//.test(navigator.userAgent);
const regBox=document.createElement('section');regBox.id='reg';regBox.hidden=true;regBox.innerHTML=`<form novalidate><header><b></b></header><p class="lead"></p>
<div class="or"><button type="button" data-r="google"><svg viewBox="0 0 48 48" width="22" height="22"><path fill="#4285F4" d="M45.100 24.500c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800c-.5 2.700-2.100 5-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c6 0 11-2 14.600-5.400l-7.100-5.500c-2 1.300-4.500 2.100-7.500 2.100-5.700 0-10.600-3.900-12.300-9.100H4.300v5.700C8 41.100 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.700 28.100c-.4-1.300-.7-2.700-.7-4.100s.2-2.800.7-4.100v-5.700H4.300C2.800 17.200 2 20.500 2 24s.8 6.800 2.300 9.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300C35 4.200 30 2 24 2 15.400 2 8 6.900 4.300 14.200l7.400 5.700c1.700-5.200 6.600-9.100 12.300-9.100z"/></svg><span>Войти через Google</span></button><button type="button" data-r="chrome" class="main">Открыть в браузере</button></div>
<label><span>Никнейм</span><input name="n" maxlength="14" autocomplete="nickname" autocapitalize="off" spellcheck="false" placeholder="Например, Kolya"></label><p class="bad" role="alert"></p>
<footer><button type="button" data-r="close">Закрыть</button><button class="main">Играть</button></footer><p class="tip"></p><button type="button" data-r="out">Сменить аккаунт</button></form>`;document.body.append(regBox);
let regThen=null,regFireOn=null;window.regOpen=(...a)=>regOpen(...a);
const regForm=regBox.querySelector('form'),regBad=t=>regBox.querySelector('.bad').textContent=t,regQ=k=>regBox.querySelector('[data-r='+k+']');
// the login window may only be opened straight from the press, so its scripts are fetched beforehand
const regFire=()=>regFireOn??=(async()=>{if(!window.firebase?.database)for(const f of ['firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js'])await netScript((window.NET_LIB||'')+f);netApp??=firebase.initializeApp(NET_CONFIG,'bratva');return netApp})().catch(e=>{regFireOn=null;throw e});
function regShow(){const inn=regIn(),full=[REG.me?.f,REG.me?.l].filter(Boolean).join(' ');regBox.classList.toggle('gate',!inn);
 regBox.querySelector('header b').textContent=!inn?'Братва: Заокский':REG.me?.n&&!regBox.classList.contains('first')?'Мой профиль':'Как тебя звать?';
 const lead=regBox.querySelector('.lead');lead.hidden=inn;lead.textContent=regInside?'Эта страница открыта внутри другого приложения, а Google разрешает вход только в обычном браузере.':'Вход через Google нужен один раз на этом устройстве.';
 regBox.querySelector('.or').hidden=inn;regQ('google').hidden=regInside;regQ('chrome').hidden=!regInside;regBox.querySelector('label').hidden=regBox.querySelector('footer').hidden=!inn;
 regForm.querySelector('footer .main').textContent=REG.me?.n&&!regBox.classList.contains('first')?'Сохранить':'Дальше';regQ('close').hidden=!REG.me?.n||regBox.classList.contains('first');
 const tip=regBox.querySelector('.tip');tip.textContent=inn&&full?'Аккаунт Google: '+full:'';tip.hidden=!tip.textContent;regQ('out').hidden=!(regNeed&&inn)||regBox.classList.contains('first')}
function regOpen(then=null){regThen=then;regForm.n.value=REG.me?.n||NET.name||REG.me?.f||'';regShow();regBad('');keys.clear();regBox.hidden=false;if(!regIn()&&!regApp&&!regInside)regFire().catch(()=>{});if(regIn()&&!PHONE)regForm.n.focus()}
function regKeep(o){REG.me=regClean(o);NET.name=REG.me.n;try{localStorage.setItem('bratva-id',JSON.stringify(REG.me));localStorage.setItem('bratva-name',NET.name);return true}catch{return false}}
regForm.onsubmit=e=>{e.preventDefault();if(!regIn())return;const n=netTidy(regForm.n.value,14);if(n.length<2){regBad('Напиши никнейм, хотя бы две буквы');regForm.n.focus();return}
 const first=regBox.classList.contains('first'),kept=regKeep({...REG.me,n,h:n});navigator.storage?.persist?.().catch(()=>{});document.activeElement?.blur();regBox.classList.remove('first');regBox.hidden=true;meNames();mePortrait();if(!choosing&&started)mechCard();
 if(NET.on){NET.bus.info({n:NET.name});for(const id of NET.players.keys())regSend(id);netPanel()}
 if(!kept)notify('Браузер не разрешил сохранить никнейм');regCloudPut();const go=regThen;regThen=null;if(go)go();else if(first&&!ME.cfg&&!regMember())meOpen()};
async function regEnter(user){   // the account is known: from now on this device stays signed in
 REG.acc={u:user.uid,h:await regPrint(user.email||''),m:0};regAccKeep();const w=(user.displayName||'').trim().split(/\s+/),saved=await Promise.race([regCloudGet(user.uid),new Promise(r=>setTimeout(r,3500))]);
 const old=REG.me?.n||saved?.id?.n||'';REG.me=regClean({...saved?.id,...REG.me,n:old||w[0]||'Игрок',h:old||w[0]||'Игрок',f:w[0]||'',l:w.slice(1).join(' '),g:1});if(old)regKeep(REG.me);
 if(saved?.me&&!ME.cfg){ME.cfg=meClean(saved.me);meSave();meMake(ME_ID,ME.cfg).then(()=>{mePortrait();meNames()})}
 await regList();const then=regThen;if(old){regBox.hidden=true;regThen=null;meNames();notify('Ты вошёл как '+old);if(then)then();else if(!ME.cfg&&!regMember())meOpen()}else{regBox.classList.add('first');regOpen(then)}}
const regWhy=e=>{const c=e?.code||'';return /popup-closed|cancelled-popup/.test(c)?'':/unauthorized-domain|operation-not-allowed/.test(c)?'Вход через Google для этого адреса не включён.':/popup-blocked/.test(c)?'Браузер закрыл окно входа. Разреши всплывающие окна и нажми ещё раз.':/network/.test(c)?'Нет интернета. Для первого входа он нужен.':'Не получилось войти. Нажми ещё раз.'};
async function regGoogle(){const b=regQ('google');regBad('');b.disabled=true;
 try{if(regApp){   // Google signs nobody in inside an app: the browser does it and brings the player back
   const s=[...crypto.getRandomValues(new Uint8Array(12))].map(v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem('bratva-login',s);location.href=REG_SITE+'login.html?s='+s;regBad('Войди в открывшемся браузере, потом игра откроется снова.')}
  else{const app=netApp||await regFire(),p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await regEnter((await app.auth().signInWithPopup(p)).user)}}
 catch(e){regBad(regWhy(e))}
 b.disabled=false}
window.regToken=async(s,t)=>{let want='';try{want=localStorage.getItem('bratva-login');localStorage.removeItem('bratva-login')}catch{}if(!want||want!==s||!t)return;regBad('Вхожу…');
 try{const app=netApp||await regFire();await regEnter((await app.auth().signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t))).user)}catch(e){regBad(regWhy(e)||'Не получилось войти. Нажми ещё раз.')}};
{const m=/^#login=([0-9a-f]+),([\w.-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>regToken(m[1],m[2]),300)}}
async function regOut(){if(NET.on)netStop();REG.acc=null;regAccKeep();REG.me=null;NET.name='';try{localStorage.removeItem('bratva-id');localStorage.removeItem('bratva-name')}catch{}try{(netApp||await regFire()).auth().signOut()}catch{}if(started)$('menuBack').click();regHeroes();regOpen()}
// the online game asks for the same account
window.regUser=async()=>{if(!regNeed)return null;const app=await regFire(),u=app.auth().currentUser||await new Promise(r=>{const off=app.auth().onAuthStateChanged(v=>{off();r(v)})});if(u&&!u.isAnonymous)return u;REG.acc=null;regAccKeep();regOpen(netStart);throw Error('Войди через Google')};
// the profile in the account: works when the database allows it, otherwise everything stays on the device
async function regCloudGet(uid){try{return JSON.parse((await netApp.database().ref('players/'+uid+'/p').get()).val()||'null')}catch{return null}}
function regCloudPut(){const u=REG.me?.g&&netApp?.auth().currentUser;if(!u||u.isAnonymous)return;netApp.database().ref('players/'+u.uid+'/p').set(JSON.stringify({id:REG.me,me:ME.cfg})).catch(()=>{})}
regBox.onclick=e=>{const k=e.target.closest('[data-r]')?.dataset.r;if(k==='close')regBox.hidden=true;if(k==='google')regGoogle();if(k==='out')regOut();
 if(k==='chrome'){const u=location.host+location.pathname+location.search;if(/Android/.test(navigator.userAgent))location.href='intent://'+u+'#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';else{navigator.clipboard?.writeText('https://'+u).catch(()=>{});regBad('Ссылка скопирована. Вставь её в Safari или Chrome.')}}};
for(const n of ['keydown','keyup'])regBox.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape'&&REG.me?.n&&regIn()&&!regBox.classList.contains('first'))regBox.hidden=true});
// nothing behind the entrance may be used before it
addEventListener('keydown',e=>{if(!regIn()&&!regBox.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}},true);
/* the heroes of the bratva are only for the bratva: everybody else plays the hero he has made */
function regHeroes(){const own=!regMember();document.body.classList.toggle('ownhero',own);if(own&&selected!==ME_ID&&ME.cfg&&!duel&&!choosing){selected=ME_ID;dress(body,skins,ME_ID);mechCard()}}
window.heroNeeded=()=>{if(heroOk(selected)&&(selected!==ME_ID||ME.cfg))return false;if(ME.cfg){selected=ME_ID;if(!choosing&&!duel){dress(body,skins,ME_ID);mechCard()}return false}notify('Сначала создай своего героя');meOpen();return true};
readyFaces.then(()=>setTimeout(()=>{regHeroes();regList()},0));
function regSend(id){if(!REG.me)return;setTimeout(()=>{if(NET.on&&NET.players.has(id))NET.bus.send(id,{k:'id',v:REG.me})},250)}
function regGot(p,v){const r=regClean(v);if(!r)return;const uid=p.id.slice(0,p.id.lastIndexOf('_')),full=r.g?(r.f+' '+r.l).trim().toLowerCase():'',old=REG.known[uid],twin=Object.entries(REG.known).some(([u,w])=>u!==uid&&w===full);
 r.mark=!full?'':old===full?'':twin?' · новое устройство':'';if(full&&old!==full){delete REG.known[uid];REG.known[uid]=full;const all=Object.keys(REG.known);for(const u of all.slice(0,Math.max(0,all.length-80)))delete REG.known[u];try{localStorage.setItem('bratva-known',JSON.stringify(REG.known))}catch{}}
 const first=!p.who;p.who=r;if(p.own)names[p.own]=r.h||p.name;if(first&&r.f)notify(p.name+' — это '+(r.f+' '+r.l).trim());netPanel()}
if(!regIn()||!REG.me)regOpen();
{const b=document.createElement('button');b.id='regBtn';b.textContent='Мой профиль';b.onclick=()=>regOpen();$('netBtn').after(b)}

/* ---------- settings on a computer (the phone has its own, phone.js): key O or the gear, also at the wheel ---------- */
if(!PHONE){
 const gear=document.createElement('button');gear.id='padGear';gear.title='Настройки · O';gear.setAttribute('aria-label','Настройки');gear.hidden=true;document.body.append(gear);
 const box=document.createElement('div');box.id='padPanel';box.hidden=true;document.body.append(box);let tab='game';
 const seg=(n,t,l)=>`<div class="row"><span>${t}</span><div class="seg" data-seg="${n}">${l.map(([v,x])=>`<button data-v="${v}">${x}</button>`).join('')}</div></div>`,slide=(n,t,a,b,low,high)=>`<label class="row"><span>${t}</span><div class="slide"><small>${low}</small><input type="range" name="${n}" min="${a}" max="${b}" step=".1"><small>${high}</small></div></label>`;
 const KEYS=[['Идти и ехать','W A S D или стрелки'],['Прыжок, ручник','Пробел'],['Бегом','Shift'],['Сесть в машину, выйти','F'],['Вызвать машину','B'],['Дрифт','C'],['Звук мотора','X'],['Вид камеры, из машины','V'],['Осмотреть','E'],['Карта','M'],['Музыка','N'],['Чат','T'],['Вызвать на бой','G'],['Сменить героя','1–7'],['Настройки','O'],['Камера','Тяни мышью']];
 box.innerHTML=`<div class="box"><header><div class="tabs"><button data-tab="game">Игра</button><button data-tab="car">Машина</button><button data-tab="keys">Клавиши</button></div><button data-do="close" class="main">Играть дальше</button></header>
 <section data-page="game"><div class="quick"><button data-do="helpBtn" data-in="duel">Приёмы</button><button data-do="exitRing" data-in="duel">В кампус</button><button data-do="netJoin" data-in="walk">Играть по сети</button><button data-do="placesOpen" data-in="walk">Куда поехать</button><button data-do="reg">Мой профиль</button><button data-do="atlas" data-in="walk">С высоты</button><button data-do="menuBack" data-in="walk">Главное меню</button><button data-do="full">На весь экран</button></div>
 ${seg('music','Музыка',[[0,'Нет'],[.25,'Тихо'],[.45,'Средне'],[.75,'Громко']])}${seg('season','Время года',[['summer','Лето'],['autumn','Осень'],['winter','Зима']])}${seg('clock','Время',[['run','Идёт'],['day','День'],['evening','Вечер'],['night','Ночь']])}${slide('look','Скорость камеры',.4,2.2,'медленно','быстро')}</section>
 <section data-page="car">${slide('steer','Чувствительность руля',.4,1.8,'плавно','резко')}${seg('drift','Режим дрифта',[[0,'Выключен'],[1,'Включён']])}${seg('engine','Звук мотора',[[0,'Выключен'],[1,'Включён']])}${slide('engineVol','Громкость мотора',0,1.5,'тише','громче')}<div class="quick"><button data-do="garage" data-in="walk" class="main">Вызвать другую машину</button></div></section>
 <section data-page="keys"><dl>${KEYS.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>`;
 const show=()=>{const real=duel?'duel':'walk';for(const i of box.querySelectorAll('input'))i.value=phoneCfg[i.name];for(const b of box.querySelectorAll('[data-in]'))b.hidden=b.dataset.in!==real||b.dataset.do==='netJoin'&&NET.on;
  for(const b of box.querySelectorAll('[data-tab]'))b.classList.toggle('on',b.dataset.tab===tab);for(const p of box.querySelectorAll('[data-page]'))p.hidden=p.dataset.page!==tab;
  for(const g of box.querySelectorAll('[data-seg]')){const v=g.dataset.seg==='drift'?+mech.drift:phoneCfg[g.dataset.seg];for(const b of g.children)b.classList.toggle('on',b.dataset.v===String(v))}
  box.querySelector('[data-do=full]').textContent=document.fullscreenElement?'Обычный экран':'На весь экран'};
 const can=()=>started&&!choosing&&$('intro').hidden&&regBox.hidden&&meBox.hidden,open=on=>{keys.clear();box.hidden=!on;phonePaused=on;if(on){tab=mech.driving?'car':'game';show()}else renderer.domElement.focus()};
 gear.onclick=()=>open(true);phoneLook=phoneCfg.look;
 box.oninput=e=>{phoneCfg[e.target.name]=+e.target.value;phoneLook=phoneCfg.look;phoneSave()};
 box.onclick=async e=>{if(e.target===box){open(false);return}const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;show();return}
  if(b.dataset.v!==undefined){const k=b.parentElement.dataset.seg,v=+b.dataset.v;if(k==='season'||k==='clock'){phoneCfg[k]=b.dataset.v;WORLD.touch()}else if(k==='drift')mech.setDrift(!!v);else if(k==='engine')mech.setEngine(!!v);else{phoneCfg.music=v;musicBox.start();musicBox.volume()}phoneSave();show();return}
  const d=b.dataset.do;if(d==='full'){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});else await document.documentElement.requestFullscreen?.().catch(()=>{});show();return}
  open(false);if(d==='reg')regOpen();else if(d==='garage')NET.garage();else if(d!=='close')$(d).click()};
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
const rcHero=()=>NET.on&&NET.name||names[selected]||'Ты';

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
function raceRow(p){const b=document.createElement('button');b.textContent='Вызвать на гонку';b.disabled=!!p.busy;b.onclick=()=>{netEl.netPanel.hidden=true;document.body.classList.remove('netpanel');rcMenu(p.id)};return b}
function raceNear(p,roam){const now=performance.now();if(rcAsk&&now>rcAsk.until){NET.bus.send(rcAsk.id,{k:'raceno'});rcAsk=null;rcEl.ask.hidden=true}if(rcAsked&&now>rcAsked.until){rcAsked=null;notify('Нет ответа')}
 const show=!!p&&!RC&&!rcAsk&&rcEl.menu.hidden;if(rcEl.near.hidden===show)rcEl.near.hidden=!show;if(show){rcEl.near.to=p.id;const l=rcAsked?.id===p.id?'Жду ответа…':'Вызвать на гонку'+(PHONE?'':' · H');if(rcEl.near.textContent!==l)rcEl.near.textContent=l}}
rcEl.near.onclick=()=>{if(!rcAsked)rcMenu(rcEl.near.to)};

/* ---- buttons and keys ---- */
{const b=document.createElement('button');b.id='raceBtn';b.textContent='Гонка';b.onclick=()=>rcMenu();$('start').after(b);
 const d=document.createElement('button');d.id='raceOpen';d.onclick=()=>rcMenu(!rcEl.near.hidden?rcEl.near.to:null);document.body.append(d);const x=document.createElement('button');x.id='raceExit';x.onclick=()=>RC_API.exit();x.setAttribute('aria-label','Сойти с трассы');document.body.append(x);
 const flag=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'><path d='M5 21V3.500M5 4.500h14v10H5'/><path d='M5 4.500h4.700v3.300H5zM14.300 4.500H19v3.300h-4.700zM9.700 7.800h4.600v3.400H9.700zM5 11.200h4.700v3.300H5zM14.300 11.200H19v3.300h-4.700z' fill='#000' stroke='none'/></svg>`,door=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M13 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M4 12h10M10.500 8.500L14 12l-3.500 3.500'/></svg>`,st=document.createElement('style'),u=s=>`url("data:image/svg+xml,${encodeURIComponent(s).replace(/'/g,'%27')}")`;st.textContent=`#raceOpen{--i:${u(flag)}}#raceExit{--i:${u(door)}}`;document.head.append(st);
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
/* ---------- the look of the game: own icons, one row of buttons, version ---------- */
const UI_VERSION=38;
{const L=(d,f='')=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${d.split('|').map(p=>`<path d='${p}'/>`).join('')}${f}</svg>`,dot=(x,y,r)=>`<circle cx='${x}' cy='${y}' r='${r}' fill='#000' stroke='none'/>`;
 const I={gear:L('M4 7h9M17 7h3M4 12h3M11 12h9M4 17h10M18 17h2',"<circle cx='15' cy='7' r='2'/><circle cx='9' cy='12' r='2'/><circle cx='16' cy='17' r='2'/>"),
  car:L('M3 16v-3.2l2-1.3 2.2-4.3C7.500 6.500 8 6.200 8.800 6.200h6c.7 0 1.300.3 1.700.9l2.700 4.400 1.800 1.300V16|M9.500 16.500h5M3 16.200h1.500M19.500 16.200H21M6 11.500h12',"<circle cx='7' cy='16.8' r='2'/><circle cx='17' cy='16.8' r='2'/>"),
  chat:L('M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z|M8 9.500h8M8 12.800h5'),
  people:L('M3 20c0-3.600 2.600-5.800 6-5.800s6 2.200 6 5.800|M16 14.500c2.900.2 5 2.200 5 5.300M15.500 4.300a3.600 3.600 0 0 1 0 6.900',"<circle cx='9' cy='8' r='3.6'/>"),
  sound:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z|M15.500 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400'),mute:L('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z|M16 9.500l5 5M21 9.500l-5 5'),
  map:L('M9 4L3.500 6.500v13L9 17l6 3 5.500-2.500v-13L15 7z|M9 4v13M15 7v13'),door:L('M13 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5|M4 12h10M10.500 8.500L14 12l-3.500 3.500'),
  wheel:L('M4 11.500c5-2.600 11-2.600 16 0M10.500 14.500L8 19.500M13.500 14.500L16 19.500',"<circle cx='12' cy='12' r='8.700'/><circle cx='12' cy='13' r='1.8'/>"),
  drift:L('M5 20c0-6 3-6.500 6-9s3-5 3-7|M10 20c0-5 3-6 5.500-8.500S19 7 19 4'),eye:L('M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z',"<circle cx='12' cy='12' r='3'/>"),
  view:L('M4.500 7.500h3L9 5h6l1.500 2.500h3a1.500 1.500 0 0 1 1.500 1.500v8.500a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500V9a1.500 1.500 0 0 1 1.500-1.500z',"<circle cx='12' cy='13' r='3.4'/>"),
  up:L('M12 19V6M6.500 11L12 5.500 17.500 11|M5 20.500h14'),send:L('M4 12L20 4l-5 16-3.500-6.500z|M11.500 13.500L20 4')};
 const css=(sel,k)=>`${sel}{--i:url("data:image/svg+xml,${encodeURIComponent(I[k]).replace(/'/g,'%27')}")}`,st=document.createElement('style');
 st.textContent=[['#padGear','gear'],['#garageOpen','car'],['#sayOpen','chat'],['#netCount,#netJoin','people'],['#viewBtn','view'],['#engineBtn','sound'],['#engineBtn.off','mute'],['#placesOpen','map'],['#mechCar','wheel'],['.mech-driving #mechCar,.mech-riding #mechCar','door'],['#mechDrift','drift'],['#inspect','eye'],['#atlas','up'],['#sayForm button','send']].map(a=>css(...a)).join('\n')+'\n#sayForm button::before{content:"";width:23px;height:23px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}#musicBtn,#reset,#phoneFull{display:none!important}';document.head.append(st);
 const dock=document.createElement('nav');dock.id='dock';document.body.append(dock);const hero=document.createElement('button');hero.id='heroChip';hero.title='Сменить героя · Tab';hero.setAttribute('aria-label','Сменить героя');hero.onclick=()=>document.querySelector('.char').click();dock.append(hero);
 {const b=document.createElement('button');b.id='viewBtn';b.onclick=()=>{mechApi.view();PHONE||renderer.domElement.focus()};document.body.append(b)}
 for(const [id,name,key] of [['padGear','Меню и настройки','O'],['garageOpen','Гараж','B'],['placesOpen','Карта','M'],['netJoin','Играть по сети',''],['netCount','Игроки',''],['sayOpen','Чат','T'],['viewBtn','Вид камеры','V'],['engineBtn','Звук мотора','X']]){const b=$(id);if(!b)continue;b.title=name+(key&&!PHONE?' · '+key:'');b.setAttribute('aria-label',name);dock.append(b)}
 for(const [id,name,key] of [['mechCar','Сесть в машину или выйти','F'],['mechDrift','Дрифт','C'],['inspect','Осмотреть','E'],['atlas','Посмотреть с высоты','']]){const b=$(id);b.title=name;b.setAttribute('aria-label',name);if(key)b.dataset.key=key}
 document.querySelector('.mini').append($('place'));
 let face='';setInterval(()=>{const gear=$('padGear');if(gear&&gear.parentElement!==dock){gear.title='Меню и настройки';hero.after(gear)}const u=portraitUrl[selected]||$('disc').querySelectorAll('img')[selected]?.src;if(u&&u!==face){face=u;hero.style.setProperty('background-image','url('+u+')','important')}},400);
 const v=document.createElement('div');v.id='version';v.textContent='Версия '+UI_VERSION;document.body.append(v);
 // an old copy from the browser's memory replaces itself with the new one, once and only before the game starts
 if(location.protocol.startsWith('http')&&!/BratvaApp/.test(navigator.userAgent))fetch('version.json?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(o=>{let was=0;try{was=+sessionStorage.getItem('bratva-new')||0}catch{}if(!o||!(o.v>UI_VERSION)||started||was===o.v)return;try{sessionStorage.setItem('bratva-new',o.v)}catch{return}const q=new URLSearchParams(location.search);q.set('v',o.v);location.replace(location.pathname+'?'+q)}).catch(()=>{});
}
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
  put('p',s.points,v=>{drift.hidden=!v;if(v)sum.textContent=v});if(PHONE&&now-placed>400)place()};
 // the handbrake works while it is held, like the space bar
 const press=on=>{if(on){keys.add('Space');haptic('tap')}else if(last.held)keys.delete('Space');last.held=on};
 hand.onpointerdown=e=>{e.preventDefault();e.stopPropagation();hand.setPointerCapture(e.pointerId);press(true)};for(const n of ['pointerup','pointercancel','lostpointercapture'])hand.addEventListener(n,()=>press(false));hand.oncontextmenu=e=>e.preventDefault();
 // on a phone: the free place nearest to the right lower corner, away from every control
 let placed=0;function place(){placed=performance.now();if(!PHONE)return;const {w,h}=phoneView,d=Math.round(Math.min(150,Math.max(118,Math.min(w,h)*.345))),list=Object.values(phoneInit.spots||{}),free=(x,y)=>list.every(s=>{const px=Math.max(x,Math.min(s.x,x+d)),py=Math.max(y,Math.min(s.y,y+d)),cx=x+d/2,cy=y+d/2;return Math.hypot(px-s.x,py-s.y)>s.r+3||Math.hypot(cx-s.x,cy-s.y)>s.r+d/2+3});
  let x=w-d-10,y=h-d-8;const spots=[];for(let b=8;b<h*.6;b+=12)for(let r=10;r<=w*(w>h?.5:.4);r+=8)spots.push([r,b]);if(h>w)spots.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);for(const [r,b] of spots){const X=phoneCfg.left?r:w-r-d;if(free(X,h-b-d)){x=X;y=h-b-d;break}}
  put('place',x+' '+y+' '+d,()=>{el.style.cssText=`left:${x}px;top:${y}px;width:${d}px;height:${d}px`})}
}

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
 candidate=(id+HEROES)%HEROES;if(!heroOk(candidate))candidate=ME_ID;if(candidate===ME_ID&&!ME.cfg){candidate=selected;meOpen();return}$('roster').classList.toggle('only',!regMember());spin=0;$('makeMe').textContent=ME.cfg?'Свой герой':'+ Свой герой';dress(body,skins,candidate);
 $('who').textContent=names[candidate];$('slot').textContent='0'+(candidate+1)+' / 0'+HEROES;
 $('disc').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===candidate));
}
function loadRoster(){
 portraits.slice(0,HEROES).forEach((p,i)=>{
 const b=document.createElement('button'),a=i*Math.PI*2/HEROES;
 b.style.left=50+35.5*Math.sin(a)+'%';b.style.top=50-35.5*Math.cos(a)+'%';
 const img=document.createElement('img');img.src=i===0?DETAIL:p.toDataURL();img.alt=names[i];
 const label=document.createElement('b');label.textContent=names[i];b.append(img,label);b.onclick=()=>showCandidate(i);$('disc').append(b);
 });
}
function openPick(){
 if(duel||choosing||!$('choose').hidden||$('start').disabled)return;
 originals??=body.children.map(o=>o.material);originalBases??=skins.map(o=>o.base);
 if(!$('disc').querySelector('button'))loadRoster();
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
const portraitUrl=[];
function mechCard(){
 const card=document.querySelector('.char');card.querySelector('b').textContent=names[selected];
 card.querySelector('.face').style.backgroundImage='url('+(selected?portraitUrl[selected]??=portraits[selected].toDataURL():DETAIL)+')';
 card.querySelector('.face').style.backgroundSize='cover';
}
function mechHero(id){  // change hero where he stands, without the selection wheel
 id=(id+heroN())%heroN();if(!heroOk(id)){if(ME.cfg&&selected!==ME_ID)id=ME_ID;else{meOpen();return}}if(id===selected||$('start').disabled)return;
 originals??=body.children.map(o=>o.material);originalBases??=skins.map(o=>o.base);
 selected=id;dress(body,skins,id);mechCard();notify(names[id]);warmAround(id);
}
function mechDriver(id){  // a separate hero body, for mechApi.model()
 if(!renderer.isWebGLRenderer||typeof MARK3D==='undefined')return null;
 const group=new T.Group();bindMark(group,[],id);return {group,actor:actors.get(group)};
}
function showcase(dt){
 const r=host.clientWidth/host.clientHeight;eye.aspect=r;
 const target=closeView?1.84*body.scale.y+.056:1.00,tall=r<.8&&closeView;$('roster').classList.toggle('near',tall);
 const height=(closeView?.53:2.58)*Math.max(1,(closeView?.7:.8)/r);
 const lens=closeView?6:33;if(eye.fov!==lens){eye.fov=lens;eye.updateProjectionMatrix()}eye.position.set(0,target+.009,height/(2*Math.tan(Math.PI*lens/360)));eye.lookAt(0,target,0);
 eye.setViewOffset(host.clientWidth,host.clientHeight,tall?0:-host.clientWidth*(r<.8?.26:.23),tall?host.clientHeight*.235:0,host.clientWidth,host.clientHeight);
 mark.rotation.set(0,spin,0);pose(dt,false,false,0,t);renderer.render(studio,eye)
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
 if(/^Digit[1-8]$/.test(e.code))showCandidate(+e.code.at(-1)-1);
 if(e.code==='ArrowRight')showCandidate(candidate+1);
 if(e.code==='ArrowLeft')showCandidate(candidate-1);
 if(e.code==='KeyR')spin=Math.round(spin*4/Math.PI-1)*Math.PI/4;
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
phoneInit.jump=()=>{if(jump===0)vert=5.9};phoneInit.air=()=>jump;
phoneInit({renderer,resize,keys,driving:()=>mech.driving,riding:()=>!!mech.riding,drift:()=>mech.drift,tap:code=>movesTap(code),hold:(code,on)=>on?heldFight.add(code):heldFight.delete(code),redraw:()=>renderer.render(scene,camera)});
function loop(now){requestAnimationFrame(loop);if(!phoneTick(now))return;phoneFrame(now);if(phonePaused&&!NET.on){last=now;return}const dt=T.MathUtils.clamp((now-last)/1000,0,NET.on?.09:.05);last=now;t+=dt;mechAnim=null;netFrame(dt);musicBox.mood(duel?'fight':mech.driving?'car':'walk');if(choosing){showcase(dt);return}if(duel){stepDuel(dt);return}
 let moving=false,sprint=false;if(started){front.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));delta.set(0,0,0);
 const held=(a,b)=>keys.has(a)||keys.has(b);
 if(held('KeyW','ArrowUp'))delta.add(front);if(held('KeyS','ArrowDown'))delta.sub(front);if(held('KeyD','ArrowRight'))delta.add(right);if(held('KeyA','ArrowLeft'))delta.sub(right);
 if(phoneStick.on&&!mech.driving)delta.addScaledVector(front,-phoneStick.y).addScaledVector(right,phoneStick.x);
 let pressed=delta.lengthSq()>0;
 if(mech.driving){mech.update(dt);moving=sprint=false;}
 else{mech.update(dt);const step=mech.walk(dt,delta,held('ShiftLeft','ShiftRight')||Math.hypot(phoneStick.x,phoneStick.y)>.94);moving=step.moving;sprint=step.sprint;}
 const nearest=metas.reduce((a,b)=>Math.hypot(player.x-b.x,player.z-b.z)<Math.hypot(player.x-a.x,player.z-a.z)?b:a);
 near=Math.hypot(player.x-nearest.x,player.z-nearest.z)<3.25?nearest:null;if($('inspect').hidden===!!near)$('inspect').hidden=!near;
 $('place').textContent=(Math.abs(player.x)<4&&Math.abs(player.z)<5.9)?'Вестибюль':near?.title||(campus.north.street(player.x,player.z)||'Заокский университет');if(now>noticeUntil){$('note').hidden=!near||player.z<6;$('note').textContent=near?(PHONE?'':'E / ')+'Осмотреть · '+near.title:'';}
 if(pressed)overview=false;if(pressed||overview||mech.driving)portraitMode=false;
 if(portraitMode){mark.visible=true;tmp.set(player.x+Math.sin(mark.rotation.y+faceYaw)*faceZoom*3.35,1.82*body.scale.y+jump+faceHeight,player.z+Math.cos(mark.rotation.y+faceYaw)*faceZoom*3.35);camPos.lerp(tmp,Math.min(1,dt*8.5));aim.set(player.x,1.81*body.scale.y+jump,player.z);}
 else if(!overview)mech.follow(dt,camPos,aim);
 else if(!mech.driving)mark.visible=!mech.firstPerson;
 }else{camPos.set(-11+Math.sin(t*.14)*1.6,4.2,27.4);aim.set(-1,6,4);}
 const rail=campus.north.railway;rail.foot=jump+floorY;if(!mech.driving){if(rail.carry&&rail.flat&&jump===0&&Math.abs(floorY-rail.lift(player.x,player.z))<.1&&rail.onFlat(player.x,player.z)){player.x+=rail.carry[0];player.z+=rail.carry[1]}const q=rail.touch(player.x,player.z,.32,rail.foot);if(q){player.x+=q[0]*q[2];player.z+=q[1]*q[2]}}const lift=mech.driving?mech.carY:campus.north.ground(player.x,player.z),up=lift-floorY;if(mech.driving)floorY=lift;else if(jump>0&&Math.abs(up)>.25){const n=Math.max(0,jump-up);floorY+=jump-n;jump=n}else floorY+=up*Math.min(1,dt*14);if(duel)floorY=0;mark.position.copy(player);mark.position.y=jump+floorY;if(started){mech.body();if(mechAnim?.swim)WORLD.lay(mark,mechAnim.swim,mark.rotation.y);mech.peopleStep(dt);mech.hud();}else mech.peopleStep(dt);pose(dt,moving,sprint,jump,t);mech.seat();if(NET.on)netSeats();
 shadow.position.y=.104;shadow.position.x=player.x;shadow.position.z=player.z;shadow.material.opacity=(WORLD.frozen?.55:1)*(1-jump*.38)*(1-(mechAnim?.swim?.deep||0));
 pins.forEach((p,i)=>{p.pin.position.y=.75+Math.sin(t*2.3+i)*.15;p.pin.rotation.y=t+i;p.pin.visible=!seen.has(metas[i].id);});
 if(overview){
 if(player.z>-130){camera.position.set(-128,112,66);camera.lookAt(4,0,-24)}else{camera.position.set(player.x+92,96,player.z+98);camera.lookAt(player.x,0,player.z)}
 }else{camera.position.copy(camPos);camera.position.y+=floorY;tmp.copy(aim);tmp.y+=floorY;camera.lookAt(tmp)}
 scene.fog.near=overview?250:phoneFar()*.255;scene.fog.far=overview?520:phoneFar();document.body.classList.toggle("aerial",overview);if(overview!==lastView){$("atlas").textContent=overview?"К герою":"С высоты";lastView=overview}document.body.classList.toggle("closeup",portraitMode);const lens=portraitMode?12:overview?Math.max(28,2*Math.atan(.38/camera.aspect)*180/Math.PI):mech.driving?mech.lens():mech.firstPerson?68:53+7*T.MathUtils.clamp((vel.length()-4.3)/3.9,0,1);if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix()}
 if(window.__free){const f=window.__free;camera.position.set(f[0],f[1],f[2]);camera.lookAt(f[3],f[4],f[5])}
 WORLD.frame(dt,t);stage(player.x,player.z,t);
 renderer.render(scene,camera);if(Math.floor(t*15)!==Math.floor((t-dt)*15))minimap();}
window.__map={over(v){overview=v},info(){return {calls:renderer.info.render.calls,tris:renderer.info.render.triangles}}};
readyFaces.then(()=>{if(PHONE)warmList=[0,1,6];setTimeout(warmNext,400)});
minimap();requestAnimationFrame(loop);
})();
