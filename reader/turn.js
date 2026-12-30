// The turning sheet. It folds the way paper folds: a corner is lifted, a crease runs across the page, and the back comes over.
// Only two things are ever changed while it moves, a transform and a clip, so it stays smooth on a slow computer.
const Fold=(()=>{
  let at=null,raf=0,turnNo=0;const leaf=()=>$('.leaf'),px=n=>n.toFixed(2)+'px';
  // Keep the part of the page on one side of the crease.
  const cut=(w,h,side)=>{const p=[[0,0],[w,0],[w,h],[0,h]],o=[];p.forEach((a,i)=>{const b=p[(i+1)%4],s=side(a[0],a[1]),t=side(b[0],b[1]);if(s>=0)o.push(a);if(s>=0!==t>=0){const k=s/(s-t);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}});return o};
  const poly=p=>p.length<3?'polygon(0 0,0 0,0 0)':'polygon('+p.map(q=>px(q[0])+' '+px(q[1])).join()+')';
  // Paper doesn't stretch: the corner can't go further from the spine than the page allows.
  const hold=(x,y,cy,w,h)=>{for(const[oy,r]of[[cy,w],[h-cy,Math.hypot(w,h)]]){const d=Math.hypot(x,y-oy);if(d>r){x*=r/d;y=oy+(y-oy)*r/d}}return[x,y]};
  function pose(x,y,top){
    const w=G.pw,h=G.ph,oy=top?0:h,L=leaf(),f=L.querySelector('.front'),b=L.querySelector('.back'),c=L.querySelector('.cast'),s=L.querySelector('.flap');[x,y]=hold(x,y,oy,w,h);at={x,y,top};
    let dx=w-x,dy=oy-y,d=Math.hypot(dx,dy);const flat=d<.6;b.style.visibility=c.style.visibility=s.style.visibility=flat?'hidden':'visible';if(flat){f.style.clipPath='none';f.querySelector('b').style.opacity=0;return}
    const nx=dx/d,ny=dy/d,mx=(w+x)/2,my=(oy+y)/2,on=(a,q)=>(a-mx)*nx+(q-my)*ny,ang=Math.atan2(ny,nx),back=cut(w,h,on).map(q=>[w-q[0],q[1]]),lift=Math.min(1,d/(w*.5))*Math.min(1,(2*w-d)/(w*.5)+.12),clip=poly(back);
    f.style.clipPath=poly(cut(w,h,(a,q)=>-on(a,q)));
    const k=2*((w-mx)*nx-my*ny),m=`matrix(${(2*nx*nx-1).toFixed(5)},${(2*nx*ny).toFixed(5)},${(-2*nx*ny).toFixed(5)},${(1-2*ny*ny).toFixed(5)},${(w-k*nx).toFixed(2)},${(-k*ny).toFixed(2)})`;
    b.style.transform=m;b.style.clipPath=clip;s.style.transform=`translate(${px(-4*lift)},${px(9*lift)}) `+m;s.firstElementChild.style.clipPath=clip;s.style.opacity=.55*lift;
    const wide=(.25+.75*lift).toFixed(3),band=(e,X,Y,a,o)=>{e.style.transform=`translate(${px(X)},${px(Y)}) rotate(${a.toFixed(4)}rad) scaleX(${wide})`;e.style.opacity=o};
    band(f.querySelector('b'),mx,my,ang,lift);band(c.firstElementChild,mx,my,ang,lift);band(b.querySelector('b'),w-mx,my,Math.atan2(ny,-nx),.35+.65*lift);
    b.style.opacity=two||x>-w*.35?1:Math.max(0,1-(-x/w-.35)/.5);
  }
  const clear=()=>{cancelAnimationFrame(raf);turnNo++;at=null;const L=leaf();for(const e of L.children){e.style.transform=e.style.clipPath=e.style.visibility=e.style.opacity=''}L.hidden=true};
  // Runs f(ms) every frame until it answers true. A covered window gets no frames, so then it jumps to the end.
  function run(f,most){cancelAnimationFrame(raf);const my=++turnNo;return new Promise(go=>{let t0=0,t=0;const done=()=>{clearTimeout(t);document.removeEventListener('visibilitychange',gone);go()},end=()=>{if(my===turnNo){cancelAnimationFrame(raf);f(1e6)}done()},gone=()=>{if(document.hidden)end()},tick=n=>{if(my!==turnNo)return done();t0=t0||n;if(f(n-t0))done();else raf=requestAnimationFrame(tick)};document.addEventListener('visibilitychange',gone);t=setTimeout(end,most);raf=requestAnimationFrame(tick);gone()})}
  // A slow computer gets the same page without the soft shadow and the moving background.
  let slow=0;const pace=(n,ms)=>{if(document.hidden||ms<300||B.classList.contains('lite'))return;if(ms/Math.max(1,n)>30)slow++;else slow=0;if(slow>1||ms/Math.max(1,n)>60){B.classList.add('lite');Life.stop()}};
  // By itself: the corner swings over in a high arc, quick at first, and settles softly.
  function swing(way,ms,top){const w=G.pw,y0=top?0:G.ph,from=at&&{...at},high=G.ph*(top?-.2:.2);if(from)top=from.top;
    let n=0;return run(t=>{n++;if(t>=ms&&t<ms*2)pace(n,t);let e=Math.min(1,t/ms);e=e<.5?4*e*e*e*.92+e*.08*1:1-Math.pow(2-2*e,3)/2*.92-(1-e)*.08;const a=(way>0?e:1-e)*Math.PI;let x=w*Math.cos(a),y=y0-high*Math.sin(a)*(1-.25*Math.cos(a));if(from){const k=Math.max(0,1-e*2.4);x+=(from.x-(way>0?w:-w))*k;y+=(from.y-y0)*k}pose(x,y,top);return e>=1},ms+500)}
  // A small move, for the corner that curls up.
  function easeTo(X,Y){const a={...at};return run(t=>{const e=1-Math.pow(1-Math.min(1,t/260),3);pose(a.x+(X-a.x)*e,a.y+(Y-a.y)*e,a.top);return e>=1},700)}
  // Let go of the corner: it springs to one side.
  function spring(way,v=[0,0]){let{x,y,top}=at,last=0,vx=v[0],vy=v[1];const X=way>0?-G.pw:G.pw,Y=top?0:G.ph;
    return run(t=>{if(t>9e5){pose(X,Y,top);return true}let dt=Math.min(.04,(t-last)/1000);last=t;for(;dt>0;dt-=.008){const s=Math.min(dt,.008);vx+=(-150*(x-X)-23*vx)*s;vy+=(-150*(y-Y)-23*vy)*s;x+=vx*s;y+=vy*s}pose(x,y,top);return Math.abs(x-X)<1.2&&Math.abs(y-Y)<1.2&&Math.hypot(vx,vy)<30},1700)}
  // Far away in the book: a handful of pages rush past.
  function riffle(way,n){if(calm.matches||!two)return;const b=$('#book');for(let i=0;i<n;i++){const s=el('div','riff'),T=430+i*14,o={duration:T,delay:i*62,easing:'cubic-bezier(.45,.05,.4,1)',fill:'both'};s.append(el('i'),el('i'));s.style.zIndex=way>0?20-i:20+i;b.append(s);
      s.animate({transform:way>0?['rotateY(0deg)','rotateY(-180deg)']:['rotateY(-180deg)','rotateY(0deg)']},o).finished.catch(()=>{}).then(()=>s.remove());setTimeout(()=>s.remove(),T+i*62+400);if(i%2===0)Sound.one('turn'+(1+i%6),.2,{at:i*.062,rate:1.35+i*.03,pan:way*(.4-i*.1)})}}
  return{pose,clear,swing,spring,easeTo,riffle,stop(){cancelAnimationFrame(raf);turnNo++},get at(){return at}};
})();

// The silk ribbon: a short rope of points that falls, swings and comes to rest.
const Silk=(()=>{
  const N=11,moving=new WeakMap(),rest=()=>{const len=Math.round(G.ph*.56);return Array.from({length:N},(_,i)=>[Math.sin(i*.62)*2.2*(i/N),len*i/(N-1)])};
  const shape=p=>{const W=10,l=[],r=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(N-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;l.push([q[0]-nx*W,q[1]-ny*W]);r.push([q[0]+nx*W,q[1]+ny*W])});
    const line=a=>a.map((q,i)=>i?`Q${a[i-1].map(v=>v.toFixed(1))} ${[(a[i-1][0]+q[0])/2,(a[i-1][1]+q[1])/2].map(v=>v.toFixed(1))}`:`M${q.map(v=>v.toFixed(1))}`).join('')+`L${a[N-1].map(v=>v.toFixed(1))}`,e=p[N-1],u=p[N-2],d=Math.hypot(e[0]-u[0],e[1]-u[1])||1,n=[e[0]-(e[0]-u[0])/d*11,e[1]-(e[1]-u[1])/d*11];
    return line(l)+`L${n.map(v=>v.toFixed(1))}`+line(r.reverse()).replace('M','L')+'Z'};
  const paint=(s,p)=>s.querySelectorAll('path').forEach(e=>e.setAttribute('d',shape(p)));
  return{
    svg:()=>{const d=shape(rest());return`<svg class="ribbon" width="60" height="${Math.round(G.ph*.56)+30}" viewBox="-30 0 60 ${Math.round(G.ph*.56)+30}"><path class="sh" d="${d}"/><path class="si" d="${d}"/><path class="gl" d="${d}"/></svg>`},
    move(s,{drop=false,push=0}={}){
      if(calm.matches||document.hidden)return;const goal=rest(),seg=goal[N-1][1]/(N-1),old=moving.get(s);if(old&&!drop){old.push(push);return}
      const p=goal.map((q,i)=>drop?[Math.sin(i*2.1)*7,-6+i*1.5]:[...q]),o=p.map(q=>[...q]);let t0=0,last=0,owed=0;const push_=v=>p.forEach((q,i)=>o[i][0]-=v*i/N);if(push)push_(push);moving.set(s,{push:push_});
      const tick=t=>{t0=t0||t;const age=t-t0;for(owed=Math.min(40,owed+t-(last||t-8));owed>=8;owed-=8){for(let i=1;i<N;i++){const q=p[i],v=[(q[0]-o[i][0])*.972,(q[1]-o[i][1])*.985];o[i]=[...q];q[0]+=v[0]+(goal[i][0]-q[0])*.004;q[1]+=v[1]+.34}
          for(let k=0;k<7;k++)for(let i=1;i<N;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;if(d<=seg)continue;const m=(d-seg)/d;if(i===1){b[0]-=dx*m;b[1]-=dy*m}else{a[0]+=dx*m/2;a[1]+=dy*m/2;b[0]-=dx*m/2;b[1]-=dy*m/2}}}
        last=t;const k=Math.max(0,Math.min(1,(age-1700)/700));paint(s,p.map((q,i)=>[Math.max(-26,Math.min(26,q[0]+(goal[i][0]-q[0])*k)),q[1]+(goal[i][1]-q[1])*k]));if(k<1&&s.isConnected)requestAnimationFrame(tick);else moving.delete(s)};
      requestAnimationFrame(tick);
    }};
})();
