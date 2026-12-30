// The pens at the edge of the desk: four markers, a fountain pen and a rubber. Take one and it is in your hand until you put it back.
// A drawing is {k:'d',c,a,p,s:[x,y,w,…]}: it hangs on the letter a, measured in letter sizes, so it stays by its words at any size.
let tool=null,wet='k';const laid=new Map();
const Tools=(()=>{
  const LIST=[['y','Yellow marker'],['p','Pink marker'],['g','Green marker'],['b','Blue marker'],['pen','Pen'],['rub','Rubber']],WET=[['k','Black ink'],['r','Red ink'],['b','Blue ink']];
  const marker='<path class="cap" d="M30 5h84v24H30z"/><path class="lit" d="M30 8h84v5H30z"/><path class="neck" d="M18 9l12-3v22l-12-3z"/><path class="tip" d="M5 14l13-4v14L9 24z"/><path class="band" d="M44 5h7v24h-7z"/>';
  const pen='<path class="body" d="M44 6c26-2 50-1 70 1v20c-20 2-44 3-70 1z"/><path class="lit" d="M46 9c24-2 48-1 68 0v3c-20-1-44-2-68 0z"/><path class="gold" d="M36 7h8v20h-8z"/><path class="nib" d="M3 17C14 12 24 9 36 8.500v17C24 25 14 22 3 17z"/><path class="slit" d="M5 17h20"/><circle class="slit" cx="26" cy="17" r="1.8"/>';
  const rub='<path class="rub" d="M8 9q0-4 4-4h26v24H12q-4 0-4-4z"/><path class="sleeve" d="M38 4h76v26H38z"/><path class="lit" d="M38 7h76v4H38z"/>';
  const box=()=>$('#tools');
  // The pointer becomes the tip you hold.
  const cursor=t=>{const v=n=>getComputedStyle(B).getPropertyValue(n).trim(),c=t==='pen'?v('--w'+wet):t==='rub'?'#F0A5A0':v('--i'+t),s=t==='rub'?`<rect x="3" y="7" width="22" height="16" rx="4" fill="${c}" stroke="#2B2117" stroke-width="1.6" transform="rotate(-24 14 15)"/>`:t==='pen'?`<path d="M2 30l5-13L21 3l8 8L15 25z" fill="#FFFBF2" stroke="#2B2117" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 30l5-13 8 8z" fill="${c}" stroke="#2B2117" stroke-width="1.2"/>`:`<path d="M3 29l3-10L20 4l9 9-14 14z" fill="#FFFBF2" stroke="#2B2117" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 29l3-10 9 8z" fill="${c}" stroke="#2B2117" stroke-width="1.2"/>`;
    return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'>${s}</svg>`)}") ${t==='rub'?'13 15':'2 30'},crosshair`};
  function take(t){if(picked&&t!=='pen')return Pen.paint(t);tool=tool===t?null:t;shut();getSelection().removeAllRanges();B.classList.toggle('held',!!tool);root.setProperty('--tip',tool?cursor(tool):'auto');if(tool&&'ypgb'.includes(tool))root.setProperty('--live',`var(--i${tool})`);
    box().querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool));box().querySelector('.wells').hidden=tool!=='pen';if(tool)Sound.one('mark2',.14,{rate:1.5,pan:.5});undoable()}
  function undoable(){const b=box()?.querySelector('.undo');if(b)b.hidden=!(tool&&Pen.past.length)}

  // ---------- Ink from a fountain pen: thick when slow, thin when quick ----------
  const outline=p=>{ // p: [[x,y,w],…]
    const n=p.length;if(n<2||Math.hypot(p[n-1][0]-p[0][0],p[n-1][1]-p[0][1])<1&&n<4){const[x,y,w]=p[0],r=w*.75;return`M${(x-r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`}
    const l=[],r=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=p[i][2]/2,nx=-(b[1]-a[1])/d*w,ny=(b[0]-a[0])/d*w;l.push([p[i][0]+nx,p[i][1]+ny]);r.unshift([p[i][0]-nx,p[i][1]-ny])}
    const f=q=>q[0].toFixed(1)+' '+q[1].toFixed(1),side=a=>a.slice(1).map((q,i)=>`Q${f(a[i])} ${f([(a[i][0]+q[0])/2,(a[i][1]+q[1])/2])}`).join('')+'L'+f(a[a.length-1]);
    const e=p[n-1][2]/2,s=p[0][2]/2;return`M${f(l[0])}${side(l)}A${e.toFixed(1)} ${e.toFixed(1)} 0 0 1 ${f(r[0])}${side(r)}A${s.toFixed(1)} ${s.toFixed(1)} 0 0 1 ${f(l[0])}Z`};
  const points=(x,o)=>{const p=[];for(let i=0;i+2<x.s.length;i+=3)p.push([o.x+x.s[i]*G.fs,o.y+x.s[i+1]*G.fs,Math.max(1,x.s[i+2]*G.fs)]);return p};
  // Where the letter it hangs on stands on this page.
  const hook=(f,a,P)=>{const r=range(f,a,a+1)?.getClientRects()[0];return r&&{x:r.left-P.left,y:r.top+r.height/2-P.top}};
  function lay(page,x){const P=page.getBoundingClientRect(),o=hook(page.querySelector('.flow'),x.a,P);if(!o)return'';let p=points(x,o);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),in_=(a,b,m)=>b-a>m-8?0:Math.max(4-a,Math.min(0,m-4-b)),sx=in_(Math.min(...xs),Math.max(...xs),G.pw),sy=in_(Math.min(...ys),Math.max(...ys),G.ph);if(sx||sy)p=p.map(q=>[q[0]+sx,q[1]+sy,q[2]]);   // never over the edge of the page
    laid.set(x,{page,p});return`<path class="w-${x.p}" data-pen="${pens.indexOf(x)}" d="${outline(p)}"/>`}

  let hand=null;
  const pageAt=(x,y)=>[wins().l,wins().r].find(p=>{const r=p.getBoundingClientRect();return r.width&&getComputedStyle(p).visibility!=='hidden'&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom});
  const spotAt=(x,y)=>{for(const[dx,dy]of[[0,0],[0,-G.lh*.4],[0,G.lh*.4],[-14,0],[14,0]]){const g=caret(x+dx,y+dy);if(g&&g.startContainer.nodeType===3&&g.startContainer.parentElement.closest('#book>.page .flow'))return g}return null};
  // The nearest letter to a point on the page, looking wider and wider.
  function near(page,x,y){const w=page.querySelector('.win').getBoundingClientRect(),f=page.querySelector('.flow'),[s,e]=Pen.span(page);x=Math.max(w.left+4,Math.min(w.right-4,x));y=Math.max(w.top+4,Math.min(w.bottom-4,y));
    for(let d=0;d<w.height;d+=G.lh*.8)for(const q of d?[y-d,y+d]:[y]){if(q<w.top||q>w.bottom)continue;const g=caret(x,q);if(g&&g.startContainer.nodeType===3&&f.contains(g.startContainer)){const r=document.createRange();r.setStart(f,0);r.setEnd(g.startContainer,g.startOffset);return Math.max(s,Math.min(Math.max(s,e-1),r.toString().length))}}return s}
  const span=()=>{const a=hand.a,b=hand.b;if(!a||!b)return null;const g=document.createRange();g.setStart(a.startContainer,a.startOffset);g.setEnd(b.startContainer,b.startOffset);if(g.collapsed){g.setStart(b.startContainer,b.startOffset);g.setEnd(a.startContainer,a.startOffset)}return g.collapsed?null:g};
  const wipe=(x,y)=>{const R=Math.max(9,G.fs*.55);let hit=pens.filter(q=>{const o=q.k==='d'&&laid.get(q);if(!o||!o.page.isConnected||+o.page.dataset.c!==q.c)return false;const P=o.page.getBoundingClientRect();return o.p.some((z,i)=>{const b=o.p[i+1]||z,vx=b[0]-z[0],vy=b[1]-z[1],k=Math.max(0,Math.min(1,((x-P.left-z[0])*vx+(y-P.top-z[1])*vy)/(vx*vx+vy*vy||1)));return Math.hypot(P.left+z[0]+vx*k-x,P.top+z[1]+vy*k-y)<R})});
    if(!hit.length)for(const i of document.querySelectorAll('#book>.page .ink i')){const r=i.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){const q=pens[+i.dataset.pen];if(q&&!hand.gone.has(q))hit=[q]}}
    if(hit.length){hit.forEach(q=>{hand.gone.add(q);laid.delete(q)});if(!hand.said||performance.now()-hand.said>260){hand.said=performance.now();Sound.one('mark2',.2,{rate:1.35})}pens=pens.filter(q=>!hit.includes(q));inked.clear();marks()}};
  function down_(e){
    if(!tool||!book||busy||opening||hand||e.button||!e.isPrimary)return;const page=e.target.closest?.('#book>.page');if(!page||page.dataset.c===''||+page.dataset.n>=pages(+page.dataset.c))return;e.preventDefault();shut();
    hand={id:e.pointerId,page,x:e.clientX,y:e.clientY,gone:new Set,moved:false};try{page.setPointerCapture(e.pointerId)}catch{}
    if(tool==='rub'){hand.was=JSON.stringify(pens);wipe(e.clientX,e.clientY)}
    else if(tool==='pen'){const P=page.getBoundingClientRect(),w=G.fs*.12;hand.P=P;hand.p=[[e.clientX-P.left,e.clientY-P.top,w]];hand.t=e.timeStamp;hand.el=document.createElementNS('http://www.w3.org/2000/svg','path');hand.el.setAttribute('class','w-'+wet);page.querySelector('.draw').append(hand.el);hand.el.setAttribute('d',outline(hand.p));Sound.one('line',.13,{rate:1.5})}
    else hand.a=spotAt(e.clientX,e.clientY);
  }
  function move_(e){
    if(!hand||e.pointerId!==hand.id)return;if(Math.hypot(e.clientX-hand.x,e.clientY-hand.y)>4)hand.moved=true;
    if(tool==='rub')return wipe(e.clientX,e.clientY);
    if(tool==='pen'){for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const l=hand.p[hand.p.length-1],x=l[0]+(q.clientX-hand.P.left-l[0])*.62,y=l[1]+(q.clientY-hand.P.top-l[1])*.62,d=Math.hypot(x-l[0],y-l[1]);if(d<1.1)continue;const v=d/Math.max(1,q.timeStamp-hand.t),want=G.fs*(q.pointerType==='pen'&&q.pressure?.05+q.pressure*.2:Math.max(.065,.165-v*.05));hand.t=q.timeStamp;hand.p.push([x,y,l[2]+(want-l[2])*.3])}hand.el.setAttribute('d',outline(hand.p));return}
    if(!hand.a)hand.a=spotAt(e.clientX,e.clientY);hand.b=spotAt(e.clientX,e.clientY)||hand.b;const g=span();if(window.Highlight)g?CSS.highlights.set('live',new Highlight(g)):CSS.highlights.delete('live');
  }
  function up_(e){
    if(!hand||e.pointerId!==hand.id)return;const h=hand,t=tool;let g=null;if(t!=='pen'&&t!=='rub')g=h.moved?span():wordAt(e.clientX,e.clientY);hand=null;CSS.highlights?.delete('live');
    if(t==='rub'){if(h.gone.size){Pen.past.push(h.was);Pen.save(true)}return undoable()}
    if(t==='pen'){
      const m=h.p.reduce((a,q)=>[Math.min(a[0],q[0]),Math.min(a[1],q[1]),Math.max(a[2],q[0]),Math.max(a[3],q[1])],[1e9,1e9,0,0]),f=h.page.querySelector('.flow'),a=near(h.page,h.P.left+(m[0]+m[2])/2,h.P.top+(m[1]+m[3])/2),o=hook(f,a,h.P);h.el.remove();if(!o)return;
      if(h.p.length>2){h.p[h.p.length-1][2]*=.45;h.p[0][2]*=.7}const keep_=h.p.filter((q,i,l)=>i===0||i===l.length-1||i%2===0||l.length<40),T=f.textContent;
      const x={k:'d',c:+h.page.dataset.c,a,p:wet,s:keep_.flatMap(q=>[+((q[0]-o.x)/G.fs).toFixed(3),+((q[1]-o.y)/G.fs).toFixed(3),+(q[2]/G.fs).toFixed(3)]),t:T.slice(a,a+70).replace(/\s+/g,' ').trim(),d:Date.now()};pens.push(x);Pen.save();return undoable()}
    if(!g)return;const s=Pen.spot(g);if(!s)return;const old=Pen.over(s);if(!h.moved&&old&&old.p===t)Pen.drop(old);else Pen.ink(s,t,h.moved);undoable();
  }
  return{lay,take,undoable,cursor:()=>tool&&root.setProperty('--tip',cursor(tool)),
    ready(){if(box().children.length)return;for(const[t,name]of LIST){const b=el('button',t.length<2?'mk p-'+t:t);b.dataset.tool=t;b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed','false');b.innerHTML=`<svg viewBox="0 0 114 34" width="114" height="34">${t==='pen'?pen:t==='rub'?rub:marker}</svg>`;b.onclick=()=>take(t);box().append(b)}
      const w=el('div','wells');w.hidden=true;for(const[k,name]of WET){const b=el('button','w-'+k);b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',k===wet);b.append(el('i'));b.onclick=()=>{wet=k;w.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));root.setProperty('--tip',cursor('pen'))};w.append(b)}
      const u=el('button','undo','Undo');u.hidden=true;u.onclick=()=>Pen.undo();box().append(w,u);
      addEventListener('pointerdown',down_);addEventListener('pointermove',move_);addEventListener('pointerup',up_);addEventListener('pointercancel',e=>{if(hand&&e.pointerId===hand.id){hand.el?.remove();if(hand.gone.size){Pen.past.push(hand.was);Pen.save(true)}hand=null;CSS.highlights?.delete('live')}})},
    drop(){if(tool)take(tool)}};
})();
