// Engine sounds, computed from how an engine works: every cylinder fires in its turn, the pulse of gas runs through the
// exhaust pipe and comes back from its open end, the silencer takes the sharpness away, valves and injectors tick.
// A few loops at fixed revs are computed once for each kind of car; while driving two neighbours are mixed and slightly retuned.
const ENGINES=(()=>{
const S={
 // fire: angles of a 720 degree cycle; bank: which pipe; pipe: length in metres; soft: silencer, Hz; rough: how uneven the strokes are
 sedan:{fire:[0,180,360,540],pipe:[1.55],back:.62,soft:900,body:[118,240],rough:.07,air:.16,tick:.035,idle:820,red:6300,loud:.8},
 wagon:{fire:[0,180,360,540],pipe:[2.05],back:.66,soft:640,body:[92,190],rough:.09,air:.13,tick:.045,idle:780,red:5900,loud:.8},
 jeep:{fire:[0,120,240,360,480,600],pipe:[1.75],back:.72,soft:820,body:[84,205],rough:.12,air:.22,tick:.03,idle:700,red:5400,loud:.95},
 van:{fire:[0,180,360,540],pipe:[2.3],back:.55,soft:520,body:[74,160],rough:.08,air:.12,tick:.03,knock:.5,turbo:.8,idle:760,red:4300,loud:.9},
 bus:{fire:[0,144,288,432,576],pipe:[2.5],back:.55,soft:480,body:[66,150],rough:.09,air:.12,tick:.03,knock:.42,turbo:1,idle:720,red:4200,loud:.9},
 cross:{fire:[0,90,180,270,360,450,540,630],bank:[0,1,0,0,1,0,1,1],pipe:[1.6,1.74],back:.7,soft:1050,body:[62,150],rough:.12,air:.2,tick:.02,pops:1,turbo:.7,top:64,idle:680,red:6600,loud:1.05},
 yellow:{fire:[0,90,180,270,360,450,540,630],bank:[0,1,1,0,1,0,0,1],pipe:[1.25,1.42],back:.74,soft:1500,body:[72,176],rough:.13,air:.2,tick:.02,pops:1,idle:760,red:6900,loud:1.05},
 blue:{fire:[0,180,360,540],pipe:[1.7],back:.4,soft:420,body:[110,210],rough:.03,air:.05,tick:.012,motor:1,idle:0,red:6000,loud:.5}};
S.white=S.dark=S.blue;
const at=k=>{const s=S[k],i=s.idle||900;return[i,s.red*.34,s.red*.6,s.red*.95]};
function loop(k,rpm,rate){
 const s=S[k],cycle=120/rpm,count=Math.max(6,Math.round(.9/cycle)),n=Math.round(count*cycle*rate),x=[new Float32Array(n),new Float32Array(n)],air=new Float32Array(n),hard=new Float32Array(n);let seed=(k.charCodeAt(0)*7919+Math.round(rpm))|1;const R=()=>(seed=Math.imul(seed^seed<<13,1)^(seed>>>17),seed^=seed<<5,(seed>>>0)/4294967296);
 const low=1-Math.min(1,(rpm-(s.idle||900))/1800),rise=.00055*rate,fall=(.0016+cycle*.028)*rate;
 for(let c=0;c<count;c++)for(let j=0;j<s.fire.length;j++){
  const lope=1+(R()-.5)*2*s.rough*(1+low*1.2),late=(R()-.5)*cycle*.004*(1+low),own=1+.09*Math.sin(j*2.4+1),b=s.bank?s.bank[j]:0,t0=((c+s.fire[j]/720)*cycle+late)*rate;
  for(let i=0,m=Math.ceil(rise*3+fall*6);i<m;i++){const t=i-(t0-Math.floor(t0)),q=t<=0?0:(1-Math.exp(-t/rise))*Math.exp(-t/fall),o=((Math.floor(t0)+i)%n+n)%n;x[b][o]+=q*lope*own;air[o]+=q*lope}
  // valves shut and, in a diesel, the fuel cracks
  const click=(shift,len,amp)=>{const p=Math.floor(t0+shift*cycle*rate);for(let i=0,m=len*rate*5|0;i<m;i++)hard[((p+i)%n+n)%n]+=(R()*2-1)*amp*Math.exp(-i/(len*rate))};
  click(.07,.0009,s.tick*(.7+R()*.6));click(.19,.0007,s.tick*(.5+R()*.5));if(s.knock)click(-.005,.0016,s.knock*(.55+.45*low)*(.75+R()*.5));
 }
 const out=new Float32Array(n),noise=new Float32Array(n);for(let i=0;i<n;i++)noise[i]=R()*2-1;
 // pipes: the pulse returns turned over, a little duller each time
 for(let b=0;b<(s.bank?2:1);b++){const D=2*s.pipe[b]/430*rate,L=Math.ceil(D)+2,line=new Float32Array(L);let w=0,lp=0,a=1-Math.exp(-2*Math.PI*1500/rate);
  for(let pass=0;pass<3;pass++)for(let i=0;i<n;i++){const r=w-D+L*2,f=Math.floor(r),g=r-f,back=line[f%L]*(1-g)+line[(f+1)%L]*g;lp+=(back-lp)*a;const y=x[b][i]*(1+noise[i]*s.air)-lp*s.back;line[w]=y;w=(w+1)%L;if(pass===2)out[i]+=y}}
 // what reaches the ear is the change of the flow; then the silencer and the body of the car
 const twice=fn=>{for(let p=0;p<2;p++)for(let i=0;i<n;i++)fn(i,p)};
 {let last=out[n-1];const q=out.slice();for(let i=0;i<n;i++){out[i]=(q[i]-last)*rate/2600+q[i]*.12;last=q[i]}}
 {const c=s.soft*(.8+.9*rpm/s.red),a=1-Math.exp(-2*Math.PI*c/rate);let u=0,v=0;const q=out.slice();twice((i,p)=>{u+=(q[i]-u)*a;v+=(u-v)*a;if(p)out[i]=v*.9+q[i]*.02})}
 const res=(src,f,Q,gain)=>{const w=2*Math.PI*f/rate,al=Math.sin(w)/(2*Q),b0=al/(1+al),a1=-2*Math.cos(w)/(1+al),a2=(1-al)/(1+al);let x1=0,x2=0,y1=0,y2=0;const q=src.slice();twice((i,p)=>{const y=b0*(q[i]-x2)-a1*y1-a2*y2;x2=x1;x1=q[i];y2=y1;y1=y;if(p)out[i]+=y*gain})};
 res(out,s.body[0],1.6,1.1);res(out,s.body[1],2.2,.6);
 // the hard noises go through the metal, not through the pipe
 let e=0,h=0;for(let i=0;i<n;i++)e+=out[i]*out[i];e=Math.sqrt(e/n)||1;for(let i=0;i<n;i++)out[i]/=e;
 {const q=out.slice();out.fill(0);res(hard,s.knock?1750:3100,1.1,2.2);res(hard,s.knock?3300:5200,1.6,1);const m=out.slice();for(let i=0;i<n;i++)out[i]=q[i]+m[i]*3}
 if(s.motor){const f=1/(n/rate),snap=v=>Math.max(1,Math.round(v/f))*f,o=[[snap(rpm/60*8),.5],[snap(rpm/60*24),.16],[snap(rpm/60*48),.05]];for(let i=0;i<n;i++){let m=0;for(const [q,g] of o)m+=Math.sin(2*Math.PI*q*i/rate)*g;out[i]=out[i]*.5+m*(.8+.2*Math.sin(2*Math.PI*f*i/rate))}}
 {const a=1-Math.exp(-2*Math.PI*4200/rate);let u=0;const q=out.slice();twice((i,p)=>{u+=(q[i]-u)*a;if(p)out[i]=u})}
 let mean=0;for(const v of out)mean+=v/n;e=0;for(let i=0;i<n;i++){out[i]-=mean;e+=out[i]**2}e=Math.sqrt(e/n);for(let i=0;i<n;i++)out[i]=Math.tanh(out[i]/e*.24*1.3)/1.3;
 return out;
}
/* gearbox and revs: the picture on the dial and the sound use the same numbers */
const RATIO=[0,3.55,2.2,1.5,1.1,.86];
function box(){let gear=1,rpm=0,shift=0,lag=0;return{step(k,u,gas,dt){const s=S[k]||S.sedan,v=Math.abs(u),idle=s.idle;shift=Math.max(0,shift-dt);
  if(s.motor){const w=v/27.8*s.red*.92+gas*250;rpm+=(w-rpm)*Math.min(1,dt*9);return{rpm,gear:u<-.3?'R':v<.3?'N':'D',shift:0,boost:0,red:s.red}}
  const top=s.top||27.8*(s.red>5000?1:.86),per=g=>s.red*.93/(top*RATIO[5]/RATIO[g]),of=g=>v*per(g);
  if(!shift){if(gear<5&&of(gear)>s.red*(.52+.36*gas)){gear++;shift=.22}else if(gear>1&&of(gear)<s.red*(.24+.12*gas)&&of(gear-1)<s.red*(.5+.33*gas)){gear--;shift=.16}}
  const slip=v<4&&gas>0?idle+(s.red*.3)*gas:0,want=Math.max(idle*(1+.015*Math.sin(performance.now()*.006)),of(gear),slip);rpm+=(want-rpm)*Math.min(1,dt*(shift?16:9));lag+=((gas*Math.min(1,rpm/(s.red*.5)))-lag)*Math.min(1,dt*2.2);
  return{rpm,gear:u<-.3?'R':v<.25&&!gas?'N':String(gear),shift,boost:lag,red:s.red}}}}
return{S,at,loop,box};
})();
