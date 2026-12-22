// Fallback renderer for machines that cannot create a WebGL context.
// World positions, model geometry and camera are shared with the WebGL renderer.
class CampusCanvasRenderer{
 constructor(T){this.T=T;this.domElement=document.createElement('canvas');this.g=this.domElement.getContext('2d',{alpha:false});this.capabilities={getMaxAnisotropy:()=>1};this.cache=new WeakMap();this.paints=new WeakMap();this.last=0;this.scale=.72;this.texCache=new WeakMap();}
 setPixelRatio(v){this.scale=Math.min(.72,v);}
 setSize(w,h){this.domElement.width=Math.max(2,Math.floor(w*this.scale));this.domElement.height=Math.max(2,Math.floor(h*this.scale));}
 paint(m){if(!m)return [156,158,138];if(this.paints.has(m))return this.paints.get(m);const q=new this.T.Color();q.copy(m.color||new this.T.Color('#ffffff'));const v=q.getHex(),a=[v>>16&255,v>>8&255,v&255], im=m.map?.image;try{if(im instanceof HTMLCanvasElement){const c=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let n=0,x=0,y=0,z=0;for(let i=0;i<c.length;i+=160){if(c[i+3]>180){n++;x+=c[i];y+=c[i+1];z+=c[i+2];}}if(n){a[0]*=x/(n*255);a[1]*=y/(n*255);a[2]*=z/(n*255);}}}catch{}this.paints.set(m,a);return a;}
 data(geo){if(this.cache.has(geo))return this.cache.get(geo);if(!geo.boundingSphere)geo.computeBoundingSphere();const out={p:geo.attributes.position.array,uv:geo.attributes.uv?.array,idx:geo.index?.array,groups:geo.groups||[],size:geo.boundingSphere.radius};this.cache.set(geo,out);return out;}
 texture(m){const image=m.map?.image;if(!(image instanceof HTMLCanvasElement))return null;if(!this.texCache.has(image)){this.texCache.set(image,{data:image.getContext('2d').getImageData(0,0,image.width,image.height).data,w:image.width,h:image.height});}const z=this.texCache.get(image);return [z.data,z.w,z.h,m.map.repeat.x,m.map.repeat.y,m.transparent||m.alphaTest>0];}
 render(scene,camera){const time=performance.now();if(time-this.last<37)return;this.last=time;const T=this.T,g=this.g,W=this.domElement.width,H=this.domElement.height;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const fc=.5*H/Math.tan(camera.fov*Math.PI/360),cy=H*.5,cx=W*(.5-(camera.view?.enabled?camera.view.offsetX/camera.view.fullWidth:0)),near=.18, tris=[];
 const hor=Math.min(H,Math.max(0,cy-fc*Math.tan(Math.asin(Math.max(-.999,Math.min(.999,camera.matrixWorld.elements[9]))))));
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#97b9ce');bg.addColorStop(Math.max(.002,Math.min(.85,hor/H)),'#c8d4cb');bg.addColorStop(.99,'#afbaa4');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const mv=new T.Matrix4(),world=new T.Matrix4(),inst=new T.Matrix4();const light=new T.Vector3(-.37,.8,.42).transformDirection(camera.matrixWorldInverse);
 const fog=[183,199,190], max=Math.max(76,130);
 function drawObj(o,mm,d,mat,base){const a=mm.elements,tx=a[12],ty=a[13],tz=-a[14],radius=d.size*Math.max(Math.hypot(a[0],a[1],a[2]),Math.hypot(a[4],a[5],a[6]),Math.hypot(a[8],a[9],a[10]));
  if(radius>130)return; // the flat background is below geometry; roads/terrain details are meshes
  if(tz+radius<near||tz-radius>max||Math.abs(tx)*fc>Math.max(0,tz)*cx+radius*(fc+cx)||Math.abs(ty)*fc>Math.max(0,tz)*cy+radius*(fc+cy))return;
  const p=d.p, v=new Float32Array(p.length);for(let j=0;j<p.length;j+=3){const x=p[j],y=p[j+1],z=p[j+2];v[j]=a[0]*x+a[4]*y+a[8]*z+a[12];v[j+1]=a[1]*x+a[5]*y+a[9]*z+a[13];v[j+2]=-(a[2]*x+a[6]*y+a[10]*z+a[14]);}
  const ranged=Array.isArray(mat)&&d.groups.length;const ni=d.idx?.length||p.length/3;const groups=ranged?d.groups:[{start:0,count:ni,materialIndex:0}];
  for(const range of groups){const m=ranged?mat[range.materialIndex]:mat;if(!m||m.opacity<.45)continue;const col=base&&!ranged?base:this.paint(m),tex=this.texture(m);if(m.transparent&&!m.alphaTest&&m.map?.image?.width===64)continue;
   for(let j=range.start;j<range.start+range.count;j+=3){const u=(d.idx?d.idx[j]:j)*3,k=(d.idx?d.idx[j+1]:j+1)*3,l=(d.idx?d.idx[j+2]:j+2)*3;
    const vert=j=>[v[j],v[j+1],v[j+2],d.uv?.[j/3*2]||0,d.uv?.[j/3*2+1]||0];const A=vert(u),B=vert(k),C=vert(l);if(Math.max(A[2],B[2],C[2])<near)continue;
    const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    if(nx*A[0]+ny*A[1]+nz*A[2]<0&&m.side!==T.DoubleSide)continue;
    let arr=[A,B,C];if(Math.min(A[2],B[2],C[2])<near){const cs=[];for(let j=0;j<3;j++){const U=arr[j],V=arr[(j+1)%3],u=U[2]>=near,vv=V[2]>=near;if(u)cs.push(U);if(u!==vv){const t=(near-U[2])/(V[2]-U[2]);cs.push([U[0]+t*(V[0]-U[0]),U[1]+t*(V[1]-U[1]),near,U[3]+t*(V[3]-U[3]),U[4]+t*(V[4]-U[4])]);}}arr=cs;}
    if(arr.length<3)continue;const xy=arr.map(P=>[cx+P[0]*fc/P[2],cy-P[1]*fc/P[2],1/P[2],P[3]/P[2],P[4]/P[2]]);
    if(xy.every(p=>p[0]<0)||xy.every(p=>p[0]>W)||xy.every(p=>p[1]<0)||xy.every(p=>p[1]>H))continue;
    const depth=(A[2]+B[2]+C[2])/3,ft=Math.max(0,Math.min(.9,(depth-65)/120));
    const lum=m.isMeshBasicMaterial?1:.78+.25*Math.max(0,(-nx*light.x-ny*light.y+nz*light.z)/Math.max(.00001,Math.hypot(nx,ny,nz)));
    const color=col.map((c,i)=>Math.round(c*lum*(1-ft)+fog[i]*ft));
    tris.push([xy,color,tex,lum,ft]);
   }
  }
 }
 scene.traverseVisible(o=>{if(!o.isMesh)return;const d=this.data(o.geometry),base=Array.isArray(o.material)?null:this.paint(o.material);
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,inst);world.multiplyMatrices(o.matrixWorld,inst);mv.multiplyMatrices(camera.matrixWorldInverse,world);drawObj.call(this,o,mv,d,o.material,base);}}
  else {mv.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);drawObj.call(this,o,mv,d,o.material,base);}
 });
 // Level terrain is drawn as the backdrop before the sorted near geometry.
 if(scene.background?.image)g.drawImage(scene.background.image,0,0,W,H);else{g.fillStyle='#78875a';g.fillRect(0,hor,W,H-hor);}
 const canvasPixels=g.getImageData(0,0,W,H),rgba=canvasPixels.data,packed=new Uint32Array(rgba.buffer,rgba.byteOffset,W*H);
 let depths=this.depths;if(!depths||depths.length!==W*H)depths=this.depths=new Float32Array(W*H);else depths.fill(0);
 const pack=(r,g,b)=>((255<<24)|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r))>>>0;
 for(const [pts,color,tex,lum,ft] of tris)for(let k=1;k<pts.length-1;k++){
   const A=pts[0],B=pts[k],C=pts[k+1],dx1=B[0]-A[0],dy1=B[1]-A[1],dx2=C[0]-A[0],dy2=C[1]-A[1],div=dx1*dy2-dy1*dx2;
   if(Math.abs(div)<.08)continue;const xa=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0]))),xb=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],C[0]))),ya=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1]))),yb=Math.min(H-1,Math.ceil(Math.max(A[1],B[1],C[1])));
   const stepa=dy2/div,stepb=-dy1/div,q0=A[2],q1=B[2]-q0,q2=C[2]-q0,solid=pack(...color);const tx=tex?.[0],tw=tex?.[1],th=tex?.[2],rx=tex?.[3],ry=tex?.[4],alpha=tex?.[5],brightness=lum*(1-ft);
   for(let y=ya;y<=yb;y++){let wa=((xa+.5-A[0])*dy2-(y+.5-A[1])*dx2)/div,wb=(dx1*(y+.5-A[1])-dy1*(xa+.5-A[0]))/div;
    for(let x=xa;x<=xb;x++,wa+=stepa,wb+=stepb){if(wa<-.0001||wb<-.0001||wa+wb>1.0001)continue;const q=q0+wa*q1+wb*q2,i=y*W+x;if(q<=depths[i])continue;
     if(tx){const wc=1-wa-wb,u=((wc*A[3]+wa*B[3]+wb*C[3])/q)*rx,v=((wc*A[4]+wa*B[4]+wb*C[4])/q)*ry,ix=Math.min(tw-1,Math.floor((u-Math.floor(u))*tw)),iy=Math.min(th-1,Math.floor((1-(v-Math.floor(v)))*th)),t=(iy*tw+ix)*4;if(alpha&&tx[t+3]<105)continue;packed[i]=pack(tx[t]*brightness+fog[0]*ft,tx[t+1]*brightness+fog[1]*ft,tx[t+2]*brightness+fog[2]*ft);}else packed[i]=solid;
     depths[i]=q;
    }
   }
 }
 g.putImageData(canvasPixels,0,0);
 }
}

