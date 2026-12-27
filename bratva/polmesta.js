/* ---------- Polenovo by the map: level places under the houses, the arrival, viewpoints and signs ---------- */
if(typeof POL!=='undefined'){
// a house stands on a level place, so walls do not lean on the slope
if(typeof REL!=='undefined')for(const h of POL.houses)REL.flat(...POL.at(h[1],h[2]),Math.hypot(h[3],h[4])/2+3,14);
// cars arrive on the lane at the yard of the Big House, the next ones behind the first
POL.enter=[17,-69,2.37];
}
