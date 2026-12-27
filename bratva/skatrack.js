/* ---------- horse races: the tracks of the estates. Loaded before the world is built, so the trees, the rails and the map know them ---------- */
// Points in metres east/north of the estate, a closed line. The racecourse of Polenovo is described by POL.lap.
const SKA_DEFS=[
 {id:'turf',land:'pol',t:'Ипподром',place:'Поленово',laps:2},
 {id:'park',land:'pol',t:'Вокруг парка',place:'Поленово',laps:1,p:[[2,-122],[-2,-165],[3,-215],[18,-258],[-12,-300],[-60,-322],[-115,-300],[-180,-258],[-245,-200],[-288,-145],[-288,-90],[-250,-45],[-205,-8],[-150,-2],[-105,-24],[-92,-62],[-78,-88],[-40,-92],[-14,-98]]},
 {id:'sad',land:'yas',t:'Яблоневый сад',place:'Ясная Поляна',laps:1,p:[[95,300],[165,350],[235,352],[330,300],[430,240],[480,190],[465,110],[390,55],[305,15],[265,60],[205,130],[140,215]]}];
// a smooth line through the points of a closed loop
const skaRound=(p,n=10)=>p.flatMap((b,i)=>{const a=p.at(i-1),c=p[(i+1)%p.length],d=p[(i+2)%p.length];return Array.from({length:n},(_,k)=>{const t=k/n;return[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))})});
for(const d of SKA_DEFS){const L=LAND.list.find(l=>l.id===d.land);if(!L){d.off=true;continue}d.L=L;if(!d.p)continue;
 d.line=skaRound(d.p);const near=new Map(),C=12,xs=d.line.map(q=>q[0]),ys=d.line.map(q=>q[1]),box=[Math.min(...xs)-C,Math.max(...xs)+C,Math.min(...ys)-C,Math.max(...ys)+C];
 for(const q of d.line)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(Math.floor(q[0]/C)+i)*4096+Math.floor(q[1]/C)+j;(near.get(k)||near.set(k,[]).get(k)).push(q)}
 const by=(e,n,r)=>e>box[0]&&e<box[1]&&n>box[2]&&n<box[3]&&(near.get(Math.floor(e/C)*4096+Math.floor(n/C))||[]).some(q=>Math.hypot(q[0]-e,q[1]-n)<r),clear=L.clear,open=L.open;
 L.clear=(e,n)=>by(e,n,9)||!!clear?.(e,n);L.open=(e,n)=>by(e,n,6)||!!open?.(e,n);
 L.roads.push({w:5,kind:'path',name:'Скаковая дорожка',p:[...d.line,d.line[0]]})}
{const sign='M-7 6V-4l3-3 1.500 2L3-2l3 2v3H4L2.500 1-2 0v6M-3-4v.5',add=(land,id,title,hint,e,n)=>{const L=LAND.list.find(l=>l.id===land);if(!L)return;(L.marks||=[]).push([id,title,hint,e,n]);LAND.signs[id]=sign};
 add('pol','pol-ska','Скачки вокруг парка','Старт у конюшни.',2,-122);add('yas','yas-ska','Скачки в саду','Старт у яблоневого сада.',95,300)}
