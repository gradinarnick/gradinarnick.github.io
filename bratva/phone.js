// Phone support: own touch controls the player can arrange, forced landscape, settings,
// adaptive resolution, full screen, lost graphics context.
// Loaded before game.js; game.js calls phoneInit(context) once and phoneFrame(now) every frame.
const PHONE=matchMedia('(pointer:coarse)').matches;
const phoneStick={x:0,y:0,on:false,wheel:0};   // wheel: analogue steering, -1 left .. 1 right
let phoneFrame=()=>{},phonePaused=false,phoneLook=1;
const phoneView={w:innerWidth,h:innerHeight,turned:false};
const phoneCfg=(()=>{const d={view:'land',size:1,alpha:.6,look:1,left:false,buzz:1,music:.45,wheel:'keys',steer:1,engine:1,engineVol:1,camCar:2,camWalk:2,trail:1,power:'smooth',gfx:'auto',dock:0,dash:1,top:.9,topAlpha:.75,clock:'run',season:'summer',pos:{}};try{Object.assign(d,JSON.parse(localStorage.getItem('bratva-controls')||'{}'))}catch{}if(!d.v50){d.v50=1;d.power='smooth';d.engineVol=1}if(!d.v63){d.v63=1;d.wheel='keys'}if(typeof d.buzz!=='number')d.buzz=d.buzz?1:0;return d})();
const phoneSave=()=>{try{localStorage.setItem('bratva-controls',JSON.stringify({...phoneCfg,...window.NET?.solo}))}catch{}};   // the season of a room is not the season of his own game
// Short vibration for things that matter: never for steps, driving or holding a button. 0 off, 1 light, 2 strong.
const haptic=(()=>{const SHAPE={tap:[7],pick:[12],door:[16,40,12],bump:[24],crash:[45],hit:[14],hurt:[30],heavy:[22,30,38],good:[12,50,12,50,24],call:[40,60,40]},ORDER=['tap','pick','hit','door','bump','hurt','good','heavy','crash','call'];let until=0,rank=0;
 return kind=>{if(!phoneCfg.buzz||!navigator.vibrate||document.hidden)return;const n=performance.now(),r=ORDER.indexOf(kind);if(n<until&&r<=rank)return;const k=phoneCfg.buzz>1?1.7:1,p=SHAPE[kind].map((v,i)=>i%2?v:Math.round(v*k));until=n+p.reduce((a,b)=>a+b,0)+45;rank=r;try{navigator.vibrate(p)}catch{}}})();
let phoneFit=()=>{};
// How much work the phone does. 'cool': 30-40 pictures a second, a little softer and nearer; 'smooth': up to 60.
// Without a limit a 120 Hz screen makes the game draw 120 pictures a second, and the phone gets hot.
// Computers with graphics built into the processor get a lighter picture: fewer dots, simpler shadows, no reflections.
const GPU=PHONE?'':(()=>{try{const g=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'}),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));return n}catch{return''}})();
const GPU_NONE=/SwiftShader|Basic Render|llvmpipe|Software/i.test(GPU),gfxAsk=new URLSearchParams(location.search).get('gfx')||phoneCfg.gfx;
const LITE=!PHONE&&(gfxAsk==='fast'||gfxAsk!=='full'&&(GPU_NONE||/Intel(?!.*Arc)|Radeon\(TM\) (Vega \d+ )?Graphics|Radeon Vega|Mali|Adreno|GeForce (MX|GT |9\d\dM|8\d\dM)/i.test(GPU)));if(LITE)document.body.classList.add('lite');
const phoneCool=()=>PHONE&&phoneCfg.power!=='smooth',CHEAP=PHONE||LITE;
// The view comes nearer when the pictures are late (see pace below).
let viewNear=0,viewFew=0;   // viewFew: small things go out of the picture sooner, when neither fewer dots nor the haze has helped
const phoneFar=()=>{const a=(CHEAP?170:235)+LAND.vista*(CHEAP?130:265);return a+(80-a)*viewNear};
let phoneDrawn=0;const phoneTick=now=>{if(now-phoneDrawn<(phoneCool()?23:10.4))return false;phoneDrawn=now;return true};
if(PHONE){
 // The page is laid out for a virtual screen. With an upright phone and "always horizontal" the whole body is turned
 // by 90 degrees, so it also works on phones that cannot lock the orientation. Units and media queries follow it.
 for(const s of document.querySelectorAll('style'))s.textContent=s.textContent.replace(/url\([^)]*\)|(\d*\.?\d+)d?v([wh])\b/g,(m,n,a)=>a?`calc(var(--v${a})*${n})`:m);
 const media=[];for(const sheet of document.styleSheets){let rules=[];try{rules=sheet.cssRules}catch{}for(const r of rules)if(r.media)media.push([r,r.media.mediaText])}
 const test=(q,w,h)=>q.split(',').some(part=>(part.match(/\([^)]*\)/g)||[]).every(c=>{
  const [k,v]=c.slice(1,-1).split(':').map(s=>s.trim()),n=v?.includes('/')?v.split('/').reduce((a,b)=>a/b):parseFloat(v);
  return k==='max-width'?w<=n:k==='min-width'?w>=n:k==='max-height'?h<=n:k==='min-height'?h>=n:k==='max-aspect-ratio'?w/h<=n:k==='pointer'?v==='coarse':true}));
 let key='';
 phoneFit=()=>{
  const rw=innerWidth,rh=innerHeight,turned=phoneCfg.view==='land'&&rh>rw,w=turned?rh:rw,h=turned?rw:rh,now=w+'x'+h+turned;if(now===key)return;key=now;
  Object.assign(phoneView,{w,h,turned});
  const root=document.documentElement.style,b=document.body.style;root.setProperty('--vw',w/100+'px');root.setProperty('--vh',h/100+'px');
  b.position='absolute';b.left=b.top='0';b.width=w+'px';b.height=h+'px';b.transformOrigin='0 0';b.transform=turned?`translateX(${rw}px) rotate(90deg)`:'none';
  document.body.classList.toggle('upright',h>w);
  for(const [r,q] of media)r.media.mediaText=test(q,w,h)?'all':'not all';
  phoneView.changed?.();
 };
 phoneFit();for(const n of ['resize','orientationchange'])addEventListener(n,()=>{phoneFit();setTimeout(phoneFit,250)});
 // Pointer positions in the coordinates of the turned page.
 for(const n of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(n,e=>{if(!phoneView.turned)return;
  const x=e.clientY,y=innerWidth-e.clientX;Object.defineProperty(e,'clientX',{value:x});Object.defineProperty(e,'clientY',{value:y})},{capture:true});
}
function phoneInit({renderer,resize,keys,driving,riding,drift,tap,hold,redraw}){
 const $=id=>document.getElementById(id);
 // Resolution follows the real frame rate, on computers too.
 let pace=()=>{};
 if(renderer.isWebGLRenderer){
  // Sixty pictures a second is the rule. When they are late, the picture first gets fewer dots, then the haze comes nearer;
  // when there is time to spare, everything comes back. 'level' 0 is the best picture, 1 the quickest.
  const dots=n=>Math.sqrt(n/Math.max(1,PHONE?phoneView.w*phoneView.h:innerWidth*innerHeight)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fine=gfxAsk==='full',
   // never below this: a picture that is soft like soap is worse than a few pictures less
   best=()=>Math.min(devicePixelRatio,PHONE?fine?2.2:Math.min(phoneCool()?1.6:1.8,Math.max(1,dots(phoneCool()?1.7e6:2.2e6))):LITE?Math.min(1,dots(1.3e6)):1.55),floor=()=>Math.min(best(),PHONE?fine?1.8:(gfxAsk==='fast'?1.05:clamp(dots(8.5e5),1,1.35)):clamp(dots(LITE?5.2e5:7e5),.45,.9));
  // soft 0..1: fewer dots; near 0..1: the haze comes nearer. Whatever does not make it quicker is given back at once.
  let soft=0,near=0,last=0,sum=0,count=0,good=0,rest=0,shown=0,trial=null,held={soft:0,near:0};
  const apply=()=>{const t=best(),r=t+(floor()-t)*soft;viewNear=near*(PHONE?.6:1);if(Math.abs(r-shown)>.012){shown=r;renderer.setPixelRatio(r);resize()}};
  pace=now=>{
   const ms=Math.min(now-last,400),gap=now-last>1200;last=now;if(ms<=0||gap||document.hidden||phonePaused){sum=count=0;return}
   if(document.body.classList.contains('choosing')){const r=Math.min(devicePixelRatio,PHONE?2:LITE?1:1.55);if(Math.abs(shown-r)>.01){shown=r;renderer.setPixelRatio(r);resize()}sum=count=0;trial=null;return}
   sum+=ms;if(++count<40&&(sum<900||count<6))return;
   const mean=sum/count,want=phoneCool()?36:18.4;sum=count=0;
   if(trial){   // did the last step help?
    const t=trial;trial=null;if(mean>t.mean*.95&&mean>want){if(t.k==='soft')soft=t.was;else near=t.was;held[t.k]=now+60000;apply();return}}
   if(now<rest){apply();return}
   if(mean>want){good=0;const big=mean>want*1.5?.5:.25,k=soft<1&&now>held.soft?'soft':near<1&&now>held.near?'near':'';
    if(k){trial={k,mean,was:k==='soft'?soft:near};if(k==='soft')soft=Math.min(1,soft+big);else near=Math.min(1,near+big)}else{viewFew=1;rest=now+15000}}
   else if((soft||near||viewFew)&&++good>=9){good=0;if(viewFew)viewFew=0;else if(near)near=Math.max(0,near-.25);else soft=Math.max(0,soft-.2)}
   apply();
  };
  window.__pace=()=>[+soft.toFixed(2),+near.toFixed(2),+shown.toFixed(2),Math.round(phoneFar())];
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();$('phoneLost').hidden=false});
 }
 phoneFrame=pace;
 $('phoneReload').onclick=()=>location.reload();
 new ResizeObserver(()=>{resize();if(phonePaused)redraw()}).observe($('game'));
 if(!PHONE)return;

 const body=document.body,root=document.documentElement;body.classList.add('phone');
 for(const n of ['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
 const canFull=!/BratvaApp/.test(navigator.userAgent)&&!!(root.requestFullscreen||root.webkitRequestFullscreen)&&!!(document.fullscreenEnabled??document.webkitFullscreenEnabled);
 const goFull=async()=>{try{await (root.requestFullscreen?.({navigationUI:'hide'})??root.webkitRequestFullscreen());try{if(phoneCfg.view==='land')await screen.orientation?.lock?.('landscape')}catch{}return true}catch{return !!document.fullscreenElement}};
 if(/BratvaApp/.test(navigator.userAgent))body.classList.add('whole');document.addEventListener('fullscreenchange',()=>{body.classList.toggle('whole',!!document.fullscreenElement);setTimeout(phoneFit,120)});
 if(canFull){const big=document.createElement('button');big.id='introFull';big.className='primary';big.textContent='На весь экран';$('double').after(big);
  big.onclick=async()=>{if(!await goFull())big.textContent='Открой ссылку в Chrome'};document.addEventListener('fullscreenchange',()=>{big.hidden=!!document.fullscreenElement})}
 // the browser's own bar: the first touch hides it, and every later one if it has come back (after signing in, after a call).
 // A button that opens a file is left alone: going full screen would use up the touch and the file window would not open
 let fullAt=0;if(canFull)document.addEventListener('click',e=>{if(document.fullscreenElement||phoneInit.noFull||e.target.closest?.('[data-r=google],[data-r=chrome],[data-do=full],[data-file],[data-c=file],[data-c=phone],[data-add],a,input')||performance.now()-fullAt<1500)return;fullAt=performance.now();goFull()},true);

 // ---------- steering by turning the phone ----------
 let level=0,levelAt=0;
 const sway=e=>{const g=e.accelerationIncludingGravity;if(!g||g.x===null)return;const a=phoneView.turned?90:((screen.orientation?.angle??window.orientation??0)+360)%360,up=/iP(hone|ad|od)/.test(navigator.userAgent)?-1:1;
  const right=(a===90?g.y:a===270?-g.y:a===180?g.x:-g.x)*up/9.81;level=level*.72+Math.max(-1,Math.min(1,right))*.28;levelAt=performance.now()};
 async function tiltOn(){try{if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')return false}catch{return false}addEventListener('devicemotion',sway);await new Promise(r=>setTimeout(r,700));return performance.now()-levelAt<900}
 if(phoneCfg.wheel==='tilt')addEventListener('devicemotion',sway);

 // ---------- the controls: r = distance from the right edge (l from the left), b from the bottom, d = diameter ----------
 const TALK={mic:{t:'Микрофон',l:46,b:196,d:54},say:{t:'Чат',l:108,b:196,d:54}};
 const SETS={
  walk:{stick:{l:88,b:88,d:148},Space:{t:'Прыжок',r:62,b:66,d:88},car:{t:'За руль',r:158,b:56,d:74,tone:'gold'},hit:{t:'Удар',r:142,b:138,d:68,tone:'red'},view:{t:'Камера',r:60,b:146,d:56},KeyX:{t:'Вниз',r:142,b:138,d:68},dog:{t:'Джеки, взять!',r:158,b:210,d:56},look:{t:'Осмотр',r:236,b:176,d:58},boost:{t:'Разгон',r:150,b:140,d:80,tone:'gold'},trick:{t:'Трюк',r:232,b:108,d:64},...TALK},
  swim:{stick:{l:88,b:88,d:148},KeyC:{t:'Нырнуть',r:62,b:66,d:88,tone:'blue'},Space:{t:'Вверх',r:158,b:56,d:74},car:{t:'Сесть',r:142,b:138,d:68,tone:'gold'},view:{t:'Камера',r:60,b:146,d:56},...TALK},
  car:{stick:{l:88,b:88,d:148},KeyW:{t:'Газ',r:62,b:72,d:94,tone:'green'},KeyS:{t:'Тормоз',r:164,b:58,d:76,tone:'red'},Space:{t:'Ручник',r:146,b:144,d:62},drift:{t:'Дрифт',r:222,b:134,d:62},car:{t:'Выйти',r:58,b:172,d:62,tone:'gold'},turbo:{t:'Турбо',l:180,b:180,d:82,tone:'red'},KeyA:{t:'Влево',l:64,b:78,d:98},KeyD:{t:'Вправо',l:176,b:78,d:98},view:{t:'Камера',r:236,b:54,d:56},...TALK},
  ride:{car:{t:'Выйти',r:66,b:72,d:84,tone:'gold'},view:{t:'Камера',r:150,b:58,d:58},...TALK},
  // six moves in a circle, the super in its middle
  duel:{stick:{l:84,b:84,d:144},super:{t:'Супер',r:122,b:124,d:86,tone:'gold'},...Object.fromEntries([['KeyJ','Рука','red'],['KeyK','Нога','red'],['KeyU','Апперкот','red'],['KeyI','Бросок',''],['KeyO','Подсечка',''],['KeyL','Блок','blue']]
   .map(([id,t,tone],n)=>{const a=[180,240,120,60,0,300][n]*Math.PI/180;return [id,{t,tone,d:66,r:122-Math.cos(a)*86,b:124+Math.sin(a)*86}]})),...TALK}};
 // Pictures instead of words: a small fighter doing the move.
 const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`,line=d=>`<path d="${d}"/>`,thin=d=>`<path d="${d}" stroke-width="2.6"/>`;
 const ICONS={
  KeyJ:dot(16,10,5)+line('M16 18V30L9 42M16 30L24 42M16 21L37 19M16 21L9 27')+dot(39,19,4.2)+thin('M44 11L46 9M46 19H48M44 27L46 29'),
  KeyK:dot(12,10,5)+line('M13 18L18 29L16 43M18 29L40 18M13 20L6 28M13 20L23 21')+thin('M43 9L46 7M45 17L48 16M44 25L47 27'),
  KeyU:dot(15,14,5)+line('M15 22V32L8 43M15 32L23 43M15 24L26 27L29 11M15 24L8 30')+dot(29,8,4.2)+thin('M40 24V7M35 12L40 6L45 12'),
  KeyI:dot(12,18,5)+line('M12 26V35L6 44M12 35L19 44M12 27L22 14M13 27L27 15M20 9H34')+dot(40,10,4.6)+thin('M34 20Q42 24 41 36M36 32L41 38L45 31'),
  KeyO:dot(12,17,5)+line('M13 25L17 34L7 35L8 43M17 34L43 42M13 27L23 28')+thin('M27 24Q39 23 43 32M37 30L44 34L46 26'),
  KeyL:'<path d="M24 5L40 11V24Q40 37 24 44Q8 37 8 24V11Z" fill="currentColor" fill-opacity=".28"/>'+line('M24 13V35M16 22H32'),
  super:'<path d="M28 3L9 27H22L18 45L39 19H26Z" fill="currentColor" stroke-width="2"/>',
  down:line('M24 9V38M12 27L24 39L36 27'),
  jump:dot(24,9,5)+line('M24 17V27M24 20L13 12M24 20L35 12M24 27L15 31L17 39M24 27L33 31L31 39')+thin('M12 45H18M30 45H36'),
  wheel:'<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="4.5" fill="currentColor"/>'+line('M7 22H19M29 22H41M24 29V41'),
  leave:line('M22 7H9V41H22M19 24H41M32 14L42 24L32 34'),look:line('M4 24Q24 4 44 24Q24 44 4 24Z')+dot(24,24,6),
  gas:line('M10 24L24 10L38 24M10 39L24 25L38 39'),brake:line('M10 10L24 24L38 10M10 25L24 39L38 25'),
  left:line('M31 9L15 24L31 39'),right:line('M17 9L33 24L17 39'),
  drift:line('M8 40Q10 27 22 25T38 9')+line('M20 42Q22 33 31 31T44 21')+thin('M38 9L30 9M38 9L38 17'),
  sink:thin('M5 11Q11 5 17 11T29 11T43 11')+line('M24 19V41M13 31L24 42L35 31'),rise:thin('M5 11Q11 5 17 11T29 11T43 11')+line('M24 43V20M13 30L24 19L35 30'),
  hand:'<circle cx="24" cy="24" r="12"/>'+line('M24 18V25M8 12Q1 24 8 36M40 12Q47 24 40 36')+dot(24,30,2)};
 Object.assign(ICONS,{mic:'<rect x="17" y="5" width="14" height="24" rx="7"/>'+line('M9 22Q9 36 24 36T39 22M24 36V44M16 44H32'),say:line('M9 8H39Q43 8 43 12V29Q43 33 39 33H22L12 42V33H9Q5 33 5 29V12Q5 8 9 8ZM14 17H34M14 24H27'),view:'<rect x="4" y="13" width="27" height="22" rx="5"/>'+line('M31 21L43 14V34L31 27')+dot(12,20,2.4)});ICONS.hit=ICONS.KeyJ;ICONS.dog=line('M11 20L7 7L18 12H30L41 7L37 20V29Q37 41 24 41T11 29Z')+dot(19,24,2.4)+dot(29,24,2.4)+line('M21 32Q24 35 27 32');ICONS.boost=line('M12 6V25Q12 29 17 29L31 31Q37 32 37 36H12V29')+line('M7 42H38Q43 42 43 38M16 36V42M32 36V42')+thin('M22 10H34M22 17H40');ICONS.trick=dot(24,8,4.6)+line('M24 14V28M24 17L15 6M24 17L33 6M24 28L21 42M24 28L33 32L27 37')+thin('M7 30Q4 38 14 41M41 30Q44 38 34 41M10 44L15 41L12 36');
 const FACE={swimKeyC:'sink',swimSpace:'rise',swimcar:'wheel',walkSpace:'jump',walkcar:'wheel',walklook:'look',walkKeyX:'down',carKeyW:'gas',carKeyS:'brake',carSpace:'hand',carcar:'leave',ridecar:'leave',cardrift:'drift',carturbo:'super',carKeyA:'left',carKeyD:'right'};
 const layer=document.createElement('div');layer.id='pads';body.append(layer);
 const stick=$('phoneStick'),knob=stick.firstElementChild;layer.append(stick);
 const els={},spots=phoneInit.spots={};let mode='',edit=false,picked=null;
 const make=(set,id,o)=>{const e=document.createElement('div');e.className='padbtn '+(o.tone||'');e.innerHTML=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[FACE[set+id]||id]}</svg>`;e.setAttribute('role','button');e.setAttribute('aria-label',o.t);e.dataset.pad=id;layer.append(e);return e};
 for(const [set,list] of Object.entries(SETS))for(const [id,o] of Object.entries(list))els[set+id]=id==='stick'?stick:make(set,id,o);
 const store=()=>phoneCfg.pos[mode+(phoneView.h>phoneView.w?'-p':'-l')]??={};
 const hiddenPad=(set,id)=>set==='walk'&&(id==='KeyX'||id==='hit')&&(id==='KeyX')!==!!window.makerFly?.()||id==='dog'&&!window.petMay?.()||set==='car'&&(id==='turbo'||id==='car')&&(id==='turbo')!==!!mechRace||set==='car'&&(id==='stick'?phoneCfg.wheel!=='stick':(id==='KeyA'||id==='KeyD')&&phoneCfg.wheel!=='keys');
 function place(){
  for(const k in spots)delete spots[k];
  for(const [k,e] of Object.entries(els))if(e!==stick){e.style.display='none';e.classList.toggle('here',!!mode&&k.startsWith(mode))}stick.style.display=mode&&SETS[mode].stick&&!hiddenPad(mode,'stick')?'block':'none';if(!mode)return;
  const {w,h}=phoneView,want=Math.max(.86,Math.min(1.35,Math.min(w,h)/375))*phoneCfg.size,far=Math.min(want,w/408,(h-70)/246),big=Math.min(want,far*1.22),own=store();
  for(const [id,o] of Object.entries(SETS[mode])){
   if(hiddenPad(mode,id)){els[mode+id].style.display='none';continue}
   const e=els[mode+id],s=own[id],d=Math.round(o.d*big*(s?.k||1));let x,y;
   if(s?.x!==undefined){x=s.x*w;y=s.y*h}else{x=o.l?o.l*far:w-o.r*far;if(phoneCfg.left)x=w-x;y=h-o.b*far}
   x=Math.max(d/2+4,Math.min(w-d/2-4,x));y=Math.max(d/2+4,Math.min(h-d/2-4,y));
   spots[id]={x,y,r:d/2};e.style.cssText=`display:grid;left:${x-d/2}px;top:${y-d/2}px;width:${d}px;height:${d}px;`;
   e.classList.toggle('picked',edit&&picked===id);
  }
  {const up=window.makerFly?.()?'Вверх':SETS.walk.Space.t;els.walkSpace.setAttribute('aria-label',up);if(els.walkSpace.dataset.name)els.walkSpace.dataset.name=up}
  layer.style.setProperty('--pad',phoneCfg.alpha);
 }
 phoneView.changed=()=>place();place();

 // ---------- pressing ----------
 const fingers=new Map();   // pointer id -> control id
 const press=(id,on)=>{const e=els[mode+id];e?.classList.toggle('down',on);
  if(id==='mic'||id==='say'){if(on)haptic('tap');return}if(id==='view'){if(on)mechApi.view();return}if(id==='hit'){if(on)streetHit();return}if(id==='dog'){if(on)window.petCall?.();return}if(id==='boost'){if(on)icePush();return}if(id==='trick'){trickPress(on);return}
  if(mode==='duel'){const code=id==='super'?'Space':id;if(on){tap(code);haptic('tap')}hold(code,on);return}
  if(id==='turbo'){if(on)haptic('pick');window.raceTurbo?.(on);return}
  if(id==='car'){if(on&&!window.ACT?.go())$('mechCar').click();return}
  if(id==='drift'){if(on)$('mechDrift').click();return}
  if(id==='look'){if(on){haptic('tap');$('inspect').click()}return}
  if(on){if(id!=='KeyA'&&id!=='KeyD')haptic('tap');if(id==='Space'&&mode==='walk')phoneInit.jump?.();keys.add(id)}else keys.delete(id)};
 const drive={KeyW:0,KeyS:0,KeyA:0,KeyD:0};
 const put=(k,on)=>{on=!!on;if(on===!!drive[k])return;drive[k]=on;if(mode==='duel'){if(on)tap(k);hold(k,on)}else if(on)keys.add(k);else if(![...fingers.values()].includes(k))keys.delete(k)};
 const lean=(x,y)=>{phoneStick.x=x;phoneStick.y=y;const reach=spots.stick?spots.stick.r*.56:42;knob.style.transform=`translate(${x*reach}px,${y*reach}px)`;
  const on=phoneStick.on,car=on&&mode==='car',f=on&&mode==='duel';
  if(mode==='car')phoneStick.wheel=car?Math.sign(x)*Math.max(0,Math.abs(x)-.06)/.94:0;
  put('KeyW',f&&y<-.62);put('KeyS',f&&y>.55);put('KeyA',f&&x<-.38);put('KeyD',f&&x>.38)};
 const tilt=e=>{const s=spots.stick;if(!s)return;let x=(e.clientX-s.x)/(s.r*.62),y=(e.clientY-s.y)/(s.r*.62);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}lean(m<.16?0:x,m<.16?0:y)};
 const free=()=>{for(const id of new Set(fingers.values()))if(id!=='stick')press(id,false);fingers.clear();phoneStick.on=false;lean(0,0)};
 // The nearest control under the finger, with a margin around it; so near misses still count.
 const under=(x,y,margin)=>{let best=null,least=1e9;for(const id of Object.keys(SETS[mode]||{})){const s=spots[id],e=els[mode+id];if(!s||e.classList.contains('off'))continue;const d=Math.hypot(x-s.x,y-s.y)-s.r;if(d<margin&&d<least){least=d;best=id}}return best};
 let drag=null;
 const down=e=>{
  if(!mode||e.target.closest?.('#net,#padPanel,#padBar,#padGear,button,.char,.panel,#moveHelp'))return;
  const id=under(e.clientX,e.clientY,edit?14:12);
  if(edit){e.stopPropagation();if(id){picked=id;drag={id,p:e.pointerId,dx:spots[id].x-e.clientX,dy:spots[id].y-e.clientY};place();bar()}return}
  if(!id||phonePaused)return;
  e.stopPropagation();e.preventDefault();
  if(id==='stick'){if([...fingers.values()].includes('stick'))return;fingers.set(e.pointerId,id);phoneStick.on=true;tilt(e)}
  else{fingers.set(e.pointerId,id);press(id,true)}
 };
 const move=e=>{
  if(drag?.p===e.pointerId){const s=store()[drag.id]??={};s.x=(e.clientX+drag.dx)/phoneView.w;s.y=(e.clientY+drag.dy)/phoneView.h;place();return}
  const id=fingers.get(e.pointerId);if(!id)return;e.stopPropagation();
  if(id==='stick'){tilt(e);return}
  if(mode!=='duel')return;               // in a fight the finger may slide from one button to the next
  const next=under(e.clientX,e.clientY,0);if(next&&next!==id&&!['stick','mic','say'].includes(next)&&id!=='mic'&&id!=='say'){fingers.set(e.pointerId,next);if(![...fingers.values()].includes(id))press(id,false);press(next,true)}
 };
 const up=e=>{
  if(drag?.p===e.pointerId){drag=null;phoneSave();return}
  const id=fingers.get(e.pointerId);if(!id)return;fingers.delete(e.pointerId);e.stopPropagation();if(e.type==='pointerup'){if(id==='mic')voiceToggle();if(id==='say')setTimeout(()=>$('sayOpen').click(),0)}
  if(id==='stick'){phoneStick.on=false;lean(0,0)}else if(![...fingers.values()].includes(id))press(id,false)};
 body.addEventListener('pointerdown',down,{capture:true});body.addEventListener('pointermove',move,{capture:true});
 for(const n of ['pointerup','pointercancel'])body.addEventListener(n,up,{capture:true});
 addEventListener('blur',free);document.addEventListener('visibilitychange',()=>{if(document.hidden)free()});

 // ---------- settings ----------
 const gear=document.createElement('button');gear.id='padGear';gear.setAttribute('aria-label','Настройки');body.append(gear);
 const panel=document.createElement('div');panel.id='padPanel';panel.hidden=true;body.append(panel);
 const seg=(name,title,list)=>`<div class="row"><span><i class="si s-${name}"></i>${title}</span><div class="seg" data-seg="${name}">${list.map(([v,t])=>`<button data-v="${v}">${t}</button>`).join('')}</div></div>`,
  slide=(name,title,min,max,step,low,high)=>`<label class="row"><span><i class="si s-${name}"></i>${title}</span><div class="slide"><small>${low}</small><input type="range" name="${name}" min="${min}" max="${max}" step="${step}"><small>${high}</small></div></label>`;
 panel.innerHTML=`<div class="box"><header><div class="tabs"><button data-tab="game">Игра</button><button data-tab="car">Машина</button><button data-tab="pads">Кнопки</button></div><button data-do="close" class="main">Играть дальше</button></header>
 <section data-page="game"><div class="quick"><button data-do="moves" data-in="duel">Приёмы</button><button data-do="leave" data-in="duel">В кампус</button><button data-do="net" data-in="walk car">Играть по сети</button><button data-do="places" data-in="walk car">Куда поехать</button><button data-do="sky" data-in="walk car ride">С высоты</button><button data-do="menu" data-in="walk car ride">Главное меню</button><button data-do="radio">Музыка</button><button data-do="reg">Мой профиль</button><button data-do="life">Рейтинг и деньги</button><button data-do="full">На весь экран</button></div>
 ${seg('gfx','Графика',[['auto','Сама'],['fast','Быстрая'],['full','Красивая']])}${seg('season','Время года',[['summer','Лето'],['autumn','Осень'],['winter','Зима']])}${seg('clock','Время',[['msk','Московское'],['run','Быстрое'],['day','День'],['evening','Вечер'],['night','Ночь']])}${seg('trail','Камера за спиной',[[1,'Всегда'],[0,'Только мышкой или пальцем']])}${seg('power','Телефон',[['smooth','60 кадров'],['cool','Не греть, 30 кадров']])}${seg('buzz','Вибрация',[[0,'Нет'],[1,'Лёгкая'],[2,'Сильная']])}${slide('look','Скорость камеры',.4,2.2,.1,'медленно','быстро')}</section>
 <section data-page="car">${seg('wheel','Чем рулить',[['keys','Кнопки'],['stick','Джойстик'],['tilt','Наклон телефона']])}${slide('steer','Чувствительность руля',.4,1.8,.1,'плавно','резко')}${seg('drift','Режим дрифта',[[0,'Выключен'],[1,'Включён']])}${seg('engine','Звук мотора',[[0,'Выключен'],[1,'Включён']])}${slide('engineVol','Громкость мотора',0,1.5,.05,'тише','громче')}${slide('dash','Размер спидометра',.6,1.7,.05,'меньше','больше')}<div class="quick"><button data-do="garage" data-in="walk car">Вызвать другую машину</button><button data-do="arrangeCar" class="main">Расставить кнопки машины</button></div></section>
 <section data-page="pads"><div class="quick"><button data-do="arrange" class="main">Расставить кнопки</button></div>${slide('size','Размер кнопок',.7,1.5,.05,'меньше','больше')}${slide('alpha','Видимость кнопок',.15,1,.05,'еле видно','ярко')}${slide('top','Размер верхних кнопок',.6,1.5,.05,'меньше','больше')}${slide('topAlpha','Видимость верхних кнопок',.15,1,.05,'еле видно','ярко')}${seg('left','Джойстик',[[0,'Слева'],[1,'Справа']])}${seg('view','Экран',[['land','Горизонтально'],['free','Как держу']])}</section></div>`;
 const strip=document.createElement('div');strip.id='padBar';strip.hidden=true;body.append(strip);
 strip.innerHTML='<p></p><div><button data-do="set-walk">Пешком</button><button data-do="set-car">Машина</button><button data-do="set-duel">Бой</button></div><div><button data-do="less">Меньше</button><button data-do="more">Больше</button><button data-do="back">Как было</button><button data-do="done" class="main">Готово</button></div>';
 let real='';
 const bar=()=>{strip.querySelector('p').textContent=picked?'Выбрано: '+(SETS[mode][picked]?.t||'джойстик')+'. Тяни пальцем или меняй размер':'Тяни кнопки пальцем, куда удобно';
  for(const k of ['walk','car','duel'])strip.querySelector(`[data-do=set-${k}]`).classList.toggle('main',mode===k);
  for(const k of ['less','more'])strip.querySelector(`[data-do=${k}]`).disabled=!picked};
 let page='game';
 const show=()=>{for(const i of panel.querySelectorAll('input'))i.value=phoneCfg[i.name];
  for(const b of panel.querySelectorAll('[data-in]'))b.hidden=!b.dataset.in.split(' ').includes(real)||b.dataset.do==='net'&&body.classList.contains('online');
  for(const b of panel.querySelectorAll('[data-tab]'))b.classList.toggle('on',b.dataset.tab===page);
  for(const p of panel.querySelectorAll('[data-page]'))p.hidden=p.dataset.page!==page;
  for(const k of ['season','clock'])panel.querySelector('[data-seg='+k+']').parentElement.hidden=!worldMine();
  for(const g of panel.querySelectorAll('[data-seg]')){const v=g.dataset.seg==='drift'?+drift():typeof phoneCfg[g.dataset.seg]==='boolean'?+phoneCfg[g.dataset.seg]:phoneCfg[g.dataset.seg];for(const b of g.children)b.classList.toggle('on',b.dataset.v===String(v))}
  panel.querySelector('[data-seg=buzz]').parentElement.hidden=!navigator.vibrate;
  panel.querySelector('[data-do=full]').hidden=!canFull;panel.querySelector('[data-do=full]').textContent=document.fullscreenElement?'Обычный экран':'На весь экран'};
 const open=on=>{free();panel.hidden=!on;phonePaused=on;if(on){page=real==='car'?'car':'game';show()}};
 gear.onclick=()=>open(true);
 panel.oninput=e=>{phoneCfg[e.target.name]=+e.target.value;phoneLook=phoneCfg.look;uiTop();phoneSave();place()};
 const doing={close:()=>open(false),reg:()=>{open(false);regOpen()},radio:()=>{open(false);radioOpen()},life:()=>{open(false);lifeOpen()},garage:()=>{open(false);NET.garage()},moves:()=>{open(false);$('helpBtn').click()},leave:()=>{open(false);$('exitRing').click()},sky:()=>{open(false);$('atlas').click()},home:()=>{open(false);$('reset').click()},menu:()=>{open(false);$('menuBack').click()},
  full:async()=>{phoneInit.noFull=!!document.fullscreenElement;if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});else await goFull();show()},
  arrange:()=>{panel.hidden=true;edit=true;picked=null;mode=real||'walk';strip.hidden=false;layer.classList.add('edit');place();bar()},
  arrangeCar:()=>{doing.arrange();doing['set-car']()},net:()=>{open(false);$('netJoin').click()},places:()=>{open(false);$('placesOpen').click()},
  less:()=>{const s=store()[picked]??={};s.k=Math.max(.6,(s.k||1)-.1);place()},more:()=>{const s=store()[picked]??={};s.k=Math.min(1.8,(s.k||1)+.1);place()},
  back:()=>{delete phoneCfg.pos[mode+(phoneView.h>phoneView.w?'-p':'-l')];picked=null;place();bar()},
  done:()=>{edit=false;picked=null;strip.hidden=true;layer.classList.remove('edit');mode=real;place();open(true)}};
 const pick={gfx:v=>{if(phoneCfg.gfx===v)return;phoneCfg.gfx=v;phoneSave();window.navAgain?.();if(window.NET?.on)NET.bus?.close();location.reload()},season:v=>{phoneCfg.season=v;WORLD.touch()},clock:v=>{phoneCfg.clock=v;WORLD.touch()},power:v=>{phoneCfg.power=v},trail:v=>{phoneCfg.trail=+v},engine:v=>mechApi.setEngine(!!+v),music:v=>{phoneCfg.music=+v;musicBox.start();musicBox.volume()},buzz:v=>{phoneCfg.buzz=+v;haptic('good')},left:v=>{phoneCfg.left=!!+v;place()},drift:v=>{if(+drift()!==+v)$('mechDrift').click()},
  wheel:async v=>{phoneCfg.wheel=v;phoneStick.wheel=0;if(v==='tilt'&&!await tiltOn()){phoneCfg.wheel='keys';alertNote('Этот телефон не отдаёт наклон. Поставил кнопки')}place()},
  view:v=>{phoneCfg.view=v;try{if(v==='free')screen.orientation?.unlock?.();else if(document.fullscreenElement)screen.orientation?.lock?.('landscape').catch(()=>{})}catch{}phoneFit()}};
 const alertNote=t=>{const n=$('note');n.textContent=t;n.hidden=false};
 panel.addEventListener('click',async e=>{const t=e.target.closest('[data-tab]');if(t){page=t.dataset.tab;haptic('tap');show();return}
  const b=e.target.closest('[data-seg] button');if(b){await pick[b.parentElement.dataset.seg](b.dataset.v);if(b.parentElement.dataset.seg!=='buzz')haptic('tap');phoneSave();show()}});
 for(const k of ['walk','car','duel'])doing['set-'+k]=()=>{mode=k;picked=null;place();bar()};
 for(const box of [panel,strip])box.addEventListener('click',e=>{const k=e.target.closest('[data-do]')?.dataset.do;if(k){haptic('tap');doing[k]();phoneSave()}});
 phoneLook=phoneCfg.look;

 // ---------- which set is on the screen ----------
 // the round button on foot shows what it will do: hud.js tells it
 window.actPad=a=>{const e=els.walkcar;e.classList.toggle('act',!!a);e.dataset.say=a?.t||'';if(a){let i=e.querySelector('.bi');if(!i){i=document.createElement('i');e.append(i)}i.className='bi s-'+a.i;e.setAttribute('aria-label',a.t)}};
 let state='',placedRace=false;
 phoneFrame=now=>{
  pace(now);
  const cl=body.classList,fight=cl.contains('fighting'),busy=!$('champ').hidden||cl.contains('netpanel')||cl.contains('choosing')||!$('choose').hidden||!$('intro').hidden&&!fight||!$('moveHelp').hidden;
  const above=cl.contains('aerial')||cl.contains('closeup'),next=busy||above?'':fight?'duel':riding()?'ride':driving()?'car':cl.contains('swimming')?'swim':'walk';
  if(next==='car'&&phoneCfg.wheel==='tilt')phoneStick.wheel=Math.max(-1,Math.min(1,(Math.abs(level)<.05?0:level-Math.sign(level)*.05)*2.4));else if(next!=='car')phoneStick.wheel=0;
  gear.hidden=busy||above;$('padBack').hidden=busy||!above;
  if(next!==real){real=next;if(!edit){free();mode=next;place()}}
  if(edit||!mode)return;
  const cine=fight&&$('ring').classList.contains('cine'),power=fight?parseFloat($('pow'+(window.bratvaSide||0)).style.width)||0:0;
  if(mode==='car'&&placedRace!==!!mechRace){placedRace=!!mechRace;place()}const carOn=!$('mechCar').hidden||!!window.ACT?.now,see=false,net=cl.contains('online'),ice=mode==='walk'&&mechApi.onIce,loud=cl.contains('talking'),sign=mode+cine+power+carOn+see+drift()+net+loud+ice;if(sign===state)return;state=sign;
  layer.classList.toggle('cine',cine);
  for(const k of ['mic','say'])els[mode+k]?.classList.toggle('off',!net);els[mode+'mic']?.classList.toggle('on',loud);
  if(mode==='duel'){const s=els.duelsuper;s.style.setProperty('--full',power+'%');s.classList.toggle('ready',power>=100)}
  if(mode==='car')els.cardrift.classList.toggle('on',drift());
  if(mode==='swim')els.swimcar.classList.toggle('off',!carOn);
  if(mode==='walk'){els.walkcar.classList.toggle('off',!carOn);els.walklook.classList.toggle('off',!see||ice);els.walkhit.classList.toggle('off',ice);els.walkboost.classList.toggle('off',!ice);els.walktrick.classList.toggle('off',!ice)}
 };
 // The Back button of the Android app: closes what is open, otherwise pauses; 'exit' on the first screen.
 window.phoneBack=()=>{
  if(edit){doing.done();return}if(!panel.hidden){open(false);return}
  if(!$('moveHelp').hidden){$('helpClose').click();return}if(!$('padBack').hidden){back.click();return}
  if(!$('choose').hidden){$('cancel').click();return}if(!$('roster').hidden){$('cancelPick').click();return}
  if(mode){open(true);return}return 'exit'};
 const back=document.createElement('button');back.id='padBack';back.hidden=true;back.textContent='К герою';body.append(back);
 back.onclick=()=>{if(body.classList.contains('aerial'))$('atlas').click();else document.querySelector('.char').click()};
}

