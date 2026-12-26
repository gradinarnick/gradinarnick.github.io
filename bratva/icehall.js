/* ---------- the ice arena beside the bath: outer walls, the hall with the rink and stands, the desk, skates, the shop ---------- */
// The same metres as in bath.js: u to the east, v to the south, from the middle of the bath. The look inside is an own drawing.
const ICEHALL={F:.8,hall:[-9.5,35,2,65],low:[-17.5,-9.5,3,64],door:33.5,ice:[16,33.5,13.5,27.5,7.5],goal:3.6,tier:1.4,rise:.35,TOP:8.4,LOW:4,stand:[[8,30],[37,59]],parts:[10,24,43,57]};
// how far a point is inside the boards; below zero it is off the ice
ICEHALL.deep=(u,v)=>{const [a,b,w,h,r]=ICEHALL.ice,x=Math.abs(u-a)-(w-r),y=Math.abs(v-b)-(h-r);return r-(Math.hypot(Math.max(x,0),Math.max(y,0))+Math.min(Math.max(x,y),0))};
ICEHALL.room=(u,v)=>{const h=ICEHALL.hall,l=ICEHALL.low,p=ICEHALL.parts;if(u>=h[0]&&u<=h[1]&&v>=h[2]&&v<=h[3])return ICEHALL.deep(u,v)>0?'ice':'hall';if(u>=l[0]&&u<h[0]&&v>=p[0]&&v<=p[3])return v<p[1]?'rent':v<p[2]?'desk':'shop';return ''};
ICEHALL.names={ice:'Ледовая арена · каток',hall:'Ледовая арена · трибуны',rent:'Ледовая арена · прокат коньков',desk:'Ледовая арена · касса',shop:'Ледовая арена · магазин'};
ICEHALL.at=(x,z)=>ICEHALL.room(x-BATH.X,z-BATH.Z);
ICEHALL.icy=(x,z)=>x>1500&&x<2400&&ICEHALL.at(x,z)==='ice';
ICEHALL.step=(u,v)=>{const i=Math.floor((-2.2-u)/ICEHALL.tier);return u<-2.2&&u>-9.5&&ICEHALL.stand.some(s=>v>s[0]&&v<s[1])?Math.min(4,i+1):0};
ICEHALL.ground=(u,v)=>{const F=ICEHALL.F;if(ICEHALL.room(u,v))return F+ICEHALL.step(u,v)*ICEHALL.rise;if(u<-17.4&&Math.abs(v-ICEHALL.door)<3)return u>-20.1?F:u>-21.9?F*(u+21.9)/1.8:0;return 0};
// is the camera in the ceiling or under the floor of a room
ICEHALL.shut=(u,v,y)=>{const r=ICEHALL.room(u,v);return !!r&&(y>(r==='ice'||r==='hall'?ICEHALL.TOP:ICEHALL.LOW)-.12||y<ICEHALL.ground(u,v)+.15)};
for(const s of ICEHALL.stand)for(let i=0;i<4;i++)for(let v=s[0]+1;v<s[1]-.6;v+=.8)BATH.seats.push([-2.2-ICEHALL.tier*i-.98,v,Math.PI/2]);
for(const v of[12.5,14.3,16.1,17.9,19.7,21.5])BATH.seats.push([-11.75,v,-Math.PI/2]);for(const v of[37.4,38.6,39.8])BATH.seats.push([-16.7,v,Math.PI/2]);
ICEHALL.build=k=>{
const {T,put,solid,board,own,frame,plain,mats,geo,tex,lit,glowy,panel,rand}=k,{unit,plane,cyl,blob,prism}=geo,{surfaced,glass}=mats,X=BATH.X,Z=BATH.Z,F=ICEHALL.F,C=s=>new T.Color(s),D=ICEHALL.door;
const [A0,A1,V0,V1]=ICEHALL.hall,[L0,L1,M0,M1]=ICEHALL.low,mu=(A0+A1)/2,mv=(V0+V1)/2;
const B=(m,u,y,v,w,h,d,c=null,ry=0,rx=0,rz=0)=>put(unit,m,X+u,y,Z+v,w,h,d,ry,rx,rz,c),P=(u,y,v,w,h,d,c,ry=0,rx=0,rz=0)=>B(plain,u,y,v,w,h,d,C(c),ry,rx,rz),I=(u,y,v,w,h,d,c,ry=0,rx=0,rz=0)=>B(glowy,u,F+y,v,w,h,d,C(c),ry,rx,rz),S=(u,v,w,d,h=3,ry=0)=>solid(X+u,Z+v,w,d,ry,h),Y=(u,y,v,r,h,c,rx=0,rz=0)=>put(cyl,glowy,X+u,F+y,Z+v,r*2,h,r*2,0,rx,rz,C(c));
const flat=(m,a,b,q,d,y,up=1)=>put(plane,m,X+(a+b)/2,y,Z+(q+d)/2,b-a,d-q,1,0,-up*Math.PI/2,0);
const steel='#aeb9c0',blue='#2f6fae',deep='#1d4f82',teal='#1f8ea6',pale='#dfe7ea',dark='#2b3238';
/* ---- outside ---- */
P(mu,4.3,V0+.15,A1-A0-.1,8.6,.3,'#dfe4e6');P(mu,4.3,V1-.15,A1-A0-.1,8.6,.3,'#dfe4e6');P(A1-.15,4.3,mv,.3,8.6,V1-V0-.1,'#dfe4e6');
const DW=1.5,DH=2.7,gap=(u,h,a,b,c)=>{for(const [q,r] of[[a,D-DW],[D+DW,b]]){P(u,h/2,(q+r)/2,.3,h,r-q,c);S(u,(q+r)/2,.3,r-q,h)}P(u,(F+DH+h)/2,D,.3,h-F-DH,DW*2,c)};
gap(A0+.15,8.6,V0,V1,'#dfe4e6');S(mu,V0+.15,A1-A0,.3,9);S(mu,V1-.15,A1-A0,.3,9);S(A1-.15,mv,.3,V1-V0,9);
panel(0,mu,V0,A1-A0,8.6,Math.PI,0,1);panel(0,mu,V1,A1-A0,8.6,0,0,2);panel(0,A1,mv,V1-V0,8.6,Math.PI/2,0,3);panel(0,A0,mv,V1-V0,4,-Math.PI/2,4.6,4);
for(const s of[-1,1])P(mu+s*11.2,9.75,mv,22.9,.16,V1-V0+1,'#8b9aa5',0,0,-s*.1);put(prism,plain,X+mu,8.6,Z+mv,V1-V0-.2,2.15,A1-A0,Math.PI/2,0,0,C('#d6dcdf'));
// the low part in front: the hall of the desk, skates and the shop
P((L0+L1)/2,2.15,M0+.15,L1-L0,4.3,.3,'#e9edef');P((L0+L1)/2,2.15,M1-.15,L1-L0,4.3,.3,'#e9edef');S((L0+L1)/2,M0+.15,L1-L0,.3,4.4);S((L0+L1)/2,M1-.15,L1-L0,.3,4.4);gap(L0+.15,4.3,M0,M1,'#e9edef');
for(const [a,b] of[[M0,D-1.8],[D+1.8,M1]])panel(0,L0,(a+b)/2,b-a,4.3,-Math.PI/2,0,a>20?7:5);panel(0,(L0+L1)/2,M0,L1-L0,4.3,Math.PI,0,6);P(L0,(F+DH+4.3)/2,D,.18,4.3-F-DH,3.6,'#3f86cf');P(L0,F/2,D,.18,F,3.6,'#8d9296');
P(-13.7,4.42,33.5,8.6,.14,61.6,'#7d8b95',0,0,.03);
for(let i=0;i<9;i++){const v=7+i*6.6;if(Math.abs(v-D)<5)continue;const f=frame(X+L0,Z+v,-Math.PI/2);f(unit,glass,0,2.2,.1,3.4,1.3,.08);for(const x of[-1.7,-.57,.57,1.7])f(unit,plain,x,2.2,.15,.08,1.38,.06,C('#f6f7f7'))}
{const f=frame(X+L0,Z+D,-Math.PI/2);for(const s of[-1,1])f(unit,plain,s*1.56,F+DH/2,.1,.12,DH,.3,C('#f6f7f7'));f(unit,plain,0,F+DH+.04,.1,3.24,.12,.3,C('#f6f7f7'));f(unit,plain,0,.4,1.3,6,.8,2.6,C('#8d9296'));for(let i=0;i<5;i++)f(unit,plain,0,.72-i*.16,2.75+i*.32,5,.16,.34,C('#a3a8ab'));
 for(const x of[-3.4,-1.9,1.9,3.4]){f(cyl,plain,x,1.95,4.1,.13,3.9,.13,C('#e4e7e8'));S(L0-4.1,D+x,.2,.2,4)}f(unit,plain,0,3.95,2.2,8.2,.1,5,C('#aab6bd'),0,.07);board('ЛЕДОВАЯ АРЕНА',X+L0-4.8,4.6,Z+D,-Math.PI/2,7.6,1,'#eef2f4','#2a5fa8');
 for(const s of[-1,1]){S(L0-1.3,D+s*3,2.6,.16,2);for(const x of[.3,1.4,2.5])f(cyl,plain,s*2.92,1.28,x,.05,.96,.05,C(steel));f(unit,plain,s*2.92,1.76,1.4,.07,.06,2.4,C(steel))}}
for(let i=0;i<11;i++)if(i<4||i>6){put(blob,plain,X-20.6,.1,Z+16+i*3.5,.62,.5,.62,0,0,0,C('#d8c24a'))}
/* ---- inside: floors, ceilings, walls ---- */
const rubber=lit(surfaced(256,(g,w)=>{g.fillStyle='#3a4046';g.fillRect(0,0,w,w);for(let i=0;i<1500;i++){g.fillStyle=['#59636b','#262b30','#6d8596'][i%3];g.fillRect(rand()*w,rand()*w,2,2)}},2),.35),
 tiles=lit(surfaced(256,(g,w)=>{const q=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=['#c3c9cc','#b9c0c4','#cbd0d2'][(i*3+j*5)%3];g.fillRect(i*q+1,j*q+1,q-2,q-2)}},2.4),.42),
 ribs=lit(surfaced(256,(g,w)=>{g.fillStyle='#a6bccb';g.fillRect(0,0,w,w);for(let i=0;i<16;i++){g.fillStyle=i%2?'#98afc0':'#b3c8d6';g.fillRect(i*16,0,16,w)}},3),.4),
 bright=new T.MeshBasicMaterial({color:'#f4fbff',toneMapped:false}),pane=new T.MeshStandardMaterial({color:'#cfe4ee',transparent:true,opacity:.2,roughness:.1,depthWrite:false});
flat(rubber,A0+.3,A1-.3,V0+.3,V1-.3,F);flat(tiles,L0+.3,A0+.35,M0,M1,F);flat(ribs,A0+.3,A1-.3,V0+.3,V1-.3,ICEHALL.TOP,-1);flat(ribs,L0+.3,A0,M0,M1,ICEHALL.LOW,-1);
const wall=(a,b,q,d,y0,y1,c)=>I((a+b)/2,(y0+y1)/2-F,(q+d)/2,Math.max(.04,b-a),y1-y0,Math.max(.04,d-q),c);
const bands=(a,b,q,d,top)=>{wall(a,b,q,d,F,F+1.5,deep);wall(a,b,q,d,F+1.5,F+1.7,'#e9edef');wall(a,b,q,d,F+1.7,top,pale)};
bands(A0+.3,A1-.3,V0+.32,V0+.32,ICEHALL.TOP);bands(A0+.3,A1-.3,V1-.32,V1-.32,ICEHALL.TOP);bands(A1-.32,A1-.32,V0+.3,V1-.3,ICEHALL.TOP);
for(const [q,d] of[[V0+.3,D-DW],[D+DW,V1-.3]])bands(A0+.32,A0+.32,q,d,ICEHALL.TOP);wall(A0+.32,A0+.32,D-DW,D+DW,F+DH,ICEHALL.TOP,pale);
const low=(u,q,d,c)=>{wall(u,u,q,d,F,F+1.1,c);wall(u,u,q,d,F+1.1,ICEHALL.LOW,'#e6ebed')},tints=['#4b87b8','#2f7f8f','#51606c'];
for(const u of[L0+.32,A0-.02])ICEHALL.parts.slice(0,-1).forEach((a,i)=>{const b=ICEHALL.parts[i+1];for(const [q,d] of i===1?[[a,D-DW],[D+DW,b]]:[[a,b]])low(u,q,d,tints[i]);if(i===1)wall(u,u,D-DW,D+DW,F+DH,ICEHALL.LOW,'#e6ebed')});
for(const s of[-1,1])for(const u of[L0+.17,A0+.15])I(u,DH/2,D+s*(DW-.01),.36,DH,.04,'#f1f4f5');
// walls between the rooms of the low part, with a wide way along the inner side
ICEHALL.parts.forEach((v,i)=>{const end=i===0||i===3,a=L0+.3,b=end?A0:-12.6;I((a+b)/2,(ICEHALL.LOW-F)/2,v,b-a,ICEHALL.LOW-F,.2,'#dde4e7');S((a+b)/2,v,b-a,.2,4);I((a+b)/2,.55,v,b-a+.02,1.1,.24,tints[Math.min(2,i)]);if(!end){I((-12.6+A0)/2,3,v,A0+12.6,.4,.2,'#dde4e7');I(-12.6,1.6,v,.12,3.2,.3,'#f1f4f5')}});
// pale windows of the front, seen from inside
for(let i=0;i<9;i++){const v=7+i*6.6;if(Math.abs(v-D)<5||v<11||v>56)continue;I(L0+.36,1.4,v,.06,1.42,3.5,'#f4f6f6');B(bright,L0+.4,F+1.4,v,.03,1.24,3.3);for(const x of[-.57,.57])I(L0+.43,1.4,v+x,.03,1.24,.07,'#f4f6f6')}
for(const v of[13,18,27,31,36,40,46,51,55])B(bright,-13.4,ICEHALL.LOW-.03,v,2.4,.04,.4);
// beams and lamps of the hall
for(let i=0;i<8;i++){const v=6.5+i*7.7;I(mu,ICEHALL.TOP-F-.25,v,A1-A0-.6,.24,.2,'#7f8f9a');I(mu,ICEHALL.TOP-F-1.15,v,A1-A0-.6,.12,.16,'#7f8f9a');for(let j=0;j<14;j++){const u=A0+1.8+j*3.15;I(u,ICEHALL.TOP-F-.7,v,.09,1.12,.09,'#8c9ba6',0,0,j%2?.75:-.75)}}
for(const u of[5,12.4,19.6,27])for(let i=0;i<7;i++)B(bright,u,ICEHALL.TOP-1.35,10.4+i*7.7,1.5,.07,.5);
/* ---- the rink ---- */
const [IU,IV,IW,IH,IR]=ICEHALL.ice;
{const g=new T.PlaneGeometry(IW*2,IH*2);g.rotateX(-Math.PI/2);const map=tex(1024,2048,(c,W,H)=>{const m=W/(IW*2),px=(u,v)=>[W/2+u*m,H/2+v*m];c.fillStyle='#c7ced2';c.fillRect(0,0,W,H);c.beginPath();c.roundRect(0,0,W,H,IR*m);c.fillStyle='#eef5f8';c.fill();c.save();c.clip();
  for(let i=0;i<420;i++){c.strokeStyle=['#d3e2ea88','#ffffffaa','#c9dbe566'][i%3];c.lineWidth=1+rand()*1.6;const x=rand()*W,y=rand()*H,r=60+rand()*260,a=rand()*7;c.beginPath();c.arc(x,y,r,a,a+.3+rand()*.9);c.stroke()}
  const line=(v,w,col)=>{c.fillStyle=col;c.fillRect(0,H/2+(v-w/2)*m,W,w*m)},ring=(u,v,r,col,w=.07)=>{c.strokeStyle=col;c.lineWidth=w*m;c.beginPath();c.arc(...px(u,v),r*m,0,7);c.stroke()},spot=(u,v,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(...px(u,v),r*m,0,7);c.fill()};
  const red='#c4353a',bl='#2f63ae',G=IH-ICEHALL.goal;for(const s of[-1,1]){line(s*G,.08,red);line(s*8.2,.34,bl);c.fillStyle='#8fc1e2aa';c.beginPath();c.arc(...px(0,s*G),1.9*m,s>0?Math.PI:0,s>0?Math.PI*2:Math.PI);c.fill();ring(0,s*G,1.9,red);for(const u of[-6.6,6.6]){ring(u,s*17,4,red);spot(u,s*17,.32,red);spot(u,s*6.6,.3,red)}}
  line(0,.34,red);c.fillStyle='#ffffffb0';for(let i=0;i<27;i++)c.fillRect(i*W/27+8,H/2-.05*m,W/60,.1*m);ring(0,0,4.2,bl,.09);spot(0,0,.24,bl);c.save();c.translate(...px(0,0));c.fillStyle='#2f63ae33';c.font=`800 ${1.5*m}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText('ЗАОКСКИЙ',0,-1.8*m);c.fillText('АРЕНА',0,1.8*m);c.restore();c.restore()});
 map.anisotropy=8;const mat=lit(new T.MeshStandardMaterial({map,roughness:.16,metalness:.05}),.34);own(g,mat,X+IU,Z+IV,F+.012).position.set(X+IU,F+.012,Z+IV)}
// the boards: white, a yellow foot, a blue rail, glass above; one gate from the side of the stands
{const pts=[],w=IW+.1,h=IH+.1,r=IR+.1,arc=(a,b,q)=>{for(let i=0;i<=8;i++){const t=q+i/8*Math.PI/2;pts.push([a+Math.cos(t)*r,b+Math.sin(t)*r])}};arc(IU+w-r,IV+h-r,0);arc(IU-w+r,IV+h-r,Math.PI/2);arc(IU-w+r,IV-h+r,Math.PI);arc(IU+w-r,IV-h+r,Math.PI*1.5);pts.push(pts[0]);
 const seg=(a,b,c,d)=>{const l=Math.hypot(c-a,d-b),ry=-Math.atan2(d-b,c-a),u=(a+c)/2,v=(b+d)/2;I(u,.58,v,l+.03,1.16,.12,'#f3f6f7',ry);I(u,.13,v,l+.03,.24,.15,'#d8c24a',ry);I(u,1.17,v,l+.03,.07,.2,blue,ry);B(pane,u,F+1.75,v,l,1.1,.03,null,ry);I(a,1.75,b,.05,1.12,.05,steel);S(u,v,l+.1,.24,2.4,ry)};
 for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],l=Math.hypot(c-a,d-b);if(l<.05)continue;const west=Math.abs(a-c)<.01&&a<IU;if(west){const y0=Math.min(b,d),y1=Math.max(b,d);for(const [q,e] of[[y0,D-1.3],[D+1.3,y1]]){const n=Math.round((e-q)/3);for(let k=0;k<n;k++)seg(a,q+(e-q)*k/n,a,q+(e-q)*(k+1)/n)}continue}const n=Math.max(1,Math.round(l/3));for(let k=0;k<n;k++)seg(a+(c-a)*k/n,b+(d-b)*k/n,a+(c-a)*(k+1)/n,b+(d-b)*(k+1)/n)}
 const gu=IU-IW-.1;for(const s of[-1,1]){I(gu,.62,D+s*1.36,.2,1.24,.14,blue);I(gu-.62,.58,D+s*1.42,1.2,1.12,.08,'#f3f6f7');I(gu-.62,1.16,D+s*1.42,1.2,.07,.14,blue);S(gu-.62,D+s*1.42,1.2,.14,1.3)}
 const ad=['ЛЕДОВАЯ АРЕНА','БАНЯ №1','САМАРКАНД','ПОЛЕНОВО','ЯСНАЯ ПОЛЯНА','МАЛАХОВО'];for(let i=0;i<6;i++){const v=12.5+i*8.4;board(ad[i],X+IU+IW+.02,F+.66,Z+v,-Math.PI/2,5.6,.66,['#f3f6f7','#1d4f82','#f3f6f7','#1f8ea6','#f3f6f7','#8c2f38'][i],i%2?'#ffffff':'#1d4f82')}}
// goals: red pipes and a net
for(const s of[-1,1]){const v=IV+s*(IH-ICEHALL.goal),w=1.2;for(const q of[-1,1]){Y(IU+q*w,.62,v,.045,1.24,'#c4353a');I(IU+q*w*.86,.04,v+s*.5,.06,.06,1.06,'#c4353a',-q*s*.16);Y(IU+q*w*.72,.5,v+s*1.02,.03,1,'#d9dfe2')}Y(IU,1.24,v,.045,w*2+.09,'#c4353a',0,Math.PI/2);I(IU,.04,v+s*1.02,w*1.5,.06,.06,'#c4353a');
 for(let i=0;i<=10;i++)I(IU+(i-5)*w*.15,.55,v+s*1.02,.014,1.1,.014,'#f6f9fa');for(let i=1;i<7;i++)I(IU,i*.16,v+s*1.02,w*1.5,.014,.014,'#f6f9fa');for(let i=0;i<=8;i++)I(IU+(i-4)*w*.24,1.14,v+s*.5,.014,.014,1.06,'#f6f9fa',0,s*.18);for(const q of[-1,1])for(let i=0;i<4;i++)I(IU+q*w*.86,.24+i*.25,v+s*.5,.014,.014,1.04,'#f6f9fa',-q*s*.16);S(IU,v+s*1.02,w*1.6,.1,1.2);for(const q of[-1,1])S(IU+q*w*.9,v+s*.5,.1,1,1.2)}
/* ---- stands on the west side ---- */
for(const [a,b] of ICEHALL.stand){const l=b-a,m=(a+b)/2;for(let i=0;i<4;i++){const u0=-2.2-ICEHALL.tier*i,h=(i+1)*ICEHALL.rise,wd=i===3?A0+.3-u0:-ICEHALL.tier;I(u0+wd/2,h/2,m,Math.abs(wd),h,l,i%2?'#77838c':'#83909a');I(u0-.03,h-.04,m,.08,.08,l,'#d8c24a');
  for(let v=a+1;v<b-.6;v+=.8){const c=((v*7+i*3|0)%5===0)?teal:blue;I(u0-.98,h+.42,v,.44,.06,.52,c);I(u0-1.2,h+.68,v,.06,.46,.52,c);I(u0-1.02,h+.2,v,.08,.4,.08,dark)}}
 for(const v of[a,b]){I(-5.8,.9,v,7.2,1.8,.12,'#e2e8ea');I(-5.8,1.84,v,7.2,.07,.18,blue);S(-5.8,v,7.2,.16,2)}}
board('СЕКТОР А',X-9.12,F+5.2,Z+19,Math.PI/2,5,.8,null,'#1d4f82');board('СЕКТОР Б',X-9.12,F+5.2,Z+48,Math.PI/2,5,.8,null,'#1d4f82');board('НА ЛЁД',X-9.12,F+3.4,Z+D,Math.PI/2,2.2,.5,null,'#1d4f82');
/* benches of the teams, the box of the judge, the ice machine */
for(const v of[24,43]){I(32.2,.46,v,.5,.08,9,'#8a6a48');for(let i=0;i<4;i++)I(32.2,.22,v-4+i*2.66,.4,.44,.1,dark);S(32.2,v,.5,9,.6)}I(32.6,.5,33.5,2,1,3,'#e2e8ea');I(32.6,1.03,33.5,2.2,.07,3.2,blue);S(32.6,33.5,2,3,1.2);
{const u=4,v=3.7;I(u,.75,v,3.6,.9,1.7,'#e9edef');I(u+.9,1.5,v,1.7,.8,1.66,blue);I(u-1,1.35,v,.9,.3,1.3,dark);I(u-1.4,1.75,v,.08,.7,.5,dark,0,0,.3);I(u-1.95,.35,v,.7,.5,2,steel);for(const q of[-1,1])for(const s of[-1,1])Y(u+q*1.1,.38,v+s*.8,.38,.26,dark,Math.PI/2);S(u,v,4.4,2,2)}
/* ---- the desk ---- */
{I(-15.4,.55,27.6,.8,1.1,4,'#e9edef');I(-15.4,1.13,27.6,1,.07,4.2,blue);I(-14.98,.55,27.6,.04,.5,3.6,teal);S(-15.4,27.6,.9,4.2,1.3);for(const v of[26.6,28.6]){I(-15.5,1.42,v,.05,.42,.6,dark);I(-15.55,1.2,v,.16,.1,.16,dark)}board('КАССА',X-17.1,F+2.75,Z+27.6,Math.PI/2,2.2,.5,'#1d4f82');
 I(-17.1,.45,38.6,.12,.9,4,'#4b87b8');I(-16.75,.44,38.6,.6,.1,4,'#4b87b8');for(const v of[37,38.6,40.2])I(-16.75,.2,v,.5,.4,.08,dark);S(-16.9,38.6,.5,4,.7);
 // cups behind glass
 I(-9.75,1.1,39.5,.4,2.2,4,'#51606c');for(let i=0;i<3;i++){I(-9.98,.5+i*.62,39.5,.06,.04,3.8,'#e9edef');for(let j=0;j<4;j++){const v=38+j*1,y=.52+i*.62;Y(-10.02,y+.05,v,.09,.1,dark);Y(-10.02,y+.17,v,.03,.16,'#c9a94e');put(blob,glowy,X-10.02,F+y+.32,Z+v,.2,.24,.2,0,0,0,C(j%3?'#d9bd62':'#c3ccd2'))}}S(-9.85,39.5,.6,4,2.3)}
/* ---- skates for hire: shelves, a counter, benches ---- */
{const u=-16.95;for(const v of[12.8,16.6,20.4]){I(u,1.1,v,.5,2.2,3.4,'#51606c');for(let i=0;i<4;i++){I(u+.2,.12+i*.55,v,.42,.05,3.3,'#e9edef');for(let j=0;j<8;j++){const z=v-1.45+j*.41,y=.16+i*.55,c=['#1f2428','#f1f3f4','#2f6fae','#1f2428','#7d2f3a'][(i*3+j)%5];I(u+.3,y+.07,z,.3,.02,.03,'#d7dee2');I(u+.3,y+.15,z,.28,.1,.11,c);I(u+.21,y+.27,z,.12,.18,.11,c)}}S(u,v,.7,3.4,2.3)}
 I(-14.6,.52,17.2,.6,1.04,9,'#e9edef');I(-14.6,1.08,17.2,.76,.07,9.2,teal);S(-14.6,17.2,.7,9.2,1.2);for(const v of[14.4,19])for(const q of[0,.3]){I(-14.6+.02,1.2,v+q,.3,.1,.11,'#1f2428');I(-14.7,1.3,v+q,.12,.18,.11,'#1f2428')}
 I(-11.75,.44,17,.46,.08,11,'#8a6a48');for(let i=0;i<6;i++)I(-11.75,.2,12+i*2,.38,.4,.1,dark);S(-11.6,17,.3,11,.6);board('ПРОКАТ КОНЬКОВ',X-17.1,F+2.75,Z+17,Math.PI/2,5,.5,'#1f8ea6');board('ПРОКАТ',X-11,F+3,Z+24.12,0,2,.36,null,'#1d4f82');board('МАГАЗИН',X-11,F+3,Z+42.88,Math.PI,2,.36,null,'#1d4f82')}
/* ---- the shop ---- */
{const u=-16.9;for(const [v,t] of[[45.4,0],[49.2,1],[53,2]]){I(u,1.15,v,.5,2.3,3.4,'#e2e8ea');for(let i=0;i<4;i++){I(u+.22,.14+i*.56,v,.46,.05,3.3,'#7f8f9a');for(let j=0;j<7;j++){const z=v-1.4+j*.47,y=.18+i*.56;if(t===0){put(blob,glowy,X+u+.3,F+y+.16,Z+z,.32,.3,.28,0,0,0,C(['#1f2428','#f1f3f4','#2f6fae','#8c2f38'][(i+j)%4]));I(u+.44,y+.1,z,.03,.12,.2,steel)}else if(t===1){I(u+.3,y+.12,z,.26,.2,.3,['#8c2f38','#2f6fae','#f1f3f4','#1f8ea6'][(i*2+j)%4]);I(u+.3,y+.27,z,.24,.08,.28,['#7d2f3a','#1d4f82','#dfe4e6','#17707f'][(i*2+j)%4])}else{for(const q of[-.1,.1])Y(u+.32,y+.15,z+q,.045,.28,['#7ec3dd','#d8c24a','#8fbf6a','#e9edef'][(i+j)%4])}}}S(u,v,.8,3.4,2.4)}
 // sticks in a stand, sweaters on a rail, a box of pucks
 for(const v of[47,50.4]){I(-13.2,.5,v,1.1,.08,1.6,'#51606c');I(-13.2,1,v,1.1,.08,1.6,'#51606c');for(const q of[-1,1])for(const s of[-1,1])I(-13.2+q*.5,.55,v+s*.75,.06,1.1,.06,dark);for(let i=0;i<8;i++){const x=-13.55+(i%4)*.24,z=v-.5+(i>>2)*.9;I(x,.9,z,.03,1.6,.045,['#1f2428','#8a6a48','#2f6fae','#d8dfe2'][i%4]);I(x,.14,z+.16,.03,.1,.34,'#1f2428')}S(-13.2,v,1.1,1.6,1.6)}
 I(-13.2,1.7,53.4,.05,.05,2.6,steel);for(const q of[-1,1])I(-13.2,.85,53.4+q*1.3,.05,1.7,.05,steel);for(let i=0;i<7;i++){const c=['#1d4f82','#e9edef','#8c2f38','#1f8ea6'][i%4];I(-13.2,1.28,52.4+i*.34,.52,.74,.07,c);for(const s of[-1,1])I(-13.2+s*.33,1.42,52.4+i*.34,.2,.42,.07,c,0,0,s*.4)}S(-13.2,53.4,.7,2.7,1.8);
 I(-10.3,.55,54.6,.8,1.1,3.2,'#e9edef');I(-10.3,1.13,54.6,.95,.07,3.4,blue);I(-10.35,1.32,54,.4,.3,.36,dark);S(-10.3,54.6,.95,3.4,1.3);for(let i=0;i<9;i++)Y(-10.35+(i%3)*.17-.1,1.19+(i/3|0)*.05,55.4,.075,.04,'#17191b');board('СПОРТИВНЫЙ МАГАЗИН',X-13.4,F+2.75,Z+56.86,Math.PI,5.4,.5,'#1d4f82')}
};
