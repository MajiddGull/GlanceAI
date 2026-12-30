// The reader: one book, two pages, five places to read in. The same page runs inside the Mac and the Windows app.
// The app around it keeps the books, asks for meanings and saves words. Only the word and the text around it is ever sent.
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const calm=matchMedia('(prefers-reduced-motion: reduce)'),B=document.body,root=document.documentElement.style;
const Host={call:(cmd,a={})=>{const m={cmd,...a};if(window.webkit?.messageHandlers?.reader)return webkit.messageHandlers.reader.postMessage(m);if(parent!==window&&parent.readerCall)return Promise.resolve(parent.readerCall(m));return Promise.resolve(window.mockHost?.(m)??null)}};
const PLACES=[['rain','Rainy day','#F5F3EC','#26303A','Young'],['candle','Candlelight','#2C2016','#EAD9B9','Garamond'],['garden','Garden','#FFFCF2','#32362A','Alegreya'],['library','Old library','#F0E1C0','#2C2015','Fell'],['sea','By the sea','#FFFDF7','#20383C','Young'],['plain','Just the page','#FFFFFF','#2B2117','Literata']];
let plain=[],book=null,entry=null,ch=0,pg=0,two=true,busy=null,prefs={place:'rain',size:19,sound:false,chosen:false},saved=[],from=null,opening=false;
const wins=()=>({l:$('#book>.page.l'),r:$('#book>.page.r'),f:$('.leaf .front'),b:$('.leaf .back'),k:$('.lid .back')});

// ---------- Size of the pages ----------
let G={};
function measure(){
  const W=innerWidth,H=innerHeight;two=W>=940;B.classList.toggle('one',!two);
  const hand=W<600;B.classList.toggle('hand',hand);   // a phone: the page fills the screen
  const ph=Math.round(hand?H-72:Math.min(H-(H<620?74:96),900)),pw=Math.floor(hand?W-20:Math.min(two?(W-96)/2:W-72,ph*.72)),top=hand?54:Math.round(Math.max(56,(H-ph)/2+8));
  const k=+getComputedStyle(B).getPropertyValue('--k')||1,fs=Math.round(prefs.size*Math.min(1,.82+pw/3200)*k*2)/2,lh=Math.round(fs*1.56/ (k>1.05?1.03:1)),mo=hand?25:Math.round(pw*.105),mi=hand?25:Math.round(pw*.12),mt=Math.round(ph*(hand?.05:.075)),mb=Math.round(ph*(hand?.07:.095)),tw=pw-mo-mi,th=Math.floor((ph-mt-mb)/lh)*lh;
  G={pw,ph,tw,th,lh,fs};for(const[n,v]of Object.entries({pw,ph,bw:two?pw*2:pw,top,tw,th,lh,fs,mo,mt,mb}))root.setProperty('--'+n,v+'px');
}

const seen=on=>{B.classList.toggle('off',!on);$('#desk').style.visibility=book?'':'hidden'};   // kept in the layout, so pages can be counted before they show

// ---------- Filling a page ----------
function make(page){if(!page.querySelector('.win')){const w=el('div','win'),f=el('article','flow');f.lang='en';w.append(f);page.append(w,el('div','foot'),el('b'))}}
const curly=h=>/["']/.test(h)?h.replace(/<[^>]+>|(^|[\s(\[—–\-“‘]|&gt;)(["'])(?=[^\s<]|<i>)|"|'/g,(m,b,q,i)=>m[0]==='<'?m:q?b+(q==='"'?'“':'‘'):m==='"'?(/>$/.test(h.slice(Math.max(0,i-1),i))&&!/<\/[a-z]+>$/.test(h.slice(0,i).slice(-5))?'“':'”'):(/<(p|p [^>]*|br|i)>$/.test(h.slice(Math.max(0,i-14),i))?'‘':'’')):h;
function html(c){
  const t=c.t?`<header><i></i>${c.over?'<span></span>':''}<h2></h2></header>`:'';return t+curly(c.h);
}
function fill(page,c,n){
  make(page);const f=page.querySelector('.flow'),foot=page.querySelector('.foot');
  if(n<0||c<0||c>=book.chapters.length){page.dataset.c=page.dataset.n='';f.replaceChildren();foot.textContent='';Pen.draw(page);return}
  if(page.dataset.c!==String(c)){
    const x=book.chapters[c];f.innerHTML=html(x);if(x.over&&f.querySelector('header span'))f.querySelector('header span').textContent=x.over;if(x.t)f.querySelector('header h2').textContent=x.t;
    const p=f.querySelector(':scope>p');if(p&&!p.previousElementSibling?.matches('p')){p.classList.add('f');if(p.textContent.length>2.7*G.tw/(G.fs*.45)&&!p.matches('.v,.q')&&/^[“"‘']?\p{Lu}/u.test(p.textContent)&&f.firstElementChild!==p)p.classList.add('cap')}
    for(const q of f.querySelectorAll('p.q'))if(q.textContent===q.textContent.toUpperCase())q.classList.add('caps');
    page.dataset.c=c;
  }
  page.dataset.n=n;f.style.transform=`translateX(${-n*(G.tw+60)}px)`;
  const left=page.matches('.l'),of=pages(c);foot.textContent=n>=of?'':two&&left?(book.chapters[c].t||book.title):two||!left?`${n+1} of ${of}`:'';Pen.draw(page);
}
const counts=new Map();
function pages(c){
  if(counts.has(c))return counts.get(c);const f=[...document.querySelectorAll('#book>.page')].find(p=>p.dataset.c===String(c))?.querySelector('.flow');if(!f)return 1;
  const t=f.style.transform;f.style.transform='none';let far=0;const box=f.getBoundingClientRect().left;for(let e=f.lastElementChild;e&&!far;e=e.previousElementSibling)for(const r of e.getClientRects())far=Math.max(far,r.right-box);f.style.transform=t;
  const n=Math.max(1,Math.round((far+60)/(G.tw+60)));counts.set(c,n);return n;
}
function stale(){counts.clear();inked.clear();document.querySelectorAll('.page').forEach(p=>p.dataset.c='')}
function show(){
  const w=wins();w.r.dataset.c===String(ch)||fill(w.r,ch,0);const of=pages(ch);pg=Math.max(0,Math.min(pg,of-1));if(two)pg-=pg%2;
  if(two){fill(w.l,ch,pg);fill(w.r,ch,pg+1)}else fill(w.r,ch,pg);
  progress();marks();B.classList.toggle('first',!ch&&!pg);
}
function progress(){
  const w=book.chapters.map(c=>c.w),all=w.reduce((a,b)=>a+b,0)||1,done=w.slice(0,ch).reduce((a,b)=>a+b,0)+w[ch]*Math.min(1,pg/pages(ch));root.setProperty('--read',done/all);return done/all;
}

// ---------- Your place in the book, kept by letters so another size still finds it ----------
const texts=f=>document.createTreeWalker(f,NodeFilter.SHOW_TEXT);
function here(){
  if(!pg)return 0;const page=two?wins().l:wins().r;return Pen.at(page.querySelector('.flow'),page.querySelector('.win').getBoundingClientRect().left-1);
}
function pageOf(at){
  const f=wins().r.querySelector('.flow'),w=texts(f);let n,i=0;while((n=w.nextNode())){if(i+n.length>at){const g=document.createRange();g.setStart(n,at-i);g.setEnd(n,Math.min(n.length,at-i+1));const r=g.getClientRects()[0];if(!r)return 0;return Math.max(0,Math.floor((r.left-f.getBoundingClientRect().left+2)/(G.tw+60)))}i+=n.length}return 0;
}
let keeping;function keep(now){clearTimeout(keeping);const go=()=>{if(!book)return;Object.assign(entry,{ch,at:here(),read:progress(),part:book.chapters[ch].t||'',place:prefs.place,when:Date.now()});return Host.call('keep',{entry:{...entry}})};if(now)return go();keeping=setTimeout(go,500)}
function goTo(c,at=0){ch=Math.max(0,Math.min(c,book.chapters.length-1));pg=0;fill(wins().r,ch,0);if(at)pg=pageOf(at);show();keep()}

// ---------- Turning a page ----------
const ease='cubic-bezier(.42,.02,.22,1)';
let turned=0;
function turn(way){
  if(!book||opening)return;if(busy)busy();shut();const w=wins(),step=two?2:1,was=[ch,pg];let c=ch,p=pg+step*way;
  if(way>0&&p>=pages(ch)){c=ch+1;p=0;if(c>=book.chapters.length)return theEnd()}if(way<0&&p<0){c=ch-1;if(c<0)return}
  const leaf=$('.leaf');Sound.turn(way,performance.now()-turned<900);turned=performance.now();
  if(calm.matches){ch=c;pg=p<0?1e6:p;fill(w.r,ch,0);show();keep();return}
  // The turning sheet shows the old page on one side and the new one on the other; the pages under it are already right.
  const set=()=>{ch=c;if(p<0){fill(w.r,ch,0);p=pages(ch)-1}pg=p;show()};
  if(two){
    if(way>0){fill(w.f,was[0],was[1]+1);leaf.hidden=false;const keepL=[was[0],was[1]];set();fill(w.b,ch,pg);fill(w.l,...keepL)}
    else{fill(w.b,was[0],was[1]);leaf.hidden=false;leaf.style.transform='rotateY(-180deg)';set();fill(w.f,ch,pg+1);fill(w.r,was[0],was[1]+1)}
  }else if(way>0){fill(w.f,was[0],was[1]);leaf.hidden=false;set();fill(w.b,-1,-1)}else{leaf.hidden=false;leaf.style.transform='rotateY(-180deg)';set();fill(w.f,ch,pg);fill(w.r,was[0],was[1]);fill(w.b,-1,-1)}
  CSS.highlights?.delete('now');
  const T=two?680:520,a=way>0?[0,-180]:[-180,0],opt={duration:T,easing:ease,fill:'both'},run=[leaf.animate({transform:a.map(d=>`rotateY(${d}deg)`)},opt)];
  run.push(leaf.querySelector('.front>b').animate({opacity:way>0?[0,.2,.2]:[.2,.2,0]},opt),leaf.querySelector('.back>b').animate({opacity:way>0?[.2,.2,0]:[0,.2,.2]},opt));
  if(!two)for(const x of leaf.children)run.push(x.animate({opacity:way>0?[1,1,0]:[0,1,1]},opt));
  // Only the side that faces you is drawn: Safari's engine can show the words of both through each other.
  const [near,far]=way>0?['.front','.back']:['.back','.front'];
  if(two)run.push(leaf.querySelector(near).animate([{visibility:'visible'},{visibility:'visible',offset:.499},{visibility:'hidden',offset:.5},{visibility:'hidden'}],opt),leaf.querySelector(far).animate([{visibility:'hidden'},{visibility:'hidden',offset:.499},{visibility:'visible',offset:.5},{visibility:'visible'}],opt));
  const end=()=>{if(busy!==end)return;busy=null;run.forEach(r=>r.cancel());leaf.hidden=true;leaf.style.transform='';show();keep()};busy=end;landed(run).then(end);
}
function theEnd(){
  const n=saved.length;panel('The end',p=>{p.append(el('p','',`You finished ${book.title}.`+(n?` You looked up ${n===1?'one word':n+' words'} on the way.`:'')));const b=el('button','tab','Back to the library');b.style.cssText='background:#2B2117;color:#FFFBF2;height:38px';b.onclick=close;p.append(b)});entry.read=1;Host.call('keep',{entry:{...entry,ch,at:here(),read:1}});clearTimeout(keeping);
}

// ---------- Opening and closing: the cover you pressed comes to you and swings open ----------
const lidMs=1250;
function lid(open){
  const L=$('.lid'),img=L.querySelector('img'),w=wins();img.src=entry.cover||'';if(two){make(w.k);fill(w.k,ch,pg)}else fill(w.k,-1,-1);
  const desk=$('#book'),r=desk.getBoundingClientRect(),shutX=two?-G.pw/2:0,f=from&&from.w>10?from:null;
  const s=f?f.w/G.pw:.82,cx=f?f.x+f.w/2:innerWidth/2,cy=f?f.y+f.h/2:innerHeight/2+30,dx=cx-innerWidth/2,dy=cy-(parseFloat(getComputedStyle(desk).top)+G.ph/2);
  // Closed, the right half is the book, so its middle sits half a page left of the spread.
  const small=`translate(${dx+shutX*s}px,${dy}px) scale(${s})`,mid=`translate(${shutX}px,0) scale(1)`,wide='translate(0,0) scale(1)';
  L.hidden=false;const o={duration:lidMs,fill:'both',direction:open?'normal':'reverse'};
  const run=[desk.animate([{transform:small,easing:'cubic-bezier(.3,0,.2,1)'},{transform:mid,offset:.42,easing:'cubic-bezier(.45,0,.2,1)'},{transform:wide}],o),
    L.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(0deg)',offset:.36,easing:'cubic-bezier(.5,0,.2,1)'},{transform:'rotateY(-180deg)'}],o),
    $('#place').animate([{opacity:0},{opacity:1,offset:.45},{opacity:1}],o),$('#bar').animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],o)];
  // The left half does not exist until the cover lies on it.
  for(const e of[w.l,$('.block.l')])run.push(e.animate([{visibility:'hidden'},{visibility:'hidden',offset:.985},{visibility:two?'visible':'hidden'}],o));
  run.push(w.k.querySelector('b').animate([{opacity:.4},{opacity:.4,offset:.6},{opacity:0}],o));
  if(!two)for(const x of L.children)run.push(x.animate([{opacity:1},{opacity:1,offset:.66},{opacity:0,offset:.9},{opacity:0}],o));
  if(open)Sound.one('open',.42,{at:lidMs*.36/1000});else Sound.one('close',.6,{at:lidMs*.6/1000});
  if(!f)run.push(desk.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1}],o));
  return landed(run).then(()=>{if(open){run.forEach(x=>x.cancel());L.hidden=true}return()=>{run.forEach(x=>x.cancel());L.hidden=true}});
}
function place(p){prefs.place=p;B.dataset.place=p;const[a,b]=document.querySelectorAll('#place i'),on=a.classList.contains('on')?a:b,off=on===a?b:a;const u=p==='plain'?'none':`url(places/${p}.webp)`;if(on.dataset.p===p){on.classList.add('on');return}off.dataset.p=p;off.style.backgroundImage=u;off.classList.add('on');on.classList.remove('on')}
async function getBook(id){
  if(id.startsWith('my-')){const t=await Host.call('load',{id});return typeof t==='string'?JSON.parse(t):t}
  const r=await fetch(`books/${id}.bin`);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
}
async function open(o){
  // o: {entry, from, prefs, words, find}
  opening=true;shut();$('#add').hidden=true;B.classList.toggle('win',!!o.win);Object.assign(prefs,o.prefs||{});entry={...o.entry};from=o.from;saved=o.words||[];if(entry.place)prefs.place=entry.place;
  try{book=await getBook(entry.id)}catch(e){book=null}
  if(!book){opening=false;Host.call('closed',{error:'This book didn’t open. Try adding it again.'});return false}
  place(prefs.place);plain=[];await Pen.load();$('[data-do=close]').textContent=o.back||'Library';ch=Math.min(entry.ch||0,book.chapters.length-1);pg=0;
  await Promise.all(['Literata','Garamond','Alegreya','Crimson','Caslon','Fell','Young'].filter(f=>getComputedStyle(B).getPropertyValue('--text').includes(f)||getComputedStyle(B).getPropertyValue('--head').includes(f)).flatMap(f=>[document.fonts.load(`20px ${f}`),document.fonts.load(`italic 20px ${f}`)]));
  if(entry.cover){const i=$('.lid img');i.src=entry.cover;await i.decode().catch(()=>{})}
  Sound.paper=prefs.paper!==false;Sound.ready();measure();stale();let at=entry.at||0;if(o.find){const f=find(o.find);if(f){ch=f[0];at=f[1]}}fill(wins().r,ch,0);if(at)pg=pageOf(at);show();
  await Host.call('ready',{id:entry.id});seen(true);
  if(calm.matches){$('#place').style.opacity=$('#bar').style.opacity=1}else{await lid(true);$('#place').style.opacity=$('#bar').style.opacity=1}
  opening=false;Host.call('opened');keep();if(prefs.sound)Sound.start(prefs.place);if(!prefs.chosen){prefs.chosen=true;Host.call('prefs',{prefs});look(true)}return true;
}
async function close(){
  if(!book||opening)return;if(busy)busy();opening=true;shut();Sound.quiet();clearTimeout(keeping);await keep(true);const where=await Host.call('leaving',{id:entry.id});if(where!==undefined)from=where;
  $('#place').style.opacity=$('#bar').style.opacity='';let clear=null;if(!calm.matches)clear=await lid(false);await Host.call('closed',{});seen(false);clear?.();book=null;opening=false;
}
function find(s){const flat=x=>x.replace(/\s+/g,' '),want=flat(s).slice(0,70),d=el('div');for(let c=0;c<book.chapters.length;c++){if(!book.chapters[c].h.includes(want.slice(0,12).replace(/&/g,'&amp;')))continue;const x=book.chapters[c];d.innerHTML=html(x);if(x.over&&d.querySelector('header span'))d.querySelector('header span').textContent=x.over;if(x.t)d.querySelector('h2').textContent=x.t;const i=flat(d.textContent).indexOf(want);if(i>=0)return[c,d.textContent.indexOf(want.slice(0,24))>=0?d.textContent.indexOf(want.slice(0,24)):i]}return null}

// ---------- A word you don't know ----------
let job=0,lit=null;
const range=(p,a,b)=>{const w=texts(p),g=document.createRange();let n,i=0,on=false;while((n=w.nextNode())){const e=i+n.length;if(!on&&a<e){g.setStart(n,a-i);on=true}if(on&&b<=e){g.setEnd(n,b-i);return g}i=e}return null};
function wordAt(x,y){
  const g=document.caretRangeFromPoint?.(x,y),n=g?.startContainer;if(!n||n.nodeType!==3||!n.parentElement.closest('.flow'))return null;const s=n.data,ok=/[\p{L}\p{N}’'-]/u;let a=g.startOffset,b=a;while(a>0&&ok.test(s[a-1]))a--;while(b<s.length&&ok.test(s[b]))b++;
  while(a<b&&/[’'-]/.test(s[a]))a++;while(b>a&&/[’'-]/.test(s[b-1]))b--;if(a===b||!/\p{L}/u.test(s.slice(a,b)))return null;const r=document.createRange();r.setStart(n,a);r.setEnd(n,b);for(const q of r.getClientRects())if(x>=q.left-3&&x<=q.right+3&&y>=q.top-3&&y<=q.bottom+3)return r;return null;
}
function sentence(t,a,b){const end=/[.!?]["”’)]*\s+(?=["“‘(]?\p{Lu})/gu;let s=0,e=t.length,m;while((m=end.exec(t))){const at=m.index+m[0].length;if(/\b(Mr|Mrs|Ms|Dr|St|Prof|Sir|vs|etc|\p{Lu})\.\s*$/u.test(t.slice(Math.max(0,m.index-6),m.index+1)+' '))continue;if(at<=a)s=at;else if(m.index>=b-1){e=m.index+m[0].trimEnd().length;break}}return t.slice(s,e).trim()}
function explain(g){
  const p=(g.startContainer.nodeType===1?g.startContainer:g.startContainer.parentElement).closest('.flow p,.flow h4,.flow h2');if(!p)return;const pre=document.createRange();pre.setStart(p,0);pre.setEnd(g.startContainer,g.startOffset);
  const full=p.textContent,raw=g.toString(),a=pre.toString().length+raw.search(/[\p{L}\p{N}]/u),word=raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,''),b=a+word.length;if(!word)return;
  const my=++job;lit=g.cloneRange();if(window.Highlight)CSS.highlights.set('now',new Highlight(lit));getSelection().removeAllRanges();
  const c=$('#card'),h=el('h3'),m=el('div','mean'),at=Pen.spot(lit),had=at&&Pen.over(at),rs=lit.getClientRects(),r=rs[rs.length-1];h.append(el('span','',word.length>60?word.slice(0,58)+'…':word));m.append(el('i','wait'),el('i','wait'));c.className='';c.replaceChildren(h,m);if(had?.n){const q=el('p','mynote',had.n);c.append(q)}if(at)c.append(Pen.tools(at));c.hidden=false;put(c,r);
  if(!calm.matches)c.animate([{transform:'scale(.9) translateY(-4px)',opacity:0},{transform:'none',opacity:1}],{duration:190,easing:'cubic-bezier(.2,.9,.3,1)'});
  if(word.length>400){m.replaceChildren(el('p','','That’s a long piece. Pick a word or one sentence.'));return}
  Host.call('explain',{job:my,word,sentence:sentence(full,a,b).slice(0,700),around:full.slice(Math.max(0,a-420),b+420),id:entry.id,title:book.title,author:book.author||'',page:null});
}
function put(c,r){const w=c.offsetWidth,h=c.offsetHeight,x=Math.max(12,Math.min(r.left+r.width/2-w/2,innerWidth-w-12)),below=r.bottom+10+Math.max(h,190)<innerHeight-10;c.style.left=x+'px';c.style.top=below?r.bottom+10+'px':'';c.style.bottom=below?'':innerHeight-r.top+10+'px';c.style.setProperty('--ox',r.left+r.width/2-x+'px');c.style.setProperty('--oy',below?'0px':'100%')}
// The app sends the answer piece by piece: {job, text, done, error, action, saved}
function answer(a){
  if(a.job!==job||$('#card').hidden)return;const m=$('#card .mean');if(!m)return;
  if(a.error){const p=el('p','',a.error);m.replaceChildren(p);if(a.action){const b=el('button','go',a.action);b.onclick=()=>Host.call('action');m.append(b)}return}
  const L='In this sentence:',i=(a.text||'').indexOf(L),x=(i<0?a.text||'':a.text.slice(0,i)).replace(/\*/g,'').trim(),y=i<0?'':a.text.slice(i+L.length).replace(/\*/g,'').trim();if(!x)return;
  m.replaceChildren(el('p','',x));if(y)m.append(el('h4','','In this sentence'),el('p','',y));
  if(a.done&&a.saved){saved=saved.filter(w=>w.w.toLowerCase()!==a.saved.w.toLowerCase()||w.s!==a.saved.s);saved.unshift(a.saved);marks()}
}
// Words you saved keep a faint yellow in the book.
function marks(){
  if(!book)return;for(const p of(two?[wins().l,wins().r]:[wins().r]))if(p.querySelector('.win'))Pen.draw(p,!busy||busy===true);
  if(!window.Highlight||!book)return;const h=new Highlight;for(const page of(two?[wins().l,wins().r]:[wins().r])){if(page.dataset.c==='')continue;const f=page.querySelector('.flow'),t=f.textContent;for(const w of saved){if(!w.s)continue;const i=t.indexOf(w.s);if(i<0)continue;const j=t.slice(i,i+w.s.length+2).toLowerCase().indexOf(w.w.toLowerCase());if(j<0)continue;const g=range(f,i+j,i+j+w.w.length);if(g)h.add(g)}}CSS.highlights.set('mine',h);
}
function shut(){job++;if(done_){const f=done_;done_=null;f()}$('#card').hidden=true;CSS.highlights?.delete('now');lit=null;if(!$('#panel').hidden){$('#panel').hidden=true;document.querySelectorAll('#bar [aria-expanded]').forEach(b=>b.removeAttribute('aria-expanded'))}}

// ---------- Panels ----------
// Browsers stop moving things when the window is covered. A book must still open, so the move jumps to its end instead of waiting.
function landed(run){return new Promise(go=>{const jump=()=>{if(document.hidden)run.forEach(r=>{try{r.finish()}catch{}})},done=()=>{document.removeEventListener('visibilitychange',jump);clearTimeout(t);go()};
  const t=setTimeout(done,(run[0].effect.getComputedTiming().endTime||0)+600);document.addEventListener('visibilitychange',jump);run[0].finished.then(done,done);jump()})}
function panel(title,build,by){const p=$('#panel'),was=by&&by.getAttribute('aria-expanded');shut();if(was)return;if(by)by.setAttribute('aria-expanded','true');p.replaceChildren(el('h2','',title));build(p);p.hidden=false;p.scrollTop=0;if(!calm.matches)p.animate([{transform:'translateY(-8px)',opacity:0},{transform:'none',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'});p.querySelector('[aria-current]')?.scrollIntoView({block:'center'})}
const btn=n=>$(`[data-do=${n}]`);
function look(first){
  panel(first?'Where do you want to read?':'Look',p=>{
    if(first)p.append(el('p','','Pick a place. You can change it any time under Look.'));
    const g=el('div','places');for(const[id,name,bg,ink,f]of PLACES){const b=el('button'),s=el('span'),a=el('b','','Aa');s.style.backgroundImage=id==='plain'?'none':`url(places/${id}.webp)`;s.style.cssText+=`;--p:${bg};--i:${ink};--f:${f}`;s.append(a);b.append(s,name);b.setAttribute('aria-pressed',prefs.place===id);b.onclick=()=>{restyle(()=>place(id));g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(Sound.on)Sound.start(id)};g.append(b)}p.append(g);
    const size=el('div','row'),d=el('div');for(const[t,by,name]of[['A−',-1.5,'Smaller letters'],['A+',1.5,'Bigger letters']]){const b=el('button','',t);b.setAttribute('aria-label',name);b.onclick=()=>restyle(()=>prefs.size=Math.max(14.5,Math.min(28,prefs.size+by)));d.append(b)}size.append(el('span','','Letters'),d);
    const so=el('div','row'),e=el('div'),b=el('button','sw');const t=()=>b.textContent=prefs.sound?'Turn off':'Turn on';t();b.onclick=()=>{prefs.sound=!prefs.sound;prefs.sound?Sound.start(prefs.place):Sound.quiet();t();Host.call('prefs',{prefs})};e.append(b);so.append(el('span','','Sounds of the place'),e);
    const pa=el('div','row'),pe=el('div'),pb=el('button','sw'),pt=()=>pb.textContent=prefs.paper!==false?'Turn off':'Turn on';pt();pb.onclick=()=>{prefs.paper=prefs.paper===false;Sound.paper=prefs.paper;if(prefs.paper){Sound.ready();Sound.turn(1)}pt();Host.call('prefs',{prefs})};pe.append(pb);pa.append(el('span','','Paper and pen sounds'),pe);p.append(size,pa,so);
  },first?null:btn('look'));
}
async function restyle(change){const at=here();change();const s=getComputedStyle(B);await Promise.all(['--text','--head'].flatMap(v=>[document.fonts.load(`20px ${s.getPropertyValue(v)}`),document.fonts.load(`italic 20px ${s.getPropertyValue(v)}`)]));measure();stale();pg=0;fill(wins().r,ch,0);if(at)pg=pageOf(at);show();Host.call('prefs',{prefs});keep()}
function contents(){panel(book.title,p=>{if(book.author)p.append(el('p','',book.author));const l=el('div','list');book.chapters.forEach((c,i)=>{const b=el('button');if(c.over)b.append(el('small','',c.over));b.append(c.t||(i?'More of the book':'Start'));if(i===ch)b.setAttribute('aria-current','true');b.onclick=()=>{shut();goTo(i)};l.append(b)});seek(p,l);p.append(l)},btn('contents'))}
// Find words anywhere in the book.
function seek(p,list){
  const i=el('input'),out=el('div','list');i.type='search';i.placeholder='Find in this book';i.setAttribute('aria-label','Find in this book');out.hidden=true;let t;p.append(i,out);
  i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const q=i.value.trim().toLowerCase();list.hidden=q.length>1;out.hidden=!list.hidden;if(out.hidden)return;out.replaceChildren();let n=0;const d=el('div');
    for(let c=0;c<book.chapters.length&&n<60;c++){const x=book.chapters[c];if(!plain[c]){d.innerHTML=html(x).replace(/<img[^>]*>/g,'');if(x.over&&d.querySelector('header span'))d.querySelector('header span').textContent=x.over;if(x.t)d.querySelector('h2').textContent=x.t;plain[c]=d.textContent}const gap=s=>s.replace(/([.!?:;”’"])(?=[\p{Lu}“‘])/gu,'$1 ');
      const T=plain[c],low=T.toLowerCase().replace(/’/g,"'"),w=q.replace(/’/g,"'");for(let a=low.indexOf(w);a>=0&&n<60;a=low.indexOf(w,a+w.length)){n++;const b=el('button');b.append((a>34?'…':'')+gap(T.slice(Math.max(0,a-34),a).replace(/^\S*\s/,'')),el('mark','',T.slice(a,a+w.length)),gap(T.slice(a+w.length,a+w.length+60).replace(/\s\S*$/,''))+'…');if(x.t)b.append(el('small','',x.t));b.onclick=()=>{shut();goTo(c,a);const g=[wins().l,wins().r].filter(p=>p.dataset.c===String(c)).map(p=>range(p.querySelector('.flow'),a,a+w.length)).filter(Boolean);if(g.length&&window.Highlight)CSS.highlights.set('now',new Highlight(...g))};out.append(b)}}
    if(!n)out.append(el('p','','Not in this book.'))},160)};
}

// ---------- Add a book ----------
function add(o={}){
  B.classList.toggle('win',!!o.win);seen(true);const a=$('#add'),f=el('form'),d=el('label','drop'),i=el('input'),t=el('textarea'),n=el('input'),err=el('p','err'),go=el('button','go','Make it a book'),no=el('button','no','Cancel'),ends=el('div','ends');
  i.type='file';i.accept='.epub,.pdf,.txt,application/pdf,application/epub+zip,text/plain';d.append(i,el('div','','Drop a book here, or click to choose'));d.lastChild.append(el('small','','EPUB, PDF or text file'));t.placeholder='Or paste a poem, a story or an article';n.type='text';n.placeholder='Its name';n.hidden=true;go.hidden=true;go.type='submit';no.type='button';ends.append(go,no);err.setAttribute('role','alert');
  t.oninput=()=>n.hidden=go.hidden=t.value.trim().length<20;f.append(el('h2','','Add a book'),el('p','','It stays on this computer. When you click a word, only that word and the lines around it are sent to get its meaning.'),d,t,n,err,ends);a.replaceChildren(f);a.hidden=false;
  const work=async make=>{err.textContent='';d.lastChild.replaceChildren('Making your book…',el('small','',' '));f.inert=true;try{const b=await make(s=>d.lastChild.lastChild.textContent=s),cover=b.cover;delete b.cover;const e=await Host.call('store',{entry:{id:b.id,title:b.title,author:b.author,words:b.words,ch:0,at:0,read:0,when:Date.now()},book:JSON.stringify(b),cover});from=null;a.hidden=true;await open({entry:e,prefs,win:o.win,words:[]})}catch(e){f.inert=false;d.lastChild.replaceChildren('Drop a book here, or click to choose',el('small','','EPUB, PDF or text file'));err.textContent=e.say||'This file didn’t open. Try an EPUB, or paste the text.'}};
  i.onchange=()=>i.files[0]&&work(s=>Import.file(i.files[0],s));f.onsubmit=e=>{e.preventDefault();work(()=>Import.text(t.value.slice(0,3e6),n.value.trim()))};no.onclick=()=>{a.hidden=true;seen(!!book);if(!book)Host.call('closed',{})};
  a.take=file=>work(s=>Import.file(file,s));if(!calm.matches){a.animate([{opacity:0},{opacity:1}],{duration:180});f.animate([{transform:'translateY(26px) rotate(-.6deg)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'})}
  if(o.blob)a.take(o.blob);if(o.url)fetch(o.url).then(r=>r.blob()).then(b=>a.take(new File([b],o.name)));
}

// ---------- Hands ----------
document.addEventListener('dragover',e=>{e.preventDefault();$('#add').classList.toggle('over',true)});document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#add').classList.remove('over')});
document.addEventListener('drop',e=>{e.preventDefault();$('#add').classList.remove('over');const f=e.dataTransfer.files[0];if(!f||opening)return;if($('#add').hidden)add({win:B.classList.contains('win')});$('#add').take(f)});
let down=null;document.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY,open:!$('#card').hidden||!$('#panel').hidden});
document.addEventListener('click',e=>{
  if(!e.target.isConnected)return;   // the button you pressed has already changed the card
  const b=e.target.closest('[data-do]');if(b){({close,contents,notes:Pen.panel,ribbon:Pen.ribbon,look:()=>look()})[b.dataset.do]();return}if(e.target.closest('#card,#panel,#add')||!book||opening)return;if(e.target.closest('#prev'))return turn(-1);if(e.target.closest('#next'))return turn(1);
  const sl=e.target.closest('.slip');if(sl){const x=pens[+sl.dataset.pen];shut();if(x)Pen.note(x,sl.getBoundingClientRect());return}
  const page=e.target.closest('.page');if(busy)return;const s=getSelection();if(s.rangeCount&&!s.isCollapsed&&s.toString().trim().length>1&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>4){const g=s.getRangeAt(0).cloneRange();shut();return Pen.pick(g)}if(swiped)return;
  const w=page&&wordAt(e.clientX,e.clientY);if(w){shut();return explain(w)}if(down?.open)return shut();if(!page)return;const r=page.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(two){if(page.matches('.r')&&x>.86)turn(1);if(page.matches('.l')&&x<.14)turn(-1)}else if(x>.86)turn(1);else if(x<.14)turn(-1);
});
document.addEventListener('keydown',e=>{
  if(!$('#add').hidden){if(e.key==='Escape')$('#add .no').click();return}if(!book)return;const k=e.key;if(e.target.matches?.('textarea,input')){if(k==='Escape')shut();return}if(k==='Escape'){if(!$('#card').hidden||!$('#panel').hidden)shut();else close();return}if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('button')&&(k===' '||k==='Enter'))return;
  if(k==='ArrowRight'||k==='PageDown'||k===' '&&!e.shiftKey){e.preventDefault();turn(1)}else if(k==='b'||k==='B')Pen.ribbon();else if(k==='ArrowLeft'||k==='PageUp'||k===' '){e.preventDefault();turn(-1)}
});
// Fingers: swipe to turn, hold and drag to pick words.
let touch=null,swiped=false,picking;addEventListener('touchstart',e=>{swiped=false;touch=e.touches.length===1&&!e.target.closest('#panel,#card,#add')?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:e.timeStamp}:null},{passive:true});
addEventListener('touchend',e=>{if(!touch||!book)return;const p=e.changedTouches[0],dx=p.clientX-touch.x,dy=p.clientY-touch.y;if(e.timeStamp-touch.t<600&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.6&&getSelection().isCollapsed){swiped=true;turn(dx<0?1:-1);setTimeout(()=>swiped=false,400)}touch=null},{passive:true});
document.addEventListener('selectionchange',()=>{if(!matchMedia('(hover: none)').matches)return;clearTimeout(picking);picking=setTimeout(()=>{const s=getSelection();if(!book||busy||opening||!s.rangeCount||s.isCollapsed||s.toString().trim().length<2||!s.anchorNode.parentElement?.closest('.flow'))return;Pen.pick(s.getRangeAt(0).cloneRange())},420)});
let roll=0,rested=0;document.addEventListener('wheel',e=>{if(!book||e.target.closest('#panel,#card,#add'))return;e.preventDefault();const n=performance.now();if(n-rested<60&&roll===null){rested=n;return}if(n-rested>140)roll=0;rested=n;if(roll===null)return;roll+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(roll)>46){const w=Math.sign(roll);roll=null;turn(w)}},{passive:false});
let sizing;addEventListener('resize',()=>{if(!book||opening)return;if($('#card.note:not([hidden])')&&B.classList.contains('hand'))return;const at=entry.at||0;if(busy)busy();shut();cancelAnimationFrame(sizing);sizing=requestAnimationFrame(()=>{measure();stale();pg=0;fill(wins().r,ch,0);if(at)pg=pageOf(at);show()})});
window.Reader={open,add,answer,close,turn,isOpen:()=>!!book};
seen(false);Host.call('loaded');
