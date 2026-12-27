// The McNeilus block across the lane: the students' house, the canteen and the church under one roof.
// Drawn after the satellite picture and the street panoramas: a street wing with thirteen bays, an eight-sided church with a turret,
// a wing to the east. Sizes in metres were taken from the pictures; nothing of the pictures themselves is used.
// MCN.door is the porch of the students' house, MCN.stol the bicycle arch under the church stairs, MCN.hall the southern door.
const MCN={door:[48.4,-82.1],stol:[45.4,-93.8],hall:[57,-32.4],
 own:p=>p[0][0]===145&&p[0][1]===-232};   // the outline of this very house in the map data: it stood behind it a second time
function mcneilBuild(v){
const {T,mat,tex,put,box,mesh,solid,face,roofOn,surfaced,extrude,lathe,lampPost,geo,mats}=v,{unit,plane,half,disc,cyl,cone8,barrel,prism}=geo,{white,silver,seam,glass,concrete,dark,iron}=mats;
const PI=Math.PI,{rand}=v,crim=surfaced(256,(g,w)=>{g.fillStyle='#87343c';g.fillRect(0,0,w,w);for(let i=0;i<1500;i++){g.fillStyle=rand()<.5?'#ffd8d00c':'#2a000810';g.fillRect(rand()*w,rand()*w,2+rand()*5,2+rand()*5)}for(let i=0;i<12;i++){g.fillStyle='#2a060e0d';g.fillRect(rand()*w,0,3+rand()*12,w)}},6,{roughness:.92}),
 stone=surfaced(256,(g,w)=>{g.fillStyle='#b9b09c';g.fillRect(0,0,w,w);for(let i=0;i<3600;i++){g.fillStyle=['#8f877699','#d3cbb8aa','#a39a86','#7d766777'][rand()*4|0];g.fillRect(rand()*w,rand()*w,1+rand()*3,1+rand()*2)}g.fillStyle='#6f695c';g.fillRect(0,0,2,w)},3),
 tar=mat('#3d4046',{roughness:.85}),blue=mat('#7f9aa8',{metalness:.45,roughness:.42}),oak=mat('#6b3a26',{roughness:.6}),pipe=mat('#5e1626'),milk=mat('#b9b6a4',{roughness:.3}),plum=mat('#6b1a30',{roughness:.9}),rail=mat('#4f4a4a');
const oct=new T.CylinderGeometry(.5,.5,1,8).toNonIndexed();oct.computeVertexNormals();
const crow=extrude([[-.5,0],[.5,0],[.5,.26],[.38,.26],[.38,.5],[.255,.5],[.255,.74],[.12,.74],[.12,1],[-.12,1],[-.12,.74],[-.255,.74],[-.255,.5],[-.38,.5],[-.38,.26],[-.5,.26]]),
 peak=extrude([[-.5,0],[.5,0],[.5,.16],[.36,.16],[.36,.42],[0,1],[-.36,.42],[-.36,.16],[-.5,.16]]),tri=extrude([[-.5,0],[.5,0],[0,1]]),
 ends=(()=>{const h=[[8.2,0],[8.2,1.2],[7.4,1.2],[7.4,2.2],[6.6,2.2],[6.6,3.2],[5.9,3.2],[5.9,4.7],[3.3,4.9],[3.3,5.3]];return extrude([...h,[0,6.6],...h.map(([x,y])=>[-x,y]).reverse()])})(),
 crest=extrude([[-.5,0],[.5,0],[.5,.2],[.36,.3],[.27,.55],[.17,.62],[.13,.84],[.07,.96],[0,1],[-.07,.96],[-.13,.84],[-.17,.62],[-.27,.55],[-.36,.3],[-.5,.2]]);
const rose=mat('white',{map:tex(256,256,g=>{g.fillStyle='#39474f';g.fillRect(0,0,256,256);g.translate(128,128);g.strokeStyle='#dfe3e2';g.lineWidth=5;const O=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.stroke()};O(0,0,124);O(0,0,34);O(0,0,14);for(let i=0;i<12;i++){const a=i*PI/6;O(Math.sin(a)*56,Math.cos(a)*56,19);O(Math.sin(a+.26)*98,Math.cos(a+.26)*98,23)}}),roughness:.4});
// a wall seen from the street: x to the right, y up, z out of the wall
function wall(ox,oz,ry){const f=face(ox,oz,ry),w={...f,
 pane(m,x,y,z,a,h){f.put(plane,m,x,y+h/2,z,a,h,1)},
 dome(m,x,y,z,a,h){f.put(plane,m,x,y+(h-a/2)/2,z,a,h-a/2,1);f.put(half,m,x,y+h-a/2,z,a,a,1)},
 win(x,y,a,h,n=1){f.box(white,x,y+h/2,.03,a+.18,h+.18,.08);w.pane(glass,x,y,.08,a,h);for(let i=1;i<=n;i++)f.box(white,x-a/2+a*i/(n+1),y+h/2,.09,.07,h,.03);if(h>1.5)f.box(white,x,y+h*.72,.09,a,.05,.03);f.box(white,x,y-.1,.1,a+.3,.08,.2)},
 awin(x,y,a,h,z=0,n=0){w.dome(white,x,y-.06,z+.04,a+.26,h+.2);w.dome(glass,x,y,z+.07,a,h);f.box(white,x,y+h/2,z+.08,.06,h,.03);f.box(white,x,y+h-a/2,z+.08,a,.06,.03);for(let i=1;i<=n;i++)f.box(white,x,y+(h-a/2)*i/(n+1),z+.08,a,.06,.03);f.box(white,x,y-.09,z+.1,a+.3,.08,.18)},
 // a flat white band round a tall niche, open below
 arch(x,y,a,h,t=.22,z=0){w.dome(white,x,y,z+.045,a+t*2,h+t);w.dome(crim,x,y-.01,z+.062,a,h)},
 ring(x,y,r,z=0){f.put(disc,white,x,y,z+.07,r*2.5,r*2.5,1);f.put(disc,crim,x,y,z+.09,r*1.9,r*1.9,1)},
 square(x,y,s,z=0){f.box(white,x,y,z+.06,s,s,.1);f.box(crim,x,y,z+.075,s*.5,s*.5,.1)},
 shape(g,x,y,a,h,z=0,d=.5){f.put(g,white,x,y,z-d-.03,a+.36,h+.2,d+.06);f.put(g,crim,x,y,z-d,a,h,d+.1)},
 // the attic window: a red box in the roof with a waved lid
 attic(x,y,a=2,h=1.75){f.box(crim,x,y+h/2,-1.1,a,h,2.3);f.put(barrel,white,x,y+h-.1,-1.05,a+.1,.8,2.5);f.put(barrel,tar,x,y+h-.02,-1.02,a+.34,.86,2.62);f.box(tar,x,y+h-.02,-1.02,a+.5,.07,2.62);w.awin(x,y+.22,a*.52,h*.82,.06)},
 pipe(x,h){f.put(cyl,pipe,x,h/2,.14,.13,h,.13)}};return w}

/* ---------- the street wing: 48 metres, a tower with a pointed top at the church, nine bays, a stepped bay, four more ---------- */
const X0=52,X1=68,Z0=-84,Z1=-36,H=12.1,PL=2.05;
box(crim,60,H/2,(Z0+Z1)/2-1,16,H,50);box(stone,60,PL/2,-59.97,16.12,PL,48.06);solid(X0,X1,Z0-1,Z1);roofOn(X0-.2,X1+.2,Z0-1,Z1-.3,H,5.1,'z',tar);
for(const x of [X0-.45,X1+.45])box(tar,x,H+.05,-60.4,1.1,.16,48.2);
{const f=wall(X0,0,-PI/2);   // here x is the world's z
 const bay=(z,thin)=>{const a=thin?.85:1.75;f.arch(z,3,thin?1.65:2.02,6.4);f.win(z,3.35,a,1.75,thin?0:1);f.win(z,6.5,a,1.75,thin?0:1);f.win(z,9.95,1.4,1.25);f.win(z,.5,1.3,1.05);f.attic(z,H+.12)};
 for(let i=0;i<9;i++)bay(-78.4+i*2.89,i>6);for(let i=0;i<4;i++)bay(-46+i*2.77,0);
 for(const z of [-71.2,-54.35,-36.25])f.pipe(z,H);
 // the stepped bay with a loggia over a flat annexe
 f.box(crim,-50.7,H/2+1.3,-.2,6.1,H+2.6,.7);f.shape(crow,-50.7,H+2.3,6.3,4.3,.16,.7);f.ring(-50.7,H+3.6,.62,.2);for(const k of [-1,0,1])f.awin(-50.7+k*1.55,H+.15,1.05,1.75,.16);
 for(const k of [-1,1]){f.dome(white,-50.7+k*1.35,8.4,.2,2.5,3);f.dome(dark,-50.7+k*1.35,8.4,.22,2.05,2.78)}
 f.box(crim,-50.7,4.7,1,6.9,9.4,2);f.box(stone,-50.7,PL/2,1.03,7,PL,2.08);f.box(tar,-50.7,9.45,1.1,7.7,.16,2.9,0);f.box(white,-50.7,9.3,1.05,7.4,.14,2.6);solid(X0-2,X0,-54.2,-47.2);
 const a=wall(X0-2,0,-PI/2);for(const k of [-1,1]){const z=-50.7+k*1.55;a.win(z,7.3,1.6,1.25);a.dome(white,z,2.75,.05,2.15,3.1);a.dome(crim,z,2.7,.062,1.75,2.86);a.awin(z,3.4,1.35,1.85,.05,1);for(let i=-2;i<=2;i++)a.box(iron,z+i*.24,4.2,.16,.025,1.5,.03);a.box(iron,z,4,.16,1.3,.025,.03);a.box(white,z,3.02,.1,1.5,.2,.14);a.box(white,z,2.86,.1,.7,.2,.12);a.win(z,.5,1.4,1.05);a.square(z+k*-.62,6.25,.34)}a.square(-50.7,6.3,.85);
 // the tower and the porch of the students' house
 f.box(crim,-82.1,(H+2.6)/2,0,3.8,H+2.6,.7);f.shape(peak,-82.1,H+2.4,4.2,4.4,.4,.8);f.ring(-82.1,H+3.9,.58,.45);
 const t=wall(X0-.35,0,-PI/2);t.arch(-82.1,4.4,1.75,10.6);t.awin(-82.1,12,1.4,2.5,.05,1);t.win(-82.1,9.1,1.35,1.35);t.win(-82.1,5.9,1.35,1.35);
 t.dome(white,-82.1,.55,.06,2.55,3.7);t.dome(crim,-82.1,.55,.075,2.1,3.45);t.box(oak,-82.1,1.75,.1,1.5,2.4,.1);t.box(iron,-82.1,1.75,.16,.03,2.3,.03);for(const k of [-1,1])for(const y of [1.2,2.3])t.box(pipe,-82.1+k*.38,y,.155,.5,.8,.02);t.box(silver,-81.98,1.7,.2,.04,.34,.06);
 for(const k of [-1,1])t.box(white,-82.1+k*.88,4.15,.85,2.15,.1,2,-k*.56);t.put(tri,white,-82.1,3.62,1.7,3.3,1.05,.08);t.put(disc,white,-82.1,3.55,.12,.34,.34,1);
 for(let i=0;i<3;i++)t.box(concrete,-82.1,.1+i*.17,1.05-i*.3,3.6-i*.5,.18,2.3-i*.5);solid(X0-2.1,X0,-83.8,-80.4)}
// the side of the gardens: the same rows without the white bands
{const f=wall(X1,0,PI/2);for(let i=0;i<15;i++){const x=39+i*2.89;for(const [y,h] of [[3.35,1.7],[6.5,1.7],[9.95,1.25]])f.win(x,y,1.5,h);if(i%2)f.win(x,.5,1.2,1);f.attic(x,H+.12)}}

/* ---------- both ends: a wide stepped gable, one lit niche between blind ones ---------- */
function end(cx,cz,ry,w){const f=wall(cx,cz,ry),k=w/16.4;f.put(ends,white,0,H+.22,-.62,k*1.02,1,.6);f.put(ends,crim,0,H,-.6,k,1,.62);f.box(white,0,6.15,.05,w,.16,.1);
 for(const [x,y,h] of [[5.2,3,2.7],[-5.2,3,2.7],[3.75,6.2,6],[-3.75,6.2,6],[2.05,6.2,8.4],[-2.05,6.2,8.4]])f.arch(x,y,1.25,h);f.arch(0,2.6,1.4,13);for(const y of [3.3,6.5,9.7,12.9])f.win(0,y,1.2,1.55);return f}
{const f=end(60,Z1,0,16.4);f.box(white,-1,3,1.35,9.6,.22,2.8);f.box(tar,-1,3.13,1.35,9.7,.06,2.9);for(const x of [-5.4,-1,3.4])f.put(cyl,plum,x,1.45,2.5,.1,2.9,.1);f.box(oak,-3,1.12,.06,1.7,2.2,.12);f.box(white,-3,2.3,.06,2,.14,.14);for(const k of [-1,1])f.box(white,-3+k*.95,1.12,.06,.14,2.3,.14);f.win(1.6,.7,1.5,1.1);f.box(concrete,-1,.05,1.5,9.4,.1,3)}

/* ---------- the wing to the east: 31 metres ---------- */
const E0=69,E1=100.5,EN=-103.2,ES=-86.7,EC=(EN+ES)/2,EH=12.6;
box(crim,(E0+E1)/2,EH/2,EC,E1-E0,EH,ES-EN);box(stone,(E0+E1)/2+.6,1.15,EC,E1-E0-1,2.3,ES-EN+.12);solid(E0,E1,EN,ES);roofOn(E0-1,E1-.3,EN-.2,ES+.2,EH,4.6,'x',tar);for(const z of [EN-.45,ES+.45])box(tar,(E0+E1)/2,EH+.05,z,E1-E0,.16,1.1);
{const f=wall(69.5,EN,PI),u=x=>-x;   // u: metres from the church
 const tower=x=>{f.box(crim,u(x),(EH+2.8)/2,0,3.6,EH+2.8,.7);f.shape(peak,u(x),EH+2.6,4,4.1,.4,.8);f.ring(u(x),EH+4,.56,.45);const t=wall(69.5,EN-.35,PI);t.arch(u(x),2.6,1.7,12.1);t.awin(u(x),12,1.35,2.5,.05,1);t.win(u(x),8.9,1.35,1.4);t.win(u(x),5.6,1.35,1.3);t.win(u(x),.5,1.2,1);for(const k of [-1,1])t.box(white,u(x)+k*.62,5.05,.6,1.5,.09,1.4,-k*.5)};tower(2.2);tower(24.2);
 for(const x of [5.7,8.7,11.7,14.7,27.4,29.9]){f.arch(u(x),4.4,1.7,2.4);f.win(u(x),4.7,1.35,1.5);f.win(u(x),7.3,1.35,1.5);f.win(u(x),10.3,1.35,1.55);f.win(u(x),1,1.2,.95);f.attic(u(x),EH+.12)}
 for(const [a,b] of [[4.2,16.2],[26,31]])f.box(white,u((a+b)/2),7,.05,b-a,.16,.1);
 // the gallery behind two high arches
 const x=u(19.3);f.box(crim,x,(EH+2.4)/2,0,6.2,EH+2.4,.7);f.shape(crest,x,EH+2.2,6.5,2.7,.4,.8);for(const k of [-1,0,1])f.awin(x+k*1.65,13.3,1.1,1.75,.36);
 for(const k of [-1,1]){f.dome(white,x+k*1.45,3.6,.4,2.95,8.9);f.dome(dark,x+k*1.45,3.6,.42,2.5,8.68);f.box(glass,x+k*1.45,9.6,.43,1.6,1.7,.02);f.box(white,x+k*1.45,7.6,.5,2.5,.12,.2);for(let i=-4;i<=4;i++)f.box(white,x+k*1.45+i*.28,8.05,.52,.06,.8,.06);f.box(white,x+k*1.45,8.5,.52,2.5,.1,.1);f.box(crim,x+k*1.45,6.6,.44,2.5,1.9,.06);const g=wall(69.5,EN-.47,PI);g.win(x+k*1.45,4.3,1.9,1.35)}f.put(cyl,white,x,9.4,.6,.36,3.6,.36);f.box(white,x,11.2,.6,.6,.2,.5);
 for(const x of [4.2,16,26.2])f.pipe(u(x),EH)}
{const f=wall(69.5,ES,0);for(let i=0;i<10;i++){const x=2.6+i*2.95;for(const [y,h] of [[3.9,1.6],[7.2,1.6],[10.3,1.4]])f.win(x,y,1.4,h);f.attic(x,EH+.12)}}
{const f=end(E1,EC,PI/2,16.5);f.put(prism,silver,-1,2.6,1.3,8.6,.7,2.8);f.box(stone,-1,1.2,1.3,8.2,2.4,2.4);f.box(oak,-2.4,1.1,2.55,1.1,2.1,.08);solid(E1,E1+2.6,EC-3.4,EC+5.4)}

/* ---------- the church: eight sides, stepped gables with a rose window to the four winds, a turret ---------- */
const CX=59.75,CZ=-93.75,R=9.75,CH=15.4,DI=2*R/Math.cos(PI/8);
for(const [m,y0,y1,d] of [[crim,0,CH,0],[stone,0,2.35,.12],[white,6.55,6.72,.14],[white,CH-.16,CH+.1,.42]])put(oct,m,CX,(y0+y1)/2,CZ,DI+d,y1-y0,DI+d,PI/8);
for(const [z,w] of [[5.6,8.1],[7,6.7],[8.4,5.3],[9.75,4]])solid(CX-w,CX+w,CZ-z,CZ+z);solid(CX-R,CX+R,CZ-4.1,CZ+4.1);
put(cone8,silver,CX,CH+1.9,CZ,DI+.2,3.6,DI+.2,PI/8);
for(let i=0;i<8;i++){const a=i*PI/4,f=wall(CX+Math.sin(a)*R,CZ+Math.cos(a)*R,a),seen=i!==0&&i!==2;
 if(i%2===0){f.put(prism,silver,0,CH,-R/2,R,5.4,7,PI/2);f.shape(crow,0,CH-.2,6.9,7.2,.12,.7);
  f.put(disc,white,0,CH+2.7,.25,4,4,1);f.put(disc,crim,0,CH+2.7,.27,3.3,3.3,1);f.put(disc,rose,0,CH+2.7,.29,2.6,2.6,1);for(const k of [-1,1])f.box(white,k*1.5,CH+3.35,.24,.09,6.2,.06,k*.46);f.box(white,0,CH+.62,.24,5.4,.09,.06)}
 else{f.put(prism,silver,0,CH,-3.4,7,2.9,4.1,PI/2);f.shape(tri,0,CH-.1,4.3,3.5,.12,.6);for(const k of [-1,1])f.box(white,k*.95,CH+1.35,.24,.08,2.9,.05,k*.55)}
 if(!seen)continue;
 const mid=i%2?(x)=>f.awin(x,13,1.15,2,0,0):(x)=>{f.win(x,13.35,1.25,1.5);for(const k of [-1,1])f.box(crim,x+k*.36,15.6,.08,.1,1.2,.12,k*.6)};for(const k of [-1,1]){mid(k*.95);f.win(k*2.55,13.4,.75,1.4,0);f.square(k*2.95,5.8,.95);f.win(k*1,3.4,1.3,1.5);f.win(k*1,.8,1.2,1)}
 f.arch(0,5.1,3.55,7.85,.24);for(const k of [-1,1])f.awin(k*.92,6.6,1.3,4.9,.06,3);f.ring(0,12.15,.5,.06);
 if(i%2)for(const k of [-1,1])f.pipe(k*3.85,CH)}
{const y=CH+2;put(oct,crim,CX,y+1.7,CZ,3.7,3.6,3.7,PI/8);for(const q of [y+.4,y+3.5])put(oct,white,CX,q,CZ,3.95,.16,3.95,PI/8);for(let i=0;i<8;i++){const a=i*PI/4;wall(CX+Math.sin(a)*1.71,CZ+Math.cos(a)*1.71,a).awin(0,y+1,.6,2)}
 const dome=lathe([[2.05,0],[1.85,.25],[1.72,.9],[1.5,1.6],[1.12,2.2],[.78,2.5],[.001,2.52]],8).toNonIndexed();dome.computeVertexNormals();put(dome,blue,CX,y+3.56,CZ,1,1,1,PI/8);put(oct,crim,CX,y+6.35,CZ,1.45,.7,1.45,PI/8);put(oct,blue,CX,y+6.75,CZ,1.8,.1,1.8,PI/8);put(cone8,blue,CX,y+8.1,CZ,1.6,2.7,1.6,PI/8);
 put(cyl,iron,CX,y+10,CZ,.07,2,.07);box(iron,CX,y+10.3,CZ,.07,.07,.9)}
// the glazed tent over the stairs of the church, the arch for bicycles in the middle
{const f=wall(X0-5,CZ,-PI/2),L=5.3,D=3,t=(a,b,m,z,w=.14,d=.1)=>f.box(m,(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(b[0]-a[0],b[1]-a[1])+.06,w,d,Math.atan2(b[1]-a[1],b[0]-a[0]));
 const top=x=>5.75-Math.abs(x)*.6,step=x=>x<1.75?3.55:x<2.75?3.1:x<3.75?2.6:2.1;
 for(const k of [-1,1])f.box(crim,k*(1.2+L)/2,1.05,-.15,L-1.2,2.1,.3);f.box(crim,0,2.55,-.15,2.44,1.1,.3);for(const k of [-1,1])for(const [a,b] of [[1.2,1.75],[1.75,2.75],[2.75,3.75]])f.box(crim,k*(a+b)/2,(2.1+step(a+.01))/2,-.15,b-a,step(a+.01)-2.1,.3);f.box(crim,0,3.3,-.15,2.44,.5,.3);
 for(const k of [-1,1]){for(const [a,b] of [[0,1.75],[1.75,2.75],[2.75,3.75],[3.75,L]]){const y=step(a+.01);f.box(white,k*(a+b)/2,y,.03,b-a+.1,.16,.12);const n=Math.ceil((b-a)/.85);for(let i=0;i<n;i++){const p=a+(b-a)*(i+.5)/n,h=top(p)-y;f.pane(milk,k*p,y,-.05,(b-a)/n,h);f.box(white,k*(a+(b-a)*i/n),y+h/2,.02,.07,h,.08);if(h>.8)f.box(white,k*p,y+h/2,.02,(b-a)/n,.06,.07)}}for(const [x,a,b] of [[1.75,3.1,3.55],[2.75,2.6,3.1],[3.75,2.1,2.6]])f.box(white,k*x,(a+b)/2,.03,.14,b-a,.12);
  t([0,5.95],[k*(L+.9),5.95-(L+.9)*.6],white,.14,.3,.1);f.put(unit,silver,k*(L+.9)/2,5.95-(L+.9)*.3,-D/2+.1,Math.hypot(L+.9,(L+.9)*.6),.1,D+.4,0,0,-k*Math.atan(.6));
  f.box(crim,k*(L-.15),1.05,-D/2,.3,2.1,D);f.pane(milk,0,0,-9,.01,.01);f.box(oak,k*(L+.03),1.1,-1.6,.06,2,1.2);f.box(white,k*1.2,1,.03,.14,2.05,.12)}
 f.box(white,0,2.05,.03,2.54,.14,.12);f.box(dark,0,1,-1.6,2.4,2,.05);f.box(concrete,0,.04,-.8,2.4,.08,1.6);f.box(concrete,0,.14,.02,L*2+.1,.28,.1);
 // plates without letters, as the lamps show them from the lane
 for(const [x,y,a,h,m] of [[-1.05,3.1,.9,.42,white],[1.05,3.1,.9,.42,white],[0,2.65,.6,.3,white],[-3,1.75,.55,.4,mat('#a58a4a',{metalness:.5,roughness:.4})],[3,1.75,.55,.4,mat('#a58a4a',{metalness:.5,roughness:.4})]])f.box(m,x,y,.04,a,h,.05);
 solid(X0-5,X0-1.9,CZ-L,CZ+L)}
/* ---------- the yard: a lamp row, a paved way to the porch, the long shed for cars at the northern side ---------- */
for(const z of [-101.5,-66,-40])lampPost(46.6,z);
box(mats.pave,48.6,.03,-82.1,5.2,.05,3.4);box(mats.pave,57,.03,-33.2,3,.05,3);box(mats.pave,46.2,.028,-93.8,1.7,.05,11);
{const a=51,b=84.6,z0=-113,z1=-108.4,c=(z0+z1)/2;put(prism,silver,(a+b)/2,2.75,c,b-a+.8,1.1,z1-z0+1);for(let i=0;i<=8;i++){const x=a+(b-a)*i/8;for(const z of [z0,z1]){box(plum,x,1.4,z,.14,2.8,.14);solid(x-.1,x+.1,z-.1,z+.1)}box(plum,x,2.75,c,.1,.1,z1-z0)}for(const z of [z0,z1])box(plum,(a+b)/2,2.72,z,b-a,.14,.12);
 for(let i=0;i<8;i++)if(i%3!==1){const x=a+(b-a)*(i+.5)/8;for(let j=0;j<9;j++)box(plum,x+(j-4)*.42,1.3,z1+(j%2)*.07,.42,2.45,.05);solid(x-2,x+2,z1-.1,z1+.15)}for(const x of [a,b])box(plum,x,1.3,c,.05,2.4,z1-z0);solid(a-.05,a+.05,z0,z1);solid(b-.05,b+.05,z0,z1)}
}
