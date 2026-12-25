// MOON Christmas theme: active while <html data-christmas="on">.
const root=document.documentElement, on=()=>root.dataset.christmas==='on';
const css=document.createElement('style');
css.textContent=`#xmas{position:fixed;inset:0;z-index:90;pointer-events:none}
[data-christmas=on] .moon-loader-frame svg{filter:saturate(.45) hue-rotate(165deg) brightness(1.08) drop-shadow(0 0 6px #bde6ff)}
[data-christmas=on] .moon-loader-halo{box-shadow:0 0 40px 14px #cdeeff}
.xgift{position:fixed;inset:0;z-index:120;display:grid;place-items:center;background:#0b1420cc}
.xgift button{font-size:120px;background:none;border:0;animation:xw 1s infinite}
.xgift button.open{animation:xo .7s forwards}
@keyframes xw{25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes xo{60%{transform:scale(1.6) rotate(20deg)}to{transform:scale(3);opacity:0}}`;
document.head.append(css);

const c=document.createElement('canvas');c.id='xmas';document.body.append(c);
const g=c.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a),STEP=6;
let W,H,flakes=[],balls=[],golems=[],piles=new Map(),surfaces=[],held=null,last=null,frame=0;
function size(){const d=Math.min(devicePixelRatio,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';g.setTransform(d,0,0,d,0,0);}
addEventListener('resize',size);size();

let audio;
function sound(f,len=.12,type='sine',vol=.05){try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+len);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+len);}catch{}}

// A surface is a ledge that collects snow. nav rolls into balls; the others wipe off.
function scan(){
  const list=[],add=(el,kind,max,y)=>{const r=el.getBoundingClientRect();if(!r.width||r.bottom<-50||r.top>H+80)return;
    let h=piles.get(el);const n=Math.ceil(r.width/STEP)+1;if(!h||h.length!==n)piles.set(el,h=new Float32Array(n));
    list.push({el,kind,max,x:r.left,w:r.width,y:y(r),h});};
  document.querySelectorAll('.site-header').forEach(e=>add(e,'nav',18,r=>r.bottom));
  document.querySelectorAll('.product-card').forEach(e=>add(e,'card',22,r=>r.top+4));
  document.querySelectorAll('.site-footer').forEach(e=>add(e,'floor',110,r=>r.bottom));
  surfaces=list;
}
function pileAt(s,x){return s.h[Math.round((x-s.x)/STEP)]||0;}
function deposit(s,x,amount){const i=Math.round((x-s.x)/STEP);for(let k=-2;k<=2;k++){const j=i+k;if(j>=0&&j<s.h.length)s.h[j]=Math.min(s.max,s.h[j]+amount/(1+Math.abs(k)));}}
function take(s,x,r){let got=0;for(let i=0;i<s.h.length;i++)if(Math.abs(s.x+i*STEP-x)<r){got+=s.h[i];s.h[i]=0;}return got;}

const near=(list,x,y)=>list.find(b=>Math.hypot(b.x-x,b.y-y)<b.r+14);
const newBall=(x,y,r)=>{const b={x,y,r,vx:0,vy:0,spin:0};balls.push(b);if(balls.length>12)balls.shift();return b;};
function down(e){
  if(!on())return;const {clientX:x,clientY:y}=e;
  held=near(golems,x,y)||near(balls,x,y)||null;
  if(!held){const s=surfaces.find(s=>s.kind==='nav'&&x>s.x&&x<s.x+s.w&&Math.abs(y-s.y+8)<26&&pileAt(s,x)>3);
    if(s){held=newBall(x,s.y-7,7);held.rolling=s;sound(300,.15,'triangle');}}
  if(held){held.vx=held.vy=0;held.on=null;last={x,y};e.preventDefault();sound(520);}
}
function move(e){
  if(!on())return;const x=e.clientX,y=e.clientY;
  if(held){
    const s=held.rolling;
    if(s&&Math.abs(y-s.y)<45){held.spin+=(x-held.x)/held.r;held.x=x;const got=take(s,x,held.r*.7);held.r=Math.min(34,held.r+got*.025);held.y=s.y-held.r;if(got>8)sound(180,.05,'triangle',.02);}
    else{held.rolling=null;held.vx=x-held.x;held.vy=y-held.y;held.x=x;held.y=y;}
    return;
  }
  for(const s of surfaces){if(s.kind==='nav'||x<s.x||x>s.x+s.w)continue;const h=pileAt(s,x);
    if(h>2&&y<s.y+12&&y>s.y-h-18){const got=take(s,x,20);for(let i=0;i<Math.min(14,got/6);i++)flakes.push({x:x+rnd(-18,18),y:y+rnd(0,8),r:rnd(1.5,4),vy:rnd(2,4),vx:rnd(-1,1),loose:true});if(got>20)sound(240,.07,'triangle',.02);}}
}
function up(){
  if(held&&!held.rolling){held.vx=Math.max(-18,Math.min(18,held.vx));held.vy=Math.max(-18,Math.min(18,held.vy));sound(400);}
  if(held)held.rolling=null;held=null;
}
addEventListener('pointerdown',down,{passive:false});addEventListener('pointermove',move);
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('touchstart',e=>{const t=e.touches[0];if(on()&&(near(balls,t.clientX,t.clientY)||near(golems,t.clientX,t.clientY)||surfaces.some(s=>t.clientX>s.x&&t.clientX<s.x+s.w&&Math.abs(t.clientY-s.y+8)<28&&pileAt(s,t.clientX)>3)))e.preventDefault();},{passive:false});

// Things resting on buttons and cards land on their top edge.
function ground(x,y,r){
  let best=H;const els=document.querySelectorAll('.site-header,.product-card,.button,.moon-review-card,.site-footer');
  for(const el of els){const b=el.getBoundingClientRect(),top=el.matches('.site-header,.site-footer')?b.bottom:b.top;
    if(x>b.left&&x<b.right&&top>=y+r-14&&top<best&&top>r)best=top;}
  return best;
}
function physics(o){
  if(o===held)return;
  o.vy+=.55;o.x+=o.vx;o.y+=o.vy;
  if(o.x<o.r||o.x>W-o.r){o.vx*=-.7;o.x=Math.max(o.r,Math.min(W-o.r,o.x));}
  const floor=ground(o.x,o.y-Math.max(o.vy,0),o.r);
  if(o.y+o.r>=floor&&o.vy>=0){if(o.vy>5)sound(150,.1,'triangle',.04);o.y=floor-o.r;o.vy=o.vy>4?-o.vy*.3:0;o.vx*=.93;}
  o.spin+=o.vx/o.r;
}
const circle=(x,y,r,f='#fff')=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill();};
function ball(x,y,r,spin){g.shadowColor='#5b7fa866';g.shadowBlur=8;circle(x,y,r);g.shadowBlur=0;circle(x+Math.cos(spin)*r*.5,y+Math.sin(spin)*r*.5,r*.14,'#d5e6f7');}
function golem(m){
  const {x,y,r,type,dir}=m,hop=m===held?0:Math.abs(Math.sin(frame/8))*3,b=y-hop;
  circle(x-r*.5,y+r*.85,r*.25,'#cfe0f2');circle(x+r*.5,y+r*.85,r*.25,'#cfe0f2');
  ball(x,b+r*.25,r*.75,0);ball(x,b-r*.65,r*.5,0);
  circle(x-r*.18,b-r*.75,2,'#222');circle(x+r*.18,b-r*.75,2,'#222');
  g.fillStyle='#e8772e';g.beginPath();g.moveTo(x,b-r*.66);g.lineTo(x+dir*r*.5,b-r*.56);g.lineTo(x,b-r*.5);g.fill();
  if(type===0){g.fillStyle='#c33';g.fillRect(x-r*.45,b-r*.28,r*.9,r*.18);}
  if(type===1){g.fillStyle='#222';g.fillRect(x-r*.5,b-r*1.12,r,r*.12);g.fillRect(x-r*.3,b-r*1.55,r*.6,r*.5);}
  if(type===2){g.fillStyle='#2a7d4f';g.beginPath();g.moveTo(x-r*.5,b-r);g.lineTo(x,b-r*1.7);g.lineTo(x+r*.5,b-r);g.fill();circle(x,b-r*1.7,r*.12);}
}
function tick(){
  requestAnimationFrame(tick);g.clearRect(0,0,W,H);
  if(!on()){flakes=[];balls=[];golems=[];piles.clear();surfaces=[];return;}
  if(frame++%2===0)scan();
  if(flakes.length<(W<700?70:140))flakes.push({x:rnd(0,W),y:-5,r:rnd(1,2.8),vy:rnd(.6,1.6),vx:rnd(-.3,.3)});
  if(frame%5===0)for(const s of surfaces)deposit(s,s.x+rnd(0,s.w),s.kind==='floor'?3:1.1);
  flakes=flakes.filter(f=>{f.y+=f.vy;f.x+=f.vx+Math.sin((frame+f.y)/40)*.25;
    if(!f.loose)for(const s of surfaces)if(f.x>s.x&&f.x<s.x+s.w&&f.y<=s.y&&f.y+f.vy>s.y-pileAt(s,f.x)){deposit(s,f.x,f.r*.5);return false;}
    circle(f.x,f.y,f.r,'#eef6ffdd');return f.y<H+8;});
  for(const s of surfaces){g.beginPath();g.moveTo(s.x,s.y);s.h.forEach((h,i)=>g.lineTo(Math.min(s.x+i*STEP,s.x+s.w),s.y-h));g.lineTo(s.x+s.w,s.y);g.fillStyle='#f8fbff';g.shadowColor='#5b7fa855';g.shadowBlur=5;g.fill();g.shadowBlur=0;}
  for(const b of balls){if(!b.rolling)physics(b);ball(b.x,b.y,b.r,b.spin);}
  // Two touching balls become a golem.
  outer:for(const a of balls)for(const b of balls)if(a!==b&&a!==held&&b!==held&&Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r){
    balls=balls.filter(o=>o!==a&&o!==b);golems.push({x:a.x,y:a.y-10,r:Math.max(18,Math.min(32,a.r+b.r)),vx:0,vy:-4,spin:0,dir:1,type:golems.length%3});if(golems.length>5)golems.shift();[660,880,1320].forEach((f,i)=>setTimeout(()=>sound(f,.2),i*90));break outer;}
  for(const m of golems){
    if(m!==held&&Math.abs(m.vy)<.6){m.vx=m.dir*.7;if(ground(m.x+m.dir*(m.r+4),m.y,m.r)>m.y+m.r+12||m.x<=m.r+1||m.x>=W-m.r-1){m.dir*=-1;m.vx=m.dir*.7;}
      for(const s of surfaces)if(Math.abs(s.y-m.y-m.r)<4&&m.x>s.x&&m.x<s.x+s.w)deposit(s,m.x,.25);}
    physics(m);golem(m);}
}
tick();

// One-time gift box the first time a visitor meets the theme.
function gift(){
  if(!on()||document.querySelector('.xgift'))return;
  try{if(localStorage.getItem('moon-xmas-gift'))return;}catch{}
  root.dataset.christmas='off';
  const d=document.createElement('div');d.className='xgift';d.innerHTML='<button aria-label="Open your gift · افتح هديتك">🎁</button>';
  d.firstChild.onclick=()=>{d.firstChild.className='open';[523,659,784,1047].forEach((f,i)=>setTimeout(()=>sound(f,.3),i*110));
    setTimeout(()=>{d.remove();try{localStorage.setItem('moon-xmas-gift','1');}catch{}root.dataset.christmas='on';
      for(let i=0;i<260;i++)flakes.push({x:W/2,y:H/2,r:rnd(2,5),vx:rnd(-9,9),vy:rnd(-9,6),loose:true});},650);};
  document.body.append(d);
}
new MutationObserver(gift).observe(root,{attributes:true,attributeFilter:['data-christmas']});gift();
