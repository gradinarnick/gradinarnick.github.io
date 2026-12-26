// The look of a player's own car: spoiler, neon under the car, rims, tinted glass, stripes. It all stands in the name of the car:
// kind:colour~t<spoiler><neon><rims><tint><stripe><4 letters>, so every player sees the same car without any more letters.
(()=>{const T=THREE,K=CARS.K,TAG=/^t([0-5]{5})[a-z0-9]{4}$/;
const LOOK=CARS.LOOK={spoiler:['Без спойлера','Губа','Крыло'],neon:['Нет','#f4f7ff','#2f7bff','#2ee07a','#a04bff','#ff2a3c'],rims:['Обычные','#f2f3f4','#0d0e10','#c1121f','#1c4fd0','#8a7348'],tint:['Обычные','Затемнённые','Тёмные'],stripe:['Нет','#f4f4f2','#0f1012','#b3131f','#1b45b4','#aeb4ba']};
const WING=new Set(['trek','cross','comet','bull','krokha','bug','yellow','ronin','slide','rally','wedge','klaus']),NOSTRIPE=new Set(['klaus','trek','rod','cross','blue','loaf','van','bus']);
CARS.lookCan=(k,part)=>k==='blue'?part==='neon':part==='spoiler'?!WING.has(k)&&k!=='rod'&&k!=='pick':part==='stripe'?!NOSTRIPE.has(k):true;
CARS.lookOf=name=>TAG.exec(String(name).split('~')[1]||'')?.[1]||'';
const mesh=(P,N,C,I,f)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('fin',new T.Float32BufferAttribute(new Float32Array(P.length/3).fill(f),1));g.setIndex(I);return g};
const lin=hex=>new T.Color(hex).toArray();
// heights of the body from above, asked by a ray
const probes={},probe=k=>probes[k]??=(()=>{const body=new T.Mesh(CARS.full(k,true),new T.MeshBasicMaterial({side:T.DoubleSide})),pane=new T.Mesh(CARS.glass(k,true),body.material),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),at=new T.Vector3();
 return(x,z)=>{ray.set(at.set(x,4,z),down);const a=ray.intersectObject(body)[0],b=ray.intersectObject(pane)[0];return !a?null:{y:a.point.y,glass:!!b&&b.point.y>a.point.y-.01,flat:Math.abs(a.face.normal.y)}}})();
// two stripes over the bonnet, the roof and the boot; none on the glass
const lines={};function stripes(k,hex){const key=k+hex;if(lines[key])return lines[key];const at=probe(k),L=K[k].half-.03,P=[],N=[],C=[],I=[],c=lin(hex),n=Math.round(L*2/.05),X=[.085,.145,.205,.265];
 for(const s of [-1,1]){let was=-1,row0=null;for(let i=0;i<=n;i++){const z=-L+i*L*2/n,row=X.map(x=>at(s*x,z));if(row.some(q=>!q||q.glass||q.flat<.55)||Math.max(...row.map(q=>q.y))-Math.min(...row.map(q=>q.y))>.05||row0&&Math.abs(row[1].y-row0[1].y)>.055){was=-1;row0=null;continue}
   const b=P.length/3;row.forEach((q,j)=>{P.push(s*X[j],q.y+.007,z);const e=row0?(row0[j].y-q.y)/(L*2/n):0,l=Math.hypot(1,e);N.push(0,1/l,e/l);C.push(...c)});
   if(was>=0)for(let j=0;j<3;j++){const a=was+j,d=b+j;s>0?I.push(a,d,a+1,a+1,d,d+1):I.push(a,a+1,d,a+1,d+1,d)}was=b;row0=row}}
 return lines[key]=mesh(P,N,C,I,1)}
// a lip on the boot or over the rear window, or a wing on two legs
const wings={};function spoiler(k,v,hex){const key=k+v+hex;if(wings[key])return wings[key];const at=probe(k),L=K[k].half,H=[];for(let z=-L+.06;z<.6;z+=.04){const q=[-.21,-.03,.04,.23].map(x=>at(x,z)?.y??-1);H.push([z,Math.max(...q)])}   // some rays fall through a seam
 const top=Math.max(...H.map(q=>q[1])),deck=H.find(q=>q[0]>-L+.2)||H[0],high=deck[1]>1.18,[z,y]=high?H.find(q=>q[1]>top*.95):deck,wide=Math.min(1.5,(high?1.08:1.36)),P=[],N=[],C=[],I=[],F=[],paint=lin(hex),black=[.018,.02,.023];
 const put=(w,h,d,x,Y,Z,c,rx=0)=>{const g=new T.BoxGeometry(w,h,d);g.rotateX(rx);g.translate(x,Y,Z);const b=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<24;i++)C.push(...c);for(const i of g.index.array)I.push(b+i)};
 if(v===1)put(wide,.028,.20,0,y+(high?.012:.055),z-(high?.10:.02),paint,high?.05:.30);
 else{const up=high?.12:.25;put(wide+.1,.035,.27,0,y+up,z-.03,paint,.16);for(const s of [-1,1]){put(.025,.13,.31,s*(wide/2+.05),y+up-.015,z-.03,black);put(.03,up,.10,s*wide*.30,y+up/2-.005,z-.01,black,.1)}}
 return wings[key]=mesh(P,N,C,I,1)}
const rims={};function rim(shape,s,hex){return rims[shape+s+hex]??=(()=>{const g=CARS.wheel(shape,s),f=g.attributes.fin,c=g.attributes.color,q=lin(hex);for(let i=0;i<f.count;i++)if(f.getX(i)===3){const v=c.getX(i);if(v>.28&&v<.36)continue;c.setXYZ(i,...q)}return g})()}
const panes={},pane=(k,v)=>panes[(K[k]?.dark?1:0)+'-'+v]??=(()=>{const m=CARS.glassMat(k).clone();m.color.set('#0a0d10');m.opacity=v===1?.62:.88;return m})();
let glow=null;const lamps={},lamp=hex=>lamps[hex]??=(()=>{if(!glow){const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),im=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const d=Math.hypot(Math.max(0,Math.abs(x-31.5)-13),Math.max(0,Math.abs(y-63.5)-42)),v=255*Math.max(0,1-d/18)**2,i=(y*64+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);glow=new T.CanvasTexture(c)}
 return new T.MeshBasicMaterial({color:hex,alphaMap:glow,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})})();
let flat=null;
CARS.dress=(b,name)=>{const l=CARS.lookOf(name);if(!l)return;const k=b.spec.shape||'blue',hex=b.spec.color,[sp,ne,ri,ti,st]=[...l].map(Number),can=p=>CARS.lookCan(k,p),add=(g,cast)=>{const m=new T.Mesh(g,CARS.material());m.position.y=-.016;m.castShadow=!!cast;m.receiveShadow=true;b.shell.add(m)},own=CARS.tint(k,hex);
 if(st&&can('stripe')&&LOOK.stripe[st])add(stripes(k,LOOK.stripe[st]));
 if(sp&&can('spoiler')&&LOOK.spoiler[sp])add(spoiler(k,sp,own),true);
 if(ri&&can('rims')&&LOOK.rims[ri])b.wheels.forEach((w,i)=>{const m=w.wheel.children[0];if(m?.isMesh)m.geometry=rim(k,i%2?1:-1,LOOK.rims[ri])});
 if(ti&&can('tint')&&LOOK.tint[ti])b.shell.traverse(m=>{if(m.isMesh&&m.material===CARS.glassMat(k))m.material=pane(k,ti)});
 if(ne&&LOOK.neon[ne]){const m=new T.Mesh(flat??=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),lamp(LOOK.neon[ne]));m.scale.set(3.5,1,b.spec.half*2+1.9);m.position.y=-.012;m.renderOrder=2;m.userData.noCast=true;b.root.add(m)}};
})();
