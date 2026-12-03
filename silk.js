/* SILK ROSE — independent 3D torus-knot graph and sparse web renderer. */
(function roseEngine(){
"use strict";
const root=document.documentElement,media=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer:fine) and (hover:hover)"),TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const back=document.querySelector("#silk-web"),hero=document.querySelector("#hero-graph"),stage=document.querySelector("#hero-stage");
const bg=back&&back.getContext("2d"),gc=hero&&hero.getContext("2d");
if(!bg&&!gc)return;
let W=0,H=0,GW=0,GH=0,hubs=[],grids=[],raf=0,last=0,t=0,heroVisible=true;
const service=window.__roseService||(window.__roseService={spiders:[],session:null,device:null,completed:0});
const walkers=new Map();

const soundButton=document.querySelector("#sound");let audio=null,soundEnabled=true,lastShot=0,queuedShot=false;
try{soundEnabled=localStorage.getItem("nebula-sound")!=="off"}catch{}
function updateSoundButton(){if(soundButton){soundButton.textContent=soundEnabled?"Sound on":"Sound off";soundButton.setAttribute("aria-pressed",String(soundEnabled));soundButton.setAttribute("aria-label",soundEnabled?"Turn sound off":"Turn sound on")}}
function flushShot(){if(queuedShot&&soundEnabled&&audio?.state==="running"){queuedShot=false;renderShot()}}
function unlockAudio(){if(!soundEnabled)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audio){audio=new AC();audio.addEventListener("statechange",flushShot)}if(audio.state!=="running"){const resumed=audio.resume();if(resumed?.then)resumed.then(flushShot,()=>{})}}catch{}}
function playShot(){if(!soundEnabled)return;const now=performance.now();if(now-lastShot<105)return;lastShot=now;if(!audio||audio.state!=="running"){queuedShot=true;unlockAudio();return}renderShot()}
function renderShot(){if(!soundEnabled||!audio||audio.state!=="running")return;try{const start=audio.currentTime,master=audio.createGain();master.gain.setValueAtTime(.0001,start);master.gain.exponentialRampToValueAtTime(.38,start+.006);master.gain.exponentialRampToValueAtTime(.0001,start+.24);master.connect(audio.destination);
 const osc=audio.createOscillator(),tone=audio.createGain();osc.type="sawtooth";osc.frequency.setValueAtTime(190,start);osc.frequency.exponentialRampToValueAtTime(58,start+.19);tone.gain.setValueAtTime(.82,start);tone.gain.exponentialRampToValueAtTime(.0001,start+.2);osc.connect(tone);tone.connect(master);osc.start(start);osc.stop(start+.21);
 const sub=audio.createOscillator(),subGain=audio.createGain();sub.type="sine";sub.frequency.setValueAtTime(92,start);sub.frequency.exponentialRampToValueAtTime(38,start+.12);subGain.gain.setValueAtTime(.64,start);subGain.gain.exponentialRampToValueAtTime(.0001,start+.14);sub.connect(subGain);subGain.connect(master);sub.start(start);sub.stop(start+.15);
 const n=Math.floor(audio.sampleRate*.075),buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),ng=audio.createGain();noise.buffer=buffer;filter.type="lowpass";filter.frequency.setValueAtTime(2400,start);filter.frequency.exponentialRampToValueAtTime(400,start+.075);ng.gain.setValueAtTime(.3,start);ng.gain.exponentialRampToValueAtTime(.0001,start+.075);noise.connect(filter);filter.connect(ng);ng.connect(master);noise.start(start);noise.stop(start+.08)
 }catch{}}
if(soundButton){updateSoundButton();soundButton.addEventListener("click",()=>{soundEnabled=!soundEnabled;try{localStorage.setItem("nebula-sound",soundEnabled?"on":"off")}catch{}updateSoundButton();if(soundEnabled){unlockAudio();playShot()}})}
addEventListener("pointerdown",unlockAudio,{once:true,passive:true});addEventListener("keydown",unlockAudio,{once:true});service.playShot=playShot;

function turnAngle(from,to,dt){return from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*(1-Math.exp(-dt*7))}
function servicePhase(age){return age<.035?"aim":age<.16?"fire":age<.48?"dissolve":age<.56?"gone":"done";}
function scanVisual(ctx,x,y,age,size,device,light){
 const phase=servicePhase(age),warm="#ff7b37",fired=age>=.035&&age<.16;ctx.save();ctx.lineCap="round";
 // A straight, fast energy round travels directly from the muzzle to the spider.
 if(fired&&device){const p=clamp((age-.035)/.125,0,1),bx=device.x+(x-device.x)*p,by=device.y+(y-device.y)*p,dx=x-device.x,dy=y-device.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  ctx.shadowColor=warm;ctx.shadowBlur=16;ctx.strokeStyle="#ff6b35";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(device.x,device.y);ctx.lineTo(bx-ux*15,by-uy*15);ctx.stroke();ctx.strokeStyle="#fff2c9";ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(device.x,device.y);ctx.lineTo(bx,by);ctx.stroke();ctx.fillStyle="#fff8dc";ctx.beginPath();ctx.arc(bx,by,4.5,0,TAU);ctx.fill();
 }
 // Bright fireball, hot core and outward sparks make each hit easy to see.
 if(phase==="dissolve"){const k=clamp((age-.16)/.32,0,1),radius=(12+k*52)*size;ctx.save();ctx.globalAlpha=1-k*.65;ctx.shadowColor="#ff4b1c";ctx.shadowBlur=30;const g=ctx.createRadialGradient(x,y,1,x,y,radius);g.addColorStop(0,"#fffbe0");g.addColorStop(.2,"#ffd45e");g.addColorStop(.58,"#ff6825");g.addColorStop(1,"#ef291b00");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.fill();
  for(let j=0;j<18;j++){const a=j*2.39996,travel=(8+k*(25+(j%5)*5))*size,px=x+Math.cos(a)*travel,py=y+Math.sin(a)*travel;ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle=j%4===0?"#fff4c8":"#ff6a26";ctx.lineWidth=j%3===0?2.5:1.5;ctx.beginPath();ctx.moveTo(px-Math.cos(a)*7,py-Math.sin(a)*7);ctx.lineTo(px+Math.cos(a)*3,py+Math.sin(a)*3);ctx.stroke()}ctx.restore();ctx.save();ctx.globalAlpha=1-k*.45;ctx.textAlign="center";ctx.font="700 11px system-ui,sans-serif";ctx.fillStyle="#fff5d5";ctx.shadowColor="#ff592b";ctx.shadowBlur=10;ctx.fillText("TARGET DOWN",x,y-radius-7);ctx.restore()}
 if(phase==="gone"){ctx.globalAlpha=.13;ctx.strokeStyle=warm;ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,10*size,0,TAU);ctx.stroke()}
 ctx.restore();
}
const mouse={x:0,y:0,tx:0,ty:0,energy:0,active:false},graph={x:0,y:0,tx:0,ty:0,active:false};
const paused=()=>media.matches||root.dataset.motion==="paused";
function resize(){
const viewportWidth=innerWidth,d=Math.min(devicePixelRatio||1,viewportWidth<700?1:1.15);
if(bg){W=innerWidth;H=innerHeight;back.width=Math.round(W*d);back.height=Math.round(H*d);bg.setTransform(d,0,0,d,0,0);const mobile=W<700;hubs=(mobile?[[.10,.24],[.93,.78]]:[[.08,.18],[.91,.23],[.47,.94]]).map(([x,y],i)=>({x:W*x,y:H*y,r:Math.min(W*(mobile?.63:.37),H*.62),arms:mobile?9:12,rings:mobile?4:5,phase:i*.52}));grids=hubs.map(h=>Array.from({length:h.arms},()=>Array.from({length:h.rings+1},()=>[0,0])));}
if(gc){const r=hero.getBoundingClientRect();GW=r.width;GH=r.height;hero.width=Math.round(GW*d);hero.height=Math.round(GH*d);gc.setTransform(d,0,0,d,0,0)}
paint(0);wake();
}
function displace(x,y,weight=1,out=[0,0]){
 const dx=x-mouse.x,dy=y-mouse.y,dist=Math.hypot(dx,dy),radius=W<700?160:275;
 if(dist>=radius||mouse.energy<.002){out[0]=x;out[1]=y;return out}
 const f=1-dist/radius,v=(65*f*f+12*Math.sin(dist*.055-t*7)*f)*mouse.energy*weight;out[0]=x+dx/(dist||1)*v;out[1]=y+dy/(dist||1)*v;return out;
}
function vertex(h,k,j,out){const a=h.phase+k/h.arms*TAU+.03*Math.sin(t*.7+h.phase),r=h.r*j/h.rings*(1+.032*Math.sin(t*1.1+k*.7+j*.4));return displace(h.x+Math.cos(a)*r+Math.sin(t*.4+h.phase)*7,h.y+Math.sin(a)*r+Math.cos(t*.4+h.phase)*6,1,out);}
/* Hit-test the visible spider silhouette in the same local coordinates as drawing. */
function segmentDistance(px,py,ax,ay,bx,by){
 const dx=bx-ax,dy=by-ay,k=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(px-ax-dx*k,py-ay-dy*k);
}
function spiderHit(x,y,angle,phase,size){
 if(!mouse.active||paused())return false;
 const dx=mouse.tx-x,dy=mouse.ty-y;
 if(Math.hypot(dx,dy)>31*size)return false;
 const theta=angle+Math.PI/2,c=Math.cos(theta),s=Math.sin(theta);
 const px=(dx*c+dy*s)/size,py=(-dx*s+dy*c)/size;
 if((px/8)**2+((py-3)/11)**2<=1|| (px/5.5)**2+((py+8)/5)**2<=1)return true;
 for(const side of [-1,1])for(const i of [0,3]){
 const w=Math.sin(t*8+i*1.5+phase+(side>0?Math.PI:0))*3.4;
 const ax=side*4,ay=-7+i*4,bx=side*(13+i%2*3),by=-13+i*8+w,cx=side*(21+i%2*3),cy=-9+i*8-w;
 if(segmentDistance(px,py,ax,ay,bx,by)<=2.3||segmentDistance(px,py,bx,by,cx,cy)<=2.3)return true;
 }
 return false;
}
function spider(ctx,x,y,angle,phase,size,light,hovered=false,boss=false){
ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI/2);ctx.scale(size,size);ctx.lineJoin="round";ctx.lineCap="round";
if(hovered){
 // A decorative, non-flashing red halo and short luminous beams, drawn only on direct hover.
 const aura=ctx.createRadialGradient(0,0,4,0,0,38);aura.addColorStop(0,"rgba(255,56,78,.34)");aura.addColorStop(.55,"rgba(255,40,68,.13)");aura.addColorStop(1,"rgba(255,40,68,0)");ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,38,0,TAU);ctx.fill();
 ctx.save();ctx.shadowColor="#ff233d";ctx.shadowBlur=12;
 for(const side of [-1,1]){
 const ex=side*2.4,ey=-10,tx=side*9,ty=-46;
 const beam=ctx.createLinearGradient(ex,ey,tx,ty);beam.addColorStop(0,"#fff1e7");beam.addColorStop(.24,"#ff5262");beam.addColorStop(1,"rgba(255,35,61,0)");
 ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(tx,ty);ctx.strokeStyle=beam;ctx.lineWidth=5;ctx.stroke();
 ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(tx,ty);ctx.strokeStyle=beam;ctx.lineWidth=1.5;ctx.stroke();
 }
 ctx.restore();
}
ctx.fillStyle=light?"#782c3d26":"#05020788";ctx.beginPath();ctx.ellipse(2,5,21,13,0,0,TAU);ctx.fill();
for(const side of [-1,1])for(const i of (boss?[0,1,2,3]:[0,3])){const w=Math.sin(t*8+i*1.5+phase+(side>0?Math.PI:0))*3.4,ax=side*4,ay=-7+i*4,bx=side*(13+i%2*3),by=-13+i*8+w,cx=side*(21+i%2*3),cy=-9+i*8-w;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineTo(cx,cy);ctx.strokeStyle=light?"#6b3947":"#291521";ctx.lineWidth=boss?3.2:4;ctx.stroke();ctx.strokeStyle=hovered?"#ff8a9b":light?"#af6878":"#e9a1ab";ctx.lineWidth=boss?1.55:hovered?2.1:1.7;ctx.stroke();ctx.beginPath();ctx.arc(bx,by,boss?1.5:1.35,0,TAU);ctx.fillStyle=light?"#d398a3":"#f2b5bb";ctx.fill();}
const g=ctx.createRadialGradient(-3,-5,1,0,3,12);g.addColorStop(0,light?"#ffcbd0":"#ffd8d7");g.addColorStop(.44,"#a76c7c");g.addColorStop(1,"#43212e");ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,3,8,11,0,0,TAU);ctx.fill();ctx.strokeStyle="#f0a3a9";ctx.lineWidth=.8;ctx.stroke();ctx.beginPath();ctx.ellipse(0,-8,5.5,5,0,0,TAU);ctx.fill();ctx.stroke();
const eyePulse=.88+.12*Math.sin(t*1.8+phase);for(const side of [-1,1]){const eyeX=side*2.4;const halo=ctx.createRadialGradient(eyeX,-10,0,eyeX,-10,hovered?13:9);halo.addColorStop(0,"rgba(255,35,55,"+eyePulse*.82+")");halo.addColorStop(.35,"rgba(255,23,45,"+eyePulse*.34+")");halo.addColorStop(1,"rgba(255,23,45,0)");ctx.fillStyle=halo;ctx.beginPath();ctx.arc(eyeX,-10,hovered?13:9,0,TAU);ctx.fill()}ctx.shadowColor="#ff2038";ctx.shadowBlur=hovered?18:13;ctx.fillStyle=hovered?"#ff8190":"#ff4257";ctx.beginPath();ctx.arc(-2.4,-10,1.7,0,TAU);ctx.moveTo(4.1,-10);ctx.arc(2.4,-10,1.7,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#fff1df";ctx.beginPath();ctx.arc(-2.4,-10,.65,0,TAU);ctx.moveTo(3.05,-10);ctx.arc(2.4,-10,.65,0,TAU);ctx.fill();ctx.restore();
}
function bossVisual(ctx,light){
 for(const dead of service.deadBosses||[]){const x=W/2+dead.x*H/12,y=H*(.5-(dead.y+.72)/12),k=clamp(1-dead.timer/1.5,0,1),r=14+k*58;ctx.save();ctx.globalAlpha=1-k;ctx.shadowColor="#ff4c1f";ctx.shadowBlur=25;const fire=ctx.createRadialGradient(x,y,1,x,y,r);fire.addColorStop(0,"#fffbe0");fire.addColorStop(.25,"#ffd45e");fire.addColorStop(.68,"#ff6825");fire.addColorStop(1,"#ef291b00");ctx.fillStyle=fire;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();for(let i=0;i<20;i++){const a=i*2.39996+k*2,travel=10+k*(20+i%5*7),sx=x+Math.cos(a)*travel,sy=y+Math.sin(a)*travel;ctx.strokeStyle=i%4===0?"#fff4c8":"#ff6a26";ctx.lineWidth=i%3===0?2.4:1.4;ctx.beginPath();ctx.moveTo(sx-Math.cos(a)*7,sy-Math.sin(a)*7);ctx.lineTo(sx+Math.cos(a)*4,sy+Math.sin(a)*4);ctx.stroke()}ctx.restore()}
 const b=service.boss;if(!b||b.state==="waiting")return;
 const group=(service.bosses?.length?service.bosses:[b]).slice().sort((a,c)=>a.id===b.focusId?-1:c.id===b.focusId?1:0);
 const x=W/2+b.x*H/12,y=H*(.5-(b.y+.72)/12),device=service.device;
 if(b.state==="victory"){
  const hx=service.hunterScreen?.x??x,hy=service.hunterScreen?.y??y;
  if(b.defeatBy==="small"){spider(ctx,hx+Math.sin(t*4)*5,hy+Math.cos(t*5)*3,t*.7,service.smallPredator||0,1.75,light,false,false)}
  else group.forEach((target,i)=>{const a=t*2.5+i*TAU/group.length,sx=hx+Math.cos(a)*30,sy=hy+Math.sin(a)*17;spider(ctx,sx,sy,Math.atan2(hy-sy,hx-sx),t*.8+i,3.05,light,false,true)});
  const pulse=.78+.22*Math.sin(t*12),radius=30+8*Math.sin(t*7);ctx.save();ctx.globalAlpha=.88;ctx.shadowColor="#ff481c";ctx.shadowBlur=26*pulse;const fire=ctx.createRadialGradient(hx,hy-5,2,hx,hy-4,radius);fire.addColorStop(0,"rgba(255,255,222,.98)");fire.addColorStop(.2,"rgba(255,210,74,.95)");fire.addColorStop(.56,"rgba(255,84,31,.72)");fire.addColorStop(1,"rgba(246,44,30,0)");ctx.fillStyle=fire;ctx.beginPath();ctx.ellipse(hx,hy-4,radius*.72,radius,0,0,TAU);ctx.fill();
  for(let i=0;i<12;i++){const a=i*2.39996+t*1.8,r=18+(i%4)*9+Math.sin(t*8+i)*5,sx=hx+Math.cos(a)*r,sy=hy+Math.sin(a)*r;ctx.globalAlpha=.45+.4*Math.sin(t*9+i);ctx.strokeStyle=i%3===0?"#fff2bd":"#ff7132";ctx.lineWidth=i%3===0?2.3:1.4;ctx.beginPath();ctx.moveTo(sx,sy+4);ctx.lineTo(sx+Math.cos(a)*5,sy-Math.abs(Math.sin(t*5+i))*8);ctx.stroke()}ctx.restore();
  ctx.save();ctx.textAlign="center";ctx.font="800 22px system-ui,sans-serif";ctx.fillStyle="#fff2c9";ctx.shadowColor="#ff6b36";ctx.shadowBlur=18*pulse;ctx.fillText("HUNTER DOWN",hx,hy-88);ctx.font="600 13px system-ui,sans-serif";ctx.fillText("Respawning…",hx,hy-67);ctx.restore();return;
 }
 if(b.state==="defeated"){
  const k=clamp(1-b.celebration/1.7,0,1),r=18+k*68;ctx.save();ctx.globalAlpha=1-k;ctx.shadowColor="#ff4c1f";ctx.shadowBlur=28;
  const fire=ctx.createRadialGradient(x,y,1,x,y,r);fire.addColorStop(0,"#fffbe0");fire.addColorStop(.24,"#ffd45e");fire.addColorStop(.62,"#ff6825");fire.addColorStop(1,"#ef291b00");ctx.fillStyle=fire;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  for(let i=0;i<30;i++){const a=i*2.39996+k*2,travel=12+k*(30+i%6*8),sx=x+Math.cos(a)*travel,sy=y+Math.sin(a)*travel;ctx.globalAlpha=1-k;ctx.strokeStyle=i%4===0?"#fff4c8":"#ff6a26";ctx.lineWidth=i%3===0?2.6:1.5;ctx.beginPath();ctx.moveTo(sx-Math.cos(a)*8,sy-Math.sin(a)*8);ctx.lineTo(sx+Math.cos(a)*4,sy+Math.sin(a)*4);ctx.stroke()}ctx.restore();
  ctx.save();ctx.textAlign="center";ctx.font="700 17px system-ui,sans-serif";ctx.fillStyle="#fff2c9";ctx.shadowColor="#ff6a26";ctx.shadowBlur=12;ctx.fillText("BOSS DEFEATED",x,y-62-k*24);ctx.restore();return;
 }
 for(const target of group){const sx=W/2+target.x*H/12,sy=H*(.5-(target.y+.72)/12),angle=device?Math.atan2(device.y-sy,device.x-sx):Math.PI;
 spider(ctx,sx,sy,angle,t*.65+target.id*.7,3.15,light,false,true);
 if(target.state==="attacking"){
  const width=104,left=sx-width/2,top=sy-73;ctx.save();ctx.fillStyle="#1a0b12dd";ctx.fillRect(left-2,top-2,width+4,11);ctx.fillStyle="#521923";ctx.fillRect(left,top,width,7);ctx.fillStyle="#ff5962";ctx.fillRect(left,top,width*clamp(target.hp/target.maxHp,0,1),7);ctx.textAlign="center";ctx.font="700 10px system-ui,sans-serif";ctx.fillStyle="#fff0e9";ctx.fillText("GIANT SPIDER",sx,top-6);ctx.restore();
  if(target.id===b.focusId&&target.flash>0&&device){const p=clamp(1-target.flash/.2,0,1),bx=device.x+(sx-device.x)*p,by=device.y+(sy-device.y)*p,dx=sx-device.x,dy=sy-device.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;ctx.save();ctx.lineCap="round";ctx.shadowColor="#ff7b37";ctx.shadowBlur=18;ctx.strokeStyle="#ff6b35";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(device.x,device.y);ctx.lineTo(bx-ux*15,by-uy*15);ctx.stroke();ctx.strokeStyle="#fff2c9";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(device.x,device.y);ctx.lineTo(bx,by);ctx.stroke();ctx.fillStyle="#fff8dc";ctx.beginPath();ctx.arc(bx,by,4.5,0,TAU);ctx.fill();ctx.restore()}
 }
 if(b.state==="victory"){
  const pulse=.65+.35*Math.sin(t*9);ctx.save();ctx.textAlign="center";ctx.font="800 23px system-ui,sans-serif";ctx.fillStyle="#fff1c7";ctx.shadowColor="#ff6b36";ctx.shadowBlur=20*pulse;ctx.fillText("SPIDERS WIN!",x,y-88);ctx.font="600 13px system-ui,sans-serif";ctx.fillText("Hunter respawning…",x,y-65);for(let i=0;i<28;i++){const a=i*2.39996+t*1.3,r=28+(i%7)*13+Math.sin(t*5+i)*4;ctx.globalAlpha=.55+.4*Math.sin(t*7+i);ctx.fillStyle=i%3===0?"#fff1c7":i%3===1?"#ffb43f":"#ff5934";ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y-18+Math.sin(a)*r,1.8+i%3,0,TAU);ctx.fill()}ctx.restore();
 }
}
}
function background(dt=0){
 if(!bg||!W||!H)return;const light=root.dataset.theme==="pearl";bg.clearRect(0,0,W,H);bg.lineWidth=.9;
 for(let i=0;i<hubs.length;i++){const h=hubs[i],grid=grids[i];for(let k=0;k<h.arms;k++)for(let j=0;j<=h.rings;j++)vertex(h,k,j,grid[k][j])}
 const curveMid=[0,0];function line(a,b,curve){bg.moveTo(a[0],a[1]);if(curve){const m=displace((a[0]+b[0])/2,(a[1]+b[1])/2,.65,curveMid);bg.quadraticCurveTo(m[0],m[1],b[0],b[1])}else bg.lineTo(b[0],b[1])}
 bg.beginPath();hubs.forEach((h,i)=>{const g=grids[i];for(let k=0;k<h.arms;k++)for(let j=1;j<=h.rings;j++)line(g[k][j],g[(k+1)%h.arms][j],true)});bg.strokeStyle=light?"rgba(158,72,94,.28)":"rgba(255,161,176,.32)";bg.stroke();
 bg.beginPath();hubs.forEach((h,i)=>{const g=grids[i];for(let k=0;k<h.arms;k++)for(let j=1;j<=h.rings;j++)line(g[k][j-1],g[k][j],true)});bg.strokeStyle=light?"rgba(148,62,87,.36)":"rgba(255,180,190,.4)";bg.lineWidth=1.12;bg.stroke();
 for(let i=0;i<hubs.length;i++){const h=hubs[i],g=grids[i];for(let q=0;q<2;q++){const pos=(t*.12+q*.5+i*.21)%1,k=Math.floor(pos*h.arms),f=pos*h.arms-k,j=Math.max(1,h.rings-1),a=g[k][j],b=g[(k+1)%h.arms][j];bg.fillStyle=light?"#b75a70":"#ffb6bd";bg.beginPath();bg.arc(lerp(a[0],b[0],f),lerp(a[1],b[1],f),2,0,TAU);bg.fill()}}
 // Continuous ambient calibration with opposite-edge re-entry.
 const count=W<700?5:8,active=service.session,snapshots=[];
 if(active&&active.id>=count){active.phase="done";active.cancelled=true}
 for(let i=0;i<count;i++){
  const size=W<700?.85:1.13,margin=32*size,span=Math.max(W,1);
  let walker=walkers.get(i);
  if(!walker){const dir=i%2?-1:1;walker={u:(i+1)/(count+1),dir,lane:.30+(i%5)*.135,angle:dir>0?0:Math.PI,session:null,respawnAt:0};walkers.set(i,walker)}
  if(walker.respawnAt&&t>=walker.respawnAt){walker.respawnAt=0;walker.session=null;walker.u=walker.dir>0?-margin/span:1+margin/span;walker.lane=.30+((i+service.completed+2)%5)*.135}
  const busy=active&&active.id===i&&active.phase!=="done";
  if(busy){
   if(walker.session!==active){walker.session=active;active.entrySide=walker.u<.5?1:-1;active.relocated=false}
    active.age+=dt;active.phase=servicePhase(active.age);if(active.age>=.035&&!active.shotSounded){active.shotSounded=true;service.playShot?.()}if(active.age>=.16&&walker.killedSession!==active){walker.killedSession=active;walker.respawnAt=t+9}
   if(active.age>=1.2&&!active.relocated){walker.dir=-active.entrySide;walker.u=active.entrySide>0?1+margin/span:-margin/span;walker.lane=.30+((i+service.completed+2)%5)*.135;walker.angle=walker.dir>0?0:Math.PI;active.relocated=true}
   if(active.relocated)walker.u+=walker.dir*dt*120/span;
   if(active.phase==="done"){service.completed++;walker.session=null}
  }else if(!(walker.respawnAt&&t<walker.respawnAt)&&service.smallAttacker===i&&service.hunterScreen&&!walker.attackHit){
   const hx=service.hunterScreen.x,hy=service.hunterScreen.y,targetU=clamp(hx/span,0,1),targetLane=clamp(hy/H,.08,.92),dx=(targetU-walker.u)*span,dy=(targetLane-walker.lane)*H,d=Math.hypot(dx,dy),advance=Math.min(d,105*dt);
   if(d>1){walker.u+=dx/d*advance/span;walker.lane+=dy/d*advance/H;walker.dir=dx>=0?1:-1;walker.attackAngle=Math.atan2(dy,dx);walker.angle=turnAngle(walker.angle,walker.attackAngle,dt)}
  if(d<25){walker.attackHit=true;service.smallContact=true;service.smallPredator=i;service.smallAttacker=null}
  }else if(!(walker.respawnAt&&t<walker.respawnAt)){
  if(service.smallAttacker!==i){walker.attackHit=false;walker.attackAngle=undefined}
  walker.u+=walker.dir*dt*(23+i%4*4)/span;
   if(walker.u>1+margin/span||walker.u< -margin/span){walker.dir=-walker.dir;walker.u=walker.dir>0?-margin/span:1+margin/span}
  }
  const x=walker.u*W,y=clamp((walker.lane+.018*Math.sin(t*.7+i))*H,margin,H-margin),angle=walker.attackAngle??(walker.dir>0?0:Math.PI);
  walker.angle+=Math.atan2(Math.sin(angle-walker.angle),Math.cos(angle-walker.angle))*(1-Math.exp(-dt*6));
  const visible=x>24&&x<W-24&&y>24&&y<H-24;
  const dormant=walker.respawnAt&&t<walker.respawnAt;
  if(!busy&&!dormant&&visible)snapshots.push({id:i,x,y,size});
  let opacity=1;
  if(busy){const a=active.age;opacity=active.phase==="gone"?0:active.phase==="dissolve"?clamp(1-(a-.16)/.32,0,1):1}
  if(opacity>0&&!dormant&&x>-margin&&x<W+margin){bg.save();bg.globalAlpha=opacity;spider(bg,x,y,walker.angle,i*.8,size,light,false);bg.restore()}
  if(busy&&active.phase!=="done")scanVisual(bg,x,y,active.age,size,service.device,light);
 }
 bossVisual(bg,light);
 service.spiders=snapshots;

}
const N=96,pts=Array.from({length:N},(_,i)=>i/N*TAU);
const edges=[];for(let i=0;i<N;i++){edges.push([i,(i+1)%N,0]);if(i%2===0)edges.push([i,(i+16)%N,1]);if(i%4===0)edges.push([i,(i+32)%N,2]);}
function graphFrame(){
 if(!gc||!GW||!GH)return;const c=gc,ox=GW*.5,oy=GH*.49,r=Math.min(GW*.48,GH*.42),a=t*.32+graph.x*.95,b=.35+graph.y*.7; c.clearRect(0,0,GW,GH);
 const halo=c.createRadialGradient(ox,oy,0,ox,oy,r*1.55);halo.addColorStop(0,"rgba(255,119,148,.19)");halo.addColorStop(.6,"rgba(255,119,148,.05)");halo.addColorStop(1,"rgba(255,119,148,0)");c.fillStyle=halo;c.fillRect(0,0,GW,GH);
 function project(x,y,z){const xx=x*Math.cos(a)+z*Math.sin(a),zz=-x*Math.sin(a)+z*Math.cos(a),yy=y*Math.cos(b)-zz*Math.sin(b),depth=y*Math.sin(b)+zz*Math.cos(b),k=r/(2.9-depth*.43);return [ox+xx*k,oy+yy*k,depth]}
 const p=pts.map((u,i)=>{const breathe=.10*Math.sin(t*1.5+u*4)+graph.x*.10*Math.sin(u*5),rr=1.47+(.48+breathe)*Math.cos(3*u),x=rr*Math.cos(2*u),z=rr*Math.sin(2*u),y=(.66+breathe)*Math.sin(3*u);return project(x,y,z)});
 // Fine orbital guides behind the knot, independently rotating in 3D.
 for(let q=0;q<2;q++){c.beginPath();for(let i=0;i<=100;i++){const u=i/100*TAU,k=q*.9+.25,x=2.06*Math.cos(u),y=2.06*Math.sin(u)*Math.sin(k),z=2.06*Math.sin(u)*Math.cos(k),v=project(x,y,z);i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1])}c.strokeStyle="rgba(255,183,194,.18)";c.lineWidth=.8;c.stroke()}
 edges.slice().sort((e,f)=>(p[e[0]][2]+p[e[1]][2])-(p[f[0]][2]+p[f[1]][2])).forEach(([i,j,type])=>{const u=p[i],v=p[j],d=clamp((u[2]+v[2]+4)/8,0,1),alpha=type===0?.55+d*.4:type===1?.15+d*.32:.10+d*.17;c.strokeStyle=type===0?"rgba(255,190,198,"+alpha+")":"rgba(255,115,148,"+alpha+")";c.lineWidth=type===0?1.5+d*1.15:.65+d*.5;c.beginPath();c.moveTo(u[0],u[1]);c.lineTo(v[0],v[1]);c.stroke()});
 p.map((v,i)=>({v,i})).sort((x,y)=>x.v[2]-y.v[2]).forEach(({v,i})=>{const d=clamp((v[2]+2.1)/4.2,0,1),rad=(i%8===0?3.3:1.5)+d*1.6;c.fillStyle=i%8===0?"#fff0de":"#ff9eae";c.globalAlpha=.45+d*.55;c.beginPath();c.arc(v[0],v[1],rad,0,TAU);c.fill()});c.globalAlpha=1;
 for(let k=0;k<8;k++){const pos=(t*(.11+k*.006)+k/8)%1*N,i=Math.floor(pos),f=pos-i,u=p[i],v=p[(i+1)%N];c.shadowBlur=9;c.shadowColor="#ff6c89";c.fillStyle="#fff5e5";c.beginPath();c.arc(lerp(u[0],v[0],f),lerp(u[1],v[1],f),3.3,0,TAU);c.fill()}c.shadowBlur=0;
 if(stage)stage.classList.add("rendered");
}
function paint(dt){if(dt){const s=1-Math.exp(-dt*9);mouse.x=lerp(mouse.x,mouse.tx,s);mouse.y=lerp(mouse.y,mouse.ty,s);mouse.energy=lerp(mouse.energy,mouse.active?1:0,s);graph.x=lerp(graph.x,graph.active?graph.tx:0,s);graph.y=lerp(graph.y,graph.active?graph.ty:0,s)}background(dt);if(heroVisible||!dt)graphFrame()}
function wake(){if(!raf&&!paused()&&!document.hidden)raf=requestAnimationFrame(frame)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function frame(now){raf=0;if(paused()||document.hidden)return;if(!last||now-last>=1000/30-1){const dt=last?Math.min((now-last)/1000,.2):.033;last=now;t+=dt;paint(dt)}wake()}
function sync(){if(paused()){stop();mouse.active=false;mouse.energy=0;graph.active=false;graph.x=graph.y=0;paint(0)}else wake()}
let queued=false,event=null;addEventListener("pointermove",e=>{if(!fine.matches||paused())return;event=e;if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;const e=event;if(paused())return;if(!mouse.active){mouse.x=e.clientX;mouse.y=e.clientY}mouse.tx=e.clientX;mouse.ty=e.clientY;mouse.active=true;if(stage){const r=stage.getBoundingClientRect();graph.active=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;if(graph.active){graph.tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);graph.ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1)}}})}},{passive:true});
if(stage)stage.addEventListener("pointerleave",()=>{graph.active=false});function clear(){mouse.active=false;graph.active=false}document.addEventListener("pointerleave",clear);addEventListener("blur",clear);addEventListener("resize",resize,{passive:true});if("ResizeObserver"in window&&stage)new ResizeObserver(resize).observe(stage);if("IntersectionObserver"in window&&stage)new IntersectionObserver(([e])=>{heroVisible=e.isIntersecting}).observe(stage);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else wake()});document.addEventListener("silk-motion-change",sync);media.addEventListener?.("change",sync);new MutationObserver(()=>{if(paused())paint(0)}).observe(root,{attributes:true,attributeFilter:["data-theme"]});resize();sync();
})();
