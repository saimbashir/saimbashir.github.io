/* Transparent WebGL walking character. */
(function patrol(){
"use strict";const mount=document.querySelector("#patrol-layer");if(!mount)return;
const root=document.documentElement,media=matchMedia("(prefers-reduced-motion: reduce)");let e=null,loading=false,failed=false,raf=0,last=0,t=0,w=0,h=0;let px=0,py=-3.4,tx=0,ty=-3.4,wait=0,step=0,heading=0,pace=0,run=false,mode="wander",ready=false,visit=null,visitAge=0,missing=0,gesture=0;
const service=window.__roseService||(window.__roseService={spiders:[],session:null,device:null,completed:0});
const history=[],serviced=new Set(),rand=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const turn=(from,to,dt,rate)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*(1-Math.exp(-dt*rate));
const boss={state:"waiting",timer:1.5,bosses:[],dead:[],celebration:0,defeatBy:null,victoryAge:0};let playerDown=false,respawnTimer=0,smallHits=0,smallAttackTimer=7;
function spawnWave(limit){const side=Math.random()<.5?-1:1;boss.state="attacking";boss.bosses=[{id:0,x:px+side*(limit+1.1),y:clamp(py+rand(-1.7,1.7),-4.7,1.7),hp:6,maxHp:6,flash:0,shotTimer:0,soundTimer:0}];boss.celebration=0;boss.defeatBy=null;boss.victoryAge=0;}
function choose(){const limit=5.2*w/Math.max(h,1);let x=px,y=py;for(let j=0;j<15;j++){x=clamp(px+rand(-3.2,3.2),-limit,limit);y=rand(-4.4,-2.8);if(Math.abs(x-px)>Math.min(1.2,limit*.35)&&history.every(v=>Math.abs(v-x)>limit*.10))break}tx=x;ty=y;history.push(x);if(history.length>3)history.shift();run=Math.random()<.2;mode="wander";ready=true;visit=null;wait=0}
function pickVisit(){const count=w<700?5:8,activeIds=Array.from({length:count},(_,id)=>id);if(activeIds.every(id=>serviced.has(id)))serviced.clear();const candidates=service.spiders.filter(s=>!serviced.has(s.id));if(!candidates.length)return false;
const fromX=w/2+px*h/12;const ranked=candidates.slice().sort((a,b)=>Math.abs(a.x-fromX)-Math.abs(b.x-fromX));visit=ranked[0].id;visitAge=0;missing=0;mode="visit";wait=0;return true;}
function cancelService(){service.session=null;service.device=null;visit=null;mode="wander";ready=false;}
const paused=()=>media.matches||root.dataset.motion==="paused"||document.hidden;
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function wake(){if(!raf&&e&&!paused()&&!failed)raf=requestAnimationFrame(frame)}
function resize(){if(!e)return;w=innerWidth;h=innerHeight;const ar=w/h;e.camera.left=-6*ar;e.camera.right=6*ar;e.camera.top=6;e.camera.bottom=-6;e.camera.updateProjectionMatrix();e.renderer.setSize(w,h,false);draw()}
function draw(dt=0){
if(!e)return;const {sentinel,gait,arms,torso,head,scanner,scannerGlow,sensorRing}=e.models;
const limit=5.2*w/Math.max(h,1);px=clamp(px,-limit,limit);if(!ready||Math.abs(tx)>limit)choose();
 if(!playerDown&&boss.state==="waiting"){boss.timer-=dt;if(boss.timer<=0)spawnWave(limit);}
 const focused=boss.bosses.filter(b=>b.hp>0).sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py))[0];
 if(!playerDown&&boss.state==="attacking"){for(const b of boss.bosses){if(b.hp<=0)continue;const bx=px-b.x,by=py-b.y,d=Math.hypot(bx,by)||1,advance=Math.min(d,1.08*dt);b.x+=bx/d*advance;b.y+=by/d*advance;b.flash=Math.max(0,b.flash-dt);}mode="boss";visit=null;service.session=null;}
 else if(mode==="boss"){mode="rest";wait=.45;}
 if(playerDown){respawnTimer-=dt;if(boss.state==="victory"){boss.victoryAge+=dt;sentinel.visible=boss.victoryAge<1.05;if(boss.defeatBy==="giant"){const attacker=boss.bosses.find(b=>b.hp>0);if(attacker){const dx=px-attacker.x,dy=py-attacker.y,d=Math.hypot(dx,dy)||1;if(d>.38){const step=Math.min(d-.38,2.25*dt);attacker.x+=dx/d*step;attacker.y+=dy/d*step;}else{attacker.x=px+Math.sin(boss.victoryAge*5)*.2;attacker.y=py+Math.cos(boss.victoryAge*4)*.16;}}}}if(respawnTimer<=0){playerDown=false;smallHits=0;sentinel.visible=true;px=0;py=-3.4;tx=px;ty=py;mode="rest";wait=.4;boss.state="waiting";boss.bosses=[];boss.dead=[];boss.defeatBy=null;boss.timer=rand(5,7);}}
 if(!playerDown&&boss.state!=="attacking"&&mode!=="service"){const count=w<700?5:8;if(Array.from({length:count},(_,id)=>id).every(id=>serviced.has(id)))serviced.clear();const target=service.spiders.filter(sp=>!serviced.has(sp.id)).sort((a,b)=>Math.hypot((a.x-w/2)*12/h-px,(.5-a.y/h)*12-.72-py)-Math.hypot((b.x-w/2)*12/h-px,(.5-b.y/h)*12-.72-py))[0];if(target){visit=target.id;visitAge=0;service.session={id:target.id,age:0,phase:"aim",targetX:target.x,targetY:target.y};mode="service";wait=0;}}
if(mode==="visit"){
 visitAge+=dt;const sp=service.spiders.find(s=>s.id===visit);
 if(!sp){missing+=dt;if(missing>1.1)choose()}
  else{missing=0;const x=(sp.x-w/2)*12/h,y=clamp((.5-sp.y/h)*12-.72,-4.9,1.8);tx=clamp(x+(x>px?-.42:.42),-limit,limit);ty=y;if(Math.hypot(x-px,y-py)<11.5||visitAge>12){service.session={id:visit,age:0,phase:"aim",targetX:sp.x,targetY:sp.y};mode="service";wait=0;}}
}
if(mode==="service"&&(!service.session||service.session.phase==="done")){if(service.session&&!service.session.cancelled)serviced.add(service.session.id);service.session=null;mode="rest";wait=rand(.35,.75);visit=null;}
if(mode==="rest"){wait-=dt;if(wait<=0)choose()}
let dx=tx-px,dy=ty-py,dist=Math.hypot(dx,dy);
if(mode==="wander"&&dist<.1){if(wait<=0)wait=rand(.55,1.25);else{wait-=dt;if(wait<=0){wait=0;if(!pickVisit())choose()}}}
dx=tx-px;dy=ty-py;dist=Math.hypot(dx,dy);
const moving=!playerDown&&(mode==="wander"||mode==="visit")&&dist>=.1&&wait===0;
const speed=moving?(mode==="visit"?1.15:run?1.12:.78):0;
 pace+=(speed-pace)*(1-Math.exp(-dt*5));if(moving&&dt){const adv=Math.min(dist,pace*dt);px+=dx/dist*adv;py+=dy/dist*adv;const wanted=dx<0?-Math.PI/2:Math.PI/2;heading=turn(heading,wanted,dt,5);step+=adv*8;}
 const aiming=(mode==="service"&&service.session)||(mode==="boss"&&boss.state==="attacking"&&focused);
 gesture+=((aiming?1:0)-gesture)*(1-Math.exp(-dt*8));
 let targetX=null,targetY=null;
 if(mode==="boss"&&boss.state==="attacking"&&focused){targetX=focused.x;targetY=focused.y;heading=turn(heading,targetX<px?-Math.PI/2:Math.PI/2,dt,8);}
 else if(mode==="service"&&service.session?.targetX!==undefined){targetX=(service.session.targetX-w/2)*12/h;targetY=(.5-service.session.targetY/h)*12-.72;const dx=targetX-px;heading=turn(heading,dx<0?-Math.PI/2:Math.PI/2,dt,8);}
 const swing=Math.min(.46,pace*.46);e.models.animate(t);sentinel.position.set(px,py,0);sentinel.scale.setScalar(w<700?.52:.68);sentinel.rotation.set(0,heading,0);
gait.forEach(({hip,knee,side})=>{const v=Math.sin(step+(side===1?Math.PI:0));hip.rotation.x=v*swing;knee.rotation.x=Math.max(0,-v)*swing});
 const poseAim=()=>{arms.forEach(({shoulder,elbow,side})=>{const base=Math.sin(step+(side===1?0:Math.PI))*swing*.75;shoulder.rotation.x=base*(1-gesture)-1.2*gesture;elbow.rotation.x=side===-1?-.2-.85*gesture:-.2-.4*gesture;const restZ=side*(.1+.035*Math.sin(t*.8+side));shoulder.rotation.z=restZ*(1-gesture)-side*.18*gesture;elbow.rotation.z=-side*.38*gesture;});sentinel.updateMatrixWorld(true);if(aiming&&targetX!==null){const elbow=arms.find(a=>a.side===-1).elbow,targetLocal=elbow.worldToLocal(e.aimPos.set(targetX,targetY,0)),direction=targetLocal.sub(scanner.position).normalize();scanner.quaternion.setFromUnitVectors(e.aimDir.set(1,0,0),direction);}else scanner.quaternion.identity();sentinel.updateMatrixWorld(true);};
 poseAim();
 head.rotation.x=aiming&&targetY!==null?-Math.atan2(targetY-py,Math.max(.001,Math.abs(targetX-px))):0;
head.rotation.y+=gesture*.15*Math.sin(t*1.5);
torso.position.y=1.9+.025*Math.abs(Math.sin(step))*pace;
scannerGlow.scale.set(.075*(1+gesture*.6),.075*(1+gesture*.6),.035);sensorRing.rotation.z=t*(1+gesture*2);
e.ring.position.set(px,py+.08,.01);e.ring.rotation.x=0;e.ring.scale.setScalar(.5+.06*Math.sin(t*2)+gesture*.18);e.shadow.position.set(px,py-.2,-.2);
sentinel.updateMatrixWorld(true);const v=scanner.localToWorld(e.devicePos.set(.98,-.035,0));v.project(e.camera);service.device={x:(v.x+1)*w/2,y:(1-v.y)*h/2};
service.hunterScreen={x:w/2+px*h/12,y:h*(.5-(py+.72)/12)};
if(boss.state==="attacking"&&focused){focused.soundTimer-=dt;if(focused.soundTimer<=0){focused.soundTimer=.28;service.playShot?.()}focused.shotTimer+=dt;if(focused.shotTimer>=.12){focused.shotTimer-=.12;focused.hp--;focused.flash=.12;if(focused.hp<=0)boss.dead.push({x:focused.x,y:focused.y,timer:1.5});}if(boss.bosses.some(b=>b.hp>0&&Math.hypot(px-b.x,py-b.y)<1.15)){boss.state="victory";boss.defeatBy="giant";boss.victoryAge=0;boss.celebration=4.3;playerDown=true;respawnTimer=4.3;sentinel.visible=true;mode="rest";service.session=null;service.smallAttacker=null;}else if(boss.bosses.every(b=>b.hp<=0)){boss.state="defeated";boss.celebration=1.7;mode="rest";wait=.5;service.session=null;}}
boss.dead.forEach(d=>d.timer-=dt);boss.dead=boss.dead.filter(d=>d.timer>0);
if(boss.state==="defeated"){boss.celebration-=dt;if(boss.celebration<=0){boss.state="waiting";boss.bosses=[];boss.timer=rand(5,7);}}
smallAttackTimer-=dt;if(!playerDown&&smallAttackTimer<=0&&!service.smallAttacker){const candidates=service.spiders.filter(s=>Math.hypot((s.x-w/2)*12/h-px,(.5-s.y/h)*12-.72-py)>1.4);if(candidates.length){service.smallAttacker=candidates[Math.floor(Math.random()*candidates.length)].id;service.smallAttackTimer=3;}smallAttackTimer=rand(5,8);}
if(service.smallContact){service.smallContact=false;service.smallAttacker=null;smallHits++;if(smallHits>=3&&!playerDown){playerDown=true;respawnTimer=4.3;sentinel.visible=true;boss.state="victory";boss.defeatBy="small";boss.victoryAge=0;boss.bosses=[];boss.celebration=4.3;mode="rest";}}
service.boss={...boss,x:focused?.x??0,y:focused?.y??0,hp:focused?.hp??0,maxHp:focused?.maxHp??1,flash:focused?.flash??0,focusId:focused?.id,defeatBy:boss.defeatBy,victoryAge:boss.victoryAge};service.bosses=boss.bosses.filter(b=>b.hp>0).map(b=>({...b,state:boss.state}));service.deadBosses=boss.dead.map(d=>({...d}));service.waveState=boss.state;service.waveCount=service.bosses.length;
e.renderer.render(e.scene,e.camera)}
function frame(now){raf=0;if(paused()||failed)return;if(!last||now-last>=1000/24-1){const dt=last?Math.min((now-last)/1000,.18):.04;last=now;t+=dt;draw(dt)}wake()}
async function load(){if(e||loading||failed||paused())return;loading=true;try{const [T,M]=await Promise.all([import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js"),import("./scenes/models.mjs?v=rose26")]);if(paused())return;const renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.15));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,6,-6,.1,50);camera.position.set(0,0,15);camera.lookAt(0,0,0);scene.add(new T.HemisphereLight(0xffe0e6,0x50303b,2.4));const light=new T.DirectionalLight(0xffe0e6,3.4);light.position.set(-3,6,8);scene.add(light);const rim=new T.DirectionalLight(0xff5069,2);rim.position.set(3,1,-2);scene.add(rim);const fill=new T.PointLight(0xffa45c,8,8);fill.position.set(-3,-1,4);scene.add(fill);const models=M.createModels(T,scene,innerWidth<700,true),ring=new T.Mesh(new T.RingGeometry(.72,.76,32),new T.MeshBasicMaterial({color:0xffa1af,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));ring.visible=false;const shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x09050a,transparent:true,opacity:.32,depthWrite:false}));shadow.scale.set(.48,.16,1);shadow.position.set(0,-3.6,-.2);scene.add(shadow);e={renderer,scene,camera,models,ring,shadow,devicePos:new T.Vector3(),aimPos:new T.Vector3(),aimDir:new T.Vector3()};mount.append(renderer.domElement);renderer.domElement.addEventListener("webglcontextlost",v=>{v.preventDefault();failed=true;stop();cancelService();mount.replaceChildren()});resize();wake()}catch{failed=true;cancelService();mount.replaceChildren()}finally{loading=false}}
function sync(){if(paused()){stop();if(media.matches)mount.style.visibility="hidden"}else{mount.style.visibility="visible";e?wake():load()}}
addEventListener("resize",resize,{passive:true});document.addEventListener("visibilitychange",sync);document.addEventListener("silk-motion-change",sync);media.addEventListener?.("change",sync);sync();
})();
