// Transport for the online game. Knows nothing about the game itself.
// Players find each other through Firebase Realtime Database; the fast traffic goes phone to phone (WebRTC),
// and falls back to the database where a direct connection is impossible.
// Tables: rooms/{room}/p/{id} who is here, s/{id} last state, m/{to}/{…} letters, f/{to}/{from} fast letters (only the last one counts).
const NET_CONFIG=window.NET_CONFIG||{apiKey:'AIzaSyB0uUqyPnJM-cCELT-6eW8Ed59zCjOyf2E',authDomain:'bratva-zaokski.firebaseapp.com',projectId:'bratva-zaokski',
 databaseURL:'https://bratva-zaokski-default-rtdb.europe-west1.firebasedatabase.app',appId:'1:543556609502:web:eb7b3c411edbd6b515a94f'};
const NET_MAX=10;
const netScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Нет связи с сервером'));document.head.append(s)});
let netApp=null;
async function netLogin(){
 if(!window.firebase?.database)for(const f of ['firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js'])await netScript((window.NET_LIB||'')+f);
 netApp??=firebase.initializeApp(NET_CONFIG,'bratva');
 if(NET_CONFIG.test)return 'test'+Math.random().toString(36).slice(2,12);
 const known=await window.regUser?.();if(known)return known.uid;
 const user=netApp.auth().currentUser||(await new Promise(r=>{const off=netApp.auth().onAuthStateChanged(u=>{off();r(u)})}))||(await netApp.auth().signInAnonymously()).user;
 return user.uid;
}
// on: {join(id,info), change(id,info), leave(id), state(id,value), message(id,value), fast(id,value), online(bool)}
async function netOpen(room,info,on){
 const timeout=new Promise((_,no)=>setTimeout(()=>no(Error('Сервер не ответил')),20000));
 const uid=await Promise.race([netLogin(),timeout]);
 const id=uid+'_'+Math.random().toString(36).slice(2,7),db=netApp.database(),base=db.ref('rooms/'+room),stamp=firebase.database.ServerValue.TIMESTAMP;
 const here=await Promise.race([base.child('p').once('value'),timeout]);
 if(here.numChildren()>=NET_MAX)throw Object.assign(Error('В этой комнате уже '+NET_MAX+' игроков'),{full:true});
 if(!NET_CONFIG.test)db.ref('.info/serverTimeOffset').once('value',v=>window.SUBBOTA?.clock(+v.val()));   // the app has no site to ask the hour from
 const peers=new Map(),offs=[];let closed=false,lastState=0,stateText='',slow=null;
 const listen=(ref,event,fn)=>{ref.on(event,fn);offs.push(()=>ref.off(event,fn))};
 const parse=text=>{try{return JSON.parse(text)}catch{return null}};
 const mine={p:base.child('p/'+id),s:base.child('s/'+id),m:base.child('m/'+id),f:base.child('f/'+id)};
 const letter=(to,value)=>base.child('m/'+to).push({f:id,d:JSON.stringify(value)}).catch(()=>{});

 // ---- direct connections ----
 function link(peer){
  if(typeof RTCPeerConnection==='undefined'||window.NET_RELAY)return;
  const pc=peer.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}),first=id<peer.id;peer.ice=[];
  const wire=ch=>{if(ch.label==='u')peer.quick=ch;else peer.sure=ch;ch.onmessage=e=>{const v=parse(e.data);if(!v||closed)return;if(v.k===0)on.state(peer.id,v.v);else if(v.k===1)on.fast(peer.id,v.v);else on.message(peer.id,v.v)}};
  const ears=r=>on.voice?.(peer.id,r);if(first){const tr=pc.addTransceiver('audio',{direction:'sendrecv'});peer.voice=tr.sender;if(peer.say)tr.sender.replaceTrack(peer.say).catch(()=>{});ears(tr.receiver);wire(pc.createDataChannel('u',{ordered:false,maxRetransmits:0}));wire(pc.createDataChannel('r'))}else pc.ondatachannel=e=>wire(e.channel);
  pc.onicecandidate=e=>{if(e.candidate)letter(peer.id,{_:'ice',c:e.candidate.toJSON()})};
  pc.onconnectionstatechange=()=>{if(pc.connectionState!=='failed'||closed||peers.get(peer.id)!==peer)return;pc.close();peer.quick=peer.sure=null;if(first&&(peer.tries=(peer.tries||0)+1)<4)setTimeout(()=>{if(peers.get(peer.id)===peer&&!closed){letter(peer.id,{_:'again'});link(peer)}},1500*peer.tries)};
  if(first)(async()=>{await pc.setLocalDescription(await pc.createOffer());letter(peer.id,{_:'sdp',d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})})().catch(()=>{});
 }
 async function signal(peer,v){
  if(v._==='again'){peer.pc?.close();peer.quick=peer.sure=null;link(peer);return}
  if(!peer.pc)link(peer);const pc=peer.pc;if(!pc)return;
  if(v._==='sdp'){
   await pc.setRemoteDescription(v.d);
   if(v.d.type==='offer'){const tr=pc.getTransceivers().find(q=>q.receiver.track?.kind==='audio');if(tr){tr.direction='sendrecv';peer.voice=tr.sender;if(peer.say)tr.sender.replaceTrack(peer.say).catch(()=>{});on.voice?.(peer.id,tr.receiver)}await pc.setLocalDescription(await pc.createAnswer());letter(peer.id,{_:'sdp',d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})}
   for(const c of peer.ice.splice(0))await pc.addIceCandidate(c).catch(()=>{});
  }else if(v._==='ice'){if(pc.remoteDescription)await pc.addIceCandidate(v.c).catch(()=>{});else peer.ice.push(v.c)}
 }
 const direct=ch=>ch?.readyState==='open'&&ch.bufferedAmount<60000;
 function addPeer(snap){
  const other=snap.key;if(other===id||closed)return;
  const value=snap.val();if(!value||typeof value.n!=='string')return;
  let peer=peers.get(other);if(peer){on.change(other,value);return}
  if(peers.size>=NET_MAX+2)return;
  peer={id:other,since:Date.now()};peers.set(other,peer);on.join(other,value);
  if(id<other)link(peer);
 }
 function dropPeer(other){const peer=peers.get(other);if(!peer)return;peers.delete(other);peer.pc?.close();on.leave(other)}

 // ---- presence: put back after every reconnect ----
 listen(db.ref('.info/connected'),'value',s=>{
  const up=!!s.val();on.online(up);if(!up||closed)return;
  for(const k of ['p','s','m','f'])mine[k].onDisconnect().remove();
  mine.p.set({...info,t:stamp}).catch(e=>on.error?.(e));stateText='';
 });
 listen(base.child('p'),'child_added',addPeer);listen(base.child('p'),'child_changed',addPeer);listen(base.child('p'),'child_removed',s=>dropPeer(s.key));
 const slowState=s=>{const peer=peers.get(s.key);if(peer&&!direct(peer.quick)){const v=parse(s.val());if(v)on.state(s.key,v)}};
 listen(base.child('s'),'child_added',slowState);listen(base.child('s'),'child_changed',slowState);
 listen(mine.m,'child_added',s=>{
  const v=s.val();s.ref.remove().catch(()=>{});const peer=peers.get(v?.f),d=parse(v?.d);if(!d)return;
  if(!peer){if(d._)return;setTimeout(()=>{if(peers.has(v.f))on.message(v.f,d)},900);return}   // the letter came before its sender's name
  if(d._)signal(peer,d).catch(()=>{});else on.message(v.f,d)});
 const slowFast=s=>{const v=parse(s.val());if(v&&peers.has(s.key))on.fast(s.key,v)};
 listen(mine.f,'child_added',slowFast);listen(mine.f,'child_changed',slowFast);

 return {id,room,found:here.numChildren(),get size(){return peers.size},
  // my voice for one player only; null takes it back
  voiceTo(to,track){const p=peers.get(to);if(!p)return;p.say=track;p.voice?.replaceTrack(track).catch(()=>{})},
  // my state for everyone: directly where possible, through the database for the rest
  state(value,force){
   let far=false;const text=JSON.stringify({k:0,v:value});
   for(const p of peers.values())if(direct(p.quick))p.quick.send(text);else far=true;
   const now=Date.now();if(!far||!force&&now-lastState<160)return;
   const line=JSON.stringify(value);if(line===stateText)return;stateText=line;lastState=now;mine.s.set(line).catch(()=>{})},
  // must arrive, in order
  send(to,value){const p=peers.get(to);if(!p)return;if(direct(p.sure))p.sure.send(JSON.stringify({k:2,v:value}));else letter(to,value)},
  // only the latest matters
  fast(to,value){const p=peers.get(to);if(!p)return;if(direct(p.quick)){p.quick.send(JSON.stringify({k:1,v:value}));return}
   const now=Date.now();if(now-(p.lastFast||0)<75)return;p.lastFast=now;base.child('f/'+to+'/'+id).set(JSON.stringify(value)).catch(()=>{})},
  isDirect:to=>!!direct(peers.get(to)?.quick),
  info(patch){Object.assign(info,patch);mine.p.update(patch).catch(()=>{})},
  close(){if(closed)return;closed=true;offs.forEach(f=>f());for(const p of peers.values())p.pc?.close();peers.clear();for(const k of ['p','s','m','f']){mine[k].onDisconnect().cancel();mine[k].remove().catch(()=>{})}}};
}

// While somebody types in the chat, the game must not see the keys. This file loads before the game, so it is asked first.
for(const n of ['keydown','keyup','keypress'])addEventListener(n,e=>{if(e.target?.id==='sayText'||e.target?.id==='talkText'){e.stopImmediatePropagation();if(n==='keydown')window.sayKey?.(e)}},true);
