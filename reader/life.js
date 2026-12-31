// What moves around the book: light, petals and dust behind it, and Glance, who sits behind the pages and keeps you company.
const Life=(()=>{
  let cv,g,bits=[],place='',raf=0,wind=0,last=0,W=0,H=0,on=false;const R=(a,b)=>a+Math.random()*(b-a);
  const KIND={
    candle:{n:20,make:o=>({x:R(.72,1)*W,y:o?R(0,H):H+10,r:R(.8,2.3),vx:R(-6,6),vy:R(-34,-14),a:R(.35,.9),s:R(0,9)}),draw(b,t){const f=.6+.4*Math.sin(t*3+b.s);g.fillStyle=`rgba(255,${170+b.r*16|0},84,${b.a*f*.8})`;g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}},
    garden:{n:13,make:o=>({x:R(-.1,1)*W,y:o?R(0,H):-20,r:R(5,9),vx:R(6,20),vy:R(14,30),a:R(0,6),s:R(.5,1.6),c:['#F3B9C4','#F8D3D8','#FFF3E4','#EFA3B3'][Math.random()*4|0]}),draw(b,t){g.save();g.translate(b.x+Math.sin(t*b.s+b.a)*14,b.y);g.rotate(b.a+t*b.s*.5);g.scale(1,.45+.4*Math.abs(Math.sin(t*b.s)));g.shadowColor='rgba(40,40,20,.28)';g.shadowBlur=5;g.shadowOffsetY=5;g.fillStyle=b.c;g.beginPath();g.moveTo(0,-b.r);g.bezierCurveTo(b.r,-b.r*.8,b.r*.8,b.r*.7,0,b.r);g.bezierCurveTo(-b.r*.8,b.r*.7,-b.r,-b.r*.8,0,-b.r);g.fill();g.restore()}},
    library:{n:34,make:()=>({x:R(0,W),y:R(0,H),r:R(.6,1.9),vx:R(-5,5),vy:R(-4,5),a:R(.2,.6),s:R(0,9)}),draw(b,t){g.fillStyle=`rgba(255,226,170,${b.a*(.55+.45*Math.sin(t*.8+b.s))})`;g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}},
    sea:{n:26,make:()=>({x:R(0,W),y:R(0,H),r:R(1.5,4),vx:R(-2,6),vy:0,a:R(.3,.8),s:R(0,9)}),draw(b,t){const f=Math.max(0,Math.sin(t*1.1+b.s));if(!f)return;g.fillStyle=`rgba(255,255,255,${b.a*f*f})`;g.beginPath();const r=b.r*(.6+f);g.moveTo(b.x,b.y-r);g.quadraticCurveTo(b.x,b.y,b.x+r,b.y);g.quadraticCurveTo(b.x,b.y,b.x,b.y+r);g.quadraticCurveTo(b.x,b.y,b.x-r,b.y);g.quadraticCurveTo(b.x,b.y,b.x,b.y-r);g.fill()}},
    magic:{n:30,make:()=>({x:R(0,W),y:R(0,H),r:R(1.5,4.5),vx:R(-5,5),vy:R(-9,-2),a:R(.35,.9),s:R(0,9)}),draw(b,t){const f=Math.max(0,Math.sin(t*1.3+b.s));if(!f)return;g.fillStyle=`rgba(255,222,120,${b.a*f*f})`;g.beginPath();const r=b.r*(.6+f);g.moveTo(b.x,b.y-r);g.quadraticCurveTo(b.x,b.y,b.x+r,b.y);g.quadraticCurveTo(b.x,b.y,b.x,b.y+r);g.quadraticCurveTo(b.x,b.y,b.x-r,b.y);g.quadraticCurveTo(b.x,b.y,b.x,b.y-r);g.fill()}},
    rain:{n:16,make:o=>({x:R(0,W),y:o?R(0,H):-20,r:R(4,8),vx:-8,vy:R(120,210),a:R(.35,.7),s:0}),draw(b){g.fillStyle=`rgba(190,214,226,${b.a})`;g.shadowColor='rgba(10,20,30,.3)';g.shadowBlur=4;g.shadowOffsetY=4;g.beginPath();g.moveTo(b.x,b.y-b.r*1.7);g.bezierCurveTo(b.x+b.r*.3,b.y-b.r*.6,b.x+b.r*.8,b.y-b.r*.1,b.x+b.r*.7,b.y+b.r*.4);g.arc(b.x,b.y+b.r*.4,b.r*.7,0,Math.PI);g.bezierCurveTo(b.x-b.r*.8,b.y-b.r*.1,b.x-b.r*.3,b.y-b.r*.6,b.x,b.y-b.r*1.7);g.fill();g.shadowColor='transparent'}}};
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
  function frame(n){raf=on?requestAnimationFrame(frame):0;if(n-last<30)return;const dt=Math.min(.06,(n-last)/1000),k=KIND[place],t=n/1000;last=n;g.clearRect(0,0,W,H);if(!k)return;wind*=Math.pow(.2,dt);
    bits.forEach((b,i)=>{b.x+=(b.vx+wind*(3/(b.r+1)+.25))*dt;b.y+=(b.vy-Math.abs(wind)*.12)*dt;if(b.x<-40||b.x>W+40||b.y<-40||b.y>H+40){bits[i]=b=k.make(false);if(k===KIND.library||k===KIND.sea)b.a=.1}k.draw(b,t)})}
  KIND.law=KIND.library;KIND.cafe=KIND.library;
  return{
    start(p){if(p)place=p;if(calm.matches||B.classList.contains('lite'))return;cv=cv||$('#life');g=g||cv.getContext('2d');size();bits=KIND[place]?Array.from({length:Math.round(KIND[place].n*Math.min(1,W/1100+.25))},()=>KIND[place].make(true)):[];on=true;last=0;if(!raf)raf=requestAnimationFrame(frame)},
    stop(){on=false},size(){if(on)this.start()},gust(way){wind=-way*420}};
})();

const Friend=(()=>{
  let box,state='',back=0,idle=0,tell=0,awake=true;
  const face=s=>{if(!box||s===state)return;state=s;box.firstElementChild.innerHTML=GlanceAI.svg({state:s,size:200,id:'friend'})};
  const hop=(h=16)=>calm.matches||box.firstElementChild.animate([{transform:'none'},{transform:`translateY(${-h}px) scale(.97,1.04)`,offset:.4,easing:'cubic-bezier(.4,0,.7,.4)'},{transform:'translateY(3px) scale(1.05,.94)',offset:.8},{transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.7,.4,1)'});
  const calmDown=(ms=2600)=>{clearTimeout(back);back=setTimeout(()=>face('idle'),ms)};
  const left=()=>{const n=pages(ch)-pg-(two?2:1),p=Math.floor((entry.read||0)*100);return n<=0?'This is the last page of the chapter.':`${n===1?'One more page':n+' more pages'} in this chapter.`+(p>0&&p<100?` You are ${p}% in.`:'')};
  return{left,hop,
    ready(){if(box)return;box=$('#friend');box.firstElementChild.addEventListener('click',e=>{e.stopPropagation();face('found');calmDown();Help.menu()});face('idle');
      addEventListener('pointermove',e=>{if(!awake){awake=true;face('idle');hop()}clearTimeout(idle);idle=setTimeout(()=>{awake=false;face('sleeping')},9e4);const s=box.querySelector('svg');if(!s||state!=='idle')return;const r=box.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y)||1,k=Math.min(1,d/160);GlanceAI.look(s,x/d*k,y/d*k)},{passive:true})},
    say(t){const b=$('#said');b.textContent=t;b.classList.add('on');clearTimeout(tell);tell=setTimeout(()=>b.classList.remove('on'),3600)},
    think(){if(box){awake=true;face('thinking')}},found(){if(box){face('found');hop();calmDown()}},oops(){if(box){face('oops');calmDown()}},glad(){if(box){face('celebrating');hop(24);calmDown(6000)}},
    page(){Help.moved();if(box&&awake&&state==='idle'&&!calm.matches)box.firstElementChild.animate([{transform:'none'},{transform:'translateY(16px)',offset:.3},{transform:'none'}],{duration:640,easing:'cubic-bezier(.3,0,.2,1)'})},
    hush(){$('#said').classList.remove('on')}};
})();
