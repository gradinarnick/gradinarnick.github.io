// Small places of the campus and the settlement: the car park and the new school building by the McNeilus block, the parcel shop.
// Outlines: © OpenStreetMap contributors (ODbL). Called from north.js before the trees are planted.
const MESTA={school:[20.5,37,-115,-98],lot:[46.4,71,-137,-114.5]};
MESTA.place=conv=>{const a=conv(-354,-514.5);MESTA.gap=a};MESTA.open=(x,z)=>Math.hypot(x-MESTA.gap[0],z-MESTA.gap[1])<9;   // no fence before the parcel shop
MESTA.build=e=>{
const{T,put,solid,board,own,frame,plain,asphalt,ribbon,conv,geo,mats,auto,rand,gravel}=e,{unit,plane,cyl,blob,prism}=geo,{masonry,concrete,curb,glass}=mats,C=s=>new T.Color(s);
const B=(m,x,y,z,w,h,d,c=null,ry=0,rx=0,rz=0)=>put(unit,m,x,y,z,w,h,d,ry,rx,rz,c&&C(c)),P=(x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>B(plain,x,y,z,w,h,d,c,ry,rx,rz),S=(x0,x1,z0,z1,h)=>solid((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0,h);
const flat=(m,x0,x1,z0,z1,y)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);own(g,m,(x0+x1)/2,(z0+z1)/2)};
/* ---- the new car park: ten metres beyond the door, on the right ---- */
{const[x0,x1,z0,z1]=MESTA.lot,w='#e2dfd6';flat(asphalt,x0,x1,z0,z1,.043);flat(asphalt,44.4,x0+.02,-128.8,-122.8,.0435);
 for(const[a,b,c,d]of[[x0,x1,z0-.12,z0],[x0,x1,z1,z1+.12],[x1,x1+.12,z0,z1],[x0-.12,x0,z0,-128.8],[x0-.12,x0,-122.8,z1]])B(curb,(a+b)/2,.08,(c+d)/2,b-a+.1,.16,d-c+.1);
 for(let i=0;i<=8;i++){const x=x0+1.2+i*2.75;for(const[a,b]of[[z0,z0+5],[z1-5,z1]])P(x,.056,(a+b)/2,.11,.012,b-a,w)}
 for(const[i,k,s]of[[0,0,0],[1,2,0],[3,1,0],[4,4,0],[6,3,0],[1,0,1],[2,1,1],[5,2,1],[7,3,1]])auto(['sedan','wagon','jeep','sedan','van'][k],x0+2.6+i*2.75,s?z1-2.6:z0+2.6,s?0:Math.PI);
 for(const x of[x0+6,x1-5]){put(cyl,plain,x,3,-125.8,.13,6,.13,0,0,0,C('#5f666b'));for(const s of[-1,1]){P(x,5.95,-125.8+s*.6,.1,.08,1.2,'#5f666b');put(unit,e.lamp,x,5.9,-125.8+s*1.1,.24,.06,.6)}B(concrete,x,.2,-125.8,.7,.4,.7);S(x-.4,x+.4,-126.2,-125.4,2)}
 const X=45.2,Z=-120.4;put(cyl,plain,X,1.4,Z,.07,2.8,.07,0,0,0,C('#8b8f92'));for(const a of[0,Math.PI])board('P',X+Math.sin(a)*.05,2.5,Z+Math.cos(a)*.05,a,.72,.72,'#2a5fa8');S(X-.1,X+.1,Z-.1,Z+.1,2.5)}
/* ---- the new building of the school, half built: a frame of concrete, brick up to the second floor, scaffolding ---- */
{const[x0,x1,z0,z1]=MESTA.school,W=x1-x0,D=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,FL=3.3,brick=masonry('#a8553f','#c9b9a4',.3),wood='#c99a5c';
 B(concrete,cx,.35,cz,W+.4,.7,D+.4);for(let l=1;l<=3;l++)B(concrete,cx,.7+l*FL-.12,cz,W,.24,l===3?D*.62:D);S(x0-.2,x1+.2,z0-.2,z1+.2,11);
 const nx=5,nz=5;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+.3+i*(W-.6)/(nx-1),z=z0+.3+j*(D-.6)/(nz-1),in3=Math.abs(z-cz)<D*.31;const h=in3?3*FL+1.1:2*FL+1.3;B(concrete,x,.7+h/2,z,.38,h,.38);for(const[a,b]of[[-.1,-.1],[.1,.1],[-.1,.1],[.1,-.1]])P(x+a,.7+h+.35,z+b,.025,.7,.025,'#7d4a36')}
 // walls: piers between the openings; the second floor is unfinished on the side of the lane
 const wall=(ax,az,bx,bz,l,cut)=>{const L=Math.hypot(bx-ax,bz-az),ry=Math.atan2(-(bz-az),bx-ax),n=Math.round(L/4),q=frame((ax+bx)/2,(az+bz)/2,ry),y=.7+l*FL;for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n,w=L/n,h=cut?[3.06,2.2,1.3,.7][i%4]:3.06;if(h<1){q(unit,brick,u,y+h/2,0,w,h,.3);continue}q(unit,brick,u-w*.36,y+h/2,0,w*.28,h,.3);q(unit,brick,u+w*.36,y+h/2,0,w*.28,h,.3);q(unit,brick,u,y+.42,0,w*.44,.84,.3);if(h>2.9){q(unit,brick,u,y+2.75,0,w*.44,.62,.3);q(unit,concrete,u,y+2.4,0,w*.56,.14,.34);if(l===0)q(unit,glass,u,y+1.6,-.02,w*.44,1.5,.08),q(unit,plain,u,y+1.6,.03,.07,1.5,.06,C('#f1f0ec'))}}};
 for(const l of[0,1]){wall(x0,z1,x1,z1,l,false);wall(x1,z0,x0,z0,l,l===1);wall(x1,z1,x1,z0,l,l===1);wall(x0,z0,x0,z1,l,false)}
 // scaffolding on the side of the lane
 for(let i=0;i<=5;i++){const z=z0+.6+i*(D-1.2)/5;for(const x of[x1+.5,x1+1.5]){put(cyl,plain,x,4.4,z,.06,8.8,.06,0,0,0,C('#5b7f99'))}for(let k=1;k<=4;k++)P(x1+1,k*2,z,1.1,.05,.05,'#5b7f99')}for(let k=1;k<=4;k++){for(const x of[x1+.5,x1+1.5])P(x,k*2+.9,cz,.045,.045,D-1.2,'#5b7f99');P(x1+1,k*2+.05,cz,.95,.06,D-1.4,wood)}S(x1+.4,x1+1.6,z0+.5,z1-.5,2.2);
 // the fence, the gate and the board with the name
 const F=[x0-6,x1+1.75,z0-6,z1+9],blue=mats.sheet('#5f86ad'),fence=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),along=Math.abs(az-bz)<.1,x=(ax+bx)/2,z=(az+bz)/2;B(blue,x,1.1,z,along?L:.06,2,along?.06:L);S(x-(along?L/2:.12),x+(along?L/2:.12),z-(along?.12:L/2),z+(along?.12:L/2),2);for(let i=0;i<=L/2.6;i++){const t=i*2.6/L;P(ax+(bx-ax)*t,1.15,az+(bz-az)*t,.09,2.3,.09,'#4a5258')}};
 const[fx0,fx1,fz0,fz1]=F;fence(fx0,fz0,fx1,fz0);fence(fx0,fz0,fx0,fz1);fence(fx0,fz1,fx1,fz1);fence(fx1,fz0,fx1,z0+.4);fence(fx1,z1-.4,fx1,z1+2);fence(fx1,z1+6.6,fx1,fz1);for(const s of[0,1]){const z=z1+2+s*4.6;P(fx1-.05,1.25,z,.16,2.5,.16,'#4a5258');const a=s?.9:-.9;const g=frame(fx1-1,z+(s?.75:-.75)*1,0);P(fx1-1,1.1,z+(s?.8:-.8),.05,1.9,2.2,'#5f86ad',a)}
 board('СТРОИТСЯ НОВЫЙ КОРПУС ШКОЛЫ',fx1+.09,1.45,z1+7.9,Math.PI/2,2.5,.5,'#f2efe6','#23405e');
 // the yard of the builders
 flat(gravel,fx0+.1,fx1-.1,fz0+.1,fz1-.1,.03);const yz=z1+4.6;
 P(fx0+3.2,1.35,yz,5.2,2.5,2.4,'#d9d6c8');P(fx0+3.2,2.65,yz,5.4,.12,2.6,'#6b7479');P(fx0+4.6,1.15,yz-1.22,.8,1.9,.06,'#5b4636');B(glass,fx0+2.3,1.6,yz-1.22,1.2,.8,.06);S(fx0+.6,fx0+5.8,yz-1.2,yz+1.2,2.6);
 put(blob,plain,fx0+9.4,.1,yz+1.6,3.4,1.7,3,0,0,0,C('#cdb383'));S(fx0+8,fx0+10.8,yz+.4,yz+2.8,.7);
 for(let q=0;q<3;q++){const x=fx0+12.4+q*1.6,z=yz+2.4;P(x,.07,z,1.2,.14,1.2,'#a07b4a');for(let i=0;i<4;i++)P(x,.26+i*.24,z,1.1,.22,1.1,q===2?'#c9c7bf':['#a5533a','#99492f'][i%2]);S(x-.6,x+.6,z-.6,z+.6,1.2)}
 {const x=fx0+8.8,z=yz-1.8;put(blob,plain,x,1.05,z,1,1.1,1,0,.6,0,C('#c9862f'.replace('c9862f','3f6f8f')));for(const s of[-1,1])P(x+s*.55,.6,z,.07,1.2,.07,'#3a4046');P(x,.35,z+.6,1.2,.07,.07,'#3a4046');S(x-.6,x+.6,z-.6,z+.6,1.3)}
 for(let i=0;i<6;i++)for(let k=0;k<4;k++)P(fx0+2.6,.1+k*.11,z0-4.6+i*.26,5,.07,.2,wood);S(fx0+.1,fx0+5.1,z0-5,z0-3.1,.6)}
/* ---- the parcel shop: Komsomolsky proezd 12A ---- */
{const[a,b,c,d]=[[-346,-522],[-365,-522],[-365,-529],[-346,-529]].map(p=>conv(...p)),cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2,ry=Math.atan2(a[0]-d[0],a[1]-d[1]),w=19,dp=7,f=frame(cx,cz,ry);MESTA.pvz=[cx+Math.sin(ry)*7,cz+Math.cos(ry)*7];
 // the end to the highway: a glass door, a sign, parcels behind the window
 f(unit,plain,0,3.05,dp/2+.1,7.6,.86,.12,C('#4a2f63'));{const s=Math.sin(ry),k=Math.cos(ry);board('ПУНКТ ВЫДАЧИ',cx+s*(dp/2+.18),3.05,cz+k*(dp/2+.18),ry,6.8,.72,null,'#ffffff')}
 for(const s of[-1,1]){f(unit,plain,s*2.35,1.3,dp/2+.05,2.7,2.3,.1,C('#f1f0ec'));f(unit,glass,s*2.35,1.3,dp/2+.1,2.5,2.1,.04)}f(unit,plain,0,1.2,dp/2+.05,1.9,2.4,.1,C('#f1f0ec'));{const p=conv(-354,-512),q=[cx+Math.sin(ry)*(dp/2+1.9),cz+Math.cos(ry)*(dp/2+1.9)];ribbon([q,p],3.4,gravel,.028)}for(const s of[-1,1])f(unit,glass,s*.44,1.25,dp/2+.11,.78,2.1,.04);f(unit,concrete,0,.08,dp/2+1,3.4,.16,2);f(unit,plain,0,2.5,dp/2+.8,2.8,.08,1.5,C('#4a2f63'));
 for(let i=0;i<5;i++)f(unit,plain,4.6+(i%3)*.62,.3+((i/3)|0)*.5,dp/2+.5,.56,.48,.5,C(['#b98a55','#a97b48','#c39a66'][i%3]));solid(cx+Math.sin(ry)*(dp/2+.5)+Math.cos(ry)*5.2,cz+Math.cos(ry)*(dp/2+.5)-Math.sin(ry)*5.2,2,.6,ry,1)}
};
