// Turns a PDF, an EPUB or plain text into a book. Everything happens on this computer.
const Import=(()=>{
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),fail=m=>Object.assign(new Error(m),{say:m});
  const count=h=>(h.replace(/<[^>]+>/g,' ').match(/\S+/g)||[]).length;
  const HEAD=/^((chapter|part|book|letter|section|canto|act|scene)\s+([\divxlc]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|the)\b.{0,60}|prologue|epilogue|introduction|preface|foreword|afterword)\.?$/i;
  // blocks: {h:html} or {t:title}. A new title starts a chapter; very long stretches are cut so pages stay quick.
  function chapters(blocks){
    let out=[],c=null;const add=t=>out.push(c={t,over:'',b:[],w:0});
    for(const x of blocks){if(x.t!=null){if(c&&!c.b.length&&c.t){c.over=c.over?c.over+' · '+c.t:c.t;c.t=x.t}else add(x.t);continue}if(!c)add('');if(c.w>9000){add('')}c.b.push(x.h);c.w+=count(x.h)}
    out=out.filter(c=>c.b.length).map(c=>({t:c.t,over:c.over,h:c.b.join(''),w:c.w}));if(!out.length)throw fail('There is no text in this file.');return out;
  }
  const lines=s=>esc(s.trim());

  // Plain text
  function text(t,name){
    t=t.replace(/\r\n?/g,'\n');const wrapped=/\n[ \t]*\n/.test(t),ps=(wrapped?t.split(/\n[ \t]*\n+/):t.split('\n')).map(x=>x.trim()).filter(Boolean),b=[];
    for(const p of ps){const one=p.replace(/\s+/g,' ');if(one.length<80&&HEAD.test(one)){b.push({t:one});continue}const l=p.split('\n');b.push({h:l.length>1&&l.every(x=>x.length<56)?`<p class="v">${l.map(lines).join('<br>')}</p>`:`<p>${lines(one)}</p>`})}
    const first=ps[0]?.replace(/\s+/g,' ')||'';return{title:name||(first.length>48?first.slice(0,48).replace(/\s+\S*$/,'')+'…':first)||'Your text',author:'',chapters:chapters(b)};
  }

  // EPUB: a zip of small web pages
  async function unzip(buf){
    const d=new DataView(buf),u=new Uint8Array(buf),td=new TextDecoder();let e=u.length-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw fail('This EPUB file is damaged.');
    const files=new Map();let p=d.getUint32(e+16,true);
    for(let i=d.getUint16(e+10,true);i--;){if(d.getUint32(p,true)!==0x02014b50)break;const m=d.getUint16(p+10,true),cs=d.getUint32(p+20,true),n=d.getUint16(p+28,true),x=d.getUint16(p+30,true),k=d.getUint16(p+32,true),o=d.getUint32(p+42,true);files.set(td.decode(u.subarray(p+46,p+46+n)),{m,cs,o});p+=46+n+x+k}
    const bytes=async name=>{const f=files.get(name);if(!f)return null;const s=f.o+30+d.getUint16(f.o+26,true)+d.getUint16(f.o+28,true),raw=u.subarray(s,s+f.cs);if(!f.m)return raw;return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
    return{has:n=>files.has(n),bytes,text:async n=>{const b=await bytes(n);return b&&td.decode(b)}};
  }
  const BL=new Set('p div h1 h2 h3 h4 h5 h6 pre li ul ol blockquote table tbody thead tr td th section article aside dl dt dd figure figcaption header footer main nav center body'.split(' ')),SKIP=new Set('script style svg img video audio nav head title math'.split(' ')),pics=new WeakMap();
  function inline(n){if(n.nodeType===3)return esc(n.data);if(n.nodeType!==1)return'';const t=n.localName;if(pics.has(n))return pics.get(n);if(SKIP.has(t))return'';if(t==='br')return'<br>';const s=[...n.childNodes].map(inline).join('');if((t==='sup'||t==='a')&&/^\s*[\[(]?(\d+|[*†‡])[\])]?\s*$/.test(n.textContent))return'';return s.trim()&&/^(i|em|cite)$/.test(t)?`<i>${s}</i>`:s.trim()&&/^(b|strong)$/.test(t)?`<b>${s}</b>`:s}
  const tidy=s=>s.replace(/\s+/g,' ').replace(/^(\s|<br>)+|(\s|<br>)+$/g,'');
  function walk(n,out,q){
    if(n.nodeType!==1||SKIP.has(n.localName)&&!pics.has(n))return;q=q||n.localName==='blockquote';const deep=x=>x.nodeType===1&&(BL.has(x.localName)||[...x.children].some(deep));
    if([...n.children].some(deep)){let run='';const flush=()=>{const s=tidy(run);run='';if(s)out.push({h:s.includes('<img')&&!s.replace(/<[^>]+>/g,'').trim()?`<p class="pic">${s}</p>`:`<p>${s}</p>`})};for(const k of n.childNodes)if(deep(k)){flush();walk(k,out,q)}else run+=inline(k);flush();return}
    if(n.localName==='hr'){out.push({h:'<hr>'});return}const s=tidy(inline(n));if(!s)return;const bare=s.replace(/<[^>]+>/g,'');if(!bare.trim()&&s.includes('<img')){out.push({h:`<p class="pic">${s}</p>`});return}
    if(/^[^\p{L}\p{N}]+$/u.test(bare))out.push({h:'<hr>'});else if(/^h[1-6]$/.test(n.localName))out.push({h:`<h4>${s}</h4>`,head:bare});else out.push({h:s.split('<br>').length>2?`<p class="v">${s}</p>`:`<p${q?' class="q"':''}>${s}</p>`});
  }
  const xml=(s,t='application/xhtml+xml')=>{let d=new DOMParser().parseFromString(s,t);if(d.querySelector('parsererror'))d=new DOMParser().parseFromString(s,'text/html');return d};
  const join=(base,href)=>{const p=(base.replace(/[^/]*$/,'')+decodeURIComponent(href.split('#')[0])).split('/'),o=[];for(const x of p)if(x==='..')o.pop();else if(x!=='.')o.push(x);return o.join('/')};
  async function epub(buf,name){
    const z=await unzip(buf);if(z.has('META-INF/encryption.xml')&&(z.has('META-INF/rights.xml')||z.has('META-INF/license.lcpl')||/adept|EncryptedKey|RetrievalMethod/i.test(await z.text('META-INF/encryption.xml'))))throw fail('This book is locked by the shop you bought it from, so only their app can open it.');
    const c=await z.text('META-INF/container.xml');if(!c)throw fail('This EPUB file is damaged.');
    const opfAt=xml(c,'text/xml').getElementsByTagNameNS('*','rootfile')[0].getAttribute('full-path'),opf=xml(await z.text(opfAt),'text/xml'),tag=t=>[...opf.getElementsByTagNameNS('*',t)];
    const items=new Map(tag('item').map(i=>[i.getAttribute('id'),{href:join(opfAt,i.getAttribute('href')),type:i.getAttribute('media-type'),prop:i.getAttribute('properties')||''}]));
    const names=new Map(),put=(h,t)=>{t=t.replace(/\s+/g,' ').trim();if(t&&!names.has(h))names.set(h,t)},all=[...items.values()],nav=all.find(i=>/\bnav\b/.test(i.prop)),ncx=all.find(i=>/ncx/.test(i.type));
    if(nav){const n=xml(await z.text(nav.href)||''),toc=[...n.getElementsByTagName('nav')].find(x=>/toc/.test(x.getAttribute('epub:type')||x.getAttribute('role')||''))||n;for(const a of toc.getElementsByTagName('a'))put(join(nav.href,a.getAttribute('href')||''),a.textContent)}
    if(!names.size&&ncx)for(const p of xml(await z.text(ncx.href)||'','text/xml').getElementsByTagNameNS('*','navPoint'))put(join(ncx.href,p.getElementsByTagNameNS('*','content')[0].getAttribute('src')),p.getElementsByTagNameNS('*','text')[0].textContent);
    const cov=all.find(i=>/cover-image/.test(i.prop))||items.get(tag('meta').find(m=>m.getAttribute('name')==='cover')?.getAttribute('content')),kept=new Map();let room=24e6;const blocks=[];
    // Pictures printed in the book, made small enough to turn pages quickly.
    async function print(doc,at){for(const n of doc.querySelectorAll('img,image')){const h=n.getAttribute('src')||n.getAttribute('href')||n.getAttribute('xlink:href')||n.getAttributeNS('http://www.w3.org/1999/xlink','href');if(!h||/^(https?|data):/i.test(h))continue;const f=join(at,h);if(f===cov?.href)continue;
      if(!kept.has(f)){let v='';const b=room>0&&await z.bytes(f);if(b)try{const i=await createImageBitmap(new Blob([b],{type:/\.png$/i.test(f)?'image/png':/\.gif$/i.test(f)?'image/gif':/\.webp$/i.test(f)?'image/webp':'image/jpeg'}));if(i.width>40&&i.height>24){const k=Math.min(1,1000/i.width,1300/i.height),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.82),a=(i.width/i.height).toFixed(4);room-=u.length;v=`<img src="${u}" style="aspect-ratio:${a};width:min(100%,${i.width}px,calc(var(--th)*.82*${a}))" alt="`}}catch{}kept.set(f,v)}
      const v=kept.get(f);if(v){const top=n.localName==='image'?n.closest('svg'):n;pics.set(top,v+esc(n.getAttribute('alt')||'').replace(/"/g,'&quot;')+'">')}}}
    for(const r of tag('itemref')){const it=items.get(r.getAttribute('idref'));if(!it||it===nav||r.getAttribute('linear')==='no')continue;const s=await z.text(it.href);if(!s)continue;const o=[],doc=xml(s),bd=doc.body||doc.querySelector('body')||xml(s,'text/html').body;await print(bd,it.href);walk(bd,o);if(!o.length)continue;
      let t=names.get(it.href);if(!t&&!names.size&&o[0].head)t=o[0].head;if(t){blocks.push({t});const same=a=>a.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');while(o[0]?.head&&same(t).includes(same(o[0].head)))o.shift()}blocks.push(...o)}
    let cover=null;const ci=all.find(i=>/cover-image/.test(i.prop))||items.get(tag('meta').find(m=>m.getAttribute('name')==='cover')?.getAttribute('content'))||all.find(i=>/^image/.test(i.type)&&/cover/i.test(i.href));
    if(ci&&/^image/.test(ci.type)){const b=await z.bytes(ci.href);if(b)cover=await shrink(new Blob([b],{type:ci.type})).catch(()=>null)}
    return{title:tag('title')[0]?.textContent.trim()||name,author:tag('creator')[0]?.textContent.trim()||'',chapters:chapters(blocks),cover};
  }
  const jpeg=c=>c.toDataURL('image/jpeg',.86);
  async function shrink(blob){const i=await createImageBitmap(blob),k=Math.min(1,700/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return jpeg(c)}

  // PDF: put loose pieces back into lines, lines into paragraphs, and drop page numbers and running titles.
  async function pdf(buf,name,tell){
    const P=await import(new URL('pdfjs/pdf.min.mjs',document.baseURI).href);P.GlobalWorkerOptions.workerSrc=new URL('pdfjs/pdf.worker.min.mjs',document.baseURI).href;
    let doc;try{doc=await P.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise}catch(e){throw fail(e?.name==='PasswordException'?'This PDF has a password. Save a copy without it, then add that.':'This PDF didn’t open. It may be damaged.')}
    const pages=[];
    for(let i=1;i<=doc.numPages;i++){
      const pg=await doc.getPage(i),tc=await pg.getTextContent(),H=pg.view[3]-pg.view[1],L=[];let c=null;
      for(const it of tc.items){if(typeof it.str!=='string')continue;const y=it.transform[5],h=Math.abs(it.height||it.transform[3])||10;if(c&&it.str.trim()&&Math.abs(c.y-y)>h*.6&&Math.abs(c.y-y)>3){if(c.t.trim())L.push(c);c=null}if(!c)c={t:'',y,h,x:it.transform[4],e:0};c.t+=it.str;if(it.str.trim()){c.h=Math.max(it.str.length>3?h:0,c.big||0)||h;if(it.str.length>3)c.big=c.h;c.e=it.transform[4]+it.width}if(it.hasEOL){if(c.t.trim())L.push(c);c=null}}
      if(c&&c.t.trim())L.push(c);L.forEach(l=>{l.t=l.t.replace(/\s+/g,' ').trim();l.top=l.y/H>.9;l.low=l.y/H<.1});pages.push(L);if(i%12===0){tell(`Page ${i} of ${doc.numPages}`);await new Promise(r=>setTimeout(r))}pg.cleanup();
    }
    const key=s=>s.replace(/\d+/g,'#').toLowerCase(),seen={};for(const L of pages)for(const l of new Set(L.filter((l,i)=>i<2||i>L.length-3).map(l=>key(l.t))))seen[l]=(seen[l]||0)+1;
    const many=Math.max(3,pages.length*.12),size={};
    pages.forEach((L,n)=>{pages[n]=L.filter((l,i)=>!((i<2||i>L.length-3)&&(/^[\divxlc]{1,6}$/i.test(l.t)&&(l.top||l.low||i===0||i===L.length-1)||(pages.length>3&&seen[key(l.t)]>=many&&l.t.length<90))));for(const l of pages[n]){const h=Math.round(l.h*2)/2;size[h]=(size[h]||0)+l.t.length}});
    const body=+Object.entries(size).sort((a,b)=>b[1]-a[1])[0]?.[0]||10,letters=pages.reduce((a,L)=>a+L.reduce((s,l)=>s+l.t.length,0),0);
    if(letters<pages.length*40)throw fail('These pages are pictures of text, so there are no words to read here yet. Open it in your PDF app and use Glance there.');
    // Chapter names come from the PDF's own contents, or from lines that look like chapter names.
    const marks=new Map();try{const o=await doc.getOutline();if(o&&o.length)for(const x of(o.length<3&&o.some(y=>y.items?.length)?o.flatMap(y=>[y,...y.items]):o)){let d=x.dest;if(typeof d==='string')d=await doc.getDestination(d);if(d?.[0]!=null){const n=typeof d[0]==='object'?await doc.getPageIndex(d[0]):d[0];if(!marks.has(n))marks.set(n,x.title.replace(/\s+/g,' ').trim())}}}catch{}
    const flat=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),blocks=[];let cur=null,prev=null;const flush=()=>{if(cur)blocks.push({h:`<p>${esc(cur)}</p>`});cur=null};
    const span=pages.flat().map(l=>l.e-l.x).sort((a,b)=>a-b),wide=span[Math.floor(span.length*.8)]||1;
    pages.forEach((L,n)=>{
      if(marks.size>1&&marks.has(n)){flush();const t=marks.get(n);blocks.push({t});let i=0;while(L[i]&&i<4&&flat(L[i].t)&&flat(t).includes(flat(L[i].t)))i++;L=L.slice(i);prev=null}
      const left=Math.min(...L.filter(l=>l.e-l.x>wide*.7).map(l=>l.x));
      L.forEach((l,i)=>{
        const bigger=l.h>body*1.18&&l.t.length<90;
        if(marks.size<2&&l.t.length<80&&(HEAD.test(l.t)||l.h>body*1.45&&/\p{L}{3}/u.test(l.t)&&l.t.length<60)){flush();if(prev?.head&&blocks.at(-1)?.t!=null)blocks.at(-1).t+=(/[.:]$/.test(blocks.at(-1).t)?' ':'. ')+l.t;else blocks.push({t:l.t});prev={...l,head:1};return}
        if(bigger){flush();blocks.push({h:`<h4>${esc(l.t)}</h4>`});prev=null;return}
        const gap=prev&&i?prev.y-l.y:0,short=prev&&prev.e-prev.x<wide*.82,end=prev&&/[.!?:”"’…]$/.test(prev.t),fresh=!prev||prev.head||i&&(gap>prev.h*2.1||gap<-prev.h)&&end||short&&end||end&&l.x>left+body*.7&&l.x<left+body*4&&prev.x<l.x-body*.5;
        if(fresh||cur==null){flush();cur=l.t}else cur=/\p{Ll}[-\u00AD]$/u.test(cur)&&/^\p{Ll}/u.test(l.t)?cur.slice(0,-1)+l.t:cur+' '+l.t;prev=l;
      });
    });flush();
    let cover=null;try{const g=await doc.getPage(1),v=g.getViewport({scale:600/g.getViewport({scale:1}).width}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await g.render({canvas:c,viewport:v}).promise;if(v.height>v.width)cover=jpeg(c)}catch{}
    let info={};try{info=(await doc.getMetadata()).info}catch{}const t=(info.Title||'').trim();doc.loadingTask.destroy();
    return{title:t.length>3&&!/untitled|\.(docx?|indd|pdf|qxd|tex)$|^microsoft/i.test(t)?t:name,author:(info.Author||'').trim().slice(0,60),chapters:chapters(blocks),cover};
  }

  // A cover for a book that has none
  async function draw(b){
    const n=[...b.title].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7)%6+1,c=document.createElement('canvas'),g=c.getContext('2d');c.width=600;c.height=880;g.fillStyle='#FFFBF2';g.fillRect(0,0,600,880);
    try{const i=await new Promise((k,no)=>{const i=new Image;i.onload=()=>k(i);i.onerror=no;i.src=new URL(`../room/c${n}.webp`,document.baseURI).href}),s=Math.max(600/i.width,600/i.height);g.save();g.beginPath();g.rect(0,0,600,600);g.clip();g.drawImage(i,300-i.width*s/2,600-i.height*s,i.width*s,i.height*s);g.restore()}catch{g.fillStyle='#4A6272';g.fillRect(0,0,600,600)}
    await document.fonts.load('46px Young');g.fillStyle='#2B2117';let fs=46,L;do{g.font=`${fs}px Young, serif`;L=[];let l='';for(const w of b.title.split(' ')){if(l&&g.measureText(l+' '+w).width>510){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);fs-=4}while(L.length>3&&fs>22);L.slice(0,4).forEach((l,i)=>g.fillText(l,44,672+i*(fs+4)*1.2));if(b.author){g.font='24px Literata';g.fillText(b.author.slice(0,44),44,840)}
    return jpeg(c);
  }
  async function done(b){b.id='my-'+Date.now().toString(36);b.cover=b.cover||await draw(b);b.words=b.chapters.reduce((a,c)=>a+c.w,0);return b}
  return{
    async file(f,tell=()=>{}){
      const name=f.name.replace(/\.[^.]+$/,'').replace(/_/g,' '),buf=await f.arrayBuffer(),h=new Uint8Array(buf,0,Math.min(5,buf.byteLength)),magic=String.fromCharCode(...h);
      if(f.size>150e6)throw fail('This file is very big. Glance can take up to 150 MB.');
      if(magic==='%PDF-')return done(await pdf(buf,name,tell));if(magic.startsWith('PK')&&/\.epub$/i.test(f.name))return done(await epub(buf,name));
      if(/\.(txt|md|text)$/i.test(f.name))return done(text(new TextDecoder().decode(buf),name));
      throw fail(/\.(azw3?|mobi|kfx)$/i.test(f.name)?'Kindle files don’t open here. An EPUB or PDF of the book does.':'Glance reads EPUB, PDF and text files.');
    },
    text:async(t,name)=>done(text(t,name))};
})();
