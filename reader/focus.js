// The reading timer. You read, then you rest. Glance keeps the time and asks about your own words in the break.
const Focus=(()=>{
  let end=0,total=0,mode='',held=0,beat=0,rounds=0,F={};const LENS=[[15,3],[25,5],[45,10]];
  const min=n=>n===1?'1 minute':n+' minutes',txt=()=>{const s=Math.max(0,Math.ceil((mode==='held'?held:end-Date.now())/1000));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
  const paint=()=>{const on=!!mode,l=mode==='held'?held:end-Date.now();Scene.time(on?Math.max(0,l/total):null,mode==='rest');F.show?.(on?txt():'',mode)};
  const bell=()=>{try{const a=new AudioContext();[523,659,784].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.22;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);o.connect(g).connect(a.destination);o.start(t);o.stop(t+1.6)});setTimeout(()=>a.close(),2600)}catch{}};
  const run=(m,mins)=>{mode=m;total=mins*6e4;end=Date.now()+total;clearInterval(beat);beat=setInterval(step,1000);paint()};
  function step(){if(mode==='held')return;if(Date.now()>=end){const was=mode;mode='';clearInterval(beat);paint();bell();if(was==='work'){rounds++;F.done?.(rounds)}else F.back?.();return}paint()}
  return{LENS,get mode(){return mode},get rounds(){return rounds},min,
    setup(f){F=f;paint()},work(m){run('work',m)},rest(m){run('rest',m)},
    hold(){if(mode==='work'){held=end-Date.now();mode='held'}else if(mode==='held'){end=Date.now()+held;mode='work'}paint()},
    stop(){mode='';clearInterval(beat);paint()}};
})();
