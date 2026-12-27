/* ---------- the family dormitory «Красный дом», 2-й Рудневский проезд: three floors, the third under a steep roof ----------
   After the street panoramas and the satellite picture of August 2026; the west side is on no picture, its windows are a guess; where the door is, Kolya told.
   KRAS.own takes two houses of the settlement away (the dormitory and the red cottage south of it), KRAS.open keeps the common fences off. */
const KRAS={at:[246,-142],hut:[228.5,-184.4],door:null};
KRAS.own=([e,n])=>[KRAS.at,KRAS.hut].some(p=>Math.hypot(p[0]-e,p[1]-n)<3);
KRAS.open=(e,n)=>n>-212&&n<-112&&Math.abs(e-(251.5+(n+150)*.48))<10;
KRAS.build=v=>{
const{T,put,solid,board,frame,plain,ribbon,conv,geo,mats,houses,garden,gravel}=v,{unit,cyl,cone4,prism,spruceGeo,bushGeo}=geo,{concrete,glass,sheet,needles,trunk,bush,ao}=mats,C=s=>new T.Color(s);
const red=C('#7b3d38'),trim=C('#e9e6dc'),metal=sheet('#aeb6ba'),slate=sheet('#85888a'),grey=C('#7f8a90'),wood=C('#7d6a55'),dark=C('#4a3b30');
const [a0,b0]=conv(240,-155.4),[a1,b1]=conv(252,-128.6),l0=Math.hypot(a1-a0,b1-b0),ry=Math.atan2(b0-b1,a1-a0);   // frame x runs north along the street, z to the street
const spot=(o,u,w)=>{const c=Math.cos(ry),s=Math.sin(ry);return[o[0]+u*c+w*s,o[1]-u*s+w*c]};
// a window on a wall of frame f: side 'z' looks along z, 'x' along x, k is the direction
const win=(f,side,k,u,y,o,w,h)=>{const q=(d,m,s,W,H,c)=>side==='z'?f(unit,m,u+s,y,k*(o+d),W,H,.08,c):f(unit,m,k*(o+d),y,u+s,.08,H,W,c);q(.01,plain,0,w+.24,h+.24,trim);q(.05,glass,0,w,h,null);q(.08,plain,w*.14,.06,h,trim);q(.08,plain,w*.32,w*.36,.06,trim)};
const roof=(f,m,L,D,h,hi,c)=>{const t=Math.atan2(hi,D/2),len=Math.hypot(hi,D/2)+.6;for(const k of [-1,1])f(unit,m,0,h+hi/2-.08,k*(D/4+.14),L+.8,.12,len,c,0,k*t)};
/* ---- the dormitory ---- */
{const o=conv(...KRAS.at),f=frame(...o,ry),L=14.4,D=11.6,h=5.5,hi=4.3,E=D/2;
 f(unit,plain,0,h/2,0,L,h,D,red);f(prism,plain,0,h,0,L,hi,D,red);f(unit,concrete,0,.2,0,L+.1,.4,D+.1);f(unit,plain,-L/2-.02,2.75,0,.06,.07,D,C('#6e2a1f'));roof(f,metal,L,D,h,hi,null);f(unit,plain,0,h+hi+.02,0,L+.8,.1,.4,grey);
 // to the street: three windows above, three small ones close to the ground
 for(const [u,w] of [[-4.6,1.1],[-.2,1.3],[4.4,1.6]])win(f,'z',1,u,4,E,w,1.5);for(const u of [-4.6,.1,3.9])win(f,'z',1,u,1.45,E,1.05,1.15);
 // the south end: two, three and two under the ridge
 for(const w of [-3.9,-1,1.9])win(f,'x',-1,w,4,L/2,1.25,1.45);for(const w of [-.6,2.4])win(f,'x',-1,w,1.4,L/2,1,1.15);for(const w of [-1.9,.1])win(f,'x',-1,w,7,L/2,.95,1.3);
 for(const w of [-3.5,3.4])win(f,'x',1,w,4.3,L/2,1.2,1.4);win(f,'x',1,-2.4,6.7,L/2,.9,1.2);
 for(const u of [-4.8,-1.8,1.8,5.2])win(f,'z',-1,u,4,E,1.3,1.5);for(const u of [-4.8,-1.8,1.8,5.2])win(f,'z',-1,u,1.45,E,1.05,1.15);
 // a grey dormer on either slope
 for(const k of [-1,1]){const u=-.6,z=k*(E-1.5);f(unit,plain,u,h+1.35,z-k*1.1,3.3,2.1,2.9,grey);f(prism,plain,u,h+2.4,z-k*1.3,2.5,.45,3.5,grey,Math.PI/2);for(const s of [-1,1])f(unit,metal,u+s*.95,h+2.62,z-k*1.05,2,.08,3.7,null,0,0,-s*.24);
  f(unit,plain,u,h+1.5,z+k*.36,2.1,1.3,.08,trim);for(const s of [-.64,0,.64])f(unit,glass,u+s,h+1.5,z+k*.4,.54,1.1,.08)}
 // gutters and pipes, two chimneys, the plaque
 for(const k of [-1,1]){f(cyl,plain,0,h-.1,k*(E+.42),.16,L+.8,.16,grey,0,0,Math.PI/2);for(const s of [-1,1])f(cyl,plain,s*(L/2-.12),h/2-.1,k*(E+.14),.13,h-.2,.13,grey)}
 for(const w of [-.3,.3]){f(cyl,plain,L/2-1.3,h+hi+.5,w,.34,1.9,.34,grey);f(cone4,plain,L/2-1.3,h+hi+1.55,w,.5,.25,.5,grey)}f(unit,plain,-L/2-.05,3.1,4.6,.06,.4,.9,trim);
 // the outer stair of old wood at the north end: from the yard up to the door under the roof
 {const X=L/2,top=h+.05,n=18,run=5.6,w=1.1;f(unit,plain,X+.04,top+1.05,1,.08,2.1,1,dark);f(unit,plain,X+.7,top-.06,1,1.4,.1,w+.3,wood);for(let i=0;i<n;i++)f(unit,plain,X+1.4+run*(i+.5)/n,top*(1-(i+1)/(n+1)),1,.34,.06,w,wood);
  const len=Math.hypot(run,top),t=-Math.atan2(top,run);for(const s of [-1,1]){const z=1+s*w/2;f(unit,plain,X+1.4+run/2,top/2-.1,z,len,.24,.08,wood,0,0,t);f(unit,plain,X+1.4+run/2,top/2+.95,z,len,.08,.07,wood,0,0,t);for(const i of [0,.33,.66,1])f(unit,plain,X+1.4+run*i,top*(1-i)+.45,z,.08,1,.08,wood);f(unit,plain,X+.7,top+.95,z,1.4,.08,.07,wood);f(unit,plain,X+1.35,top/2,z,.13,top,.13,wood)}
  solid(...spot(o,X+3.5,1),7,w+.1,ry,top)}
 // the door is round the corner: along the yard past the west side and to the right, at the north end
 {const w=-3.5,X=L/2,q=(m,d,y,W,H,D2,c,dv=0,rz=0)=>f(unit,m,X+d,y,w+dv,D2,H,W,c,0,0,rz);q(plain,.04,1.35,1.25,2.3,.1,trim);q(plain,.09,1.3,1.02,2.1,.08,dark);q(concrete,.8,.12,2.2,.24,1.6,null);q(metal,.75,2.75,2.4,.08,1.7,null,0,-.16);for(const s of [-1,1])q(plain,1.45,1.35,.08,2.5,.08,grey,s*1.05);
  KRAS.door=[...spot(o,X+2.6,w),ry+Math.PI/2];q(plain,1.62,2.98,2.5,.5,.08,trim);board('КРАСНЫЙ ДОМ',...spot(o,X+1.69,w).flatMap((v,i)=>i?[2.98,v]:[v]),ry+Math.PI/2,2.3,.38,null,'#6e2a1f')}
 solid(...o,L+.1,D+.1,ry,h+hi);houses.push([...o,ry,L,D]);garden.push([...o,12]);
 ribbon([KRAS.door.slice(0,2),spot(o,L/2+4.6,-5.6),spot(o,L/2+3.4,-E-2.6),spot(o,L/2-3,-E-3.4),spot(o,-1,-E-3.4),conv(226,-150.5),conv(214.5,-156.5),[71.6,-121]],1.5,gravel,.028);for(const [e,n] of [[232,-147.5],[226,-150.5],[219,-154],[211,-158]])garden.push([...conv(e,n),3])}
/* ---- the red cottage with three white windows ---- */
{const o=conv(...KRAS.hut),f=frame(...o,ry),L=12.6,D=7.6,h=2.9,hi=2.7;f(unit,plain,0,h/2,0,L,h,D,C('#7e3a33'));f(prism,plain,0,h,0,L,hi,D,C('#7e3a33'));f(unit,concrete,0,.2,0,L+.1,.4,D+.1);roof(f,slate,L,D,h,hi,null);
 for(const k of [-1,1])for(const u of [-4.2,-.4,3.4])win(f,'z',k,u,1.65,D/2,1.15,1.35);for(const k of [-1,1])win(f,'x',k,0,3.9,L/2,1.1,.9);win(f,'x',-1,0,1.65,L/2,1.15,1.35);f(unit,plain,L/2+.04,1.2,1,.08,2.1,1,dark);f(unit,concrete,L/2+.7,.12,1,1.4,.24,1.8);f(unit,slate,L/2+.75,2.6,1,1.6,.08,2.2,null,0,0,-.18);for(const s of [-1,1])f(unit,plain,L/2+1.4,1.3,1+s*.95,.09,2.5,.09,C('#7e3a33'));
 solid(...o,L+.1,D+.1,ry,h+hi);houses.push([...o,ry,L,D]);garden.push([...o,10])}
/* ---- the children's ground between them: two wooden towers, a bridge, a yellow slide ---- */
{const o=conv(240,-162),f=frame(...o,ry),w=C('#8b7862');garden.push([...o,8]);
 for(const u of [-2.1,2.1]){for(const a of [-.75,.75])for(const b of [-.75,.75])f(unit,plain,u+a,1.6,b,.12,3.2,.12,w);f(unit,plain,u,1.35,0,1.7,.1,1.7,w);for(const k of [-1,1])f(unit,plain,u,3.35,k*.5,2.1,.07,1.2,C('#a09484'),0,k*.5);for(const y of [1.75,2.1])f(unit,plain,u,y,-.75,1.6,.12,.05,w);solid(...spot(o,u,0),1.7,1.7,ry,3.2)}
 f(unit,plain,0,1.35,0,2.6,.08,.9,w);for(const k of [-.45,.45])for(let i=0;i<7;i++)f(unit,plain,-1.2+i*.4,1.75,k,.09,.8,.05,w);solid(...spot(o,0,0),2.7,1,ry,2.1);
 f(unit,plain,-2.1,.75,1.95,.6,.07,2.7,C('#d9bd2e'),0,.5);for(const k of [-.32,.32])f(unit,plain,-2.1+k,.86,1.95,.05,.2,2.7,C('#d9bd2e'),0,.5);solid(...spot(o,-2.1,1.9),.8,2.2,ry,1.2);
 for(const k of [-.35,.35])f(unit,plain,2.1+k,.7,1.35,.08,1.8,.08,w,0,-.7);for(let i=0;i<5;i++)f(unit,plain,2.1,.2+i*.26,1.8-i*.21,.8,.06,.1,w);
 const s=spot(o,6.5,-3);for(const [x,z,h] of [[...conv(227,-171),11],[...conv(230,-168),9.5]]){put(cyl,trunk,x,h*.2,z,.32,h*.4,.32);put(spruceGeo,needles,x,0,z,h,h,h,x);solid(x,z,.6,.6,0,h*.3);garden.push([x,z,4])}{const [x,z]=conv(253.7,-146);put(cyl,trunk,x,.5,z,.1,1,.1);put(spruceGeo,needles,x,0,z,2.8,2.8,2.8,1);garden.push([x,z,2])}}
/* ---- the red fence along the street with silver points; an opening at the north corner ---- */
{const line=[[222.8,-208],[259,-132.6]].map(p=>conv(...p)),[x0,z0]=line[0],[x1,z1]=line[1],L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/3),l=L/n,a=Math.atan2(z0-z1,x1-x0),c=C('#95493a'),tip=C('#d5d8d9'),f=frame(x0,z0,a);
 for(let i=0;i<=n;i++){f(cyl,plain,i*l,.85,0,.15,1.7,.15,c);f(cone4,plain,i*l,1.79,0,.22,.2,.22,tip);if(i===n)break;for(const y of [.35,1.3])f(unit,plain,(i+.5)*l,y,0,l,.05,.05,c);for(let k=1;k<11;k++)f(unit,plain,i*l+k*l/11,.82+(k%2)*.08,0,.03,1.15+(k%2)*.16,.03,c)}
 solid((x0+x1)/2,(z0+z1)/2,L,.16,a,1.7);garden.push(...Array.from({length:14},(_,i)=>[x0+(x1-x0)*i/13,z0+(z1-z0)*i/13,2]))}
};
