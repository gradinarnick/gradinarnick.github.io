/* The canteen in the building of McNeilus: one frame for the walls, the floor and the figures. The hall stands apart (x < -2600), one gets there through a door.
   u goes right, v goes towards the entrance, in metres from the middle of the hall. */
const STOL=(()=>{const X=-2960,Z=-88,W=20,D=13.4,H=3.3,DOOR=[44.2,-86.6];
 const M={X,Z,W,D,H,DOOR,at:(u,v)=>[X+u,Z+v],to:(x,z)=>[x-X,z-Z],has:x=>Math.abs(x-X)<40,
  where:(x,z)=>Math.abs(x-X)<40&&Math.abs(x-X)<W/2-.05&&Math.abs(z-Z)<D/2-.05?'stol':'',
  cash:[7.4,-3.3],exit:[0,5.6],tables:[],chairs:[],solids:[]};   // solids: [u, v, width, depth, height]
 const box=(u,v,w,d,h)=>M.solids.push([u,v,w,d,h]);
 for(const k of [-1,1]){box(k*(W/2+.1),0,.3,D+.6,9);box(0,k*(D/2+.1),W+.6,.3,9)}
 box(-1.6,-4.35,15.2,.9,1.1);box(7.4,-4.3,1.7,.9,1.2);box(9.35,4.9,.9,2,1.9);   // the counter, the till, the shelf for used dishes
 for(const u of [-8,-4.7,4.7,8])for(const v of [-1.1,1.6,4.3]){if(u===8&&v===4.3)continue;M.tables.push([u,v]);box(u,v,1.5,.74,.78);for(const s of [-1,1])for(const a of [-.38,.38])M.chairs.push([u+a,v+s*.66,s])}
 return M})();
