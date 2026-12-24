/* МФК: one frame for the whole house. u goes right and q goes inward, in metres from the middle of the front door, y is up.
   The Skydom hall lies over the lobby, so it stands apart (x > 2400) and the stairs lead there without a seam. */
const MFK=(()=>{const X=-15.45,Z=100.9,RY=Math.atan2(5.8,-21.2),D=50.6,E=6.8,c=Math.cos(RY),s=Math.sin(RY),DX=X+s*21.9,DZ=Z+c*21.9,OFF=2640,F=.16,RISE=3.24,L=F+RISE,T=L+1.7,SIDE=5.95,TURN=35.7;   // the stairs come out on the floor beside the stage, the rows go up from there; the hall is turned round, so its own frame is u' = -u, q' = 35.7 - q
 const S0=4.9,S1=10.3,deep=q=>q<=.42?q:q<2.4?.42+(q-.42)*2.237:q<2.6?q+2.45:q<6.6?5.05+(q-2.6)*2.0875:q+E,   // the lobby was drawn for half of its length
 au=Math.abs;
 const stair=q=>F+RISE*Math.max(0,Math.min(1,Math.ceil((q-S0)/(S1-S0)*18)/18));
 const down=(u,q)=>{const a=au(u);if(a>4.3&&a<6.3&&q>S0&&q<13.7)return stair(q);if(q>37.2+E&&q<43.4+E&&a<5.05)return F+.3*Math.min(3,Math.ceil((q-37.2-E)/.5));return F};
 const up=(u,q)=>{const a=au(u);if(q>22.1)return stair(TURN-q);if(q<10.3)return T;if(q>=15.5)return q>17.9&&a<9.2?L+.2:L;if(a<8.15)return T-.34*Math.min(5,1+Math.floor((q-10.3)/1.3));if(a<10.3)return Math.max(L,T-.17*Math.ceil((q-10.3)/.5));return T};
 // a place: '' outside, else its name
 const room=(u,q,top)=>{const a=au(u);if(top){if(q>22.1){if(q<TURN-S0)return a>SIDE+4.25&&a<SIDE+6.3?'stairs':'';return q<TURN&&a>SIDE-.1&&a<SIDE+6.3?'lobby':''}return a<13.2&&q>6.8?'sky':''}if(q<.02)return'';if(q<S0)return a<6.3?'lobby':'';if(a>4.25&&a<6.3&&q<13.6)return'stairs';if(q<13.45)return a<4?'lobby':'';return a<13.25&&q>13.5&&q<43.4+E?'gym':''};
 const M={X,Z,RY,D,c,s,DX,DZ,OFF,F,T,L,RISE,S0,S1,stair,down,up,room,SIDE,TURN,E,deep,TOP:8.75,GTOP:7.5,on:x=>x>2400,
  to(x,z){const x_top=x>2400;if(x_top)x-=OFF;const a=x-DX,b=z-DZ;const u=a*c-b*s,q=-(a*s+b*c);return x_top?[-u,TURN-q]:[u,q]},
  at(u,q,top){if(top){u=-u;q=TURN-q}return[DX+u*c-q*s+(top?OFF:0),DZ-u*s-q*c]},
  ground(x,z){const top=x>2400;if(!top&&(x<-40||x>12||z<74||z>138))return 0;const [u,q]=M.to(x,z),r=room(u,q,top);return r?(top?up:down)(u,q):!top&&q>-2.6&&q<.05&&au(u)<3.2?F:0},
  where(x,z){const top=x>2400;if(!top&&(x<-40||x>12||z<74||z>138))return'';const [u,q]=M.to(x,z);return room(u,q,top)},
  ceil(x,z){const r=M.where(x,z);return r==='lobby'?3.05:r==='stairs'?6.95:r==='gym'?M.GTOP:M.TOP},
  // turn of a hero looking along (du,dq)
  turn:(du,dq)=>Math.atan2(du*c-dq*s,-du*s-dq*c)};
 // solid walls [u0,q0,u1,q1,height]; the lobby is in both copies
 const lobby=[[-1.6,.35,-1.6,2.5,9],[1.6,.35,1.6,2.5,9],[-6.4,.3,-1.35,.3,9],[1.35,.3,6.4,.3,9]],both=(l,a,b,e,f,h)=>l.push([a,b,e,f,h],[-e,b,-a,f,h]);
 both(lobby,.8,2.5,2.3,2.5,9);both(lobby,3.9,2.5,4.25,2.5,9);both(lobby,4.15,2.5,4.15,6.75,9);both(lobby,6.4,.3,6.4,6.8,9);
 const gym=[[-1.4,6.72,1.4,6.72,9]],sky=[[-13.4,6.75,13.4,6.75,12]];both(gym,3,6.72,13.4,6.72,9);both(gym,13.35,6.7,13.35,43.5,12);gym.push([-13.4,43.5,13.4,43.5,12]);both(gym,5.1,38.6,13.4,38.6,9);both(gym,5.1,38.6,5.1,43.5,9);
 both(gym,4.25,6.9,6.35,6.9,9);
both(sky,13.3,6.7,13.3,22.2,12);both(sky,12.27,22.15,13.3,22.15,12);sky.push([-10.16,22.15,10.16,22.15,12],[-8.1,10.34,8.1,10.34,T+1]);both(sky,8.2,10.3,8.2,15.5,T);both(sky,10.36,10.3,10.36,15.5,T);both(sky,10.36,15.55,13.3,15.55,T+1);
 for(const w of lobby){w[1]=deep(w[1]);w[3]=deep(w[3])}for(const w of gym){w[1]+=E;w[3]+=E}
 // the plain outside: the side and back walls of the house
 M.solids=[];for(const [u0,q0,u1,q1,h] of [...lobby,...gym])M.solids.push([u0,q0,u1,q1,h,0]);for(const [u0,q0,u1,q1,h] of lobby)for(const k of [-1,1])if((u0+u1)*k>=0){const a=-(u0+k*SIDE),b=-(u1+k*SIDE);M.solids.push([Math.min(a,b),TURN-Math.max(q0,q1),Math.max(a,b),TURN-Math.min(q0,q1),12,1])}for(const w of sky)M.solids.push([...w,1]);both(M.solids,1.35,.1,13.7,.1,12);for(const w of M.solids)w[5]??=0;
 M.things=[];M.block=(u,q,w,d,h,top)=>M.things.push([u,q,w,d,h,top]);
 // chairs of the hall: [u, q, height of the floor, turn towards the stage]
 M.chairs=[];for(let i=0;i<4;i++){const q=10.98+1.3*i,y=T-.34*(i+1);for(const k of [-1,1])for(let n=0;n<11;n++)M.chairs.push([k*(.98+n*.63),q,y])}
 for(const k of [-1,1]){for(let n=0;n<8;n++)M.chairs.push([k*(1.3+n*.63),16.2,L]);for(let n=0;n<6;n++){M.chairs.push([k*(10.95+n*.0+(n%3)*.66),n<3?13.9:12.4,T])}for(let n=0;n<5;n++)M.chairs.push([k*(7.3+n*.63),7.55,T],[k*(7.3+n*.63),8.75,T])}
 for(let i=0;i<4;i++)for(const k of [-1,1])M.block(k*4.13,10.98+1.3*i,6.8,.4,T,1);for(const k of [-1,1]){M.block(k*3.5,16.2,4.9,.4,T,1);M.block(k*8.56,7.55,3,.4,T+.8,1);M.block(k*8.56,8.75,3,.4,T+.8,1);M.block(k*11.6,13.9,1.8,.4,T+.8,1);M.block(k*11.6,12.4,1.8,.4,T+.8,1)}
 M.block(2.4,8.2,2,1.5,T+1.2,1);M.block(-.2,8.3,1.5,.6,T+1,1);M.block(-2.6,8.4,1.7,.8,T+1.1,1);   // drums, keys, the desk
 M.block(-6.6,18.6,.8,.7,L+1.3,1);for(const k of [-1,1])M.block(k*8.3,20.6,.9,.7,L+1,1);
 M.hoops=[];for(const q of [12.2,22,31.8])for(const k of [-1,1])M.hoops.push([k*11.75,q+E,k]);
 M.goals=[[0,8.15+E,1],[0,36.3+E,-1]];for(const [,q,k] of M.goals){for(const a of [-1.55,1.55])M.block(a,q-k*.45,.1,1,F+2,0);M.block(0,q-k*.95,3.1,.1,F+2,0)}
 return M})();
