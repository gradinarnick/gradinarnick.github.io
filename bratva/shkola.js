/* ---------- the new building of the school across the lane from the car park: three floors, the third under a pitched roof ----------
   After the street panoramas of August 2026: walls of grey blocks, a brick belt, windows already in, two pointed gables to the lane,
   a dark metal roof, a concrete porch on posts, a paved yard with what the builders left. MESTA.school is its rectangle. */
const SHKOLA=e=>{
const{T,put,solid,frame,plain,board,own,geo,mats,garden}=e,{unit,prism,cyl,cone4}=geo,{masonry,glass,concrete,sheet}=mats,C=s=>new T.Color(s),[x0,x1,z0,z1]=MESTA.school,L=z1-z0,D=x1-x0,cx=(x0+x1)/2,cz=(z0+z1)/2,F=3.45,H=.5+2*F,HI=6.2;
const f=frame(cx,cz,Math.PI/2),block=masonry('#c3c2bc','#96958f',.35),rough=masonry('#a9a7a0','#85837c',.5),brick=masonry('#96523f','#b9aa98',.3),roof=sheet('#4b5054'),wht=C('#eef0ee'),raw=C('#a98254'),dark=C('#3a3e42');   // x runs up the lane, z to the lane
const B=(m,u,y,v,w,h,d,c=null,a=0,rx=0,rz=0)=>f(unit,m,u,y,v,w,h,d,c,a,rx,rz);
B(concrete,0,.25,0,L+.3,.5,D+.3);B(rough,0,.5+F/2,0,L,F,D);B(brick,0,.5+F,0,L+.06,.26,D+.06);B(block,0,.5+F*1.5,0,L-.1,F,D-.1);f(prism,block,0,H,0,L-.1,HI,D-.1);
// the roof: two slopes with a wide overhang on bare beams
{const t=Math.atan2(HI,D/2),len=Math.hypot(HI,D/2)+1;for(const s of [-1,1]){B(roof,0,H+HI/2-.22,s*(D/4+.3),L+1.4,.14,len,null,0,s*t);for(let i=0;i<=20;i++)B(plain,-L/2+i*L/20,H-.18,s*(D/2+.3),.14,.2,.9,raw)}B(plain,0,H+HI+.1,0,L+1.4,.14,.5,dark);for(const s of [-1,1])for(const k of [-1,1])B(plain,s*(L/2+.68),H+HI/2-.3,k*(D/4+.3),.08,.34,len,raw,0,k*t)}
const win=(u,y,v,w,h,a=0)=>{const s=Math.sign(v),q=(m,d,W,H2,c,du=0,dy=0)=>a?B(m,Math.sign(u)*(Math.abs(u)+d),y+dy,v+du,.08,H2,W,c):B(m,u+du,y+dy,v+s*d,W,H2,.08,c);q(plain,.02,w+.2,h+.2,wht);q(glass,.06,w,h,null);q(plain,.1,.07,h,wht);q(plain,.1,w,.06,wht,0,h*.22)};
for(const y of [.5+1.75,.5+F+1.8]){for(const s of [-1,1])for(let g=0;g<4;g++)for(let k=0;k<3;k++){const u=-L/2+2.6+g*7.6+k*1.95;if(s>0&&y<3&&g===2&&k===1)continue;win(u,y,s*(D/2+.0),1.45,1.75)}for(const s of [-1,1])for(const v of [-5.6,-3.4,3.4,5.6])win(s*L/2,y,v,1.45,1.75,1)}
// the third floor: windows in the ends, in the pointed gables and in the roof
for(const s of [-1,1])for(const v of [-2.6,0,2.6])win(s*(L/2-.05),H+1.55,v,1.3,1.6,1);
const gable=(u,w,h,top)=>{B(block,u,H+h/2-.2,D/2-1.6,w,h+.4,3.2);f(prism,block,u,H+h,D/2-1.75,3.5,top,w,null,Math.PI/2);const t=Math.atan2(top,w/2),l=Math.hypot(top,w/2)+.25;for(const s of [-1,1])f(unit,roof,u+s*w/4,H+h+top/2+.08,D/2-2.4,l,.1,4.2,null,0,0,-s*t);win(u,H+h*.5+.55,D/2,1.35,1.6)};
gable(-6.4,3.4,1.1,3);gable(3.2,7,1.2,5);for(const u of [1.2,5.2])win(u,H+1.15,D/2,1.2,1.5);
for(const [u,s] of [[-12,1],[11,1],[-11,-1],[-4,-1],[4,-1],[11,-1]]){const t=Math.atan2(HI,D/2),v=s*(D/2-2.7),y=H+2.7*Math.tan(t);B(plain,u,y+.1,v,1.3,.1,1.9,wht,0,s*t);B(glass,u,y+.16,v,1.1,.1,1.7,null,0,s*t)}
for(const u of [-13,-9.6,9,13])B(brick,u,H+HI-.2,-1.6,.7,2,.7);
// the entrance: a glass door under a concrete slab on two posts
{const u=-L/2+2.6+2*7.6+1.95,v=D/2;B(plain,u,1.75,v+.02,2.4,2.6,.1,wht);B(glass,u,1.7,v+.07,2.1,2.4,.08);B(plain,u,1.7,v+.12,.1,2.4,.06,wht);B(concrete,u,3.35,v+1.6,4.2,.26,3.2);for(const s of [-1,1]){B(concrete,u+s*1.8,1.65,v+2.9,.34,3.3,.34)}B(concrete,u,.3,v+1.2,4,.4,2.4);const p=[cx+v+2.9,cz-u];for(const s of [-1,1])solid(p[0],p[1]+s*1.8,.34,.34,0,3)}
solid(cx,cz,D+.3,L+.3,0,H+HI);
// the yard: grey paving to the lane, pallets of blocks, a stack of planks, cones, a board with the name
{const g=new T.PlaneGeometry(5.2,L+3);g.rotateX(-Math.PI/2);g.translate(x1+2.55,.036,cz);const m=mats.pave.clone();m.color.set('#a9aaa8');own(g,m,x1+2.5,cz)}
const P=(x,y,z,w,h,d,c,a=0)=>put(unit,plain,x,y,z,w,h,d,a,0,0,C(c));
for(const [x,z,n] of [[x1+1.4,z1-2.2,4],[x1+1.4,z1-4,2]]){P(x,.1,z,1.2,.16,1.2,'#a07b4a');for(let i=0;i<n;i++)put(unit,block,x,.32+i*.27,z,1.1,.26,1.1);solid(x,z,1.2,1.2,0,1.2)}
for(let i=0;i<4;i++)P(x1+1.3,.12+i*.12,z0+3,1.1,.1,3.4,i%2?'#b08a58':'#9c784b');solid(x1+1.3,z0+3,1.1,3.4,0,.6);
for(const z of [z1-6.4,z1-7.6]){P(x1+4.4,.05,z,.36,.06,.36,'#2b2f32');put(cone4,plain,x1+4.4,.36,z,.3,.6,.3,0,0,0,C('#b3322a'));P(x1+4.4,.4,z,.17,.1,.17,'#f1f0ec')}
for(const s of [-1,1])P(x1+3.4,1,z0+1.2+s*1.3,.1,2,.1,'#4a5258');board('НОВЫЙ КОРПУС ШКОЛЫ',x1+3.46,1.55,z0+1.2,Math.PI/2,2.9,.55,'#f2efe6','#23405e');solid(x1+3.4,z0+1.2,.2,2.8,0,2);
garden?.push([cx,cz-9,15],[cx,cz+9,15],[cx,cz,15]);
};
