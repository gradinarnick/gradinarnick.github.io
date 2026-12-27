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
const red=masonry('#6d2b27','#3a151470',.34),redDeep=mat('#561c1b'),orange=masonry('#c4764c','#c9b8a080',.5),brickRed=masonry('#7a3427','#bfa89370',.45);
const boards=(base)=>surfaced(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let j=0;j<16;j++){g.fillStyle=`rgba(0,0,0,${rand()*.16})`;g.fillRect(0,j*16,w,16);g.fillStyle='#00000055';g.fillRect(0,j*16+14,w,2);g.fillStyle='#ffffff18';g.fillRect(0,j*16,w,1);}blotches(g,w,10,['#20180f30','#ffffff14'],60);speckle(g,2500,w,['#00000020','#ffffff12'],8,1);},2.4);
const sheet=(base)=>surfaced(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let i=0;i<16;i++){g.fillStyle='#00000045';g.fillRect(i*16,0,3,w);g.fillStyle='#ffffff30';g.fillRect(i*16+3,0,2,w);}blotches(g,w,14,['#3a241430','#ffffff1c'],55);speckle(g,2200,w,['#00000024','#ffffff14'],1,9);},2.2,{metalness:.18,roughness:.62});
const gritty=(base,tile,cols)=>surfaced(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);blotches(g,w,18,['#1b181430','#d8cfbd18'],55);speckle(g,9000,w,cols);},tile);
const white=cream,silver=roofMat,seam=mat('#8d99a6',{metalness:.3,roughness:.5}),glass=dark,door=mat('#5a3322'),yellow=mat('#a8872a'),
 asphalt=gritty('#4b4b4a',5,['#2a2a2a55','#8a888444','#5e5d5a55']),concrete=gritty('#716b60',4,['#3b362e55','#a8a19055','#57524855']),curb=mat('#b9b4a6'),rose=mat('#965a50'),soil=mat('#5c6338'),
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

/* ---------- НУК, after the photograph from the courtyard: three floors of orange brick, two tall white arches, a peak in the
   middle, a porch with a round copper canopy and oak doors opposite the fountain ---------- */
{const x0=-50,x1=-36,z0=-40,z1=-24,zc=-32,h=9.8,oak=mat('#7d4424',{roughness:.6}),copper=mat('#8c4a2c',{roughness:.5,metalness:.25}),plinth=mat('#cfc8ba');
 box(orange,-43,h/2,zc,14,h,16);box(plinth,-43,.35,zc,14.16,.7,16.16);box(seam,-43,h+.05,zc,14.3,.14,16.3);solid(x0,x1,z0,z1);roofOn(x0+.6,x1-.6,z0+.6,z1-.6,h,1.5,'x',seam);
 const f=face(x1,zc,Math.PI/2);f.put(prism,orange,0,h,-.4,.9,2.3,5.4,Math.PI/2);for(const k of [-1,1])f.box(seam,k*1.35,h+1.2,-.38,3.6,.1,1,-k*.704);f.rectWin(0,h+.45,.5,.55,.03);
 for(const k of [-1,1]){f.arcade(k*4.9,.7,5.1,8.7);for(const q of [-1.15,1.15])for(const y of [1.35,4.1,6.85])f.rectWin(k*4.9+q,y,1.35,1.5);}
 for(const y of [4.35,6.6])f.rectWin(0,y,1,1.35);
 // porch
 f.box(concrete,0,.1,1.6,4.6,.2,3.2);f.box(concrete,0,.2,1.2,3.9,.2,2.4);f.box(plinth,0,1.55,.06,4,2.9,.12);
 for(const x of [-.72,.72]){f.box(oak,x,1.5,.16,1.36,2.5,.12);f.box(glass,x,1.95,.24,.8,1.1,.04);f.box(white,x+(x<0?.5:-.5),1.4,.27,.05,.5,.05);}
 f.put(barrel,copper,0,2.95,1.15,4.4,2.5,2.4);f.put(half,oak,0,2.95,2.37,4.1,2.3,1);f.put(ring,copper,0,2.95,2.36,4.4,2.5,2);f.box(copper,0,2.95,1.15,4.4,.14,2.4);
 for(const x of [-2,2]){f.box(copper,x,1.55,2.2,.16,2.8,.16);solid(x1+2.05,x1+2.35,zc+x-.15,zc+x+.15);}
 for(const g of [face(-43,z1,0),face(-43,z0,Math.PI),face(x0,zc,-Math.PI/2)])for(const x of [-4.8,-1.6,1.6,4.8])for(const y of [1.35,4.1,6.85])g.rectWin(x,y,1.2,1.5);
}
/* the store and garage with the brown roof, where the satellite picture shows it: back by the НУК, its end to the paved yard */
{const x0=-26.4,x1=-18,z0=-78.2,z1=-57.8,xc=(x0+x1)/2,zc=(z0+z1)/2,gate=mat('#5d6a63');box(orange,xc,1.6,zc,x1-x0,3.2,z1-z0);box(edge,xc,.2,zc,x1-x0+.14,.4,z1-z0+.14);solid(x0,x1,z0,z1);roofOn(x0-.3,x1+.3,z0,z1,3.2,1.6,'z',mat('#6e4b41',{roughness:.7}));
 const f=face(x1,zc,Math.PI/2),e=face(xc,z1,0);for(let i=-2;i<=2;i++){f.box(gate,i*3.9,1.25,.05,2.8,2.5,.08);for(const y of [.7,1.3,1.9])f.box(edge,i*3.9,y,.1,2.8,.05,.03);}e.box(gate,0,1.35,.05,3.4,2.7,.08);for(const y of [.7,1.35,2])e.box(edge,0,y,.1,3.4,.05,.03);e.put(prism,orange,0,3.2,-.12,.24,1.58,x1-x0,Math.PI/2);}
/* a grey plank shed behind the НУК (satellite picture) */
{const x0=-52.6,x1=-45.8,z0=-62,z1=-51.6,xc=(x0+x1)/2,zc=(z0+z1)/2,wood=boards('#8d8a84');box(wood,xc,1.35,zc,x1-x0,2.7,z1-z0);solid(x0,x1,z0,z1);roofOn(x0-.25,x1+.25,z0-.2,z1+.2,2.7,1.5,'z',seam);const f=face(xc,z1,0),q=face(x1,zc,Math.PI/2);f.box(door,0,1.15,.05,1.7,2.3,.08);q.box(door,-2.4,1.05,.05,1,2.1,.08);q.rectWin(1.8,1.2,.9,.9);}

const lampPost=(x,z)=>{put(cyl,lampDark,x,1.4,z,.09,2.8,.09);put(blob,glow,x,3,z,.46,.46,.46);};
/* ---------- Large L-shaped building across the eastern lane ---------- */
{const x0=52,x1=68,z0=-84,z1=-24,h=12,mid=(z0+z1)/2;block(x0,x1,z0,z1,h);roofOn(x0,x1,z0,z1,h,5,'z');
 for(const [f,det] of [[face(x0,mid,-Math.PI/2),true],[face(x1,mid,Math.PI/2),false]]){
  for(let i=0;i<14;i++){const x=-27.3+i*4.2,mid=det&&Math.abs(x)<4;
   if(det){f.arcade(x,3.3,3,7.1);if(!mid)f.archWin(x,.5,1.7,2.2);f.rectWin(x,3.9,1.6,1.7);if(!mid)f.rectWin(x,6.9,1.6,1.6);f.box(white,x,6.05,.09,1.7,.1,.06);if(!mid)f.dormer(x,h,-.1,1.9,1.35);}
   else{for(const y of [.8,3.9,6.9])f.rectWin(x,y,1.5,1.7);if(i%2)f.dormer(x,h,-.1,1.7,1);f.rectWin(x,10.1,.9,1)}}
  if(det){f.gable(0,h,8.4,6.4,.1);f.round(0,h+4.1,.6,.34);for(const x of [-2,0,2])f.archWin(x,h+.7,1.25,1.9,.3);
   // glazed balcony over the entrance
   f.box(white,0,6.2,.75,6.4,.25,1.7);f.box(white,0,9.5,.75,6.4,.2,1.7);for(const x of [-3.1,0,3.1])f.box(white,x,7.85,1.45,.22,3.1,.22);for(const x of [-1.55,1.55])f.archWin(x,6.35,2.3,2.9,1.4);for(let x=-2.9;x<=2.9;x+=.48)f.box(white,x,6.75,1.62,.07,.8,.07);
   f.box(door,0,1.3,.12,2.4,2.6,.14);f.box(silver,0,2.9,.9,4.2,.12,1.9);for(const x of [-2,2])f.box(white,x,1.45,1.6,.16,2.9,.16);}
 }
 // street end: stepped facade with graded arches
 const s=face(60,z1,0);s.gable(0,h,16.6,7,.1);
 for(let i=-2;i<=2;i++){const top=13.4-Math.abs(i)*2.1;s.arcade(i*2.9,.8,2.3,top);s.archWin(i*2.9,1.8,1.45,top-2.4);s.box(white,i*2.9,4.8,.12,1.45,.14,.08);}
 s.round(0,h+4.2,.5,.34);s.box(white,0,3.5,1,3.4,.18,2);s.box(door,0,1.4,.14,2.2,2.8,.14);
 // the church at the northern end: cut corners, stepped gables with round windows, a turret with a spire
 {const X0=48,X1=71,Z0=-104,Z1=-84,CX=59.5,CZ=-94,cut=6.4,h=14.6,P=[[X0,Z1],[X0,Z0+cut],[X0+cut,Z0],[X1-cut,Z0],[X1,Z0+cut],[X1,Z1]];
  const wall=(m,k,y0,y1)=>{const s=new T.Shape();P.forEach(([x,z],i)=>{const X=CX+(x-CX)*k,Z=CZ+(z-CZ)*k;i?s.lineTo(X,-Z):s.moveTo(X,-Z)});const g=new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);mesh(g,m,0,y0,0);};
  wall(red,1,0,h);wall(mat('#a9a59b',{map:concrete.map}),1.0015,0,2.5);wall(white,1.012,2.5,2.72);wall(white,1.02,h-.3,h);
  collide.push([X0,X1,Z0+cut,Z1],[X0+cut,X1-cut,Z0,Z1],[X0+2.1,X1-2.1,Z0+cut*.62,Z1],[X0+4.3,X1-4.3,Z0+2,Z1]);
  roofOn(X0,X1,Z0+cut,Z1,h,5.2);roofOn(CX-5.2,CX+5.2,Z0,Z1,h,5.6,'z');put(cone8,silver,CX,h+3,CZ,15,6,15,Math.PI/8);
  const side=(a,b,w,big)=>{const f=face((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-(b[1]-a[1]),b[0]-a[0])+(big?0:0));return f;};
  const W=face(X0,(Z1+Z0+cut)/2,-Math.PI/2),N=face(CX,Z0,Math.PI),E=face(X1,(Z1+Z0+cut)/2,Math.PI/2),NW=face(X0+cut/2,Z0+cut/2,-Math.PI*.75),NE=face(X1-cut/2,Z0+cut/2,Math.PI*.75);
  for(const [f,w] of [[W,12.4],[N,9.6],[E,12.4]]){f.gable(0,h,w,6.8,.1);f.round(0,h+2.9,1.25,.34);f.arcade(0,3.2,4.6,10.2);for(const k of [-1.05,1.05]){f.archWin(k,3.9,1.7,8.4);f.box(white,k,8.4,.12,1.7,.16,.08);}for(const k of [-1,1]){f.arcade(k*w*.36,3.2,1.7,6.4);f.archWin(k*w*.36,3.9,1.1,5);f.rectWin(k*w*.36,11.5,1,1.5);f.box(white,k*w*.36,2.9,.1,1.2,.9,.06);}for(const x of [-1.6,0,1.6])f.rectWin(x,.7,1.1,1.1);}
  for(const f of [NW,NE]){f.arcade(0,3.2,5,9);f.archWin(0,4,3.4,7.2);for(const y of [6.6,8.6])f.box(white,0,y,.12,3.4,.16,.08);for(const x of [-2.6,0,2.6])f.rectWin(x,12.2,1.6,1.7);f.put(prism,red,0,h,-.35,.8,3.4,7.6,Math.PI/2);for(const k of [-1,1])f.box(white,k*1.95,h+1.72,.1,.3,4.7,.24,k*.84);for(const x of [-2,2])f.rectWin(x,.7,1.3,1.1);}
  put(octa,red,CX,h+7.4,CZ,3.5,3.4,3.5);for(const y of [h+5.8,h+9.1])put(octa,white,CX,y,CZ,4.1,.24,4.1);
  for(let a=0;a<8;a++){const an=a*Math.PI/4+Math.PI/8;face(CX+Math.sin(an)*1.63,CZ+Math.cos(an)*1.63,an).archWin(0,h+6.5,.6,1.9);}
  put(cone8,silver,CX,h+10.3,CZ,5,2.2,5);put(cone8,silver,CX,h+13,CZ,2.2,6,2.2);put(cyl,iron,CX,h+16.6,CZ,.1,2,.1);box(iron,CX,h+16.9,CZ,.8,.08,.08);
  // glazed gable over the stairs to the church
  {const f=face(X0,-88.6,-Math.PI/2);f.box(brickRed,0,1.15,1.35,5.6,2.3,2.7);f.box(dark,0,1.1,2.72,1.9,2,.08);f.box(white,0,2.35,1.35,5.9,.14,2.9);f.put(prism,glass,0,2.4,1.35,2.6,3.6,5.6,Math.PI/2);for(const k of [-1,1]){f.box(silver,k*1.45,4.15,1.35,.16,4.7,3,k*.66);f.box(white,k*1.45,4.15,2.7,.2,4.7,.14,k*.66);}for(const x of [-1.6,0,1.6])f.box(white,x,2.4+(1.8-Math.abs(x)*.64),2.67,.09,3.6-Math.abs(x)*1.28,.06);solid(X0-2.7,X0,-91.4,-85.8);}
 }
 // eastern wing
 block(71,94,-96,-84,11);roofOn(71,94,-96,-84,11,4.2);
 for(const z of [-93.5,-66,-40])lampPost(46.6,z);
 const e=face(82.5,-84,0);for(let i=-3;i<=3;i++){for(const y of [1.2,4.5,7.8])e.rectWin(i*3,y,1.4,2);e.dormer(i*3,11,-.1,1.5,.9);}
}

/* ---------- Ground: streets, plaza, garden paths ---------- */
const strip=(m,x0,x1,z0,z1,y)=>box(m,(x0+x1)/2,y-.03,(z0+z1)/2,x1-x0,.06,z1-z0);
// map data: [x1,z1,x2,z2,width]
const roads=[[-130,56,130,56,7.5],[-62,56,-62,-130,6],[42,56,42,-130,5.5],[-62,-14,42,-14,4],[11,-14,11,-86.3,4.6],[11,-78,42,-78,4.6],
 [-21,-14,-21,-57.6,8],[-13.2,-53.6,-13.2,-87.4,7.4],[-13.2,-84,11,-84,4.6],
 [0,32,0,8,4.6],[-46,11,32,11,2.6],[-44,26.6,34,26.6,2],[30,26.6,30,-12,2]],LANES=9;
// kerbs and edgings are laid in short pieces and left out where another lane or path crosses
const covered=(x,z,me,m=.12)=>roads.some(([a,b,c,d,w],i)=>{if(i===me)return false;const u=c-a,v=d-b,L=Math.hypot(u,v),t=((x-a)*u+(z-b)*v)/L,q=Math.abs((x-a)*v-(z-b)*u)/L,o=i<3?.05:0;return t>-o&&t<L+o&&q<w/2+m;});
for(const [i,[a,b,c,d,w]] of roads.entries()){if(i<3)continue;
 const len=Math.hypot(c-a,d-b),ry=Math.atan2(c-a,d-b),x=(a+c)/2,z=(b+d)/2,lane=i<LANES,y=lane?.034:.036+(i-LANES)*.006,ux=(c-a)/len,uz=(d-b)/len;
 if(lane)box(concrete,x,y-.03,z,w,.06,len,ry);else{const pm=paving(w,len);pm.color.set('#eadfd2');box(pm,x,y-.03,z,w,.06,len,ry);}
 const [m,e,h,cy]=lane?[curb,.18,.1,.034]:[rose,.22,.01,y+.004],off=lane?w/2:w/2-.11,n=Math.max(1,Math.round(len/(lane?1.2:.65)));
 for(const k of [-1,1]){const px=k*Math.cos(ry)*off,pz=-k*Math.sin(ry)*off;let from=-1;for(let q=0;q<=n;q++){const t=(q+.5)*len/n,free=q<n&&!covered(a+ux*t+px,b+uz*t+pz,i);if(free&&from<0)from=q;if(!free&&from>=0){const l=(q-from)*len/n,t0=(q+from)/2*len/n;box(m,a+ux*t0+px,cy,b+uz*t0+pz,e,h,l,ry);from=-1;}}}
}
strip(plazaPave,-30,28,32,51,.048);
for(const [x,z,w] of [[-18,44,11],[-2,39,9],[17,47,10]]){strip(curb,x-w/2-.2,x+w/2+.2,z-1.2,z+1.2,.07);strip(soil,x-w/2,x+w/2,z-1,z+1,.085);for(const k of [-.3,0,.3])thuja(x+k*w,z,1.7,.75);}
// lattice of garden paths
for(const k of [-1,1]){for(const x of [9,19])strip(pave,k*x-.65,k*x+.65,12.3,25.6,.033);strip(pave,k>0?2.3:-24,k>0?27:-2.3,18.1,19.4,.037);}
strip(rose,-2.3,2.3,25.5,25.9,.06);strip(rose,-2.3,2.3,12.7,13.1,.06);

/* ---------- Front fence with posts, lamps, benches ---------- */
const FZ=29,ball=mat('#c9ccd0',{metalness:.55,roughness:.35});
// As in the photograph: red posts with silver balls, bars with sagging tops. The fence goes round the garden and the courtyard with the fountain:
// front, the side of Kuzmina street, the back yard; openings only where a lane passes.
function fenceRun(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,ry=Math.atan2(-uz,ux),n=Math.max(1,Math.round(L/3.2)),l=L/n,mx=(x0+x1)/2,mz=(z0+z1)/2;
 for(let i=0;i<=n;i++){const x=x0+ux*l*i,z=z0+uz*l*i;box(postRed,x,.95,z,.26,1.9,.26);put(blob,ball,x,2.02,z,.36,.36,.36);put(cone4,ball,x,2.25,z,.12,.24,.12);}
 for(const y of [.32,1.3])box(postRed,mx,y,mz,L,.07,.07,ry);box(edge,mx,.08,mz,L,.16,.34,ry);
 const step=PHONE?.36:.24;for(let q=step;q<L;q+=step){const u=q%l/l,h=1.62-.32*Math.sin(u*Math.PI);box(postRed,x0+ux*q,h/2+.12,z0+uz*q,.045,h,.045);}
 solid(Math.min(x0,x1)-.12,Math.max(x0,x1)+.12,Math.min(z0,z1)-.12,Math.max(z0,z1)+.12);}
for(const r of [[-54,FZ,-3.4,FZ],[3.4,FZ,38.2,FZ],[45.8,FZ,51,FZ],[51,FZ,51,-21],[-54,FZ,-54,-11.2],[-54,-16.8,-54,-78.4],[-54,-78.4,-26.6,-78.4]])fenceRun(...r);
for(const k of [-1,1]){box(postRed,k*3.4,1.35,FZ,.55,2.7,.55);box(white,k*3.4,2.75,FZ,.72,.14,.72);put(blob,glow,k*3.4,3.05,FZ,.48,.48,.48);solid(k*3.4-.3,k*3.4+.3,FZ-.3,FZ+.3);
 for(let z=29.6;z<31.4;z+=.24)box(postRed,k*4.1,.8,z,.05,1.5,.05);} // open gate leaves
// the main gate stands on the street itself: two big posts, the leaves are open
for(const [x,s] of [[38.2,1],[45.8,-1]]){box(edge,x,.14,FZ,.95,.28,.95);box(postRed,x,1.7,FZ,.7,3.4,.7);for(const y of [.6,1.75,2.9])box(white,x,y,FZ,.76,.1,.76);box(white,x,3.47,FZ,.95,.16,.95);put(blob,glow,x,3.83,FZ,.56,.56,.56);solid(x-.42,x+.42,FZ-.42,FZ+.42);
 const X=x+s*.42,z0=FZ-.4,W=3.3;for(const y of [.28,1.15])box(postRed,X,y,z0-W/2,.07,.08,W);for(const z of [z0-.05,z0-W+.05])box(postRed,X,1.2,z,.1,2.3,.1);for(let q=.2;q<W;q+=PHONE?.3:.2){const h=1.75+.55*Math.sin(q/W*Math.PI);box(postRed,X,h/2+.15,z0-q,.045,h,.045);put(cone4,ball,X,h+.2,z0-q,.07,.15,.07)}for(let i=0;i<8;i++){const a=(i+.5)/8;box(postRed,X,1.95+.55*Math.sin(a*Math.PI),z0-W*a,.06,.07,W/8+.06)}solid(X-.08,X+.08,z0-W,z0)}
function lamp(x,z){put(cyl,postRed,x,1.55,z,.11,3.1,.11);box(lampDark,x,3.13,z,.34,.07,.34);box(glow,x,3.34,z,.26,.36,.26);put(cone4,lampDark,x,3.65,z,.55,.26,.55,Math.PI/4);for(const a of [-1,1])for(const b of [-1,1])box(lampDark,x+a*.14,3.34,z+b*.14,.025,.38,.025);}
for(const [x,z] of [[-4.6,13],[4.6,13],[-4.6,23.5],[4.6,23.5],[-14,12.7],[14,12.7],[-24,25],[24,25]])lamp(x,z);
for(const [x,z] of [[-7,-18.2],[-30,-22],[8.2,-50],[25,-22]]){put(cyl,lampDark,x,1.4,z,.09,2.8,.09);put(blob,glow,x,3,z,.5,.5,.5);}
for(const [x,z] of [[-13.5,25.2],[13.5,25.2],[-14,-33.2]]){box(door,x,.46,z,1.7,.1,.45);box(door,x,.82,z+.22,1.7,.34,.07);for(const k of [-.7,.7])box(lampDark,x+k,.23,z,.08,.46,.4);}

/* ---------- Greenery ---------- */
function thuja(x,z,h,w=h*.3,solidTree=false){trees.push([x,z,h,0]);put(thujaGeo,rand()<.5?thujaM:thujaM2,x,.02,z,w,h,w,rand()*6);if(solidTree)solid(x-.25,x+.25,z-.25,z+.25);}
function spruce(x,z,h){trees.push([x,z,h,1]);if(DEREVO.on)DEREVO.wait.push([x,z,h,1,'el']);else{put(cyl,trunk,x,h*.45,z,h*.035,h*.9,h*.035);put(spruceGeo,needles,x,0,z,h,h,h,rand()*6)}put(plane,ao,x,.075,z,h*.5,h*.5,1,0,-Math.PI/2);solid(x-.3,x+.3,z-.3,z+.3);}
function shrub(x,z,s,m=bush){put(blob,bushCore,x,s*.22,z,s*.68,s*.5,s*.68,rand()*6);put(bushGeo,m,x,s*.24,z,s*1.12,s*.82,s*1.12,rand()*6);}
function flowers(x,z,n,r){for(let i=0;i<n;i++)shrub(x+(rand()-.5)*r,z+(rand()-.5)*r*.6,.45+rand()*.25,rand()<.75?hosta:bush);}
// front garden: paired columnar thujas along the walk, the walk itself stays 8 m clear
for(const k of [-1,1]){for(const [x,z,h] of [[5.4,14.6,5.6],[5.4,22,5]])thuja(k*x,z,h,h*.27,true);
 flowers(k*5.8,14.9,6,2.4);flowers(k*5.8,21.7,6,2.4);for(let x=8;x<23;x+=1.6)shrub(k*x,27.9,.55,hosta);}
// vegetation cards shared with the old scene (atlas trees.png)
const vegetation=[[0,290],[292,808],[812,1536]].map(([l,r])=>{const map=tex(r-l,1024,()=>{});return new T.MeshBasicMaterial({map,alphaTest:.39,side:T.DoubleSide,toneMapped:false,color:0xd6dfce})});
const treePhoto=new Image();
const readyTrees=new Promise(resolve=>{treePhoto.onload=()=>{vegetation.forEach((m,i)=>{const c=m.map.image;c.getContext('2d').drawImage(treePhoto,-[0,292,812][i],0);m.map.needsUpdate=true});if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;resolve()};treePhoto.src=TREES});
const aoMap=tex(96,96,g=>{const gr=g.createRadialGradient(48,48,1,48,48,48);gr.addColorStop(0,'#101909ae');gr.addColorStop(1,'#10190900');g.fillStyle=gr;g.fillRect(0,0,96,96)});
const ao=new T.MeshBasicMaterial({map:aoMap,transparent:true,depthWrite:false});
DEREVO.wait=[];DEREVO.init({T,renderer,photo:treePhoto,ready:readyTrees,FAST:PHONE||LITE});
function tree(x,z,h,i=1,solidTree=true){trees.push([x,z,h,i]);const w=h*[.32,.6,.83][i];put(plane,ao,x,.075,z,h*.75,h*.55,1,0,-Math.PI/2);if(DEREVO.on)DEREVO.wait.push([x,z,h,i]);else for(let j=0;j<3;j++)put(plane,vegetation[i],x,h*.489,z,w,h,1,j*Math.PI/3+rand());if(solidTree)solid(x-.28,x+.28,z-.28,z+.28);}
// big crowns seen on the photos: between the front blocks, by the tower, along the back yard
for(const [x,z,q] of [[46.6,-99,8.5],[46.8,-104.6,9.5],[50.2,-108.2,8]]){spruce(x,z,q);put(cyl,whiteTrunk,x,.7,z,q*.04,1.4,q*.04);}
tree(-39,21,9.5,2);tree(-50,17,8,2);
// the courtyard after the photograph and the satellite picture: a paved yard before the НУК, an open lawn round the fountain,
// one grove of tall birches between the two lanes in the north, three spruces behind the main building
for(const [x,z,q] of [[-6.6,-60,14],[-3.4,-66.5,15],[-6.4,-73.5,13],[-1,-78,13],[4.4,-73.6,14],[5.8,-65.6,15],[2.4,-60.4,14],[-2.4,-56,14],[-9,-52,13],[-11.6,-46.4,12.5],[-3.6,-49.6,14],[3.4,-52.8,13],[2,-46,12.5]])tree(x,z,q,1);
for(const [x,z,q] of [[-9.5,-19.4,11.5],[.4,-19.3,12],[6.4,-18.9,10.5]])spruce(x,z,q);
for(const z of [-37.6,-26.4])thuja(-33.6,z,3.6,1.7);
// a short alley of clipped lindens by the tower, round trees in the courtyard
function linden(x,z,h,w=h*.62,white=true){trees.push([x,z,h,1]);put(cyl,trunk,x,h*.24,z,.24,h*.48,.24);if(white)put(cyl,whiteTrunk,x,.5,z,.27,1,.27);put(plane,ao,x,.075,z,w*1.5,w*1.3,1,0,-Math.PI/2);put(blob,bushCore,x,h*.66,z,w*.72,h*.5,w*.72,rand()*6);for(let i=0;i<3;i++)put(bushGeo,i?bush:hosta,x+Math.cos(i*2.1)*w*.1,h*(.62+i*.05),z+Math.sin(i*2.1)*w*.1,w*1.1,h*.62,w*1.1,rand()*6);solid(x-.2,x+.2,z-.2,z+.2);}
for(let i=0;i<5;i++)linden(33.4,22-i*5.6,4.4+rand()*.5);
// the row along the road, one small tree every four and a half metres
for(let i=0;i<13;i++)linden(37.7,-18.4-i*4.45,3.3+rand()*.5,2.1);

put(blob,concrete,-15.5,.75,14.9,2.1,1.9,1.7,.5,.2,.1);solid(-16.4,-14.6,14.1,15.7);

/* ---------- Courtyard: fountain, paved square, path, benches ---------- */
const FX=0,FY=-32,fountain=(()=>{
 const stone=mat('#8f8577',{map:concrete.map,roughness:.8}),bronze=mat('#4a3d2c',{metalness:.35,roughness:.5}),rosePave=paving(12,12);rosePave.color.set('#d9a99a');const walk=paving(3.4,9);walk.color.set('#d9a99a');const walk2=paving(28,3);walk2.color.set('#d9a99a');
 const flat=(m,x0,x1,z0,z1,y)=>{if(z1<z0)[z0,z1]=[z1,z0];const o=mesh(new T.PlaneGeometry(x1-x0,z1-z0),m,(x0+x1)/2,y,(z0+z1)/2);o.rotation.x=-Math.PI/2;o.userData.noCast=true;};
 flat(rosePave,FX-6,FX+6,FY-6,FY+6,.056);flat(walk2,-35.8,-25.1,FY-1.5,FY+1.5,.054);flat(walk2,-16.9,FX-6,FY-1.5,FY+1.5,.054);flat(walk2,FX+6,8.6,FY-1.5,FY+1.5,.054);
 for(const k of [-1,1]){box(curb,FX,.06,FY+k*6.1,12.4,.13,.2);for(const q of [-1,1])box(curb,FX+k*6.1,.06,FY+q*3.85,.2,.13,4.5);for(const [a,b] of [[-35.8,-25.1],[-16.9,FX-6.1],[FX+6.1,8.6]])box(curb,(a+b)/2,.05,FY+k*1.6,Math.abs(a-b),.11,.18);}
 const turned=(pts,m,seg=36)=>mesh(lathe(pts,seg),m,FX,.05,FY);
 turned([[2.75,0],[2.75,.5],[2.85,.52],[2.85,.62],[2.4,.62],[2.4,.2],[0,.2]],stone);
 turned([[.62,.2],[.62,.34],[.34,.45],[.24,.8],[.3,1.02],[.2,1.12],[.42,1.18],[1.02,1.36],[1.2,1.5],[1.24,1.55],[1.12,1.52],[.2,1.36],[.16,1.5],[.2,1.9],[.13,2.02],[.3,2.08],[.66,2.2],[.78,2.31],[.7,2.3],[.13,2.18],[.1,2.5],[.13,2.66],[.36,2.76],[.42,2.84],[.36,2.82],[.07,2.78],[.05,3.05],[0,3.1]],bronze);
 const wm=mat('#5f7f86',{roughness:.12,metalness:.15});for(const [r,y] of [[2.4,.47],[1.14,1.56],[.71,2.35],[.36,2.87]]){const o=mesh(new T.CircleGeometry(r,32),wm,FX,y,FY);o.rotation.x=-Math.PI/2;o.userData.noCast=true;}
 collide.push([FX-2.6,FX+2.6,FY-2.6,FY+2.6]);
 // slatted benches, brown and red
 for(const [x,z,ry,c] of [[-4.9,-3.4,Math.PI/2,'#7a5233'],[-4.9,3.4,Math.PI/2,'#8c2f26'],[4.9,-3.4,-Math.PI/2,'#8c2f26'],[4.9,3.4,-Math.PI/2,'#8c2f26']]){const m=mat(c),s=Math.sin(ry);for(let k=0;k<4;k++)box(m,FX+x+s*(-.16+k*.11),.48,FY+z,.085,.05,1.8);for(let k=0;k<3;k++)box(m,FX+x-s*(.25+k*.03),.64+k*.13,FY+z,.045,.09,1.8);for(const q of [-.75,.75])box(iron,FX+x,.25,FY+z+q,.42,.5,.07);}
 // falling drops
 const n=PHONE?150:340,drops=new T.InstancedMesh(new T.IcosahedronGeometry(.024,0),new T.MeshBasicMaterial({color:'#dfeef2',transparent:true,opacity:.75}),n),m4=new T.Matrix4(),seeds=Array.from({length:n},(_,i)=>[i%4,rand()*Math.PI*2,rand(),.85+rand()*.3]);
 drops.frustumCulled=false;drops.userData.noCast=true;scene.add(drops);const tiers=[[.02,3.15,.34,2.9],[.4,2.88,.62,2.36],[.76,2.36,1.05,1.58],[1.22,1.56,1.62,.5]];
 let on=true;return(t,x,z)=>{const show=Math.hypot(x-FX,z-FY)<70;drops.visible=show;if(!show)return;for(let i=0;i<n;i++){const [k,a0,o,v]=seeds[i],[r0,y0,r1,y1]=tiers[k],a=k?Math.round(a0/6.2832*(k*8+4))/(k*8+4)*6.2832:a0,u=(t*(k?1.5:1.1)*v+o)%1,up=k?.1:.55,y=y0+4*up*u*(1-u)+(y1-y0)*u*u,r=r0+(r1-r0)*u;m4.makeScale(1,1.9,1);m4.setPosition(FX+Math.cos(a)*r,y+.05,FY+Math.sin(a)*r);drops.setMatrixAt(i,m4);}drops.instanceMatrix.needsUpdate=true;};
})();

/* ---------- Streets to the north, pond "Маяк" (north.js) ---------- */
const north=northBuild({T,scene,renderer,mat,tex,paving,unit,rand,grassMap:grass,onGrass:t=>env.onGrass?.(t),geo:{prism,plane,disc,cyl,cone4,blob,barrel,spruceGeo,octa,bushGeo},mats:{asphalt,concrete,pave,rose,curb,glass,needles,trunk,vegetation,ao,bush,hosta,bushCore,boards,sheet,masonry,gritty,surfaced}});
roads.push(...north.roads);
/* ---------- МФК across Rudneva street, after the photograph: red brick, a stepped peak over the big arched window, narrow arched windows,
   buttresses with sloping white caps, a tin canopy; outline and white roof from the map and the satellite picture ---------- */
{const hallBrick=masonry('#bb5c3c','#d8c4b060',.45),{x,z,ry,w,d,h}=north.mfk,f=face(x+Math.sin(ry)*d/2,z+Math.cos(ry)*d/2,ry),whiteRoof=mat('#e9ecec',{roughness:.6}),tin=mat('#aeb6bb',{metalness:.35,roughness:.45}),shade=mat('#c9cfd3');
 for(const [m,y0,y1,e] of [[hallBrick,0,h,0],[edge,0,.6,.08]]){const y=(y0+y1)/2,H=y1-y0;for(const k of [-1,1]){f.box(m,k*(w/2-.15+e/2),y,-d/2,.3+e,H,d+e*2);f.box(m,k*(w/4+.675),y,-.15+e/2,w/2-1.35,H,.3+e)}f.box(m,0,y,-d+.15-e/2,w,H,.3+e)}f.box(hallBrick,0,(2.7+h)/2,-.15,2.7,h-2.7,.3);f.box(hallBrick,0,h-.35,-d/2,w-.3,.1,d-.3);f.put(prism,whiteRoof,0,h-.6,-d/2-.5,d-.8,3.1,w+1.2,Math.PI/2);
 for(const k of [-1,1])f.box(tin,k*(w/2+.35),h-.65,-d/2,.8,.12,d);
 f.box(hallBrick,0,(2.7+h)/2,.1,6.2,h-2.7,.3);for(const k of [-1,1])f.box(hallBrick,k*2.225,1.35,.1,1.75,2.7,.3);f.box(hallBrick,0,h+.55,-.1,6.2,1.3,.7);f.put(prism,hallBrick,0,h+1.2,-.1,.7,1.75,5,Math.PI/2);
 for(const k of [-1,1]){f.box(hallBrick,k*3.5,h/2+.1,.2,.8,h+.2,.6);f.box(shade,k*3.5,h+.4,.2,.9,.5,.7);
  f.box(whiteRoof,k*1.25,h+2.1,-.1,3.05,.1,.85,-k*.61);f.box(whiteRoof,k*2.85,h+1.2,-.1,.6,.1,.85);
  f.box(whiteRoof,k*5.2,h+.32,-.1,2.7,.1,.75);f.box(hallBrick,k*5.2,h+.1,-.1,2.7,.4,.6);f.box(whiteRoof,k*8.9,h+.05,-.1,4.8,.1,.75);
  f.put(prism,hallBrick,k*12.5,h,-.1,.6,.95,2.2,Math.PI/2);for(const q of [-1,1])f.box(whiteRoof,k*12.5+q*.55,h+.5,-.1,1.45,.09,.75,-q*.712);
  for(const u of [4.65,8.4])f.archWin(k*u,4.8,.8,2.5);f.archWin(k*2.35,4.8,.8,2.9,.25);
  for(const u of [10.7,12.6]){f.box(hallBrick,k*u,2.8,.3,.5,5.6,.6);f.box(whiteRoof,k*u,6,.24,.56,1.1,.12);}
  for(let i=0;i<10;i++){const g=face(...((a,b)=>[x+a*Math.cos(ry)+b*Math.sin(ry),z-a*Math.sin(ry)+b*Math.cos(ry)])(k*w/2,d/2-3-i*4.7),ry+k*Math.PI/2);g.archWin(0,3.4,1.1,3.4);g.box(hallBrick,2.35,2.8,.25,.5,5.6,.5);g.box(whiteRoof,2.35,5.8,.22,.56,.9,.12);}}
 f.archWin(0,4.85,2.05,3.45,.25);f.box(mat('#a98b45'),0,4.2,.3,.7,.35,.05);
 f.box(tin,0,3.25,1.1,6.4,.1,2.3);for(const u of [-2.6,2.6])f.box(tin,u,1.6,2,.1,3.2,.1);f.box(tin,0,3.4,.6,6.2,.3,.9);
 f.box(concrete,0,.08,1.3,6.6,.16,2.7);for(const u of [-2,2])f.box(whiteRoof,u,1.4,.3,1.15,2.5,.1);
 // the red paved forecourt up to the street, a grey walk in the middle, the red fence with its wicket (panorama of 2026)
 {const p=paving(36,11);p.color.set('#d3877a');strip(p,-24,12,59.9,70.6,.044);strip(p,-6,12,70.6,75,.0425);strip(p,3,12,75,77.5,.0425);f.box(p,-1.5,.012,8.6,34,.05,7);const g=paving(5,14);g.color.set('#c3bdb2');f.box(g,0,.03,6.6,4.6,.05,13);for(const x of [-24,12])strip(curb,x-.12,x+.12,60,70.6,.09);
  for(const [a,b,c,e] of north.mfk.fence){const L=Math.hypot(c-a,e-b),n=Math.round(L/3.4),al=b===e?0:Math.PI/2,step=PHONE?.5:.3;for(let i=0;i<=n;i++){const u=a+(c-a)*i/n,v=b+(e-b)*i/n;f.box(postRed,u,.85,v,.14,1.7,.14);f.put(cone4,ball,u,1.8,v,.24,.24,.24,Math.PI/4);}
   for(const y of [.3,1.2])f.box(postRed,(a+c)/2,y,(b+e)/2,b===e?L:.05,.06,b===e?.05:L);for(let q=step;q<L;q+=step)f.box(postRed,a+(c-a)*q/L,.78,b+(e-b)*q/L,.035,1.3,.035);}
  for(const k of [-1,1])for(let i=0;i<7;i++)shrub(...((u,v)=>[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)])(k*(4.2+rand()*3),d/2+2.4+rand()*1.4),.6+rand()*.4,i%2?hosta:bush);}
 for(const [x,z] of [[-20,63],[8,63]])lampPost(x,z);
}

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

const metas=[{id:'skydom',title:'МФК и Скайдом',hint:'Спортзал и молодёжная церковь. Вход посередине.',x:MFK.at(0,-6)[0],z:MFK.at(0,-6)[1]},{id:'square',title:'Площадь',hint:'Вход, аллея и вид на главный корпус.',x:1,z:20},{id:'main',title:'Главный корпус',hint:'Красный кирпич, белые арки и серебристая крыша.',x:0,z:10.8},{id:'gallery',title:'Галерея кампуса',hint:'Белые арки и башня со стороны внутреннего двора.',x:6.2,z:-10},{id:'fountain',title:'Фонтан',hint:'Трёхъярусный фонтан во внутреннем дворе.',x:FX,z:FY+4.6},{id:'dorm',title:'Общежитие, корпус Мак-Нилоса',hint:'Храм, столовая, школа и этажи общежития.',x:44.2,z:-88},{id:'nuk',title:'НУК',hint:'Оранжевый корпус напротив фонтана, крыльцо под медным козырьком.',x:-30.5,z:-32},{id:'mfk',title:'МФК',hint:'Зал из красного кирпича через дорогу от главного корпуса.',x:-10,z:70},...north.metas];
const pins=metas.map(o=>{const r=mesh(new T.TorusGeometry(.46,.036,8,34),new T.MeshBasicMaterial({color:'#e7b76a'}),o.x,.105,o.z);r.rotation.x=-Math.PI/2;const pin=mesh(new T.OctahedronGeometry(.21),new T.MeshBasicMaterial({color:'#efc16e'}),o.x,.83,o.z);return {ring:r,pin};});

const own=[];for(const [g,byM] of [[unit,batch],...inst])for(const [m,a] of byM){const o=new T.InstancedMesh(g,m,a.length);a.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;if(north.colored.has(m)){const w=new T.Color('white');for(let i=0;i<a.length;i++)o.setColorAt(i,w);}if(m===ao)o.userData.noShadow=true;scene.add(o);own.push(o);}
const blocked=(x,z)=>north.blocked(x,z)||z>-140&&Math.abs(x)<80&&collide.some(([a,b,c,d])=>x>=a-.3&&x<=b+.3&&z>=c-.3&&z<=d+.3);
function frame(t,camera,overview,everything){const near=Math.hypot(camera.position.x,camera.position.z+30)<400;for(const o of own)o.visible=near;fountain(t,camera.position.x,camera.position.z);north.frameStep(t,camera,overview,everything);}
return {roads,collide,metas,pins,blocked,trees,readyTrees,north,frame,noShadow:ao};
}

