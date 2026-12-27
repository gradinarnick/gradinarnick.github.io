/* ---------- trees with a body: a trunk, limbs and a crown of leaves near the player, a picture of the same tree far away ---------- */
// DEREVO.plant(put,kind,x,z,h,colour): kinds are lipa, dub, bereza, iva, tuya, el, yablonya. Heights in metres.
// The far picture is taken of the model itself from eight sides at the start; it turns to the camera and costs two triangles.
// The nearest trees (as many as the device can carry) are replaced by the models; between the two there is a soft change.
// DEREVO.reach(kind,h): how far the crown goes from the trunk, metres.
const DEREVO={on:false,mats:[],summer:[],kinds:{},cells:new Map(),R:{value:40},count:0,WIDE:{lipa:.34,dub:.43,bereza:.21,iva:.4,tuya:.11,el:.22,yablonya:.62},
 reach:(k,h)=>(DEREVO.WIDE[k]||.35)*h,plant:()=>false,grove:()=>false,step(){},start(){}};
DEREVO.init=({T,renderer,photo,ready,FAST})=>{
 if(!renderer.isWebGLRenderer||!renderer.capabilities.isWebGL2)return;
 DEREVO.on=true;
 const N=8,CELL=FAST?128:192,NAMES=['lipa','dub','bereza','iva','tuya','el','yablonya'],HI=1.08,WD={lipa:.86,dub:1.06,bereza:.62,iva:1.02,tuya:.34,el:.58,yablonya:1.62},FULL=NAMES.length;
 let seed=77;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,PI=Math.PI,TAU=PI*2;
 /* ---- one sheet with leaves and bark, cut from the trees of the game ---- */
 const S=256,cv=document.createElement('canvas');cv.width=cv.height=S*4;const g=cv.getContext('2d',{willReadFrequently:true}),sheet=new T.CanvasTexture(cv);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=FAST?2:4;sheet.generateMipmaps=true;sheet.minFilter=T.LinearMipmapLinearFilter;
 const cell=(i,f)=>{const c=document.createElement('canvas');c.width=c.height=S;const q=c.getContext('2d');f(q);g.clearRect(i%4*S,(i>>2)*S,S,S);g.drawImage(c,i%4*S,(i>>2)*S)};
 // a bunch: a mask of single leaves, filled with the photograph
 const bunch=(q,n,a,b,fill)=>{q.fillStyle='#fff';for(let i=0;i<n;i++){const t=rnd()*TAU,r=Math.sqrt(rnd())*(S*.5-a-3),x=S/2+Math.cos(t)*r,y=S/2+Math.sin(t)*r,w=t+(rnd()-.5)*2.2,l=a*(.7+rnd()*.5);q.save();q.translate(x,y);q.rotate(w);q.beginPath();q.moveTo(-l,0);q.quadraticCurveTo(-l*.2,-b*1.7,l,0);q.quadraticCurveTo(-l*.2,b*1.7,-l,0);q.fill();q.restore()}q.globalCompositeOperation='source-atop';fill(q);q.globalCompositeOperation='source-over'};
 // hanging twigs with small leaves
 const twigs=(q,n,a,b,fill)=>{q.fillStyle=q.strokeStyle='#fff';for(let i=0;i<n;i++){let x=22+(i+rnd())*(S-44)/n,y=2+rnd()*50,w=(rnd()-.5)*.5;const len=S*(.5+rnd()*.46);q.lineWidth=2.2;for(;y<len;y+=a*.62){const X=x+w*a*.4,Y=y+a*.62;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke();for(const k of[-1,1]){if(rnd()<.12)continue;const l=a*(.75+rnd()*.5)*(1-.45*y/S);q.save();q.translate(x,y);q.rotate(PI/2-k*(.55+rnd()*.5));q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(l*.5,-b,l,0);q.quadraticCurveTo(l*.5,b,0,0);q.fill();q.restore()}x=Math.max(8,Math.min(S-8,X));w+=(rnd()-.5)*.3}}q.globalCompositeOperation='source-atop';fill(q);q.globalCompositeOperation='source-over'};
 const paint=()=>{const crop=(q,x,y,w,h)=>q.drawImage(photo,x,y,w,h,0,0,S,S),tone=(q,c,m='multiply')=>{q.globalCompositeOperation='source-atop';const o=document.createElement('canvas');o.width=o.height=S;const p=o.getContext('2d');p.drawImage(q.canvas,0,0);p.globalCompositeOperation=m;p.fillStyle=c;p.fillRect(0,0,S,S);p.globalCompositeOperation='destination-in';p.drawImage(q.canvas,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,S,S);q.drawImage(o,0,0)},
  back=(q,c)=>{q.fillStyle=c;q.fillRect(0,0,S,S)};
  cell(0,q=>{bunch(q,190,17,9,q=>{back(q,'#668a2c');crop(q,1000,300,170,170)});tone(q,'#26330f','lighter')});
  cell(1,q=>{bunch(q,170,18,10,q=>{back(q,'#5f8229');crop(q,1000,620,150,150)});tone(q,'#26330f','lighter')});
  cell(2,q=>{twigs(q,13,19,7,q=>{back(q,'#7c9440');crop(q,420,345,100,200)});tone(q,'#1c2410','lighter')});
  cell(3,q=>{bunch(q,260,12,6,q=>{back(q,'#7c9440');crop(q,470,250,200,200)});tone(q,'#1c2410','lighter')});
  cell(4,q=>{bunch(q,150,20,13,q=>{back(q,'#557a2a');crop(q,1270,520,150,150)});tone(q,'#1d2a10','lighter')});
  cell(5,q=>{bunch(q,210,14,8,q=>{back(q,'#5b7a30');crop(q,1000,560,170,170)});tone(q,'#f4ffd8');tone(q,'#2a3a22','lighter')});
  cell(6,q=>{twigs(q,14,26,5,q=>{back(q,'#8aa06c');crop(q,420,345,100,200);q.fillStyle='#93a98a88';q.fillRect(0,0,S,S)})});
  cell(7,q=>{q.lineCap='round';const st=(x,y,X,Y,c,l)=>{q.strokeStyle=c;q.lineWidth=l;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke()};st(0,S/2,S*.92,S/2,'#4a3b2a',7);for(let i=0;i<900;i++){const u=rnd(),x=u*S*.93,r=S*.47*(1-u*.66),s=rnd()<.5?-1:1,y=S/2+s*rnd()*r;st(x,S/2+(y-S/2)*.45,x+12+rnd()*14,y+s*5,['#2a4a30','#365838','#4a6c42','#2f5138','#5b7c4a'][rnd()*5|0],3+rnd()*3)}});
  const bark=(i,x,y,w,h,c)=>cell(i,q=>{back(q,c);crop(q,x,y,w,h)});bark(8,1138,820,46,170,'#5b5148');bark(9,551,600,13,130,'#d8d6d0');
  cell(8,q=>{q.drawImage(g.canvas,0,2*S,S,S,0,0,S,S);tone(q,'#c9ccd8')});
  cell(10,q=>{back(q,'#e4e3de');for(let i=0;i<260;i++){q.fillStyle=['#cfcec844','#ffffff66','#a9a7a033'][i%3];q.fillRect(rnd()*S,rnd()*S,3+rnd()*9,8+rnd()*40)}});
  cell(11,q=>{const r=q.createLinearGradient(0,0,0,S);r.addColorStop(0,'#e0463a');r.addColorStop(.55,'#c8202a');r.addColorStop(1,'#8f1620');q.fillStyle=r;q.fillRect(0,0,S,S)});
  cell(12,q=>{const r=q.createLinearGradient(0,0,0,S);r.addColorStop(0,'#f0d95a');r.addColorStop(.6,'#d9c23f');r.addColorStop(1,'#a8952c');q.fillStyle=r;q.fillRect(0,0,S,S)});
  cell(13,q=>{bunch(q,320,15,5,q=>{back(q,'#4a7a24');crop(q,70,330,150,150)});tone(q,'#142008','lighter')});
  cell(14,q=>{back(q,'#2f4418');q.globalAlpha=.55;crop(q,1050,300,120,120);q.globalAlpha=1;tone(q,'#8f9a80')});
  sheet.needsUpdate=true};
 /* ---- the shape: everything goes into one mesh of unit height ---- */
 const model=(name)=>{const P=[],U=[],K=[],I=[],O=[];let nn=[0,0,0];const uv=(c,u,v)=>[(c%4+.012+u*.976)/4,1-((c>>2)+.012+(1-v)*.976)/4];
  const add=(p,c,u,v,k)=>{P.push(...p);U.push(...uv(c,u,v));K.push(k,k,k);O.push(...nn);return P.length/3-1};
  const tube=(pts,rad,sides,c,k=.95,reps=1)=>{let last=null;pts.forEach((p,j)=>{const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),x=new T.Vector3(1,.01,.02).cross(d).normalize(),z=d.clone().cross(x),row=[];for(let i=0;i<=sides;i++){const t=i/sides*TAU,cs=Math.cos(t),sn=Math.sin(t),n=x.clone().multiplyScalar(cs).addScaledVector(z,sn);row.push(add([p[0]+n.x*rad[j],p[1]+n.y*rad[j],p[2]+n.z*rad[j]],c,i/sides,(j*reps/(pts.length-1))%1.0001,k*(.8+.2*n.x+.12*n.y)))}if(last)for(let i=0;i<sides;i++)I.push(last[i],row[i],last[i+1],last[i+1],row[i],row[i+1]);last=row})};
  // a leaf card: middle, normal, size, cell, brightness; upright cards hang down
  const card=(c,n,s,ce,k,hang,sy=s)=>{const N=new T.Vector3(...n).normalize(),up=new T.Vector3(0,1,0),a=rnd()*TAU;let x=up.clone().cross(N);if(x.lengthSq()<.02)x.set(1,0,0);x.normalize();let y=N.clone().cross(x);if(!hang){const X=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));y.multiplyScalar(Math.cos(a)).addScaledVector(x,-Math.sin(a));x=X}
   const q=(u,v)=>add([c[0]+x.x*u*s+y.x*v*sy,c[1]+x.y*u*s+y.y*v*sy,c[2]+x.z*u*s+y.z*v*sy],ce,u*.5+.5,v*.5+.5,k*(1+v*(hang?.1:0)*y.y));nn=[N.x,N.y,N.z];const A=q(-1,-1),B=q(1,-1),C=q(-1,1),D=q(1,1);nn=[0,0,0];I.push(A,B,C,B,D,C)};
  const core=(c,r,ry,k)=>{const o=new T.IcosahedronGeometry(1,0).attributes.position;for(let i=0;i<o.count;i++){const y=o.getY(i);I.push(add([c[0]+o.getX(i)*r,c[1]+y*ry,c[2]+o.getZ(i)*r],14,.5+o.getX(i)*.4,.5+o.getZ(i)*.4,k*(.8+.3*y)))}};
  // a crown of several rounded heads; each head has a dark heart and leaves over it
  const crown=(heads,cy,ry,o)=>{for(const [x,y,z,r,q=.86] of heads){const n=Math.round(o.n*(r/.2)**1.4),inn=Math.round(n*.45);for(let i=0;i<n+inn;i++){const deep=i>=n,j=deep?i-n:i,m=deep?inn:n,v=1-2*(j+.5)/m,a=j*2.39996+x*9+(deep?1:0),s=Math.sqrt(1-v*v),d=[s*Math.cos(a),v,s*Math.sin(a)],f=deep?.25+rnd()*.3:.72+rnd()*.34,c=[x+d[0]*r*f,y+d[1]*r*q*f,z+d[2]*r*f];
    const up=Math.max(0,Math.min(1,(c[1]-cy)/ry*.5+.5)),k=(deep?.42+.16*up:.66+.3*(d[1]*.5+.5)+.24*up+.1*d[0])*(.86+rnd()*.28);
    card(c,[d[0]+(rnd()-.5)*o.t,d[1]*.8+.1+(rnd()-.5)*o.t,d[2]+(rnd()-.5)*o.t],o.s*(deep?1.15:.8+rnd()*.45),o.c[i%o.c.length],k,o.hang)}}};
  const limbs=(from,heads,r0,c,k)=>{for(const [x,y,z] of heads){const b=from+(y-from)*.28*rnd();tube([[0,b,0],[x*.45,b+(y-b)*.42,z*.45],[x*.86,b+(y-b)*.9,z*.86]],[r0*.62,r0*.42,r0*.16],4,c,k)}};
  if(name==='lipa'){const H=[[0,.82,0,.18,.95]];for(let i=0;i<5;i++){const a=i*TAU/5+rnd()*.5;H.push([Math.cos(a)*.17,.6+rnd()*.07,Math.sin(a)*.17,.175])}for(let i=0;i<5;i++){const a=i*TAU/5+.7+rnd()*.4;H.push([Math.cos(a)*.18,.37+rnd()*.05,Math.sin(a)*.18,.165])}
   tube([[0,0,0],[.004,.05,0],[.006,.2,.004],[0,.5,0],[0,.8,0]],[.034,.024,.021,.013,.004],7,8,1,2);limbs(.2,H.slice(1),.021,8,.8);crown(H,.58,.42,{n:FAST?12:18,s:.085,t:1.7,c:[0,1]})}
  if(name==='dub'){const H=[[.02,.79,.01,.2,.85]];for(let i=0;i<4;i++){const a=i*TAU/4+rnd()*.6;H.push([Math.cos(a)*.2,.64+rnd()*.06,Math.sin(a)*.2,.19])}for(let i=0;i<5;i++){const a=i*TAU/5+.5+rnd()*.5;H.push([Math.cos(a)*.27,.41+rnd()*.08,Math.sin(a)*.27,.16,.75])}
   tube([[0,0,0],[.01,.05,0],[.004,.22,.01],[-.02,.45,.01],[.02,.72,0]],[.05,.036,.031,.022,.006],8,8,.92,2);limbs(.22,H.slice(1),.034,8,.78);crown(H,.58,.42,{n:FAST?11:17,s:.092,t:1.7,c:[4,1,4]})}
  if(name==='bereza'){tube([[0,0,0],[.005,.06,0],[.012,.3,.004],[.004,.62,-.006],[0,.93,0]],[.02,.0145,.0125,.008,.002],7,9,1.08,3);
   const n=FAST?46:66;for(let i=0;i<n;i++){const t=(i+.5)/n,y=.27+t*.7,R=.2*Math.sin(Math.min(1,(1-t)*1.5+.12)*PI/2)*(t<.12?.6+t*3.3:1),a=i*2.39996,r=R*(.55+.45*rnd()),x=Math.cos(a)*r,z=Math.sin(a)*r;card([x,y-.03,z],[Math.cos(a)+(rnd()-.5)*.9,.12,Math.sin(a)+(rnd()-.5)*.9],.052*(.85+rnd()*.4),i%4===3?3:2,(.74+.34*t)*(.88+rnd()*.24)*(.8+.25*r/R),true,.095*(.8+rnd()*.4));
    if(i%5===0)tube([[0,y-.09,0],[x*.6,y-.02,z*.6],[x,y,z]],[.005,.0035,.0012],3,8,.8)}
   for(let i=0;i<(FAST?14:22);i++){const t=rnd(),a=rnd()*TAU,r=.09*(1-t*.7);card([Math.cos(a)*r,.36+t*.56,Math.sin(a)*r],[Math.cos(a),.5,Math.sin(a)],.07,3,.62+.2*t,false)}}
  if(name==='iva'){const H=[[0,.74,0,.2,.85]];for(let i=0;i<5;i++){const a=i*TAU/5+rnd()*.4;H.push([Math.cos(a)*.22,.6+rnd()*.08,Math.sin(a)*.22,.17])}
   tube([[0,0,0],[.02,.07,0],[.05,.24,.01],[.02,.5,0],[0,.72,0]],[.046,.034,.028,.018,.005],7,8,.95,2);tube([[.03,.12,0],[-.06,.3,.03],[-.14,.52,.05]],[.026,.02,.006],5,8,.9);limbs(.24,H.slice(1),.026,8,.8);crown(H,.6,.3,{n:FAST?7:11,s:.08,t:1.7,c:[6,5]});
   const n=FAST?46:70;for(let i=0;i<n;i++){const a=i*2.39996,r=.25+.13*rnd(),y=.3+rnd()*.34;card([Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(a)+(rnd()-.5)*.8,.1,Math.sin(a)+(rnd()-.5)*.8],.06,6,(.76+.4*(y-.3)/.34*.6)*(.88+rnd()*.24),true,.13*(.8+rnd()*.4))}}
  if(name==='tuya'){tube([[0,0,0],[0,.12,0]],[.02,.016],6,8,.9);for(let i=0;i<5;i++)core([0,.16+i*.17,0],.075*(i===4?.6:1),.12,.6);const n=FAST?60:90;for(let i=0;i<n;i++){const t=(i+.5)/n,y=.07+t*.9,R=.1*Math.sqrt(Math.max(.02,1-((t-.36)/.68)**2)),a=i*2.39996;card([Math.cos(a)*R,y,Math.sin(a)*R],[Math.cos(a),.25,Math.sin(a)],.05,13,(.7+.35*t)*(.88+rnd()*.24),true,.075)}}
  if(name==='el'){tube([[0,0,0],[0,.5,0],[0,.97,0]],[.018,.011,.002],6,8,.8,2);const W=FAST?13:17;for(let j=0;j<W;j++){const t=j/(W-1),y=.12+t*.83,L=.225*(1-t)**.9+.03,n=FAST?7:8;for(let i=0;i<n;i++){const a=i/n*TAU+j*2.4+rnd()*.35,len=L*(.82+rnd()*.32),c=Math.cos(a),s=Math.sin(a),row=[];for(const [u,dy,wd] of[[0,.035,.05],[.55,-.012,.42],[1,-.04,.16]]){const r=u*len,h=len*wd;for(const k of[-1,1])row.push(add([c*r-s*h*k,y+dy*(1-t*.5),s*r+c*h*k],7,u,.5+k*.5,(.5+.42*u+.22*t)*(.92+rnd()*.1)))}for(let k=0;k<4;k+=2)I.push(row[k],row[k+1],row[k+2],row[k+1],row[k+3],row[k+2])}}}
  // an apple tree: a short crooked trunk with a white foot, limbs from the height of a chest, a low wide crown and big apples
  if(name==='yablonya'){tube([[0,0,0],[.012,.1,.005],[.03,.2,.01]],[.05,.039,.037],8,10,1.05);tube([[.03,.2,.01],[.035,.27,0],[.01,.33,-.01]],[.0375,.036,.03],7,8,1);
   const H=[[0,.72,0,.24,.72]];for(let i=0;i<6;i++){const a=i*TAU/6+rnd()*.5;H.push([Math.cos(a)*(.34+rnd()*.05),.52+rnd()*.1,Math.sin(a)*(.34+rnd()*.05),.2+rnd()*.03,.75])}
   for(const [x,y,z] of H.slice(1)){const m=[x*.45+(rnd()-.5)*.08,.42+rnd()*.05,z*.45+(rnd()-.5)*.08];tube([[.02,.29,0],m,[x*.9,y*.95,z*.9]],[.027,.02,.007],5,8,.92)}
   crown(H,.56,.36,{n:FAST?10:15,s:.1,t:1.7,c:[5]});
   const n=FAST?26:44,o=new T.OctahedronGeometry(1,FAST?0:1).attributes.position;for(let i=0;i<n;i++){const h=H[i%H.length],a=i*2.39996,v=-.55+rnd()*1.1,s=Math.sqrt(1-v*v),q=1.05,c=[h[0]+Math.cos(a)*s*h[3]*q,h[1]+v*h[3]*h[4]*q-.012,h[2]+Math.sin(a)*s*h[3]*q],r=.021+rnd()*.006,ce=i%4===3?12:11;for(let j=0;j<o.count;j++)I.push(add([c[0]+o.getX(j)*r,c[1]+o.getY(j)*r,c[2]+o.getZ(j)*r],ce,.5,.5+o.getY(j)*.45,1.1))}
   for(let i=0;i<(FAST?5:9);i++){const a=rnd()*TAU,q=.2+rnd()*.4;for(let j=0;j<o.count;j++)I.push(add([Math.cos(a)*q+o.getX(j)*.022,.02+o.getY(j)*.02,Math.sin(a)*q+o.getZ(j)*.022],i%3?11:12,.5,.5+o.getY(j)*.4,.95))}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setAttribute('color',new T.Float32BufferAttribute(K,3));G.setAttribute('leaf',new T.Float32BufferAttribute(O,3));G.setIndex(I);return G};
 /* ---- materials ---- */
 const LIFT=`#ifdef RELIEF
if(relK.x>.5)tW.y+=relH(tO)-REFH;
#endif
`,noise='fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))',EDGE='4.',EYE='(-viewMatrix[3].xyz*mat3(viewMatrix))';   // three.js hands cameraPosition only to lit materials
 // world.js paints every card gold in autumn; bark and needles take their own colour back
 const KEEP=(f,when)=>f.replace('#include <alphatest_fragment>','vec3 tOwn=diffuseColor.rgb;\n#include <alphatest_fragment>').replace('#include <specularmap_fragment>',`if(${when})diffuseColor.rgb=tOwn;\n#include <specularmap_fragment>`);
 const nearMat=new T.MeshBasicMaterial({map:sheet,vertexColors:true,alphaTest:.42,side:T.DoubleSide,toneMapped:false,color:'#dfe6d2'});nearMat.userData.tree=true;
 const state=typeof WORLD!=='undefined'?WORLD.state:new Float32Array(4);
 nearMat.onBeforeCompile=s=>{s.uniforms.uNear=DEREVO.R;s.uniforms.uSeason={value:state};
  s.vertexShader='uniform vec4 uSeason;varying float vD,vE,vT;attribute vec3 leaf;\n'+s.vertexShader.replace('#include <project_vertex>',`vec3 tC=${EYE};vec2 tO=instanceMatrix[3].xz;vD=distance(tO,tC.xz);
float tCell=floor((1.-uv.y)*4.)*4.+floor(uv.x*4.);vT=uSeason.y>.5&&(tCell>6.5&&tCell<10.5||tCell>12.5&&tCell<13.5)?1.:0.;
#ifdef USE_INSTANCING_COLOR
if(tCell>7.5&&tCell<10.5)vColor.rgb*=dot(instanceColor,vec3(.3333))/max(instanceColor,vec3(.02));
#endif
if(uSeason.x>.5&&uv.y<.5&&uv.y>.25&&uv.x>.75||uSeason.x>.5&&uv.y<.25&&uv.x<.25)transformed*=0.;
vec4 tW=instanceMatrix*vec4(transformed,1.);vE=dot(leaf,leaf)<.1?1.:abs(dot(normalize(mat3(instanceMatrix)*leaf),normalize(tC-tW.xyz)));
${LIFT.replace('REFH','relK.y')}vec4 mvPosition=viewMatrix*tW;gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader='uniform float uNear;varying float vD,vE,vT;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
if(vE<.24)discard;
if(vD>uNear-${EDGE}&&(uNear-vD)/${EDGE}<${noise})discard;`);s.fragmentShader=KEEP(s.fragmentShader,'vT>.5')};
 const bakeMat=new T.MeshBasicMaterial({map:sheet,vertexColors:true,alphaTest:.42,side:T.DoubleSide,toneMapped:false,fog:false});
 bakeMat.onBeforeCompile=s=>{s.vertexShader='varying float vE;attribute vec3 leaf;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvE=dot(leaf,leaf)<.1?1.:abs(dot(leaf,vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z)));');s.fragmentShader='varying float vE;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vE<.24)discard;');s.fragmentShader=s.fragmentShader.replace(/}\s*$/,'gl_FragColor=vec4(sqrt(clamp(gl_FragColor.rgb,0.,1.)),1.);}')};
 const atlas=new T.WebGLRenderTarget(CELL*N,CELL*FULL,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true});atlas.texture.anisotropy=FAST?1:4;
 const quad=new T.PlaneGeometry(1,1);quad.translate(0,.5,0);
 // the turning picture: which two of the eight views are nearest, and how much of each
 const TURN=(dir,ref)=>`vec3 tO3=instanceMatrix[3].xyz;vec2 tO=tO3.xz,tD=${dir};float tL=length(tD);tD/=max(tL,.001);
float tA=(atan(tD.x,tD.y)-atan(-instanceMatrix[0].z,instanceMatrix[0].x))*${(N/TAU).toFixed(6)};tA=mod(tA+${N*4}.,${N}.);float tK=floor(tA);vMix=tA-tK;
vec2 tU=vec2(uv.x,uv.y);vA=vec2((tK+.004+tU.x*.992)/${N}.,(uRow+.004+tU.y*.992)/${FULL}.);vB=vec2((mod(tK+1.,${N}.)+.004+tU.x*.992)/${N}.,vA.y);vD=tL;
vec4 tW=vec4(tO3+vec3(tD.y,0.,-tD.x)*(position.x*uWide*length(instanceMatrix[0].xyz))+vec3(0.,position.y*${HI}*length(instanceMatrix[1].xyz),0.),1.);
${LIFT.replace('REFH',ref)}vec4 mvPosition=modelViewMatrix*tW;gl_Position=projectionMatrix*mvPosition;`;   // viewMatrix is not given to depth materials
 const HEAD='varying vec2 vA,vB;varying float vMix,vD;\n',SUN={value:new T.Vector2(.5,.8)};
 NAMES.forEach((name,row)=>{const m=new T.MeshBasicMaterial({map:atlas.texture,alphaTest:.45,toneMapped:false,color:'#dfe6d2',side:T.DoubleSide}),w={value:WD[name]},r={value:FULL-1-row};
  m.onBeforeCompile=s=>{s.uniforms.uNear=DEREVO.R;s.uniforms.uWide=w;s.uniforms.uRow=r;s.uniforms.uSeason={value:state};s.vertexShader='uniform float uWide,uRow;\n'+HEAD+s.vertexShader.replace('#include <project_vertex>',TURN('('+EYE+').xz-tO','relK.y'));
   s.fragmentShader='uniform float uNear;uniform vec4 uSeason;\n'+HEAD+s.fragmentShader.replace('#include <map_fragment>',`if(vD<uNear&&(uNear-vD)/${EDGE}>=${noise})discard;
vec4 tT=mix(texture2D(map,vA),texture2D(map,vB),vMix);tT.rgb*=tT.rgb;diffuseColor.rgb*=tT.rgb;diffuseColor.a*=tT.a;`);s.fragmentShader=KEEP(s.fragmentShader,`uSeason.y>.5&&fract(vA.y*${FULL}.)<${({lipa:.19,dub:.22,bereza:.17,iva:.15,yablonya:.22})[name]||'2.'}`)};
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:atlas.texture,alphaTest:.45,side:T.DoubleSide});
  d.onBeforeCompile=s=>{s.uniforms.uWide=w;s.uniforms.uRow=r;s.uniforms.uSun=SUN;s.vertexShader='uniform float uWide,uRow;uniform vec2 uSun;\n'+HEAD+s.vertexShader.replace('#include <project_vertex>',TURN('uSun','relS.x'));
   s.fragmentShader=HEAD+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.a*=mix(texture2D(map,vA),texture2D(map,vB),vMix).a;')};
  m.userData.depth=d;const k=DEREVO.kinds[name]={name,geo:model(name),far:m,row,n:0};DEREVO.mats.push(m)});
 DEREVO.mats.push(nearMat);DEREVO.nearMat=nearMat;
 /* ---- the pictures ---- */
 const bake=()=>{const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,0,.1,20),was=renderer.getRenderTarget(),col=renderer.getClearColor(new T.Color()),al=renderer.getClearAlpha(),ac=renderer.autoClear,on=REL.k[0],sh=renderer.shadowMap.needsUpdate;REL.k[0]=0;renderer.shadowMap.needsUpdate=false;
  renderer.setRenderTarget(atlas);renderer.setClearColor(new T.Color(.42,.5,.3),0);renderer.autoClear=false;atlas.scissorTest=false;atlas.viewport.set(0,0,CELL*N,CELL*FULL);renderer.clear();const gen=atlas.texture.generateMipmaps;atlas.texture.generateMipmaps=false;
  NAMES.forEach((name,row)=>{const o=new T.Mesh(DEREVO.kinds[name].geo,bakeMat);o.frustumCulled=false;sc.add(o);const w=WD[name]/2;cam.left=-w;cam.right=w;cam.top=HI;cam.bottom=0;cam.updateProjectionMatrix();
   for(let i=0;i<N;i++){const a=i/N*TAU;cam.position.set(Math.sin(a)*8,0,Math.cos(a)*8);cam.lookAt(0,0,0);cam.updateMatrixWorld();atlas.viewport.set(i*CELL,(FULL-1-row)*CELL,CELL,CELL);if(row===FULL-1&&i===N-1)atlas.texture.generateMipmaps=gen;renderer.setRenderTarget(atlas);renderer.render(sc,cam)}sc.remove(o)});
  renderer.setRenderTarget(was);renderer.setClearColor(col,al);renderer.autoClear=ac;REL.k[0]=on;renderer.shadowMap.needsUpdate=true};
 DEREVO.ready=ready.then(()=>{paint();bake()});DEREVO.atlas=atlas;DEREVO.sheet=sheet;
 /* ---- planting ---- */
 const G=16,hash=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)},white=new T.Color('#fff');
 DEREVO.plant=(put,name,x,z,h,col=null,sx=1)=>{const k=DEREVO.kinds[name];if(!k)return false;const q=hash(x,z),ry=q*TAU,w=h*sx*(.92+.16*(q*7%1));put(quad,k.far,x,0,z,w,h,w,ry,0,0,col||white);k.n++;DEREVO.count++;
  const i=Math.floor(x/G)*8192+Math.floor(z/G);(DEREVO.cells.get(i)||DEREVO.cells.set(i,[]).get(i)).push([k,x,z,w,h,ry,col||white]);return true};
 /* ---- the nearest ones ---- */
 const MAX=FAST?70:190,RAD=FAST?34:58,at=new T.Vector3(1e9,0,0),M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),V=new T.Vector3(),W=new T.Vector3();let live=false,scene=null;
 DEREVO.start=sc=>{scene=sc;live=true;sc.traverse(o=>{const d=o.isInstancedMesh&&o.material.userData?.depth;if(d){o.customDepthMaterial=d;o.castShadow=true;o.receiveShadow=false}});
  for(const n of NAMES){const k=DEREVO.kinds[n];if(!k.n)continue;const o=k.near=new T.InstancedMesh(k.geo,nearMat,MAX);o.setColorAt(0,white);o.count=0;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.userData.noCast=true;o.matrixAutoUpdate=false;o.name='derevo-'+n;sc.add(o)}};
 // trees which come and go together with a group (a race track): [x,y,z,height,kind]; they leave when the group leaves the scene
 DEREVO.grove=(g,list)=>{const by={},mine=[],M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);for(const a of list)(by[a[4]]??=[]).push(a);
  for(const n in by){const k=DEREVO.kinds[n],o=new T.InstancedMesh(quad.clone(),k.far,by[n].length);o.frustumCulled=false;o.userData.noCast=true;by[n].forEach(([x,y,z,h],i)=>{const q=hash(x,z),w=h*(.92+.16*(q*7%1)),ry=q*TAU;o.setMatrixAt(i,M.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(Y,ry),new T.Vector3(w,h,w)));o.setColorAt(i,white);const c=Math.floor(x/G)*8192+Math.floor(z/G),t=[k,x,z,w,h,ry,white,y];(DEREVO.cells.get(c)||DEREVO.cells.set(c,[]).get(c)).push(t);mine.push([c,t])});g.add(o)}
  at.set(1e9,0,0);g.addEventListener('removed',()=>{for(const [c,t] of mine){const l=DEREVO.cells.get(c),i=l?l.indexOf(t):-1;if(i>=0)l.splice(i,1)}mine.length=0;at.set(1e9,0,0)});return true};
 DEREVO.step=(camera,sc)=>{for(const o of DEREVO.summer)o.visible=!WORLD.frozen;if(!live)DEREVO.start(sc);if(WORLD.dir)SUN.value.set(WORLD.dir[0],WORLD.dir[2]);const p=camera.position;if(Math.hypot(p.x-at.x,p.z-at.z)<1.5)return;at.copy(p);
  const L=[],r=Math.ceil((RAD+2)/G),I=Math.floor(p.x/G),J=Math.floor(p.z/G);for(let i=I-r;i<=I+r;i++)for(let j=J-r;j<=J+r;j++){const c=DEREVO.cells.get(i*8192+j);if(c)for(const t of c){const d=Math.hypot(t[1]-p.x,t[2]-p.z);if(d<RAD+2)L.push([d,t])}}
  let R=RAD;if(L.length>MAX){L.sort((a,b)=>a[0]-b[0]);R=Math.min(RAD,L[MAX][0]-2);L.length=MAX}DEREVO.R.value=R;
  for(const n of NAMES){const o=DEREVO.kinds[n].near;if(o)o.count=0}
  for(const [,t] of L){const o=t[0].near;if(!o)continue;M.compose(V.set(t[1],t[7]||0,t[2]),Q.setFromAxisAngle(Y,t[5]),W.set(t[3],t[4],t[3]));o.setMatrixAt(o.count,M);o.setColorAt(o.count++,t[6])}
  for(const n of NAMES){const o=DEREVO.kinds[n].near;if(o){o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}}};
};
