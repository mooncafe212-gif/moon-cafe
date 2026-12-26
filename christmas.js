// MOON Christmas theme: active while <html data-christmas="on">.
// Everything uses viewport coordinates; ledges are re-measured every frame.
const root=document.documentElement, on=()=>root.dataset.christmas==='on';
const HAT=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100"><defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d8434b"/><stop offset=".6" stop-color="#ad1f30"/><stop offset="1" stop-color="#76121f"/></linearGradient></defs><path d="M20 76C24 42 44 14 68 13c22-1 36 17 39 40-10-12-20-17-28-15 10 10 16 23 17 38z" fill="url(#r)"/><path d="M79 38c-9-3-18 0-25 8" fill="none" stroke="#6d0f1c" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><path d="M14 75c24-9 66-9 90 0 5 2 5 14-1 15-28-7-60-7-88 0-7 0-7-13-1-15z" fill="#f7f4ee"/><path d="M16 86c28-6 58-6 86 0" fill="none" stroke="#d9d2c6" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="57" r="10" fill="#f7f4ee"/></svg>`;
const hatUrl='data:image/svg+xml,'+encodeURIComponent(HAT);
const hatImage=new Image();hatImage.src=hatUrl;

const css=document.createElement('style');
css.textContent=`[data-christmas=on] .moon-mobile-dock{overflow:visible!important}
.xdeck{position:absolute;left:0;bottom:calc(100% - 24px);width:100%;height:124px;pointer-events:none}
[data-christmas=on] .product-card{position:relative}
[data-christmas=on] :is(.product-card,.moon-quick-product,.moon-book-item)::before{content:"";position:absolute;z-index:3;left:0;right:0;top:0;height:11px;border-radius:inherit;pointer-events:none;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%20200%2014%27%20preserveAspectRatio%3D%27none%27%3E%3Cpath%20d%3D%27M0%200H200V5C188%2012%20176%206%20164%207S142%2013%20128%208%20104%205%2090%209%2066%2013%2052%207%2028%206%2018%2010%204%209%200%207Z%27%20fill%3D%27%23f4f9ff%27/%3E%3C/svg%3E") top/100% 100% no-repeat;filter:drop-shadow(0 2px 2px #1f3b5c44)}
#xmas{position:fixed;left:0;top:0;z-index:1000;pointer-events:none}
[data-christmas=on] .brand .moon-brand-logo{position:relative;overflow:visible!important}
[data-christmas=on] .brand{overflow:visible!important}
[data-christmas=on] .brand .moon-brand-logo::after{content:"";position:absolute;z-index:2;width:46%;aspect-ratio:6/5;left:14%;top:-13%;background:url("${hatUrl}") center/contain no-repeat;transform:rotate(-17deg);filter:drop-shadow(0 2px 2px #0006);pointer-events:none}
[data-christmas=on][data-frost=on] .moon-mobile-dock{border-color:#e4f4ffcc!important;box-shadow:inset 0 14px 18px -14px #eaf7ff,0 0 16px #bfe4ff44!important}
[data-christmas=on][data-frost=on] :is(.product-card,.moon-quick-product,.moon-book-item){box-shadow:inset 0 0 0 1px #d9f0ffaa,inset 0 12px 18px -12px #e8f6ff,0 0 14px #bfe4ff33}
[data-christmas=on]:not([data-xintro=off]) .moon-loader-halo{box-shadow:0 0 40px 14px #cdeeff55}
.xgift{position:fixed;inset:0;z-index:1300;display:grid;place-items:center;background:#0b1420cc}
.xgift button{font-size:120px;background:none;border:0;animation:xw 1s infinite}
.xgift button.open{animation:xo .7s forwards}
@keyframes xw{25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes xo{60%{transform:scale(1.6) rotate(20deg)}to{transform:scale(3);opacity:0}}`;
document.head.append(css);

const canvas=document.createElement('canvas');canvas.id='xmas';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
let g=canvas.getContext('2d');
// Snow on the nav bar is drawn on a canvas inside the bar, so the two always move together.
const deck=document.createElement('canvas');deck.className='xdeck';deck.setAttribute('aria-hidden','true');
const deckG=deck.getContext('2d'),screenG=g;
function placeDeck(){
  const bar=document.querySelector('.moon-mobile-dock');if(!bar)return;
  if(deck.parentNode!==bar)bar.append(deck);
  const r=deck.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
  if(deck.width!==w||deck.height!==h){deck.width=w;deck.height=h;}
  deckG.setTransform(1,0,0,1,0,0);deckG.clearRect(0,0,w,h);deckG.setTransform(d,0,0,d,-r.left*d,-r.top*d);
}
const paintOn=(onBar,draw)=>{g=onBar&&deck.isConnected?deckG:screenG;draw();g=screenG;};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),STEP=6;
let W=0,H=0,DH=0,SY=0,lightPage=false,themeCheck=0,flakes=[],balls=[],golems=[],surfaces=[],dock=null,held=null,clock=0,then=0;
const piles=new Map();
let powder=[],covered=false,coverCheck=0;
const prefs={on:true,level:'medium',golems:true,play:true,frost:true,intro:true};
let greeted=false;
const SCARVES=['#a8283a','#2f6b50','#c99335','#35587a','#7a4a63'];
try{Object.assign(prefs,JSON.parse(localStorage.getItem('moon-xmas-prefs')));}catch{}
const LEVEL={low:.4,medium:1,high:1.8};
function applyPrefs(){
  root.dataset.xintro=prefs.intro?'on':'off';
  root.dataset.frost=prefs.frost?'on':'off';
  if(root.dataset.christmasAllowed==='yes')root.dataset.christmas=prefs.on?'on':'off';
  if(!prefs.golems){golems=[];greeted=false;}
  if(!prefs.play){balls=[];held=null;}
}
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const pointer={x:0,y:0,vx:0,vy:0,life:0};

function size(){
  const d=Math.min(devicePixelRatio||1,2);W=root.clientWidth;H=innerHeight;
  canvas.width=W*d;canvas.height=H*d;canvas.style.width=W+'px';canvas.style.height=H+'px';g.setTransform(d,0,0,d,0,0);
}
addEventListener('resize',size);size();

let audio;
function sound(f,len=.12,type='sine',vol=.05){try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+len);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+len);}catch{}}

/* ---------- Ledges that collect snow: the nav bar and the product cards ---------- */
const SPOTS=[['.moon-mobile-dock','dock',22]];
function scan(){
  const list=[];dock=null;
  const header=document.querySelector('.site-header'),headerBottom=header?Math.max(0,header.getBoundingClientRect().bottom):0;
  for(const [selector,kind,max] of SPOTS)document.querySelectorAll(selector).forEach((el,index)=>{
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||r.right<0||r.left>W||r.bottom<-60||r.top>H+60)return;
    // No snow under the header, behind the nav bar, or on cards that have not faded in yet.
    if(kind==='card'&&(r.top<headerBottom||(dock&&r.top>dock.y-16)||!el.checkVisibility({opacityProperty:true,visibilityProperty:true})))return;
    if(kind==='card')for(let n=el;n&&n!==document.body;n=n.parentElement)if(+getComputedStyle(n).opacity<.9)return;
    const key=kind==='dock'?'dock':el.className.split(' ')[0]+':'+(el.dataset.id||index),n=Math.ceil(r.width/STEP)+1;
    let h=piles.get(key);if(!h||h.length!==n)piles.set(key,h=new Float32Array(n));
    const radius=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,r.height/2,r.width/2);
    const s={kind,max,h,radius,x:r.left,w:r.width,y:r.top+SY};
    list.push(s);if(kind==='dock')dock=s;
  });
  surfaces=list;
}
// How far the ledge curves down near its rounded corners.
function curve(s,x){const d=s.radius-Math.min(x-s.x,s.x+s.w-x);return d>0?s.radius-Math.sqrt(Math.max(0,s.radius*s.radius-d*d)):0;}
const slot=(s,x)=>Math.round((x-s.x)/STEP);
const pileAt=(s,x)=>s.h[slot(s,x)]||0;
function deposit(s,x,amount){
  const i=slot(s,x);
  for(let k=-2;k<=2;k++){const j=i+k;if(j<0||j>=s.h.length)continue;
    const edge=Math.min(j,s.h.length-1-j),limit=s.max*Math.min(1,.3+edge/6);
    s.h[j]=Math.min(limit,s.h[j]+amount/(1+Math.abs(k)));}
}
function take(s,x,r){let got=0;for(let i=0;i<s.h.length;i++)if(Math.abs(s.x+i*STEP-x)<r){got+=s.h[i];s.h[i]=0;}return got;}

/* ---------- Falling snow ---------- */
function newFlake(y){
  const r=Math.random()<.08?rnd(2.8,4):rnd(1,2.6);
  return {x:rnd(0,W),y,r,vy:.35+r*.38+rnd(0,.25),vx:rnd(-.2,.2),wx:0,wy:0,phase:rnd(0,7),sticky:Math.random()<.35};
}
function fill(){
  const want=calm.matches?0:Math.round(clamp(W*H/(W<700?9000:12000),35,140)*LEVEL[prefs.level]);
  while(flakes.length<want)flakes.push(newFlake(rnd(-20,DH)));
  if(flakes.length>want)flakes.length=want;
}
function pushByPointer(o,strength){
  if(pointer.life<=0)return;
  const dx=o.x-pointer.x,dy=o.y-SY-pointer.y,d=Math.hypot(dx,dy)||1,R=95;
  if(d>R)return;
  const p=(1-d/R)*strength;
  o.wx+=(dx/d*.8+pointer.vx*.09)*p;o.wy+=(dy/d*.8+pointer.vy*.09)*p;
}
function updateFlakes(dt){
  const damp=Math.pow(.93,dt);
  // Pale pages need bluer flakes to stay visible.
  g.fillStyle=lightPage?'#b3d0ec':'#eef6ff';g.shadowColor=lightPage?'#3f6691':'#6f93b8aa';g.shadowBlur=3;g.beginPath();
  for(const f of flakes){
    const before=f.y;
    pushByPointer(f,dt);f.wx*=damp;f.wy*=damp;
    f.x+=(f.vx+f.wx+Math.sin(clock/45+f.phase)*.28)*dt;f.y+=(f.vy+f.wy)*dt;
    if(f.x<-6)f.x+=W+12;else if(f.x>W+6)f.x-=W+12;
    if(f.y>DH+8||f.y<-60){Object.assign(f,newFlake(-10));continue;}
    const screen=f.y-SY;
    if(screen<-8||screen>H+8)continue;
    if(f.sticky&&f.y>before){
      const s=surfaces.find(s=>f.x>s.x&&f.x<s.x+s.w&&(top=>before<=top&&f.y>top)(s.y+curve(s,f.x)-pileAt(s,f.x)));
      if(s){deposit(s,f.x,f.r*.55);Object.assign(f,newFlake(-10));continue;}
    }
    g.moveTo(f.x+f.r,screen);g.arc(f.x,screen,f.r,0,7);
  }
  g.fill();g.shadowBlur=0;
}
function burst(x,y,count,spread){
  if(calm.matches)return;
  for(let i=0;i<count;i++)powder.push({x:x+rnd(-spread,spread),y:y+rnd(-4,2),r:rnd(.8,2.4),vx:rnd(-2.6,2.6),vy:rnd(-3.4,-.6),life:rnd(25,50)});
  powder=powder.slice(-160);
}

function updatePowder(dt){
  g.fillStyle=lightPage?'#9fc0e4':'#f4f9ff';
  for(const p of powder){p.vy+=.18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;g.globalAlpha=clamp(p.life/20,0,1);g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();}
  g.globalAlpha=1;powder=powder.filter(p=>p.life>0);
}
function drawPiles(){
  for(const s of surfaces){
    if(!s.h.some(h=>h>.6))continue;
    const base=s.y-SY,last=s.h.length-1,at=i=>Math.min(s.x+i*STEP,s.x+s.w);
    const smooth=i=>(s.h[Math.max(0,i-1)]+s.h[i]*2+s.h[Math.min(last,i+1)])/4;
    g.beginPath();g.moveTo(s.x,base+curve(s,s.x)+1);
    for(let i=0;i<=last;i++)g.lineTo(at(i),base+curve(s,at(i))-smooth(i));
    for(let i=last;i>=0;i--)g.lineTo(at(i),base+curve(s,at(i))+Math.min(3,smooth(i)*.35));
    g.closePath();
    const shade=g.createLinearGradient(0,base-s.max,0,base+4);shade.addColorStop(0,'#ffffff');shade.addColorStop(1,'#cfe3f6');
    g.fillStyle=shade;g.shadowColor='#2c486855';g.shadowBlur=5;g.fill();g.shadowBlur=0;
  }
}

/* ---------- Snowballs and snow golems ---------- */
const hit=(list,x,y)=>list.find(b=>Math.hypot(b.x-x,b.y-y)<b.r+14);
const newBall=(x,y,r)=>{const b={x,y,r,vx:0,vy:0,wx:0,wy:0,spin:0,onDock:false};balls.push(b);if(balls.length>12)balls.shift();return b;};
const onDockPile=(x,y)=>dock&&x>dock.x&&x<dock.x+dock.w&&y-(dock.y-SY)<3&&y-(dock.y-SY)>-34&&pileAt(dock,x)>3;
const grabbable=(x,y)=>hit(golems,x,y+SY)||hit(balls,x,y+SY)||onDockPile(x,y);

function down(e){
  if(!on()||!prefs.play||covered)return;const x=e.clientX,y=e.clientY;
  Object.assign(pointer,{x,y,vx:0,vy:0,life:40});
  held=hit(golems,x,y+SY)||hit(balls,x,y+SY)||null;
  if(!held&&onDockPile(x,y)){held=newBall(x,dock.y-7,7);held.rolling=true;sound(300,.15,'triangle');}
  if(held){held.vx=held.vy=0;held.onDock=false;e.preventDefault();sound(520);}
}
function move(x,y){
  if(!on())return;
  pointer.vx=clamp(x-pointer.x,-30,30);pointer.vy=clamp(y-pointer.y,-30,30);
  if(!pointer.life)pointer.vx=pointer.vy=0;
  pointer.x=x;pointer.y=y;pointer.life=40;
  if(held){
    if(held.rolling&&dock&&Math.abs(y-(dock.y-SY))<45&&x>dock.x&&x<dock.x+dock.w){
      held.spin+=(x-held.x)/held.r;held.x=x;
      const got=take(dock,x,held.r*.7);held.r=Math.min(34,held.r+got*.025);held.y=dock.y-held.r;
      if(got>8)sound(180,.05,'triangle',.02);
    }else{held.rolling=false;held.vx=x-held.x;held.vy=y+SY-held.y;held.x=x;held.y=y+SY;}
    return;
  }
  // Brushing a card shakes its snow loose.
  for(const s of surfaces){
    if(s.kind!=='card'||x<s.x||x>s.x+s.w)continue;
    const top=s.y-SY,h=pileAt(s,x);
    if(h>2&&y<top+14&&y>top-h-18){const got=take(s,x,22);burst(x,s.y-4,Math.min(12,got/5),16);if(got>20)sound(240,.07,'triangle',.02);}
  }
}
function up(e){
  if(e?.pointerType!=='mouse')pointer.life=Math.min(pointer.life,8);
  if(!held)return;
  if(held.rolling)held.onDock=true;
  else{
    held.vx=clamp(held.vx,-14,14);held.vy=clamp(held.vy,-14,14);
    // Let go over the nav bar (even below its top edge) and it lands on the bar.
    if(dock&&held.x>dock.x&&held.x<dock.x+dock.w&&held.y+held.r>dock.y)held.y=dock.y-held.r-1;
    held.onDock=false;
    sound(400);
  }
  held.rolling=false;held=null;
}
addEventListener('pointerdown',down,{passive:false});
addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||held)move(e.clientX,e.clientY);});
addEventListener('pointerup',up);addEventListener('pointercancel',e=>{if(held)up(e);});
// Touch events keep arriving while the page scrolls, so a thumb swipe still stirs the snow.
addEventListener('touchstart',e=>{const t=e.touches[0];if(!on())return;Object.assign(pointer,{x:t.clientX,y:t.clientY,vx:0,vy:0,life:40});if(prefs.play&&!covered&&grabbable(t.clientX,t.clientY))e.preventDefault();},{passive:false});
addEventListener('touchmove',e=>{const t=e.touches[0];if(!held)move(t.clientX,t.clientY);},{passive:true});
addEventListener('touchend',()=>{pointer.life=Math.min(pointer.life,8);},{passive:true});
document.addEventListener('pointerleave',()=>{pointer.life=0;});

function physics(o,dt){
  if(o===held)return;
  if(o.onDock&&dock){
    o.x+=o.vx*dt;o.vx*=Math.pow(.9,dt);o.y=dock.y-o.r+curve(dock,o.x);o.vy=0;
    if(o.x<dock.x||o.x>dock.x+dock.w)o.onDock=false;
    return;
  }
  o.onDock=false;
  const before=o.y+o.r;
  o.vy=Math.min(16,o.vy+.45*dt);o.x+=o.vx*dt;o.y+=o.vy*dt;
  if(o.x<o.r||o.x>W-o.r){o.vx*=-.7;o.x=clamp(o.x,o.r,W-o.r);}
  if(dock&&o.vy>0&&o.x>dock.x&&o.x<dock.x+dock.w){
    const top=dock.y+curve(dock,o.x);
    if(before<=top+1&&o.y+o.r>=top){
      const speed=o.vy;o.y=top-o.r;o.vy=0;o.vx*=.5;
      if(balls.includes(o)&&speed>5){
        burst(o.x,top,Math.round(o.r+speed*2),o.r);deposit(dock,o.x,o.r*.6);sound(180,.12,'triangle',.04);
        balls=balls.filter(b=>b!==o);
      }else o.onDock=true;
      return;
    }
  }
  if(o.y+o.r>=DH){o.y=DH-o.r;o.vy=o.vy>5?-o.vy*.3:0;o.vx*=.9;}
  o.spin+=o.vx*dt/o.r;
}
const circle=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=fill;g.fill();};
function snow(x,y,r){
  const f=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
  f.addColorStop(0,'#ffffff');f.addColorStop(.62,'#eef6fd');f.addColorStop(1,'#b7d0e8');
  g.shadowColor='#1f3b5c55';g.shadowBlur=7;circle(x,y,r,f);g.shadowBlur=0;
}
function ball(x,y,r,spin){
  snow(x,y,r);
  for(let i=0;i<3;i++){const a=spin+i*2.1;circle(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,r*.09,'#c9def2');}
}
function line(points,color,width){g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));g.strokeStyle=color;g.lineWidth=width;g.lineCap=g.lineJoin='round';g.stroke();}
function golem(m,screen){
  const {x,r,look,dir}=m,walking=m!==held&&Math.abs(m.vx)>.1,step=clock/7+m.seed;
  const y=screen-(walking?Math.abs(Math.sin(step))*r*.09:0),sway=walking?Math.sin(step)*r*.05:0;
  g.save();g.translate(x,y);g.scale(m.wide,1);const headScale=m.head;
  // Soft ground shadow and two snow feet.
  g.fillStyle='#0b1a2a33';g.beginPath();g.ellipse(0,r*1.02+(screen-y),r*.95,r*.14,0,0,7);g.fill();
  snow(-r*.36,r*.84+(walking?Math.min(0,Math.sin(step))*r*.1:0),r*.22);
  snow(r*.36,r*.84+(walking?Math.min(0,-Math.sin(step))*r*.1:0),r*.22);
  // Twig arms with little fingers.
  for(const side of [-1,1]){
    const lift=Math.sin(step+side)*r*(walking?.18:.05),elbow=[side*r*.92,-r*.3],hand=[side*r*1.3,-r*.55+side*lift];
    line([[side*r*.45,-r*.18],elbow,hand],'#6b4a30',r*.1);
    line([hand,[side*r*1.46,-r*.76+side*lift]],'#6b4a30',r*.065);line([hand,[side*r*1.54,-r*.5+side*lift]],'#6b4a30',r*.065);
  }
  snow(0,r*.3,r*.66);snow(sway*.5,-r*.33,r*.49);snow(sway,-r*.98,r*.39*headScale);
  const hx=sway,hy=-r*.98,blink=(clock+m.seed*60)%260<7;
  if(m.rare){const a=clock/40;g.shadowColor='#bfe6ff';g.shadowBlur=10;circle(Math.cos(a)*r*1.5,-r*1.3+Math.sin(a)*r*.3,r*.1,'#fff');g.shadowBlur=0;}
  for(const by of [-.42,-.18,.18])circle(sway*.4,r*by,r*.075,'#25303a');
  for(const side of [-1,1]){if(blink)line([[hx+side*r*.08,hy-r*.09],[hx+side*r*.2,hy-r*.09]],'#1c242c',r*.035);else{circle(hx+side*r*.14,hy-r*.09,r*.065,'#1c242c');circle(hx+side*r*.14-r*.02,hy-r*.11,r*.022,'#fff');}circle(hx+side*r*.23,hy+r*.08,r*.07,'#f29aa055');}
  for(let i=-2;i<=2;i++)circle(hx+i*r*.075,hy+r*(.21-i*i*.014),r*.028,'#1c242c');
  const nose=g.createLinearGradient(hx,hy,hx+dir*r*.55,hy);nose.addColorStop(0,'#ff9b3d');nose.addColorStop(1,'#d65a12');
  g.fillStyle=nose;g.beginPath();g.moveTo(hx,hy-r*.05);g.quadraticCurveTo(hx+dir*r*.3,hy-r*.03,hx+dir*r*.56,hy+r*.07);g.quadraticCurveTo(hx+dir*r*.25,hy+r*.1,hx,hy+r*.09);g.fill();
  // Striped scarf with a tail that flaps behind.
  const scarf=m.scarf,flap=Math.sin(clock/9+m.seed)*r*.1;
  line([[hx-r*.34,hy+r*.32],[hx,hy+r*.42],[hx+r*.34,hy+r*.32]],scarf,r*.19);
  line([[hx-dir*r*.2,hy+r*.4],[hx-dir*r*.55,hy+r*.56+flap],[hx-dir*r*.66,hy+r*.86+flap]],scarf,r*.17);
  line([[hx-dir*r*.6,hy+r*.69+flap],[hx-dir*r*.48,hy+r*.66+flap]],'#fff6',r*.05);
  if(look===0&&hatImage.complete){g.translate(hx,hy-r*.34);g.rotate(dir*.14);g.drawImage(hatImage,-r*.5,-r*.6,r*1.05,r*.875);}
  if(look===1){
    g.fillStyle='#1e2329';g.beginPath();g.roundRect(hx-r*.48,hy-r*.38,r*.96,r*.11,r*.05);g.fill();
    g.beginPath();g.roundRect(hx-r*.29,hy-r*.86,r*.58,r*.5,r*.07);g.fill();
    g.fillStyle='#b92636';g.fillRect(hx-r*.29,hy-r*.52,r*.58,r*.11);
    circle(hx+r*.16,hy-r*.47,r*.06,'#e8424d');circle(hx+r*.08,hy-r*.49,r*.055,'#3d9a63');
  }
  if(look===3){
    line([[hx-r*.38,hy-r*.05],[hx-r*.28,hy-r*.42],[hx,hy-r*.5],[hx+r*.28,hy-r*.42],[hx+r*.38,hy-r*.05]],'#5a3b2c',r*.07);
    for(const side of [-1,1])circle(hx+side*r*.39,hy,r*.14,m.scarf);
  }
  if(look===4){line([[hx,hy-r*.36],[hx+r*.05,hy-r*.62]],'#4f6b3a',r*.06);circle(hx+r*.14,hy-r*.64,r*.09,'#5f8a48');circle(hx-r*.06,hy-r*.58,r*.07,'#c6303c');}
  if(look===2){
    g.fillStyle='#2f6f9f';g.beginPath();g.moveTo(hx-r*.38,hy-r*.24);g.quadraticCurveTo(hx-r*.36,hy-r*.76,hx,hy-r*.76);g.quadraticCurveTo(hx+r*.36,hy-r*.76,hx+r*.38,hy-r*.24);g.fill();
    line([[hx-r*.37,hy-r*.27],[hx,hy-r*.34],[hx+r*.37,hy-r*.27]],'#e9f3ff',r*.14);snow(hx,hy-r*.82,r*.15);
  }
  g.restore();
}
function formGolems(){
  if(!prefs.golems)return;
  for(const a of balls)for(const b of balls){
    if(a===b||a===held||b===held||Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r)continue;
    balls=balls.filter(o=>o!==a&&o!==b);
    golems.push({look:Math.floor(rnd(0,5)),scarf:SCARVES[Math.floor(rnd(0,5))],head:rnd(.88,1.12),rare:Math.random()<.08,x:a.x,y:a.y-10,r:clamp((a.r+b.r)*rnd(.75,1.15),15,34),wide:rnd(.86,1.14),vx:0,vy:-3,wx:0,wy:0,spin:0,dir:1,onDock:a.onDock||b.onDock,seed:rnd(0,7)});
    if(golems.length>5)golems.shift();
    [660,880,1320].forEach((f,i)=>setTimeout(()=>sound(f,.2),i*90));return;
  }
}
function greet(){
  if(greeted||!dock||!prefs.golems)return;greeted=true;
  golems.push({still:true,look:Math.floor(rnd(0,5)),scarf:SCARVES[0],head:1.12,rare:false,x:dock.x+34,y:dock.y-10,r:10,wide:1,vx:0,vy:0,wx:0,wy:0,spin:0,dir:1,onDock:true,seed:rnd(0,7)});
}
function walk(m){
  if(calm.matches){m.vx=0;return;}
  if(m.still||m===held||Math.abs(m.vy)>1)return;
  const left=m.onDock&&dock?dock.x+m.r*.5:m.r*1.6,right=m.onDock&&dock?dock.x+dock.w-m.r*.5:W-m.r*1.6;
  if(m.x<=left)m.dir=1;else if(m.x>=right)m.dir=-1;
  m.vx=m.dir*.6;
}

function tick(now){
  requestAnimationFrame(tick);
  const dt=clamp((now-then)/16.67||1,0,3);then=now;
  g.clearRect(0,0,W,H);
  if(!on()){deck.remove();greeted=false;flakes=[];powder=[];balls=[];golems=[];surfaces=[];held=null;piles.clear();return;}
  // Pop-ups stay clear: hide the snow while any dialog is open.
  if((coverCheck-=dt)<=0){coverCheck=8;covered=[...document.querySelectorAll('[role=dialog],[aria-modal=true]')].some(d=>d.checkVisibility({visibilityProperty:true,opacityProperty:true}));}
  canvas.style.visibility=covered?'hidden':'';
  if(covered)return;
  clock+=dt;SY=0;DH=H;
  if(root.clientWidth!==W)size();
  if((themeCheck-=dt)<=0){themeCheck=30;const c=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);lightPage=Boolean(c&&(c.length<4||+c[3]>0)&&+c[0]+ +c[1]+ +c[2]>500);}
  scan();fill();
  if(pointer.life>0)pointer.life=Math.max(0,pointer.life-dt);
  pointer.vx*=.85;pointer.vy*=.85;
  // A gentle steady build-up so the ledges do not stay bare.
  const cards=Math.max(1,surfaces.length-(dock?1:0));
  for(const s of surfaces)if(Math.random()<(s.kind==='dock'?.5:.27/cards)*dt*LEVEL[prefs.level])deposit(s,s.x+rnd(0,s.w),.9);
  placeDeck();updateFlakes(dt);paintOn(true,drawPiles);updatePowder(dt);
  for(const b of [...balls]){if(!b.rolling)physics(b,dt);paintOn(b.onDock||b.rolling,()=>ball(b.x,b.y,b.r,b.spin));}
  formGolems();
  greet();
  for(const m of golems){walk(m);physics(m,dt);paintOn(m.onDock&&m!==held,()=>golem(m,m.y));}
}
applyPrefs();
addEventListener('moon-xmas-prefs',e=>{Object.assign(prefs,e.detail);try{localStorage.setItem('moon-xmas-prefs',JSON.stringify(prefs));}catch{}applyPrefs();});
requestAnimationFrame(tick);

// One-time gift box the first time a visitor meets the theme.
function gift(){
  if(!on()||document.querySelector('.xgift'))return;
  try{if(localStorage.getItem('moon-xmas-gift'))return;}catch{}
  root.dataset.christmas='off';
  const d=document.createElement('div');d.className='xgift';d.innerHTML='<button aria-label="Open your gift · افتح هديتك">🎁</button>';
  d.firstChild.onclick=()=>{d.firstChild.className='open';[523,659,784,1047].forEach((f,i)=>setTimeout(()=>sound(f,.3),i*110));
    setTimeout(()=>{d.remove();try{localStorage.setItem('moon-xmas-gift','1');}catch{}root.dataset.christmas='on';
      burst(W/2,SY+H/2,200,60);},650);};
  document.body.append(d);
}
new MutationObserver(gift).observe(root,{attributes:true,attributeFilter:['data-christmas']});gift();
