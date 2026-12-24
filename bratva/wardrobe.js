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
W.shape=c=>{const D=new Float32Array(B.n*3),J={},w=W.weights(c);
 for(const k in w){const h=W.ch[k];if(!h)continue;const s=h.s*w[k];for(let i=0;i<h.i.length;i++){const o=h.i[i]*3;D[o]+=h.d[i*3]*s;D[o+1]+=h.d[i*3+1]*s;D[o+2]+=h.d[i*3+2]*s}for(const n in h.j){const a=J[n]??=[0,0,0];for(let q=0;q<3;q++)a[q]+=h.j[n][q]*w[k]}}
 const P=new Float32Array(B.n*3);for(let i=0;i<P.length;i++)P[i]=B.P[i]+D[i];chest(P,B.n,i=>B.part[i]===0,4,D);return{D,J,P,N:normals(P,B.idx),thin:c.tall<-1?.5:0}};
// the chest is one calm, round shape, the way cloth lies over it
function chest(P,n0,ok,it,D){const G=.011,nx=33,ny=31,x0=-.176,y0=1.14,Z=new Float32Array(nx*ny).fill(-9),C=new Float32Array(nx*ny),L=[];for(let i=0;i<n0;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(!ok(i)||z<.03||Math.abs(x)>.17||y<y0+.004||y>1.46)continue;L.push(i);const a=Math.round((x-x0)/G),b=Math.round((y-y0)/G);if(a<0||b<0||a>=nx||b>=ny)continue;const o=b*nx+a;if(!C[o])Z[o]=0;Z[o]+=z;C[o]++}
 for(let o=0;o<Z.length;o++)if(C[o])Z[o]/=C[o];for(let k=0;k<40;k++){const Q=Z.slice();let gap=0;for(let o=0;o<Z.length;o++)if(Q[o]<-5){let s=0,n=0;const a=o%nx,b=o/nx|0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=a+u,d=b+v;if(c<0||d<0||c>=nx||d>=ny)continue;const q=Q[d*nx+c];if(q>-5){s+=q;n++}}if(n)Z[o]=s/n;else gap=1}if(!gap)break}
 for(let k=0;k<it;k++){const Q=Z.slice();for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const l=Q[b*nx+Math.max(0,a-1)],r=Q[b*nx+Math.min(nx-1,a+1)],u=Q[Math.max(0,b-1)*nx+a],d=Q[Math.min(ny-1,b+1)*nx+a];Z[b*nx+a]=Q[b*nx+a]*.4+(l+r+u+d)*.15}}
 for(const i of L){const x=P[i*3],y=P[i*3+1],w=Math.exp(-(((Math.abs(x)-.065)/.085)**4)-(((y-1.31)/.105)**4));if(w<.01)continue;const X=Math.max(0,Math.min(nx-1.001,(x-x0)/G)),Y=Math.max(0,Math.min(ny-1.001,(y-y0)/G)),a=X|0,b=Y|0,f=X-a,g=Y-b,o=b*nx+a,z=(Z[o]*(1-f)+Z[o+1]*f)*(1-g)+(Z[o+nx]*(1-f)+Z[o+nx+1]*f)*g,d=(z-P[i*3+2])*w;P[i*3+2]+=d;if(D)D[i*3+2]+=d}}
function normals(P,idx){const N=new Float32Array(P.length);for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of [a,b,c]){N[o]+=x;N[o+1]+=y;N[o+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
W.normals=normals;
/* ---- pieces ---- */
function piece(k){let p=pieces.get(k);if(p)return p;const g=M.g[k];if(!g)return null;const n=g.n,q=new Uint16Array(raw,g.pos,n*3),P=new Float32Array(n*3);for(let i=0;i<q.length;i++)P[i]=M.lo[i%3]+q[i]/65535*M.sz[i%3];
 p={k,g,n,P,I:new Uint16Array(raw,g.b,n*3),bw:new Uint8Array(raw,g.bw,n*2),hem:new Uint8Array(raw,g.hem,n),zone:new Uint8Array(raw,g.zone,n),fz:new Uint8Array(raw,g.fz,n),cls:new Uint8Array(raw,g.cls,n),idx:new Uint16Array(raw,g.idx,g.ni),cov:g.cov===undefined?null:new Uint8Array(raw,g.cov,B.n+7>>3),si:new Uint8Array(n*4),sw:new Uint8Array(n*4)};
 p.w=new Float32Array(n*3);for(let i=0;i<n;i++){const a=p.bw[i*2]/255,b=p.bw[i*2+1]/255;p.w[i*3]=1-a-b;p.w[i*3+1]=a;p.w[i*3+2]=b}
 if(g.si!==undefined){p.si.set(new Uint8Array(raw,g.si,n*4));p.sw.set(new Uint8Array(raw,g.sw,n*4))}else{const acc=new Float32Array(20);for(let i=0;i<n;i++){acc.fill(0);for(let q=0;q<3;q++){const v=p.I[i*3+q];for(let j=0;j<4;j++)acc[B.si[v*4+j]]+=B.sw[v*4+j]*p.w[i*3+q]}top4(acc,p.si,p.sw,i)}}
 if(/skirt|pleated|pencil|dress|coat|parka/.test(k)){   // the skirt parts were wound inside out: every part faces away from the body
  const up=new Int32Array(n).map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},sum=new Map(),I=p.idx=p.idx.slice();for(let t=0;t<I.length;t+=3){up[find(I[t])]=find(I[t+1]);up[find(I[t+1])]=find(I[t+2])}
  for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],q=(uy*vz-uz*vy)*(P[a]+P[b]+P[c])+(ux*vy-uy*vx)*(P[a+2]+P[b+2]+P[c+2]),r=find(I[t]);sum.set(r,(sum.get(r)||0)+(P[a+1]<1.04?q:0))}
  for(let t=0;t<I.length;t+=3)if(sum.get(find(I[t]))<0)[I[t+1],I[t+2]]=[I[t+2],I[t+1]]}
 weldOf(p);p.main=new Uint8Array(n);for(let i=0;i<n;i++){p.main[i]=p.cls[i]&16?0:1;p.cls[i]&=15}
 if(!g.foot&&p.main.includes(0)){p.near=new Uint16Array(n*3);p.nw=new Float32Array(n*3);const L=[];for(let i=0;i<n;i++)if(p.main[i]&&p.weld[i]===i)L.push(i);for(let i=0;i<n;i++){if(p.main[i])continue;const b=[[9,0],[9,0],[9,0]];for(const j of L){const e=(P[i*3]-P[j*3])**2+(P[i*3+1]-P[j*3+1])**2+(P[i*3+2]-P[j*3+2])**2;if(e<b[2][0]){b[2]=[e,j];if(e<b[1][0]){b[2]=b[1];b[1]=[e,j];if(e<b[0][0]){b[1]=b[0];b[0]=[e,j]}}}}let s=0;for(let q=0;q<3;q++)s+=p.nw[i*3+q]=1/(b[q][0]+1e-6);for(let q=0;q<3;q++){p.nw[i*3+q]/=s;p.near[i*3+q]=b[q][1]}}}
 p.hy=9;for(let i=0;i<n;i++)if(p.main[i]&&p.cls[i]===0)p.hy=Math.min(p.hy,P[i*3+1]);p.off=new Float32Array(n*3);for(let i=0;i<n;i++)for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++)s+=B.P[p.I[i*3+q]*3+a]*p.w[i*3+q];p.off[i*3+a]=P[i*3+a]-s}
 pieces.set(k,p);return p}
function top4(acc,si,sw,i){let s=0;for(let j=0;j<4;j++){let b=0;for(let q=1;q<acc.length;q++)if(acc[q]>acc[b])b=q;si[i*4+j]=b;sw[i*4+j]=0;const v=Math.max(0,acc[b]);acc[b]=-1;si[i*4+j]=b;sw[i*4+j]=v;s+=v}
 let r=255;for(let j=1;j<4;j++){const v=Math.round(sw[i*4+j]/s*255);sw[i*4+j]=v;r-=v}sw[i*4]=r}
function weldOf(p){const m=new Map(),W2=new Uint32Array(p.n);for(let i=0;i<p.n;i++){const k=Math.round(p.P[i*3]*5e3)*73856093^Math.round(p.P[i*3+1]*5e3)*19349663^Math.round(p.P[i*3+2]*5e3)*83492791;let j=m.get(k);if(j===undefined)m.set(k,j=i);W2[i]=j}p.weld=W2;
 const E=new Set();for(let t=0;t<p.idx.length;t+=3)for(let q=0;q<3;q++){let a=W2[p.idx[t+q]],b=W2[p.idx[t+(q+1)%3]];if(a===b)continue;if(a>b)[a,b]=[b,a];E.add(a*65536+b)}p.ed=Uint32Array.from(E)}
const SLACK={tee:5,longsleeve:5,tank:3,shirt:7,shirtshort:7,polo:6,sweater:10,turtleneck:9,hoodie:12,blouse:8,crop:4,denimjacket:12,leatherjacket:12,bomber:14,puffer:22,vest:20,blazer:12,cardigan:12,coat:16,parka:22,jeans:4,slim:3,wide:8,classic:7,joggers:8,cargo:8,shorts:6,sportshorts:8,skirt:10,pleated:10,pencil:6,longskirt:12,dress:5,sundress:5,longdress:7,knitdress:5};
const SOFT={tee:22,longsleeve:22,tank:12,shirt:30,shirtshort:30,polo:26,sweater:34,turtleneck:28,hoodie:44,blouse:26,crop:16,denimjacket:44,leatherjacket:40,bomber:50,puffer:60,vest:60,blazer:40,cardigan:36,coat:50,parka:60,dress:16,sundress:14,longdress:18,knitdress:16};
W.dress=(k,S,thin0=1,minGap=.0035,tuck=9,low=-1)=>{   // tuck: above this height the piece lies flat under another one   // -> places of the garment on this body
 if(S.thin&&thin0===1&&k==='hoodie')thin0=S.thin;const p=piece(k),n=p.n,d=new Float32Array(n*3),P=new Float32Array(n*3);
 for(let i=0;i<n;i++)for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++)s+=S.D[p.I[i*3+q]*3+a]*p.w[i*3+q];d[i*3+a]=s}
 const it=SLACK[k]||0;if(it){const A=new Float32Array(n*3),c=new Float32Array(n);for(let r=0;r<it;r++){A.fill(0);c.fill(0);for(const e of p.ed){const a=e/65536|0,b=e%65536;for(let q=0;q<3;q++){A[a*3+q]+=d[b*3+q];A[b*3+q]+=d[a*3+q]}c[a]++;c[b]++}for(let i=0;i<n;i++)if(c[i]&&p.main[i])for(let q=0;q<3;q++)d[i*3+q]+=.6*(A[i*3+q]/c[i]-d[i*3+q])}for(let i=0;i<n;i++){const j=p.weld[i];if(j!==i)for(let q=0;q<3;q++)d[i*3+q]=d[j*3+q]}}
 const S0=SOFT[k];if(S0){   // over the chest the cloth spans from side to side
  const m=[];for(const e of p.ed){const a=e/65536|0,b=e%65536;if(p.main[a]&&p.main[b])m.push(a,b)}const f=new Float32Array(n);for(let i=0;i<n;i++){const y=p.P[i*3+1],z=p.P[i*3+2];f[i]=ss(1.12,1.2,y)*ss(1.47,1.4,y)*ss(.02,.08,z)*(p.cls[i]===0?1:0)}
  const A=new Float32Array(n*3),c=new Float32Array(n);for(let r=0;r<S0;r++){A.fill(0);c.fill(0);for(let e=0;e<m.length;e+=2){const a=m[e],b=m[e+1];for(let q=0;q<3;q++){A[a*3+q]+=d[b*3+q];A[b*3+q]+=d[a*3+q]}c[a]++;c[b]++}for(let i=0;i<n;i++)if(c[i]&&f[i])for(let q=0;q<3;q++)d[i*3+q]+=.7*f[i]*(A[i*3+q]/c[i]-d[i*3+q])}for(let i=0;i<n;i++){const j=p.weld[i];if(j!==i)for(let q=0;q<3;q++)d[i*3+q]=d[j*3+q]}}
 for(let i=0;i<n;i++){const o=i*3;let bx=0,by=0,bz=0,nx=0,ny=0,nz=0;for(let q=0;q<3;q++){const v=p.I[o+q]*3,w=p.w[o+q];bx+=S.P[v]*w;by+=S.P[v+1]*w;bz+=S.P[v+2]*w;nx+=S.N[v]*w;ny+=S.N[v+1]*w;nz+=S.N[v+2]*w}
  const inn=1-ss(low,low+.05,p.P[o+1]),thin=thin0*(1-.94*inn)*(p.P[o+1]>tuck?.12:p.P[o+1]>tuck-.03?.12+.88*(tuck-p.P[o+1])/.03:1);let x=p.P[o]-p.off[o]*(1-thin)+d[o],y=p.P[o+1]-p.off[o+1]*(1-thin)+d[o+1],z=p.P[o+2]-p.off[o+2]*(1-thin)+d[o+2];const g=(x-bx)*nx+(y-by)*ny+(z-bz)*nz,far=Math.hypot(p.off[o],p.off[o+1],p.off[o+2]);
  if(far<.05){const want=Math.min(p.P[o+1]>tuck||inn>.5?.0005:minGap,Math.max(0,p.off[o]*nx+p.off[o+1]*ny+p.off[o+2]*nz)*thin);if(g<want){x+=nx*(want-g);y+=ny*(want-g);z+=nz*(want-g)}}
  if(p.P[o+1]>tuck){const q=1-.07*ss(tuck,tuck+.03,p.P[o+1]);x*=q;z=-.004+(z+.004)*q}
  P[o]=x;P[o+1]=y;P[o+2]=z}
 if(S0)chest(P,n,i=>p.main[i]&&p.cls[i]===0,9);
 if(S.thin&&k==='hoodie')for(let i=0;i<n;i++){const o=i*3,y=P[o+1],f=ss(-.03,.04,P[o+2])*(1-ss(.085,.135,Math.abs(P[o])));if(y>1.505&&f>0){const v=1-ss(.0,.085,Math.abs(P[o])),k2=ss(1.505,1.53,y)*f;P[o+1]=y-(y-1.505)*(.42+.42*v)*f;P[o]*=1+.20*k2;P[o+2]+=.022*k2}}   // an open neck
 if(p.near)for(let i=0;i<n;i++){if(p.main[i])continue;for(let a=0;a<3;a++){let s=0;for(let q=0;q<3;q++){const j=p.near[i*3+q]*3+a;s+=(P[j]-p.P[j])*p.nw[i*3+q]}P[i*3+a]=p.P[i*3+a]+s}}   // pockets, buttons and collars ride on the cloth
 return P};
/* ---- one heap of cloth: vertices of all pieces with colour, kind of cloth and pattern ---- */
W.heap=()=>({n:0,pos:[],idx:[],col:[],c2:[],key:[],rest:[],plan:[],si:[],sw:[],nor:[]});
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},enc=v=>Math.round(Math.sqrt(Math.max(0,Math.min(1,v)))*127);
const FIX={3:'#b9bcc0',4:'#e9e6df',5:'#17181b'};
W.add=(H,k,P,o)=>{   // o: {a,b,trim,fab,pat,rib,print}
 const p=piece(k),g=p.g,N=normals(P,p.idx.map(i=>p.weld[i]));const zc=[o.a,o.b,o.trim||'#e8e6e0',FIX[3],o.btn||FIX[4],FIX[5]].map(lin),two=lin(o.b);
 for(let i=0;i<p.n;i++){const j=p.weld[i]*3,z=k==='joggers'&&p.zone[i]===1?0:p.zone[i],c=zc[z]||zc[0];H.pos.push(P[i*3],P[i*3+1],P[i*3+2]);H.nor.push(N[j],N[j+1],N[j+2]);H.col.push(...c);H.c2.push(enc(two[0]),enc(two[1]),enc(two[2]),0);
  const fab=p.fz[i]!==255?p.fz[i]:o.fab??g.fab,x=p.P[i*3],y=p.P[i*3+1],zz=p.P[i*3+2],kind=p.kind??=/^(jeans|slim|wide|classic|joggers|cargo|shorts|sportshorts|leggings|under)$/.test(k)?2:/skirt|pleated|pencil/.test(k)?3:g.dress||k==='coat'||k==='parka'?1:g.foot?4:0;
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
  vec2 c=vec2(ax,p.y-.80);float r=length(c),f=atan(c.x,-c.y);h+=cr(f*8.+n*1.6)*smoothstep(.03,.08,r)*smoothstep(.20,.09,r)*.7;h+=smoothstep(.52,.66,p.y)*smoothstep(.90,.78,p.y)*cr(sd*52.+n*4.+p.y*6.)*.35;}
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
 float hS=0.;if(gFab<6.5&&hem<.06&&rib<.001&&gFab!=5.){hS-=(1.-smoothstep(.0005,.002,abs(hem-.016)))*.5;hS+=smoothstep(.0,.004,hem)*.2;}
 vec2 w=vec2(vPl.x,vR.y);float tone=1.;
 if(gFab<.5)tone=.97+.06*n2(w*700.);
 else if(gFab<1.5)tone=.95+.09*n2(w*vec2(900.,420.));
 else if(gFab<2.5){float a=w.x*210.,b=w.y*150.;float v=abs(fract(a)-.5);fine=(.5-abs(fract(b+v*.8)-.5))*1.6*far;tone=mix(1.,.8+.4*(.5-abs(fract(b+v*.8)-.5)+.25)*1.,far);hF*=.8;}
 else if(gFab<3.5){float tw=sin((w.x+w.y)*2600.);tone=(.94+.1*n2(w*vec2(500.,160.))+.03*tw*far)*(1.+.16*smoothstep(.55,.9,n2(w*vec2(9.,5.)))*step(1.5,reg));}
 else if(gFab<4.5){fine=(n2(w*330.)+.5*n2(w*150.))*.35*far;tone=.95+.1*n2(w*40.);}
 else if(gFab<5.5){float d=reg>.5&&reg<1.5?.062:.074,y=fract(vR.y/d);fine=0.;hF=pow(max(4.*y*(1.-y),0.),.55)*2.3+.25*n2(w*vec2(60.,90.))*(1.-smoothstep(.1,.4,min(y,1.-y)));tone=.72+.28*smoothstep(0.,.16,min(y,1.-y));}
 else if(gFab<6.5)tone=.98+.04*n2(w*vec2(800.,800.));
 else if(gFab>8.5&&gFab<9.5){float a=vR.y*330.+atan(vR.x,vR.z-.05)*3.,b=atan(vR.x,vR.z-.05)*46.;tone=.72+.4*(.5+.5*sin(a*3.1)*cos(b));fine=sin(a*3.1)*cos(b)*.8*far;}
 else if(gFab>9.5&&gFab<10.5){float a=n2(w*260.)+.6*n2(w*130.+7.);fine=a*1.5;tone=.62+.42*a;}
 else if(gFab>11.5&&gFab<12.5){tone=.93+.1*step(.5,fract(w.x*160.))*step(.5,fract(vR.y*160.));}
 if(rib>.001&&hem<rib&&reg<2.5){float rf=far*(1.-smoothstep(.7,1.9,fwidth(w.x*1150.))),a=.5+.5*sin(w.x*1150.);fine=a*.35*rf;tone*=mix(1.,.95+.06*a,rf);hF*=.25;hS-=(1.-smoothstep(.001,.005,abs(hem-rib)))*1.2;}
 float H=hF*.0052+hS*.0011*far+fine*.0011;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);float lim=abs(det)*.9/max(length(g),1e-9);
 normal=normalize(abs(det)*normal-g*min(1.,lim));
 if(!gl_FrontFacing)tone*=.55;
 diffuseColor.rgb*=tone*(gFab>4.5&&gFab<5.5?1.:(.95+.12*hF))*(1.+.16*hS*far)*(.82+.18*smoothstep(0.,.008,hem));}`);
 };m.customProgramCacheKey=()=>'ward';return m};
return W})();
