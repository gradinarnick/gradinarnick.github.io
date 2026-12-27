/* ---------- the district hospital on Sadovaya street: three wings round a yard with firs and the old block behind ----------
   Places, sizes and roofs after the map and the satellite; the street panoramas do not reach it, so the walls are a guess until there is a photograph.
   BOLNICA.big are numbers of its houses in TOWN.big (built here instead of the plain blocks), BOLNICA.at is the place before the entrance. */
const BOLNICA={big:new Set([120,121,124,126]),at:[-228,646.5],clear:[[-229,644,17],[-245,631,11],[-212,661,11],[-256,684,9],[-243,618,7]]};
BOLNICA.build=e=>{
const {T,put,solid,board,frame,plain,asphalt,ribbon,conv,rand,gravel,auto,garden,geo,mats,fir,turn}=e,{unit,cyl,prism}=geo,{glass,concrete,sheet,surfaced,masonry}=mats,C=s=>new T.Color(s);
const wall=surfaced(256,(g,w)=>{g.fillStyle='#f2f0e8';g.fillRect(0,0,w,w);for(let i=0;i<4200;i++){g.fillStyle=['#d2cdbf44','#ffffff66','#aaa59622'][i%3];g.fillRect(rand()*w,rand()*w,1+rand()*2,1+rand()*2)}},4),roofM=sheet('#f2f2f0'),white=C('#f3f3ef'),base=C('#8b8b86'),grey=C('#8d9499'),blue='#2b5c8a';
// a roof with four slopes, own geometry for each length
const hipOf=(l,d,h)=>{const P=[],U=[],N=[],a=l/2,b=d/2,r=Math.max(.01,a-b),tri=(...p)=>{const [q,s,t]=p,n=new T.Vector3(s[0]-q[0],s[1]-q[1],s[2]-q[2]).cross(new T.Vector3(t[0]-q[0],t[1]-q[1],t[2]-q[2])).normalize();for(const v of p){P.push(...v);N.push(n.x,n.y,n.z);U.push((Math.abs(n.x)>.3?v[2]:v[0])*.35,v[1]*.6)}};
 const A=[-a,0,b],B=[a,0,b],D=[a,0,-b],E=[-a,0,-b],F=[-r,h,0],G=[r,h,0];tri(A,B,G);tri(A,G,F);tri(D,E,F);tri(D,F,G);tri(B,D,G);tri(E,A,F);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g};
const wing=(e0,n0,l,d,a,col,o={})=>{const [x,z]=conv(e0,n0),ry=turn+a,f=frame(x,z,ry),H=6.9,c=Math.cos(ry),s=Math.sin(ry),W=(u,v)=>[x+u*c+v*s,z-u*s+v*c],B=(m,u,y,v,w,h,t,q=null,r=0,rx=0,rz=0)=>f(unit,m,u,y,v,w,h,t,q,r,rx,rz);
 B(wall,0,H/2,0,l,H,d,C(o.wall||'#eae5d6'));B(plain,0,.35,0,l+.16,.7,d+.16,base);B(plain,0,3.55,0,l+.08,.12,d+.08,white);solid(x,z,l,d,ry,H+2);
 if(o.flat){B(concrete,0,H+.2,0,l+.3,.4,d+.3);B(plain,0,H+.42,0,l-.5,.06,d-.5,C('#70746c'))}else if(o.gable){f(prism,wall,0,H,0,l,3.4,d,C(o.wall||'#eae5d6'));const t=Math.atan2(3.4,d/2),q=Math.hypot(3.4,d/2)+.7;for(const k of[-1,1])B(roofM,0,H+1.62,k*(d/4+.2),l+1,.12,q,C(col),0,k*t)}else{B(plain,0,H+.04,0,l+1.1,.16,d+1.1,white);f(hipOf(l+1.2,d+1.2,3.1),roofM,0,H+.12,0,1,1,1,C(col))}
 // windows on both long sides, none where the entrance or another wing is
 const n=Math.round(l/3.2),win=(u,y,v,k,w=1.5,h=1.7)=>{B(plain,u,y,v+k*.02,w+.2,h+.2,.1,white);B(glass,u,y,v+k*.05,w,h,.1);B(plain,u+w*.16,y,v+k*.11,.06,h,.03,white);B(plain,u,y-h/2-.12,v+k*.12,w+.3,.06,.24,grey)};
 for(const k of[-1,1])for(let i=0;i<n;i++){const u=(i-(n-1)/2)*l/n;for(const y of[2.05,5.4]){if(o.skip?.(u,k,y))continue;win(u,y,k*d/2,k)}}
 for(const k of[-1,1])for(const y of[2.05,5.4])for(const v of[-d/4,d/4]){if(o.end?.(k))continue;const u=k*l/2;B(plain,u+k*.02,y,v,.1,1.9,1.7,white);B(glass,u+k*.05,y,v,.1,1.7,1.5);B(plain,u+k*.11,y,v+.24,.03,1.7,.06,white)}
 return{B,W,ry,f,l,d,H}};
const text=(b,t,u,y,v,w,h,bg,fg,r=0)=>{const q=b.W(u,v);board(t,q[0],y,q[1],b.ry+r,w,h,bg,fg)};
const cross=(b,u,y,v,s)=>{b.B(plain,u,y,v,s*1.5,s*1.5,.1,C(blue));b.B(plain,u,y,v+.07,s,.32*s,.06,white);b.B(plain,u,y,v+.07,.32*s,s,.06,white)};
// the porch: steps, a roof on two posts, double doors, a slope with a rail
const porch=(b,u,v,w)=>{b.B(concrete,u,.15,v+1.7,w,.3,3.4);b.B(concrete,u,.07,v+3.6,w,.14,.6);b.B(plain,u,3.25,v+1.7,w+.5,.24,3.8,white);b.B(plain,u,3.25,v+3.62,w+.54,.62,.06,C(blue));for(const s of[-1,1])b.f(cyl,plain,u+s*(w/2-.3),1.7,v+3.1,.22,3,.22,white);b.B(plain,u,1.6,v+.04,2.6,2.7,.12,white);b.B(glass,u,1.6,v+.1,2.3,2.5,.08);for(const s of[-1,0,1])b.B(plain,u+s*1.12,1.6,v+.16,.09,2.5,.05,grey);b.B(plain,u,1.3,v+.18,2.2,.07,.07,grey);
 b.B(concrete,u+w/2+2.6,.13,v+2.6,5.4,.12,1.4,null,0,0,-.05);for(let i=0;i<4;i++)b.B(plain,u+w/2+.4+i*1.5,.65,v+3.35,.06,1,.06,grey);b.B(plain,u+w/2+2.6,1.12,v+3.35,5,.06,.06,grey,0,0,-.05);const q=b.W(u,v+1.7);void q};
/* the polyclinic towards the street */
const P=wing(-235.4,663,82,13.4,.716,'#47827e',{skip:(u,k,y)=>k>0&&Math.abs(u+3)<4&&y<3||k<0&&(u>28||u<-26),end:k=>false});
porch(P,-3,6.7,6.4);text(P,'ЗАОКСКАЯ БОЛЬНИЦА',-3,7.35,7.55,11,.9,blue,'#ffffff');text(P,'ПОЛИКЛИНИКА',-3,3.25,10.37,4.4,.46,null,'#ffffff');cross(P,-9.6,7.35,7.5,.8);
wing(-216.3,695.3,12,10,.716,'#47827e',{skip:(u,k)=>k>0});
/* the flat part between the wings: the way into the wards; the wing of the ambulance */
const M=wing(-277,658.7,24,15.9,-.844,'',{flat:1,end:()=>true,skip:(u,k,y)=>k>0&&Math.abs(u+3)<3&&y<3});porch(M,-3,7.95,4.6);text(M,'СТАЦИОНАР',-3,3.25,11.62,3.4,.46,null,'#ffffff');
const A=wing(-310,699,51.7,13.4,-.854,'#356069',{end:k=>k>0,skip:(u,k,y)=>k>0&&u>8&&u<17&&y<3});for(const u of[10,14.8]){A.B(plain,u,1.6,6.74,3.9,3.1,.12,white);A.B(plain,u,1.55,6.8,3.5,2.9,.1,C('#c9ced1'));for(let i=0;i<4;i++)A.B(plain,u,.55+i*.68,6.87,3.4,.05,.04,grey)}text(A,'СКОРАЯ ПОМОЩЬ',12.4,3.62,6.8,6.4,.55,blue,'#ffffff');
/* the old block 23A under grey slate */
wing(-284.3,743.5,48,14,.7,'#8b9088',{gable:1,wall:'#d9d2c0'});
/* the yard and the ways */
const L=(p,w,m=asphalt,y=.045)=>ribbon(p.map(q=>conv(...q)),w,m,y),q=(b,u,v)=>{const [x,z]=b.W(u,v),i=e.inv(x,z);return i};
L([q(P,-38,14.6),q(P,30,14.6)],6,asphalt,.043);L([[-251,636],[-240,607]],3.4,asphalt,.042);L([q(M,-12,13.5),q(M,9,13.5)],7,asphalt,.043);L([[-250,607],[-262,621],q(M,9,17.6),q(M,-14,17.6),q(A,16,-10),q(A,-28,-10)],2.2,gravel,.04);L([q(M,-3,17),q(M,-3,18.5)],3,gravel,.04);L([q(A,-22,11.5),q(A,24,11.5)],6,asphalt,.041);L([q(A,20,11.5),[-262,668],[-240,686],[-223,706]],4,asphalt,.04);
for(const [u,k] of[[-22,'van'],[-26.5,'sedan'],[12,'wagon'],[17,'sedan']]){const w=P.W(u,16);auto(k,w[0],w[1],P.ry)}{const w=A.W(12,13);auto('van',w[0],w[1],A.ry+Math.PI/2)}
const seat=(b,u,v,r)=>{const [x,z]=b.W(u,v),g=frame(x,z,b.ry+r);for(let i=0;i<3;i++)g(unit,plain,0,.46,-.14+i*.14,1.8,.05,.11,C('#7a5a3e'));for(let i=0;i<2;i++)g(unit,plain,0,.72+i*.17,-.27,1.8,.12,.04,C('#7a5a3e'));for(const s of[-1,1])g(unit,plain,s*.7,.24,-.05,.07,.48,.42,C('#33383b'));solid(x,z,1.8,.5,b.ry+r,.9);LAVKI.add(x,z,b.ry+r)};
seat(P,-9.5,9,0);seat(P,5.5,12,0);seat(P,-14,9,0);
for(const [e0,n0,h] of[[-262,690,12],[-270,702,14],[-255,700,11],[-248,712,13],[-262,714,12],[-276,716,10],[-240,700,12]]){const [x,z]=conv(e0,n0);fir(x,z,h)}
/* a sign at the turn from the highway and one at the street */
for(const [e0,n0,r,t] of[[-58,652,-.3,'БОЛЬНИЦА 200 м'],[-234,612,.2,'БОЛЬНИЦА']]){const [x,z]=conv(e0,n0),g=frame(x,z,turn+r);for(const s of[-1,1])g(cyl,plain,s*.95,1.2,-.05,.08,2.4,.08,grey);g(unit,plain,0,2.1,-.02,2.6,.62,.05,C(blue));board(t,x+Math.sin(turn+r)*.03,2.1,z+Math.cos(turn+r)*.03,turn+r,2.5,.5,blue,'#ffffff');board(t,x-Math.sin(turn+r)*.07,2.1,z-Math.cos(turn+r)*.07,turn+r+Math.PI,2.5,.5,blue,'#ffffff');solid(x,z,2.1,.2,turn+r,2.4)}
};
