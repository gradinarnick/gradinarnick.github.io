// Zaoksky university campus, built from satellite, OSM footprints, aerial and 360 ground photos (see research.md).
// 1 unit = 1 m. The main front faces +z (real bearing about 208°). Repeated parts are instanced by geometry+material.
function campusBuild(env){
const {T,scene,renderer,mat,tex,batch,paving,unit,rand,cream,trim,edge,iron,dark,roofMat,grass,trunk}=env;
const inst=new Map(),M=new T.Matrix4(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler();
function put(g,m,x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0,order='YXZ'){
 let byM=g===unit?batch:inst.get(g);if(!byM)inst.set(g,byM=new Map());let a=byM.get(m);if(!a)byM.set(m,a=[]);
 a.push(M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,order)),S.set(sx,sy,sz)).clone());
}
const box=(m,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>put(unit,m,x,y,z,w,h,d,ry,rx,rz);
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;}

// Unit geometries.
const plane=new T.PlaneGeometry(1,1),half=new T.CircleGeometry(.5,14,0,Math.PI),disc=new T.CircleGeometry(.5,18);
const ring=new T.TorusGeometry(.5,.052,4,16,Math.PI),hoop=new T.TorusGeometry(.5,.06,4,18);
const cyl=new T.CylinderGeometry(.5,.5,1,12),octa=new T.CylinderGeometry(.5,.5,1,8),cone4=new T.ConeGeometry(.5,1,4),cone8=new T.ConeGeometry(.5,1,8);
const barrel=new T.CylinderGeometry(.5,.5,1,12,1,false,-Math.PI/2,Math.PI);barrel.rotateX(-Math.PI/2);
function extrude(pts,depth=1){const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});}
const prism=extrude([[-.5,0],[.5,0],[0,1]]);prism.translate(0,0,-.5);prism.rotateY(Math.PI/2); // ridge along x
const stepped=extrude([[-.5,0],[.5,0],[.5,.22],[.37,.22],[.37,.42],[.25,.42],[.25,.63],[.13,.63],[.13,.83],[0,1],[-.13,.83],[-.13,.63],[-.25,.63],[-.25,.42],[-.37,.42],[-.37,.22],[-.5,.22]]);
const lathe=(pts,n)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),n);
// ragged silhouettes: wrap-safe radial noise on a smooth surface of revolution
function ragged(g,amp){const q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.atan2(x,z),k=1+amp*(Math.sin(a*7+y*31)*.6+Math.sin(a*13-y*57)*.4);q.setXYZ(i,x*k,y,z*k);}g.computeVertexNormals();return g;}
const thujaGeo=ragged(lathe([[.001,0],[.28,.02],[.4,.07],[.47,.14],[.5,.22],[.5,.32],[.47,.42],[.43,.52],[.37,.62],[.3,.73],[.2,.85],[.1,.93],[.001,1]],16),.1);
const blob=ragged(new T.IcosahedronGeometry(.5,2),.09);

// Materials. Surfaces take their UVs from world position, so bricks and boards keep one size on any box.
function surfaced(size,draw,tile,extra={}){
 const t=tex(size,size,draw);t.wrapS=t.wrapT=T.RepeatWrapping;const m=mat('white',{map:t,...extra});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 {vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
 #ifdef USE_INSTANCING
 mat3 im=mat3(instanceMatrix);wp=instanceMatrix*wp;wn=im*(wn/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
 #endif
 wp=modelMatrix*wp;wn=abs(normalize(mat3(modelMatrix)*wn));
 vMapUv=(wn.y>.55?(wn.x>wn.z?wp.zx:wp.xz):(wn.x>wn.z?wp.zy:wp.xy))/${tile.toFixed(2)};}`)};
 m.customProgramCacheKey=()=>'campus'+tile;return m;
}
const speckle=(g,n,w,cols,sw=2,sh=2)=>{for(let i=0;i<n;i++){g.fillStyle=cols[rand()*cols.length|0];g.fillRect(rand()*w,rand()*w,1+rand()*sw,1+rand()*sh);}};
function blotches(g,w,n,cols,r){for(let i=0;i<n;i++){const x=rand()*w,y=rand()*w,R=r*(.4+rand()),c=cols[rand()*cols.length|0];for(const dx of [-w,0,w])for(const dy of [-w,0,w]){const a=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x+dx-R,y+dy-R,R*2,R*2);}}}
// painted brickwork: 4 m tile, courses of 8 cm, weathering and rain streaks
const masonry=(base,joint,vary)=>surfaced(512,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);
 for(let j=0;j<51;j++)for(let i=-1;i<16;i++){const x=i*34+(j%2)*17,y=j*(w/51),v=rand();g.fillStyle=v<.5?`rgba(20,5,3,${(.5-v)*vary})`:`rgba(255,215,190,${(v-.5)*vary*.6})`;g.fillRect(x,y,32,w/51-1.6);
  g.fillStyle=joint;g.fillRect(x+32,y,2,w/51);g.fillRect(x,y+w/51-1.6,34,1.6);}
 blotches(g,w,26,['#2a0e0c38','#d9a08a1c','#1a0b0a2a'],90);
 for(let i=0;i<70;i++){g.fillStyle=rand()<.5?'#1d0a0914':'#e8c4b40c';g.fillRect(rand()*w,rand()*w,2+rand()*7,40+rand()*150);}
 speckle(g,7000,w,['#00000022','#ffffff12']);},4);
const red=masonry('#6d2b27','#3a151470',.34),redDeep=mat('#561c1b'),orange=masonry('#955b3e','#c9b8a080',.5),brickRed=masonry('#7a3427','#bfa89370',.45);
const boards=(base)=>surfaced(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let j=0;j<16;j++){g.fillStyle=`rgba(0,0,0,${rand()*.16})`;g.fillRect(0,j*16,w,16);g.fillStyle='#00000055';g.fillRect(0,j*16+14,w,2);g.fillStyle='#ffffff18';g.fillRect(0,j*16,w,1);}blotches(g,w,10,['#20180f30','#ffffff14'],60);speckle(g,2500,w,['#00000020','#ffffff12'],8,1);},2.4);
const sheet=(base)=>surfaced(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let i=0;i<16;i++){g.fillStyle='#00000045';g.fillRect(i*16,0,3,w);g.fillStyle='#ffffff30';g.fillRect(i*16+3,0,2,w);}blotches(g,w,14,['#3a241430','#ffffff1c'],55);speckle(g,2200,w,['#00000024','#ffffff14'],1,9);},2.2,{metalness:.18,roughness:.62});
const gritty=(base,tile,cols)=>surfaced(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);blotches(g,w,18,['#1b181430','#d8cfbd18'],55);speckle(g,9000,w,cols);},tile);
const white=cream,silver=roofMat,seam=mat('#8d99a6',{metalness:.3,roughness:.5}),glass=dark,door=mat('#5a3322'),yellow=mat('#a8872a'),
 asphalt=gritty('#47433d',5,['#22201c66','#8a847866','#5e594f55']),concrete=gritty('#716b60',4,['#3b362e55','#a8a19055','#57524855']),curb=mat('#b9b4a6'),rose=mat('#965a50'),soil=mat('#5c6338'),
 pave=paving(3.2,3.2),plazaPave=paving(58,19),postRed=mat('#743126'),lampDark=mat('#27302c'),glow=mat('#fff3cf',{emissive:'#ffd99a',emissiveIntensity:.35}),
 whiteTrunk=mat('#cfcabd');
const leafy=(c)=>{const t=tex(128,128,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#0d1a0a99','#16290f88','#6d8f3f77','#8aa85055'][rand()*4|0];const x=rand()*w,y=rand()*h;g.fillRect(x,y,1+rand()*2,2+rand()*5);}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return mat('white',{map:t,roughness:1});};
const thujaM=leafy('#2b4724'),thujaM2=leafy('#365329');
const cutout=(w,h,draw)=>mat('white',{map:tex(w,h,draw),alphaTest:.45,side:T.DoubleSide,roughness:1});
// one spruce branch with needles, pointing along +u
const needles=cutout(256,128,(g,w,h)=>{g.lineCap='round';const stroke=(x,y,X,Y,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};
 stroke(0,h/2,w*.92,h/2,'#3b2c1c',5);
 for(let i=0;i<520;i++){const u=rand(),x=u*w*.94,reach=h*.47*(1-u*.72),s=rand()<.5?-1:1,y=h/2+s*rand()*reach;
  stroke(x,h/2+(y-h/2)*.45,x+9+rand()*12,y+s*4,['#1f3a26','#2c4a2e','#3d5c37','#24422f','#4b6a3c'][rand()*5|0],3+rand()*2.5);}});
const leafCard=(cols)=>cutout(128,128,(g)=>{for(let i=0;i<90;i++){const a=rand()*6.3,r=Math.sqrt(rand())*50,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;g.fillStyle=cols[rand()*cols.length|0];g.beginPath();g.ellipse(x,y,5+rand()*7,3+rand()*4,rand()*3.1,0,7);g.fill();}});
const bush=leafCard(['#2f4a1f','#44642b','#577535','#3a5826']),hosta=leafCard(['#5d7d33','#6f9140','#86a34e','#44642b']),bushCore=mat('#263d1c');

// Spruce: drooping branches in whorls, unit height.
function quads(list){const pos=[],uv=[],nor=[],idx=[];for(const [pts,uvs,n] of list){const k=pos.length/3;for(let i=0;i<pts.length;i++){pos.push(...pts[i]);uv.push(...uvs[i]);nor.push(...n);}for(let i=0;i+3<pts.length;i+=2)idx.push(k+i,k+i+1,k+i+2,k+i+1,k+i+3,k+i+2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g;}
const spruceGeo=(()=>{const list=[],W=19;for(let j=0;j<W;j++){const t=j/(W-1),y=.13+t*.83,L=.23*(1-t)+.035,n=8;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2+j*2.4+rand()*.35,len=L*(.8+rand()*.35),c=Math.cos(a),s=Math.sin(a),pts=[],uvs=[];
  for(const [u,dy,wd] of [[0,.035,.02],[.55,-.012,.4],[1,-.035,.12]]){const r=u*len,half=len*wd;for(const k of [-1,1]){pts.push([c*r-s*half*k,y+dy*(1-t*.5),s*r+c*half*k]);uvs.push([u,.5+k*.5]);}}
  list.push([pts,uvs,[c*.45,.85,s*.45]]);}}
 return quads(list);})();
// Bush: leaf cards spread through a unit ball, lit as a dome.
const bushGeo=(()=>{const list=[];for(let i=0;i<46;i++){const u=rand()*2-1,a=rand()*6.29,r=.28+rand()*.18,q=Math.sqrt(1-u*u),n=[q*Math.cos(a),Math.abs(u),q*Math.sin(a)],c=n.map(v=>v*r);
 const t=new T.Vector3(rand()-.5,rand()-.5,rand()-.5).cross(new T.Vector3(...n)).normalize(),b=new T.Vector3(...n).cross(t),s=.19;
 const P=(x,y)=>[c[0]+(t.x*x+b.x*y)*s,c[1]+(t.y*x+b.y*y)*s,c[2]+(t.z*x+b.z*y)*s];
 list.push([[P(-1,-1),P(1,-1),P(-1,1),P(1,1)],[[0,0],[1,0],[0,1],[1,1]],[n[0],n[1]+.4,n[2]]]);}
 return quads(list);})();
pave.color.set('#d8ccbd');plazaPave.color.set('#bdb8ae');

const collide=[];
const trees=[];// [x,z,height,kind] every tree; kind 0 narrow, 1 medium, 2 wide
const solid=(x0,x1,z0,z1)=>collide.push([x0,x1,z0,z1]);

// A facade frame: local x runs along the wall, y up, z out of the wall.
function face(ox,oz,ry){
 const c=Math.cos(ry),s=Math.sin(ry),X=(x,z)=>ox+x*c+z*s,Z=(x,z)=>oz-x*s+z*c;
 const f={
  put(g,m,x,y,z,sx,sy,sz,a=0,rx=0,rz=0){put(g,m,X(x,z),y,Z(x,z),sx,sy,sz,ry+a,rx,rz);},
  box(m,x,y,z,w,h,d,rz=0){f.put(unit,m,x,y,z,w,h,d,0,0,rz);},
  // Filled round-headed panel with its base at y.
  panel(m,x,y,z,w,h){const r=w/2;f.put(plane,m,x,y+(h-r)/2,z,w,h-r,1);f.put(half,m,x,y+h-r,z,w,w,1);},
  round(x,y,r,z=0){f.put(disc,white,x,y,z+.05,r*2.5,r*2.5,1);f.put(disc,glass,x,y,z+.07,r*1.6,r*1.6,1);f.box(white,x,y,z+.085,r*1.6,.05,.02);f.box(white,x,y,z+.085,.05,r*1.6,.02);},
  archWin(x,y,w,h,z=0){const r=w/2;f.panel(white,x,y-.1,z+.04,w+.28,h+.24);f.panel(glass,x,y,z+.07,w,h);
   f.box(white,x,y+(h-r),z+.09,w,.08,.03);f.box(white,x,y+(h-r)/2,z+.09,.07,h-r,.03);f.box(white,x,y+h-r/2,z+.09,.06,r,.03);
   for(const k of [-1,1])f.box(white,x+k*r*.34,y+h-r*.66,z+.09,.05,r*.72,.03,-k*.78);f.box(white,x,y-.14,z+.1,w+.4,.13,.22);},
  rectWin(x,y,w,h,z=0){f.box(white,x,y+h/2,z+.02,w+.2,h+.2,.08);f.put(plane,glass,x,y+h/2,z+.07,w,h,1);f.box(white,x,y+h*.66,z+.09,w,.06,.03);f.box(white,x,y+h/2,z+.09,.06,h,.03);f.box(white,x,y-.13,z+.08,w+.34,.11,.2);},
  // White two-storey archivolt on pilaster strips.
  arcade(x,y,w,h,z=0){const r=w/2;for(const k of [-1,1]){f.box(white,x+k*r,y+(h-r)/2,z+.1,.26,h-r,.2);f.box(white,x+k*r,y+h-r,z+.13,.42,.16,.24);f.box(white,x+k*r,y+.12,z+.13,.42,.24,.26);}
   f.put(ring,white,x,y+h-r,z+.1,w,w,2.6);f.put(ring,white,x,y+h-r,z+.08,w-.44,w-.44,1.3);},
  // Stepped gable rising from the eaves.
  gable(x,y,w,h,z=0,m=red){f.put(stepped,white,x,y,z-.22,w+.34,h+.24,.36);f.put(stepped,m,x,y+.02,z-.2,w,h,.4);f.box(white,x,y+.06,z+.14,w+.5,.18,.28);},
  dormer(x,y,z,w=1.5,h=1.25){f.box(red,x,y+h/2,z-.8,w,h,1.6);f.put(barrel,silver,x,y+h,z-.8,w+.24,w*.82,1.7);f.put(half,white,x,y+h,z+.06,w+.12,w*.8,1);f.put(half,red,x,y+h,z+.075,w-.16,w*.6,1);f.box(white,x,y+h-.02,z+.07,w+.2,.12,.1);f.round(x,y+h*.72,w*.2,z+.03);}
 };
 return f;
}
// Walls of one block: plinth, cornices and a solid footprint.
function block(x0,x1,z0,z1,h,m=red,collides=true){
 const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
 box(m,x,h/2,z,w,h,d);box(edge,x,.3,z,w+.16,.6,d+.16);box(white,x,h-.12,z,w+.34,.24,d+.34);box(white,x,h-.42,z,w+.14,.08,d+.14);
 if(collides)solid(x0,x1,z0,z1);
}
// Gabled metal roof with standing seams; along='x' or 'z' is the ridge direction.
function roofOn(x0,x1,z0,z1,y,hi,along='x',m=silver){
 const x=(x0+x1)/2,z=(z0+z1)/2,L=(along==='x'?x1-x0:z1-z0),W=(along==='x'?z1-z0:x1-x0)+.7,ry=along==='x'?0:Math.PI/2;
 put(prism,m,x,y,z,L+.1,hi,W,ry);
 const c=Math.cos(ry),s=Math.sin(ry),tilt=Math.atan2(hi,W/2),len=Math.hypot(hi,W/2);
 for(let u=-L/2+.4;u<L/2;u+=1.25)for(const k of [-1,1]){const v=k*W/4;box(seam,x+u*c+v*s,y+hi/2+.03,z-u*s+v*c,.05,.05,len,ry,k*tilt);}
 box(seam,x,y+hi+.02,z,L+.2,.14,.2,ry);
}
function chimney(x,z,y,h=1.3){box(red,x,y+h/2,z,.75,h,.55);box(white,x,y+h,z,.9,.14,.7);}
const roofY=(yb,hi,halfW,off)=>yb+hi*(1-off/halfW);

/* ---------- Main building: x -22..22, z -6..6, three floors and a mansard ---------- */
const H=11.2,RH=4.4;
for(const k of [-1,1]){block(Math.min(k*4,k*22),Math.max(k*4,k*22),-6,6,H,red,false);solid(Math.min(k*4,k*22),Math.max(k*4,k*22),-6,6);}
// central bay over the walkable lobby
box(red,0,(H+3.6)/2,0,8,H-3.6,12);box(white,0,H-.12,0,8.02,.24,12.34);
for(const k of [-1,1]){box(red,k*2.66,1.8,5.75,2.68,3.6,.5);solid(k*2.66-1.34,k*2.66+1.34,5.5,6);}
box(red,0,3.35,5.75,2.65,.5,.5);box(red,0,1.8,-5.75,8,3.6,.5);solid(-4,4,-6,-5.5);
roofOn(-22,22,-6,6,H,RH);
const front=face(0,6,0),back=face(0,-6,Math.PI),eastEnd=face(22,0,Math.PI/2),westEnd=face(-22,0,-Math.PI/2);
for(const k of [-1,1])for(let i=0;i<5;i++){
 const x=k*(6.75+i*3.15);
 front.arcade(x,.55,2.72,7.9);front.archWin(x,1.05,2,2.75);
 front.rectWin(x,4.7,1.8,1.9);front.box(white,x,6.65,.09,1.9,.1,.08);
 for(const q of [-1,1]){front.put(ring,white,x+q*.47,6.72,.1,.94,1.2,1.2);front.rectWin(x+q*.6,8.85,.66,1.3);}
 front.box(white,x,4.3,.07,2.4,.14,.14);
}
for(const x of [-21.75,-5.1,5.1,21.75])front.box(white,x,H/2,.06,.34,H,.14);
front.box(white,0,8.55,.08,44,.12,.18);
for(const x of [-18.3,-12,-8.4,8.4,12,18.3])front.dormer(x,H,-.15,1.55,1.05);
for(const x of [-15,-7,7,15])chimney(x,-1.2,H+2.6,2.1);
// portico bay: medallions, windows behind the columns, great stepped gable
for(const k of [-1,1]){front.archWin(k*3.35,1.05,1.35,2.5);front.archWin(k*3.2,4.6,1.5,2.5);for(const y of [2.6,5.4]){front.put(octa,white,k*5.55,y,.04,1,.08,1,0,Math.PI/2);front.put(disc,redDeep,k*5.55,y,.1,.52,.52,1);}}
front.archWin(0,4.6,1.7,2.7);for(const x of [-3.5,-1.75,0,1.75,3.5])front.rectWin(x,8.85,.75,1.35);
front.gable(0,H,9.6,7.4,.12);
front.round(0,H+4.9,.55,.34);for(const x of [-1.7,1.7])front.round(x,H+2.6,.55,.34);front.archWin(0,H+1.1,1.1,2.1,.3);
for(const x of [-3.4,3.4])front.round(x,H+1.05,.34,.34);
for(const x of [-4.95,4.95]){front.box(white,x,H+1.9,.0,.3,1.5,.3);front.put(cone4,silver,x,H+3,0,.55,.8,.55,Math.PI/4);}
// Double-height portico: fluted columns, arches, balustrade.
const colX=[-4.9,-1.85,1.85,4.9];
for(const x of colX)for(const z of [8.95,6.35]){
 if(z<7&&Math.abs(x)<3)continue;
 put(cyl,white,x,2.75,z,.52,4.7,.52);for(let a=0;a<8;a++)put(cyl,curb,x+Math.cos(a*Math.PI/4)*.25,2.75,z+Math.sin(a*Math.PI/4)*.25,.09,4.6,.09);
 box(white,x,.28,z,.78,.34,.78);box(white,x,5.22,z,.76,.24,.76);box(white,x,5.45,z,.86,.2,.86);
 if(z>7)solid(x-.3,x+.3,z-.3,z+.3);
}
for(let i=0;i<3;i++){const x=(colX[i]+colX[i+1])/2,w=colX[i+1]-colX[i];put(ring,white,x,5.5,8.95,w,Math.min(w,3.1),5);put(ring,curb,x,5.5,9.02,w-.5,Math.min(w,3.1)-.45,2);}
for(const k of [-1,1]){put(ring,white,k*4.9,5.5,7.65,2.6,2.6,4,Math.PI/2);box(white,k*4.9,7.05,7.65,.5,.45,2.9);}
box(white,0,7.15,8.95,10.4,.34,.62);box(red,0,6.9,8.82,10.2,.22,.24);
box(white,0,7.42,7.65,10.8,.2,3.3);box(white,0,8.42,9.15,10.6,.14,.22);
for(let x=-5.1;x<=5.11;x+=.34)put(cyl,white,x,7.95,9.15,.13,.86,.13);
for(const x of [-5.2,-1.85,1.85,5.2])box(white,x,8,9.15,.36,1.15,.36);
for(const k of [-1,1]){box(white,k*5.2,8.42,7.7,.22,.14,2.9);for(let z=6.4;z<9;z+=.34)put(cyl,white,k*5.2,7.95,z,.13,.86,.13);}
for(let i=0;i<3;i++)box(concrete,0,.03+i*.012,9.9-i*.35,11.6-i*.4,.05+i*.02,1.9-i*.5);
// rear and end elevations
for(let i=-6;i<=6;i++){const x=i*3.1;if(i%2===0){back.arcade(x,.55,2.5,7.6);back.archWin(x,1.1,1.7,2.4);back.rectWin(x,4.7,1.5,1.9);}else{back.rectWin(x,1.4,1.2,1.7);back.rectWin(x,4.7,1.2,1.7);}back.rectWin(x,8.6,1.1,1.45);}
for(const x of [-17,-9,9,17])back.dormer(x,H,-.15,1.6,1.1);
back.gable(0,H,7,4.6,.1);back.round(0,H+2.2,.6,.32);
for(const f of [eastEnd,westEnd]){f.gable(0,H,11.6,RH+1.5,.08);f.arcade(0,.55,3,9.4);f.archWin(0,1.1,2,3);f.rectWin(0,5.4,1.8,2);f.round(0,H+1.6,.7,.3);for(const x of [-3.9,3.9]){f.rectWin(x,1.4,1,1.7);f.rectWin(x,4.8,1,1.7);f.round(x,8.9,.45);}}
// Square tower at the rear east corner.
{const x=21.2,z=-6.4,w=4.6,th=17.4;box(red,x,th/2,z,w,th,w);box(edge,x,.3,z,w+.16,.6,w+.16);solid(x-w/2,x+w/2,z-w/2,z+w/2);
 for(const [ry,dx,dz] of [[0,0,1],[Math.PI,0,-1],[Math.PI/2,1,0],[-Math.PI/2,-1,0]]){const f=face(x+dx*w/2,z+dz*w/2,ry);
  for(const k of [-1,1])f.box(white,k*1.05,th-2.1,.08,.34,3.4,.16);f.put(ring,white,0,th-.4,.08,2.44,2.44,3.2);f.gable(0,th,w-.3,2.7,.04);f.round(0,th+.95,.55,.3);
  if(dz===-1||dx===1){f.rectWin(0,4.6,.8,1.5);f.rectWin(0,9,.8,1.5);}if(dz===-1)f.archWin(0,.7,1.1,2.2);}
 put(cone4,silver,x,th+3.5,z,w*1.36,6,w*1.36,Math.PI/4);box(red,x,th+5.9,z,1,1.5,1);box(white,x,th+6.7,z,1.3,.16,1.3);put(cone4,silver,x,th+7.6,z,1.6,1.7,1.6,Math.PI/4);put(cyl,iron,x,th+9,z,.09,1.4,.09);}

/* ---------- West block: two floors and a mansard, its own porch and corner turret ---------- */
{const x0=-49,x1=-24.5,z0=-9,z1=8,h=7.8,f=face((x0+x1)/2,z1,0);
 block(x0,x1,z0,z1,h);roofOn(x0,x1,z0,z1,h,4.3);
 for(let i=0;i<7;i++){const x=-10.2+i*3.4;f.arcade(x,.55,2.6,6.6);
  if(i===5){continue;}f.archWin(x,1.05,1.75,2.2);f.archWin(x,4.2,1.75,2.3);}
 for(let i=0;i<6;i++){f.round(-8.5+i*3.4,6.6,.34);if(i%2)f.round(-8.5+i*3.4,3.55,.3);}
 // porch
 f.box(white,6.8,1.45,.55,.22,2.9,1.1);for(const k of [-1,1]){f.box(red,6.8+k*1.15,1.45,.65,.45,2.9,1.3);}f.box(door,6.8,1.3,.14,1.5,2.6,.12);f.put(prism,silver,6.8,2.9,.75,1.6,1.2,3.1,Math.PI/2);f.gable(6.8,2.9,2.7,1.5,1.42);f.archWin(6.8,4.2,1.75,2.3);
 f.gable(0,h,6.2,5,.1);f.archWin(0,h+1,1.2,2,.3);f.round(0,h+3.6,.34,.34);
 for(const x of [-8.2,8.2])f.dormer(x,h,-.1,2,1.1);
 const w=face(x0,(z0+z1)/2,-Math.PI/2),eb=face(x1,(z0+z1)/2,Math.PI/2),r=face((x0+x1)/2,z0,Math.PI);
 for(const g of [w,eb]){g.gable(0,h,16.4,5.6,.08);g.arcade(0,.55,3.2,7);g.archWin(0,1.2,1.9,5.6);for(const x of [-5.5,5.5]){g.rectWin(x,1.4,1.2,1.8);g.rectWin(x,4.5,1.2,1.8);}g.round(0,h+2.4,.6,.3);}
 for(let i=0;i<7;i++){const x=-10.2+i*3.4;r.rectWin(x,1.4,1.3,1.8);r.rectWin(x,4.5,1.3,1.8);}
 const tx=x0+1.6,tz=z0+2;box(red,tx,(h+5)/2,tz,3,h+5,3);box(white,tx,h+5,tz,3.4,.24,3.4);put(cone4,silver,tx,h+6.4,tz,4.3,2.7,4.3,Math.PI/4);put(cyl,iron,tx,h+8.2,tz,.08,1,.08);
 for(const [ry,dx,dz] of [[0,0,1],[-Math.PI/2,-1,0],[Math.PI,0,-1]])face(tx+dx*1.5,tz+dz*1.5,ry).round(0,h+3.7,.45);
 chimney(-32,-3,h+2.8,1.8);chimney(-41,-2,h+2.8,1.8);
}
// low link between the two front blocks
block(-24.5,-22,-5,3,5.6);roofOn(-24.5,-22,-5,3,5.6,1.5);face(-23.25,3,0).archWin(0,1,1.3,3);

/* ---------- Narrow four-storey building behind the main one ---------- */
{const x0=16.5,x1=31.5,z0=-72,z1=-42,h=12.6;block(x0,x1,z0,z1,h);roofOn(x0,x1,z0,z1,h,4.2,'z');
 for(const [f,end] of [[face(24,z1,0),1],[face(24,z0,Math.PI),-1]]){f.gable(0,h,15.4,5.6,.08);f.round(0,h+2.6,.55,.3);
  for(const x of [-3.9,3.9]){f.arcade(x,.7,2.4,11.2);if(x*end<0)for(const y of [1.7,5,8.3])f.rectWin(x,y,1.6,2);}
  for(const y of [1.8,5,8.3])f.rectWin(0,y,.8,1.6);
  f.box(yellow,0,3.9,.22,12.5,.11,.11);f.box(yellow,-6.2,2,.22,.11,3.9,.11);}
 for(const [f,side] of [[face(x0,-57,-Math.PI/2),-1],[face(x1,-57,Math.PI/2),1]]){
  for(let i=-4;i<=4;i++){const x=i*3.1;for(let j=0;j<4;j++)f.rectWin(x,1.1+j*2.85,1.35,1.7);if(i%2===0)f.dormer(x,h,-.15,1.7,1.1);}
  for(const x of [-7.75,7.75])f.box(white,x,h/2,.08,.24,h,.16);f.gable(0,h,4.4,3,.08);f.round(0,h+1.2,.4,.3);}
}

/* ---------- Orange brick building to the north-west ---------- */
{const x0=-50,x1=-36,z0=-43,z1=-27,h=9.6;block(x0,x1,z0,z1,h,orange);roofOn(x0,x1,z0,z1,h,2.4,'z',seam);
 const f=face(x1,-35,Math.PI/2);f.gable(0,h,6,2.9,.1,orange);f.round(0,h+1.2,.4,.3);
 f.arcade(0,3.4,4,5.8);f.archWin(0,3.9,1.6,2);f.rectWin(0,6.9,1.3,1.6);
 f.box(door,0,1.25,.1,1.7,2.5,.14);f.panel(glass,0,2.45,.15,1.7,.95);f.put(ring,white,0,2.55,.18,2.2,2.2,2.5);
 for(const x of [-5.6,-3.1,3.1,5.6]){for(const y of [1.2,4.1,7])f.rectWin(x,y,1.05,1.65);}
 for(const g of [face(-43,z1,0),face(-43,z0,Math.PI),face(x0,-35,-Math.PI/2)])for(const x of [-4.6,-1.5,1.5,4.6])for(const y of [1.2,4.1,7])g.rectWin(x,y,1.05,1.65);
}

/* ---------- Large L-shaped building across the eastern lane ---------- */
{const x0=52,x1=68,z0=-84,z1=-24,h=12,mid=(z0+z1)/2;block(x0,x1,z0,z1,h);roofOn(x0,x1,z0,z1,h,5,'z');
 for(const [f,det] of [[face(x0,mid,-Math.PI/2),true],[face(x1,mid,Math.PI/2),false]]){
  for(let i=0;i<14;i++){const x=-27.3+i*4.2;if(det){f.arcade(x,1.3,3,8.3);f.archWin(x,2.2,1.9,6.2);f.box(white,x,5.1,.12,1.9,.18,.08);f.rectWin(x,.25,1.2,.7);}else{f.rectWin(x,2,1.6,2.4);f.rectWin(x,6.4,1.6,2.4);}
   f.rectWin(x,10.1,.9,1);if(det&&i%2===0&&Math.abs(x)>5)f.dormer(x,h,-.1,1.7,1);}
  if(det){f.gable(0,h,8,6,.1);f.round(0,h+3.4,.55,.34);for(const x of [-1.5,1.5])f.archWin(x,h+.6,1.1,1.9,.3);}
 }
 // street end: stepped facade with graded arches
 const s=face(60,z1,0);s.gable(0,h,16.6,7,.1);
 for(let i=-2;i<=2;i++){const top=13.4-Math.abs(i)*2.1;s.arcade(i*2.9,.8,2.3,top);s.archWin(i*2.9,1.8,1.45,top-2.4);s.box(white,i*2.9,4.8,.12,1.45,.14,.08);}
 s.round(0,h+4.2,.5,.34);s.box(white,0,3.5,1,3.4,.18,2);s.box(door,0,1.4,.14,2.2,2.8,.14);
 // tall northern pavilion with clock window and octagonal turret
 block(49,71,-97,-84,16);roofOn(49,71,-97,-84,16,5);roofOn(54,66,-99,-82,16,5.4,'z');
 const w=face(49,-90.5,-Math.PI/2),n=face(60,-97,Math.PI),so=face(60,-82,0);
 w.gable(0,16,12.6,6.4,.1);w.round(0,18.8,1.1,.34);w.arcade(0,1,6,13.4);w.archWin(-1.3,2,1.8,11);w.archWin(1.3,2,1.8,11);for(const x of [-4.8,4.8]){w.arcade(x,1,2.2,10);w.archWin(x,2,1.2,7.5);}
 for(const g of [n,so]){g.gable(0,16,11.6,6.6,.1);g.round(0,18.6,.7,.34);}
 for(const x of [-8,-4,4,8])n.archWin(x,3,1.6,8);
 put(octa,red,60,22.6,-90.5,3.6,3.6,3.6);for(const y of [20.9,24.4])put(octa,white,60,y,-90.5,4.2,.24,4.2);
 for(let a=0;a<8;a++){const an=a*Math.PI/4+Math.PI/8;face(60+Math.sin(an)*1.68,-90.5+Math.cos(an)*1.68,an).archWin(0,21.6,.6,2);}
 put(cone8,silver,60,27.4,-90.5,4,5.8,4);put(cyl,iron,60,31.2,-90.5,.12,2.2,.12);
 // eastern wing
 block(71,94,-96,-84,11);roofOn(71,94,-96,-84,11,4.2);
 const e=face(82.5,-84,0);for(let i=-3;i<=3;i++){for(const y of [1.2,4.5,7.8])e.rectWin(i*3,y,1.4,2);e.dormer(i*3,11,-.1,1.5,.9);}
}

/* ---------- Red hall with a white roof across Rudneva street ---------- */
{const x0=-34,x1=14,z0=76,z1=102,h=6.4;block(x0,x1,z0,z1,h,brickRed);roofOn(x0,x1,z0,z1,h,2.6,'x',mat('#dfe2e3',{roughness:.6}));
 const f=face(-10,z0,Math.PI);f.gable(0,h,16,5,.12,brickRed);for(const x of [-3,0,3]){f.archWin(x,3.4,1.6,x?3.6:4.6,.12);}f.box(door,0,1.3,.15,2.4,2.6,.14);
 for(const x of [-21,-17,-13,-9,9,13,17,21])f.archWin(x,1.4,1.5,3);
}

/* ---------- Ground: streets, plaza, garden paths ---------- */
const strip=(m,x0,x1,z0,z1,y)=>box(m,(x0+x1)/2,y-.03,(z0+z1)/2,x1-x0,.06,z1-z0);
// map data: [x1,z1,x2,z2,width]
const roads=[[-130,56,130,56,7.5],[-62,56,-62,-130,6],[42,56,42,-130,5.5],[-62,-14,42,-14,4],[11,-14,11,-78,4.6],[11,-78,42,-78,4.6],
 [0,32,0,8,4.6],[-46,11,32,11,2.6],[-44,26.6,34,26.6,2],[30,26.6,30,-12,2],[-42,-35,9,-35,2.4],[-22,-14,-22,-75,2.2],[-30,-75,9,-75,2.2]];
for(const [i,[a,b,c,d,w]] of roads.entries()){
 const len=Math.hypot(c-a,d-b),ry=Math.atan2(c-a,d-b),x=(a+c)/2,z=(b+d)/2,m=i===0?asphalt:i<6?concrete:pave,y=.03+i*.0012;
 if(m===pave){const pm=paving(w,len);pm.color.set('#eadfd2');box(pm,x,y-.03,z,w,.06,len,ry);for(const k of [-1,1])box(rose,x+k*Math.cos(ry)*(w/2-.11),y+.004,z-k*Math.sin(ry)*(w/2-.11),.22,.01,len,ry);}
 else{box(m,x,y-.03,z,w,.06,len,ry);if(i>=3)for(const k of [-1,1])box(curb,x+k*Math.cos(ry)*(w/2),y,z-k*Math.sin(ry)*(w/2),.18,.1,len,ry);}
}
for(let x=-124;x<=124;x+=8)strip(curb,x,x+3.4,55.94,56.06,.045);
strip(plazaPave,-30,28,32,51,.048);
for(let i=0;i<5;i++)for(let j=0;j<3;j++)strip(rose,8+i*4,11+i*4,33.5+j*4,36.5+j*4,.052);
for(const [x,z,w] of [[-18,44,11],[-2,39,9],[17,47,10]]){strip(curb,x-w/2-.2,x+w/2+.2,z-1.2,z+1.2,.07);strip(soil,x-w/2,x+w/2,z-1,z+1,.085);for(const k of [-.3,0,.3])thuja(x+k*w,z,1.7,.75);}
// lattice of garden paths
for(const k of [-1,1]){for(const x of [9,19])strip(pave,k*x-.65,k*x+.65,11,26.6,.05);strip(pave,k>0?2.3:-24,k>0?27:-2.3,18.1,19.4,.052);}
strip(rose,-2.3,2.3,25.5,25.9,.06);strip(rose,-2.3,2.3,12.7,13.1,.06);

/* ---------- Front fence with posts, lamps, benches ---------- */
const FZ=29;
for(const [a,b] of [[-56,-3.4],[3.4,37]]){
 for(let x=a;x<=b+.01;x+=(b-a)/Math.round((b-a)/3.2)){box(postRed,x,.95,FZ,.3,1.9,.3);put(cone4,lampDark,x,2.05,FZ,.5,.3,.5,Math.PI/4);}
 for(const y of [.32,1.3])box(postRed,(a+b)/2,y,FZ,b-a,.07,.07);
 for(let x=a+.24;x<b;x+=.24){const u=(x-a)%3.2/3.2,h=1.25+.34*Math.sin(u*Math.PI);box(postRed,x,h/2+.12,FZ,.045,h,.045);}
 box(edge,(a+b)/2,.08,FZ,b-a,.16,.34);
}
for(const k of [-1,1]){box(postRed,k*3.4,1.35,FZ,.55,2.7,.55);box(white,k*3.4,2.75,FZ,.72,.14,.72);put(blob,glow,k*3.4,3.05,FZ,.48,.48,.48);solid(k*3.4-.3,k*3.4+.3,FZ-.3,FZ+.3);
 for(let z=29.6;z<31.4;z+=.24)box(postRed,k*4.1,.8,z,.05,1.5,.05);} // open gate leaves
solid(-56,-3.4,FZ-.12,FZ+.12);solid(3.4,37,FZ-.12,FZ+.12);
function lamp(x,z){put(cyl,postRed,x,1.55,z,.11,3.1,.11);box(lampDark,x,3.13,z,.34,.07,.34);box(glow,x,3.34,z,.26,.36,.26);put(cone4,lampDark,x,3.65,z,.55,.26,.55,Math.PI/4);for(const a of [-1,1])for(const b of [-1,1])box(lampDark,x+a*.14,3.34,z+b*.14,.025,.38,.025);}
for(const [x,z] of [[-4.6,13],[4.6,13],[-4.6,23.5],[4.6,23.5],[-14,12.7],[14,12.7],[-24,25],[24,25]])lamp(x,z);
for(const [x,z] of [[-7,-20],[-30,-22],[3,-55],[25,-22]]){put(cyl,lampDark,x,1.4,z,.09,2.8,.09);put(blob,glow,x,3,z,.5,.5,.5);}
for(const [x,z] of [[-13.5,25.2],[13.5,25.2],[-12,-33.2],[-4,-33.2]]){box(door,x,.46,z,1.7,.1,.45);box(door,x,.82,z+.22,1.7,.34,.07);for(const k of [-.7,.7])box(lampDark,x+k,.23,z,.08,.46,.4);}

/* ---------- Greenery ---------- */
function thuja(x,z,h,w=h*.3,solidTree=false){trees.push([x,z,h,0]);put(thujaGeo,rand()<.5?thujaM:thujaM2,x,.02,z,w,h,w,rand()*6);if(solidTree)solid(x-.25,x+.25,z-.25,z+.25);}
function spruce(x,z,h){trees.push([x,z,h,1]);put(cyl,trunk,x,h*.45,z,h*.035,h*.9,h*.035);put(spruceGeo,needles,x,0,z,h,h,h,rand()*6);put(plane,ao,x,.075,z,h*.5,h*.5,1,0,-Math.PI/2);solid(x-.3,x+.3,z-.3,z+.3);}
function shrub(x,z,s,m=bush){put(blob,bushCore,x,s*.22,z,s*.68,s*.5,s*.68,rand()*6);put(bushGeo,m,x,s*.24,z,s*1.12,s*.82,s*1.12,rand()*6);}
function flowers(x,z,n,r){for(let i=0;i<n;i++)shrub(x+(rand()-.5)*r,z+(rand()-.5)*r*.6,.45+rand()*.25,rand()<.75?hosta:bush);}
// front garden: paired columnar thujas along the walk, the walk itself stays 8 m clear
for(const k of [-1,1]){for(const [x,z,h] of [[5.4,14.6,5.6],[6.4,15.2,4.4],[5.4,22,5],[6.3,21.3,6]])thuja(k*x,z,h,h*.27,true);
 for(const [x,z] of [[11,15],[17,15],[11,22.5],[17,22.5],[23,22.5]])thuja(k*x,z,3+rand()*1.6,1.3,true);
 flowers(k*5.8,14.9,12,2.6);flowers(k*5.8,21.7,12,2.6);for(let x=8;x<23;x+=1.6)shrub(k*x,27.9,.55,hosta);}
for(const [x,z] of [[-20,14.5],[14,23],[-8,24]])shrub(x,z,1.5);
// vegetation cards shared with the old scene (atlas trees.png)
const vegetation=[[0,290],[292,808],[812,1536]].map(([l,r])=>{const map=tex(r-l,1024,()=>{});return new T.MeshBasicMaterial({map,alphaTest:.39,side:T.DoubleSide,toneMapped:false,color:0xd6dfce})});
const treePhoto=new Image();
const readyTrees=new Promise(resolve=>{treePhoto.onload=()=>{vegetation.forEach((m,i)=>{const c=m.map.image;c.getContext('2d').drawImage(treePhoto,-[0,292,812][i],0);m.map.needsUpdate=true});if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;resolve()};treePhoto.src=TREES});
const aoMap=tex(96,96,g=>{const gr=g.createRadialGradient(48,48,1,48,48,48);gr.addColorStop(0,'#101909ae');gr.addColorStop(1,'#10190900');g.fillStyle=gr;g.fillRect(0,0,96,96)});
const ao=new T.MeshBasicMaterial({map:aoMap,transparent:true,depthWrite:false});
function tree(x,z,h,i=1,solidTree=true){trees.push([x,z,h,i]);const w=h*[.32,.6,.83][i];put(plane,ao,x,.075,z,h*.75,h*.55,1,0,-Math.PI/2);for(let j=0;j<3;j++)put(plane,vegetation[i],x,h*.489,z,w,h,1,j*Math.PI/3+rand());if(solidTree)solid(x-.28,x+.28,z-.28,z+.28);}
// big crowns seen on the photos: between the front blocks, by the tower, along the back yard
tree(-25,19,11,2);tree(-33,17,9,1);tree(-40,20,8,1);tree(-52,12,12,1);
spruce(27,3,13);spruce(27.5,-7,11);tree(34,16,9,1);tree(35,7,11,2);tree(27,20,7,0);
for(const [x,z,h] of [[2,-27,14],[5,-31,12],[1,-39,15],[5,-45,13],[0,-49,11]])spruce(x,z,h);
for(const [x,z,h] of [[-6,-25,12],[-9,-43,13],[-4,-54,11],[4,-58,10],[-15,-21,9]])tree(x,z,h,0);
for(let z=-70;z<-18;z+=7.5){tree(36.5,z,6.5+rand()*1.5,1);put(cyl,whiteTrunk,36.5,.6,z,.32,1.2,.32);tree(47,z-3,6+rand()*2,1,false);}
for(const [x,z] of [[-15,-30],[-27,-20],[-33,-48],[-12,-62],[30,-33],[20,-30],[-4,-19]])shrub(x,z,1.6+rand());
for(const [x,z] of [[-28,-9],[-16,-52],[24,-34],[-33,-60]])thuja(x,z,3.5,1.4,true);
for(let i=0;i<36;i++)tree(-68-rand()*7,48-i*4.6,8+rand()*6,1+i%2,false);
for(let i=0;i<16;i++)tree(-55+rand()*3,-52-i*4,8+rand()*5,i%3?1:2);
for(let i=0;i<46;i++)tree(-140+i*6.2,-140-rand()*16,10+rand()*9,1+i%2,false);
for(let i=0;i<30;i++)tree(-150+i*10.4,124+rand()*24,9+rand()*7,1+i%2,false);

/* ---------- Village houses around the campus ---------- */
const houseM=[boards('#7d5339'),boards('#8f8570'),boards('#64767c'),masonry('#8c5a44','#c4b6a270',.45),boards('#a08f6c'),masonry('#77392f','#bfa89360',.4)],roofM=['#6f7a84','#713530','#365642','#8b9296'].map(sheet),frameM=mat('#cfc9ba'),stoneM=concrete;
function house(x,z){const w=5+rand()*5,d=4.5+rand()*3,h=2.6+rand()*2,along=rand()<.5?'x':'z',hm=houseM[rand()*houseM.length|0],hi=1.8+rand();box(hm,x,h/2,z,w,h,d);box(stoneM,x,.2,z,w+.1,.4,d+.1);
 const roof=roofM[rand()*roofM.length|0];put(prism,roof,x,h,z,(along==='x'?w:d)+.5,hi,(along==='x'?d:w)+.6,along==='x'?0:Math.PI/2);
 for(const k of [-.25,.25])for(const s of [-1,1]){box(frameM,x+k*w,h*.55,z+s*(d/2+.015),1.1,1.2,.05);box(glass,x+k*w,h*.55,z+s*(d/2+.035),.86,.96,.05);box(frameM,x+k*w,h*.55,z+s*(d/2+.065),.05,.96,.02);}
 for(const s of [-1,1]){box(frameM,x+s*(w/2+.015),h*.55,z,.05,1.2,1.1);box(glass,x+s*(w/2+.035),h*.55,z,.05,.96,.86);}
 box(door,x,1,z+d/2+.04,.8,2,.06);box(brickRed,x+w*.22,h+hi*.6,z+d*.12,.45,1.4,.45);}
for(let x=-126;x<=132;x+=16)for(let z=-126;z<=116;z+=17){
 const inCampus=x>-80&&x<100&&z>-106&&z<64,hall=x>-44&&x<24&&z>62&&z<110;if(inCampus||hall)continue;
 const px=x+(rand()-.5)*6,pz=z+(rand()-.5)*6;if(Math.abs(pz-56)<9||Math.abs(px+62)<9||Math.abs(px-42)<9)continue;house(px,pz);if(rand()<.55)shrub(px+6,pz+4,2.5+rand()*2);}

/* ---------- Pond (in reality farther north) ---------- */
const PX=-34,PZ=-91;
{const pts=Array.from({length:40},(_,i)=>{const a=i/40*Math.PI*2,r=1+.07*Math.sin(a*3)+.04*Math.cos(a*7);return[11*r*Math.cos(a),7*r*Math.sin(a)];});
 const ripple=(()=>{const n=128,d=new Uint8Array(n*n*4),w=Array.from({length:14},()=>[(rand()*13-6|0)||1,(rand()*13-6|0)||2,rand()*6.3]),H=(x,y)=>w.reduce((s,[a,b,f])=>s+Math.sin((a*x+b*y)*Math.PI*2/n+f)/(1+Math.hypot(a,b)*.3),0)*.6;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;d[k]=128+(H(x-1,y)-H(x+1,y))*45;d[k+1]=128+(H(x,y-1)-H(x,y+1))*45;d[k+2]=255;d[k+3]=255;}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.17,.17);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;})();
 const water=mat('#152620',{roughness:.12,metalness:.1,normalMap:ripple,normalScale:new T.Vector2(.14,.14)});
 // mirror-like at grazing angles, dark when looking down
 water.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>',`{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
  outgoingLight=mix(outgoingLight,mix(vec3(.05,.09,.07),vec3(.36,.5,.62),clamp(normal.x*2.+fr,0.,1.)),.08+.72*fr);}
  #include <output_fragment>`)};water.customProgramCacheKey=()=>'campuswater';
 const flat=new T.Shape();pts.forEach(([x,z],i)=>i?flat.lineTo(x,-z):flat.moveTo(x,-z));
 mesh(new T.ShapeGeometry(flat),water,PX,.06,PZ).rotation.x=-Math.PI/2;
 // bank: wet mud fading into grass
 {const bands=[[.93,[.035,.045,.028]],[1.02,[.085,.07,.042]],[1.11,[.075,.08,.033]],[1.2,[.055,.085,.024]]],pos=[],col=[],idx=[],n=pts.length;
  bands.forEach(([k,c],b)=>pts.forEach(([x,z],i)=>{const q=k*(1+(b?.025*Math.sin(i*5+b*2):0));pos.push(x*q,.055-b*.008,z*q);const v=.85+rand()*.3;col.push(c[0]*v,c[1]*v,c[2]*v);}));
  for(let b=0;b<bands.length-1;b++)for(let i=0;i<n;i++){const a=b*n+i,c=b*n+(i+1)%n;if(b===0)continue;idx.push(a,c,a+n,c,c+n,a+n);}
  for(let i=0;i<n;i++){const a=i,c=(i+1)%n;idx.push(a,c,a+n,c,c+n,a+n);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  // the inner band overlaps the water edge
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
  const o=mesh(g,m,PX,0,PZ);o.position.y=.012;o.userData.noCast=true;}
 const reed=mat('#7d8c3f'),reed2=mat('#97924f'),head=mat('#4a2f1c'),pad=mat('#3f6a2e',{side:T.DoubleSide});
 for(let c=0;c<30;c++){const i=rand()*pts.length|0,[x,z]=pts[i],k=.94+rand()*.12;if(x>-2&&x<6&&z>2)continue;
  for(let b=0;b<14;b++){const bx=PX+x*k+(rand()-.5)*1.1,bz=PZ+z*k+(rand()-.5)*1.1,h=.55+rand()*.8,lx=(rand()-.5)*.28,lz=(rand()-.5)*.28;
   put(cone4,rand()<.7?reed:reed2,bx,h/2,bz,.05,h,.05,rand()*3,lx,lz,'XYZ');if(b<2)put(cyl,head,bx,h*.93,bz,.07,.22,.07);}}
 for(let i=0;i<34;i++){const a=rand()*6.3,r=.55+rand()*.35;put(disc,pad,PX+Math.cos(a)*11*r,.068,PZ+Math.sin(a)*7*r,.22+rand()*.25,.22+rand()*.25,1,rand()*6,-Math.PI/2);}
 const plank=boards('#7a6248');for(let k=0;k<13;k++)box(plank,PX+2,.2+rand()*.008,PZ+5.1+k*.32,3.1,.08,.29);
 for(const k of [-1,1]){box(door,PX+2+k*1.45,.12,PZ+7,.14,.14,4.2);for(let z=5.1;z<9;z+=1.25)box(door,PX+2+k*1.55,.42,PZ+z,.13,.85,.13);box(plank,PX+2+k*1.55,.85,PZ+7,.11,.08,3.95);}
 for(const [x,z] of [[-14,-3],[13,-4],[-11,7]])tree(PX+x,PZ+z,8,1);}

/* ---------- Grass tufts, signs, lobby ---------- */
if(renderer.isWebGLRenderer){
 const sprigs=[],pigment=[],c=new T.Color();
 for(let i=0;i<15000;i++){const s=i%2?1:-1,x=s*(2.55+rand()*17),z=11.6+rand()*16;
  if(Math.abs(z-18.75)<.8||Math.abs(Math.abs(x)-9)<.75||Math.abs(Math.abs(x)-19)<.75||Math.abs(z-26.6)<1.1)continue;
  const h=.05+rand()*.09,w=.022,dx=(rand()-.5)*.14;c.set('#76973c').multiplyScalar(.55+rand()*.6);
  sprigs.push(x-w,0,z,x+w,0,z,x+dx,h,z+.04);for(const a of [.6,.8,1.55])pigment.push(c.r*a,c.g*a,c.b*a);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(sprigs,3));g.setAttribute('color',new T.Float32BufferAttribute(pigment,3));g.computeVertexNormals();
 mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,.012,0);
}
grass.repeat.set(114,114);
function sign(txt,x,y,z,w,h){const map=tex(512,144,(g,W,H)=>{g.fillStyle='#263b34';g.fillRect(0,0,W,H);g.strokeStyle='#d4b378';g.lineWidth=4;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#f0dfbb';g.font='bold 34px system-ui';g.textAlign='center';g.fillText(txt,W/2,H/2+12,W-35);});return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z);}
sign('ЗАОКСКИЙ УНИВЕРСИТЕТ',-8.5,1.35,30.6,5.6,1.15);for(const x of [-11,-6])box(iron,x,.5,30.55,.12,1,.1);solid(-11.3,-5.7,30.45,30.75);
sign('ГЛАВНЫЙ КОРПУС',0,7.14,9.3,4.6,.5);
{// walkable entrance hall
 const oak=mat('#724a32'),plaster=mat('#e1d1ae'),lampM=new T.MeshBasicMaterial({color:0xfff2cc}),brass=mat('#ab8543',{metalness:.42,roughness:.38}),b=(x,y,z,w,h,d,m)=>box(m,x,y,z,w,h,d);
 b(0,.036,0,8,.08,11.9,mat('#b6a891'));b(0,3.57,0,8,.07,11.6,plaster);
 for(let i=-5;i<=5;i++)b(0,.078,i,8,.003,.015,edge);for(let i=-3;i<=3;i++)b(i,.078,0,.015,.003,11,edge);
 b(0,.085,2.2,2.12,.015,7.5,mat('#733731'));
 for(const k of [-1,1]){
  b(k*3.96,1.8,0,.09,3.6,11.1,plaster);b(k*3.89,.47,0,.1,.94,11.1,oak);b(k*1.32,1.53,6.06,.14,3.06,.33,oak);b(k*1.24,1.51,5.37,.1,3.02,1.28,oak);
  for(const z of [-2,2]){b(k*3.38,.43,z,.83,.22,2.6,oak);b(k*3.74,.85,z,.15,.8,2.6,oak);for(const dz of [-1,1])b(k*3.38,.22,z+dz,.61,.4,.15,iron);solid(k*3.38-.43,k*3.38+.43,z-1.3,z+1.3);
   b(k*3.86,1.98,z,.075,1.26,2.12,oak);b(k*3.81,1.98,z,.04,1.15,2,plaster);for(let j=0;j<3;j++)b(k*3.77,1.99,z+(j-1)*.62,.035,.84,.51,cream);}
  b(k*1.18,1.95,5.37,.045,1.71,1.04,dark);for(const y of [.19,.71,1.08,2.01,2.82])b(k*1.13,y,5.37,.05,.063,1.14,oak);for(const z of [4.84,5.88])b(k*1.13,1.56,z,.055,2.89,.066,oak);
  b(k*1.05,1.31,4.97,.055,.43,.045,brass);for(const y of [1.15,1.47])b(k*1.1,y,4.97,.1,.034,.04,brass);
  b(k*1.78,1.18,-3.89,.58,.06,.39,iron);b(k*1.78,1.39,-3.89,.08,.4,.08,iron);b(k*1.78,1.6,-3.89,.95,.57,.09,iron);
 }
 for(const z of [-3,0,3]){b(0,3.48,z,1.6,.06,.52,lampM);const l=new T.PointLight(0xffe3b7,2.6,6,1.6);l.position.set(0,3.15,z);scene.add(l)}
 b(0,.53,-3.9,5,1,1.1,oak);b(0,1.08,-3.9,5.2,.12,1.22,plaster);solid(-2.5,2.5,-4.45,-3.35);
 sign('ЗАОКСКИЙ УНИВЕРСИТЕТ',0,2.25,-5.4,5.7,1.16);
}

const metas=[{id:'square',title:'Площадь',hint:'Вход, аллея и вид на главный корпус.',x:1,z:20},{id:'main',title:'Главный корпус',hint:'Красный кирпич, белые арки и серебристая крыша.',x:0,z:10.8},{id:'gallery',title:'Галерея кампуса',hint:'Белые арки и башня со стороны внутреннего двора.',x:6.2,z:-10},{id:'pond',title:'Пруд',hint:'Площадка у воды на северной окраине.',x:-31,z:-81}];
const pins=metas.map(o=>{const r=mesh(new T.TorusGeometry(.46,.036,8,34),new T.MeshBasicMaterial({color:'#e7b76a'}),o.x,.105,o.z);r.rotation.x=-Math.PI/2;const pin=mesh(new T.OctahedronGeometry(.21),new T.MeshBasicMaterial({color:'#efc16e'}),o.x,.83,o.z);return {ring:r,pin};});

for(const [g,byM] of [[unit,batch],...inst])for(const [m,a] of byM){const o=new T.InstancedMesh(g,m,a.length);a.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;if(m===ao)o.userData.noShadow=true;scene.add(o);}
const blocked=(x,z)=>Math.abs(x)>76||z<-101||z>66||collide.some(([a,b,c,d])=>x>=a-.3&&x<=b+.3&&z>=c-.3&&z<=d+.3)||Math.pow((x-PX)/11.2,2)+Math.pow((z-PZ)/7.2,2)<1;
return {roads,collide,metas,pins,blocked,trees,readyTrees,pond:[PX,PZ],noShadow:ao};
}

