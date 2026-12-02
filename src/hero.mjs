/* Lazy, optional real-time scene. */
(function heroMain(){
const stage=document.querySelector("#hero-stage"),mount=document.querySelector("#scene-mount"),status=document.querySelector("#scene-status");if(!stage||!mount||!status)return;
const root=document.documentElement,media=matchMedia("(prefers-reduced-motion: reduce)");let visible=false,loading=false,engine=null,raf=0,last=0,elapsed=0,failed=false,pointerX=0,pointerY=0,camX=0,camY=0;
const paused=()=>media.matches||root.dataset.motion==="paused"||document.hidden||!visible;
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function fallback(label){stop();stage.classList.remove("scene-ready");status.textContent=label}
function wake(){if(!paused()&&engine&&!raf&&!failed)raf=requestAnimationFrame(frame)}
function frame(now){raf=0;if(paused()||!engine||failed)return;const e=engine;if(!last||now-last>=1000/e.policy.fps-1){const dt=last?Math.min((now-last)/1000,.07):.033;last=now;elapsed+=dt;camX+=(pointerX-camX)*.08;camY+=(pointerY-camY)*.08;e.camera.position.set(4.6+camX*.7,3.1+camY*.4,7.4);e.camera.lookAt(.2,1.25,0);e.models.animate(elapsed);e.env.animate(elapsed);e.renderer.render(e.scene,e.camera)}wake()}
async function load(){
if(loading||engine||failed||paused())return;loading=true;status.textContent="LOADING 3D";
try{
const [T,M,E,P]=await Promise.all([import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js"),import("./scenes/models.mjs"),import("./scenes/environment.mjs"),import("./performance.mjs")]);
if(media.matches){status.textContent="STATIC PREVIEW";return}
const policy=P.performancePolicy(innerWidth,navigator.hardwareConcurrency||8,navigator.deviceMemory||8),renderer=new T.WebGLRenderer({antialias:!policy.low,alpha:false,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,policy.dpr));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color(0x0b131e);scene.fog=new T.FogExp2(0x162633,.071);
const camera=new T.PerspectiveCamera(43,1,.1,70);camera.position.set(4.6,3.1,7.4);camera.lookAt(.2,1.25,0);
scene.add(new T.HemisphereLight(0xc6e5ff,0x202029,2));const key=new T.DirectionalLight(0x8ed8ff,3);key.position.set(2,6,4);scene.add(key);const rim=new T.PointLight(0xf24d61,18,13);rim.position.set(-4,2,-2);scene.add(rim);const fill=new T.PointLight(0x5aafff,22,14);fill.position.set(4,3,-2);scene.add(fill);
engine={renderer,scene,camera,models:M.createModels(T,scene,policy.low),env:E.createEnvironment(T,scene,policy.low),policy};
mount.append(renderer.domElement);renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();failed=true;fallback("STATIC PREVIEW")});resize();engine.models.animate(0);renderer.render(scene,camera);stage.classList.add("scene-ready");sync();
}catch{failed=true;fallback("STATIC PREVIEW")}finally{loading=false}}
function resize(){if(!engine)return;const r=mount.getBoundingClientRect();if(!r.width||!r.height)return;engine.renderer.setSize(r.width,r.height,false);engine.camera.aspect=r.width/r.height;engine.camera.updateProjectionMatrix();if(paused())engine.renderer.render(engine.scene,engine.camera)}
function sync(){if(paused()){stop();if(media.matches)fallback("REDUCED MOTION");else status.textContent=engine?"MOTION PAUSED":"STATIC PREVIEW";return}if(engine&&!failed){stage.classList.add("scene-ready");status.textContent="LIVE 3D";wake()}else if(!failed)load()}
stage.addEventListener("pointermove",e=>{if(paused())return;const r=stage.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width*2-1;pointerY=(e.clientY-r.top)/r.height*2-1},{passive:true});stage.addEventListener("pointerleave",()=>{pointerX=pointerY=0});
document.addEventListener("silk-motion-change",sync);document.addEventListener("visibilitychange",sync);media.addEventListener?.("change",sync);if("ResizeObserver"in window)new ResizeObserver(resize).observe(mount);else addEventListener("resize",resize);
if("IntersectionObserver"in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{rootMargin:"0px"}).observe(stage);else{visible=true;sync()}
})();
