// MOON Christmas theme: active while <html data-christmas="on">.
// Everything uses viewport coordinates; ledges are re-measured every frame.
const root=document.documentElement, on=()=>root.dataset.christmas==='on';
const HAT=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100"><defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d8434b"/><stop offset=".6" stop-color="#ad1f30"/><stop offset="1" stop-color="#76121f"/></linearGradient></defs><path d="M20 76C24 42 44 14 68 13c22-1 36 17 39 40-10-12-20-17-28-15 10 10 16 23 17 38z" fill="url(#r)"/><path d="M79 38c-9-3-18 0-25 8" fill="none" stroke="#6d0f1c" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><path d="M14 75c24-9 66-9 90 0 5 2 5 14-1 15-28-7-60-7-88 0-7 0-7-13-1-15z" fill="#f7f4ee"/><path d="M16 86c28-6 58-6 86 0" fill="none" stroke="#d9d2c6" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="57" r="10" fill="#f7f4ee"/></svg>`;
const hatUrl='data:image/svg+xml,'+encodeURIComponent(HAT);
const hatImage=new Image();hatImage.src=hatUrl;

const css=document.createElement('style');
css.textContent=`.xpad{position:absolute;z-index:60;pointer-events:none}
.xtut{position:fixed;left:12px;right:12px;top:84px;max-width:340px;margin:auto;z-index:1200;background:#fffffff5;color:#17263a;border-radius:18px;padding:14px 16px;box-shadow:0 12px 34px #0004;font:600 14px/1.45 system-ui,sans-serif;text-align:center}
.xtut .hand{display:block;font-size:30px;height:40px}
.xtut button{margin:10px 4px 0;min-height:36px;padding:0 16px;border-radius:99px;border:1px solid #17263a33;background:none;color:inherit;font:inherit;cursor:pointer}
[data-christmas=on][data-frost=on] .site-header::after{content:"";position:absolute;left:0;right:0;top:100%;height:16px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2790%27%20height%3D%2716%27%3E%3Cpath%20d%3D%27M0%200H90V2L84%203%2081%2012%2078%203%2066%204%2063%208%2060%203%2045%203%2041%2015%2037%203%2024%204%2021%209%2018%203%208%203%205%2011%202%203%200%202Z%27%20fill%3D%27%23d6ecff%27%20fill-opacity%3D%27.85%27/%3E%3C/svg%3E") repeat-x}
[data-christmas=on][data-frost=on] :is(.moon-palette-dialog,.moon-mobile-dock,.site-header){border-color:#d6ecff88!important}
[data-christmas=on][data-frost=on] :is(a,button):active{box-shadow:0 0 0 3px #cdeaff88!important}
[data-christmas=on] .moon-mobile-dock{overflow:visible!important}
.xdeck{position:absolute;left:0;bottom:calc(100% - 24px);width:100%;pointer-events:none}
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
  const tall=Math.min(innerHeight*.75,Math.ceil(((dock?Math.max(...dock.h):0)+190)/40)*40)+'px';if(deck.style.height!==tall)deck.style.height=tall;
  const r=deck.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
  if(deck.width!==w||deck.height!==h){deck.width=w;deck.height=h;}
  deckG.setTransform(1,0,0,1,0,0);deckG.clearRect(0,0,w,h);deckG.setTransform(d,0,0,d,-r.left*d,-r.top*d);
}
const paintOn=(onBar,draw)=>{g=onBar&&deck.isConnected?deckG:screenG;draw();g=screenG;};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),STEP=6;
let W=0,H=0,DH=0,SY=0,lightPage=false,themeCheck=0,flakes=[],balls=[],golems=[],surfaces=[],dock=null,held=null,clock=0,then=0;
const piles=new Map();
let powder=[],covered=false,coverCheck=0;
const prefs={on:true,level:'medium',golems:true,play:true,frost:true,intro:true,calm:false};
let greeted=false;
const SCARVES=['#a8283a','#2f6b50','#c99335','#35587a','#7a4a63'];
try{Object.assign(prefs,JSON.parse(localStorage.getItem('moon-xmas-prefs')));}catch{}
const LEVEL={low:.4,medium:1,high:1.8};
function applyPrefs(){
  root.dataset.xintro=prefs.intro?'on':'off';
  root.dataset.frost=prefs.frost?'on':'off';
  if(root.dataset.christmasAllowed==='yes')root.dataset.christmas=prefs.on?'on':'off';
  if(!prefs.golems){document.querySelectorAll('.xpad').forEach(c=>c.remove());golems=[];greeted=false;}
  if(!prefs.play){balls=[];held=null;}
}
const calm={get matches(){return prefs.calm;}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Older Safari, Firefox and Android browsers lack these two.
function shown(el){
  if(!el.getClientRects().length)return false;
  if(getComputedStyle(el).visibility==='hidden')return false;
  for(let n=el;n&&n!==document.documentElement;n=n.parentElement)if(+getComputedStyle(n).opacity<.1)return false;
  return true;
}
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h);return this;};
const pointer={x:0,y:0,vx:0,vy:0,life:0};

function size(){
  const d=Math.min(devicePixelRatio||1,2);W=root.clientWidth;H=innerHeight;
  canvas.width=W*d;canvas.height=H*d;canvas.style.width=W+'px';canvas.style.height=H+'px';g.setTransform(d,0,0,d,0,0);
}
addEventListener('resize',size);size();

let audio;
function sound(f,len=.12,type='sine',vol=.05){try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+len);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+len);}catch{}}

/* ---------- Ledges that collect snow: the nav bar and the product cards ---------- */
const SPOTS=[['.moon-mobile-dock','dock',22]];
function scan(){
  const list=[];dock=null;
  const header=document.querySelector('.site-header'),headerBottom=header?Math.max(0,header.getBoundingClientRect().bottom):0;
  for(const [selector,kind,max] of SPOTS)document.querySelectorAll(selector).forEach((el,index)=>{
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||r.right<0||r.left>W||r.bottom<-60||r.top>H+60)return;
    // No snow under the header, behind the nav bar, or on cards that have not faded in yet.
    if(kind==='card'&&(r.top<headerBottom||(dock&&r.top>dock.y-16)||!shown(el)))return;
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
    const edge=Math.min(j,s.h.length-1-j),limit=34*Math.min(1,.25+edge/8);
    s.h[j]=Math.min(limit,s.h[j]+amount*rnd(.2,1.9)/(1+Math.abs(k)));
}
}
function take(s,x,r){let got=0;for(let i=0;i<s.h.length;i++)if(Math.abs(s.x+i*STEP-x)<r){got+=s.h[i];s.h[i]=0;}return got;}

/* ---------- Falling snow ---------- */
function newFlake(y){
  const r=Math.random()<.08?rnd(2.8,4):rnd(1,2.6);
  return {x:rnd(0,W),y,r,vy:.35+r*.38+rnd(0,.25),vx:rnd(-.2,.2),wx:0,wy:0,phase:rnd(0,7),sticky:Math.random()<.35};
}
function fill(){
  const want=Math.round(clamp(W*H/(W<700?5500:6500),50,260)*LEVEL[prefs.level]*(calm.matches?.45:1));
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
    const slow=calm.matches?.45:1;f.x+=(f.vx+f.wx+Math.sin(clock/45+f.phase)*.28)*dt*slow;f.y+=(f.vy+f.wy)*dt*slow;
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
let clumps=[],nextClump=200;
const clump=(x,y,r,vx=0)=>{clumps.push({x,y,r,vx,vy:0});clumps=clumps.slice(-40);};
function gravity(dt){
  if(dock){
    const h=dock.h,n=h.length;
    for(let i=0;i<n-1;i++){const d=h[i]-h[i+1];if(Math.abs(d)>4){const m=(Math.abs(d)-4)*.25*Math.sign(d);h[i]-=m;h[i+1]+=m;}}
    for(const [i,side] of [[1,-1],[n-2,1]])if(h[i]>7&&Math.random()<.03*dt){clump(dock.x+i*STEP,dock.y-h[i]*.5,rnd(2.5,4.5),side*rnd(.5,1.4));h[i]*=.6;}
  }
  if((nextClump-=dt)<=0){
    nextClump=rnd(70,200);const el=pick(onScreen('.product-card,.moon-quick-product,.moon-book-item'));
    if(el){const r=el.getBoundingClientRect();clump(rnd(r.left+12,r.right-12),r.top+6,rnd(3,6));}
  }
  for(const c of clumps){
    const before=c.y;c.vy+=.32*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
    const top=dock&&c.x>dock.x&&c.x<dock.x+dock.w?dock.y-pileAt(dock,c.x):null;
    if(top!==null&&before<=top+3&&c.y>=top){burst(c.x,top,Math.round(c.r*2+c.vy),c.r);deposit(dock,c.x,c.r*.9);c.done=true;}
    else snow(c.x,c.y,c.r);
  }
  clumps=clumps.filter(c=>!c.done&&c.y<H+10);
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
  if(!held&&onDockPile(x,y)){pending={x,y,t:performance.now()};e.preventDefault();}
  if(held){held.perch=null;held.vx=held.vy=0;held.onDock=false;e.preventDefault();sound(520);}
}
function move(x,y){
  if(!on())return;
  pointer.vx=clamp(x-pointer.x,-30,30);pointer.vy=clamp(y-pointer.y,-30,30);
  if(!pointer.life)pointer.vx=pointer.vy=0;
  pointer.x=x;pointer.y=y;pointer.life=40;
  if(pending&&Math.hypot(x-pending.x,y-pending.y)>9){
    if(Math.hypot(x-pending.x,y-pending.y)/(performance.now()-pending.t)<.45&&dock){held=newBall(x,dock.y-7,7);held.rolling=true;sound(300,.15,'triangle');}
    pending=null;
  }
  if(!held&&!pending&&dock&&Math.abs(pointer.vx)>9&&x>dock.x&&x<dock.x+dock.w&&y<dock.y+24&&y>dock.y-pileAt(dock,x)-28){
    const got=take(dock,x,34);if(got>3){swept+=got;burst(x,dock.y-8,Math.min(20,got/6),18);sound(240,.06,'triangle',.02);}
  }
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
  pending=null;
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
      if(golems.includes(o)&&speed>10){shatter(o);return;}
      if(balls.includes(o)&&speed>5){
        burst(o.x,top,Math.round(o.r+speed*2),o.r);take(dock,o.x,o.r);for(const d of [-1,1])deposit(dock,o.x+d*o.r*2,o.r*.7);sound(180,.12,'triangle',.04);
        balls=balls.filter(b=>b!==o);
      }else o.onDock=true;
      return;
    }
  }
  if(o.y+o.r>=DH){if(o.vy>10&&golems.includes(o)){shatter(o);return;}o.y=DH-o.r;o.vy=o.vy>5?-o.vy*.3:0;o.vx*=.9;}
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
/* ---------- The golem crew: they stay put, chat, make snowballs and throw them ---------- */
let shots=[],nextSpawn=0,pending=null;
const HOME=[.11,.64,.89],pick=a=>a[Math.floor(Math.random()*a.length)];
const WORDS={en:{hi:'Hey Moony! 👋',talk:['Coffee time?','So cold… lovely!','Nice scarf!','Play with me!','Smells like latte ☕'],reply:['Yes please!','Hehe!','You too!','Brr… sure!'],ready:'Catch this!',ouch:['Hey!!','Ouch ❄','Not the nose!'],win:'Oops… sorry!',back:'I’m back!'},
  ar:{hi:'أهلاً يا موني! 👋',talk:['وقت القهوة؟','الجو تلج… حلو!','كوفيتك جامدة!','تعالى نلعب!','ريحة اللاتيه ☕'],reply:['أكيد!','هههه','وإنت كمان!','يلا بينا'],ready:'امسك دي!',ouch:['إيه ده!','آي ❄','مناخيري!'],win:'معلش… آسف!',back:'أنا رجعت!'}};
const words=()=>WORDS[root.lang==='ar'?'ar':'en'];
const make=(x,y,extra)=>({x,y,r:rnd(10,13),vx:0,vy:0,wx:0,wy:0,spin:0,onDock:true,look:Math.floor(rnd(0,4)),scarf:pick(SCARVES),seed:rnd(0,7),state:'idle',t:rnd(60,200),say:'',sayT:0,born:0,hp:3,aim:null,...extra});
function speak(m,text,time=130){golems.forEach(o=>o.sayT=0);m.say=text;m.sayT=time;}
function act(m,state,time){m.state=state;m.t=time;}
function shatter(m){
  burst(m.x,m.y,60,m.r*1.6);if(dock)deposit(dock,m.x,m.r*.7);sound(160,.25,'triangle',.05);
  m.pad?.remove();golems=golems.filter(o=>o!==m);if(held===m)held=null;nextSpawn=clock+600;
}
function hurt(m){
  burst(m.x,m.y-m.r,14,m.r*.6);sound(240,.08,'triangle',.03);
  if(--m.hp<=0){shatter(m);return true;}
  act(m,'ouch',50);speak(m,pick(words().ouch),70);return false;
}
const TARGETS='.product-card,.moon-quick-product,.moon-book-item,main button,main a[class*=button],main a[class*=btn]';
function onScreen(sel){return [...document.querySelectorAll(sel)].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.top>70&&r.bottom<(dock?dock.y:H)&&shown(el);});}
function suggest(m){
  const names=[...document.querySelectorAll('.product-card h3,.moon-quick-product h3,.moon-book-item h3')].map(e=>e.textContent.trim()).filter(Boolean);
  const n=names.length&&pick(names),ar=root.lang==='ar';
  speak(m,n?(ar?`جرّب ${n}! ☕`:`Try the ${n}! ☕`):pick(words().talk),150);act(m,'wave',120);
}
function lob(m,x,y,el){
  const T=42;m.aim={x,y};
  shots.push({x:m.x,y:m.y-m.r*1.8,vx:(x-m.x)/T,vy:(y-m.y+m.r*1.8)/T-.11*T,from:m,el,life:el?T:90});
  act(m,'throw',30);
}
function splat(el,x,y){
  burst(x,y,22,12);sound(220,.08,'triangle',.03);
  if(el===document.body)return;
  if(!reduced.matches&&el.animate)el.animate({translate:['0px','-7px 2px','6px -2px','-3px','0px'],scale:['1','.95','1.03','1'],filter:['none','brightness(1.3) saturate(.7)','none']},{duration:450});
}
let quiet=0;
function think(m,dt){
  m.born=Math.min(1,m.born+dt/35);m.sayT-=dt;
  if(m===held)return;
  if(m.perch){
    const r=m.perch.getBoundingClientRect();m.stay-=dt;
    if(m.stay<=0||!m.perch.isConnected||!shown(m.perch)){m.perch=null;m.onDock=true;if(dock){m.x=clamp(m.x,dock.x+m.r,dock.x+dock.w-m.r);m.y=dock.y-m.r;burst(m.x,m.y,14,m.r);}return;}
    m.x=r.left+r.width*m.px;m.y=r.top-m.r;
  }else if(!m.onDock)return;
  if(m.state==='walk'&&dock){
    const d=clamp(m.go,dock.x+m.r,dock.x+dock.w-m.r)-m.x;
    if(Math.abs(d)<2)m.t=0;else{m.x+=Math.sign(d)*Math.min(Math.abs(d),1.1*dt);m.aim={x:m.go};}
  }
  if((m.t-=dt)>0)return;
  const o=pick(golems.filter(g=>g!==m&&(g.onDock||g.perch)&&g!==held)),el=pick(onScreen(TARGETS));
  if(m.state==='make'){
    if(el&&(!o||Math.random()<.5)){const r=el.getBoundingClientRect();lob(m,r.left+r.width*rnd(.25,.75),r.top+r.height*rnd(.2,.6),el);}
    else if(o&&Math.random()<.6)lob(m,o.x,o.y-o.r);else lob(m,rnd(20,W-20),rnd(90,H*.7),document.body);
    return;
  }
  if(calm.matches){act(m,'idle',200);return;}
  const card=pick(onScreen('.product-card,.moon-quick-product,.moon-book-item'));
  if(card&&golems.filter(g=>g.perch).length<2&&Math.random()<.15){m.perch=card;m.onDock=false;m.px=rnd(.2,.8);m.stay=rnd(500,900);burst(m.x,m.y,14,m.r);act(m,'wave',100);return;}
  const c=pick(['idle','walk','walk','make','make','dance','wave','talk','suggest','sleep','spin','sip','jump']);
  if((c==='talk'||c==='suggest')&&clock<quiet){act(m,'walk',120);m.go=o?o.x-Math.sign(o.x-m.x)*30:m.x+rnd(-90,90);return;}
  if(c==='talk'||c==='suggest'){quiet=clock+rnd(500,900);if(c==='suggest'||!o)suggest(m);else{m.aim=o;speak(m,pick(words().talk),90);act(m,'talk',90);act(o,'dance',100);}return;}
  act(m,c,c==='make'?70:rnd(60,160));
  if(m.perch&&c==='walk')m.state='dance';
  if(c==='walk')m.go=o&&Math.random()<.4?o.x-Math.sign(o.x-m.x)*26:dock.x+rnd(.08,.92)*dock.w;
}
function updateShots(dt){
  for(const s of shots){
    s.vy+=.22*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    const t=golems.find(o=>o!==s.from&&Math.hypot(o.x-s.x,o.y-o.r*.8-s.y)<o.r+3);
    if(s.el){if(s.life<=0)splat(s.el,s.x,s.y);else snow(s.x,s.y,4.5);continue;}
    if(t){s.life=0;if(hurt(t)&&golems.includes(s.from))speak(s.from,words().win,100);else if(golems.includes(t))t.aim=s.from;}
    else snow(s.x,s.y,3.6);
  }
  shots=shots.filter(s=>s.life>0);
  // A hard throw hurts a golem; a gently added ball makes it bigger.
  for(const b of [...balls]){
    if(b===held&&!b.rolling)continue;
    const t=golems.find(o=>o!==held&&Math.abs(o.x-b.x)<o.r+b.r&&b.y<o.y+o.r+b.r&&b.y>o.y-o.r*(o.tiers===3?4:2.6)-b.r);
    if(!t)continue;
    balls=balls.filter(o=>o!==b);
    if(held===b)held=null;
    if(!b.rolling&&Math.hypot(b.vx,b.vy)>12){hurt(t);continue;}
    t.tiers=3;
    t.r=Math.min(26,t.r+b.r*.4);t.hp++;burst(t.x,t.y-t.r,12,t.r);sound(700,.15);act(t,'dance',80);
  }
}
function paintPerch(m){
  if(!m.pad){m.pad=document.createElement('canvas');m.pad.className='xpad';m.pad.setAttribute('aria-hidden','true');document.body.append(m.pad);}
  const w=170,h=Math.ceil(m.r*6)+30,d=Math.min(devicePixelRatio||1,2),c=m.pad,x=m.x-w/2,y=m.y+m.r+6-h;
  if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';}
  c.style.left=x+scrollX+'px';c.style.top=y+scrollY+'px';
  const ctx=c.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.setTransform(d,0,0,d,-x*d,-y*d);
  g=ctx;golem(m,m.y);g=screenG;
}
function golem(m,screen){
  if(m===held&&!m.poked){m.poked=true;m.from=[m.x,m.y];}
  else if(m!==held&&m.poked){m.poked=false;if(Math.hypot(m.x-m.from[0],m.y-m.from[1])<8)suggest(m);}
  const r=m.r,s=m.state,time=clock/9+m.seed,out=m.born<1?1-Math.pow(1-m.born,3):1;
  const hop=s==='walk'?-Math.abs(Math.sin(time*2.4))*r*.22:s==='dance'?-Math.abs(Math.sin(time*1.6))*r*.45:s==='ouch'?Math.sin(time*9)*r*.1:0;
  const face=m.aim?Math.sign(m.aim.x-m.x)||1:1,lean=s==='walk'?Math.sin(time*2.4)*.13:s==='make'?face*.2:s==='dance'?Math.sin(time*1.6)*.16:s==='throw'?face*.25:0;
  g.save();g.translate(m.x,screen+r);g.scale(out,out*(1+Math.sin(time*.6)*.025));
  g.fillStyle='#0b1a2a2e';g.beginPath();g.ellipse(0,0,r*1.05,r*.16,0,0,7);g.fill();
  g.translate(0,hop);g.rotate(lean);g.translate(0,-r);
  if(m.tiers===3){snow(0,0,r*1.08);circle(0,r*.2,r*.09,'#3b4a5a');circle(0,r*.6,r*.09,'#3b4a5a');g.translate(0,-r*1.45);g.scale(.82,.82);}
  const hy=-r*1.3,hr=r*.72;
  for(const side of [-1,1]){
    let hx=side*r*1.45,hv=r*.05+Math.sin(time+side)*r*.08;
    if(s==='wave'&&side===1){hx=r*1.25+Math.sin(time*2.4)*r*.3;hv=-r*1.25;}
    if(s==='dance')hv=-r*.8+Math.sin(time*1.6+side*1.6)*r*.4;
    if(s==='make'){hx=face*r*(.9+side*.18);hv=r*.25;}
    if(s==='throw'&&side===face){hx=face*r*1.6;hv=-r*.9;}
    line([[side*r*.75,-r*.25],[hx,hv]],'#6b4a30',r*.13);line([[hx,hv],[hx+side*r*.22,hv-r*.22]],'#6b4a30',r*.08);
  }
  snow(0,0,r);
  if(s==='make')snow(face*r*.9,r*.25,r*.12+r*.28*(1-Math.max(0,m.t)/85));
  for(const y of [-.15,.25])circle(0,r*y,r*.09,'#3b4a5a');
  snow(0,hy,hr);
  const eye=face*hr*.1,blink=(clock+m.seed*60)%230<7;
  for(const side of [-1,1]){
    const ex=eye+side*hr*.36,ey=hy-hr*.1;
    if(blink||s==='ouch')line([[ex-hr*.13,ey],[ex+hr*.13,ey]],'#1c242c',hr*.08);
    else{circle(ex,ey,hr*.13,'#1c242c');circle(ex-hr*.04,ey-hr*.04,hr*.045,'#fff');}
    circle(ex+side*hr*.2,hy+hr*.24,hr*.13,'#f4949c66');
  }
  line([[eye,hy+hr*.12],[eye+face*hr*.55,hy+hr*.22]],'#ef7b22',hr*.17);
  if(s==='talk'||s==='ouch')circle(eye,hy+hr*.52,hr*(.08+.07*Math.abs(Math.sin(time*3))),'#1c242c');
  else line([[eye-hr*.22,hy+hr*.45],[eye,hy+hr*.56],[eye+hr*.22,hy+hr*.45]],'#1c242c',hr*.07);
  line([[-r*.55,-r*.7],[0,-r*.55],[r*.55,-r*.7]],m.scarf,r*.27);
  line([[-face*r*.35,-r*.6],[-face*r*.6,-r*.1+Math.sin(time)*r*.1]],m.scarf,r*.2);
  if(m.look===0&&hatImage.complete)g.drawImage(hatImage,-hr*1.05,hy-hr*1.75,hr*2.1,hr*1.75);
  if(m.look===1){g.fillStyle=m.scarf;g.beginPath();g.arc(0,hy-hr*.45,hr*.75,Math.PI,0);g.fill();snow(0,hy-hr*1.25,hr*.24);}
  if(m.look===2){line([[-hr,hy],[-hr*.6,hy-hr],[hr*.6,hy-hr],[hr,hy]],'#4a3428',hr*.14);for(const side of [-1,1])circle(side*hr,hy,hr*.3,m.scarf);}
  if(m.look===3){g.fillStyle='#232b36';g.fillRect(-hr*.9,hy-hr*.95,hr*1.8,hr*.24);g.fillRect(-hr*.55,hy-hr*1.75,hr*1.1,hr*.85);g.fillStyle=m.scarf;g.fillRect(-hr*.55,hy-hr*1.17,hr*1.1,hr*.22);}
  g.restore();
  if(m.sayT>0&&dock){
    g.save();g.font=`600 11px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';
    const w=g.measureText(m.say).width+16,x=clamp(m.x,dock.x+w/2,dock.x+dock.w-w/2),y=screen-r*(m.tiers===3?5.3:3.5);
    g.fillStyle='#fffffff2';g.shadowColor='#1f3b5c44';g.shadowBlur=6;g.beginPath();g.roundRect(x-w/2,y-10,w,20,10);g.moveTo(m.x-4,y+9);g.lineTo(m.x,y+15);g.lineTo(m.x+4,y+9);g.fill();
    g.shadowBlur=0;g.fillStyle='#1c2c3c';g.fillText(m.say,x,y+.5);g.restore();
  }
}
function formGolems(){
  if(!prefs.golems||golems.length>=5)return;
  for(const a of balls)for(const b of balls){
    if(a===b||a===held||b===held||Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r)continue;
    balls=balls.filter(o=>o!==a&&o!==b);
    const m=make(a.x,a.y-10,{onDock:false,vy:-3,r:clamp((a.r+b.r)*.75,10,20)});golems.push(m);act(m,'wave',120);speak(m,greeted?words().back:words().hi);greeted=true;return;
  }
}

function tick(now){
  requestAnimationFrame(tick);
  const dt=clamp((now-then)/16.67||1,0,3);then=now;
  g.clearRect(0,0,W,H);
  if(!on()){deck.remove();document.querySelectorAll('.xpad').forEach(c=>c.remove());greeted=false;clumps=[];shots=[];nextSpawn=0;flakes=[];powder=[];balls=[];golems=[];surfaces=[];held=null;piles.clear();return;}
  // Pop-ups stay clear: hide the snow while any dialog is open.
  if((coverCheck-=dt)<=0){coverCheck=8;covered=[...document.querySelectorAll('[role=dialog],[aria-modal=true]')].some(shown);}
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
  placeDeck();updateFlakes(dt);paintOn(true,drawPiles);updatePowder(dt);gravity(dt);
  for(const b of [...balls]){if(!b.rolling)physics(b,dt);paintOn(b.onDock||b.rolling,()=>ball(b.x,b.y,b.r,b.spin));}
  formGolems();
  updateShots(dt);watchTutorial(dt);
  for(const m of [...golems]){think(m,dt);if(!m.perch)physics(m,dt);if(!golems.includes(m))continue;
    if(m.perch&&m!==held)paintPerch(m);else{m.pad?.remove();m.pad=null;paintOn(m.onDock&&m!==held,()=>golem(m,m.y));}}
}
applyPrefs();
addEventListener('moon-xmas-prefs',e=>{Object.assign(prefs,e.detail);try{localStorage.setItem('moon-xmas-prefs',JSON.stringify(prefs));}catch{}applyPrefs();});
requestAnimationFrame(tick);

/* ---------- Hands-on tutorial ---------- */
let swept=0,tut=null;
const STEPS=[
  {hand:'👉',move:[[-60,0],[60,0]],en:'Press the snow on the bar and drag SLOWLY to roll a ball.',ar:'دوس على تلج الشريط واسحب بالراحة عشان تعمل كرة.',done:()=>balls.length>0||golems.length>0},
  {hand:'👉',move:[[-50,0],[10,0]],en:'Roll a second ball and bring them together: a snowman!',ar:'اعمل كرة تانية وقرّبهم من بعض: رجل تلج!',done:()=>golems.length>0},
  {hand:'👇',move:[[0,-22],[0,8]],en:'Roll one more ball onto him to make him three balls tall.',ar:'ضيف كرة تالتة عليه عشان يبقى تلات كرات.',done:()=>golems.some(m=>m.tiers===3)},
  {hand:'🖐️',move:[[-90,0],[90,0]],fast:true,en:'Swipe FAST across the bar to sweep the snow away.',ar:'امسح بسرعة على الشريط عشان تنضف التلج.',done:()=>swept>60}];
function endTutorial(){tut?.el.remove();tut=null;try{localStorage.setItem('moon-xmas-tour','1');}catch{}}
function startTutorial(){
  tut?.el.remove();const el=document.createElement('div');el.className='xtut';el.setAttribute('aria-live','polite');document.body.append(el);
  tut={el,i:-1};swept=0;stepTutorial(0);
}
function stepTutorial(i){
  if(i>=STEPS.length)return endTutorial();
  const s=STEPS[i],ar=root.lang==='ar';tut.i=i;tut.wait=40;
  tut.el.innerHTML=`<span class="hand" aria-hidden="true">${s.hand}</span><div>${i+1}/${STEPS.length} · ${ar?s.ar:s.en}</div><button data-next>${ar?'التالي':'Next'}</button><button data-skip>${ar?'تخطي':'Skip'}</button>`;
  tut.el.querySelector('.hand').animate?.(s.move.map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:s.fast?600:1700,iterations:Infinity});
  tut.el.querySelector('[data-next]').onclick=()=>stepTutorial(i+1);tut.el.querySelector('[data-skip]').onclick=endTutorial;
  // Make sure there is enough snow to practise with.
  if(dock)for(let k=0;k<dock.h.length;k++)dock.h[k]=Math.max(dock.h[k],14);
}
function watchTutorial(dt){
  if(!tut){
    let seen=true;try{seen=Boolean(localStorage.getItem('moon-xmas-tour'));}catch{}
    if(!seen&&dock&&prefs.play&&clock>240)startTutorial();
    return;
  }
  tut.el.hidden=covered;
  if((tut.wait-=dt)<=0&&STEPS[tut.i].done())stepTutorial(tut.i+1);
}
addEventListener('moon-xmas-tour',startTutorial);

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
