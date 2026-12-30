// Research papers with their real pages: figures, tables and formulas stay where they are. Click a word or drag over a hard sentence, the same as in a book.
const Paper=(()=>{
  let on=false,doc=null,P=null,io=null,turn=0,W=0,page=1,box=null,guides=null,seenPage=0,busy=false;const S={meta:{title:'',author:''}};
  const pdfjs=async()=>P||(P=await import(new URL('pdfjs/pdf.min.mjs',document.baseURI).href),P.GlobalWorkerOptions.workerSrc=new URL('pdfjs/pdf.worker.min.mjs',document.baseURI).href,P);
  const list=async()=>guides||(guides=await fetch('papers.json').then(r=>r.json()).then(x=>x.papers).catch(()=>[]));
  const guide=()=>on&&guides?.find(x=>x.id===entry.id);
  const wide=()=>Math.round(Math.min(innerWidth-40,860*Math.max(.62,Math.min(1.15,innerHeight/860)))*(prefs.zoom||1));
  const sheets=()=>[...box.querySelectorAll('.pg')];
  const wait=t=>{const d=el('div','getting');d.append(el('i','wait'),el('i','wait'),el('p','',t));box.replaceChildren(d);return d};
  async function open(o){
    opening=true;shut();$('#add').hidden=true;B.classList.toggle('win',!!o.win);Object.assign(prefs,o.prefs||{});entry={...o.entry};from=o.from;saved=o.words||[];if(entry.place)prefs.place=entry.place;else if(!prefs.chosen&&(o.night??matchMedia('(prefers-color-scheme: dark)').matches))prefs.place='candle';
    book=null;on=S.on=true;S.meta={title:entry.title,author:entry.author||''};box=$('#paper');box.hidden=false;B.classList.add('papers');dress();place(prefs.place);Tools.ready();Friend.ready();B.classList.toggle('alone',prefs.friend===false);$('[data-do=close]').textContent=o.back||'Research';heard();page=Math.max(1,entry.at||1);
    wait(entry.id.startsWith('my-')?'Opening your paper…':'Getting the paper from arxiv.org…');await Host.call('ready',{id:entry.id});seen(true);$('#place').style.opacity=$('#bar').style.opacity=1;opening=false;B.classList.add('here');Life.start(prefs.place);Host.call('opened');if(prefs.ambient!==false)Sound.start(prefs.place);await list();
    const ok=await load(o.find);if(ok){Help.stuck();if(!entry.when&&guide())help();keepPaper(true)}return ok;
  }
  async function load(find){
    const my=++turn;
    try{const u=await Host.call('paper',{id:entry.id});if(!u||u.error)throw Error(u?.error||'');const b=await fetch(u.url||u).then(r=>{if(!r.ok)throw Error('');return r.arrayBuffer()});if(my!==turn||!on)return false;doc=await(await pdfjs()).getDocument({data:new Uint8Array(b),isEvalSupported:false}).promise}
    catch(e){if(my!==turn||!on)return false;Friend.oops();const d=el('div','getting'),again=el('button','tab ink_','Try again');d.append(el('p','',e?.message||'The paper didn’t open. Check your internet and try again.'),again);again.onclick=()=>{wait('Getting the paper from arxiv.org…');load(find)};box.replaceChildren(d);return false}
    await lay();const n=find?await where_(find):0;to(n||page);return true;
  }
  async function lay(){
    const my=++turn;io?.disconnect();W=wide();const v=(await doc.getPage(1)).getViewport({scale:1});if(my!==turn)return;
    io=new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting?paint(x.target,my):wipe(x.target)),{root:box,rootMargin:'1200px 0px'});
    const l=[];for(let n=1;n<=doc.numPages;n++){const e=el('div','pg');e.style.width=W+'px';e.style.aspectRatio=v.width+' / '+v.height;e.dataset.n=n;e.setAttribute('role','group');e.setAttribute('aria-label','Page '+n);l.push(e)}box.replaceChildren(...l);l.forEach(e=>io.observe(e));
  }
  async function paint(e,my){
    if(e.busy||e.done)return;e.busy=true;
    try{const g=await doc.getPage(+e.dataset.n),v=g.getViewport({scale:W/g.getViewport({scale:1}).width}),k=Math.min(devicePixelRatio||1,2),c=el('canvas'),t=el('div','tl');if(my!==turn)return;c.width=v.width*k;c.height=v.height*k;await g.render({canvas:c,viewport:v,transform:[k,0,0,k,0,0]}).promise;
      const tc=await g.getTextContent();if(my!==turn)return;t.style.setProperty('--total-scale-factor',v.scale);t.style.setProperty('--scale-factor',v.scale);e.replaceChildren(c,t);await new P.TextLayer({textContentSource:tc,container:t,viewport:v}).render();t.querySelectorAll('br').forEach(b=>b.before(' '));e.done=true}
    catch{if(my===turn)e.replaceChildren(el('p','bad','This page couldn’t be drawn.'))}finally{e.busy=false}
  }
  const wipe=e=>{if(e.done&&!(lit&&e.contains(lit.startContainer))){e.done=false;e.replaceChildren()}};
  const now=()=>{const l=sheets(),y=innerHeight*.45;let a=0,z=l.length-1;while(a<z){const m=a+z>>1;if(l[m].getBoundingClientRect().bottom<y)a=m+1;else z=m}return a+1};
  function to(n,smooth){const e=sheets()[n-1];if(!e)return;box.scrollTo({top:e.offsetTop-66,behavior:smooth&&!calm.matches?'smooth':'instant'});page=n}
  const where=()=>doc?`Page ${page} of ${doc.numPages}.`+(page<doc.numPages?` ${doc.numPages-page===1?'One page':doc.numPages-page+' pages'} left, with the list of sources.`:' This is the last page.'):'One moment.';
  let keepingP=0;function keepPaper(go){clearTimeout(keepingP);keepingP=setTimeout(()=>{if(!on||!doc)return;Object.assign(entry,{at:page,ch:0,read:page>=doc.numPages?1:(page-1)/doc.numPages,part:`Page ${page} of ${doc.numPages}`,place:prefs.place,when:Date.now()});const e={...entry};delete e.cover;Host.call('keep',{entry:e})},go?0:600)}
  async function close(){
    if(!on||opening)return;opening=true;shut();Sound.quiet();Life.stop();Friend.hush();Help.stop();B.classList.remove('here');clearTimeout(keepingP);if(doc){Object.assign(entry,{at:page,read:page>=doc.numPages?1:(page-1)/doc.numPages,part:`Page ${page} of ${doc.numPages}`,when:Date.now()});const e={...entry};delete e.cover;await Host.call('keep',{entry:e})}
    await Host.call('leaving',{id:entry.id});turn++;io?.disconnect();if(!calm.matches)await landed([box.animate([{opacity:1},{opacity:0}],{duration:180}),$('#place').animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'})]);await Host.call('closed',{});seen(false);$('#place').getAnimations().forEach(a=>a.cancel());$('#place').style.opacity=$('#bar').style.opacity='';box.replaceChildren();box.hidden=true;on=S.on=false;B.classList.remove('papers');try{doc?.loadingTask.destroy()}catch{}doc=null;Scene.stop();opening=false;
  }
  function zoom(by){prefs.zoom=Math.max(.7,Math.min(1.9,Math.round(((prefs.zoom||1)+by*.15)*100)/100));Host.call('prefs',{prefs});if(!doc)return;const n=page;Friend.say(by>0?'Bigger pages.':'Smaller pages.');lay().then(()=>to(n))}
  // The simple start: what to read first, and the words you need.
  function help(){const g=guide();if(!g)return;panel('Start here',p=>{p.append(el('p','',g.why));const o=el('ol','steps');g.first.forEach(t=>o.append(el('li','',t)));p.append(o,el('h3','','Words you will meet'));const l=el('dl','words_');g.words.forEach(([w,m])=>l.append(el('dt','',w),el('dd','',m)));p.append(l,el('p','small_','Click any other word in the paper, or drag over a hard sentence.'))})}
  async function contents(){
    if(!doc)return;const raw=await doc.getOutline().catch(()=>null),items=[];const walk=(l,d)=>{for(const x of l||[]){items.push([x,d]);if(d<1)walk(x.items,d+1)}};walk(raw,0);
    panel(entry.title,p=>{if(entry.author)p.append(el('p','',entry.author));if(guide()){const b=el('button','job');b.append(el('b','','Help me start this paper'));b.onclick=help;p.append(b)}const l=el('div','list');
      for(const[x,d]of items){const b=el('button',d?'in':'',x.title);b.onclick=async()=>{shut();let t=x.dest;if(typeof t==='string')t=await doc.getDestination(t);if(!t)return;const n=(typeof t[0]==='object'?await doc.getPageIndex(t[0]):t[0])+1;to(n,true)};l.append(b)}
      if(!items.length)for(let n=1;n<=doc.numPages;n++){const b=el('button','','Page '+n);if(n===page)b.setAttribute('aria-current','true');b.onclick=()=>{shut();to(n,true)};l.append(b)}p.append(l);
      const f=el('input');f.type='search';f.placeholder='Find in this paper';f.setAttribute('aria-label','Find in this paper');f.onchange=async()=>{const n=await where_(f.value.trim(),page);if(n){shut();to(n,true)}else{f.value='';f.placeholder='Not in this paper'}};l.before(f)},btn('contents'))}
  async function where_(q,after=0){q=q.toLowerCase().replace(/\s+/g,' ').slice(0,60);if(!q)return 0;for(let i=1;i<=doc.numPages;i++){const n=(after+i-1)%doc.numPages+1,t=(await(await doc.getPage(n)).getTextContent()).items.map(x=>x.str+(x.hasEOL?' ':'')).join('').toLowerCase().replace(/\s+/g,' ');if(t.includes(q))return n}return 0}
  // A word cut in two at the end of a line is still one word.
  function whole(g){const n=g.endContainer,rest=n.nodeType===3?n.data.slice(g.endOffset):'x';if(!/^-?\s*$/.test(rest)||!(rest.includes('-')||/-$/.test(g.toString())))return g;const w=texts(n.parentElement.closest('.tl'));w.currentNode=n;let m;while((m=w.nextNode()))if(m.data.trim())break;const k=m&&/^\p{Ll}[\p{L}’]*/u.exec(m.data);if(k){g=g.cloneRange();g.setEnd(m,k[0].length)}return g}
  const lines=()=>{const e=sheets()[now()-1],f=e?.querySelector('.tl');if(!f)return[];const t=f.textContent,cut=/[^.!?]+(?:[.!?]+(?!\s)[^.!?]*)*[.!?]*\s*/g,out=[];let m;while((m=cut.exec(t)))if(/\p{L}{2}/u.test(m[0])){const a=m.index,b=a+m[0].trimEnd().length;out.push({t:m[0].replace(/-\s+(?=\p{Ll})/gu,''),g:()=>range(f,a,b)})}return out};
  addEventListener('DOMContentLoaded',()=>{});
  $('#paper').addEventListener('scroll',()=>{if(busy||!doc)return;busy=true;requestAnimationFrame(()=>{busy=false;if(!on||!doc)return;page=now();if(page!==seenPage){seenPage=page;Help.moved();keepPaper()}if(!$('#card').hidden&&lit)shut()})},{passive:true});
  document.addEventListener('wheel',e=>{if(on&&!e.target.closest('#paper,#panel,#card'))box.scrollTop+=e.deltaY},{passive:true});
  let down_=null;document.addEventListener('pointerdown',e=>{down_={x:e.clientX,y:e.clientY,open:!$('#card').hidden||!$('#panel').hidden}},true);
  document.addEventListener('click',e=>{if(!on||opening||e.target.closest('#card,#panel,#bar,#friend,.prop'))return;const s=getSelection(),t=e.target.closest('.tl');if(t&&s.rangeCount&&!s.isCollapsed&&s.toString().trim().length>1&&down_&&Math.hypot(e.clientX-down_.x,e.clientY-down_.y)>4){const g=s.getRangeAt(0).cloneRange();shut();return explain(g)}const w=t&&wordAt(e.clientX,e.clientY);shut();if(w)explain(whole(w))});
  document.addEventListener('keydown',e=>{if(!on||e.target.matches?.('textarea,input,select'))return;const k=e.key;if(k==='Escape'){if(!$('#card').hidden||!$('#panel').hidden)shut();else close();return}if((e.metaKey||e.ctrlKey)&&(k==='+'||k==='='||k==='-')){e.preventDefault();return zoom(k==='-'?-1:1)}if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('button')&&(k===' '||k==='Enter'))return;const by=k==='PageDown'||k===' '&&!e.shiftKey?.85:k==='PageUp'||k===' '?-.85:k==='ArrowDown'?.12:k==='ArrowUp'?-.12:0;if(by){e.preventDefault();box.scrollBy({top:innerHeight*by,behavior:calm.matches?'instant':'smooth'})}else if(k==='ArrowRight')to(Math.min(doc?.numPages||1,page+1),true);else if(k==='ArrowLeft')to(Math.max(1,page-1),true)});
  let size_=0;addEventListener('resize',()=>{if(!on||!doc)return;clearTimeout(size_);size_=setTimeout(()=>{if(Math.abs(wide()-W)<3)return;const n=page;lay().then(()=>to(n))},180)});
  // Your own paper: the first page becomes its cover.
  async function add(buf,name){const X=await pdfjs();let d;try{d=await X.getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false}).promise}catch(e){throw Error(e?.name==='PasswordException'?'This PDF has a password. Save a copy without it, then add that.':'This PDF didn’t open. It may be damaged.')}
    const g=await d.getPage(1),v=g.getViewport({scale:1}),k=640/v.width,c=el('canvas');c.width=640;c.height=Math.round(v.height*k);await g.render({canvas:c,viewport:g.getViewport({scale:k})}).promise;const m=(await d.getMetadata().catch(()=>null))?.info||{},title=(m.Title||'').trim().length>5&&!/^(microsoft word|untitled|arxiv)/i.test(m.Title)?m.Title.trim():name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' ');
    let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));const e={id:'my-p-'+Date.now().toString(36),title:title.slice(0,160),author:(m.Author||'').trim().slice(0,80),words:0,ch:0,at:0,read:0};const r=await Host.call('store',{entry:e,book:'{"paper":true}',cover:c.toDataURL('image/jpeg',.86),pdf:btoa(s)});d.loadingTask.destroy();return r}
  return Object.assign(S,{open,close,zoom,help,contents,where,guide,lines,add,on:false,left:where});
})();
