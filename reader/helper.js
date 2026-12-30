// What Glance does for you while you read: keeps the timer, asks about your own words, reads the page aloud, and speaks up when you seem stuck.
const Help=(()=>{
  let turns=0,nudge=0,nudged='',voice=null,line=null,clicked=false;
  const row=(name,text,go)=>{const b=el('button','job');b.append(el('b','',name));if(text)b.append(el('small','',text));b.onclick=go;return b};
  const big=(t,go,main)=>{const b=el('button','tab'+(main?' ink_':''),t);b.onclick=go;return b};
  const mode=()=>Paper.on;
  const where=()=>mode()?Paper.where():Friend.left();
  function menu(){
    Friend.hop();panel('Glance',p=>{p.append(el('p','',where()));
      p.append(row(reading()?'Stop reading aloud':'Read this page to me',reading()?'':'Out loud, in your computer’s voice',()=>{shut();reading()?hush():aloud()}),
        row('Quiz me on my words',saved.length?`${saved.length===1?'One word':saved.length+' words'} from ${mode()?'this paper':'this book'}`:'Look up a word first, then I can ask you about it',()=>quiz()),
        row(Focus.mode?'My reading timer':'Read for 25 minutes',Focus.mode?'':'Then I’ll remind you to rest your eyes',()=>{if(Focus.mode)timer();else{shut();begin(1)}}));
      if(mode()&&Paper.guide())p.append(row('Help me start this paper','What to read first, and the words you need',()=>Paper.help()))})}
  // ---------- The timer ----------
  function begin(i){prefs.focus=i;Host.call('prefs',{prefs});const[w,r]=Focus.LENS[i];turns=0;Focus.work(w);Friend.say(`${w} minutes. I’ll watch the time.`);Friend.glad()}
  function timer(){panel('Reading timer',p=>{
    if(Focus.mode){const t=el('p','bigtime','');t.id='bigtime';p.append(t,el('p','',Focus.mode==='rest'?'Rest your eyes. Look at something far away.':Focus.mode==='held'?'The timer is waiting for you.':'Read. I’ll tell you when it’s time to rest.'));const e=el('div','ends');if(Focus.mode!=='rest')e.append(big(Focus.mode==='held'?'Go on':'Wait',()=>{Focus.hold();shut();timer()},true));e.append(big('Stop the timer',()=>{Focus.stop();shut()}));p.append(e);tickle();return}
    p.append(el('p','','Pick how long you want to read. Then you take a short rest, and I ask about the words you met.'));
    Focus.LENS.forEach(([w,r],i)=>p.append(row(`${w} minutes`,`Then rest for ${r}`,()=>{shut();begin(i)})))},btn('timer'))}
  function tickle(){const t=$('#bigtime');if(t)t.textContent=btn('timer').dataset.t||''}
  function show(t,m){const b=btn('timer');if(!b)return;b.dataset.t=t;b.querySelector('i').textContent=t;b.classList.toggle('run',!!t);b.classList.toggle('rest',m==='rest');b.title=t?(m==='rest'?'Resting: ':m==='held'?'Waiting: ':'Reading: ')+t:'Reading timer';tickle()}
  function done(n){const i=prefs.focus??1,[w,r]=Focus.LENS[i];hush();Friend.glad();panel('Time to rest',p=>{p.append(el('p','',`You read for ${w} minutes`+(turns?` and turned ${turns===1?'one page':turns+' pages'}`:'')+`. ${n>1?`That’s ${n} times in a row. `:''}Rest your eyes for ${r}.`));const e=el('div','ends');e.append(big(`Rest for ${r} minutes`,()=>{Focus.rest(r);shut();Friend.say('Look out of a window. I’ll call you.')},true),big('Keep reading',()=>{shut();begin(i)}));p.append(e);if(saved.length)p.append(row('Quiz me on my words','While you rest',()=>{Focus.rest(r);quiz()}))})}
  function back(){Friend.glad();panel('Ready when you are',p=>{p.append(el('p','',where()));const e=el('div','ends');e.append(big('Read again',()=>{shut();begin(prefs.focus??1)},true),big('That’s all for now',shut));p.append(e)})}
  // ---------- A quiz made only from words you looked up here ----------
  function quiz(){
    const seenW=new Set,all=saved.filter(w=>w.m&&w.w.length<41&&!seenW.has(w.w.toLowerCase())&&seenW.add(w.w.toLowerCase())).sort(()=>Math.random()-.5).slice(0,6);let i=0,know=0;
    if(!all.length)return panel('Quiz',p=>p.append(el('p','','You haven’t looked up a word here yet. Click any word you don’t know. Then I can ask you about it.')));
    const next=()=>panel(i<all.length?`Word ${i+1} of ${all.length}`:'Done',p=>{
      if(i>=all.length){Friend.glad();p.append(el('p','',know===all.length?'You knew every one of them.':`You knew ${know} of ${all.length}. The others will come back next time.`));p.append(big('Back to the page',shut,true));return}
      const w=all[i],s=(w.s||'').slice(0,240),k=s.toLowerCase().indexOf(w.w.toLowerCase()),q=el('p','ask_');p.append(el('p','quizword',w.w));if(k>=0){q.append(s.slice(0,k),el('mark','',s.slice(k,k+w.w.length)),s.slice(k+w.w.length));p.append(q)}
      const e=el('div','ends');e.append(big('Show the meaning',()=>{const m=el('p','said_',w.m.replace(/\*/g,'').split('In this sentence:')[0].trim());e.replaceChildren(big('I knew it',()=>{know++;i++;Friend.found();next()},true),big('Not yet',()=>{i++;next()}));e.before(m)},true));p.append(e)});next()}
  // ---------- Reading aloud, with the voice this computer has ----------
  const reading=()=>!!voice;
  function hush(){voice=null;line=null;try{speechSynthesis.cancel()}catch{}CSS.highlights?.delete('voice')}
  function aloud(){
    if(!window.speechSynthesis)return Friend.say('This computer has no voice I can use.');hush();const me=voice={};
    const pieces=mode()?Paper.lines():(()=>{const out=[];for(const pg_ of two?[wins().l,wins().r]:[wins().r]){if(!pg_.dataset.c||+pg_.dataset.n>=pages(+pg_.dataset.c))continue;const f=pg_.querySelector('.flow'),t=f.textContent,[a,b]=Pen.span(pg_);const cut=/[^.!?]+[.!?]*["”’)]*\s*/g,s=t.slice(a,b);let m;while((m=cut.exec(s)))if(m[0].trim())out.push({t:m[0],g:()=>range(f,a+m_(m),a+m_(m)+m[0].trimEnd().length)});function m_(x){return x.index}}return out})();
    if(!pieces.length){hush();return Friend.say('There is no text on this page.')}
    let i=0;const at=mode()?0:`${ch}/${pg}`;const go=()=>{if(voice!==me)return;if(!mode()&&at!==`${ch}/${pg}`)return aloud();if(i>=pieces.length){CSS.highlights?.delete('voice');if(mode()){hush();return}turn(1);return setTimeout(()=>{if(voice!==me)return;at===`${ch}/${pg}`?hush():aloud()},1100)}
      const x=pieces[i++],u=line=new SpeechSynthesisUtterance(x.t.trim());u.lang='en';u.rate=.98;const g=x.g?.();if(g&&window.Highlight)CSS.highlights.set('voice',new Highlight(g));u.onend=go;u.onerror=()=>voice===me&&hush();speechSynthesis.speak(u)};go()}
  function say(w){hush();try{const u=new SpeechSynthesisUtterance(w);u.lang='en';u.rate=.85;speechSynthesis.speak(u)}catch{}}
  // ---------- When you stay very long on one page ----------
  function moved(){turns++;stuck()}
  function stuck(){clearTimeout(nudge);nudge=setTimeout(()=>{const k=mode()?'p':entry?.id+ch;if(document.hidden||!(book||mode())||!$('#card').hidden||!$('#panel').hidden||nudged===k||prefs.friend===false||voice)return;nudged=k;Friend.hop();Friend.say(mode()?'Hard part? Drag over one sentence and I’ll say it simply.':'Stuck? Drag over a sentence and I’ll say it simply.')},150000)}
  const act={watch:timer,books:quiz,map:()=>mode()?Paper.contents():contents(),glasses:()=>{if(mode())return Paper.zoom(1);const n=prefs.size>=26?17:prefs.size+1.5;Friend.say(n===17?'Small letters again.':'Bigger letters.');restyle(()=>prefs.size=n)},quill:()=>mode()||Tools.take('pen'),
    sound:on=>{if(on===true&&prefs.ambient!==false)return;ambient(prefs.ambient===false);Host.call('prefs',{prefs})},purr:()=>Sound.purr?.(),cup:()=>Friend.say('Good idea. Drink something.'),teapot:()=>Friend.say('Tea makes long chapters shorter.')};
  Object.assign(Scene.act,act);Focus.setup({show,done,back});
  return{menu,timer,quiz,aloud,hush,say,moved,stuck,begin,stop(){hush();Focus.stop();clearTimeout(nudge)}};
})();
