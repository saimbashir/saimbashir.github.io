/* Original instanced industrial environment. */
export function createEnvironment(T,scene,low){
const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x182633,metalness:.55,roughness:.7}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const grid=new T.GridHelper(32,32,0x35576d,0x243845);grid.position.y=.012;scene.add(grid);
const geo=new T.BoxGeometry(1,1,1),material=new T.MeshStandardMaterial({color:0x263644,metalness:.6,roughness:.65}),inst=new T.InstancedMesh(geo,material,low?12:24),dummy=new T.Object3D();
for(let i=0;i<inst.count;i++){const h=1.7+((i*37)%11)*.38;dummy.position.set((i%12-5.5)*1.2,h/2,-5-Math.floor(i/12)*2);dummy.scale.set(.85,h,.85);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)}scene.add(inst);
const pos=new Float32Array((low?35:80)*3);for(let i=0;i<pos.length/3;i++){pos[i*3]=Math.sin(i*53.13)*6;pos[i*3+1]=.25+(i*13%19)*.18;pos[i*3+2]=Math.cos(i*12.7)*4}
const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pos,3));const points=new T.Points(pg,new T.PointsMaterial({color:0x86b9d8,size:.035,transparent:true,opacity:.5,depthWrite:false}));scene.add(points);
return {animate(t){points.rotation.y=t*.025;points.position.y=.08*Math.sin(t*.7)}};
}
