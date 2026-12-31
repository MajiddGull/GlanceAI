// Quiet sounds for each place, made here from noise. Paper and pen sounds are cut from two public domain recordings (sounds/ABOUT.txt).
const Sound=(()=>{
  let ac,out,stop=[];
  // A phone speaker cannot play deep sounds, so there they are higher and louder.
  const small=matchMedia('(hover: none) and (max-width: 940px)').matches,low=f=>small?f*3:f;
  // An iPhone wakes sound only on a finger lifted or a click, and lets it sleep again after a call. The silent switch is for ringing, not for a book you are listening to.
  const wake=()=>{if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})};for(const e of['touchend','click','keydown'])addEventListener(e,wake,true);
  const session=on=>{for(const w of[window,parent])try{if(w.navigator.audioSession)w.navigator.audioSession.type=on?'playback':'auto'}catch{}};
  const noise=(sec,brown)=>{const n=ac.sampleRate*sec,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}const f=ac.sampleRate/4|0;for(let i=0;i<f;i++)d[i]=d[i]*(i/f)+d[n-f+i]*(1-i/f)}const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=sec-.25;s.start();stop.push(()=>s.stop());return s};
  const filt=(type,f,q=.7)=>{const x=ac.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x},gain=v=>{const g=ac.createGain();g.gain.value=v;return g};
  const chain=(...n)=>{n.reduce((a,b)=>(a.connect(b),b)).connect(out);return n};
  const wobble=(p,hz,by)=>{const o=ac.createOscillator(),g=gain(by);o.frequency.value=hz;o.connect(g).connect(p);o.start();stop.push(()=>o.stop())};
  const now=(a,b,f)=>{let t;const go=()=>{t=setTimeout(()=>{if(!document.hidden)f();go()},(a+Math.random()*(b-a))*1000)};go();stop.push(()=>clearTimeout(t))};
  const tick=(f,v,len,type='bandpass')=>{const n=ac.sampleRate*len|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);const s=ac.createBufferSource(),p=ac.createStereoPanner();s.buffer=b;p.pan.value=Math.random()*1.4-.7;chain(s,filt(type,f,2),p,gain(v));s.start()};
  const sing=()=>{let t=ac.currentTime,f=2600+Math.random()*1500;const p=ac.createStereoPanner(),g=gain(0);p.pan.value=Math.random()*1.6-.8;g.connect(p).connect(out);for(let i=0,n=2+Math.random()*4|0;i<n;i++){const o=ac.createOscillator(),l=.07+Math.random()*.09;o.frequency.setValueAtTime(f*(.92+Math.random()*.2),t);o.frequency.exponentialRampToValueAtTime(f*(.85+Math.random()*.45),t+l);o.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+l*.3);g.gain.linearRampToValueAtTime(0,t+l);o.start(t);o.stop(t+l);t+=l+.04+Math.random()*.09}};
  // A drop that falls into the cup.
  const plip=()=>{const o=ac.createOscillator(),g=gain(0),p=ac.createStereoPanner(),t=ac.currentTime,f=520+Math.random()*700;p.pan.value=Math.random()*1.6-.8;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+.13);o.connect(g).connect(p).connect(out);o.start(t);o.stop(t+.15)};
  const play={
    rain(){chain(noise(7),filt('highpass',900),filt('lowpass',7000),gain(.05));chain(noise(9,1),filt('lowpass',low(420)),gain(.22));now(.05,.3,()=>tick(1800+Math.random()*2600,.09,.03));now(.5,2.6,plip)},
    candle(){const[,,g]=chain(noise(9,1),filt('lowpass',low(300)),gain(.3));wobble(g.gain,.13,.08);now(.12,1.1,()=>tick(900+Math.random()*3200,.05+Math.random()*.22,.012+Math.random()*.03))},
    garden(){const[,,g]=chain(noise(11,1),filt('bandpass',500,.4),gain(.16));wobble(g.gain,.07,.08);now(2,8,sing)},
    cafe(){chain(noise(9,1),filt('lowpass',low(380)),gain(.26));const[,,g]=chain(noise(13,1),filt('bandpass',430,.6),gain(.12));wobble(g.gain,.11,.06);now(1.6,6,()=>tick(3400+Math.random()*1800,.1,.05));now(5,14,()=>tick(2300,.12,.12))},
    magic(){play.candle();now(5,13,()=>{for(let i=0;i<4;i++)setTimeout(()=>ac&&plip(),i*110)})},
    law(){play.library()},doctor(){play.library()},lab(){chain(noise(9,1),filt('lowpass',low(230)),gain(.22));now(.7,3.4,plip)},
    library(){chain(noise(9,1),filt('lowpass',low(190)),gain(.2));let k=0;const t=setInterval(()=>{if(!document.hidden)tick(k++%2?1500:1900,.07,.02)},1000);stop.push(()=>clearInterval(t))},
    sea(){for(const[hz,v,f]of[[.09,.16,900],[.063,.12,1700]]){const[,,g]=chain(noise(11),filt('lowpass',f),gain(v*.3));wobble(g.gain,hz,v*.27)}chain(noise(9,1),filt('lowpass',low(240)),gain(.26))}
  };
  // Paper and pen: loaded once, never the same twice in a row.
  const cut=new Map();let desk,last='';
  const get=n=>{if(!cut.has(n))cut.set(n,fetch(`sounds/${n}.wav`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(()=>null));return cut.get(n)};
  return{on:false,paper:true,
    // Fetched before the first page turns, so the first turn has its sound on time.
    ready(){if(!this.paper)return;session(true);try{ac=ac||new AudioContext();['turn1','turn2','turn3','turn4','turn5','turn6','mark1','mark2','mark3','line','ribbon','open','close'].forEach(get)}catch{}},
    async one(n,v=.5,{at=0,rate=1,pan=0,to=0}={}){
      if(!this.paper||document.hidden)return;try{ac=ac||new AudioContext();if(ac.state!=='running')ac.resume();const b=await get(n);if(!b)return;if(!desk){desk=ac.createDynamicsCompressor();desk.connect(ac.destination)}
      const s=ac.createBufferSource(),g=gain(v*(.9+Math.random()*.2)),p=ac.createStereoPanner(),t=ac.currentTime+at,r=rate*(.96+Math.random()*.08);s.buffer=b;s.playbackRate.value=r;p.pan.setValueAtTime(pan,t);if(to!==pan)p.pan.linearRampToValueAtTime(to,t+b.duration/r);s.connect(g).connect(p).connect(desk);s.start(t)}catch{}
    },
    // The sheet travels across the room with its sound.
    turn(way,quick){let n;do n='turn'+(1+Math.random()*6|0);while(n===last);last=n;this.one(n,quick?.3:.46,{pan:way*.45,to:-way*.35,rate:quick?1.15:1})},
    mark(lines,ink){if(ink==='u')return this.one('line',.34,{pan:-.1,to:.2});for(let i=0;i<Math.min(lines,6);i++)this.one('mark'+(1+(i+(last.charCodeAt(4)||0))%3),.36,{at:i*.17,pan:-.2,to:.2,rate:i%2?1.05:.97})},
    start(place){this.quiet();if(place==='plain')return;session(true);ac=ac||new AudioContext();wake();out=gain(0);const soft=ac.createDynamicsCompressor();if(small){const hp=filt('highpass',260);out.connect(hp);hp.connect(soft)}else out.connect(soft);soft.connect(ac.destination);out.gain.linearRampToValueAtTime(small?5:1.15,ac.currentTime+2.4);(play[place]||play.garden)();this.on=true},
    // The cat: a low breath in and out.
    purr(){try{ac=ac||new AudioContext();wake();const t=ac.currentTime,o=ac.createOscillator(),m=ac.createOscillator(),mg=gain(.5),g=gain(0),f=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=small?88:44;m.frequency.value=23;f.type='lowpass';f.frequency.value=small?620:240;const a=gain(.5);m.connect(mg).connect(a.gain);o.connect(f).connect(a).connect(g).connect(ac.destination);for(let i=0;i<3;i++){g.gain.linearRampToValueAtTime(.2,t+i*.95+.35);g.gain.linearRampToValueAtTime(.05,t+i*.95+.9)}g.gain.linearRampToValueAtTime(0,t+3.1);o.start(t);m.start(t);o.stop(t+3.2);m.stop(t+3.2)}catch{}},
    quiet(){if(!this.paper)session(false);if(!this.on)return;const s=stop,o=out;stop=[];o.gain.cancelScheduledValues(ac.currentTime);o.gain.setTargetAtTime(0,ac.currentTime,.15);setTimeout(()=>{s.forEach(f=>{try{f()}catch{}});o.disconnect()},900);this.on=false}};
})();
