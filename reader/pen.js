// What you do to a book with a pen in your hand: highlight, underline, write in the margin, leave a ribbon, copy out a line you love.
// Kept by letters in a chapter ({k:'h',c,a,b,t,p,n,d} for ink, {k:'r',c,a,t,d} for a ribbon), so another letter size still finds them.
const INKS=[['y','Yellow'],['p','Pink'],['g','Green'],['b','Blue'],['u','Underline']];
let pens=[],inked=new Map(),done_=null,lastInk='y',fresh=null,picked=null;
const Pen={
  past:[],was:'[]',
  async load(){pens=[];inked.clear();laid.clear();Pen.past=[];try{const t=await Host.call('pens',{id:entry.id}),l=typeof t==='string'?JSON.parse(t):t;if(Array.isArray(l))pens=l.filter(x=>x&&Number.isInteger(x.c)&&Number.isInteger(x.a)&&(x.k!=='d'||Array.isArray(x.s)))}catch{}Pen.was=JSON.stringify(pens)},
  // Every change can be taken back, forty steps deep.
  save(noted){const now=JSON.stringify(pens);if(!noted&&now!==Pen.was){Pen.past.push(Pen.was);if(Pen.past.length>40)Pen.past.shift()}Pen.was=now;inked.clear();Host.call('penKeep',{id:entry.id,pens:now});marks()},
  undo(){const t=Pen.past.pop();if(!t)return;shut();pens=JSON.parse(t);laid.clear();Pen.save(true);Sound.one('mark2',.16,{rate:1.35});Tools.undoable()},
  // The first letter of this flow that starts at or after x.
  at(f,x){const w=texts(f),g=document.createRange();let n,at=0;while((n=w.nextNode())){g.selectNodeContents(n);const rs=g.getClientRects(),z=rs[rs.length-1];if(z&&z.right>x&&n.data.trim()){let a=0,b=n.length;while(a<b){const m=a+b>>1;g.setStart(n,m);g.setEnd(n,Math.min(n.length,m+1));const r=g.getClientRects()[0];if(r&&r.left>=x)b=m;else a=m+1}if(a<n.length)return at+a}at+=n.length}return at},
  span(page){const k=page.dataset.c+':'+page.dataset.n+':s';if(!inked.has(k)){const f=page.querySelector('.flow'),b=page.querySelector('.win').getBoundingClientRect();inked.set(k,[+page.dataset.n?Pen.at(f,b.left-1):0,Pen.at(f,b.right+1)])}return inked.get(k)},
  // Where a selection lies: chapter, first and last letter, and its words.
  spot(g){
    const flow=n=>(n.nodeType===1?n:n.parentElement)?.closest('.flow'),len=(f,n,o)=>{const r=document.createRange();r.setStart(f,0);r.setEnd(n,o);return r.toString().length},f=flow(g.startContainer);if(!f)return null;
    const page=f.closest('.page'),e=flow(g.endContainer),same=e&&e.closest('.page').dataset.c===page.dataset.c;let a=len(f,g.startContainer,g.startOffset),b=same?len(e,g.endContainer,g.endOffset):Pen.span(page)[1];
    const all=f.textContent;while(a<b&&/\s/.test(all[a]))a++;while(b>a&&/\s/.test(all[b-1]))b--;if(b<=a)return null;
    // Whole words, the way a hand would do it.
    // A title and the first line touch in the text, so a word never reaches out of its own paragraph.
    const cell=i=>{const n=range(f,i,i+1)?.startContainer,p=n&&n.parentElement.closest('p,h2,h4,span');if(!p||!f.contains(p))return[0,all.length];const z=len(f,p,0);return[z,z+p.textContent.length]},lo=cell(a)[0],hi=cell(b-1)[1];
    const L=/[\p{L}\p{N}]/u;while(a>lo&&L.test(all[a])&&L.test(all[a-1]))a--;while(b<hi&&L.test(all[b-1])&&L.test(all[b]))b++;while(b<hi&&/[.,;:!?”’")]/.test(all[b]))b++;
    const r=range(f,a,b);return{c:+page.dataset.c,a,b,t:(r?r.cloneContents():0)?words_(r):all.slice(a,b)};
  },
  spotStart:(f,p)=>{const r=document.createRange();r.setStart(f,0);r.setEnd(p,0);return r.toString().length},
  over:s=>pens.find(x=>x.k==='h'&&x.c===s.c&&x.a<=s.a&&x.b>=s.b)||pens.find(x=>x.k==='h'&&x.c===s.c&&x.a<s.b&&x.b>s.a),
  ink(s,p,dry){
    const old=Pen.over(s);if(old&&old.a<=s.a&&old.b>=s.b){old.p=p;lastInk=p;fresh=dry?null:old;Pen.save();fresh=null;Pen.hear(p);return old}
    // Marking over an older mark makes one longer mark, like on paper.
    const hit=pens.filter(x=>x.k==='h'&&x.c===s.c&&x.a<s.b&&x.b>s.a),a=Math.min(s.a,...hit.map(x=>x.a)),b=Math.max(s.b,...hit.map(x=>x.b)),n=hit.map(x=>x.n).filter(Boolean).join('\n');
    const f=[wins().l,wins().r].find(q=>q.dataset.c===String(s.c))?.querySelector('.flow'),r=f&&range(f,a,b),x={k:'h',c:s.c,a,b,t:(r?words_(r):s.t).slice(0,4000),p,n,d:Date.now()};
    pens=pens.filter(y=>!hit.includes(y));pens.push(x);fresh=dry?null:x;lastInk=p;Pen.save();fresh=null;Pen.hear(p);return x;
  },
  hear(p){Sound.mark(document.querySelectorAll('#book>.page .ink i.new').length||1,p)},
  drop(x){Sound.one('mark2',.16,{rate:1.35});pens=pens.filter(y=>y!==x);Pen.save()},
  // The ink on one page, measured while the page lies flat and kept for when it turns.
  draw(page,flat){
    if(!page.querySelector('.ink')){page.querySelector('.win').prepend(el('div','ink'));const d=document.createElementNS('http://www.w3.org/2000/svg','svg');d.setAttribute('class','draw');page.append(d,el('div','slips'))}
    const ink=page.querySelector('.ink'),slips=page.querySelector('.slips'),art=page.querySelector('.draw'),k=page.dataset.c+':'+page.dataset.n;
    if(page.dataset.c===''){ink.replaceChildren();slips.replaceChildren();slips.dataset.v='';art.replaceChildren();return}
    if(flat&&!inked.has(k)){
      const f=page.querySelector('.flow'),w=page.querySelector('.win').getBoundingClientRect(),P=page.getBoundingClientRect(),i=[],s=[],art_=[],mine=pens.filter(x=>x.c===+page.dataset.c),[from_,to]=mine.length?Pen.span(page):[0,0];
      for(const x of mine){
        if(x.k==='r'){if(x.a>=from_&&x.a<Math.max(to,from_+1))s.push(Silk.svg());continue}
        if(x.k==='d'){if(+page.dataset.n<pages(x.c)&&x.a>=from_&&x.a<Math.max(to,from_+1))art_.push(Tools.lay(page,x));continue}
        if(x.b<=from_||x.a>=to)continue;const g=range(f,Math.max(x.a,from_),Math.min(x.b,to));if(!g)continue;const L=[];
        for(const r of g.getClientRects()){if(r.width<1||r.right<w.left||r.left>w.right)continue;const m=r.top+r.height/2,q=L.find(q=>Math.abs(q.m-m)<G.lh*.45);if(q){q.l=Math.min(q.l,r.left);q.r=Math.max(q.r,r.right)}else L.push({m,l:r.left,r:r.right})}
        // A big first letter stands beside its lines, so their ink starts under it.
        const z=L[0],by=z&&f.querySelector('p.cap')&&z.r-z.l<G.lh*2?L.filter(q=>q!==z&&q.l>=z.r-6&&q.l-z.r<G.lh*.6):[];if(by.length){L.shift();by.forEach(q=>q.l=z.l)}
        // Safari counts the big letter to its middle line, so the lines beside it reach as far.
        const cap=f.querySelector('p.cap'),top=cap&&cap.getClientRects()[0]?.top,side=cap?L.filter(q=>q.m>top&&q.m<top+G.lh*3):[],far=Math.min(...side.map(q=>q.l)),gap=Math.max(...side.map(q=>q.l))-far;if(side.length>1&&gap>8&&gap<G.lh*3&&Pen.spotStart(f,cap)>=x.a)side.forEach(q=>q.l=far);
        L.forEach((q,j)=>i.push(`<i class="p-${x.p}${x===fresh?' new':''}" data-pen="${pens.indexOf(x)}" style="left:${(q.l-w.left-2).toFixed(1)}px;top:${(q.m-w.top-G.fs*.66).toFixed(1)}px;width:${(q.r-q.l+4).toFixed(1)}px;height:${(G.fs*1.3).toFixed(1)}px;--j:${j}"></i>`));
        if(x.n&&x.a>=from_&&L[0])s.push(`<button class="slip p-${x.p}" data-pen="${pens.indexOf(x)}" aria-label="Your note" style="top:${(L[0].m-P.top-13).toFixed(1)}px"></button>`);
      }
      inked.set(k,[i.join(''),s.join(''),art_.join('')]);if(fresh)setTimeout(()=>{const v=inked.get(k);if(v)v[0]=v[0].replaceAll(' new','')});
    }
    const v=inked.get(k)||['','',''];ink.innerHTML=v[0];art.innerHTML=v[2];if(slips.dataset.v!==v[1]){slips.dataset.v=v[1];slips.innerHTML=v[1]}
    if(page.parentElement.id==='book')B.classList.toggle('ribboned',!!document.querySelector('#book>.page.r .ribbon'));
  },
  ribbon(){
    const page=two?wins().l:wins().r,[a]=Pen.span(page),z=Pen.span(wins().r)[1]||a+1,on=pens.filter(x=>x.k==='r'&&x.c===ch&&x.a>=a&&x.a<Math.max(z,a+1));if(on.length){Sound.one('ribbon',.24,{rate:1.2,pan:.4});pens=pens.filter(x=>!on.includes(x));Pen.save();return}
    const at=two&&wins().r.dataset.n<pages(ch)?Math.max(a,Pen.span(wins().r)[0]):a,f=wins().r.querySelector('.flow');pens.push({k:'r',c:ch,a:at,t:f.textContent.slice(at,at+90).trim(),d:Date.now()});Pen.save();Sound.one('ribbon',.42,{pan:.4});
    document.querySelectorAll('#book>.page .ribbon').forEach(r=>Silk.move(r,{drop:true,push:3}));
  },
  // The row of inks and what else you can do with these words.
  tools(s,close_){
    // On a phone the pens below are the only place for colours.
    const box=el('div','tools'),few=!close_||B.classList.contains('hand'),row=el('div','inks'),more=el('div','more');let x=Pen.over(s);
    const paint=()=>{x=Pen.over(s);row.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',!!x&&x.p===b.dataset.p));off.hidden=!x};
    for(const[p,name]of INKS){const b=el('button','p-'+p);b.dataset.p=p;b.title=name;b.setAttribute('aria-label',name);b.append(el('i'));b.onclick=()=>{if(x&&x.p===p)Pen.drop(x);else Pen.ink(s,p);if(close_)shut();else paint()};row.append(b)}
    const add=(t,f)=>{const b=el('button','',t);b.onclick=f;more.append(b);return b};
    add(x?.n?'Your note':'Note',()=>x?Pen.note(x):Pen.note(Pen.ink(s,'u'),null,true));add('Copy',e=>{Host.call('copy',{text:(x?x.t:s.t)});e.target.textContent='Copied'});if((x?x.t:s.t).length<=420)add('Picture',()=>Pen.picture(x?x.t:s.t));
    const off=add('Remove',()=>{Pen.drop(x);shut()});off.className='off_';if(!few)box.append(row);box.append(more);paint();return box;
  },
  // You dragged over some words.
  pick(g){
    const s=Pen.spot(g);if(!s)return;shut();picked=s;B.classList.add('picked');if(window.Highlight&&B.classList.contains('hand')){const f=g.startContainer.parentElement?.closest('.flow'),r=f&&range(f,s.a,s.b);CSS.highlights.set('now',new Highlight(r||g.cloneRange()))}const rs=[...g.getClientRects()].filter(r=>r.width>1&&r.left>=0&&r.right<=innerWidth),r=rs[rs.length-1]||g.getBoundingClientRect(),c=$('#card'),ask=g.cloneRange();
    c.replaceChildren(Pen.tools(s,true));if(s.t.length<=400){const b=el('button','ask',B.classList.contains('hand')?'What is this?':'What does this mean?');b.onclick=()=>{shut();explain(ask)};B.classList.contains('hand')?c.prepend(b):c.append(b)}c.className='pick';c.hidden=false;put(c,r);pop(c);
  },
  // The pen you touch paints the words you picked, once, in that colour.
  paint(t){const s=picked,x=Pen.over(s);getSelection().removeAllRanges();shut();if(t==='rub'){if(x)Pen.drop(x)}else Pen.ink(s,t)},
  note(x,r,made){
    if(!r){const i=[...document.querySelectorAll('#book>.page .ink')].flatMap(k=>[...k.children]).find(i=>i.getBoundingClientRect().width&&i.className.includes('p-'+x.p));const b=$('#card').getBoundingClientRect();r=b.width?{left:b.left,width:b.width,top:b.top,bottom:b.top-10}:i?.getBoundingClientRect()}
    shut();const c=$('#card'),q=el('blockquote','',x.t.length>150?x.t.slice(0,148)+'…':x.t),t=el('textarea'),row=el('div','more'),ok=el('button','','Done'),off=el('button','','Remove note');t.value=x.n||'';t.placeholder='Write in the margin';t.maxLength=2000;t.rows=3;t.setAttribute('aria-label','Your note');
    ok.onclick=()=>shut();off.onclick=()=>{t.value='';shut()};row.append(ok);if(x.n)row.append(off);c.className='note';c.replaceChildren(q,t,row);c.hidden=false;put(c,r||{left:innerWidth/2,width:0,top:200,bottom:200});pop(c);t.focus({preventScroll:true});
    done_=()=>{const n=t.value.trim();if(made&&!n)Pen.drop(x);else if(n!==(x.n||'')){x.n=n;Pen.save()}};
  },
  // A line you love, as a picture in the place where you read it.
  async picture(t){
    shut();const c=document.createElement('canvas'),g=c.getContext('2d'),S=getComputedStyle(B),v=n=>S.getPropertyValue(n).trim(),W=c.width=1080,H=c.height=1350,face=v('--text'),px=92,pw=W-px*2;t=t.replace(/\s+/g,' ').trim();if(/^\p{Ll}/u.test(t))t='…'+t;if(/[,;:]$/.test(t))t=t.slice(0,-1)+'…';
    g.fillStyle=prefs.place==='plain'?'#E8DDC5':v('--paper');g.fillRect(0,0,W,H);if(prefs.place!=='plain')try{const i=new Image;i.src=`places/${prefs.place}.webp`;await i.decode();const s=Math.max(W/i.width,H/i.height)*1.02;g.drawImage(i,(W-i.width*s)/2,(H-i.height*s)/2,i.width*s,i.height*s)}catch{}
    await Promise.all([document.fonts.load(`40px ${face}`),document.fonts.load(`40px ${v('--head')}`)]);let fs=66,L;const inner=pw-150;do{g.font=`${fs}px ${face}, serif`;L=[];let l='';for(const w of t.split(' ')){if(l&&g.measureText(l+' '+w).width>inner){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);fs-=2}while(L.length*(fs+2)*1.5>720&&fs>26);fs+=2;
    const lh=fs*1.5,ph=L.length*lh+300,y=(H-ph)/2;g.save();g.shadowColor='rgba(20,12,4,.5)';g.shadowBlur=70;g.shadowOffsetY=30;g.fillStyle=v('--paper');g.beginPath();g.roundRect(px,y,pw,ph,10);g.fill();g.restore();
    const x=px+75;g.textBaseline='middle';L.forEach((l,i)=>{const m=y+95+lh*(i+.5),w=g.measureText(l).width;g.fillStyle=v('--i'+(lastInk==='u'?'y':lastInk));g.beginPath();g.roundRect(x-9,m-fs*.6,w+18,fs*1.2,[9,5,11,6]);g.fill()});g.fillStyle=v('--ink');g.font=`${fs}px ${face}, serif`;L.forEach((l,i)=>g.fillText(l,x,y+95+lh*(i+.5)));
    g.font=`34px ${v('--head')}, serif`;g.fillText(clip_(g,book.title,inner),x,y+ph-108);g.fillStyle=v('--soft');g.font=`27px ${face}, serif`;if(book.author)g.fillText(clip_(g,book.author,inner-300),x,y+ph-64);g.textAlign='right';g.font='24px Literata, serif';g.fillText('Read with Glance',px+pw-75,y+ph-64);
    const png=c.toDataURL('image/png'),name=(book.title+' '+t.split(' ').slice(0,4).join(' ')).replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,60);
    panel('A line you love',p=>{const i=el('img','shot');i.src=png;i.alt=t;const a=el('button','tab ink_','Save picture'),b=el('button','tab','Copy picture'),d=el('div','two');a.onclick=async()=>{if(await Host.call('picture',{png,name})!==false)a.textContent='Saved'};b.onclick=async()=>{if(await Host.call('picture',{png,name,copy:true})!==false)b.textContent='Copied'};d.append(a,b);p.append(i,d)});
  },
  // Everything you marked, in the order of the book.
  panel(){
    const ink=pens.filter(x=>x.k==='h').sort((a,b)=>a.c-b.c||a.a-b.a),rib=pens.filter(x=>x.k==='r').sort((a,b)=>a.c-b.c||a.a-b.a),art=[];
    // Strokes made close together are one drawing.
    for(const x of pens.filter(x=>x.k==='d').sort((a,b)=>a.c-b.c||a.a-b.a)){const l=art[art.length-1];if(l&&l.c===x.c&&x.a-l.z<500){l.z=x.a}else art.push({...x,z:x.a})}const n=ink.length+rib.length+saved.length+art.length;
    panel('Your notes',p=>{
      if(!n){p.append(el('p','','Pick some words, then touch a marker to paint them. Or take the pen and draw. Tap a word to see what it means. Tap the top corner of a page to leave a ribbon. It all collects here.'));return}
      const sec=(t,items,one)=>{if(!items.length)return;p.append(el('h3','',t));const l=el('div','list');for(const x of items){const b=el('button');one(b,x);l.append(b)}p.append(l)},go=x=>{shut();goTo(x.c,x.a)};
      sec('Ribbons',rib,(b,x)=>{b.append(el('span','rib'),(x.t||'').slice(0,64)+'…');if(book.chapters[x.c]?.t)b.append(el('small','',book.chapters[x.c].t));b.onclick=()=>go(x)});
      sec('Highlights',ink,(b,x)=>{const m=el('span','hl p-'+x.p,x.t.length>180?x.t.slice(0,178)+'…':x.t);b.append(m);if(x.n)b.append(el('em','',x.n));b.onclick=()=>go(x)});
      sec('Drawings',art,(b,x)=>{b.append('By “'+(x.t||'').slice(0,60)+'…”');if(book.chapters[x.c]?.t)b.append(el('small','',book.chapters[x.c].t));b.onclick=()=>go(x)});
      sec('Words you looked up',saved,(b,w)=>{b.append(el('mark','',w.w),el('small','',(w.m||'').split('In this sentence:')[0].trim()));b.onclick=()=>{const f=w.s&&find(w.s);shut();if(f)goTo(...f)}});
      const all=el('button','tab ink_ all','Copy everything');all.onclick=()=>{const L=[book.title+(book.author?', '+book.author:'')];let c=-1;for(const x of ink){if(x.c!==c){c=x.c;if(book.chapters[c].t)L.push('',book.chapters[c].t)}L.push('','“'+x.t+'”');if(x.n)L.push('Note: '+x.n)}if(saved.length){L.push('','Words');for(const w of saved)L.push(`${w.w}: ${(w.m||'').split('In this sentence:')[0].trim()}`)}Host.call('copy',{text:L.join('\n')});all.textContent='Copied'};if(ink.length||saved.length)p.append(all);
    },btn('notes'));
  },
};
const words_=r=>{const d=el('div');d.append(r.cloneContents());d.querySelectorAll('p,br,h4,h2,header,hr').forEach(x=>x.after(' '));return d.textContent.replace(/\s+/g,' ').trim()};
const clip_=(g,s,w)=>{if(g.measureText(s).width<=w)return s;while(s&&g.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'};
const pop=c=>{if(!calm.matches)c.animate([{transform:'scale(.92) translateY(-4px)',opacity:0},{transform:'none',opacity:1}],{duration:170,easing:'cubic-bezier(.2,.9,.3,1)'})};
