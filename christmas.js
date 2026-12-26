// MOON Christmas theme: active while <html data-christmas="on">.
// Everything uses viewport coordinates; ledges are re-measured every frame.
const root=document.documentElement, on=()=>root.dataset.christmas==='on';
const HAT=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100"><defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d8434b"/><stop offset=".6" stop-color="#ad1f30"/><stop offset="1" stop-color="#76121f"/></linearGradient></defs><path d="M20 76C24 42 44 14 68 13c22-1 36 17 39 40-10-12-20-17-28-15 10 10 16 23 17 38z" fill="url(#r)"/><path d="M79 38c-9-3-18 0-25 8" fill="none" stroke="#6d0f1c" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><path d="M14 75c24-9 66-9 90 0 5 2 5 14-1 15-28-7-60-7-88 0-7 0-7-13-1-15z" fill="#f7f4ee"/><path d="M16 86c28-6 58-6 86 0" fill="none" stroke="#d9d2c6" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="57" r="10" fill="#f7f4ee"/></svg>`;
const hatUrl='data:image/svg+xml,'+encodeURIComponent(HAT);
const hatImage=new Image();hatImage.src=hatUrl;

const css=document.createElement('style');
css.textContent=`.xpad{position:absolute;z-index:60;pointer-events:none}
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
  const tall=Math.min(innerHeight*.75,Math.ceil(((dock?Math.max(...dock.h):0)+260)/40)*40)+'px';if(deck.style.height!==tall)deck.style.height=tall;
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
  if(held){held.perch=held.slide=held.flight=held.duo=held.follow=null;held.turnOver=held.skates=0;held.trail=[];held.vx=held.vy=0;held.onDock=false;e.preventDefault();sound(520);}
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
    const got=take(dock,x,34);if(got>3){burst(x,dock.y-8,Math.min(20,got/6),18);sound(240,.06,'triangle',.02);}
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
    if(golems.includes(held))seat(held);
    sound(400);
  }
  held.rolling=false;held=null;
}
// Golems only climb onto a card when someone carries them there.
function seat(m){
  if(Math.hypot(m.vx,m.vy)>11||(dock&&m.y+m.r>dock.y-4&&m.x>dock.x&&m.x<dock.x+dock.w))return;
  const card=onCards().find(el=>{const r=el.getBoundingClientRect();return m.x>r.left&&m.x<r.right&&m.y>r.top-m.r*3&&m.y<r.bottom;});
  if(!card)return;
  const r=card.getBoundingClientRect();
  m.perch=card;m.seen=new Set([card]);m.rest=rnd(200,380);m.px=clamp((m.x-r.left)/r.width,.12,.88);m.vx=m.vy=0;m.y=r.top-m.r;
  burst(m.x,r.top,14,m.r);act(m,'wave',100);speak(m,pick(words().perch),90);
}
const onCards=()=>[...document.querySelectorAll('.product-card,.moon-quick-product,.moon-book-item')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<H&&shown(el);});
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
      if(golems.includes(o)&&speed>10&&!o.safe){shatter(o);return;}o.safe=false;
      if(balls.includes(o)&&speed>5){
        burst(o.x,top,Math.round(o.r+speed*2),o.r);take(dock,o.x,o.r);for(const d of [-1,1])deposit(dock,o.x+d*o.r*2,o.r*.7);sound(180,.12,'triangle',.04);
        balls=balls.filter(b=>b!==o);
      }else o.onDock=true;
      return;
    }
  }
  if(o.y+o.r>=DH){if(o.vy>10&&golems.includes(o)&&!o.safe){shatter(o);return;}o.safe=false;o.y=DH-o.r;o.vy=o.vy>5?-o.vy*.3:0;o.vx*=.9;}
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
const WORDS={en:{hi:'Hey Moony! 👋',talk:['Coffee time?','So cold… lovely!','Nice scarf!','Play with me!','Smells like latte ☕'],reply:['Yes please!','Hehe!','You too!','Brr… sure!'],ready:'Catch this!',ouch:['Hey!!','Ouch ❄','Not the nose!'],win:'Oops… sorry!',back:'I’m back!',dig:['Digging for beans ⛏','Ice, ice… found one!'],skates:['Skates on! ⛸','Watch this!'],tada:['Ta-da! ✨','Nailed it!'],go:'Wheee!',duo:{five:'High five! ✋',hug:'Warm hug ❤',dance:'Dance with me! ♪',pass:'Catch!',chase:'Tag, you’re it!',pair:'Skate with me! ⛸'},yawn:'Zzz…',sip:'Mmm, hot!',perch:['Nice view up here!','I like this one!'],
    guide:['Hi, I’m Moony! 👋 Can you help me make a friend?','Press the snow on the bar and drag SLOWLY to roll a snowball ⚪','Great! Roll one more and push the two together ⚪⚪','A friend! Thank you 💙 Drag us onto any card to sit there.']},
  ar:{hi:'أهلاً يا موني! 👋',talk:['وقت القهوة؟','الجو تلج… حلو!','كوفيتك جامدة!','تعالى نلعب!','ريحة اللاتيه ☕'],reply:['أكيد!','هههه','وإنت كمان!','يلا بينا'],ready:'امسك دي!',ouch:['إيه ده!','آي ❄','مناخيري!'],win:'معلش… آسف!',back:'أنا رجعت!',dig:['بحفر على بن ⛏','تلج… لقيت واحدة!'],skates:['لبست الزلاجة! ⛸','اتفرج بقى!'],tada:['تادا! ✨','معلّم!'],go:'وييي!',duo:{five:'كفك! ✋',hug:'حضن دافي ❤',dance:'ارقص معايا! ♪',pass:'امسك!',chase:'مسكتك، دورك!',pair:'اتزحلق معايا! ⛸'},yawn:'خخخ…',sip:'الله، سخنة!',perch:['المنظر حلو من هنا!','عاجبني ده!'],
    guide:['أهلاً، أنا موني! 👋 تساعدني أعمل صاحب؟','دوس على تلج الشريط واسحب بالراحة عشان تعمل كرة ⚪','برافو! اعمل كرة تانية وزقّهم على بعض ⚪⚪','بقى عندي صاحب! شكراً 💙 اسحبنا على أي كارت نقعد عليه.']}};
const words=()=>WORDS[root.lang==='ar'?'ar':'en'];
const make=(x,y,extra)=>({x,y,r:rnd(13,15),vx:0,vy:0,wx:0,wy:0,spin:0,onDock:true,look:Math.floor(rnd(0,4)),scarf:pick(SCARVES),seed:rnd(0,7),state:'idle',t:rnd(60,200),say:'',sayT:0,born:0,hp:3,aim:null,...extra});
function speak(m,text,time=130){if(guide&&m!==guide.m)return;golems.forEach(o=>o.sayT=0);m.say=text;m.sayT=time;}
function act(m,state,time){m.state=state;m.t=time;}
function shatter(m){
  burst(m.x,m.y,60,m.r*1.6);if(dock)deposit(dock,m.x,m.r*.7);sound(160,.25,'triangle',.05);
  m.pad?.remove();golems=golems.filter(o=>o!==m);if(held===m)held=null;nextSpawn=clock+600;
}
let guide=null;
const seenGuide=()=>{try{return Boolean(localStorage.getItem('moon-xmas-friend'));}catch{return false;}};
const markGuide=()=>{try{localStorage.setItem('moon-xmas-friend','1');}catch{}};
// One golem is always waiting; a first-time visitor also gets a short lesson from him.
function welcome(){
  if(!prefs.golems||golems.length||!dock||covered||clock<50||clock<nextSpawn)return;
  const r=14,m=make(dock.x+Math.max(r+6,dock.w*.14),dock.y-r,{r});golems.push(m);burst(m.x,m.y,22,r);act(m,'wave',140);
  if(!seenGuide()&&prefs.play&&!guide)guide={m,i:0,t:0};
  else speak(m,greeted?words().back:words().hi,150);
  greeted=true;
}
function guideStep(dt){
  if(!guide)return;
  const m=guide.m;
  if(!golems.includes(m)||!prefs.play){guide=null;return;}
  guide.t+=dt;const i=guide.i;
  const next=(i===0&&guide.t>210)||(i===1&&(balls.length>0||golems.length>1))||(i===2&&golems.length>1);
  if(next){guide.i=golems.length>1?3:i+1;guide.t=0;act(m,'jump',50);}
  m.say=words().guide[guide.i];m.sayT=20;golems.forEach(o=>{if(o!==m)o.sayT=0;});
  if(guide.i===1){
    if(guide.t>240)markGuide();
    // Keep enough snow on the bar to practise with.
    for(let k=2;k<dock.h.length-2;k++)dock.h[k]=Math.max(dock.h[k],9);
  }
  if((guide.i===3&&guide.t>360)||guide.t>2700){markGuide();guide=null;}
}
/* Feet and shovels carve the snow on the bar and fling chips. */
function carve(x,width,keep){
  if(!dock)return 0;let got=0;
  for(let i=0;i<dock.h.length;i++)if(Math.abs(dock.x+i*STEP-x)<width){const cut=Math.max(0,dock.h[i]-2)*(1-keep);dock.h[i]-=cut;got+=cut;}
  return got;
}
function chip(x,y,dir){if(!calm.matches&&powder.length<160)powder.push({x,y,r:rnd(1,2.6),vx:dir*rnd(.4,2.2),vy:rnd(-3,-1),life:rnd(20,36)});}
/* ---------- Ice skating ---------- */
const free=m=>m!==held&&m.onDock&&!m.perch&&!m.flight&&!m.duo&&!(guide&&guide.m===m);
function skateOn(m,time=rnd(520,900)){
  m.duo=null;m.skates=time;m.lace=55;m.sv=0;m.trick=null;m.trail=[];m.state='lace';m.t=60;
  m.go=dock.x+(m.x<dock.x+dock.w/2?.9:.1)*dock.w;
}
function skateOff(m){m.skates=0;m.trick=null;m.trail=[];m.sv=0;act(m,'jump',50);}
function skating(m,dt){
  if(m.lace>0){m.lace-=dt;if(m.lace<=0){burst(m.x,m.y+m.r,12,m.r);sound(900,.1);speak(m,pick(words().skates),80);}return;}
  m.state='skate';m.t=30;
  const lo=dock.x+m.r*1.3,hi=dock.x+dock.w-m.r*1.3,mid=(lo+hi)/2;
  if(m.follow&&golems.includes(m.follow)&&m.follow.skates>0)m.go=m.follow.x-Math.sign(m.follow.sv||1)*m.r*3;
  else if(Math.abs(m.go-m.x)<m.r*2.5)m.go=m.x<mid?rnd(mid,hi):rnd(lo,mid);
  const want=clamp((m.go-m.x)/34,-3.4,3.4),before=Math.sign(m.sv);
  // Momentum: he pushes off, glides and carves a wide turn.
  m.sv+=(want-m.sv)*Math.min(1,.055*dt);m.x=clamp(m.x+m.sv*dt,lo,hi);m.aim={x:m.x+(m.sv||1)*40};
  if(before&&Math.sign(m.sv)!==before)for(let i=0;i<9;i++)chip(m.x,m.y+m.r-2,before);
  carve(m.x,m.r*.6,Math.pow(.9,dt));
  m.trail.push({x:m.x,life:70});m.trail=m.trail.filter(p=>(p.life-=dt)>0).slice(-60);
  if(m.trick){m.trick.t+=dt;if(m.trick.t>=m.trick.dur){if(m.trick.k==='axel'){burst(m.x,m.y+m.r,14,m.r);sound(620,.1,'triangle',.03);}m.trick=null;}}
  else if(Math.abs(m.sv)>1.4&&Math.random()<.014*dt){const k=pick(['spin','axel','glide','glide']);m.trick={k,t:0,dur:k==='glide'?90:k==='spin'?56:48};}
  if((m.skates-=dt)<=0&&!m.follow)skateOff(m);
}
function drawTrail(m){
  if(!m.trail?.length||!dock)return;
  g.save();g.lineWidth=1.3;g.lineCap='round';
  for(let i=1;i<m.trail.length;i++){const a=m.trail[i-1],b=m.trail[i];g.strokeStyle=`rgba(96,150,200,${(b.life/110).toFixed(2)})`;g.beginPath();g.moveTo(a.x,m.y+m.r-1);g.lineTo(b.x,m.y+m.r-1);g.moveTo(a.x-6,m.y+m.r+2);g.lineTo(b.x-6,m.y+m.r+2);g.stroke();}
  g.restore();
}

/* ---------- The way down: slide to the edge, leap card to card, land on the bar ---------- */
function nextLedge(m){
  const from=m.perch.getBoundingClientRect(),header=document.querySelector('.site-header'),ceiling=Math.max(40,header?header.getBoundingClientRect().bottom:0)+m.r*2;
  let best=null,score=Infinity;
  for(const el of onCards()){
    if(m.seen.has(el))continue;
    const r=el.getBoundingClientRect(),dy=r.top-from.top,dx=r.left+r.width/2-m.x;
    if(dy<-12||r.top<ceiling||r.top>(dock?dock.y:H)-m.r*3||Math.hypot(dx,dy)>430)continue;
    const d=Math.hypot(dx,dy*1.4)+(dy<12?60:0);
    if(d<score){score=d;best=el;}
  }
  return best;
}
function leave(m){
  const el=nextLedge(m),r=m.perch.getBoundingClientRect();
  const toward=el?el.getBoundingClientRect().left+el.offsetWidth/2:dock.x+dock.w/2;
  m.slide={from:m.px,to:toward>=r.left+r.width/2?.9:.1,t:0,dur:40,next:el};act(m,'slide',99);
}
function slideStep(m,dt){
  const sl=m.slide,r=m.perch.getBoundingClientRect();sl.t+=dt;
  const k=clamp(sl.t/sl.dur,0,1);m.px=sl.from+(sl.to-sl.from)*k*k;m.x=r.left+r.width*m.px;m.y=r.top-m.r;m.aim={x:m.x+(sl.to>sl.from?40:-40)};
  if(Math.random()<.7*dt)chip(m.x,r.top-2,sl.to>sl.from?-1:1);
  if(k<1)return;
  const next=sl.next&&sl.next.isConnected&&shown(sl.next)?sl.next:null;
  leap(m,next);
}
function leap(m,el){
  let px=.5;
  if(el){const r=el.getBoundingClientRect();px=clamp((m.x-r.left)/r.width,.22,.78);}
  const landing=el?null:clamp(m.x+rnd(-70,70),dock.x+m.r*2,dock.x+dock.w-m.r*2);
  const x0=m.x,y0=m.y+scrollY,end=el?{x:el.getBoundingClientRect().left+el.offsetWidth*px,y:el.getBoundingClientRect().top-m.r}:{x:landing,y:dock.y-m.r};
  const far=Math.hypot(end.x-x0,end.y-m.y);
  m.flight={el,px,landing,x0,y0,t:0,dur:clamp(34+far/9,40,75),lift:clamp(46+far*.12,50,120),flip:far>150?(end.x>=x0?1:-1):0};
  if(el)m.seen.add(el);
  m.perch=null;m.slide=null;m.onDock=false;act(m,'fly',99);sound(560,.14,'triangle',.03);
  if(Math.random()<.4)speak(m,words().go,50);
}
function fly(m,dt){
  const f=m.flight;
  if(f.el&&(!f.el.isConnected||!shown(f.el))){f.el=null;f.landing=clamp(m.x,dock.x+m.r*2,dock.x+dock.w-m.r*2);}
  f.t+=dt;const k=clamp(f.t/f.dur,0,1);
  const r=f.el?.getBoundingClientRect(),x1=r?r.left+r.width*f.px:f.landing,y1=r?r.top-m.r:dock.y-m.r;
  const y0=f.y0-scrollY;
  m.x=f.x0+(x1-f.x0)*k;m.y=y0+(y1-y0)*k-Math.sin(Math.PI*k)*f.lift;m.aim={x:x1};
  m.turnOver=f.flip*Math.PI*2*clamp((k-.12)/.76,0,1);
  if(k<1)return;
  m.flight=null;m.turnOver=0;m.x=x1;m.y=y1;m.vx=m.vy=0;burst(x1,y1+m.r,16,m.r);sound(300,.1,'triangle',.04);
  if(f.el){m.perch=f.el;m.px=f.px;m.rest=rnd(34,70);act(m,'land',24);}
  else{m.onDock=true;m.safe=false;m.seen=null;act(m,'land',40);speak(m,pick(words().tada),90);}
}

/* ---------- Things golems do together ---------- */
let shared=0;
function invite(m){
  if(clock<shared||calm.matches||!free(m)||m.skates>0)return false;
  const o=pick(golems.filter(g=>g!==m&&free(g)&&!(g.skates>0)));if(!o)return false;
  const kind=pick(['five','hug','dance','pass','chase','pair']);shared=clock+rnd(500,800);
  speak(m,words().duo[kind],100);
  if(kind==='pair'){skateOn(m,720);skateOn(o,720);o.follow=m;m.partner=o;return true;}
  const duo={kind,a:m,b:o,t:0,phase:'meet'};m.duo=o.duo=duo;act(m,'walk',999);act(o,'walk',999);return true;
}
function endDuo(d){for(const g of [d.a,d.b]){if(g.duo===d){g.duo=null;g.turnOver=0;act(g,'idle',rnd(20,60));}}}
function duoStep(m,dt){
  const d=m.duo,{a,b}=d;
  if(!golems.includes(a)||!golems.includes(b)||[a,b].some(g=>g===held||g.perch||!g.onDock||g.duo!==d))return endDuo(d);
  if(m!==a)return;
  d.t+=dt;const gap=(a.r+b.r)*(d.kind==='pass'?3.2:d.kind==='hug'?.95:1.6),side=Math.sign(b.x-a.x)||1;
  a.aim=b;b.aim=a;
  if(d.phase==='meet'){
    const mid=clamp((a.x+b.x)/2,dock.x+gap,dock.x+dock.w-gap);
    let apart=0;
    for(const [g,to] of [[a,mid-side*gap/2],[b,mid+side*gap/2]]){const step=to-g.x;apart+=Math.abs(step);g.x+=Math.sign(step)*Math.min(Math.abs(step),1.6*dt);g.state='walk';carve(g.x,g.r*.7,Math.pow(.86,dt));}
    if(apart<3||d.t>260){d.phase='do';d.t=0;if(d.kind==='chase')d.run=dock.x+(side>0?.9:.1)*dock.w;}
    return;
  }
  if(d.kind==='chase'){
    a.state=b.state='walk';
    const run=d.it?a:b,hunt=d.it?b:a,lo=dock.x+run.r,hi=dock.x+dock.w-run.r;
    if(Math.abs(run.x-d.run)<6)d.run=run.x<(lo+hi)/2?hi:lo;
    run.x+=clamp(d.run-run.x,-2.2*dt,2.2*dt);hunt.x+=clamp(run.x-hunt.x,-2.5*dt,2.5*dt);run.aim={x:d.run};hunt.aim=run;
    for(const g of [a,b]){carve(g.x,g.r*.7,Math.pow(.84,dt));if(Math.random()<.3*dt)chip(g.x,g.y+g.r-2,-Math.sign(g.aim.x-g.x));}
    if(d.t>40&&Math.abs(run.x-hunt.x)<run.r+2){d.it=!d.it;d.t=0;d.n=(d.n||0)+1;d.run=hunt.x<(lo+hi)/2?lo:hi;speak(run,words().duo.chase,60);if(d.n>2)endDuo(d);}
    if(d.t>300)endDuo(d);
    return;
  }
  a.state=b.state=d.kind;
  if(d.kind==='five'&&!d.hit&&d.t>34){d.hit=true;burst((a.x+b.x)/2,a.y-a.r*1.6,18,5);sound(820,.09,'square',.025);}
  if(d.kind==='pass'){const n=Math.floor(d.t/44);if(n!==d.n){d.n=n;sound(480,.06,'sine',.02);}}
  if(d.t>({five:80,hug:150,dance:240,pass:300}[d.kind]))endDuo(d);
}
function drawShared(m){
  const d=m.duo;if(!d||d.phase!=='do'||d.a!==m)return;
  const x=(d.a.x+d.b.x)/2,y=d.a.y-d.a.r*2.6;
  if(d.kind==='pass'){const k=(d.t%44)/44,back=Math.floor(d.t/44)%2,from=back?d.b:d.a,to=back?d.a:d.b;snow(from.x+(to.x-from.x)*k,from.y-from.r*.9-Math.sin(Math.PI*k)*from.r*2.6,from.r*.3);}
  if(d.kind==='hug'||d.kind==='dance'){g.save();g.font='700 13px system-ui,sans-serif';g.textAlign='center';for(let i=0;i<3;i++){const k=(d.t/70+i/3)%1;g.globalAlpha=1-k;g.fillStyle=d.kind==='hug'?'#e0526a':lightPage?'#35587a':'#d6ecff';g.fillText(d.kind==='hug'?'❤':'♪',x+Math.sin(k*7+i*2)*14,y-k*30);}g.restore();}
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
  if(m.flight){fly(m,dt);return;}
  if(m.duo){duoStep(m,dt);return;}
  if(m.skates>0){if(m.onDock&&dock){skating(m,dt);return;}m.skates=0;m.trail=[];}
  if(m.perch){
    const r=m.perch.getBoundingClientRect();
    // Only a removed or hidden card makes him hop off, and then he falls normally.
    if(!m.perch.isConnected||!shown(m.perch)){m.perch=null;m.slide=null;m.onDock=false;m.safe=true;m.vx=m.vy=0;m.y=clamp(m.y,-m.r,dock?dock.y-m.r:H);return;}
    if(m.slide){slideStep(m,dt);return;}
    m.x=r.left+r.width*m.px;m.y=r.top-m.r;
    // After a short rest he starts for home, one card at a time.
    if(dock&&!calm.matches&&(m.rest-=dt)<=0){leave(m);return;}
  }else if(!m.onDock)return;
  const floor=m.y+m.r;
  if(m.state==='walk'&&dock&&!m.perch){
    const d=clamp(m.go,dock.x+m.r,dock.x+dock.w-m.r)-m.x,dir=Math.sign(d);
    if(Math.abs(d)<2)m.t=0;else{
      m.x+=dir*Math.min(Math.abs(d),1.1*dt);m.aim={x:m.go};
      if(carve(m.x,m.r*.8,Math.pow(.82,dt))>1&&Math.random()<.5*dt)chip(m.x-dir*m.r*.6,floor-3,-dir);
    }
  }
  if(m.state==='dig'&&!m.perch){
    const face=m.face||1,sx=m.x+face*m.r*1.5;
    if(Math.sin(clock/7+m.seed)>.55){carve(sx,m.r,Math.pow(.86,dt));if(Math.random()<.7*dt)chip(sx,floor-4,-face);if(Math.random()<.02*dt)sound(190,.05,'triangle',.012);}
  }
  if((m.t-=dt)>0)return;
  const o=pick(golems.filter(g=>g!==m&&(g.onDock||g.perch)&&g!==held)),el=pick(onScreen(TARGETS));
  if(m.state==='make'){
    if(el&&(!o||Math.random()<.5)){const r=el.getBoundingClientRect();lob(m,r.left+r.width*rnd(.25,.75),r.top+r.height*rnd(.2,.6),el);}
    else if(o&&Math.random()<.6)lob(m,o.x,o.y-o.r);else lob(m,rnd(20,W-20),rnd(90,H*.7),document.body);
    return;
  }
  if(calm.matches){act(m,'idle',200);return;}
  if(guide&&guide.m===m){act(m,pick(['wave','idle','jump']),rnd(60,120));return;}
  let c=pick(['idle','walk','walk','dig','dig','skate','skate','duo','duo','duo','make','juggle','dance','wave','talk','suggest','sleep','spin','sip','jump','catch','build']);
  if(m.perch&&['walk','skate','dig','build'].includes(c))c=pick(['dance','sip','wave','jump','catch','juggle']);
  if(c==='duo'){if(invite(m))return;c='jump';}
  if(c==='skate'){if(dock&&!m.perch&&golems.filter(g=>g.skates>0).length<2){skateOn(m);return;}c='dance';}
  if(c==='talk'||c==='suggest'){
    if(clock<quiet)c='walk';
    else{quiet=clock+rnd(420,760);if(c==='suggest'||!o)suggest(m);else{m.aim=o;speak(m,pick(words().talk),110);act(m,'talk',110);act(o,'dance',100);}return;}
  }
  const long={sleep:rnd(220,360),dig:rnd(150,260),build:240,sip:rnd(130,200),juggle:rnd(130,220),catch:rnd(100,170),make:70,jump:50,spin:50};
  act(m,c,long[c]||rnd(50,130));
  m.face=Math.random()<.5?-1:1;
  if(dock&&c==='walk')m.go=o&&c==='walk'&&Math.random()<.4?o.x-Math.sign(o.x-m.x)*30:dock.x+rnd(.08,.92)*dock.w;
  if(c==='dig'){if(dock&&m.x+m.face*m.r*2.4>dock.x+dock.w||dock&&m.x+m.face*m.r*2.4<dock.x)m.face*=-1;if(Math.random()<.35)speak(m,pick(words().dig),100);}
  if(c==='sip'&&Math.random()<.4)speak(m,words().sip,90);
}
function updateShots(dt){
  for(const s of shots){
    s.vy+=.22*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    const t=golems.find(o=>o!==s.from&&!o.perch&&!o.flight&&!(o.skates>0)&&!o.duo&&Math.hypot(o.x-s.x,o.y-o.r*.8-s.y)<o.r+3);
    if(s.el){if(s.life<=0)splat(s.el,s.x,s.y);else snow(s.x,s.y,4.5);continue;}
    if(t){s.life=0;if(hurt(t)&&golems.includes(s.from))speak(s.from,words().win,100);else if(golems.includes(t))t.aim=s.from;}
    else snow(s.x,s.y,3.6);
  }
  shots=shots.filter(s=>s.life>0);
  // A hard throw hurts a golem; a gently added ball makes it bigger.
  for(const b of [...balls]){
    if(b===held||guide)continue;
    const t=golems.find(o=>o!==held&&!o.flight&&Math.abs(o.x-b.x)<o.r+b.r&&b.y<o.y+o.r+b.r&&b.y>o.y-o.r*(o.tiers===3?4:2.6)-b.r);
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
  const w=240,h=Math.ceil(m.r*(m.tiers===3?7:5))+80,d=Math.min(devicePixelRatio||1,2),c=m.pad,x=clamp(m.x-w/2,0,Math.max(0,W-w)),y=m.y+m.r+8-h;
  if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';}
  c.style.left=x+scrollX+'px';c.style.top=y+scrollY+'px';c.style.visibility=covered?'hidden':'';
  const ctx=c.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.setTransform(d,0,0,d,-x*d,-y*d);
  g=ctx;golem(m,m.y);g=screenG;
}
function body(x,y,r){snow(x,y,r);g.beginPath();g.arc(x,y,Math.max(0,r-.5),0,7);g.strokeStyle='#5f85ad66';g.lineWidth=1;g.stroke();}
function mitten(x,y,r,color){circle(x,y,r*.2,color);circle(x,y-r*.14,r*.09,color);}
function golem(m,screen){
  if(m===held&&!m.poked){m.poked=true;m.from=[m.x,m.y];}
  else if(m!==held&&m.poked){m.poked=false;if(!m.perch&&Math.hypot(m.x-m.from[0],m.y-m.from[1])<8)suggest(m);}
  const r=m.r,s=m===held?'held':m.state,time=clock/9+m.seed,out=m.born<1?1-Math.pow(1-m.born,3):1;
  const moving=s==='walk'||s==='skate';
  const trick=s==='skate'?m.trick:null,tk=trick?trick.t/trick.dur:0,laced=m.skates>0&&m.lace<=0;
  const hop=trick?.k==='axel'?-Math.sin(Math.PI*tk)*r*2:s==='lace'?r*.14:s==='land'?0:s==='walk'?-Math.abs(Math.sin(time*2.4))*r*.22:s==='dance'?-Math.abs(Math.sin(time*1.6))*r*.45:s==='jump'?-Math.abs(Math.sin(Math.PI*clamp(m.t/50,0,1)))*r*1.5:s==='ouch'?Math.sin(time*9)*r*.1:0;
  const face=s==='dig'?m.face||1:m.aim?Math.sign(m.aim.x-m.x)||1:1;
  const lean=s==='walk'?Math.sin(time*2.4)*.13:s==='skate'?(trick?.k==='spin'||trick?.k==='axel'?0:clamp((m.sv||0)*.11,-.36,.36)):s==='slide'?-face*.22:s==='hug'?face*.3:s==='dig'?face*(.14+Math.sin(clock/7+m.seed)*.14):s==='make'?face*.2:s==='dance'?Math.sin(time*1.6)*.16:s==='throw'?face*.25:s==='sleep'?.12:s==='held'?Math.sin(time*2)*.18:0;
  const turn=s==='spin'?Math.cos(m.t/50*Math.PI*4):trick?.k==='spin'?Math.cos(tk*Math.PI*6):trick?.k==='axel'?Math.cos(tk*Math.PI*4):1,breathe=1+Math.sin(time*(s==='sleep'?.3:.6))*(s==='sleep'?.045:.025);
  g.save();g.translate(m.x,screen+r);g.scale(out,out);
  g.fillStyle='#0b1a2a30';g.beginPath();g.ellipse(0,0,r*(1.1+hop/r*.25),r*.17,0,0,7);g.fill();
  g.translate(0,hop);
  if(m.turnOver){g.translate(0,-r*1.2);g.rotate(m.turnOver);g.translate(0,r*1.2);}
  if(s==='land'){const k=Math.min(1,m.t/30);g.scale(1+.16*k,1-.18*k);}
  g.rotate(lean);g.scale((turn<0?-1:1)*Math.max(.18,Math.abs(turn)),breathe);
  // Boots step while he walks.
  for(const side of [-1,1]){
    let step=s==='walk'?Math.max(0,Math.sin(time*2.4+side*1.57))*r*.2:s==='held'||s==='fly'?-r*.15+Math.sin(time*5+side)*r*.12:0,bx=side*r*.48;
    if(s==='skate'){const stroke=Math.max(0,Math.sin(clock/11+side*1.57));bx+=side*stroke*r*.34;step=stroke*r*.1;if(trick?.k==='glide'&&side===-face){bx=-face*r*1.25;step=r*.75;}}
    g.fillStyle=laced?m.scarf:'#4a3428';g.beginPath();g.ellipse(bx,-r*.08-step-(laced?r*.08:0),r*.36,r*.19,0,0,7);g.fill();
    if(laced){line([[bx-r*.4,-step+r*.17],[bx+r*.36,-step+r*.17],[bx+r*.46,-step+r*.05]],'#8fa6bd',r*.1);line([[bx-r*.18,-step+r*.05],[bx-r*.18,-step+r*.17]],'#8fa6bd',r*.07);line([[bx+r*.18,-step+r*.05],[bx+r*.18,-step+r*.17]],'#8fa6bd',r*.07);}
  }
  g.translate(0,-r);
  if(m.tiers===3){body(0,0,r*1.08);for(const y of [-.2,.2,.6])circle(0,r*y,r*.1,'#3b4a5a');g.translate(0,-r*1.45);g.scale(.84,.84);}
  body(0,0,r);
  for(const y of [-.12,.28])circle(0,r*y,r*.1,'#3b4a5a');
  const hy=-r*1.32,hr=r*.76;
  body(0,hy,hr);
  // Eyes follow the finger or mouse when it is nearby.
  let eye=face*hr*.1,up=0;
  if(pointer.life>0&&Math.abs(pointer.x-m.x)<200){eye=clamp((pointer.x-m.x)/200,-1,1)*hr*.18;up=clamp((pointer.y-screen)/200,-1,1)*hr*.08;}
  if(s==='catch')up=-hr*.14;
  const asleep=s==='sleep',blink=(clock+m.seed*60)%230<7;
  for(const side of [-1,1]){
    const ex=eye+side*hr*.36,ey=hy-hr*.12+up;
    if(blink||asleep||s==='ouch')line([[ex-hr*.14,ey],[ex,ey+(asleep?hr*.07:0)],[ex+hr*.14,ey]],'#1c242c',hr*.08);
    else{circle(ex,ey,hr*(s==='held'?.17:.14),'#1c242c');circle(ex-hr*.05,ey-hr*.05,hr*.05,'#fff');}
    circle(ex+side*hr*.18,hy+hr*.24,hr*.14,'#f4868f77');
  }
  g.fillStyle='#ef7b22';g.beginPath();g.moveTo(eye,hy+hr*.02);g.lineTo(eye+face*hr*.68,hy+hr*.2);g.lineTo(eye,hy+hr*.26);g.fill();
  if(s==='talk'||s==='ouch'||s==='held'||asleep)circle(eye,hy+hr*.54,hr*(asleep?.07:.08+.07*Math.abs(Math.sin(time*3))),'#1c242c');
  else if(s==='catch'){circle(eye,hy+hr*.52,hr*.15,'#1c242c');circle(eye,hy+hr*.58,hr*.08,'#f4868f');}
  else line([[eye-hr*.24,hy+hr*.44],[eye,hy+hr*.58],[eye+hr*.24,hy+hr*.44]],'#1c242c',hr*.08);
  // Scarf with a tail that flutters harder when he moves.
  const flap=Math.sin(time*(moving?3:1))*r*(moving?.22:.08),tail=[-face*r*(moving?1.05:.62),-r*(moving?.6:.08)+flap];
  line([[-face*r*.3,-r*.62],tail],m.scarf,r*.24);
  line([[-r*.6,-r*.74],[0,-r*.56],[r*.6,-r*.74]],m.scarf,r*.3);
  line([[-r*.46,-r*.72],[0,-r*.59],[r*.46,-r*.72]],'#ffffff66',r*.06);
  if(m.look===0&&hatImage.complete)g.drawImage(hatImage,-hr*1.1,hy-hr*1.8,hr*2.2,hr*1.83);
  if(m.look===1){g.fillStyle=m.scarf;g.beginPath();g.arc(0,hy-hr*.4,hr*.82,Math.PI,0);g.fill();line([[-hr*.82,hy-hr*.45],[hr*.82,hy-hr*.45]],'#f4f1ea',hr*.2);snow(0,hy-hr*1.3,hr*.27);}
  if(m.look===2){line([[-hr,hy],[-hr*.6,hy-hr*1.05],[hr*.6,hy-hr*1.05],[hr,hy]],'#4a3428',hr*.14);for(const side of [-1,1]){circle(side*hr,hy,hr*.32,m.scarf);circle(side*hr,hy,hr*.16,'#ffffff55');}}
  if(m.look===3){g.fillStyle='#232b36';g.fillRect(-hr*.95,hy-hr*.98,hr*1.9,hr*.24);g.fillRect(-hr*.58,hy-hr*1.8,hr*1.16,hr*.86);g.fillStyle=m.scarf;g.fillRect(-hr*.58,hy-hr*1.22,hr*1.16,hr*.24);}
  // Arms are drawn last so they pass in front of the body.
  for(const side of [-1,1]){
    let hx=side*r*1.45,hv=r*.05+Math.sin(time+side)*r*.1;
    if(s==='wave'&&side===1){hx=r*1.3+Math.sin(time*2.4)*r*.3;hv=-r*1.25;}
    if(s==='dance')hv=-r*.8+Math.sin(time*1.6+side*1.6)*r*.4;
    if(s==='jump'||s==='held'||s==='fly'){hx=side*r*1.3;hv=-r*1.15;}
    if(s==='walk')hv+=Math.sin(time*2.4+side*1.57)*r*.3;
    if(s==='skate'){hx=side*r*1.7;hv=-r*.5+side*face*Math.sin(clock/11)*r*.3;if(trick?.k==='spin'){hx=side*r*.9;hv=-r*1.7;}if(trick?.k==='axel'){hx=side*r*.55;hv=-r*.45;}if(trick?.k==='glide'){hv=-r*.75;}}
    if(s==='slide'||s==='land'){hx=side*r*1.7;hv=-r*.8;}
    if(s==='lace'){hx=side*r*.55;hv=r*.62+Math.sin(clock/3+side)*r*.08;}
    if(s==='five'&&side===face){hx=face*r*1.45;hv=-r*1.35;}
    if(s==='hug'&&side===face){hx=face*r*1.75;hv=-r*.35;}
    if(s==='pass'&&side===face){hx=face*r*1.4;hv=-r*.7;}
    if(s==='make'){hx=face*r*(.9+side*.18);hv=r*.25;}
    if(s==='dig'){const k=Math.sin(clock/7+m.seed);hx=face*r*(1.1+side*.16);hv=r*(.05+k*.3);}
    if(s==='juggle')hv=-r*.35+Math.sin(clock/6+side*1.57)*r*.2;
    if(s==='sip'&&side===face){hx=face*r*.72;hv=-r*.85+Math.sin(time*.8)*r*.12;}
    if(s==='throw'&&side===face){hx=face*r*1.6;hv=-r*.9;}
    line([[side*r*.82,-r*.3],[side*r*1.15,(hv-r*.3)/2+r*.1],[hx,hv]],'#6b4a30',r*.14);mitten(hx,hv,r,m.scarf);
  }
  if(s==='make')snow(face*r*.9,r*.3,r*.14+r*.3*(1-Math.max(0,m.t)/70));
  if(s==='dig'){
    const k=Math.sin(clock/7+m.seed),tipX=face*r*1.75,tipY=r*(.55+k*.35);
    line([[face*r*.55,-r*.45],[tipX,tipY]],'#8a6a48',r*.14);
    g.fillStyle='#7f94a8';g.beginPath();g.moveTo(tipX-r*.28,tipY-r*.05);g.lineTo(tipX+r*.28,tipY-r*.05);g.lineTo(tipX+face*r*.1,tipY+r*.48);g.fill();
    if(k<0)snow(tipX,tipY-r*.1,r*.2);
  }
  if(s==='sip'){const cx=face*r*.72,cv=-r*.98+Math.sin(time*.8)*r*.12;g.fillStyle='#fff';g.fillRect(cx-r*.2,cv-r*.2,r*.4,r*.42);g.fillStyle='#8a5333';g.fillRect(cx-r*.2,cv-r*.2,r*.4,r*.1);
    for(const n of [-1,1])line([[cx+n*r*.09,cv-r*.3],[cx+n*r*.09+Math.sin(time+n)*r*.12,cv-r*.55],[cx+n*r*.09,cv-r*.8]],'#8aa6c077',r*.07);}
  if(s==='juggle')for(let i=0;i<3;i++){const a=clock/13+i*2.09;snow(Math.cos(a)*r*1.3,-r*1.5-Math.abs(Math.sin(a))*r*1.2,r*.2);}
  if(s==='catch')snow(eye,hy-hr*1.9-((m.t%40)/40-1)*hr*.9,r*.11);
  g.restore();
  if(s==='build'){const k=clamp(1-m.t/240,0,1),x=m.x+(m.face||1)*r*2.1,y=screen+r;body(x,y-r*.45*k,r*.45*k);if(k>.4)body(x,y-r*1.05*k,r*.3*k);if(k>.75){circle(x-r*.09,y-r*1.1*k,r*.05,'#1c242c');circle(x+r*.09,y-r*1.1*k,r*.05,'#1c242c');}}
  const top=screen-r*(m.tiers===3?4.7:3.1);
  if(asleep){g.save();g.font='700 12px system-ui,sans-serif';g.fillStyle=lightPage?'#35587a':'#d6ecff';for(let i=0;i<3;i++){const k=(clock/60+i/3)%1;g.globalAlpha=1-k;g.fillText('z',m.x+r*(.7+k),top+r*(.8-k*1.3));}g.restore();}
  if(m.sayT>0&&m!==held)bubble(m,top);
}
function bubble(m,bottom){
  g.save();g.font='600 12px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  if(root.lang==='ar')g.direction='rtl';
  const rows=[''];
  for(const word of m.say.split(' ')){const test=(rows.at(-1)+' '+word).trim();if(g.measureText(test).width>200&&rows.at(-1))rows.push(word);else rows[rows.length-1]=test;}
  const w=Math.max(...rows.map(t=>g.measureText(t).width))+20,h=rows.length*16+10;
  const left=m.perch||!dock?4:dock.x,right=m.perch||!dock?W-4:dock.x+dock.w,x=clamp(m.x,left+w/2,Math.max(left+w/2,right-w/2)),y=bottom-h-6;
  g.fillStyle='#fffffff5';g.shadowColor='#1f3b5c55';g.shadowBlur=8;g.beginPath();g.roundRect(x-w/2,y,w,h,12);g.fill();
  g.beginPath();g.moveTo(m.x-5,y+h-1);g.lineTo(m.x,y+h+7);g.lineTo(m.x+5,y+h-1);g.fill();
  g.shadowBlur=0;g.fillStyle='#1c2c3c';rows.forEach((t,i)=>g.fillText(t,x,y+13+i*16));g.restore();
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
  if(!on()){guide=null;deck.remove();document.querySelectorAll('.xpad').forEach(c=>c.remove());greeted=false;clumps=[];shots=[];nextSpawn=0;flakes=[];powder=[];balls=[];golems=[];surfaces=[];held=null;piles.clear();return;}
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
  updateShots(dt);welcome();guideStep(dt);
  for(const m of [...golems]){think(m,dt);if(!m.perch&&!m.flight)physics(m,dt);if(!golems.includes(m))continue;
    if(m.perch&&m!==held)paintPerch(m);else{m.pad?.remove();m.pad=null;paintOn(m.onDock&&m!==held,()=>{drawTrail(m);golem(m,m.y);drawShared(m);});}}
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
