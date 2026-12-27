/* More halls that stand apart like the canteen (x < -2600): the reading room, the hall of assemblies, the room of the students' association.
   All of them lie within 3200 metres, the net does not carry players farther.
   Every hall has the frame of STOL: u goes right, v goes towards the entrance, in metres from the middle. */
const HALLS=(()=>{
 const make=(id,name,X,W,D,H,DOOR,turn)=>{const Z=-88,R={id,name,X,Z,W,D,H,DOOR,turn,at:(u,v)=>[X+u,Z+v],to:(x,z)=>[x-X,z-Z],has:x=>Math.abs(x-X)<19.9,exit:[0,D/2-1.2],chairs:[],tables:[],solids:[]};   // chairs: [u, v, turn]
  R.box=(u,v,w,d,h)=>R.solids.push([u,v,w,d,h]);for(const k of [-1,1]){R.box(k*(W/2+.1),0,.3,D+.6,9);R.box(0,k*(D/2+.1),W+.6,.3,9)}return R};
 const lib=make('lib','Библиотека',-3060,20,14,3.6,[-30.5,-32],-Math.PI/2),meet=make('meet','Зал собраний',-3150,20,24,6,MCN.hall,0),club=make('club','Студенческая ассоциация',-2800,15,11.4,3.2,[6.2,-9.6],0);
 // the library: six double shelves, the desk, the reading tables
 lib.shelves=[-7.5,-4.5,-1.5,1.5,4.5,7.5];for(const u of lib.shelves)lib.box(u,-3.9,.74,4.4,2.3);lib.desk=[-6.1,3];lib.box(-7.6,3,1,3,1.1);
 for(const v of [.9,4.1])for(const u of [-2.6,3.6,7.2]){lib.tables.push([u,v]);lib.box(u,v,2.2,1,.8);for(const s of [-1,1])for(const a of [-.55,.55])lib.chairs.push([u+a,v+s*.85,s>0?Math.PI:0])}
 // the hall: a stage with steps, eight rows of armchairs with a passage
 meet.stage=-7.4;meet.box(0,-9.9,20,4.6,.6);for(let r=0;r<8;r++)for(const k of [-1,1])for(let n=0;n<8;n++)meet.chairs.push([k*(1.35+n*.74),-3.9+r*1.4,Math.PI]);
 // the room of the association: the counter and six round tables
 club.counter=[-3.2,-2.7];club.box(-3.2,-3.9,6.4,.8,1.15);club.box(5.4,-4.6,3.4,1,.8);
 [[-5.2,.4],[-1.6,.6],[2.2,-.6],[5.6,-1.2],[-4.4,3.6],[4.4,2.8]].forEach(([u,v],i)=>{club.tables.push([u,v]);club.box(u,v,.95,.95,.8);for(const a of [0,2.1,4.2])club.chairs.push([u+Math.sin(a+i)*.86,v+Math.cos(a+i)*.86,a+i+Math.PI])});
 // the students' house in the McNeilus block: downstairs the hall with the porter, the lads live on the second floor, the girls on the third
 const vest=make('vest','Общежитие',-2920,17,12,3.4,MCN.door,Math.PI/2);vest.desk=[-5.2,1.6];vest.stairs=[4.6,-1.4];vest.food=[-4.4,-5];vest.church=[-8,-2.4];
 vest.box(-6.1,1.6,.9,3,1.1);vest.box(4.6,-4.2,3.4,3.6,3);vest.box(7.75,2.9,.95,2.7,.8);vest.box(6.2,2.9,.6,1.1,.4);for(const a of [2.1,3.7])vest.chairs.push([7.55,a,-Math.PI/2]);for(const a of [-1.6,-.6,.4])vest.chairs.push([a,-5.3,0]);
 // a floor: a corridor along u; behind it the kitchen, one's own room, the laundry; in front the hall with the duty desk
 const floor=(id,name,X)=>{const dorm=make(id,name,X,24,16,3.2,MCN.door,Math.PI/2);dorm.up=1;dorm.walls=[[-10.32,-1.6,3.35,.16],[-4,-1.6,6.7,.16],[4,-1.6,6.7,.16],[10.32,-1.6,3.35,.16],[-4,-4.8,.16,6.4],[4,-4.8,.16,6.4],[-8,4.8,8,6.4],[8,4.8,8,6.4]];for(const [u,v,w,d] of dorm.walls)dorm.box(u,v,w,d,9);
 dorm.beds=[[-3.35,-6.7],[3.35,-6.7],[3.35,-3.9]];for(const [u,v] of dorm.beds)dorm.box(u,v,1,2.05,.6);dorm.desks=[[-3.5,-3.7]];dorm.box(-3.5,-3.7,.8,1.3,.8);dorm.box(-2.7,-1.95,1.5,.55,2.1);
 dorm.box(-2.75,4.6,.9,2.7,1.1);dorm.box(3.45,5.4,.9,2.7,.8);dorm.box(2.15,5.4,.6,1.1,.4);dorm.box(-8.7,-7.6,6.2,.8,1);dorm.box(-8,-4,2.8,1.2,.8);dorm.box(7,-7.6,2.8,.7,.9);dorm.box(10,-7.3,2,.9,.9);
 for(const s of [-1,1])for(const a of [-.9,0,.9])dorm.chairs.push([-8+a,-4+s*.95,s>0?Math.PI:0]);dorm.chairs.push([-2.8,-3.7,-Math.PI/2],[3.3,4.8,-Math.PI/2],[3.3,6,-Math.PI/2]);return dorm},dorm=floor('dorm','Общежитие, 2 этаж',-2880),dormg=floor('dormg','Общежитие, 3 этаж',-2840);
 // the flat of a married couple in the family house «Красный дом»; its door outside comes from the map (campus.north.redhouse)
 const home=make('home','Красный дом',-2720,15,11,2.9,[29.6,-38.6],0);home.walls=[[1.5,-3.25,.16,4.5],[1.85,-1,.7,.16],[5.5,-1,4,.16]];for(const [u,v,w,d] of home.walls)home.box(u,v,w,d,9);
 home.bed=[5.9,-3.95];home.box(5.9,-3.95,1.85,2.1,.6);home.box(2.45,-5.1,1.6,.6,2.1);home.box(-3.9,-5.1,5,.7,1);home.box(-6.95,-5.05,.8,.8,1.9);home.box(-3.6,-1.5,1.3,.9,.8);home.box(6.75,2,.95,2.5,.8);home.box(4.9,2,.65,1.2,.4);home.box(-7.05,2.9,.75,1.5,.8);home.box(-4.6,5.1,1.8,.45,2);
 home.chairs.push([-3.6,-.75,Math.PI],[-3.6,-2.25,0],[6.55,1.4,-Math.PI/2],[6.55,2.6,-Math.PI/2],[-6.3,2.9,-Math.PI/2]);
 // the picture gallery of the estate Polenovo: its door is the door of the exhibition hall there, the pictures are in gallery.js
 const pol=LAND.list.find(L=>L.id==='pol'),gal=make('gal','Картинная галерея',-3240,30,13,4.4,[0,0],0);gal.benches=[-6,6];for(const u of gal.benches){gal.box(u,-.4,2.4,.6,.5);for(const s of [-1,1])for(const a of [-.7,0,.7])gal.chairs.push([u+a,-.4+s*.12,s>0?0:Math.PI])}
 if(pol){const h=pol.houses.find(q=>q[0]==='Выставочный зал'),t=LAND.TURN+h[5],[x,z]=pol.at(h[1],h[2]),c=Math.cos(t),s=Math.sin(t);gal.DOOR=[x+.2*c+9.2*s,z-.2*s+9.2*c];gal.turn=t;const was=LAND.of;LAND.of=(x,z)=>gal.has(x)?pol:was(x,z)}   // inside one is still in Polenovo
 const list=[lib,meet,club,vest,dorm,dormg,home,gal],of=x=>x<-2600?list.find(R=>R.has(x))||null:null;
 return{lib,meet,club,vest,dorm,dormg,home,gal,list,of,any:x=>x<-2600&&x>-4000,   // farther west lie the estates (land.js)
 
  // which hall is at the point; '' in the wall and outside
  where:(x,z)=>{const R=of(x);return R?Math.abs(x-R.X)<R.W/2-.05&&Math.abs(z-R.Z)<R.D/2-.05?R.id:'':STOL.where(x,z)},door:x=>(of(x)||STOL).DOOR,height:x=>(of(x)||STOL).H,title:x=>of(x)?.name||'Столовая',
  solids:()=>list.flatMap(R=>R.solids.map(([u,v,w,d,h])=>[...R.at(u,v),w,d,0,h]))}})();
