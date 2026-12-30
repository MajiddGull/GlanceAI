// The reader for law: it sits on top of reader.js and pen.js and changes neither. Load it after them.
// It finds the laws, cases and legal words in the text, turns the marker colours into the parts of a case brief, and lets you revise.
// All of it happens on this computer. Host answers {cmd:'law',id} with what was kept and keeps {cmd:'lawKeep',id,data}. {cmd:'brief',html,name} saves a Word file.
const Law=(()=>{
  const PARTS=[['y','Facts','What happened, before court.'],['p','Question','What the court has to decide.'],['g','Decision','Who won, and what the court said.'],['b','Reason','Why. This is the part you quote.'],['u','Other','Anything else worth keeping.']];
  // Legal words, in our own plain words. word|other forms: meaning
  const WORDS=`acquit|acquitted|acquittal: Find someone not guilty.
actus reus: The guilty act. What the person did.
ad hoc: Made for this one purpose.
adjourn|adjourned|adjournment: Stop now and carry on another day.
affidavit|affidavits: A written statement someone swears is true.
affirm|affirmed: Agree with the lower court's decision.
aggrieved: Harmed by the decision or the act.
amicus curiae: Someone outside the case who helps the court with advice.
appellant|appellants: The one who lost before and is asking a higher court to change it.
bail: Letting someone go home before the trial, on conditions.
bona fide|bona fides: In good faith. Honest and real.
breach|breached: Breaking a promise or a duty.
burden of proof: Who has to prove it.
caveat emptor: Let the buyer beware. Check before you buy.
certiorari: An order from a higher court to look at a lower court's decision.
cognizable|cognisable: Something the court has the power to deal with. In India, also a crime the police can arrest for without a warrant.
compensation: Money to make up for harm.
condition precedent: Something that must happen first.
consensus ad idem: Both sides agreeing to the same thing.
consideration|considerations: What each side gives in a deal. Not kindness.
contra proferentem: If the words are unclear, read them against the side that wrote them.
convict|convicted|conviction: Find someone guilty.
corpus delicti: Proof that a crime really happened.
counsel: A lawyer in court.
damages: Money a court makes someone pay.
de facto: In real life, even if not by law.
de jure: By law.
de minimis: Too small for the law to care about.
decree|decreed: The court's formal order.
defendant|defendants: The one being sued or accused.
deponent: The person who swears the written statement.
dicta|dictum|obiter dictum|obiter dicta|obiter: Something a judge says in passing. Later courts don't have to follow it.
discharge|discharged: End a duty, or let someone go.
dismiss|dismissed: Say no to the claim and end it.
dissent|dissenting: Disagree with the other judges.
due process: Fair steps that must be followed before the state takes something from you.
duty of care: You must be careful not to harm people your acts could reach.
eiusdem generis|ejusdem generis: General words after a list only mean things like those in the list.
enjoin|enjoined: Order someone not to do something.
estop|estopped|estoppel: You can't go back on what you led someone to rely on.
et al: And others.
ex gratia: Paid as a favour, not as a duty.
ex parte: With only one side in the room.
ex post facto: Made after the act, and reaching back to it.
force majeure: A huge event nobody could control, like a flood.
fiduciary: Someone who must put your interest before their own.
habeas corpus: Bring the person to court and show why they are held.
hearsay: Something a witness heard from someone else.
hereinafter: From here on in this paper.
heretofore: Until now.
in camera: In private, with no public.
in lieu of: Instead of.
in personam: Against a person.
in rem: About a thing, and good against everyone.
indemnify|indemnity|indemnified: Promise to pay for someone else's loss.
injunction|injunctions: A court order to stop doing something, or to do it.
inter alia: Among other things.
inter se: Between themselves.
interlocutory: In the middle of a case, before the final decision.
intra vires: Inside its legal power.
ipso facto: By that fact alone.
issue estoppel: You can't argue again over a point already decided.
jurisdiction: The power of a court to decide this case.
laches: Waiting too long to ask for your right.
liable|liability: Responsible by law.
liquidated damages: An amount agreed in advance, to be paid if the deal is broken.
locus standi: The right to bring this case.
mala fide|mala fides: In bad faith.
mandamus: A court order telling an official to do their duty.
mens rea: The guilty mind. What the person meant to do.
mere puff: Showy sales talk that nobody should take as a promise.
mitigate|mitigation|mitigating: Make it less bad.
mutatis mutandis: The same, with the needed small changes.
negligence|negligent: Not being as careful as a sensible person would be.
nisi prius: The first trial, with one judge and a jury.
nolo contendere: I won't fight the charge. Not the same as saying I did it.
non est factum: That's not what I thought I was signing.
notwithstanding: Even so, or in spite of.
novation: Swapping an old deal for a new one.
nudum pactum: A bare promise. Nothing was given in return, so it doesn't bind.
null and void|void: With no legal force, as if it never existed.
obiter: Something a judge says in passing.
offeree: The person the offer is made to.
offeror: The person making the offer.
onus: The duty to prove it.
overrule|overruled: Say an earlier decision was wrong and is no longer law.
pari delicto|in pari delicto: Both sides are equally to blame.
pari passu: Side by side, at equal rank.
per curiam: By the whole court, with no single judge named.
per incuriam: Decided by mistake, because a law or case was missed.
per se: By itself.
perjury: Lying after you swore to tell the truth.
persona designata: A person picked out as an individual, not as one of a group.
petitioner|petitioners: The one asking the court for something.
plaintiff|plaintiffs: The person who brings the case.
prayer: The part where you ask the court for what you want.
precedent|precedents: An earlier decision that later courts follow.
prima facie: At first look.
privity of contract|privity: Only the people in a deal can sue on it.
pro bono: Done for free, for the public good.
pro rata: In fair shares.
pro tanto: To that extent.
proviso|provided that: But only if.
quantum meruit: As much as it was worth. Fair pay for work done.
quash|quashed: Cancel a decision.
quid pro quo: Something for something.
ratio decidendi: The reason for the decision. Later courts must follow this part.
reasonable doubt: A doubt a sensible person would have. If it is there, the answer is not guilty.
rebut|rebutted|rebuttal|rebuttable: Show that something is not true.
relief: What you want the court to give you.
remand|remanded: Send back, to a lower court or to custody.
remedy|remedies: What the court can do to put it right.
res gestae: Words and acts that are part of the event itself.
res ipsa loquitur: The thing speaks for itself.
res judicata: Already decided. You can't bring it again.
rescind|rescinded|rescission: Cancel a contract and go back to the start.
respondent|respondents: The one answering the appeal or petition.
restitution: Giving back what you gained.
serjeant: A senior barrister in old England.
sine die: With no date set.
sine qua non: Something it can't happen without.
specific performance: A court order to do what you promised, not just pay.
stare decisis: Stand by what was decided.
status quo: How things are now.
statute|statutes|statutory: A law made by parliament.
strict liability: Responsible even without being careless.
sub judice: Still being decided by a court.
subpoena: An order to come to court.
sui generis: One of a kind.
suo motu|suo moto|sua sponte: The court acted on its own, without being asked.
tort|torts|tortfeasor|tortious: A wrong against a person that you can sue for.
uberrimae fidei|uberrima fides: The utmost good faith. Tell everything that matters.
ultra vires: Beyond its legal power.
unconscionable: So unfair that a court won't allow it.
unilateral: By one side only.
vicarious liability|vicariously liable: Being responsible for what someone else did, like your worker.
vitiate|vitiated|vitiates: Spoil it, so it has no legal force.
volenti non fit injuria: If you agreed to the risk, you can't sue for it.
voidable: Still good, until one side chooses to cancel it.
wager|wagering: A bet.
waive|waived|waiver: Give up a right on purpose.
writ|writs: A formal order from a court.`.split('\n').map(l=>{const i=l.indexOf(': '),f=l.slice(0,i).split('|');return{k:f[0],f,m:l.slice(i+2)}});
  const byForm=new Map;for(const t of WORDS)for(const f of t.f)if(!byForm.has(f))byForm.set(f,t);
  const RX={
    term:new RegExp('(?<![\\p{L}\\p{N}])(?:'+[...byForm.keys()].sort((a,b)=>b.length-a.length).map(f=>f.replace(/ /g,'\\s+')).join('|')+')(?![\\p{L}\\p{N}])','giu'),
    // Section 10(2) of the Indian Contract Act, 1872 · Article 21 of the Constitution · s. 302 IPC
    law:/(?<![\p{L}\p{N}.’'])(?:Order\s+(?:[IVXLC]+|\d+)(?:,?\s+(?:Rules?|r\.)\s*\d+(?:\s?\([\dA-Za-z]{1,4}\))*)?(?:\s+(?:of\s+(?:the\s+)?)?(?:CPC|C\.P\.C\.?))?|(?:First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Thirteenth|Fourteenth|Fifteenth|Nineteenth)\s+Amendment|(?:[Ss]ections?|SECTIONS?|[Ss]ec\.|[Ss]{1,2}\.|ss?(?=\s\d)|§{1,2}|Art(?:icle|icles|\.)|ARTICLES?|Rule|Regulation)\s*\d+[A-Z]{0,2}(?:\s?\([\dA-Za-z]{1,4}\))*(?:\s*(?:,|and|&|to|or|–|-|read with)\s*\d+[A-Z]{0,2}(?:\s?\([\dA-Za-z]{1,4}\))*)*(?:,?\s+of\s+(?:the\s+)?(?:(?:\p{Lu}[\p{L}’'.-]*|of|and|for|the|to|in|&|\([\p{L} ]+\))\s+){0,10}(?:Act|Code|Constitution|Ordinance|Rules|Regulations|Statute|Convention|Treaty|Charter)(?:\s+of\s+(?:India|the United States)|\s+on(?:\s+(?:the\s+)?\p{Lu}[\p{L}]+){1,4})?(?:,?\s+\d{4})?|\s+(?:of\s+(?:the\s+)?)?(?:IPC|I\.P\.C\.?|Cr\.?\s?P\.?C\.?|CPC|C\.P\.C\.?|BNSS|BNS|BSA|GDPR|UCC))?|(?:\p{Lu}[\p{L}’'-]*\s+)(?:(?:\p{Lu}[\p{L}’'-]*|of|and|for|the|to|in|&|\([\p{L} ]+\))\s+){0,9}(?:Act|Ordinance)(?:,?\s+\d{4})|Statute of \p{Lu}[\p{L}]+)/gu,
    // Williams v. Carwardine, and what tells you where to find it
    kase:/(?<![\p{L}\p{N}])(?:(?:Re|Ex parte)\s+\p{Lu}[\p{L}’'-]+|(?:(?:(?:(?:Co|Ltd|Ry|Ors|Anr|Inc|Corp|Pvt|Bros|St|Mr|Mrs|Ms|Dr|Hon|Smt|Dept|Assn|\p{Lu})\.|\p{Lu}[\p{L}’'-]*)|&|of|the|and|\([\p{L} ]+\)),?\s+){0,7}(?:(?:(?:Co|Ltd|Ry|Ors|Anr|Inc|Corp|Pvt|Bros|St|Mr|Mrs|Ms|Dr|Hon|Smt|Dept|Assn|\p{Lu})\.|\p{Lu}[\p{L}’'-]*)|\([\p{L} ]+\))\s+(?:v|vs|Vs|versus)\.?\s+(?:the\s+)?(?:(?:Co|Ltd|Ry|Ors|Anr|Inc|Corp|Pvt|Bros|St|Mr|Mrs|Ms|Dr|Hon|Smt|Dept|Assn|\p{Lu})\.|\p{Lu}[\p{L}’'-]*)(?:,?\s+(?:(?:(?:Co|Ltd|Ry|Ors|Anr|Inc|Corp|Pvt|Bros|St|Mr|Mrs|Ms|Dr|Hon|Smt|Dept|Assn|\p{Lu})\.|\p{Lu}[\p{L}’'-]*)|&|(?:of|and|for)(?:\s+the)?(?=\s+\p{Lu})|\([\p{L} ]+\)))*)/gu};
  const LEAD=/^(?:In|See|But|And|The case of|The|As|That|From|Of|Then|Mr|Now|Also|Even|Both|Since|When|Where|Like|Following|Applying|Under|To|By|Per|Cf|Whereas|While|Unlike|Citing)\.?\s+(?=\p{Lu})/u,SHORT=/\b(?:[A-Z]|Co|App|Cas|Ch|Ry|Ad|Ex|Div|Bing|Vict|Eq|No|Nos|vs?|Ltd|Ors|Anr|Sec|Art|ss?|para|paras|cl|p|pp|Hon|Smt|Shri|Sri|Pvt|Inc|Corp|Supp|Cr|Edn|ed)\.\s*$/;
  let data={lines:{},cards:{}},found=null,hits=[],on='';
  const norm=s=>s.replace(/\s+/g,' ').trim(),key=(t,s)=>t+':'+norm(s).toLowerCase().replace(/[.,]/g,'').replace(/\bvs\b/,'v').replace(/^sections? |^s+ |^sec /,'section ').replace(/^art(icles?)? /,'article ');
  // The words of a chapter, letter for letter as they stand on the page.
  const words=c=>{if(!plain[c]){const x=book.chapters[c],d=el('div');d.innerHTML=html(x).replace(/<img[^>]*>/g,'');if(x.over&&d.querySelector('header span'))d.querySelector('header span').textContent=x.over;if(x.t)d.querySelector('h2').textContent=x.t;plain[c]=d.textContent}return plain[c]};
  // The same words, paragraph by paragraph: [where it starts, its words]
  const parts=c=>{const d=el('div'),x=book.chapters[c],l=[];d.innerHTML=html(x).replace(/<img[^>]*>/g,'');if(x.over&&d.querySelector('header span'))d.querySelector('header span').textContent=x.over;if(x.t)d.querySelector('h2').textContent=x.t;const w=texts(d);let n,i=0,was=null;while((n=w.nextNode())){const b=n.parentElement.closest('p,h1,h2,h3,h4,h5,li,td,header span')||d;if(b!==was||!l.length)l.push([i,'']);was=b;l[l.length-1][1]+=n.data;i+=n.length}return l};
  // The whole sentence. Law is full of "v." and "Co.", which end nothing.
  function line(t,a,b){let s=0,e=t.length;for(const m of t.matchAll(/[.!?]["”’)]*(?:\s+|(?=[\p{Lu}“]))(?=["“‘(]?[\p{Lu}\d£$₹])/gu)){const z=m.index+1;if(SHORT.test(t.slice(Math.max(0,z-8),z)))continue;if(m.index+m[0].length<=a)s=m.index+m[0].length;else if(m.index>=b-1){e=z;break}}return norm(t.slice(s,Math.min(e,s+700)))}
  function scan(){
    const T=new Map,add=(t,name,c,a,b,m)=>{const k=key(t,m?m.k:name);let x=T.get(k);if(!x)T.set(k,x={k,t,name:norm(name),c,a:a+from,n:0,s:line(say,a,b),m:m&&m.m});x.n++;hits.push({c,a:a+from,b:b+from,x})};let say='',from=0;hits=[];
    for(let c=0;c<book.chapters.length;c++)for([from,say]of parts(c)){
      const t=say,taken=[],free=(a,b)=>!taken.some(q=>a<q[1]&&b>q[0]);
      for(const m of t.matchAll(RX.kase)){let s=m[0],a=m.index,l;while((l=/^(?:of|the|and|&)\s+/.exec(s)||LEAD.exec(s))){a+=l[0].length;s=s.slice(l[0].length)}s=s.replace(/\s+(?:Law Rep|AIR|SCC|SCR|All ER|QB|KB|AC|Bing|Hare|U\.?S)\.?$/,'').replace(/[\s,]+$/,'');if(!/\sv/i.test(s)&&!/^(Re|Ex)\b/.test(s)||s.length>140)continue;if(!/\b(Co|Ltd|Ry|Ors|Anr|Inc|Corp|Pvt)\.$/.test(s))s=s.replace(/\.$/,'');taken.push([a,a+s.length]);add('case',s,c,a,a+s.length)}
      for(const m of t.matchAll(RX.law)){let s=m[0],a=m.index,l;while((l=/^(?:The|In|Under|See|By|Of|And|But|This|That)\s+/.exec(s))){a+=l[0].length;s=s.slice(l[0].length)}if(!free(a,a+s.length)||/^(?:Act|Rule 1|Order 1)$/.test(s))continue;taken.push([a,a+s.length]);add('law',s,c,a,a+s.length)}
      for(const m of t.matchAll(RX.term)){const w=norm(m[0]).toLowerCase(),d=byForm.get(w);if(d&&free(m.index,m.index+m[0].length))add('term',m[0].replace(/^\p{L}/u,x=>x.toLowerCase()),c,m.index,m.index+m[0].length,d)}
    }
    found=[...T.values()];
    // "Gerhard v. Bates" and "Gerhard v. Bates 2 E. & B." are one case: the short name wins.
    return found;
  }
  const of=t=>found.filter(x=>x.t===t),keepIt=()=>Host.call('lawKeep',{id:entry.id,data});
  // A thin line under what we know, on the pages you see.
  function under(){
    if(!book||!found||!window.Highlight)return;const h={term:new Highlight,law:new Highlight};
    for(const p of(two?[wins().l,wins().r]:[wins().r])){if(p.dataset.c==='')continue;const f=p.querySelector('.flow'),c=+p.dataset.c;let z;try{z=Pen.span(p)}catch{continue}for(const x of hits)if(x.c===c&&x.b>z[0]&&x.a<z[1]){const g=range(f,x.a,x.b);if(g)h[x.x.t==='term'?'term':'law'].add(g)}}
    CSS.highlights.set('term',h.term);CSS.highlights.set('law',h.law);
  }
  // ---------- One word or one law, on a card ----------
  const ask=explain;
  function card(x,g){
    const c=$('#card'),h=el('h3'),rs=g.getClientRects(),r=rs[rs.length-1],at=Pen.spot(g);lit=g.cloneRange();CSS.highlights?.set('now',new Highlight(lit));getSelection().removeAllRanges();
    h.append(el('span','',x.t==='term'?norm(g.toString()):x.name));c.className='';c.replaceChildren(h);
    if(x.t==='term'){c.append(el('p','',x.m));const b=el('button','ask','What does it mean here?');b.onclick=()=>{shut();ask(g)};c.append(b)}
    else{const n=x.n===1?'Named once in this file.':`Named ${x.n} times in this file.`,t=el('textarea');c.append(el('p','lawn',n));t.value=data.lines[x.k]||'';t.rows=2;t.maxLength=600;t.placeholder=x.t==='law'?'What does it say? Write it in your words':'What did it decide? Write it in your words';t.setAttribute('aria-label',t.placeholder);t.oninput=()=>{data.lines[x.k]=t.value.trim();if(!data.lines[x.k])delete data.lines[x.k];clearTimeout(t.w);t.w=setTimeout(keepIt,400)};c.append(t);const b=el('button','ask','Explain this sentence');b.onclick=()=>{const s=x.s,i=words(at.c).indexOf(s.slice(0,40)),f=wins()[wins().l.dataset.c===String(at.c)?'l':'r'].querySelector('.flow'),q=i>=0&&range(f,i,Math.min(i+s.length,i+398));shut();ask(q||g)};c.append(b)}
    if(at)c.append(Pen.tools(at));c.hidden=false;put(c,r);pop(c);
  }
  explain=g=>{
    const s=found&&Pen.spot(g),x=s&&hits.find(q=>q.c===s.c&&q.a<=s.a+1&&q.b>=s.b-1);if(!x||g.toString().length>x.b-x.a+2)return ask(g);
    const f=(g.startContainer.nodeType===1?g.startContainer:g.startContainer.parentElement).closest('.flow'),r=range(f,x.a,x.b);r?card(x.x,r):ask(g);
  };
  const paint=marks;marks=()=>{paint();under()};
  PARTS.forEach((p,i)=>{INKS[i][1]=p[1]});
  const row=Pen.tools;Pen.tools=(s,c)=>{const b=row(s,c);b.querySelectorAll('.inks button').forEach((k,i)=>k.append(el('small','',PARTS[i][1])));return b};
  // ---------- The case file ----------
  const go=(c,a)=>{shut();goTo(c,a)},cut=(s,n)=>s.length>n?s.slice(0,n-1).replace(/\s\S*$/,'')+'…':s;
  function file(){
    panel('Your case file',p=>{
      const ink=pens.filter(x=>x.k==='h').sort((a,b)=>a.c-b.c||a.a-b.a),two_=el('div','two'),r=el('button','tab ink_','Revise'),w=el('button','tab','Save for Word');r.onclick=()=>revise();w.onclick=()=>{Promise.resolve(Host.call('brief',{name:book.title,html:paper(ink)})).then(ok=>{if(ok!==false)w.textContent='Saved'})};two_.append(r,w);p.append(two_);
      p.append(el('h3','','Your brief'));const g=el('div','brief');
      for(const[k,name,tip]of PARTS){const mine=ink.filter(x=>x.p===k);if(k==='u'&&!mine.length)continue;const d=el('div','part p-'+k);d.append(el('b','',name));if(!mine.length)d.append(el('p','',tip));for(const x of mine){const b=el('button');b.append(el('span','',cut(x.t,170)));if(x.n)b.append(el('em','',x.n));b.onclick=()=>go(x.c,x.a);d.append(b)}g.append(d)}p.append(g);if(!ink.length)p.append(el('p','tip','Drag over a line and pick its colour. It lands in the right place here.'));
      const sec=(t,l,one,none)=>{const d=el('details'),s=el('summary','',t);s.append(el('small','',String(l.length)));d.append(s);if(!l.length)d.append(el('p','',none));const q=el('div','list');for(const x of l){const b=el('button');one(b,x);b.onclick=()=>go(x.c,x.a);q.append(b)}d.append(q);d.open=l.length>0&&l.length<7;p.append(d)};
      const lawn=(b,x)=>{b.append(x.name);if(data.lines[x.k])b.append(el('em','',data.lines[x.k]));else b.append(el('small','',cut(x.s,110)))};
      sec('Laws and articles',of('law'),lawn,'No section or article is named in this file.');sec('Cases it names',of('case'),lawn,'No other case is named in this file.');sec('Legal words',of('term').sort((a,b)=>a.name.localeCompare(b.name)),(b,x)=>b.append(el('mark','',x.name),el('small','',x.m)),'No legal words from our list are in this file.');
      if(saved.length)sec('Words you looked up',saved,(b,w)=>{b.append(el('mark','',w.w),el('small','',(w.m||'').split('In this sentence:')[0].trim()));const f=w.s&&find(w.s);w.c=f?f[0]:ch;w.a=f?f[1]:0},'');
    },$('#lawbtn'));
  }
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function paper(ink){
    let h=`<h1>${esc(book.title)}</h1>`;for(const[k,name]of PARTS){const m=ink.filter(x=>x.p===k);if(k==='u'&&!m.length)continue;h+=`<h2>${name}</h2>`+(m.length?m.map(x=>`<p>“${esc(x.t)}”${x.n?`<br><i>${esc(x.n)}</i>`:''}</p>`).join(''):'<p>&nbsp;</p>')}
    const l=(t,a,f)=>a.length?`<h2>${t}</h2><ul>${a.map(x=>`<li>${f(x)}</li>`).join('')}</ul>`:'',n=x=>`<b>${esc(x.name)}</b>${data.lines[x.k]?': '+esc(data.lines[x.k]):''}`;
    return h+l('Laws and articles',of('law'),n)+l('Cases it names',of('case'),n)+l('Legal words',of('term'),x=>`<b>${esc(x.name)}</b>: ${esc(x.m)}`)+l('Words you looked up',saved,w=>`<b>${esc(w.w)}</b>: ${esc((w.m||'').split('In this sentence:')[0].trim())}`);
  }
  // ---------- Revise: a card, what you think, what it says ----------
  const DAY=864e5,WAIT=[0,1,3,7,16,35];
  function deck(){
    const l=[];for(const x of of('term'))l.push({k:x.k,q:x.name,a:x.m,s:x.s});for(const x of[...of('law'),...of('case')])if(data.lines[x.k])l.push({k:x.k,q:x.name,a:data.lines[x.k],s:x.s});for(const w of saved)if(w.m)l.push({k:'word:'+w.w.toLowerCase(),q:w.w,a:w.m.split('In this sentence:')[0].trim(),s:w.s||''});
    const n=Date.now();return l.filter(x=>!data.cards[x.k]||data.cards[x.k].next<=n);
  }
  function revise(){
    const all=deck(),q=all.slice(0,12);let knew=0,seen_=new Set;
    panel('Revise',p=>{
      const box=el('div','rev');p.append(box);
      const end=()=>{const more=deck().length;box.replaceChildren(el('p','big',q.length||seen_.size?`You knew ${knew} of ${seen_.size}.`:'Nothing to revise right now.'),el('p','',more?`${more} more ${more===1?'is':'are'} waiting.`:'The ones you knew come back in a few days, just before you’d forget them.'));const d=el('div','two');if(more){const b=el('button','tab ink_','Keep going');b.onclick=()=>revise();d.append(b)}const f=el('button','tab','Back to the case file');f.onclick=()=>{shut();file()};d.append(f);box.append(d)};
      const next=()=>{
        const x=q.shift();if(!x)return end();const f=el('div','qa'),s=el('p','from'),i=x.s.toLowerCase().indexOf(x.q.toLowerCase());f.append(el('p','big',x.q));if(i>=0){let a=Math.max(0,i-90);s.append((a?'…':'')+x.s.slice(a,i).replace(a?/^\S*\s/:/^$/,''),el('mark','',x.s.slice(i,i+x.q.length)),cut(x.s.slice(i+x.q.length),110))}else s.textContent=cut(x.s,180);f.append(s);
        const d=el('div','two'),b=el('button','tab ink_','Show the answer');b.onclick=()=>{f.append(el('p','ans',x.a));const y=el('button','tab ink_','I knew it'),n=el('button','tab','Not yet');const done=ok=>{const c=data.cards[x.k]||{n:0};if(!seen_.has(x.k)&&ok)knew++;if(!ok){c.n=0;c.next=0;q.push(x)}else{c.n=seen_.has(x.k)?1:Math.min(5,c.n+1);c.next=Date.now()+WAIT[c.n]*DAY}seen_.add(x.k);data.cards[x.k]=c;keepIt();next()};y.onclick=()=>done(true);n.onclick=()=>done(false);d.replaceChildren(y,n);y.focus({preventScroll:true})};
        d.append(b);box.replaceChildren(el('p','left',q.length?`${q.length+1} left`:'Last one'),f,d);if(!calm.matches)f.animate([{transform:'translateX(18px)',opacity:0},{transform:'none',opacity:1}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});b.focus({preventScroll:true});
      };next();
    });$('#lawbtn').setAttribute('aria-expanded','true');
  }
  const st=el('style');st.textContent=`::highlight(term){text-decoration:underline dotted color-mix(in srgb,currentColor 62%,transparent) 1.5px;text-underline-offset:3px}::highlight(law){text-decoration:underline solid color-mix(in srgb,currentColor 48%,transparent) 1.5px;text-underline-offset:3px}
.inks button{height:auto!important;min-height:44px;width:auto!important;min-width:48px;padding:5px 3px 4px;gap:3px}.inks button small{font:500 11.5px/1.2 Literata,serif;color:var(--csoft)}.inks{gap:3px!important}
#card .lawn{font-size:14px;color:var(--csoft)}#card textarea{margin-top:8px}
.brief{display:grid;gap:8px;margin-top:8px}.part{border-radius:10px;padding:10px 12px;background:color-mix(in srgb,var(--c,var(--iy)) 34%,transparent)}.part.p-u{background:var(--chov)}.part>b{font:400 16px/1.3 Young,serif;display:block}#panel .part p{margin:2px 0 0;font-size:14px}.part button{display:block;width:100%;text-align:left;padding:6px 0;font-size:14.5px;line-height:1.45;border-radius:0}.part button+button{border-top:1px solid var(--cline)}.part button:hover span{text-decoration:underline}.part em{display:block;font:500 21px/25px Hand,cursive;white-space:pre-wrap}#panel .tip{margin:10px 0 0}
#panel details{border-top:1px solid var(--cline);margin-top:14px;padding-top:12px}#panel details+details{margin-top:10px}#panel summary{cursor:pointer;font:500 15px/1.4 Literata,serif}#panel summary small{margin-left:8px;color:var(--csoft)}#panel details .list{margin-top:6px;max-height:none}#panel details p{margin:6px 0 0}
#panel .rev .big{font:400 25px/1.25 Young,serif;color:var(--cink);margin:6px 0 8px;overflow-wrap:anywhere}#panel .rev .left{font-size:13.5px;margin:0}#panel .rev .ans{font-size:17px;color:var(--cink);border-top:1px solid var(--cline);padding-top:12px;margin:12px 0 0}#panel .rev mark{background:linear-gradient(transparent 58%,var(--iy) 58%);color:inherit}
@media(max-width:560px){#bar [data-do=notes]{display:none}}`;document.head.append(st);
  const b=el('button','','Case file');b.id='lawbtn';b.onclick=e=>{e.stopPropagation();if(book&&!opening)file()};$('[data-do=contents]').after(b);
  // Every time a file is opened, read it once.
  const openIt=Reader.open;
  async function start(){if(!book||on===entry.id)return;on=entry.id;try{const d=await Host.call('law',{id:entry.id});data=Object.assign({lines:{},cards:{}},d||{})}catch{data={lines:{},cards:{}}}scan();under()}
  const load=Pen.load;Pen.load=async()=>{on='';found=null;hits=[];await load();await start()};
  return{scan,file,revise,found:()=>found,hits:()=>hits,openIt};
})();
