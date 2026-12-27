// Small places of the campus and the settlement: the car park and the new school building by the McNeilus block, the parcel shop.
// Outlines: © OpenStreetMap contributors (ODbL). Called from north.js before the trees are planted.
const MESTA={school:[19.4,36.4,-120,-88],lot:[46.4,71,-137,-114.5]};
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
SHKOLA(e);
/* ---- the parcel shop: Komsomolsky proezd 12A ---- */
{const[a,b,c,d]=[[-346,-522],[-365,-522],[-365,-529],[-346,-529]].map(p=>conv(...p)),cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2,ry=Math.atan2(a[0]-d[0],a[1]-d[1]),w=19,dp=7,f=frame(cx,cz,ry);MESTA.pvz=[cx+Math.sin(ry)*7,cz+Math.cos(ry)*7];
 // the end to the highway: a glass door, a sign, parcels behind the window
 f(unit,plain,0,3.05,dp/2+.1,7.6,.86,.12,C('#4a2f63'));{const s=Math.sin(ry),k=Math.cos(ry);board('ПУНКТ ВЫДАЧИ',cx+s*(dp/2+.18),3.05,cz+k*(dp/2+.18),ry,6.8,.72,null,'#ffffff')}
 for(const s of[-1,1]){f(unit,plain,s*2.35,1.3,dp/2+.05,2.7,2.3,.1,C('#f1f0ec'));f(unit,glass,s*2.35,1.3,dp/2+.1,2.5,2.1,.04)}f(unit,plain,0,1.2,dp/2+.05,1.9,2.4,.1,C('#f1f0ec'));{const p=conv(-354,-512),q=[cx+Math.sin(ry)*(dp/2+1.9),cz+Math.cos(ry)*(dp/2+1.9)];ribbon([q,p],3.4,gravel,.028)}for(const s of[-1,1])f(unit,glass,s*.44,1.25,dp/2+.11,.78,2.1,.04);f(unit,concrete,0,.08,dp/2+1,3.4,.16,2);f(unit,plain,0,2.5,dp/2+.8,2.8,.08,1.5,C('#4a2f63'));
 for(let i=0;i<5;i++)f(unit,plain,4.6+(i%3)*.62,.3+((i/3)|0)*.5,dp/2+.5,.56,.48,.5,C(['#b98a55','#a97b48','#c39a66'][i%3]));solid(cx+Math.sin(ry)*(dp/2+.5)+Math.cos(ry)*5.2,cz+Math.cos(ry)*(dp/2+.5)-Math.sin(ry)*5.2,2,.6,ry,1)}
};
