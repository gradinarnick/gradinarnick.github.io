/* ---------- how many trees: as many as the satellite shows, not more ----------
   The list of town.js was taken from a map of crowns, where one garden bush and one branch of a big tree count the same.
   REDKO(list,road) keeps real trees: in a garden far from each other, in a wood closer, by a road only a few.
   list: [east, north, wood, radius]; road(e,n): metres to the edge of the nearest road. Returns what to plant: the same rows and a kind: 'wood', 'tree', 'low'. */
const REDKO=(list,road)=>{
 const C=12,key=(e,n)=>Math.floor(e/C)*8192+Math.floor(n/C),all=new Map(),kept=new Map(),put=(m,t)=>{const k=key(t[0],t[1]);(m.get(k)||m.set(k,[]).get(k)).push(t)},
  round=(m,e,n,r,f)=>{const q=Math.ceil(r/C),i=Math.floor(e/C),j=Math.floor(n/C);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++)for(const t of m.get((i+a)*8192+j+b)||[])if(Math.hypot(t[0]-e,t[1]-n)<r&&f(t)===false)return false;return true};
 for(const t of list)put(all,t);
 const rows=list.map(t=>{let c=0;round(all,t[0],t[1],24,()=>{c++});const d=road(t[0],t[1]);return[t[0],t[1],t[2],t[3],t[2]||c>11&&d>7?'wood':t[3]<2.3?'low':'tree',d]});
 // the big crowns first, so the small ones give way to them
 const order=rows.map((t,i)=>i).sort((a,b)=>rows[b][3]-rows[a][3]||a-b),out=[];
 for(const i of order){const t=rows[i],gap=t[4]==='wood'?8.5:t[4]==='low'?17:t[5]<9?26:18;if(!round(kept,t[0],t[1],gap,()=>false))continue;put(kept,t);out.push(t)}
 return out};
if(typeof module!=='undefined')module.exports=REDKO;
