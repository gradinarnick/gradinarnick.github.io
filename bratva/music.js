// Background music: a small original tune, played by the browser itself, no recordings.
// Calm in the campus, with a beat in the car, faster and darker in a fight.
const musicBox=(()=>{
 let ctx=null,out=null,noise=null,next=0,step=0,mood='walk',timer=0,lastMood='',hush=false;
 const f=m=>440*2**((m-69)/12);
 const SONG={
  walk:{bpm:78,chords:[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]],lead:[76,0,0,79,0,76,0,0,72,0,0,74,0,0,0,0, 72,0,0,76,0,72,0,0,69,0,0,0,0,0,0,0, 67,0,72,0,76,0,0,74,0,0,72,0,0,0,0,0, 74,0,0,71,0,0,67,0,0,0,69,0,71,0,0,0]},
  car:{bpm:104,chords:[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]],lead:[0,0,81,0,79,0,76,0,0,0,79,0,76,0,74,0, 0,0,77,0,76,0,72,0,0,0,74,0,72,0,69,0, 0,0,79,0,76,0,79,0,0,84,0,0,83,0,79,0, 0,0,74,0,79,0,74,0,71,0,0,0,74,0,0,0]},
  fight:{bpm:126,chords:[[45,52,57,60],[45,52,57,60],[41,48,53,57],[43,50,55,59]],lead:[69,0,0,72,0,0,69,0,74,0,72,0,69,0,67,0, 69,0,0,72,0,0,76,0,74,0,72,0,69,0,0,0, 65,0,0,69,0,0,72,0,74,0,72,0,69,0,65,0, 67,0,0,71,0,0,74,0,76,0,74,0,71,0,68,0]}};
 function voice(type,freq,t,len,gain,cut,attack=.008){const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=type;o.frequency.value=freq;l.type='lowpass';l.frequency.value=cut;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(l);l.connect(g);g.connect(out);o.start(t);o.stop(t+len+.03);}
 function tick(t,gain,freq,len){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;b.type='highpass';b.frequency.value=freq;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(out);s.start(t,(step%7)*.03,len+.02);}
 function kick(t,gain){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(44,t+.11);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0008,t+.2);o.connect(g);g.connect(out);o.start(t);o.stop(t+.22);}
 function play(t){
  const s=SONG[mood],bar=(step>>4)%4,i=step%16,c=s.chords[bar],long=60/s.bpm,lift=(step>>6)%4;
  if(mood==='walk'){
   if(i===0)c.forEach((m,n)=>voice('triangle',f(m),t+n*.02,long*3.9,.055,900,.25));
   if(i===0||i===10)voice('sine',f(c[0]-12),t,long*1.6,.17,400);
   if([2,5,8,11,14].includes(i))voice('sine',f(c[(i*3+bar)%4]+12),t,long*.9,.045,2400);
   if(lift!==1){const m=s.lead[bar*16+i];if(m)voice('triangle',f(m),t,long*1.3,.06,1900,.02)}
   if(i%4===2)tick(t,.011,7000,.05);
  }else if(mood==='car'){
   if(i%8===0)kick(t,.3);if(i%16===4||i%16===12)tick(t,.09,1700,.13);if(i%2===0)tick(t,i%4===2?.035:.018,8000,.045);
   if([0,3,6,10,13].includes(i))voice('sawtooth',f(c[0]-12+(i===13?7:0)),t,long*.42,.12,420);
   if(i===2||i===7||i===10)c.forEach(m=>voice('square',f(m),t,long*.36,.02,1500));
   if(lift>0){const m=s.lead[bar*16+i];if(m)voice('triangle',f(m),t,long*.7,.075,2600)}
  }else{
   if(i%4===0)kick(t,.34);if(i%8===4)tick(t,.1,1500,.12);if(i%2===1)tick(t,.022,8500,.035);
   if(i%2===0)voice('sawtooth',f(c[0]-(i%8===6?0:12)),t,long*.24,.11,520);
   if(i===0||i===6||i===12)voice('square',f(c[2]),t,long*.5,.03,1300);
   if(lift%2)  {const m=s.lead[bar*16+i];if(m)voice('square',f(m),t,long*.4,.026,2000)}
  }
 }
 function run(){
  if(hush||!ctx||ctx.state!=='running'||document.hidden)return;
  if(next<ctx.currentTime)next=ctx.currentTime+.06;
  while(next<ctx.currentTime+.32){if(mood!==lastMood&&step%4===0){lastMood=mood;step=0}play(next);next+=60/SONG[mood].bpm/4;step++}
 }
 const level=()=>Math.max(0,phoneCfg.music??.45);
 return{
  start(){try{if(!ctx){ctx=new AudioContext();out=ctx.createGain();out.gain.value=0;const soft=ctx.createDynamicsCompressor();out.connect(soft);soft.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;timer=setInterval(run,90)}
   if(level()>0)ctx.resume();this.volume()}catch{}},
  volume(){if(!ctx)return;const v=level();if(v>0&&!document.hidden)ctx.resume();out.gain.setTargetAtTime((hush?0:1)*v*v*2.3*(window.VOICE?.call?.3:1),ctx.currentTime,.25);if(!v)setTimeout(()=>{if(!level())ctx.suspend()},900)},
  mood(m){if(m!==mood){mood=m;if(ctx)next=Math.max(next,ctx.currentTime+.05)}},sleep(on){if(!ctx)return;if(on)ctx.suspend();else if(level()>0)ctx.resume()},
  get ctx(){return ctx},get noise(){return noise},mute(on){if(on!==hush){hush=on;this.volume()}},
  get state(){return {mood,step,run:ctx?.state}},render:undefined,SONG};
})();
for(const n of ['pointerdown','keydown'])addEventListener(n,()=>musicBox.start(),{passive:true});
addEventListener('blur',()=>musicBox.sleep(true));addEventListener('focus',()=>musicBox.sleep(false));document.addEventListener('visibilitychange',()=>musicBox.sleep(document.hidden));
