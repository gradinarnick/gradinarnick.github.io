/* ---------- benches out of doors on which one can sit: the chair in the pond and the benches of the park «Маяк» ----------
   The chair stands in the water of the pond, brown, and looks towards Mc-Nilos. Sitting down: lavkistep.js. */
const LAVKI={H:.35,chair:[0,0],turn:0,list:[],near:false,
 place(conv){const c=LAVKI.chair=conv(366.5,130),m=conv(168,-210);LAVKI.turn=Math.atan2(m[0]-c[0],m[1]-c[1]);LAVKI.list=[[...c,LAVKI.turn,1.9]]},
 on:(x,z)=>Math.hypot(x-LAVKI.chair[0],z-LAVKI.chair[1])<.45,
 // a bench of the park: its middle and where it looks
 add(x,z,ry){for(const u of [-.45,.45])LAVKI.list.push([x+Math.cos(ry)*u,z-Math.sin(ry)*u,ry,1.25])}};
