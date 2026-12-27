/* ---------- the wardrobe: body with real sliders, clothes, one material for all cloth (data: ward.bin, tools/ward_build.py) ---------- */
// Everything lies over the same body. A slider moves the points of the body; a garment vertex knows the three body points
// under it and goes along, then the cloth is evened out so that it hangs instead of sticking to the skin.
const WARD=(()=>{
const T=THREE,W={ready:false,wait:null},ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},cl=(v,a,b)=>v<a?a:v>b?b:v;
let M=null,raw=null,B=null;const pieces=new Map();
W.load=()=>W.wait??=(async()=>{
 const at=window.WARD_AT??(window.NET_LIB||''),get=async f=>{const r=await fetch(at+f);if(!r.ok)throw Error(f);return r},r=await get('ward.bin');let buf;
 if(typeof DecompressionStream==='function')buf=await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();else throw Error('old browser');
 W.open(buf);return true})().catch(e=>{W.wait=null;console.warn('wardrobe',e);return false});
W.open=buf=>{const n=new DataView(buf).getUint32(4,true);M=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n)));raw=buf.slice(8+n+(-n&3));const b=M.body,q=new Uint16Array(raw,b.pos,b.n*3),P=new Float32Array(b.n*3);for(let i=0;i<q.length;i++)P[i]=M.lo[i%3]+q[i]/65535*M.sz[i%3];
 B={n:b.n,P,si:new Uint8Array(raw,b.si,b.n*4),sw:new Uint8Array(raw,b.sw,b.n*4),idx:new Uint16Array(raw,b.idx,b.ni),part:new Uint8Array(raw,b.part,b.n)};W.body=B;W.meta=M;
 W.ch={};for(const k in M.ch){const c=M.ch[k];W.ch[k]={s:c.s,j:c.j,i:new Uint16Array(raw,c.i,c.n),d:new Int8Array(raw,c.d,c.n*3)}}W.ready=true};
/* ---- sliders -> places ---- */
// cfg numbers -1..1 -> weights of the measured shapes
W.weights=c=>{const w={},f=c.sex?'f':'m',put=(k,v,a=1,b=1)=>{if(v>0)w[k+'+']=v*a;else if(v<0)w[k+'-']=-v*b},mus=(k,v)=>{if(v>0)w[k+'+'+f]=v;else if(v<0)w[k+'-'+f]=-v};
 if(c.sex)w.sex=1;mus('fat',c.fat>0?c.fat*.92:c.fat*.85);mus('mus',c.arms*(c.arms>0?.9:.8));
 if(c.sex)put('bust',c.bust,.85,.9);else put('pec',c.bust,1.1,.8);
 put('sho',c.shoulders,.95,.8);put('bac',c.back,1,.8);put('wai',c.waist,1,.9);put('bel',c.belly,.95,.7);put('hip',c.hips,.9,.8);put('but',c.butt,.9,.8);put('thi',c.legs,.8,.75);put('cal',c.calf,.9,.75);put('upa',c.upper,.9,.7);put('foa',c.fore,.9,.8);put('nec',c.neck,.8,.7);put('han',c.hands,.8,.8);put('foo',c.feet,.8,.8);if(c.tall<-1){const q={'sho-':1.7,'bac-':1.3,'upa-':1.4,'foa-':1.3};for(const k in q)if(w[k])w[k]*=q[k];if(w['fat-f'])w['fat-f']*=1.25}return w};
const shapeOld=c=>{const D=new Float32Array(B.n*3),J={},w=W.weights(c);
 for(const k in w){const h=W.ch[k];if(!h)continue;const s=h.s*w[k];for(let i=0;i<h.i.length;i++){const o=h.i[i]*3;D[o]+=h.d[i*3]*s;D[o+1]+=h.d[i*3+1]*s;D[o+2]+=h.d[i*3+2]*s}for(const n in h.j){const a=J[n]??=[0,0,0];for(let q=0;q<3;q++)a[q]+=h.j[n][q]*w[k]}}
 const P=new Float32Array(B.n*3);for(let i=0;i<P.length;i++)P[i]=B.P[i]+D[i];chest(P,B.n,i=>B.part[i]===0,4,D);return{D,J,P,N:normals(P,B.idx),thin:c.tall<-1?.5:0}};
// the chest is one calm, round shape, the way cloth lies over it
function chest(P,n0,ok,it,D){const G=.011,nx=33,ny=31,x0=-.176,y0=1.14,Z=new Float32Array(nx*ny).fill(-9),C=new Float32Array(nx*ny),L=[];for(let i=0;i<n0;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(!ok(i)||z<.03||Math.abs(x)>.17||y<y0+.004||y>1.46)continue;L.push(i);const a=Math.round((x-x0)/G),b=Math.round((y-y0)/G);if(a<0||b<0||a>=nx||b>=ny)continue;const o=b*nx+a;if(!C[o])Z[o]=0;Z[o]+=z;C[o]++}
 for(let o=0;o<Z.length;o++)if(C[o])Z[o]/=C[o];for(let k=0;k<40;k++){const Q=Z.slice();let gap=0;for(let o=0;o<Z.length;o++)if(Q[o]<-5){let s=0,n=0;const a=o%nx,b=o/nx|0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=a+u,d=b+v;if(c<0||d<0||c>=nx||d>=ny)continue;const q=Q[d*nx+c];if(q>-5){s+=q;n++}}if(n)Z[o]=s/n;else gap=1}if(!gap)break}
 for(let k=0;k<it;k++){const Q=Z.slice();for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const l=Q[b*nx+Math.max(0,a-1)],r=Q[b*nx+Math.min(nx-1,a+1)],u=Q[Math.max(0,b-1)*nx+a],d=Q[Math.min(ny-1,b+1)*nx+a];Z[b*nx+a]=Q[b*nx+a]*.4+(l+r+u+d)*.15}}
 for(const i of L){const x=P[i*3],y=P[i*3+1],w=Math.exp(-(((Math.abs(x)-.065)/.085)**4)-(((y-1.31)/.105)**4));if(w<.01)continue;const X=Math.max(0,Math.min(nx-1.001,(x-x0)/G)),Y=Math.max(0,Math.min(ny-1.001,(y-y0)/G)),a=X|0,b=Y|0,f=X-a,g=Y-b,o=b*nx+a,z=(Z[o]*(1-f)+Z[o+1]*f)*(1-g)+(Z[o+nx]*(1-f)+Z[o+nx+1]*f)*g,d=(z-P[i*3+2])*w;P[i*3+2]+=d;if(D)D[i*3+2]+=d}}
/* ---- the figure: a man and a woman with measures of their own; every slider changes measures, not muscles ---- */
// Half widths and depths in metres for the resting pose (1.88 m to the crown; the real height comes from "tall").
const lerpT=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const a=t[i-1],b=t[i],f=(x-a[0])/(b[0]-a[0]),k=f*f*(3-2*f);return a[1]+(b[1]-a[1])*(f*.5+k*.5)}return t[t.length-1][1]},bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const FIG=[   // 0 man, 1 woman
 {w:[[.90,.150],[1,.160],[1.05,.158],[1.1,.150],[1.15,.143],[1.2,.140],[1.25,.143],[1.3,.151],[1.35,.160],[1.4,.166],[1.45,.168],[1.5,.150]],
  f:[[.90,.085],[.95,.098],[1,.104],[1.05,.106],[1.1,.106],[1.15,.106],[1.2,.108],[1.25,.115],[1.3,.126],[1.35,.134],[1.4,.132],[1.45,.116],[1.5,.098],[1.55,.090]],
  b:[[.90,-.090],[.95,-.104],[1,-.108],[1.05,-.096],[1.1,-.078],[1.15,-.066],[1.2,-.064],[1.25,-.070],[1.3,-.079],[1.35,-.086],[1.4,-.088],[1.45,-.084],[1.5,-.074],[1.55,-.066]],
  leg:[[.10,.036],[.18,.039],[.28,.049],[.38,.056],[.46,.053],[.54,.056],[.62,.065],[.72,.073],[.82,.078],[.90,.078],[1.0,.064]],arm:[[0,.054],[.35,.049],[.7,.045],[1,.041],[1.25,.042],[1.6,.034],[2,.027]],
  J:{arm:[.206,1.494,.010],elbow:[.241,1.232,-.004],palm:[.250,.955,.034],leg:[.096,1.002,-.002],knee:[.122,.547,.012],foot:[.140,.0836,-.006]},hand:1},
 {w:[[.84,.158],[.90,.160],[.96,.158],[1.02,.151],[1.08,.1405],[1.14,.1295],[1.2,.1235],[1.25,.1215],[1.3,.125],[1.36,.131],[1.42,.135],[1.46,.135],[1.5,.128]],
  f:[[.90,.082],[.95,.092],[1,.096],[1.05,.097],[1.1,.096],[1.15,.093],[1.2,.094],[1.25,.099],[1.31,.107],[1.37,.109],[1.42,.103],[1.46,.093],[1.5,.083],[1.55,.080]],
  b:[[.86,-.090],[.92,-.102],[.98,-.107],[1.04,-.098],[1.1,-.081],[1.16,-.066],[1.22,-.060],[1.27,-.061],[1.32,-.064],[1.35,-.068],[1.4,-.071],[1.45,-.069],[1.5,-.063],[1.55,-.060]],
  leg:[[.10,.030],[.18,.033],[.28,.043],[.38,.049],[.46,.046],[.54,.050],[.62,.060],[.72,.070],[.82,.077],[.90,.079],[1.0,.066]],arm:[[0,.041],[.35,.038],[.7,.035],[1,.032],[1.25,.033],[1.6,.027],[2,.0215]],
  J:{arm:[.163,1.490,.004],elbow:[.202,1.234,-.010],palm:[.222,.968,.026],leg:[.090,1.002,-.004],knee:[.106,.547,.008],foot:[.118,.0836,-.010]},hand:.90}];
const figure=c=>{   // the measures of this very person
 const F=FIG[c.sex?1:0],s=c.sex?1:0,fat=c.fat||0,big=Math.max(0,fat),thin=Math.max(0,-fat),m=c.arms||0,mu=Math.max(0,m),v=k=>c[k]||0,kid=c.tall<-1?-c.tall-1:0;
 // the belly begins under the chest and ends at the hips; its upper and lower part have sliders of their own
 const paunch=y=>Math.exp(-(Math.abs((y-1.155)/(y>1.155?.150:.118))**2.3)),B0=v('belly'),bu=v('bellyU'),bd=v('bellyD'),wy=y=>y-v('waistY')*.050*bell(y,1.2,.15),lean=y=>v('pose')*.016*ss(1.18,1.42,y);
 const w=y=>lerpT(F.w,wy(y))*(1+big*(.24+.30*bell(y,1.17,.13)+.08*bell(y,1.0,.1))-thin*(.12+.04*bell(y,1.2,.12)))*(1+v('waist')*(v('waist')>0?.30:.22)*bell(y,1.19,.115))*(1+v('hips')*(v('hips')>0?.27:.18)*bell(y,.99,.12))*(1+Math.max(0,B0)*.16*paunch(y)+Math.max(0,bu)*.08*bell(y,1.23,.075)+Math.max(0,bd)*.08*bell(y,1.04,.07))*(1+v('sides')*(v('sides')>0?.20:.10)*bell(y,1.105,.062))*(1+v('chestW')*.16*bell(y,1.32,.10))*(1+v('back')*.15*bell(y,1.37,.10))*(1+(v('shoulders')*.13+mu*(s?.07:.17)-Math.max(0,-m)*.05)*ss(1.24,1.42,y));
 const f=y=>lerpT(F.f,y)*(1+big*.22-thin*.08)+big*.095*paunch(y)+B0*(B0>0?.130:.028)*paunch(y)+bu*(bu>0?.062:.018)*bell(y,1.215,.075)+bd*(bd>0?.095:.024)*bell(y,1.075,.068)+v('chestW')*.012*bell(y,1.33,.10)+(s?0:mu*.018+v('bust')*(v('bust')>0?.042:.024))*bell(y,1.36,.075)+lean(y);
 const b=y=>lerpT(F.b,y)*(1+big*.26-thin*.07)-v('butt')*(v('butt')>0?.055:.030)*bell(y,.985,.10)-v('sides')*.012*bell(y,1.105,.07)-v('back')*.016*bell(y,1.38,.1)+lean(y);
 const leg=y=>lerpT(F.leg,y)*(1+big*(.16+.34*ss(.5,.85,y))-thin*(.10+.08*ss(.4,.8,y)))*(1+(v('legs')*(v('legs')>0?.36:.26)+v('hips')*.09)*ss(.50,.70,y))*(1+v('knee')*.20*bell(y,.52,.085))*(1+v('calf')*.30*bell(y,.36,.13))*(1+v('ankle')*.28*bell(y,.12,.10))*(1+mu*(s?.05:.14));
 const arm=t=>lerpT(F.arm,t)*(1+big*(.20+.30*(1-ss(.6,1.3,t)))-thin*(.08+.06*(1-ss(.6,1.3,t))))*(1+(mu*(s?.28:.55)-Math.max(0,-m)*.12)*(1-ss(.7,1.7,t)*.6))*(1+v('upper')*(v('upper')>0?.38:.26)*(1-ss(.75,1.15,t)))*(1+v('fore')*.30*ss(.8,1.15,t)*(1-ss(1.7,1.95,t)*.8))*(1+v('wrist')*.26*ss(1.55,1.95,t));
 let side=0;for(let y=.94;y<1.17;y+=.02)side=Math.max(side,w(y)-(y-.955)*.18);
 const wide=1+v('shoulders')*.20+mu*(s?.03:.11)+big*.06-thin*.03,J={},push=Math.max(0,side+.012-F.J.palm[0]+F.arm[6][1]+(s?0:.012));
 for(const k in F.J){const [x,y,z]=F.J[k];J[k]=[x,y,z]}J.arm[0]*=wide;const dx=J.arm[0]-F.J.arm[0];J.elbow[0]+=dx+push*.45;J.palm[0]+=dx*.8+push*.8;
 for(const k of ['arm','elbow','palm']){J[k][1]-=v('slope')*.024;J[k][2]+=-v('pose')*(k==='arm'?.014:.010)}{const q=1+v('armL')*.11,y=J.arm[1];J.elbow[1]=y+(J.elbow[1]-y)*q;J.palm[1]=y+(J.palm[1]-y)*q}
 // the legs stand under the hips with room between them, whatever their size
 const r8=leg(.82),k8=r8/lerpT(F.leg,.82);J.leg[0]=r8*(s?1.10:1.16);J.knee[0]*=1+(k8-1)*.80;J.foot[0]*=1+(k8-1)*.55;
 const L=v('legL')*.065;return{w,f,b,leg,arm,J,L,s,bustY:1.318+v('bustY')*.030,bustX:.066*(1+v('bustW')*.22),bust:s?Math.max(.006,.033+v('bust')*(v('bust')>0?.040:.025)+big*.020-thin*.007):0,hand:F.hand*(1+v('hands')*.20+big*.03-thin*.02),foot:(s?.93:1)*(1+v('feet')*.18),bic:v('bic'),neck:1+v('neck')*.22+big*.16-thin*.04+(s?-.05:.03)+mu*(s?.02:.10)}};
// kilograms of this figure: the trunk as ovals, the limbs as round bars, the head as it is
W.mass=c=>{const Q=figure(c);let v=.0062;for(let y=.92;y<1.5;y+=.02)v+=Math.PI*Q.w(y)*(Q.f(y)-Q.b(y))/2*.02;for(let y=.02;y<.92;y+=.02)v+=2*Math.PI*Q.leg(Math.max(.1,y))**2*.02;for(let t=0;t<2.2;t+=.1)v+=2*Math.PI*Q.arm(Math.min(2,t))**2*.026;return v*1290*(1+(c.tall||0)*.075)**3};
let FB=[];   // the two resting bodies: base mesh, weights without steps, its own measures
function figBase(s){if(FB[s])return FB[s];const n=B.n,P=Float32Array.from(B.P),jo={};
 if(s){const h=W.ch.sex;for(let i=0;i<h.i.length;i++)for(let a=0;a<3;a++)P[h.i[i]*3+a]+=h.d[i*3+a]*h.s;Object.assign(jo,h.j)}
 const mb=MARK3D.meta.bones,j=k=>mb[k].map((v,a)=>v+(jo[k]?.[a]||0));
 // six zones: trunk, leg, shin, foot, upper arm, forearm, hand; the borders are soft
 const names=['hips','spine','chest','neck','head'];for(const q of [-1,1])for(const a of ['clav','arm','elbow','palm','leg','knee','foot'])names.push(a+q);const Z={leg:1,knee:2,foot:3,arm:4,elbow:5,palm:6},K=7;let w=new Float32Array(n*K);
 for(let i=0;i<n;i++)for(let a=0;a<4;a++){const m=names[B.si[i*4+a]]||'hips';w[i*K+(Z[m.replace(/-?1$/,'')]||0)]+=B.sw[i*4+a]/255}
 const weld=new Map(),same=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4);const q=weld.get(k);if(q===undefined)weld.set(k,i);same[i]=q??i}
 const ed=[];for(let t=0;t<B.idx.length;t+=3)for(let q=0;q<3;q++)ed.push(same[B.idx[t+q]],same[B.idx[t+(q+1)%3]]);
 const even=(A,k,it,ok)=>{for(let r=0;r<it;r++){const S=new Float32Array(n*k),c=new Float32Array(n);for(let e=0;e<ed.length;e+=2){const a=ed[e],b=ed[e+1];for(let q=0;q<k;q++){S[a*k+q]+=A[b*k+q];S[b*k+q]+=A[a*k+q]}c[a]++;c[b]++}for(let i=0;i<n;i++)if(c[i]&&(!ok||ok(i)))for(let q=0;q<k;q++)A[i*k+q]=A[i*k+q]*.35+S[i*k+q]/c[i]*.65}for(let i=0;i<n;i++)if(same[i]!==i)for(let q=0;q<k;q++)A[i*k+q]=A[same[i]*k+q];return A};
 even(w,K,7);even(P,3,s?3:1,i=>B.P[i*3+1]>.2&&B.P[i*3+1]<1.5&&w[i*K+6]<.1&&w[i*K+3]<.1);even(P,3,s?30:12,i=>B.P[i*3+1]>1.20&&B.P[i*3+1]<1.47&&P[i*3+2]>.045&&Math.abs(P[i*3])<.185&&w[i*K]>.45);if(s)chest(P,n,i=>B.part[i]===0,9);   // muscles and folds of the base are calmed
 const smooth=A=>{const n=A.length;for(let r=0;r<2;r++){const o=A.slice();for(let i=1;i<n-1;i++)A[i]=(o[i-1]+2*o[i]+o[i+1])/4}return A},fill=A=>{for(let i=1;i<A.length;i++)if(!A[i])A[i]=A[i-1];for(let i=A.length-2;i>=0;i--)if(!A[i])A[i]=A[i+1];return A};
 const Y0=.86,DY=.02,NY=37,tw=new Float32Array(NY),tf=new Float32Array(NY),tb=new Float32Array(NY);for(let i=0;i<n;i++){if(w[i*K]<.62)continue;const y=P[i*3+1],b=Math.round((y-Y0)/DY),x=Math.abs(P[i*3]),z=P[i*3+2];for(let u=-1;u<=1;u++){const q=b+u;if(q<0||q>=NY)continue;tw[q]=Math.max(tw[q],x);if(x<.12){tf[q]=Math.max(tf[q],z);tb[q]=Math.min(tb[q],z)}}}
 // below the hips the trunk keeps its measure
 for(let q=0;q<NY;q++)if(Y0+q*DY<1.0){const k=Math.round((1.0-Y0)/DY);tw[q]=tw[k]}for(let q=0;q<NY;q++)if(Y0+q*DY<.95){const k=Math.round((.95-Y0)/DY);tf[q]=tf[k];tb[q]=tb[k]}
 [tw,tf,tb].forEach(A=>smooth(fill(A)));const read=(A,y)=>{const x=cl((y-Y0)/DY,0,NY-1.001),i=x|0;return A[i]+(A[i+1]-A[i])*(x-i)};
 // legs and arms around their bones
 const Jn=k=>j(k+'1'),axis=(A,p)=>{let best=null;for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l2=d[0]**2+d[1]**2+d[2]**2;let t=((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l2;const lo=i?0:-9,hi=i<A.length-2?1:9;t=cl(t,lo,hi);const c=[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t],e=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(!best||e<best.e)best={e,i,t,c}}return best};
 const LA=['leg','knee','foot'].map(Jn),AA=['arm','elbow','palm'].map(Jn),lr=new Float32Array(48),lc=new Float32Array(48),ar=new Float32Array(26),ac=new Float32Array(26);
 for(let i=0;i<n;i++){const p=[Math.abs(P[i*3]),P[i*3+1],P[i*3+2]],wl=w[i*K+1]+w[i*K+2],wa=w[i*K+4]+w[i*K+5];if(wl>.75){const a=axis(LA,p),q=Math.round(p[1]/.02);if(q>=0&&q<48){lr[q]+=Math.sqrt(a.e);lc[q]++}}if(wa>.75){const a=axis(AA,p),q=Math.round((a.i+a.t)*10)+2;if(q>=0&&q<26){ar[q]+=Math.sqrt(a.e);ac[q]++}}}
 for(let q=0;q<48;q++)if(lc[q]>3)lr[q]/=lc[q];else lr[q]=0;for(let q=0;q<26;q++)if(ac[q]>3)ar[q]/=ac[q];else ar[q]=0;smooth(fill(lr));smooth(fill(ar));
 const rl=y=>{const x=cl(y/.02,0,46.99),i=x|0;return lr[i]+(lr[i+1]-lr[i])*(x-i)},ra=t=>{const x=cl(t*10+2,0,24.99),i=x|0;return ar[i]+(ar[i+1]-ar[i])*(x-i)};
 return FB[s]={P,w,K,even,read,tw,tf,tb,axis,LA,AA,rl,ra,j,Jn}}
// the lower edge of a rolled collar goes under the cloth: when it only touched the cloth, a dark slit was seen from near
const rollOf=p=>p.roll??=(()=>{if(!/^(tee|longsleeve|sweater)$/.test(p.of||p.k))return[];const E=new Map(),w=p.weld,P=p.P,ok=i=>!p.main[i]&&p.cls[i]===9&&P[i*3+1]>1.5;for(let t=0;t<p.idx.length;t+=3)for(let q=0;q<3;q++){const a=w[p.idx[t+q]],b=w[p.idx[t+(q+1)%3]];if(a===b||!ok(a)||!ok(b))continue;const e=Math.min(a,b)*65536+Math.max(a,b);E.set(e,(E.get(e)||0)+1)}
 const F=new Map(),face=new Set();for(let t=0;t<p.idx.length;t+=3)for(let q=0;q<3;q++){const a=w[p.idx[t+q]],b=w[p.idx[t+(q+1)%3]];if(a===b||!p.main[a]||!p.main[b]||P[a*3+1]<1.5||P[b*3+1]<1.5||Math.hypot(P[a*3],P[a*3+2])>.13)continue;const e=Math.min(a,b)*65536+Math.max(a,b);F.set(e,(F.get(e)||0)+1)}for(const [e,c] of F)if(c===1){face.add(e/65536|0);face.add(e%65536)}
 p.facing=[];for(let i=0;i<p.n;i++)if(face.has(w[i])&&p.main[i])p.facing.push(i);   // the turned-in edge of the cloth itself
 const rim=new Set();for(const [e,c] of E)if(c===1){rim.add(e/65536|0);rim.add(e%65536)}const cz=.0,at=i=>Math.atan2(P[i*3],P[i*3+2]-cz),r=i=>Math.hypot(P[i*3],P[i*3+2]-cz),L=[...rim],out=new Set(L.filter(i=>L.some(j=>{let d=Math.abs(at(i)-at(j));d=Math.min(d,6.2832-d);return d<.09&&r(i)-r(j)>.006})));const o=[];for(let i=0;i<p.n;i++)if(out.has(w[i]))o.push(i);return o})();
const turnTo=(a,b)=>{const la=Math.hypot(...a),lb=Math.hypot(...b),u=a.map(v=>v/la),q=b.map(v=>v/lb),v=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]],c=u[0]*q[0]+u[1]*q[1]+u[2]*q[2],k=1/(1+c);return p=>{const x=[v[1]*p[2]-v[2]*p[1],v[2]*p[0]-v[0]*p[2],v[0]*p[1]-v[1]*p[0]],y=[v[1]*x[2]-v[2]*x[1],v[2]*x[0]-v[0]*x[2],v[0]*x[1]-v[1]*x[0]];return[p[0]+x[0]+y[0]*k,p[1]+x[1]+y[1]*k,p[2]+x[2]+y[2]*k]}};
W.shape=(c,old)=>{if(old)return shapeOld(c);
 const Q=figure(c),A=figBase(c.sex?1:0),n=B.n,K=A.K,P=new Float32Array(n*3),D=new Float32Array(n*3),J={},{read,rl,ra}=A;
 // longer legs raise the hips, the trunk above gives way; the shoulders stay
 const up=y=>y<1.0?Q.L*ss(.05,1.0,y)*(y/1.0):Q.L*(1-ss(1.0,1.5,y)),Ty=y=>y+(y<1?Q.L*y:Q.L*(1-ss(1.0,1.5,y)));
 const nl=['leg','knee','foot'].map(k=>[Q.J[k][0],Ty(Q.J[k][1]),Q.J[k][2]]),na=['arm','elbow','palm'].map(k=>Q.J[k]),RL=[0,1].map(i=>turnTo([0,1,2].map(a=>A.LA[i+1][a]-A.LA[i][a]),[0,1,2].map(a=>nl[i+1][a]-nl[i][a]))),RA=[0,1].map(i=>turnTo([0,1,2].map(a=>A.AA[i+1][a]-A.AA[i][a]),[0,1,2].map(a=>na[i+1][a]-na[i][a])));
 const limb=(p,L,N,R,k)=>{const a=A.axis(L,p),d=[p[0]-a.c[0],p[1]-a.c[1],p[2]-a.c[2]];let r=R[a.i](d);const s=k(a,p);r=r.map(v=>v*s);const u=N[a.i],v=N[a.i+1];return[u[0]+(v[0]-u[0])*a.t+r[0],u[1]+(v[1]-u[1])*a.t+r[1],u[2]+(v[2]-u[2])*a.t+r[2]]};
 const kl=(a,p)=>Q.leg(p[1])/Math.max(.02,rl(p[1])),ka=(a,p)=>{const t=a.i+a.t;if(Q.bic&&t<1.05){const z=p[2]-a.c[2],r=Math.hypot(p[0]-a.c[0],p[1]-a.c[1],z)||1,f=z/r;return Q.arm(cl(t,0,2))/Math.max(.012,ra(cl(t,-.1,2)))*(1+Q.bic*bell(t,.56,.27)*(Q.bic>0?.62*ss(-.25,.85,f)+.16*ss(.1,-.8,f):.30*ss(-.25,.85,f)))}return Q.arm(cl(t,0,2))/Math.max(.012,ra(cl(t,-.1,2)))};
 for(let i=0;i<n;i++){const o=i*3,s=A.P[o]<0?-1:1,p=[Math.abs(A.P[o]),A.P[o+1],A.P[o+2]],w=A.w.subarray(i*K,i*K+K),r=[0,0,0],add=(q,k)=>{for(let a=0;a<3;a++)r[a]+=q[a]*k};
  if(w[0]>0){const y=p[1],tw=read(A.tw,y),tf=read(A.tf,y),tb=read(A.tb,y),kx=Q.w(y)/Math.max(.05,tw),f=Q.f(y),b=Q.b(y),mid=(tf+tb)/2,m2=(f+b)/2,h=(tf-tb)/2,h2=(f-b)/2,e=ss(1.50,1.57,y);let x=p[0]*kx,z=m2+(p[2]-mid)*h2/h;
    if(Q.bust&&z>m2){const g=Math.exp(-((Math.max(0,Math.hypot((x-Q.bustX)/1.08,(y-Q.bustY)*(y<Q.bustY?1.18:.80))-.012)/.047)**2))+.30*Math.exp(-((x/.10)**2)-(((y-Q.bustY)/.07)**2));z+=Q.bust*g*ss(m2,m2+.04,z)}
    const nk=Q.neck,xn=p[0]*nk,zn=.012+(p[2]-.012)*nk;x+=(xn-x)*e;z+=(zn-z)*e;add([x,Ty(y),z],w[0])}
  if(w[1]+w[2]>0)add(limb(p,A.LA,nl,RL,kl),w[1]+w[2]);
  if(w[3]>0){const a=MARK3D.meta.bones.foot1,b=nl[2],k=Q.foot,out=.14,x=(Math.abs(B.P[o])-a[0])*k*(Q.s?.93:1),z=(B.P[o+2]-a[2])*k;add([b[0]+x*Math.cos(out)+z*Math.sin(out),B.P[o+1],b[2]+z*Math.cos(out)-x*Math.sin(out)],w[3])}   // a flat sole, toes a little outwards
  if(w[4]+w[5]>0)add(limb(p,A.AA,na,RA,ka),w[4]+w[5]);
  if(w[6]>0){const d=RA[1]([0,1,2].map(a=>p[a]-A.AA[2][a]));add([0,1,2].map(a=>na[2][a]+d[a]*Q.hand),w[6])}
  P[o]=r[0]*s;P[o+1]=r[1];P[o+2]=r[2]}
 {const E=new Float32Array(P.length);for(let i=0;i<P.length;i++)E[i]=P[i]-A.P[i];A.even(E,3,9,i=>A.P[i*3+1]>.84&&A.P[i*3+1]<1.12&&A.w[i*K+6]<.05&&A.w[i*K+4]+A.w[i*K+5]<.05);for(let i=0;i<P.length;i++)P[i]=A.P[i]+E[i]}   // trunk and thigh flow into each other
 for(let i=0;i<P.length;i++)D[i]=P[i]-B.P[i];chest(P,B.n,i=>B.part[i]===0,Q.s?1:4,D);
 const mb=MARK3D.meta.bones;for(const s of [-1,1]){const put=(k,q)=>{const m=mb[k+s];J[k+s]=[q[0]*s-m[0],q[1]-m[1],q[2]-m[2]]};['leg','knee','foot'].forEach((k,i)=>put(k,nl[i]));['arm','elbow','palm'].forEach((k,i)=>put(k,na[i]))}
 J.hips=[0,Q.L*.9,0];
 return{D,J,P,N:normals(P,B.idx),thin:c.tall<-1?.5:0,fit:c.sex?.50:.68,sex:Q.s,big:['fat','belly','bellyU','bellyD'].some(k=>c[k]>1)}};
function normals(P,idx){const N=new Float32Array(P.length);for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of [a,b,c]){N[o]+=x;N[o+1]+=y;N[o+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
W.normals=normals;
/* ---- pieces ---- */
// more clothes from the same patterns: shorter, sleeveless, looser, flared. c: height of the new edge for the trunk, sleeves, legs
const CUTS={croptee:{of:'tee',c:{0:1.165}},oversize:{of:'tee',loose:3.2},topsport:{of:'tank',c:{0:1.225},loose:.6},cropsweater:{of:'sweater',c:{0:1.15}},knitvest:{of:'sweater',c:{1:1.44}},sleeveless:{of:'turtleneck',c:{1:1.435}},crophoodie:{of:'hoodie',c:{0:1.15}},bighoodie:{of:'hoodie',loose:2.1},shortblouse:{of:'blouse',c:{0:1.155}},threequarter:{of:'longsleeve',c:{1:1.14}},
 minidress:{of:'dress',c:{0:.75}},mididress:{of:'longdress',c:{0:.47}},summerdress:{of:'longdress',c:{0:.62,1:1.435}},bodycon:{of:'knitdress',loose:.35},knitmini:{of:'knitdress',c:{0:.76}},
 cropdenim:{of:'denimjacket',c:{0:1.165}},cropleather:{of:'leatherjacket',c:{0:1.15}},croppuffer:{of:'puffer',c:{0:1.16}},denimvest:{of:'denimjacket',c:{1:1.435}},shortcoat:{of:'coat',c:{0:.84}},longvest:{of:'cardigan',c:{1:1.435}},
 capri:{of:'slim',c:{3:.33}},anklejeans:{of:'jeans',c:{3:.19}},baggy:{of:'jeans',loose:3},flare:{of:'slim',flare:[.50,.052]},palazzo:{of:'wide',loose:1.7},minishorts:{of:'shorts',c:{3:.79}},bermudashorts:{of:'classic',c:{3:.55}},cycleshorts:{of:'leggings',c:{3:.61}},miniskirt:{of:'skirt',c:{0:.79}},tennis:{of:'pleated',c:{0:.80}},midiskirt:{of:'longskirt',c:{0:.45}},
 undershort:{of:'under',c:{3:.88}},ankleboots:{of:'highboots',over:.21}};
function recut(k,v){const o=piece(v.of),n=o.n,p={...o,k,of:v.of,loose:v.loose||1,P:o.P.slice(),hem:o.hem.slice(),g:o.g},B0=B.P,kind=i=>{const c=o.cls[i];return c===2?1:c===4?3:c===1||c===3?c:0},c=v.c||{};let I=o.idx;
 if(v.flare)for(let i=0;i<n;i++)if(kind(i)===3){const y=p.P[i*3+1],s=p.P[i*3]<0?-1:1,t=ss(v.flare[0],.09,y),cx=s*(.163+(.547-y)*.1),x=p.P[i*3]-cx,z=p.P[i*3+2]-.022,l=Math.hypot(x,z)||1;p.P[i*3]+=x/l*v.flare[1]*t;p.P[i*3+2]+=z/l*v.flare[1]*t}
 for(const q in c){const y0=c[q],out=[],low=i=>kind(i)===+q&&p.P[i*3+1]<y0,mv=new Set();
  for(let t=0;t<I.length;t+=3){const a=[I[t],I[t+1],I[t+2]],m=a.filter(low);if(m.length===3)continue;if(m.length&&a.some(i=>!o.main[i]))continue;if(a.some(i=>!o.main[i]&&kind(i)===+q&&p.P[i*3+1]<y0+.012))continue;for(const i of m)mv.add(i);out.push(...a)}
  for(const i of mv)p.P[i*3+1]=y0;for(let i=0;i<n;i++)if(kind(i)===+q&&o.main[i])p.hem[i]=Math.min(p.hem[i],cl((p.P[i*3+1]-y0)/.12*255,0,255));I=out}
 if(v.over)I=[...I].reduce((r,_,t,A)=>{if(t%3===0&&![A[t],A[t+1],A[t+2]].every(i=>p.P[i*3+1]>v.over))r.push(A[t],A[t+1],A[t+2]);return r},[]);if(v.over)for(const i of I)if(p.P[i*3+1]>v.over)p.P[i*3+1]=v.over;
 p.idx=Uint16Array.from(I);const used=new Uint8Array(n);for(const i of I)used[i]=1;p.main=o.main.map((m,i)=>m&&used[i]?1:0);
 if(p.near&&Object.keys(c).length){const L=[];for(let i=0;i<n;i++)if(p.main[i])L.push(i);p.near=o.near.slice();for(let i=0;i<n;i++)if(used[i]&&!o.main[i])for(let q=0;q<3;q++)if(!used[p.near[i*3+q]]){let b=0,e=9;for(const j of L){const d=(p.P[i*3]-p.P[j*3])**2+(p.P[i*3+1]-p.P[j*3+1])**2+(p.P[i*3+2]-p.P[j*3+2])**2;if(d<e){e=d;b=j}}p.near[i*3+q]=b}}
 weldOf(p);p.hy=9;for(const i of I)if(p.main[i]&&p.cls[i]===0)p.hy=Math.min(p.hy,p.P[i*3+1]);p.off=new Float32Array(n*3);for(let i=0;i<n;i++)for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++)s+=B0[p.I[i*3+q]*3+a]*p.w[i*3+q];p.off[i*3+a]=p.P[i*3+a]-s}
 if(p.loose>1.5){const A=new Float32Array(n*3),c=new Float32Array(n);for(let r=0;r<14;r++){A.fill(0);c.fill(0);for(const e of p.ed){const a=e/65536|0,b=e%65536;for(let q=0;q<3;q++){A[a*3+q]+=p.off[b*3+q];A[b*3+q]+=p.off[a*3+q]}c[a]++;c[b]++}for(let i=0;i<n;i++)if(c[i]&&p.main[i])for(let q=0;q<3;q++)p.off[i*3+q]+=.6*(A[i*3+q]/c[i]-p.off[i*3+q])}for(let i=0;i<n;i++){const j=p.weld[i];if(j!==i)for(let q=0;q<3;q++)p.off[i*3+q]=p.off[j*3+q]}for(let i=0;i<n;i++)for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++)s+=B0[p.I[i*3+q]*3+a]*p.w[i*3+q];p.P[i*3+a]=s+p.off[i*3+a]}}   // wide cloth hangs evenly
 if(o.cov){p.cov=o.cov.slice();for(let i=0;i<B.n;i++){const y=B0[i*3+1],t=B.part[i];const cut=t===3?c[1]:t===1?(c[3]??c[0]):c[0];if(cut!==undefined&&y<cut+.022||v.over&&y>v.over-.02)p.cov[i>>3]&=~(1<<(7-(i&7)))}}
 pieces.set(k,p);return p}
W.cuts=CUTS;
// Below the hips a skirt or a coat goes with the thigh that is under it, as trousers do: otherwise a raised knee comes out through the cloth.
// Between the legs the cloth belongs to both, so it stays one piece.
function hang(p){const {P,n,si,sw}=p,names=['hips','spine','chest','neck','head'];for(const q of [-1,1])for(const a of ['clav','arm','elbow','palm','leg','knee','foot'])names.push(a+q);
 const part=Array.from({length:20},(_,b)=>/^leg/.test(names[b])?1:/^(knee|foot)/.test(names[b])?2:0),H=.02,rows=W.legRows??=(()=>{const R=[];for(let v=0;v<B.n;v++){const y=B.P[v*3+1];if(y>1.08||B.part[v]===3)continue;let t=0,l=0;for(let j=0;j<4;j++){const w=B.sw[v*4+j]/255,z=part[B.si[v*4+j]];if(z)t+=w;if(z===2)l+=w}(R[y/H|0]??=[]).push([Math.abs(B.P[v*3]),y,B.P[v*3+2],t,l])}return R})(),acc=new Float32Array(20),L=names.indexOf('leg-1'),K=names.indexOf('knee-1'),R=names.indexOf('leg1'),K1=names.indexOf('knee1');
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(p.cls[i]||y>1.03)continue;let s=1e-9,t=0,l=0;const c=y/H|0;for(let r=c-2;r<=c+2;r++)for(const q of rows[r]||[]){const d=(Math.abs(x)-q[0])**2+(y-q[1])**2+(z-q[2])**2,w=1/(d*d+1e-7);s+=w;t+=q[3]*w;l+=q[4]*w}
  t/=s;l/=s;let top=0;for(const q of rows[c]||[])top=Math.max(top,q[2]);
  // the front that stands away from the thigh sinks onto it when the knee goes up
  t-=t*cl((z-top-.045)/Math.max(.12,.99-y)*.8,0,.15)*ss(-.02,.04,z);l=Math.min(l,t);const side=ss(-.055,.055,x),k=ss(1.03,.99,y);acc.fill(0);for(let j=0;j<4;j++)acc[si[i*4+j]]+=sw[i*4+j]/255*(1-k);acc[0]+=(1-t)*k;acc[L]+=(t-l)*(1-side)*k;acc[R]+=(t-l)*side*k;acc[K]+=l*(1-side)*k;acc[K1]+=l*side*k;if(side<.5){acc[R]+=acc[K1];acc[K1]=0}else{acc[L]+=acc[K];acc[K]=0}for(let b=0;b<20;b++)acc[b]*=255;top4(acc,si,sw,i)}}
function piece(k){let p=pieces.get(k);if(p)return p;if(CUTS[k])return recut(k,CUTS[k]);const g=M.g[k];if(!g)return null;if(k==='sandals')g.foot=1;const n=g.n,q=new Uint16Array(raw,g.pos,n*3),P=new Float32Array(n*3);for(let i=0;i<q.length;i++)P[i]=M.lo[i%3]+q[i]/65535*M.sz[i%3];
 p={k,g,n,P,I:new Uint16Array(raw,g.b,n*3),bw:new Uint8Array(raw,g.bw,n*2),hem:new Uint8Array(raw,g.hem,n),zone:new Uint8Array(raw,g.zone,n),fz:new Uint8Array(raw,g.fz,n),cls:new Uint8Array(raw,g.cls,n),idx:new Uint16Array(raw,g.idx,g.ni),cov:g.cov===undefined?null:new Uint8Array(raw,g.cov,B.n+7>>3),si:new Uint8Array(n*4),sw:new Uint8Array(n*4)};
 p.w=new Float32Array(n*3);for(let i=0;i<n;i++){const a=p.bw[i*2]/255,b=p.bw[i*2+1]/255;p.w[i*3]=1-a-b;p.w[i*3+1]=a;p.w[i*3+2]=b}
 if(g.si!==undefined){p.si.set(new Uint8Array(raw,g.si,n*4));p.sw.set(new Uint8Array(raw,g.sw,n*4))}else{const acc=new Float32Array(20);for(let i=0;i<n;i++){acc.fill(0);for(let q=0;q<3;q++){const v=p.I[i*3+q];for(let j=0;j<4;j++)acc[B.si[v*4+j]]+=B.sw[v*4+j]*p.w[i*3+q]}top4(acc,p.si,p.sw,i)}}
 if(/skirt|pleated|pencil|dress|coat|parka/.test(k)){   // the skirt parts were wound inside out: every part faces away from the body
  const up=new Int32Array(n).map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},sum=new Map(),I=p.idx=p.idx.slice();for(let t=0;t<I.length;t+=3){up[find(I[t])]=find(I[t+1]);up[find(I[t+1])]=find(I[t+2])}
  for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],q=(uy*vz-uz*vy)*(P[a]+P[b]+P[c])+(ux*vy-uy*vx)*(P[a+2]+P[b+2]+P[c+2]),r=find(I[t]);sum.set(r,(sum.get(r)||0)+(P[a+1]<1.04?q:0))}
  for(let t=0;t<I.length;t+=3)if(sum.get(find(I[t]))<0)[I[t+1],I[t+2]]=[I[t+2],I[t+1]]}
 if(/dress|skirt/.test(k)){   // a skirt never hangs on a hand
  const arm=W.armBones??=(()=>{const x=new Float32Array(20),y=new Float32Array(20),c=new Float32Array(20);for(let i=0;i<B.n;i++)for(let j=0;j<4;j++){const w=B.sw[i*4+j],b=B.si[i*4+j];x[b]+=w*Math.abs(B.P[i*3]);y[b]+=w*B.P[i*3+1];c[b]+=w}return Array.from(c,(q,b)=>q>0&&x[b]/q>.185&&y[b]/q>.7?1:0)})();
  for(let i=0;i<n;i++)if(P[i*3+1]<1.0&&(p.cls[i]&15)===0){let t=0,o=i*4;for(let j=0;j<4;j++)if(arm[p.si[o+j]])p.sw[o+j]=0;else t+=p.sw[o+j];if(t<14){let b=0,d=9;for(let v=0;v<B.n;v+=2){let m=0;for(let j=0;j<4;j++)if(arm[B.si[v*4+j]])m+=B.sw[v*4+j];if(m>0)continue;const e=(B.P[v*3]-P[i*3])**2+(B.P[v*3+1]-P[i*3+1])**2+(B.P[v*3+2]-P[i*3+2])**2;if(e<d){d=e;b=v}}for(let j=0;j<4;j++){p.si[o+j]=B.si[b*4+j];p.sw[o+j]=B.sw[b*4+j]}}else for(let j=0;j<4;j++)p.sw[o+j]=Math.round(p.sw[o+j]*255/t)}}
 weldOf(p);p.main=new Uint8Array(n);for(let i=0;i<n;i++){p.main[i]=p.cls[i]&16?0:1;p.cls[i]&=15}
 if(/skirt|pleated|pencil|dress|coat|parka|cardigan/.test(k))hang(p);
 if(!g.foot&&p.main.includes(0)){p.near=new Uint16Array(n*3);p.nw=new Float32Array(n*3);const L=[];for(let i=0;i<n;i++)if(p.main[i]&&p.weld[i]===i)L.push(i);for(let i=0;i<n;i++){if(p.main[i])continue;const b=[[9,0],[9,0],[9,0]];for(const j of L){const e=(P[i*3]-P[j*3])**2+(P[i*3+1]-P[j*3+1])**2+(P[i*3+2]-P[j*3+2])**2;if(e<b[2][0]){b[2]=[e,j];if(e<b[1][0]){b[2]=b[1];b[1]=[e,j];if(e<b[0][0]){b[1]=b[0];b[0]=[e,j]}}}}let s=0;for(let q=0;q<3;q++)s+=p.nw[i*3+q]=1/(b[q][0]+1e-6);for(let q=0;q<3;q++){p.nw[i*3+q]/=s;p.near[i*3+q]=b[q][1]}}}
 if(k==='sandals'){   // the pattern was tied to the shins: a sandal belongs to the foot under it
  const F=[];for(let v=0;v<B.n;v++)if(B.P[v*3+1]<.17)F.push(v);for(let i=0;i<n;i++){let b=F[0],d=9;for(const v of F){if(B.P[v*3]*P[i*3]<0)continue;const e=(B.P[v*3]-P[i*3])**2+(B.P[v*3+1]-P[i*3+1])**2+(B.P[v*3+2]-P[i*3+2])**2;if(e<d){d=e;b=v}}for(let q=0;q<3;q++){p.I[i*3+q]=b;p.w[i*3+q]=q?0:1}for(let q=0;q<4;q++){p.si[i*4+q]=B.si[b*4+q];p.sw[i*4+q]=B.sw[b*4+q]}}}
 p.hy=9;for(let i=0;i<n;i++)if(p.main[i]&&p.cls[i]===0)p.hy=Math.min(p.hy,P[i*3+1]);p.off=new Float32Array(n*3);for(let i=0;i<n;i++)for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++)s+=B.P[p.I[i*3+q]*3+a]*p.w[i*3+q];p.off[i*3+a]=P[i*3+a]-s}
 pieces.set(k,p);return p}
function top4(acc,si,sw,i){let s=0;for(let j=0;j<4;j++){let b=0;for(let q=1;q<acc.length;q++)if(acc[q]>acc[b])b=q;si[i*4+j]=b;sw[i*4+j]=0;const v=Math.max(0,acc[b]);acc[b]=-1;si[i*4+j]=b;sw[i*4+j]=v;s+=v}
 let r=255;for(let j=1;j<4;j++){const v=Math.round(sw[i*4+j]/s*255);sw[i*4+j]=v;r-=v}sw[i*4]=r}
function weldOf(p){const m=new Map(),W2=new Uint32Array(p.n);for(let i=0;i<p.n;i++){const k=((Math.round(p.P[i*3]*5e3)+1e4)*2e4+Math.round(p.P[i*3+1]*5e3)+1e3)*2e4+Math.round(p.P[i*3+2]*5e3)+1e4;let j=m.get(k);if(j===undefined)m.set(k,j=i);W2[i]=j}p.weld=W2;
 const E=new Set();for(let t=0;t<p.idx.length;t+=3)for(let q=0;q<3;q++){let a=W2[p.idx[t+q]],b=W2[p.idx[t+(q+1)%3]];if(a===b)continue;if(a>b)[a,b]=[b,a];E.add(a*65536+b)}p.ed=Uint32Array.from(E)}
const SLACK={tee:5,longsleeve:5,tank:3,shirt:7,shirtshort:7,polo:6,sweater:10,turtleneck:9,hoodie:12,blouse:8,crop:4,denimjacket:12,leatherjacket:12,bomber:14,puffer:22,vest:20,blazer:12,cardigan:12,coat:16,parka:22,jeans:4,slim:3,wide:8,classic:7,joggers:8,cargo:8,shorts:6,sportshorts:8,skirt:10,pleated:10,pencil:6,longskirt:12,dress:5,sundress:5,longdress:7,knitdress:5};
const SOFT={tee:22,longsleeve:22,tank:12,shirt:30,shirtshort:30,polo:26,sweater:34,turtleneck:28,hoodie:44,blouse:26,crop:16,denimjacket:44,leatherjacket:40,bomber:50,puffer:60,vest:60,blazer:40,cardigan:36,coat:50,parka:60,dress:16,sundress:14,longdress:18,knitdress:16};
W.dress=(k,S,thin0=1,minGap=.0035,tuck=9,low=-1)=>{   // tuck: above this height the piece lies flat under another one   // -> places of the garment on this body
 if(S.thin&&thin0===1&&0)thin0=S.thin;else if(S.fit&&!/skirt|tennis|pleated|pencil|dress|sneak|boot|shoe|heel|flat|loafer|sandal|hightop/.test(k)||/knitdress|bodycon|knitmini/.test(k)&&S.fit)thin0*=/^(jeans|anklejeans|flare|classic|bermudashorts|slim|joggers|cargo|wide|shorts|sportshorts)$/.test(k)?(S.fit+1)/2:S.fit;const p=piece(k),cap=S.fit?(/^(slim|leggings|cycleshorts|capri|under|undershort)$/.test(k)?(k==='slim'?.013:.007):/^(jeans|anklejeans|flare|classic|bermudashorts)$/.test(k)&&!p.loose?.021:/^(jeans|anklejeans|classic|bermudashorts)$/.test(k)?.021:k==='flare'?.05:0):0,belt=S.fit&&/skirt|tennis|pleated|pencil|dress/.test(k)&&!/knitdress|bodycon|knitmini/.test(k);if(p.loose)thin0*=p.loose;const n=p.n,d=new Float32Array(n*3),P=new Float32Array(n*3);
 for(let i=0;i<n;i++)for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++)s+=S.D[p.I[i*3+q]*3+a]*p.w[i*3+q];d[i*3+a]=s}
 const it=SLACK[p.of||k]||0;if(it){const A=new Float32Array(n*3),c=new Float32Array(n);for(let r=0;r<it;r++){A.fill(0);c.fill(0);for(const e of p.ed){const a=e/65536|0,b=e%65536;for(let q=0;q<3;q++){A[a*3+q]+=d[b*3+q];A[b*3+q]+=d[a*3+q]}c[a]++;c[b]++}for(let i=0;i<n;i++)if(c[i]&&p.main[i])for(let q=0;q<3;q++)d[i*3+q]+=.6*(A[i*3+q]/c[i]-d[i*3+q])}for(let i=0;i<n;i++){const j=p.weld[i];if(j!==i)for(let q=0;q<3;q++)d[i*3+q]=d[j*3+q]}}
 const S0=SOFT[p.of||k];if(S0){   // over the chest the cloth spans from side to side
  const m=[];for(const e of p.ed){const a=e/65536|0,b=e%65536;if(p.main[a]&&p.main[b])m.push(a,b)}const f=new Float32Array(n);for(let i=0;i<n;i++){const y=p.P[i*3+1],z=p.P[i*3+2];f[i]=ss(1.12,1.2,y)*ss(1.47,1.4,y)*ss(.02,.08,z)*(p.cls[i]===0?1:0)}
  const A=new Float32Array(n*3),c=new Float32Array(n);for(let r=0;r<S0;r++){A.fill(0);c.fill(0);for(let e=0;e<m.length;e+=2){const a=m[e],b=m[e+1];for(let q=0;q<3;q++){A[a*3+q]+=d[b*3+q];A[b*3+q]+=d[a*3+q]}c[a]++;c[b]++}for(let i=0;i<n;i++)if(c[i]&&f[i])for(let q=0;q<3;q++)d[i*3+q]+=.7*f[i]*(A[i*3+q]/c[i]-d[i*3+q])}for(let i=0;i<n;i++){const j=p.weld[i];if(j!==i)for(let q=0;q<3;q++)d[i*3+q]=d[j*3+q]}}
 for(let i=0;i<n;i++){const o=i*3;let bx=0,by=0,bz=0,nx=0,ny=0,nz=0;for(let q=0;q<3;q++){const v=p.I[o+q]*3,w=p.w[o+q];bx+=S.P[v]*w;by+=S.P[v+1]*w;bz+=S.P[v+2]*w;nx+=S.N[v]*w;ny+=S.N[v+1]*w;nz+=S.N[v+2]*w}
  const inn=1-ss(low,low+.05,p.P[o+1]);let thin=thin0*(belt?1-(1-(S.fit||1)*.55)*ss(.98,1.10,p.P[o+1]):1)*(1-.94*inn)*(p.P[o+1]>tuck?.12:p.P[o+1]>tuck-.03?.12+.88*(tuck-p.P[o+1])/.03:1);if(cap&&p.main[i]&&(p.cls[i]===3||p.cls[i]===4)){const f=Math.hypot(p.off[o],p.off[o+2])*thin;if(f>cap)thin*=cap/f}let x=p.P[o]-p.off[o]*(1-thin)+d[o],y=p.P[o+1]-p.off[o+1]*(1-thin)+d[o+1],z=p.P[o+2]-p.off[o+2]*(1-thin)+d[o+2];const g=(x-bx)*nx+(y-by)*ny+(z-bz)*nz,far=Math.hypot(p.off[o],p.off[o+1],p.off[o+2]);
  if(far<.05){const want=Math.min(p.P[o+1]>tuck||inn>.5?.0005:minGap,Math.max(0,p.off[o]*nx+p.off[o+1]*ny+p.off[o+2]*nz)*thin);if(g<want){x+=nx*(want-g);y+=ny*(want-g);z+=nz*(want-g)}}
  if(p.P[o+1]>tuck){const q=1-.07*ss(tuck,tuck+.03,p.P[o+1]);x*=q;z=-.004+(z+.004)*q}
  P[o]=x;P[o+1]=y;P[o+2]=z}
 if(S.sex&&!p.g.foot&&!/turtleneck|sleeveless|coat|parka|puffer|bomber|jacket|denim|leather|vest|^dress|minidress|sundress|tank|topsport/.test(k)&&p.main.length){   // her neckline is open and lies on the collarbones, it does not cling to the throat
  const near=S.near??=(()=>{const L=[];for(let i=0;i<B.n;i++)if(B.part[i]===0&&S.P[i*3+1]>1.36&&S.P[i*3+1]<1.64&&Math.abs(S.P[i*3])<.19)L.push(i);return L})();
  for(let i=0;i<n;i++){const o=i*3,y0=p.P[o+1],x=P[o];if(y0<1.42||y0>1.8||Math.abs(x)>.17||p.cls[i]&&p.cls[i]!==9)continue;const e=ss(1.46,1.59,y0)*(1-ss(.10,.16,Math.abs(x))),fr=ss(-.03,.06,P[o+2]);P[o+1]-=e*(.010+.034*fr);P[o]*=1+.20*e;P[o+2]+=e*(.010*fr-.004*(1-fr));
   for(let r=0;r<2;r++){let b=9,q=0;for(const v of near){const d=(S.P[v*3]-P[o])**2+(S.P[v*3+1]-P[o+1])**2+(S.P[v*3+2]-P[o+2])**2;if(d<b){b=d;q=v}}const N=S.N,d=(P[o]-S.P[q*3])*N[q*3]+(P[o+1]-S.P[q*3+1])*N[q*3+1]+(P[o+2]-S.P[q*3+2])*N[q*3+2],g=.0055+Math.max(0,p.off[o]*N[q*3]+p.off[o+1]*N[q*3+1]+p.off[o+2]*N[q*3+2])*.25;if(d<g&&b<.0016)for(let a=0;a<3;a++)P[o+a]+=N[q*3+a]*(g-d)}}}
 if(S.fit&&!p.g.foot&&!p.cls.includes(3)&&p.hy<1.12&&!/knitdress|bodycon|knitmini/.test(k)){   // a shirt falls from the belly, it does not go in under it
  const nb=33,L=[];let wd=.24;for(let i=0;i<n;i++)if(p.cls[i]===0&&P[i*3+2]>.02&&P[i*3+1]<1.26&&P[i*3+1]>.90){L.push(i);wd=Math.max(wd,Math.abs(P[i*3])+.015)}const X0=-wd,G=wd/16;const H=[];for(let q=0;q<20;q++){const y=1.25-q*.018,r=new Float32Array(nb);for(const i of L)if(p.main[i]&&Math.abs(P[i*3+1]-y)<.014){const a=Math.round((P[i*3]-X0)/G);for(let u=-1;u<=1;u++)if(a+u>=0&&a+u<nb)r[a+u]=Math.max(r[a+u],P[i*3+2]-Math.abs(u)*.002)}if(q)for(let a=0;a<nb;a++)r[a]=Math.max(r[a],H[q-1][a]-.0075);const t=r.slice();for(let a=1;a<nb-1;a++)r[a]=(t[a-1]+2*t[a]+t[a+1])/4;H.push(r)}
  for(const i of L){const o=i*3,q=cl((1.25-P[o+1])/.018,0,18.99),u=q|0,f=q-u,x=cl((P[o]-X0)/G,0,nb-1.01),a=x|0,g=x-a,z=(H[u][a]*(1-g)+H[u][a+1]*g)*(1-f)+(H[u+1][a]*(1-g)+H[u+1][a+1]*g)*f,d=z-P[o+2];if(d>0)P[o+2]+=d*ss(.02,.06,P[o+2])*ss(1.25,1.18,P[o+1])*(S.big?ss(.075,.03,d):1)}}
 if(S.fit&&!p.g.foot&&p.cls.includes(3)){
  for(const sg of [-1,1]){if(sg<0)for(let i=0;i<n;i++)P[i*3+2]*=-1;   // the back first, turned to the front, by the same rule
  const gx=25,gy=17,X0=-.12,Y0=.74,G=.01,DY=.02,Z=new Float32Array(gx*gy).fill(-1);for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=Math.round((x-X0)/G),b=Math.round((y-Y0)/DY);if(p.main[i]&&a>=0&&a<gx&&b>=0&&b<gy)Z[b*gx+a]=Math.max(Z[b*gx+a],z)}
  for(let k=0;k<20;k++)for(let o=0;o<Z.length;o++)if(Z[o]<0){let s=0,c=0;const a=o%gx;for(const q of [a?o-1:-1,a<gx-1?o+1:-1,o-gx,o+gx])if(q>=0&&q<Z.length&&Z[q]>=0){s+=Z[q];c++}if(c)Z[o]=s/c}
  // from thigh to thigh in one shallow sweep
  const T=new Float32Array(gx*gy);for(let b=0;b<gy;b++){let l=0,r=0,m=gx>>1;for(let a=0;a<gx;a++){const z=Z[b*gx+a];if(a<m){if(z>l)l=z}else if(a>m&&z>r)r=z}for(let a=0;a<gx;a++){const x=Math.abs(a-m)*G,t=(a/(gx-1));T[b*gx+a]=Math.max(Z[b*gx+a],l+(r-l)*t-(sg<0?.013:.006)*(1-Math.min(1,x/.07)))}}
  for(let k=0;k<5;k++){const Q=T.slice();for(let b=0;b<gy;b++)for(let a=0;a<gx;a++)T[b*gx+a]=Q[b*gx+a]*.4+(Q[b*gx+Math.max(0,a-1)]+Q[b*gx+Math.min(gx-1,a+1)]+Q[Math.max(0,b-1)*gx+a]+Q[Math.min(gy-1,b+1)*gx+a])*.15}
  const L=S.lift||0;for(let i=0;i<n;i++){const o=i*3,x=P[o],y=P[o+1],ax=Math.abs(x);if(ax>.118||y<.74||y>1.06)continue;const a=cl((x-X0)/G,0,gx-1.001),b=cl((y-Y0)/DY,0,gy-1.001),u=a|0,q=b|0,f=a-u,h=b-q,k=q*gx+u,z=(T[k]*(1-f)+T[k+1]*f)*(1-h)+(T[k+gx]*(1-f)+T[k+gx+1]*f)*h,zc=(Z[k]+Z[k+gx])/2,w=ss(1.06,.98,y)*ss(.835,.895,y)*(1-ss(.085,.118,ax));
   if(P[o+2]>zc-.045)P[o+2]+=(z-P[o+2])*w*ss(zc-.045,zc-.012,P[o+2])*(p.main[i]?1:.9)+(p.main[i]?0:.002*w)}
  for(let i=0;i<n;i++){const o=i*3,ax=Math.abs(P[o]),y=P[o+1];if(ax<.05&&y>.82&&y<.99&&P[o+2]>-.02){const a=cl((P[o]-X0)/G,0,gx-1.001),b=cl((y-Y0)/DY,0,gy-1.001),u=a|0,q=b|0,f=a-u,h=b-q,k=q*gx+u,z=(T[k]*(1-f)+T[k+1]*f)*(1-h)+(T[k+gx]*(1-f)+T[k+gx+1]*f)*h,w=ss(.85,.885,y)*ss(.99,.96,y)*ss(.05,.03,ax);if(!p.main[i])P[o+2]+=(z-.012-P[o+2])*w;else if(P[o+2]<z&&P[o+2]>z-.06)P[o+2]+=(z-P[o+2])*w}}
  if(sg<0)for(let i=0;i<n;i++)P[i*3+2]*=-1}
  // both legs of the trousers close at the top: no slit between them
  for(let i=0;i<n;i++){const o=i*3,ax=Math.abs(P[o]),y=P[o+1];if(ax<.036&&y<.93&&y>.70&&(p.cls[i]===3||p.cls[i]===4)){const w=ss(.845,.885,y)*ss(.036,.014,ax),q=p.cls[i]===3?1:-1;P[o]+=(-q*.006-P[o])*w}}}
 if(S0)chest(P,n,i=>p.main[i]&&p.cls[i]===0,9);
 if(/hoodie/.test(k))for(let i=0;i<n;i++)if(!p.main[i]&&p.cls[i]===9){const o=i*3;if(P[o+2]<-.02&&p.P[o+1]>1.42)P[o+2]=-.02+(P[o+2]+.02)*.72}   // the hood lies on the back
 if(0)for(let i=0;i<n;i++){const o=i*3,y=P[o+1],f=ss(-.03,.04,P[o+2])*(1-ss(.105,.155,Math.abs(P[o])));if(y>1.505&&f>0){const v=1-ss(.0,.085,Math.abs(P[o])),k2=ss(1.505,1.53,y)*f;P[o+1]=y-(y-1.505)*(.42+.42*v)*f;P[o]*=1+.24*k2;P[o+2]+=.028*k2}}   // an open neck
 if(p.near)for(let i=0;i<n;i++){if(p.main[i])continue;for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++){const j=p.near[i*3+q]*3+a;s+=(P[j]-p.P[j])*p.nw[i*3+q]}P[i*3+a]=p.P[i*3+a]+s}}   // pockets, buttons and collars ride on the cloth
 if(S.fit&&/sundress|summerdress/.test(k)){let hem=9;for(let i=0;i<n;i++)if(p.main[i]&&p.cls[i]===0&&P[i*3+1]<hem)hem=P[i*3+1];const NA=36,lo=hem+.016,hi=.90,ring=y=>{const R=new Float32Array(NA);for(let a=0;a<NA;a++){const an=a/NA*6.28319-Math.PI,v=[];for(let i=0;i<n;i++)if(p.main[i]&&p.cls[i]===0&&Math.abs(P[i*3+1]-y)<.016){let d=Math.atan2(P[i*3],P[i*3+2])-an;d-=Math.round(d/6.28319)*6.28319;if(Math.abs(d)<.16)v.push(Math.hypot(P[i*3],P[i*3+2]))}v.sort((a,b)=>a-b);R[a]=v[v.length>>1]||0}for(let r=0;r<3;r++){const Q=R.slice();for(let a=0;a<NA;a++)R[a]=(Q[(a+NA-1)%NA]+2*Q[a]+Q[(a+1)%NA])/4}return an=>{const u=(an+Math.PI)/6.28319*NA,a=Math.floor(u),f=u-a;return R[(a+NA)%NA]*(1-f)+R[(a+1)%NA]*f}},A=ring(lo),C=ring(hi);
  for(let i=0;i<n;i++){const o=i*3,y=P[o+1];if(y>hi||y<lo-.03)continue;const an=Math.atan2(P[o],P[o+2]),r=Math.hypot(P[o],P[o+2]),t=cl((y-lo)/(hi-lo),0,1),a=A(an),c=C(an);if(!a||!c)continue;const R=a+(c-a)*t,q=cl(r,R-.002,R+.004),g=ss(hi,hi-.05,y);const w=r+(q-r)*g;P[o]=Math.sin(an)*w;P[o+2]=Math.cos(an)*w}}   // no teeth on the skirt
 if(S.fit&&/dress/.test(k)&&p.near){const NA=40,NY=14,Y0=.94,DY=.02,field=V=>{const R=new Float32Array(NA*NY),m=[];for(let i=0;i<n;i++)if(p.main[i]&&p.cls[i]===0&&V[i*3+1]>Y0-.04&&V[i*3+1]<Y0+NY*DY+.02)m.push(i);for(let a=0;a<NA;a++)for(let b=0;b<NY;b++){const an=a/NA*Math.PI*2-Math.PI,y=Y0+b*DY;let s=0,c=1e-9;for(const i of m){const x=V[i*3],z=V[i*3+2];let d=Math.atan2(x,z)-an;d-=Math.round(d/6.2832)*6.2832;const e=(V[i*3+1]-y)/.014,w=Math.exp(-(d*d/.012+e*e));if(w>.002){s+=w*Math.hypot(x,z);c+=w}}R[b*NA+a]=s/c}return(an,y)=>{const u=(an+Math.PI)/6.28319*NA,v=cl((y-Y0)/DY,0,NY-1.001),a=Math.floor(u),b=v|0,f=u-a,g=v-b,A=(a+NA)%NA,C=(A+1)%NA;return(R[b*NA+A]*(1-f)+R[b*NA+C]*f)*(1-g)+(R[b*NA+NA+A]*(1-f)+R[b*NA+NA+C]*f)*g}},R0=field(p.P),R1=field(P);
  for(let i=0;i<n;i++){const o=i*3;if(p.main[i]||p.P[o+1]<.96||p.P[o+1]>1.18)continue;const e=cl(Math.hypot(p.P[o],p.P[o+2])-R0(Math.atan2(p.P[o],p.P[o+2]),p.P[o+1]),-.002,.006)+.004,an=Math.atan2(P[o],P[o+2]),r=R1(an,P[o+1])+e;P[o]=Math.sin(an)*r;P[o+2]=Math.cos(an)*r}}   // the belt stays on top of the cloth
 for(const i of rollOf(p)){const o=i*3,l=Math.hypot(P[o],P[o+2])||1;P[o]-=P[o]/l*.005;P[o+2]-=P[o+2]/l*.005;P[o+1]-=.006}
 for(const i of p.facing||[]){const o=i*3,l=Math.hypot(P[o],P[o+2])||1;P[o]-=P[o]/l*.0045;P[o+2]-=P[o+2]/l*.0045}
 return P};
/* ---- one heap of cloth: vertices of all pieces with colour, kind of cloth and pattern ---- */
W.heap=()=>({n:0,pos:[],idx:[],col:[],c2:[],key:[],rest:[],plan:[],si:[],sw:[],nor:[]});
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},enc=v=>Math.round(Math.sqrt(Math.max(0,Math.min(1,v)))*127);
const FIX={3:'#b9bcc0',4:'#e9e6df',5:'#17181b'};
W.add=(H,k,P,o)=>{   // o: {a,b,trim,fab,pat,rib,print}
 const p=piece(k),g=p.g,N=normals(P,p.idx.map(i=>p.weld[i]));if(!g.foot){const on=new Uint8Array(p.n);for(let i=0;i<p.n;i++){const x=Math.abs(p.P[i*3]),y=p.P[i*3+1];on[i]=p.main[i]?(p.cls[i]===0&&y>1.18&&y<1.44&&p.P[i*3+2]>.03&&x<.15||p.cls.includes(3)&&y>.80&&y<1.05&&p.P[i*3+2]>.02&&x<.11?14:1):0}for(let r=0;r<14;r++){const A=N.slice();for(const e of p.ed){const a=e/65536|0,b=e%65536;if(on[a]>r&&p.main[b])for(let q=0;q<3;q++)A[a*3+q]+=N[b*3+q];if(on[b]>r&&p.main[a])for(let q=0;q<3;q++)A[b*3+q]+=N[a*3+q]}for(let i=0;i<A.length;i+=3){const l=Math.hypot(A[i],A[i+1],A[i+2])||1;N[i]=A[i]/l;N[i+1]=A[i+1]/l;N[i+2]=A[i+2]/l}}} if(!g.foot&&p.cls.includes(3))for(let i=0;i<p.n;i++){const o=i*3,x=P[o],y=P[o+1],ax=Math.abs(x);if(!p.main[i]||ax>.145||y<.70||y>1.08||P[o+2]<.0)continue;const mid=ax<.045&&y>.875;if(N[o+2]<-.35&&!mid)continue;const w=ss(1.08,1.0,y)*ss(.82,.90,y)*(1-ss(.085,.145,ax))*(mid?1:ss(-.35,.1,N[o+2]));const t=[x*2.6,.04,1],l=Math.hypot(...t);for(let q=0;q<3;q++)N[o+q]+=(t[q]/l-N[o+q])*w;const m=Math.hypot(N[o],N[o+1],N[o+2])||1;for(let q=0;q<3;q++)N[o+q]/=m}
 if(!g.foot&&p.cls.includes(3))for(let i=0;i<p.n;i++){const o=i*3,x=P[o],y=P[o+1],ax=Math.abs(x);if(!p.main[i]||ax>.10||y<.82||y>1.02||P[o+2]>-.0)continue;const w=ss(1.02,.95,y)*ss(.82,.89,y)*(1-ss(.03,.10,ax))*.9,t=[x*4,-.22,-1],l=Math.hypot(...t);for(let q=0;q<3;q++)N[o+q]+=(t[q]/l-N[o+q])*w;const m=Math.hypot(N[o],N[o+1],N[o+2])||1;for(let q=0;q<3;q++)N[o+q]/=m}
 const zc=[o.a,o.b,o.trim||'#e8e6e0',FIX[3],o.btn||FIX[4],FIX[5]].map(lin),two=lin(o.b);
 for(let i=0;i<p.n;i++){const j=p.weld[i]*3,z=k==='joggers'&&p.zone[i]===1?0:p.zone[i],c=zc[z]||zc[0];H.pos.push(P[i*3],P[i*3+1],P[i*3+2]);H.nor.push(N[j],N[j+1],N[j+2]);H.col.push(...c);H.c2.push(enc(two[0]),enc(two[1]),enc(two[2]),0);
  const fab=p.fz[i]!==255?p.fz[i]:o.fab??g.fab,x=p.P[i*3],y=p.P[i*3+1],zz=p.P[i*3+2],kind=p.kind??=/^(jeans|slim|wide|classic|joggers|cargo|shorts|sportshorts|leggings|under)$/.test(p.of||k)?2:/skirt|pleated|pencil/.test(p.of||k)?3:g.dress||(p.of||k)==='coat'||(p.of||k)==='parka'?1:g.foot?4:0;
  H.key.push(p.hem[i],fab*16,(z===0?o.pat||0:0)*16,Math.round((g.rib||0)*.1067/.12*255*(z===0?1:0)));
  H.rest.push((x+.5)*65535,(y+.1)/2*65535,(zz+.5)*65535,0);
  H.plan.push(0,(z===5||p.fz[i]===8||p.fz[i]===7?4:kind)*13107,(o.print&&z===0&&kind<2?1:0)*65535,0)}
 for(let i=0;i<p.n*4;i++){H.si.push(p.si[i]);H.sw.push(p.sw[i]/255)}for(const i of p.idx)H.idx.push(i+H.n);H.n+=p.n};
W.piece=piece;
W.cover=(keys)=>{const c=new Uint8Array(B.n);for(const k of keys){const p=piece(k);if(p?.cov)for(let i=0;i<B.n;i++)if(p.cov[i>>3]>>(7-(i&7))&1)c[i]=1}return c};
/* ---- material ---- */
W.material=(print)=>{
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:T.DoubleSide}),blank=W.blank??=(()=>{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t})();
 m.userData.print={value:print||blank};m.userData.printCol={value:new T.Color('#fff')};
 m.onBeforeCompile=sh=>{sh.uniforms.uPrint=m.userData.print;sh.uniforms.uPrintCol=m.userData.printCol;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 headDir,headKey,photoA,photoB;varying vec4 vK,vPl0;varying vec3 vR,vC2;').replace('#include <skinning_vertex>','#include <skinning_vertex>\nvK=vec4(headKey.x*.12,floor(headKey.y*255./16.+.5),floor(headKey.z*255./16.+.5),headKey.w*.12);vPl0=vec4(0.,photoB.y*5.,photoB.z,0.);vR=vec3(photoA.x-.5,photoA.y*2.-.1,photoA.z-.5);vC2=headDir.rgb*headDir.rgb;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vK,vPl0;varying vec3 vR,vC2;vec4 vPl;uniform sampler2D uPrint;uniform vec3 uPrintCol;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 n=dot(i,vec2(1.,57.))+vec4(0.,1.,57.,58.),h=fract(sin(n)*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float cr(float x){float s=.5+.5*sin(x);return s*s*(1.6-.6*s);}
float cn3(vec3 p,float a,float b){return n2(vec2((p.x+p.z*.7)*a,(p.y+p.z*.25)*b));}
float folds(vec3 p,float reg){
 float s=sign(p.x),ax=abs(p.x),h=0.;
 if(reg<.5){float n=cn3(p,13.,9.),n3=cn3(p+3.,7.,6.);h+=smoothstep(1.24,1.04,p.y)*cr(p.y*44.+n*6.+ax*22.)*.5*smoothstep(.35,.75,n3);h+=smoothstep(1.36,1.10,p.y)*cr(ax*64.+n*5.+p.y*9.*s)*.5*smoothstep(.2,.7,n);
  vec2 a=vec2(ax-.205,p.y-1.37);float r=length(a),f=atan(a.x,-a.y);h+=cr(f*5.+n*2.)*smoothstep(.05,.11,r)*smoothstep(.22,.12,r)*smoothstep(.06,-.04,a.y)*.5;}
 else if(reg<1.5){float n=cn3(p,16.,12.),n3=cn3(p+5.,9.,8.);h+=cr((p.y+ax*1.2)*58.+n*4.)*.45*smoothstep(.25,.6,n3);h+=smoothstep(.10,.0,abs(p.y-1.235))*cr(p.y*84.+n*5.+p.z*30.)*.8;h+=smoothstep(1.06,1.0,p.y)*cr(p.y*96.+n*4.)*.5;}
 else if(reg<2.5){float cx=mix(.185,.10,smoothstep(.12,.95,p.y)),sd=(p.x-s*cx)*s,n=cn3(p+s,16.,10.),n3=cn3(p+s*5.,9.,6.);h+=smoothstep(.34,.45,p.y)*smoothstep(.70,.55,p.y)*cr(p.y*60.+n*5.+sd*26.)*.7*smoothstep(.25,.65,n3);h+=smoothstep(.34,.15,p.y)*cr(p.y*74.+n*6.-sd*24.)*.8*smoothstep(.2,.6,n3+.15);
  vec2 c=vec2(ax,p.y-.80);float r=length(c),f=atan(c.x,-c.y);h+=cr(f*8.+n*1.6)*smoothstep(.03,.08,r)*smoothstep(.20,.09,r)*.25;h+=smoothstep(.52,.66,p.y)*smoothstep(.90,.78,p.y)*cr(sd*52.+n*4.+p.y*6.)*.35;h*=mix(1.,smoothstep(.035,.13,ax),smoothstep(.60,.72,p.y));}
 else h+=cr(vPl.x*62.+n2(vec2(vPl.x*9.,p.y*3.))*5.)*.45*smoothstep(1.02,.8,p.y);
 return h;}
float gFab,gH;`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{float kd=floor(vPl0.y+.5),ax=abs(vR.x),y=vR.y,edge=mix(.206,.192,smoothstep(1.30,1.42,y));edge=mix(.225,edge,smoothstep(1.0,1.2,y));bool arm=kd<1.5&&ax>edge&&y>.9;
 float c=arm?mix(mix(.286,.267,smoothstep(.955,1.232,y)),.222,smoothstep(1.232,1.5,y)):kd>1.5&&kd<2.5&&y<.9?mix(.209,.117,smoothstep(.08,1.,y)):0.;
 vPl=vec4(c>0.?atan(ax-c,vR.z-.02)*(arm?.055:.085)*sign(vR.x):atan(vR.x,vR.z)*.165,arm?1.:kd<.5?0.:kd<1.5?(y<1.1?3.:0.):kd,arm?0.:vPl0.z,0.);}
gFab=floor(vK.y+.5);float pat=floor(vK.z+.5);vec3 A=diffuseColor.rgb;vec2 q=vec2(vPl.x,vR.y);float px=min(max(fwidth(vR.y),length(fwidth(vR.xz))),.02);
#define ED(x,w) smoothstep(w-px,w+px,x)
#define BAND(x,p,w) (1.-ED(abs(fract((x)/p)-.5)*p,w*p*.5))
if(pat>.5){float k=0.;
 if(pat<1.5)k=BAND(q.y,.055,.5);
 else if(pat<2.5)k=.5*(BAND(q.y,.07,.45)+BAND(q.x,.07,.45));
 else if(pat<3.5)k=1.-ED(q.y,1.26);
 else if(pat<4.5)k=BAND(q.y,.022,.35);
 else if(pat<5.5)k=BAND(q.x,.03,.12);
 else if(pat<6.5){vec2 c=vec2(q.x,q.y+mod(floor(q.x/.05),2.)*.025);vec2 d=(fract(c/vec2(.05,.05))-.5)*.05;k=1.-ED(length(d),.0085);}
 else if(pat<7.5){float a=BAND(q.y,.06,.16)+BAND(q.x,.06,.16);k=min(1.,a);}
 else if(pat<8.5){float n=n2(q*vec2(26.,22.))+.55*n2(q*47.+3.);k=smoothstep(.72,.76,n);A=mix(A,A*.55,smoothstep(.62,.58,n2(q*vec2(24.,31.)+9.)));}
 else if(pat<9.5)k=(1.-ED(abs(q.y-1.27),.035))+(1.-ED(abs(q.y-1.19),.012));
 else if(pat<10.5){vec2 c=q/vec2(.075,.075);vec2 f=fract(c)-.5;vec2 i=floor(c);float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);f+=vec2(h-.5,fract(h*7.)-.5)*.3;float a=atan(f.y,f.x)+h*6.,r=length(f);k=1.-ED(r*.075,.075*(.17+.09*cos(a*5.)));k*=1.-.6*(1.-ED(r*.075,.005));}
 else k=1.-ED(.0-vR.x,.0);
 A=mix(A,vC2,clamp(k,0.,1.));}
if(vPl.z>.5&&vR.z>.03){vec2 u=vec2(vR.x/.26+.5,(vR.y-1.17)/.26);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float k=texture2D(uPrint,vec2(u.x,u.y*.5+.5)).r;A=mix(A,uPrintCol,k*.95);}}
if(vPl.z>.5&&vR.z<-.0){vec2 u=vec2(.5-vR.x/.32,(vR.y-1.10)/.32);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float k=texture2D(uPrint,vec2(u.x,u.y*.5)).r;A=mix(A,uPrintCol,k*.95);}}
diffuseColor.rgb=mix(vec3(dot(A,vec3(.3,.59,.11))),A,.9)*.74;`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=gFab<.5?.95:gFab<1.5?.9:gFab<2.5?1.:gFab<3.5?.88:gFab<4.5?.46:gFab<5.5?.42:gFab<6.5?.7:gFab<7.5?.78:gFab<8.5?.3:gFab<9.5?.85:gFab<10.5?1.:gFab<11.5?.26:gFab<12.5?.8:gFab<13.5?.08:.12;`)
  .replace('#include <metalnessmap_fragment>',`float metalnessFactor=gFab>7.5&&gFab<8.5?.85:gFab>13.5?.5:0.;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float far=smoothstep(8.,2.2,length(vViewPosition)),reg=vPl.y,hF=0.,fine=0.,soft=gFab<.5?1.:gFab<1.5?1.05:gFab<2.5?.55:gFab<3.5?1.:gFab<4.5?.7:gFab<5.5?.0:gFab<6.5?.75:0.;
 if(soft>0.&&reg<3.5)hF=folds(vR,reg)*soft;float hem=vK.x,rib=vK.w;
 float hS=0.;if(gFab<6.5&&hem<.06&&rib<.001&&gFab!=5.){hS-=(1.-smoothstep(.0005,.002,abs(hem-.016)))*.5;hS+=smoothstep(.0,.004,hem)*.2*(1.-smoothstep(.03,.058,hem));}
 vec2 w=vec2(vPl.x,vR.y);float tone=1.;
 if(gFab<.5)tone=.97+.06*n2(w*700.);
 else if(gFab<1.5)tone=.95+.09*n2(w*vec2(900.,420.));
 else if(gFab<2.5){float a=w.x*210.,b=w.y*150.;float v=abs(fract(a)-.5);fine=(.5-abs(fract(b+v*.8)-.5))*1.6*far;tone=mix(1.,.8+.4*(.5-abs(fract(b+v*.8)-.5)+.25)*1.,far);hF*=.8;}
 else if(gFab<3.5){float tw=sin((w.x+w.y)*2600.);tone=(.94+.1*n2(w*vec2(500.,160.))+.03*tw*far)*(1.+.16*smoothstep(.55,.9,n2(vec2(vR.x+vR.z*.6,vR.y)*vec2(9.,5.)))*step(1.5,reg));}
 else if(gFab<4.5){fine=(n2(w*330.)+.5*n2(w*150.))*.35*far;tone=.95+.1*n2(w*40.);}
 else if(gFab<5.5){float d=reg>.5&&reg<1.5?.062:.074,y=fract(vR.y/d);fine=0.;hF=pow(max(4.*y*(1.-y),0.),.55)*2.3+.25*n2(w*vec2(60.,90.))*(1.-smoothstep(.1,.4,min(y,1.-y)));tone=.72+.28*smoothstep(0.,.16,min(y,1.-y));}
 else if(gFab<6.5)tone=.98+.04*n2(w*vec2(800.,800.));
 else if(gFab>8.5&&gFab<9.5){float a=vR.y*330.+atan(vR.x,vR.z-.05)*3.,b=atan(vR.x,vR.z-.05)*46.;tone=.72+.4*(.5+.5*sin(a*3.1)*cos(b));fine=sin(a*3.1)*cos(b)*.8*far;}
 else if(gFab>9.5&&gFab<10.5){float a=n2(w*260.)+.6*n2(w*130.+7.);fine=a*1.5;tone=.62+.42*a;}
 else if(gFab>11.5&&gFab<12.5){tone=.93+.1*step(.5,fract(w.x*160.))*step(.5,fract(vR.y*160.));}
 if(rib>.001&&hem<rib&&reg<2.5){float rf=far*(1.-smoothstep(.7,1.9,fwidth(w.x*1150.))),a=.5+.5*sin(w.x*1150.);fine=a*.35*rf;tone*=mix(1.,.95+.06*a,rf);hF*=.25;hS-=(1.-smoothstep(.001,.005,abs(hem-rib)))*1.2;}
 if(gFab>2.5&&gFab<3.5&&vPl0.y>1.5&&vPl0.y<2.5&&vR.z>.0&&vR.y>.92){   // jeans: slanted pockets and the front seam, sewn with two threads
  float ax=abs(vR.x),pk=ax-(.078+.062*smoothstep(1.06,.955,vR.y)),pw=smoothstep(.945,.955,vR.y),fl=vR.x-.024*sqrt(clamp((vR.y-.945)/.03,0.,1.)),fw=smoothstep(.943,.948,vR.y),e=max(fwidth(vR.x),.0004),c0=(1.-smoothstep(.0006,.0006+e*1.5,abs(pk)))*pw,c1=(1.-smoothstep(.0005,.0005+e*1.2,abs(pk+.005)))*pw+(1.-smoothstep(.0005,.0005+e*1.2,abs(fl)))*fw,c2=(1.-smoothstep(.0006,.0006+e*1.5,abs(vR.x)))*smoothstep(.955,.965,vR.y);
  tone*=1.-.38*max(c0,c2)*far;tone*=1.+.30*c1*far;hS-=(c0+c2)*.6;}
 float H=hF*.0052+hS*.0011*far+fine*.0011;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2)*(1.-smoothstep(1.2,2.4,fwidth(H)/max(length(fwidth(vR)),.00002)));float lim=abs(det)*.9/max(length(g),1e-9);
 normal=normalize(abs(det)*normal-g*min(1.,lim));
 if(!gl_FrontFacing)tone*=.55;
 diffuseColor.rgb*=tone*(gFab>4.5&&gFab<5.5?1.:(.95+.12*hF))*(1.+.16*hS*far)*(.82+.18*smoothstep(0.,.008,hem));}`);
 };m.customProgramCacheKey=()=>'ward';return m};
return W})();
