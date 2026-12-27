// Car bodies: a smooth shell lofted through cross sections; everything else (glass, lamps, grille, seams) is drawn in the
// side, front, rear and top views and laid on the shell. Own common shapes, no real models and no badges.
// One geometry and one material per car: the attribute "fin" says what a part is made of,
// 0 dark plastic, 1 paint (takes the colour of the instance), 2 glass, 3 metal, 4 lamp.
const CARS=(()=>{
const T=THREE,K={};
const curve=(P,t)=>{const n=P.length-1,i=Math.min(n-1,Math.max(0,Math.floor(t))),f=t-i,p=k=>P[Math.max(0,Math.min(n,k))];return p(i).map((_,d)=>{const a=p(i-1)[d],b=p(i)[d],c=p(i+1)[d],e=p(i+2)[d];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-e)*f*f+(3*b-a-3*c+e)*f*f*f)})};
const track=(S,z)=>{let i=0;while(i<S.length-2&&z>S[i+1][0])i++;const a=S[i],b=S[i+1],h=b[0]-a[0],t=Math.max(0,Math.min(1,(z-a[0])/h));
 const slope=(k,d)=>{const p=S[k-1],q=S[k],r=S[k+1];if(!p||!r)return((r||q)[d]-(p||q)[d])/((r||q)[0]-(p||q)[0]);const m=(q[d]-p[d])/(q[0]-p[0]),n=(r[d]-q[d])/(r[0]-q[0]);return m*n<=0?0:2*m*n/(m+n)};
 return a.map((v,d)=>d?(2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*h*slope(i,d)+(-2*t**3+3*t*t)*b[d]+(t**3-t*t)*h*slope(i+1,d):z)};
// hull: z, half width, underside, waist, crown.  cab: z, roof, half width of the roof.
K.sedan={title:'Седан',axles:[1.36,-1.4],r:.34,arch:.415,half:2.24,
 hull:[[-2.25,.60,.44,.90,.02],[-2.2,.76,.36,.985,.02],[-2.02,.86,.29,1.02,.02],[-1.4,.905,.25,1.02,.02],[0,.90,.24,.965,.02],[1,.90,.24,.925,.03],[1.5,.885,.24,.87,.05],[1.92,.83,.25,.775,.05],[2.14,.73,.28,.675,.035],[2.24,.58,.34,.59,.02]],
 cab:[[-1.92,1.02,.74],[-1.55,1.17,.66],[-1.15,1.345,.61],[-.6,1.43,.61],[0,1.45,.62],[.32,1.415,.62],[.66,1.28,.64],[.98,1.09,.69],[1.24,.925,.76]],
 win:[[[-1.33,-1.0],[-.42,-.36]],[[-.36,-.36],[.98,.33]]],shield:[1.0,1.37],back:[1.1,1.35],seams:[.92,-.36,-1.12],face:'wide',tail:'slim'};
K.wagon={title:'Универсал',axles:[1.36,-1.42],r:.34,arch:.415,half:2.26,
 hull:[[-2.26,.66,.44,.92,.0],[-2.2,.80,.34,1.02,.0],[-2.02,.88,.28,1.04,0],[-1.4,.905,.25,1.03,.0],[0,.90,.24,.975,.02],[1,.90,.24,.93,.03],[1.5,.885,.24,.875,.05],[1.92,.83,.25,.78,.05],[2.14,.73,.28,.68,.035],[2.24,.58,.34,.59,.02]],
 cab:[[-2.2,1.03,.78],[-2.1,1.22,.73],[-1.95,1.40,.68],[-1.7,1.465,.65],[-1,1.49,.64],[0,1.485,.64],[.32,1.445,.64],[.68,1.29,.655],[1,1.10,.70],[1.26,.93,.77]],
 win:[[[-1.95,-1.72],[-1.14,-1.12]],[[-1.08,-1.06],[-.34,-.3]],[[-.27,-.3],[1.0,.34]]],shield:[1.01,1.39],back:[1.15,1.38],seams:[.93,-.3,-1.12],face:'twin',tail:'tall',rails:1};
K.jeep={title:'Внедорожник',axles:[1.2,-1.24],r:.40,arch:.49,half:2.06,clad:.075,
 hull:[[-2.04,.76,.56,1.10,0],[-1.98,.88,.47,1.17,0],[-1.7,.925,.42,1.18,0],[-.8,.93,.39,1.16,.02],[.2,.93,.39,1.13,.02],[1,.93,.39,1.10,.03],[1.5,.915,.40,1.06,.05],[1.82,.88,.42,.985,.05],[1.99,.79,.46,.87,.03],[2.05,.66,.52,.76,.02]],
 cab:[[-2.0,1.17,.84],[-1.94,1.42,.79],[-1.8,1.66,.74],[-1.55,1.755,.71],[-.6,1.80,.71],[.1,1.785,.71],[.42,1.70,.71],[.76,1.45,.74],[1.12,1.11,.80]],
 win:[[[-1.74,-1.58],[-1.02,-1.0]],[[-.96,-.94],[-.2,-.18]],[[-.13,-.18],[.95,.41]]],shield:[1.19,1.68],back:[1.3,1.65],seams:[.86,-.17,-.98],face:'tough',tail:'block',rails:1};
K.van={title:'Фургон',axles:[1.75,-1.8],r:.36,arch:.44,half:2.62,
 hull:[[-2.6,.88,.42,1.18,0],[-2.54,.945,.33,1.2,0],[-2,.965,.29,1.2,0],[0,.965,.28,1.2,0],[1.4,.96,.28,1.19,.0],[2,.945,.29,1.12,.03],[2.34,.88,.31,.99,.04],[2.52,.77,.34,.84,.03],[2.61,.62,.40,.70,.02]],
 cab:[[-2.585,1.19,.94],[-2.54,2.0,.88],[-2.44,2.23,.82],[-1.6,2.29,.82],[.5,2.28,.82],[.95,2.2,.80],[1.3,1.98,.79],[1.68,1.62,.81],[2.02,1.30,.85],[2.24,1.08,.89]],
 win:[[[.42,.42],[1.99,1.24]]],shield:[1.25,2.06],back:[1.42,2.0],split:1,seams:[1.86,.36,-1.05],face:'work',tail:'high',ribs:1};
K.bus={...K.van,title:'Микроавтобус',win:[[[-2.42,-2.36],[-1.66,-1.66]],[[-1.6,-1.6],[-.7,-.7]],[[-.64,-.64],[.32,.32]],[[.42,.42],[1.99,1.24]]],split:0,ribs:0,face:'twin'};
K.cross={title:'ЗУРУС',axles:[1.46,-1.44],r:.425,arch:.50,half:2.40,clad:.045,matt:1,dark:1,
 hull:[[-2.40,.76,.60,1.08,0],[-2.33,.92,.48,1.20,.01],[-2.1,1.0,.40,1.235,.01],[-1.44,1.03,.36,1.215,.01],[-.5,.965,.345,1.135,.02],[.5,.96,.345,1.09,.03],[1.46,1.01,.355,1.085,.055],[1.95,.97,.37,1.015,.055],[2.27,.87,.40,.90,.035],[2.40,.72,.46,.79,.02]],
 cab:[[-2.26,1.23,.86],[-2.0,1.345,.77],[-1.55,1.505,.70],[-.9,1.645,.67],[-.2,1.70,.665],[.25,1.67,.665],[.66,1.52,.69],[1.06,1.30,.755],[1.38,1.10,.82]],
 win:[[[-1.72,-1.45],[-1.24,-1.16]],[[-1.18,-1.10],[-.22,-.17]],[[-.15,-.17],[1.08,.34]]],shield:[1.18,1.62],back:[1.295,1.50],seams:[1.0,-.19,-1.15],face:'edge',tail:'edge'};
K.yellow={title:'Купе',axles:[1.36,-1.36],r:.36,arch:.43,half:2.24,roof:1,
 hull:[[-2.24,.66,.46,.86,0],[-2.18,.82,.38,.95,.01],[-1.95,.925,.29,.985,.01],[-1.36,.965,.24,.965,.01],[-.4,.915,.22,.90,.02],[.5,.915,.22,.88,.03],[1.36,.95,.22,.885,.05],[1.85,.89,.23,.755,.05],[2.12,.78,.26,.61,.03],[2.24,.60,.31,.52,.02]],
 cab:[[-1.92,.985,.74],[-1.45,1.09,.65],[-.95,1.225,.585],[-.45,1.30,.575],[0,1.295,.58],[.3,1.235,.59],[.66,1.07,.64],[1.0,.875,.73]],
 win:[[[-1.02,-.8],[-.3,-.26]],[[-.24,-.26],[.80,.23]]],shield:[.955,1.235],back:[1.045,1.215],seams:[.74,-.62],face:'sport',tail:'bar',wing:1};

// where people sit: x of the seats, height and place of the hips in front and behind, how far they lean back, colour of the seats
const SEAT={sedan:[.36,.50,-.02,-.98,.14,[.20,.17,.15]],wagon:[.36,.52,-.02,-1.02,.12,[.13,.14,.16]],jeep:[.38,.80,-.08,-1.0,.05,[.17,.14,.11]],van:[.43,.98,.78,-.45,.02,[.12,.14,.18]],bus:[.43,.98,.78,-.45,.02,[.16,.17,.19]],cross:[.40,.70,-.02,-1.02,.14,[.07,.07,.075]],yellow:[.36,.365,-.10,-.80,.30,[.09,.09,.10]],blue:[.43,.80,-.02,-1.13,.04,[.2,.2,.2]]};
// the wheel is on the left everywhere; only two cars came from countries where it is on the right. hand: the side of the driver along x
const RIGHT=new Set(['blue','pass']),hand=k=>!SEAT[k]||RIGHT.has(k)?-1:1;
const seatOf=(k,i)=>{const [x,y,z,z2,lean]=SEAT[k]||SEAT.blue,D=k!=='blue'&&K[k],q=i>1?y-.02:y,up=D?Math.max(0,Math.min(.07,track(D.hull,i>1?z2:z)[2]+.19-q)):0;return{x:(i%2?-x:x)*hand(k),y:q+up,z:i>1?z2:z,lean:(i>1?Math.min(lean,.12):lean)+up*2.2}};   // in a low car the hero sits a little higher and leans back, or he would sink through the floor
// room for the legs: height of the floor and how far forward the toes may go (behind: up to the seat in front)
const roomOf=(k,i)=>{const s=SEAT[k]||SEAT.blue,D=K[k];if(k==='boat')return{floor:.19,toe:.74,helm:[s[0],s[1]+.40,s[2]+.51,.165],roof:()=>9};if(!D||k==='blue')return{floor:.45,toe:i>1?s[2]-.2:1.05,helm:[-.43,1.24,.5,.165],roof:()=>1.72};return{helm:[s[0]*hand(k),s[1]+.43,s[2]+.50,.172],roof:z=>z<D.cab[0][0]||z>D.cab.at(-1)[0]?0:track(D.cab,z)[1],floor:track(D.hull,0)[2]+.125,toe:i>1?s[2]-.18:Math.min(D.axles[0]-D.r-.02,D.cab.at(-1)[0]-.13)}};
const dashOf=k=>{if(k==='blue')return{x:-.43,y:1.245,z:.70};const D=K[k],[x,y,z]=SEAT[k],zB=D.cab.at(-1)[0]-.02;return{x:x*hand(k),y:Math.min(y+.43,Math.max(y+.40,track(D.hull,zB-.15)[3]-.01)),z:z+.70}};
const PAINT=[1,1,1],BLACK=[.018,.02,.023],TRIM=[.05,.053,.058],GLASS=[.03,.042,.055],METAL=[.72,.74,.77],WHITE=[1,.98,.93],RED=[.62,.02,.015],AMBER=[.95,.42,.04];
function build(kind,o={}){
 const D=K[kind],ID=kind,pos=[],nor=[],col=[],fin=[],tri=[],shellV=[];let inShell=false,panes=null;
 kind=D.look||kind;
 const vert=(p,n,c,f)=>{pos.push(...p);nor.push(...n);col.push(...c);fin.push(f);shellV.push(inShell);return pos.length/3-1};
 const face=(a,b,c)=>{const P=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],[p,q,r]=[P(a),P(b),P(c)],u=q.map((v,i)=>v-p[i]),v=r.map((w,i)=>w-p[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=[0,1,2].map(i=>nor[a*3+i]+nor[b*3+i]+nor[c*3+i]);if(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]<1e-14)return;n[0]*m[0]+n[1]*m[1]+n[2]*m[2]>=0?tri.push(a,b,c):tri.push(a,c,b)};
 const fine=o.fine||2;
 /* the shell */
 const arch=(z,b)=>{if(!D.openw)for(const a of D.axles){const q=D.arch**2-(z-a)**2;if(q>0)b=Math.max(b,D.r+Math.sqrt(q))}return b};
 const hull=z=>{const [,w,b,t,crown]=track(D.hull,z),a=arch(z,b),up=y=>Math.max(a+.004,y),h=t-b;return [[0,a],[w*.9,a],[w*.972,up(b+h*.12)],[w*.985,up(b+h*.42)],[w,up(t-h*.24)],[w*.972,up(t-h*.07)],[w*.86,up(t)],[0,up(t)+crown]]};
 const cab=z=>{const [,top,rw]=track(D.cab,z),[,w,,waist]=track(D.hull,z),y0=waist-.03,h=Math.max(.02,top-y0),bw=w*.915;return [[bw,y0],[bw+(rw-bw)*.45,y0+h*.5],[rw*1.01,y0+h*.86],[rw*.88,y0+h*.975],[rw*.45,y0+h],[0,y0+h+.012]]};
 const skin=[];   // triangles of the shell for the projections
 const loft=(section,zs,cap)=>{const first=pos.length/3,n=(section(zs[0]).length-1)*fine+1,rows=zs.map(z=>{const s=section(z);return Array.from({length:n},(_,k)=>curve(s,k/fine))}),W=2*n;
  const P=(i,j)=>{const [x,y]=rows[i][j<n?j:W-1-j];return [(j<n?1:-1)*Math.max(0,x),y,zs[i]]};
  for(let i=0;i<zs.length;i++)for(let j=0;j<W;j++){const a=P(Math.max(0,i-1),j),b=P(Math.min(zs.length-1,i+1),j),J=j===n-1||j===n?[n-2,n+1]:[Math.max(0,j-1),Math.min(W-1,j+1)],c=P(i,J[0]),d=P(i,J[1]),u=b.map((v,k)=>v-a[k]),v=d.map((w,k)=>w-c[k]);
   let q=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];const p=P(i,j);const l=Math.hypot(...q)||1;vert(p,q.map(v=>v/l),PAINT,1)}
  const t0=tri.length;for(let i=0;i<zs.length-1;i++)for(let j=0;j<W-1;j++){if(j===n-1)continue;const a=first+i*W+j,b=a+1,c=a+W,d=c+1;face(a,b,d);face(a,d,c)}
  if(cap)for(const [i,dir] of [[0,-1],[zs.length-1,1]]){const s=rows[i],ys=s.map(p=>p[1]),mid=(Math.min(...ys)+Math.max(...ys))/2,ring=[];for(let j=0;j<W;j++){const p=P(i,j),l=Math.hypot(.55*Math.sign(p[0]),1);ring.push(vert(p,[p[0]*.45,(p[1]-mid)*.5,dir].map((v,_,a)=>v/Math.hypot(...a)),PAINT,1))}const inner=ring.map((r,j)=>{const p=P(i,j);return vert([p[0]*.55,mid+(p[1]-mid)*.55,zs[i]+dir*.028],[0,0,dir],PAINT,1)}),c=vert([0,mid,zs[i]+dir*.032],[0,0,dir],PAINT,1);for(let j=0;j<W;j++){const q=(j+1)%W;face(ring[j],ring[q],inner[q]);face(ring[j],inner[q],inner[j]);face(inner[j],inner[q],c)}}
  for(let i=t0;i<tri.length;i+=3)skin.push([tri[i],tri[i+1],tri[i+2]])};
 const zset=(S,step)=>{const a=S[0][0],b=S.at(-1)[0],s=new Set(S.map(q=>q[0]));for(let z=a;z<b;z+=step)s.add(z);return [...s].sort((p,q)=>p-q).filter((z,i,l)=>!i||z-l[i-1]>.012)};
 const hz=zset(D.hull,o.step||.17);if(!D.openw)for(const a of D.axles)for(let k=0;k<=(o.archs||9);k++)hz.push(a-Math.cos(k/(o.archs||9)*Math.PI)*D.arch*.9995);hz.sort((p,q)=>p-q);
 inShell=true;loft(hull,hz.filter((z,i,l)=>!i||z-l[i-1]>.008),true);const cabFrom=tri.length;loft(cab,zset(D.cab,o.step||.17),false);inShell=false;
 // a hole in the shape of a window: triangles are cut along the edges of the (convex) outline and the inner parts thrown away
 const V=i=>[pos[i*3],pos[i*3+1],pos[i*3+2],nor[i*3],nor[i*3+1],nor[i*3+2],col[i*3],col[i*3+1],col[i*3+2],fin[i]],put=(v,s)=>{inShell=s;const i=vert(v.slice(0,3),v.slice(3,6),v.slice(6,9),v[9]);inShell=false;return i};
 const convex=P=>{P=P.map(p=>[...p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=Q=>{const h=[];for(const p of Q){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(p[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(p[0]-h.at(-2)[0])<=0)h.pop();h.push(p)}h.pop();return h};return[...half(P),...half([...P].reverse())]};
 const hole=(view,P,from,pick)=>{const H=convex(P),A=view==='side'?2:0,x0=Math.min(...H.map(p=>p[0])),x1=Math.max(...H.map(p=>p[0])),y0=Math.min(...H.map(p=>p[1])),y1=Math.max(...H.map(p=>p[1])),rest=tri.splice(from),d=(v,e)=>{const [a,b]=H[e],[p,q]=H[(e+1)%H.length];return(p-a)*(v[1]-b)-(q-b)*(v[A]-a)};
  for(let t=0;t<rest.length;t+=3){const T3=[rest[t],rest[t+1],rest[t+2]],Q=T3.map(V),us=Q.map(v=>v[A]),vs=Q.map(v=>v[1]);if(Math.max(...us)<x0||Math.min(...us)>x1||Math.max(...vs)<y0||Math.min(...vs)>y1||!pick(Q)){tri.push(...T3);continue}
   let inner=Q;const outer=[];for(let e=0;e<H.length&&inner.length;e++){const I=[],O=[];for(let i=0;i<inner.length;i++){const a=inner[i],b=inner[(i+1)%inner.length],p=d(a,e),q=d(b,e);(p>=0?I:O).push(a);if(p>=0!==q>=0){const k=p/(p-q),m=a.map((v,j)=>v+(b[j]-v)*k);I.push(m);O.push(m)}}if(O.length>2)outer.push(O);inner=I}
   if(inner.length<3){tri.push(...T3);continue}for(const O of outer){const id=O.map(v=>put(v,shellV[T3[0]]));for(let i=1;i<id.length-1;i++)face(id[0],id[i],id[i+1])}}};
 const sideways=Q=>Math.abs(Q[0][3]+Q[1][3]+Q[2][3])>.9,ahead=dir=>Q=>(Q[0][5]+Q[1][5]+Q[2][5])*dir>.3,pane3=fn=>{if(!o.open){fn();return}const from=tri.length;fn();(panes??=[]).push(...tri.splice(from))};
 /* projections: view -> [first axis, second axis, axis looked along, its sign] */
 const VIEW={side:[2,1,0,1],front:[0,1,2,1],rear:[0,1,2,-1],top:[0,2,1,1]},boxes={};
 const cast=(view,a,b)=>{const [A,B,C,s]=VIEW[view],L=boxes[view]??=skin.map(t=>{const p=t.map(i=>[pos[i*3+A],pos[i*3+B],pos[i*3+C]]);return [Math.min(p[0][0],p[1][0],p[2][0]),Math.max(p[0][0],p[1][0],p[2][0]),Math.min(p[0][1],p[1][1],p[2][1]),Math.max(p[0][1],p[1][1],p[2][1]),p,t]}).filter(q=>q[1]-q[0]>1e-6&&q[3]-q[2]>1e-6);
  let best=null,far=-1e9;for(const [a0,a1,b0,b1,p,t] of L){if(a<a0-1e-6||a>a1+1e-6||b<b0-1e-6||b>b1+1e-6)continue;const [q,r,w]=p,d=(r[1]-w[1])*(q[0]-w[0])+(w[0]-r[0])*(q[1]-w[1]);if(Math.abs(d)<1e-10)continue;const u=((r[1]-w[1])*(a-w[0])+(w[0]-r[0])*(b-w[1]))/d,v=((w[1]-q[1])*(a-w[0])+(q[0]-w[0])*(b-w[1]))/d,g=1-u-v;if(u<-1e-4||v<-1e-4||g<-1e-4)continue;const c=(u*q[2]+v*r[2]+g*w[2])*s;if(c>far){far=c;best=[u,v,g,t]}}
  if(!best)return null;const n=[0,1,2].map(k=>best[0]*nor[best[3][0]*3+k]+best[1]*nor[best[3][1]*3+k]+best[2]*nor[best[3][2]*3+k]),l=Math.hypot(...n)||1,p=[0,0,0];p[A]=a;p[B]=b;p[C]=far*s;return [p,n.map(v=>v/l)]};
 const along=(L,t)=>{const q=t*(L.length-1),i=Math.min(L.length-2,Math.floor(q)),f=q-i;return [L[i][0]+(L[i+1][0]-L[i][0])*f,L[i][1]+(L[i+1][1]-L[i][1])*f]};
 // an area between a lower and an upper line, laid on the shell; both sides of the car unless "one"
 const lay=(view,lo,hi,c,f,out=.01,nu=6,nv=3,one=false)=>{nu=Math.max(1,Math.ceil(nu*(o.fine>2?1.5:o.fine===1?.75:1)));if(o.fine===1){nv=Math.ceil(nv*.7);out=out*1.6+.006}for(const m of one?[1]:[1,-1]){const ids=[];for(let i=0;i<=nu;i++){const p=along(lo,i/nu),q=along(hi,i/nu);for(let j=0;j<=nv;j++){const a=p[0]+(q[0]-p[0])*j/nv,b=p[1]+(q[1]-p[1])*j/nv,h=cast(view,view==='side'?a:Math.abs(a)*Math.sign(a||1),b);ids.push(h?vert(h[0].map((v,k)=>(v+h[1][k]*out)*(k?1:m)),h[1].map((v,k)=>k?v:v*m),c,f):-1)}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,q=[ids[a],ids[a+1],ids[a+nv+2],ids[a+nv+1]];if(q.includes(-1))continue;face(q[0],q[1],q[2]);face(q[0],q[2],q[3])}}};
 const mid=(view,x,y0,y1,c,f,out,nu=8,nv=3)=>lay(view,[[-x[0],y0],[x[0],y0]],[[-x[1],y1],[x[1],y1]],c,f,out,nu,nv,true);
 const seam=(view,L,w=.011,one=false,c=BLACK)=>{for(let i=0;i<L.length-1;i++){const [a,b]=L[i],[p,q]=L[i+1],l=Math.hypot(p-a,q-b),x=-(q-b)/l*w/2,y=(p-a)/l*w/2;lay(view,[[a-x,b-y],[p-x,q-y]],[[a+x,b+y],[p+x,q+y]],c,0,.006,Math.max(1,Math.round(l/.16)),1,one)}};
 const solid=(g,c,f,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)),q=g.clone().applyMatrix4(m),P=q.attributes.position,N=q.attributes.normal,b=pos.length/3;for(let i=0;i<P.count;i++)vert([P.getX(i),P.getY(i),P.getZ(i)],[N.getX(i),N.getY(i),N.getZ(i)],c,f);const I=q.index?q.index.array:Array.from({length:P.count},(_,i)=>i);for(let i=0;i<I.length;i+=3)tri.push(b+I[i],b+I[i+1],b+I[i+2])};
 const box=(w,h,d,c,f,x,y,z,rx,ry,rz)=>solid(new T.BoxGeometry(w,h,d),c,f,x,y,z,rx,ry,rz),both=fn=>{fn(1);fn(-1)};
 /* glass */
 const waist=z=>track(D.hull,z)[3],roof=z=>track(D.cab,z)[1],rail=z=>{const y=waist(z)-.03;return y+(roof(z)-y)*.83},N=t=>Array.from({length:7},(_,i)=>t(i/6)),mix=(a,b,t)=>a+(b-a)*t;
 const pane=([[b0,t0],[b1,t1]],g)=>[N(t=>{const z=mix(b0-g,b1+g,t);return [z,waist(z)+.035-g]}),N(t=>{const z=mix(t0-g,t1+g,t);return [z,Math.max(waist(z)+.036,rail(z)+g*.6)]})];
 {const a=D.win[0][0],b=D.win.at(-1)[1];lay('side',...pane([a,b],.03),BLACK,2,.006,14,4);if(o.open)for(const w of D.win)hole('side',pane(w,0).flat(),cabFrom,sideways);pane3(()=>{for(const w of D.win)lay('side',...pane(w,0),GLASS,2,.013,8,4)});
  lay('side',pane([a,b],.03)[0].map(([z,y])=>[z,y-.014]),pane([a,b],.03)[0].map(([z,y])=>[z,y+.008]),/^(jeep|yellow|cross)$/.test(kind)?TRIM:METAL,/^(jeep|yellow|cross)$/.test(kind)?0:3,.014,12,1)}
 const slope=(y,dir)=>{let a=dir>0?D.cab.at(-1)[0]:D.cab[0][0],b=dir>0?0:-.4;if(dir<0&&roof(b)<y)b=0;for(let i=0;i<24;i++){const m=(a+b)/2;roof(m)<y?a=m:b=m}return track(D.cab,a)[2]};
 for(const [view,[y0,y1],dir] of [['front',D.shield,1],['rear',D.back,-1]]){const w=y=>slope(y,dir)-(dir>0?.045:.09);
  lay(view,N(t=>[mix(-1,1,t)*(w(y0)+.02),y0-.02]),N(t=>[mix(-1,1,t)*(w(y1)+.02),y1+.028]),BLACK,2,.006,10,5,true);
  if(o.open){if(dir<0&&D.split)both(s=>hole(view,[[s*.04,y0],[s*w(y0),y0],[s*.04,y1],[s*w(y1),y1]],cabFrom,ahead(dir)));else hole(view,[[-w(y0),y0],[w(y0),y0],[-w(y1),y1],[w(y1),y1]],cabFrom,ahead(dir))}
  pane3(()=>{if(dir<0&&D.split)both(s=>lay(view,[[s*.04,y0],[s*w(y0),y0]],[[s*.04,y1],[s*w(y1),y1]],GLASS,2,.013,4,4,true));else lay(view,N(t=>[mix(-1,1,t)*w(y0),y0]),N(t=>[mix(-1,1,t)*w(y1),y1]),GLASS,2,.013,10,5,true)});
  if(dir>0)for(const [x,L] of [[-.02,.5],[-.6,.46]])lay(view,[[x,y0+.012],[x+L,y0+.05]],[[x,y0+.024],[x+L,y0+.062]],BLACK,0,.024,4,1,true)}
 if(D.roof)lay('top',N(t=>[mix(-1,1,t)*.52,-1.0]),N(t=>[mix(-1,1,t)*.52,.2]),BLACK,2,.008,8,6,true);
 /* lower body, arches, seams */
 const [zf,zr]=D.axles,A=D.arch,low=z=>track(D.hull,z)[2],clad=D.clad||.035;
 for(const [a,b] of [[zr+A,zf-A],[zf+A,D.half-.16],[-D.half+.14,zr-A]])if(b>a&&!D.openw)lay('side',[[a,low((a+b)/2)+.012],[b,low((a+b)/2)+.012]],[[a,low((a+b)/2)+.1+clad],[b,low((a+b)/2)+.1+clad]],D.dark?BLACK:TRIM,D.dark?2:0,.012,6,2);
 if(!D.openw)for(const z of D.axles){const arc=R=>Array.from({length:15},(_,i)=>{const a=mix(-.08,Math.PI+.08,i/14);return [z+Math.cos(a)*R,D.r+Math.sin(a)*R]});lay('side',arc(A+.006),arc(A+(D.dark?.055:D.clad?.085:.03)),D.clad&&!D.dark?TRIM:BLACK,D.dark?2:0,.012,14,1)}
 if(!D.openw)for(const z of D.axles)both(s=>{const w=track(D.hull,z)[1],n=o.fine>1?18:9,R=A-.008,v=(x,a,N)=>vert([s*x,D.r+Math.sin(a)*R,z+Math.cos(a)*R],N,BLACK,0);let p=null;for(let i=0;i<=n;i++){const a=mix(-.06,Math.PI+.06,i/n),N=[0,-Math.sin(a),-Math.cos(a)],q=[v(w*.985,a,N),v(w-.42,a,N)];if(p){face(p[0],p[1],q[1]);face(p[0],q[1],q[0])}p=q}
  const c=vert([s*(w-.42),D.r,z],[s,0,0],BLACK,0);for(let i=0;i<n;i++){const [a,b]=[i,i+1].map(k=>v(w-.42,mix(-.06,Math.PI+.06,k/n),[s,0,0]));face(c,a,b)}});box(1.3,.2,D.half*2-.9,BLACK,0,0,low(0)+.05,0);
 for(const z of D.seams){const y0=low(z)+.15+(D.clad||0),near=D.axles.find(a=>Math.abs(z-a)<A+.04);if(near!==undefined){const d=Math.abs(z-near),y=D.r+Math.sqrt(Math.max(0,(A+.05)**2-d*d));seam('side',[[z,y],[z,waist(z)-.01]])}else seam('side',[[z,y0],[z,waist(z)-.01]])}
 seam('side',[[Math.max(zr+A+.06,D.seams.at(-1)),low(0)+.15+(D.clad||0)],[D.seams[0],low(0)+.15+(D.clad||0)]]);
 {const f=D.seams[0]+.08,n=D.half-.3,w=track(D.hull,n)[1]*.66,W=track(D.hull,f)[1]*.8;seam('top',[[W,f],[mix(W,w,.5)+.015,(f+n)/2],[w,n]]);seam('top',[[-w,n],[w,n]],.011,true);lay('top',[[W*.42,f+.12],[w*.5,n-.1]],[[W*.42+.02,f+.12],[w*.5+.02,n-.1]],[.8,.8,.8],1,.007,5,1)}
 // the waist crease: a thin light line that gives the flank its shape
 lay('side',N(t=>{const z=mix(-D.half+.35,D.half-.5,t);return [z,mix(low(z),waist(z),.70)]}),N(t=>{const z=mix(-D.half+.35,D.half-.5,t);return [z,mix(low(z),waist(z),.70)+.014]}),[.62,.62,.62],1,.004,16,1);
 for(const z of D.seams.slice(kind==='van'?1:0,-1).concat(kind==='yellow'?[]:[]).map((z,i)=>D.seams[i+1+(kind==='van'?1:0)]+.12)){const y=waist(z)-.11;lay('side',[[z-.015,y-.028],[z+.185,y-.028]],[[z-.015,y+.028],[z+.185,y+.028]],[.45,.45,.45],1,.005,2,1);const h=cast('side',z+.085,y);if(h)both(s=>box(.026,.026,.17,kind==='jeep'||kind==='van'?TRIM:PAINT,kind==='jeep'||kind==='van'?0:1,s*(h[0][0]+.024),y,z+.085))}
 if(D.ribs){seam('side',[[-2.25,1.24],[.3,1.24]],.02);seam('side',[[.36,1.2],[.36,2.02]]);seam('side',[[-1.05,1.2],[-1.05,2.02]]);lay('side',[[-2.2,1.36],[.2,1.36]],[[-2.2,1.94],[.2,1.94]],[.86,.86,.86],1,.004,8,3);lay('side',[[-2.3,.66],[1.2,.66]],[[-2.3,.73],[1.2,.73]],TRIM,0,.016,14,1)}
 /* mirrors */
 {const z=D.win.at(-1)[1][0]-.12,y=waist(z)+.12,w=track(D.hull,z)[1],q=new T.SphereGeometry(.1,o.fine>2?16:9,o.fine>2?12:7),k=kind==='van'||kind==='bus'?1.45:1;both(s=>{solid(q,k>1?TRIM:kind==='cross'?BLACK:PAINT,k>1?0:kind==='cross'?2:1,s*(w+.105),y,z,0,0,0,1.05,.68*k*1.1,.72);box(.13,.025,.05,BLACK,0,s*(w+.0),y-.045,z);solid(new T.CircleGeometry(.075,o.open?20:12),[.62,.70,.78],o.open?5:3,s*(w+.105),y,z-.0725,0,Math.PI,0,.95,.66*k,1)})}
 /* the face */
 const L=D.half,wn=y=>track(D.hull,L-.12)[1],top=waist(L-.18),bot=low(L-.1)+.025;
 const lamp=(P,Q)=>{lay('front',P,Q,BLACK,2,.012,6,2)},led=(P,Q,c=WHITE)=>lay('front',P,Q,c,4,.021,5,1),eye=(x,y,r)=>{const h=cast('front',x,y);if(h)both(s=>{solid(new T.TorusGeometry(r,.012,6,14),METAL,3,s*x,y,h[0][2]+.018);solid(new T.CircleGeometry(r*.92,14),WHITE,4,s*x,y,h[0][2]+.02)})};
 const bars=(x0,x1,y0,y1,n,c=METAL,f=3)=>{mid('front',[x0,x1],y0,y1,BLACK,0,.012,8,2);for(let i=0;i<n;i++){const y=mix(y0,y1,(i+.5)/n),x=mix(x0,x1,(i+.5)/n)-.02;mid('front',[x,x],y-.006,y+.006,c,f,.022,6,1)}};
 const W=wn();
 if(D.face==='plain'){}else if(D.face==='edge'){lamp([[W*.60,top-.115],[W*.97,top-.075]],[[W*.58,top-.035],[W*.99,top+.0]]);led([[W*.60,top-.105],[W*.96,top-.066]],[[W*.60,top-.09],[W*.96,top-.05]]);for(const x of [.68,.78,.88])lay('front',[[W*x,top-.075],[W*(x+.05),top-.068]],[[W*x,top-.05],[W*(x+.05),top-.043]],WHITE,4,.022,1,1);
  bars(.40,.52,top-.27,top-.17,3,TRIM,0);bars(.52,.46,bot+.03,bot+.11,2,TRIM,0);both(s=>{lay('front',[[s*W*.66,bot+.06],[s*W*.98,bot+.12]],[[s*W*.72,bot+.25],[s*W*.99,bot+.27]],BLACK,0,.012,4,3,true);lay('front',[[s*W*.70,bot+.15],[s*W*.98,bot+.185]],[[s*W*.70,bot+.17],[s*W*.98,bot+.205]],TRIM,0,.026,3,1,true)});mid('front',[W*.97,W*.95],bot-.005,bot+.022,BLACK,2,.034,10,1)}
 else if(D.face==='wide'){lamp([[W*.55,top-.16],[W*.96,top-.12]],[[W*.55,top-.05],[W*.99,top-.015]]);led([[W*.57,top-.075],[W*.98,top-.035]],[[W*.57,top-.058],[W*.98,top-.018]]);eye(W*.68,top-.105,.032);eye(W*.83,top-.092,.032);bars(.36,.42,top-.19,top-.055,4);bars(.5,.44,bot+.06,bot+.17,2,TRIM,0);both(s=>lay('front',[[s*W*.74,bot+.07],[s*W*.93,bot+.09]],[[s*W*.76,bot+.18],[s*W*.95,bot+.2]],BLACK,0,.012,3,2,true))}
 else if(D.face==='twin'){lamp([[W*.6,top-.2],[W*.97,top-.17]],[[W*.58,top-.05],[W*.99,top-.02]]);eye(W*.76,top-.115,.055);led([[W*.62,top-.066],[W*.97,top-.04]],[[W*.62,top-.054],[W*.97,top-.028]]);bars(.38,.38,top-.18,top-.06,3);bars(.55,.5,bot+.05,bot+.16,2,TRIM,0);both(s=>lay('front',[[s*W*.8,bot+.08],[s*W*.9,bot+.08]],[[s*W*.8,bot+.13],[s*W*.9,bot+.13]],WHITE,4,.014,2,1,true))}
 else if(D.face==='tough'){lamp([[W*.6,top-.24],[W*.95,top-.24]],[[W*.6,top-.04],[W*.97,top-.04]]);eye(W*.77,top-.14,.075);bars(.42,.42,top-.24,top-.045,0);for(let i=-3;i<=3;i++)lay('front',[[i*.11-.02,top-.225],[i*.11+.02,top-.225]],[[i*.11-.02,top-.06],[i*.11+.02,top-.06]],PAINT,1,.024,1,2,true);mid('front',[W*.97,W*.97],bot+.0,bot+.17,TRIM,0,.022,10,2);mid('front',[.34,.3],bot+.01,bot+.1,METAL,3,.03,4,1);both(s=>lay('front',[[s*W*.7,bot+.07],[s*W*.82,bot+.07]],[[s*W*.7,bot+.13],[s*W*.82,bot+.13]],WHITE,4,.03,2,1,true))}
 else if(D.face==='work'){lamp([[W*.62,top-.24],[W*.96,top-.2]],[[W*.6,top-.03],[W*.98,top+.05]]);eye(W*.79,top-.115,.062);bars(.42,.42,top-.2,top-.05,3,TRIM,0);mid('front',[W*.97,W*.97],bot+.02,bot+.2,TRIM,0,.02,10,2);mid('front',[.4,.4],bot+.07,bot+.14,BLACK,0,.03,4,1)}
 else{lamp([[W*.52,top-.125],[W*.97,top-.075]],[[W*.55,top-.055],[W*.99,top+.0]]);led([[W*.54,top-.106],[W*.96,top-.056]],[[W*.55,top-.092],[W*.97,top-.04]]);bars(.46,.6,bot+.05,bot+.17,3,TRIM,0);both(s=>lay('front',[[s*W*.82,bot+.07],[s*W*.96,bot+.1]],[[s*W*.84,bot+.2],[s*W*.97,bot+.22]],BLACK,0,.012,3,2,true));mid('front',[W*.95,W*.95],bot+.005,bot+.03,BLACK,2,.03,10,1)}
 mid('front',[.26,.26],bot+.085+(D.face==='tough'?.02:0),bot+.195+(D.face==='tough'?.02:0),[.93,.93,.9],0,.034,2,1);
 both(s=>{const z=L-.62;lay('side',[[z,mix(low(z),waist(z),.5)]  ,[z+.09,mix(low(z),waist(z),.5)]],[[z,mix(low(z),waist(z),.5)+.03],[z+.09,mix(low(z),waist(z),.5)+.03]],AMBER,4,.008,1,1)});
 /* the back */
 const B=track(D.hull,-L+.1)[1],bt=waist(-L+.14),bb=low(-L+.1)+.025,red=(P,Q,c=RED,f=4)=>lay('rear',P,Q,c,f,.013,5,2);
 if(D.tail==='plain'){}else if(D.tail==='edge'){mid('rear',[B*.99,B*.99],bt-.155,bt-.035,BLACK,2,.01,12,2);red([[.0,bt-.085],[B*.62,bt-.085]],[[.0,bt-.072],[B*.62,bt-.072]]);red([[B*.60,bt-.085],[B*.98,bt-.055]],[[B*.60,bt-.06],[B*.98,bt-.035]]);red([[B*.66,bt-.14],[B*.98,bt-.11]],[[B*.66,bt-.122],[B*.98,bt-.085]]);
  mid('rear',[B*.72,B*.80],bb+.03,bb+.20,BLACK,2,.03,10,2);for(let i=-2;i<=2;i++)box(.018,.16,.12,BLACK,2,i*.2,bb+.07,-L+.0);both(s=>lay('rear',[[s*B*.84,bb+.24],[s*B*.97,bb+.24]],[[s*B*.84,bb+.27],[s*B*.97,bb+.27]],RED,0,.02,2,1,true))}
 else if(D.tail==='slim'){red([[B*.42,bt-.15],[B*.99,bt-.13]],[[B*.42,bt-.05],[B*.99,bt-.03]]);lay('rear',[[B*.46,bt-.115],[B*.72,bt-.107]],[[B*.46,bt-.09],[B*.72,bt-.082]],WHITE,4,.02,3,1);seam('rear',[[-B*.42,bt-.1],[B*.42,bt-.1]],.018,true,METAL)}
 else if(D.tail==='tall'){red([[B*.62,bt-.2],[B*.99,bt-.2]],[[B*.72,bt+.0],[B*.98,bt+.03]]);red([[B*.66,bt-.12],[B*.9,bt-.12]],[[B*.67,bt-.08],[B*.9,bt-.08]],WHITE)}
 else if(D.tail==='block'){red([[B*.78,bt-.26],[B*.99,bt-.26]],[[B*.78,bt-.02],[B*.99,bt-.02]]);red([[B*.8,bt-.2],[B*.96,bt-.2]],[[B*.8,bt-.14],[B*.96,bt-.14]],AMBER)}
 else if(D.tail==='high'){red([[B*.86,bt-.3],[B*.98,bt-.3]],[[B*.86,bt+.04],[B*.98,bt+.04]]);red([[B*.87,bt-.2],[B*.97,bt-.2]],[[B*.87,bt-.12],[B*.97,bt-.12]],WHITE);seam('rear',[[0,bb+.24],[0,2.02]],.014,true)}
 else{mid('rear',[B*.97,B*.97],bt-.145,bt-.035,BLACK,2,.01,12,2);red([[.06,bt-.1],[B*.94,bt-.1]],[[.06,bt-.075],[B*.94,bt-.075]]);red([[B*.6,bt-.13],[B*.92,bt-.13]],[[B*.6,bt-.112],[B*.92,bt-.112]])}
 mid('rear',[B*.97,B*.97],bb+.01,bb+.17,TRIM,0,.016,10,2);{const y=kind==='jeep'||kind==='van'||kind==='bus'?bb+.27:bt-.32;mid('rear',[.26,.26],Math.max(bb+.18,y),Math.max(bb+.18,y)+.11,[.93,.93,.9],0,.018,2,1)}
 {const pipe=new T.CylinderGeometry(.035,.035,.14,12);if(!D.year)for(const s of kind==='yellow'||kind==='cross'?[-1,1]:[1])for(const a of kind==='cross'?[.52,.66]:[.62])solid(pipe,kind==='cross'?BLACK:METAL,kind==='cross'?2:3,s*B*a,bb+.02,-L+.02,Math.PI/2,0,0,kind==='cross'?1.5:1,1,kind==='cross'?1.5:1)}
 if(D.tail!=='high')seam('rear',[[-B*.6,bb+.24],[B*.6,bb+.24]],.01,true);
 /* roof */
 if(D.rails)both(s=>{const a=D.cab[2][0]+.12,b=.2,z=(a+b)/2,h=cast('top',.5,z),y=(h?h[0][1]:roof(z))+.045;box(.03,.028,b-a,METAL,3,s*.55,y,z);for(const q of [a+.08,z,b-.08]){const e=cast('top',.55,q);if(e)box(.035,y-e[0][1]+.02,.07,TRIM,0,s*.55,(y+e[0][1])/2,q)}});
 if(D.wing){const y=waist(-L+.2)+.045;box(1.5,.022,.2,BLACK,2,0,y+.05,-L+.2,.1);both(s=>box(.03,.09,.12,BLACK,2,s*.52,y,-L+.22))}
 else if(D.tail==='edge'){const z=-1.62;box(1.22,.026,.36,PAINT,1,0,roof(z)+.055,z-.12,.1);both(s=>box(.05,.06,.26,BLACK,2,s*.55,roof(z)+.02,z-.06,.2));box(.34,.012,.012,RED,4,0,roof(z)+.05,z-.292);box(1.5,.022,.13,BLACK,2,0,waist(-L+.13)+.012,-L+.13,.16);both(s=>{const p=[];for(let i=0;i<=7;i++){const q=mix(-1.3,.42,i/7),h=cast('top',.56,q);if(h)p.push([q,h[0][1]+.016])}for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i];box(.035,.03,Math.hypot(c-a,d-b)+.01,BLACK,2,s*.56,(b+d)/2,(a+c)/2,-Math.atan2(d-b,c-a))}})}
 else if(D.tail==='tall'||D.tail==='block'){const z=D.cab[2][0]-.02,y=D.cab[2][1]+.02;box(1.18,.028,.2,PAINT,1,0,y+.012,z-.02,-.2);box(.4,.016,.012,RED,4,0,y-.012,z-.125)}
 if(kind!=='van'&&kind!=='bus'&&!(D.year<2000)){const z=D.cab[2][0]+.3;solid(new T.ConeGeometry(.05,.1,4),PAINT,1,0,roof(z)+.045,z,-.5,0,0,.4,1,1.5)}
 if(D.extra)D.extra({cast,solid,box,both,lay,mid,bars,eye,mix,waist,roof,low,half:D.half,wx:z=>D.track||track(D.hull,z)[1]-.15});
 if(o.open)cabin();
 if(o.wheels)for(const z of D.axles)both(s=>wheelInto(solid,s,s*(D.track||track(D.hull,z)[1]-.15),D.r,z,D.r,D.wheels||kind,false));
 // the inside: lining of the doors and the roof, floor, seats, dashboard
 function cabin(){const [sx,sy,sz,sz2,lean,cloth]=SEAT[ID],zA=D.cab[0][0]+.12,zB=D.cab.at(-1)[0]-.02,F=[.055,.057,.062],LIGHT=[.40,.42,.46];
  {let k=0;for(let t=0;t<tri.length;t+=3){const q=[tri[t],tri[t+1],tri[t+2]];if(q.every(i=>{const x=Math.abs(pos[i*3]),y=pos[i*3+1],z=pos[i*3+2];if(!shellV[i]||z<zA-.06||z>zB+.01)return false;const w=waist(z);return y>w-.04&&y<w+.07&&x<track(D.hull,z)[1]*.875}))continue;for(const i of q)tri[k++]=i}tri.length=k}   // the deck of the body under the cab goes away
  const n0=tri.length;
  for(let t=0;t<n0;t+=3){const q=[tri[t],tri[t+1],tri[t+2]];if(!q.every(i=>shellV[i]))continue;const zs=q.map(i=>pos[i*3+2]);if(Math.min(...zs)>zB||Math.max(...zs)<zA)continue;const id=q.map(i=>{const y=pos[i*3+1],up=y>waist(Math.max(D.hull[0][0],Math.min(D.half,pos[i*3+2])))+.06;return vert([0,1,2].map(k=>pos[i*3+k]-nor[i*3+k]*.016),[0,1,2].map(k=>-nor[i*3+k]),up?LIGHT:F,0)});face(id[0],id[1],id[2])}
  const floor=low(0)+.09,wide=track(D.hull,0)[1]*2-.14,{y:dy,z:dz}=dashOf(ID);
  box(wide,.05,zB-zA,[.03,.03,.034],0,0,floor,(zA+zB)/2);{const wz=Math.max(dz+.24,zB-.1),t=Math.min(dy,waist(wz)-.03);box(track(D.hull,wz)[1]*2-.12,t-floor,.05,[.03,.03,.034],0,0,(t+floor)/2,wz)}
  // a block with a given side outline
  const prism=(P,w,c,f,x=0)=>{for(const s of [-1,1]){const id=P.map(([z,y])=>vert([x+s*w/2,y,z],[s,0,0],c,f));for(let i=1;i<P.length-1;i++)face(id[0],id[i],id[i+1])}const cz=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length;P.forEach(([z,y],i)=>{const [Z,Y]=P[(i+1)%P.length];let n=[0,Z-z,-(Y-y)];if(n[1]*((y+Y)/2-cy)+n[2]*((z+Z)/2-cz)<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1;n=n.map(v=>v/l);const id=[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,Y,Z],[x-w/2,Y,Z]].map(p=>vert(p,n,c,f));face(id[0],id[1],id[2]);face(id[0],id[2],id[3])})};
  const seatAt=(x,y,z,w,l)=>{const S=cloth,back=.58,si=Math.sin(l+.12),co=Math.cos(l+.12);prism([[z-.12,y-.20],[z+.40,y-.16],[z+.42,y-.08],[z+.36,y-.035],[z-.02,y-.085],[z-.14,y-.05]],w,S,0,x);const p=(a,b)=>[z-.15-b*si-a*co,y-.10+b*co-a*si];prism([p(0,0),p(.02,back*.6),p(-.01,back),p(.09,back+.01),p(.13,back*.5),p(.12,0)],w,S,0,x);prism([p(.0,back+.05),p(-.01,back+.20),p(.07,back+.21),p(.08,back+.05)],Math.min(w*.55,.26),S.map(v=>v*1.2),0,x)};
  for(const s of [-1,1])seatAt(s*sx,sy,sz,.5,lean);
  if(kind==='van'||kind==='bus'){for(const z of [sz2,sz2-.95])for(const s of [-1,1])seatAt(s*sx,sy-.02,z,.5,.02)}else seatAt(0,sy-.02,sz2,sx*2+.5,Math.min(lean,.12));
  prism([[dz,dy-.05],[dz+.04,dy+.015],[dz+.16,dy+.03],[zB-.03,waist(zB-.1)-.015],[zB-.03,dy-.26],[dz+.12,dy-.34],[dz+.03,dy-.2]],Math.min(track(D.hull,dz+.1)[1]*2-.2,track(D.hull,zB-.04)[1]*1.83-.12),F,0);
  prism([[dz-.03,dy-.06],[dz-.05,dy+.095],[dz+.02,dy+.115],[dz+.2,dy+.03],[dz+.1,dy-.06]],.40,[.04,.041,.045],0,sx*hand(ID));
  box(.23,.115,.018,BLACK,2,.0,dy+.005,dz-.012,-.12);box(.21,.004,.006,[.35,.04,.03],4,0,dy-.045,dz-.024,-.12);box(.20,.02,.02,TRIM,0,.02,dy-.085,dz-.012);for(const x of [-.17,.21])box(.09,.05,.02,[.02,.02,.022],2,x,dy-.03,dz-.01);
  box(.2,.24,Math.max(.3,dz-sz+.1),F,0,0,floor+.14,(dz+sz)/2-.05);solid(new T.CylinderGeometry(.012,.016,.16,8),METAL,3,.02,floor+.33,sz+.33,.15);solid(new T.SphereGeometry(.03,10,8),F,0,.02,floor+.42,sz+.342);
  {const z=Math.min(zB-.34,sz+.60),top=roof(z)-.075;box(.21,.056,.022,BLACK,0,0,top,z);box(.022,.09,.02,BLACK,0,0,top+.045,z+.02);solid(new T.PlaneGeometry(.195,.044),[.62,.70,.78],5,0,top,z-.0125,0,Math.PI)}}
 // own parts of a car made by the player: simple bodies and free meshes
 if(D.parts)for(const p of D.parts){const FN={plastic:0,paint:1,glass:2,metal:3,light:4}[p.m]??0,c=p.c==='paint'?PAINT:new T.Color(p.c||(FN===1?'#ffffff':'#101114')).toArray(),f=p.c==='paint'?1:FN===1?0:FN,rad=Math.PI/180;
  for(const s of p.mirror?[1,-1]:[1]){if(p.v){for(const t of p.f)for(let i=1;i<t.length-1;i++){const q=[t[0],t[i],t[i+1]].map(k=>[p.v[k][0]*s,p.v[k][1],p.v[k][2]]),u=q[1].map((v,k)=>v-q[0][k]),v=q[2].map((w,k)=>w-q[0][k]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(k=>k/l*s);const a=q.map(z=>vert(z,n,c,f));s>0?tri.push(...a):tri.push(a[0],a[2],a[1])}continue}
   const fineP=o.fine>2?20:o.fine===1?8:14,g=p.s==='sphere'?new T.SphereGeometry(.5,fineP,fineP*.6|0):p.s==='cylinder'?new T.CylinderGeometry(.5,.5,1,fineP):p.s==='cone'?new T.ConeGeometry(.5,1,fineP):p.s==='wedge'?(()=>{const w=new T.Shape([[-.5,-.5],[.5,-.5],[-.5,.5]].map(v=>new T.Vector2(...v)));return new T.ExtrudeGeometry(w,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateY(-Math.PI/2)})():new T.BoxGeometry(1,1,1);
   solid(g,c,f,p.p[0]*s,p.p[1],p.p[2],p.r[0]*rad,p.r[1]*rad*s,p.r[2]*rad*s,p.z[0],p.z[1],p.z[2])}}
 const geo=(I)=>{const g=new T.BufferGeometry(),map=new Map(),P=[],N=[],C=[],F=[],J=[];for(const i of I){let j=map.get(i);if(j===undefined){map.set(i,j=P.length/3);P.push(pos[i*3],pos[i*3+1],pos[i*3+2]);N.push(nor[i*3],nor[i*3+1],nor[i*3+2]);C.push(col[i*3],col[i*3+1],col[i*3+2]);F.push(D.matt&&fin[i]===1?1.3:fin[i])}J.push(j)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('fin',new T.Float32BufferAttribute(F,1));g.setIndex(J);return g};
 const g=geo(tri);if(panes){g.userData.glass=geo(panes);g.userData.glass.deleteAttribute('color');g.userData.glass.deleteAttribute('fin')}return g;
}
/* wheels: tyre with rounded shoulders, alloy rim */
function wheelInto(solid,s,x,y,z,r,kind,fineW){
 const n=fineW?32:16,q=Math.PI/2,h=.115,R=r*(kind==='jeep'?.62:kind==='van'||kind==='bus'?.64:kind==='cross'?.77:.72),P=[[R,-h],[r*.93,-h],[r*.985,-h*.8],[r,-h*.45],[r,h*.45],[r*.985,h*.8],[r*.93,h],[R,h]].map(p=>new T.Vector2(...p));
 solid(new T.LatheGeometry(P,n),[.016,.016,.018],0,x,y,z,0,0,-s*q);
 solid(new T.CircleGeometry(R,n),[.03,.031,.034],0,x+s*h*.35,y,z,0,s*q,0);
 solid(new T.TorusGeometry(R*.985,r*.03,fineW?8:4,n),METAL,3,x+s*h*.92,y,z,0,s*q,0);
 const spokes=kind==='van'||kind==='bus'?8:kind==='jeep'?6:kind==='yellow'?10:5,shape=new T.Shape(),w=spokes>7?.075:spokes===6?.15:.19;shape.moveTo(-r*w*.62,r*.1);shape.lineTo(-r*w*.5,R*.97);shape.lineTo(r*w*.5,R*.97);shape.lineTo(r*w*.62,r*.1);shape.closePath();
 if(kind==='cross'){const D_=[.05,.053,.058],h=new T.Shape(),m=new T.Matrix4();h.moveTo(-r*.05,r*.12);h.quadraticCurveTo(-r*.02,R*.5,r*.16,R*.97);h.lineTo(r*.30,R*.93);h.quadraticCurveTo(r*.13,R*.5,r*.07,r*.12);h.closePath();const G=fineW?new T.ExtrudeGeometry(h,{depth:.018,bevelEnabled:true,bevelSize:.005,bevelThickness:.007,bevelSegments:1,curveSegments:6}):new T.ShapeGeometry(h,3);
  for(let k=0;k<9;k++)solid(G.clone().applyMatrix4(m.makeRotationZ(k*Math.PI*2/9)),D_,3,x+s*.115*(fineW?.62:.8),y,z,0,s*q,0);solid(new T.CylinderGeometry(r*.13,r*.16,.03,fineW?20:10),METAL,3,x+s*.115*.88,y,z,0,0,-s*q);if(fineW)solid(new T.CylinderGeometry(R*.66,R*.66,.012,28),[.34,.34,.35],3,x+s*.115*.3,y,z,0,0,-s*q);return}
 const blade=fineW?new T.ExtrudeGeometry(shape,{depth:.016,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:1}):new T.ShapeGeometry(shape),g=new T.Matrix4();
 const c=kind==='yellow'?[.1,.105,.11]:METAL;for(let k=0;k<spokes;k++){const b=blade.clone().applyMatrix4(g.makeRotationZ(k/spokes*Math.PI*2));solid(b,c,3,x+s*h*(fineW?.62:.8),y,z,0,s*q,0)}
 solid(new T.CylinderGeometry(r*.15,r*.17,.03,fineW?20:10),c,3,x+s*h*.86,y,z,0,0,-s*q);if(fineW)solid(new T.CylinderGeometry(R*.62,R*.62,.012,24),[.3,.3,.31],3,x+s*h*.4,y,z,0,0,-s*q);
}
function wheel(kind,s,r=K[kind].r){const pos=[],nor=[],col=[],fin=[],tri=[];wheelInto((g,c,f,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=g.clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1))),P=q.attributes.position,N=q.attributes.normal,b=pos.length/3;for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));col.push(...c);fin.push(f)}const I=q.index?q.index.array:Array.from({length:P.count},(_,i)=>i);for(const i of I)tri.push(b+i)},s,0,0,0,r,K[kind].wheels||K[kind].look||kind,true);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('fin',new T.Float32BufferAttribute(fin,1));g.setIndex(tri);return g}
/* one material for all of it, with a small painted sky to reflect */
let mat=null;
function material(){if(mat)return mat;
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),a=g.createLinearGradient(0,0,0,256);for(const [t,k] of [[0,'#6f9fdc'],[.3,'#a9c9ee'],[.44,'#eef4fb'],[.495,'#ffffff'],[.505,'#5c6358'],[.62,'#6d6b62'],[1,'#33332f']])a.addColorStop(t,k);g.fillStyle=a;g.fillRect(0,0,512,256);g.fillStyle='#4a5a45';for(let i=0;i<60;i++){const w=6+i*37%26,h=3+i*53%13;g.fillRect(i*8.6,128-h,w,h)}g.fillStyle='#ffffffc0';for(let i=0;i<9;i++){g.beginPath();g.ellipse(i*61+20,58+i*29%34,34,6,0,0,7);g.fill()}
 const env=new T.CanvasTexture(c);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;
 mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0,envMap:env,envMapIntensity:1.25});
 mat.onBeforeCompile=s=>{s.vertexShader='attribute float fin;varying float vFin;\n'+s.vertexShader.replace('#include <color_vertex>','vFin=fin;vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(fin>.5&&fin<1.5)vColor*=instanceColor.xyz;\n#endif');
  s.fragmentShader='varying float vFin;\n'+s.fragmentShader.replace('lie*cling*out1','lie*cling*out1*step(.5,vFin)*step(vFin,1.5)').replace('#include <roughnessmap_fragment>','int fk=int(vFin+.5);float roughnessFactor=fk==0?.78:fk==1?(vFin>1.15?.46:.13):fk==2?.06:fk==3?.24:fk==5?.03:.3;').replace('#include <metalnessmap_fragment>','float metalnessFactor=fk==1?(vFin>1.15?.12:.28):fk==3?.9:fk==5?1.:fk==2?.35:0.;').replace('#include <emissivemap_fragment>','if(fk==4)totalEmissiveRadiance+=diffuseColor.rgb*.55;')};
 mat.customProgramCacheKey=()=>'bratva-cars2';return mat}
const cache={};
const parked=k=>cache[k]??=build(k,{fine:1,step:.34,archs:7,wheels:true}),full=(k,lite)=>cache['+'+k]??=build(k,lite?{open:true,fine:2,step:.11,archs:14}:{open:true,fine:3,step:.085,archs:18}),glass=(k,lite)=>full(k,lite).userData.glass;
let pane=null,tint=null;const glassMat=k=>k&&K[k]?.dark?tint??=(()=>{const m=glassMat().clone();m.opacity=.72;m.color.set('#0c1013');return m})():pane??=new T.MeshStandardMaterial({color:'#16252c',roughness:.04,metalness:.2,envMap:material().envMap,envMapIntensity:1.1,transparent:true,opacity:.3,depthWrite:false});
// side outline for the garage pictures
const outline=k=>{const D=K[k],Z=(S,f)=>Array.from({length:25},(_,i)=>{const z=S[0][0]+(S.at(-1)[0]-S[0][0])*i/24;return [z,f(z)]});return{body:[...Z(D.hull,z=>track(D.hull,z)[3]),...Z(D.hull,z=>track(D.hull,z)[2]).reverse()],cab:Z(D.cab,z=>track(D.cab,z)[1]).concat([[D.cab.at(-1)[0],track(D.hull,D.cab.at(-1)[0])[3]],[D.cab[0][0],track(D.hull,D.cab[0][0])[3]]]),win:D.win,D}};
return{K,SEAT,forget:k=>{delete cache[k];delete cache['+'+k]},dashOf,seatOf,roomOf,hand,build,parked,full,glass,glassMat,wheel,material,outline,track};
})();
