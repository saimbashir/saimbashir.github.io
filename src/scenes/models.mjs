/* Original procedural robotic inspection models. */
export function createModels(T, scene, low, patrolOnly=false){
const boxG=new T.BoxGeometry(1,1,1),sphereG=new T.SphereGeometry(1,low?10:16,low?8:12),cylG=new T.CylinderGeometry(1,1,1,low?8:12);
const mat=(color,metalness=.75,roughness=.35,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive?1.6:0});
const armor=mat(0x37242d,.85,.34),trim=mat(0x9b7781,.8,.3),dark=mat(0x1e1419,.45,.6),blue=mat(0xffa1af,.1,.35,0xff506f),red=mat(0xff5967,.1,.4,0xe7273f);
function mesh(parent,g,m,x,y,z,sx,sy,sz){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
function box(p,m,x,y,z,a,b,c){return mesh(p,boxG,m,x,y,z,a,b,c)}
function ball(p,m,x,y,z,a,b,c){return mesh(p,sphereG,m,x,y,z,a,b,c)}
function limb(p,m,r){return mesh(p,cylG,m,0,0,0,r,1,r)}
const up=new T.Vector3(0,1,0),dir=new T.Vector3();
function segment(o,a,b,r){dir.subVectors(b,a);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(up,dir.clone().normalize());o.scale.set(r,dir.length(),r)}
const sentinel=new T.Group();scene.add(sentinel);sentinel.position.set(.55,0,0);
const torso=new T.Group();sentinel.add(torso);torso.position.y=1.9;
box(torso,armor,0,.2,0,.76,.82,.42);box(torso,trim,0,.31,.245,.55,.21,.12);box(torso,blue,0,.3,.32,.31,.045,.03);box(torso,dark,0,-.31,0,.5,.29,.37);
const head=new T.Group();head.position.y=.86;torso.add(head);ball(head,armor,0,0,0,.31,.34,.28);box(head,blue,0,.035,.27,.39,.10,.035);box(head,trim,0,.19,.12,.36,.12,.26);
const arms=[];for(const side of [-1,1]){const shoulder=new T.Group();shoulder.position.set(side*.54,.36,0);torso.add(shoulder);ball(shoulder,trim,0,0,0,.24,.22,.23);box(shoulder,armor,0,-.32,0,.26,.47,.28);const elbow=new T.Group();elbow.position.y=-.59;shoulder.add(elbow);ball(elbow,dark,0,0,0,.14,.14,.14);box(elbow,trim,0,-.20,0,.23,.36,.22);box(elbow,dark,0,-.43,0,.22,.18,.22);arms.push({shoulder,elbow,side})}
// Wrist-mounted optical calibration instrument: luminous lens and circular sensor.
const scanner=new T.Group();scanner.position.set(0,-.48,.10);arms.find(a=>a.side===-1).elbow.add(scanner);
ball(scanner,dark,0,0,0,.16,.14,.12);
const sensorRing=mesh(scanner,new T.TorusGeometry(.115,.019,8,24),trim,0,0,.09,1,1,1);
const scannerGlow=ball(scanner,blue,0,0,.10,.075,.075,.035);
const scannerLens=ball(scanner,blue,0,0,.15,.033,.033,.018);
const gait=[];for(const side of [-1,1]){const hip=new T.Group();hip.position.set(side*.22,1.63,0);sentinel.add(hip);box(hip,armor,0,-.36,0,.31,.73,.33);const knee=new T.Group();knee.position.y=-.75;hip.add(knee);ball(knee,trim,0,0,.02,.18,.18,.18);box(knee,armor,0,-.39,0,.30,.65,.30);box(knee,trim,0,-.76,.12,.37,.22,.54);gait.push({hip,knee,side})}
const spiders=[];for(let i=0;i<(patrolOnly?0:low?3:5);i++){const g=new T.Group();scene.add(g);ball(g,armor,0,.25,0,.25,.18,.34);ball(g,trim,0,.23,.26,.19,.14,.19);for(const s of [-1,1])ball(g,red,s*.08,.25,.41,.035,.035,.035);const legs=[];for(const s of [-1,1])for(let k=0;k<4;k++)legs.push({s,k,a:limb(g,trim,.045),b:limb(g,armor,.038)});spiders.push({g,legs,i})}
const v=(x,y,z)=>new T.Vector3(x,y,z);
function animate(time){torso.position.y=1.9+.018*Math.sin(time*1.8);head.rotation.y=.35*Math.sin(time*.6);arms.forEach(({shoulder,elbow,side})=>{shoulder.rotation.z=side*(.13+.04*Math.sin(time*.8+side));elbow.rotation.x=-.16+.12*Math.sin(time*1.1+side)});
for(const {g,legs,i} of spiders){const a=time*(.24+i*.018)+i*Math.PI*2/spiders.length,rx=2.5+i*.13,rz=1.35+i*.09;g.position.set(Math.cos(a)*rx,.03,Math.sin(a)*rz+.45);g.rotation.y=Math.atan2(-Math.sin(a)*rx,Math.cos(a)*rz);for(const {s,k,a:upper,b:lower} of legs){const z=-.26+k*.18,step=Math.sin(time*7+k*1.35+(s>0?Math.PI:0)+i),start=v(s*.14,.24,z),joint=v(s*.40,.34+step*.055,z+.06),foot=v(s*.64,.05+Math.max(0,step)*.09,z+.1*step);segment(upper,start,joint,.045);segment(lower,joint,foot,.038)}}
}
return {animate,sentinel,gait,arms,torso,head,scanner,scannerGlow,sensorRing,scannerLens};
}
