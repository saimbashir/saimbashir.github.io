/* Procedural metallic patrol character and optional mechanical spider models. */
export function createModels(T, scene, low, patrolOnly = false) {
  const detail = low ? 8 : 12;
  const boxG = new T.BoxGeometry(1, 1, 1);
  const sphereG = new T.SphereGeometry(1, detail + 4, detail);
  const cylG = new T.CylinderGeometry(1, 1, 1, detail);
  const mat = (color, metalness = .75, roughness = .3, emissive = 0) =>
    new T.MeshPhysicalMaterial({ color, metalness, roughness, emissive, emissiveIntensity: emissive ? 1.5 : 0, clearcoat: .72, clearcoatRoughness: .2 });
  const armor = mat(0x583743, .9, .24), edge = mat(0xe5a7b3, .82, .2);
  const dark = mat(0x241922, .62, .38), gold = mat(0xffa35f, .46, .25, 0xff5422);
  const glass = mat(0xffd0da, .4, .14, 0xff526f), joint = mat(0x925d70, .82, .28);
  const mesh = (parent, geo, material, x, y, z, sx, sy, sz) => {
    const o = new T.Mesh(geo, material); o.position.set(x, y, z); o.scale.set(sx, sy, sz); parent.add(o); return o;
  };
  const box = (p, m, x, y, z, a, b, c) => mesh(p, boxG, m, x, y, z, a, b, c);
  const ball = (p, m, x, y, z, a, b, c) => mesh(p, sphereG, m, x, y, z, a, b, c);
  const limb = (p, m, r) => mesh(p, cylG, m, 0, 0, 0, r, 1, r);
  const up = new T.Vector3(0, 1, 0), direction = new T.Vector3();
  function segment(o, a, b, radius) {
    direction.subVectors(b, a); o.position.copy(a).add(b).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(up, direction.clone().normalize());
    o.scale.set(radius, direction.length(), radius);
  }

  const sentinel = new T.Group(); scene.add(sentinel); sentinel.position.set(.55, 0, 0);
  const torso = new T.Group(); sentinel.add(torso); torso.position.y = 1.9;
  box(torso, armor, 0, .14, 0, .76, .82, .48);
  box(torso, edge, 0, .39, .19, .62, .12, .13);
  box(torso, dark, 0, -.31, 0, .54, .3, .4);
  box(torso, gold, 0, .23, .256, .28, .055, .025);
  box(torso, edge, -.31, .04, .22, .11, .3, .08);
  box(torso, edge, .31, .04, .22, .11, .3, .08);
  for (let i = 0; i < 3; i++) box(torso, gold, -.17 + i * .17, -.19, .215, .07, .035, .025);

  const head = new T.Group(); head.position.set(0, .83, .01); torso.add(head);
  ball(head, armor, 0, 0, 0, .31, .33, .29);
  box(head, dark, 0, .02, .252, .47, .13, .07);
  box(head, glass, 0, .025, .293, .37, .065, .025);
  box(head, edge, 0, .2, .11, .3, .07, .28);
  ball(head, gold, -.28, -.03, .05, .045, .07, .05); ball(head, gold, .28, -.03, .05, .045, .07, .05);

  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = new T.Group(); shoulder.position.set(side * .54, .34, 0); torso.add(shoulder);
    ball(shoulder, joint, 0, 0, 0, .22, .22, .22);
    box(shoulder, armor, 0, -.28, .02, .3, .42, .32);
    box(shoulder, edge, side * .1, -.22, .2, .09, .28, .055);
    const elbow = new T.Group(); elbow.position.y = -.54; shoulder.add(elbow);
    ball(elbow, dark, 0, 0, 0, .15, .15, .15);
    box(elbow, armor, 0, -.19, 0, .24, .34, .25);
    box(elbow, edge, 0, -.35, .11, .19, .08, .08);
    arms.push({ shoulder, elbow, side });
  }

  // Oversized, clearly visible sci-fi blaster held out in front of the hunter.
  const scanner = new T.Group(); scanner.position.set(.02, -.12, .22); arms.find(a => a.side === -1).elbow.add(scanner);
  box(scanner, dark, .3, -.06, 0, .72, .26, .28);
  box(scanner, edge, .34, .055, .015, .68, .075, .3);
  box(scanner, gold, .68, -.035, 0, .42, .17, .2);
  box(scanner, edge, .88, -.035, 0, .12, .21, .23);
  // Rear grip sits under the receiver where the hunter's hand meets the frame.
  box(scanner, dark, .13, -.25, .015, .17, .31, .19);
  box(scanner, edge, .13, -.25, .116, .11, .2, .025);
  // Distinct lower magazine; the muzzle and firing direction remain along +X.
  box(scanner, dark, .52, -.265, -.015, .2, .31, .18);
  box(scanner, gold, .52, -.29, .082, .11, .19, .025);
  // Compact trigger guard below the receiver.
  box(scanner, gold, .31, -.19, .13, .035, .17, .025);
  box(scanner, gold, .39, -.27, .13, .19, .035, .025);
  const sensorRing = mesh(scanner, new T.TorusGeometry(.1, .018, 6, low ? 12 : 20), edge, .89, -.035, .12, 1, 1, 1);
  const scannerGlow = ball(scanner, gold, .9, -.035, .14, .065, .065, .035);
  const scannerLens = ball(scanner, glass, .92, -.035, .17, .033, .033, .02);

  const gait = [];
  for (const side of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(side * .22, 1.61, 0); sentinel.add(hip);
    ball(hip, joint, 0, -.04, 0, .17, .17, .17);
    box(hip, armor, 0, -.34, 0, .29, .62, .32);
    box(hip, edge, side * .09, -.31, .18, .08, .34, .06);
    const knee = new T.Group(); knee.position.y = -.65; hip.add(knee);
    ball(knee, dark, 0, 0, .02, .16, .16, .16);
    box(knee, armor, 0, -.32, 0, .27, .55, .29);
    box(knee, edge, 0, -.29, .17, .18, .28, .06);
    box(knee, dark, 0, -.65, .09, .36, .18, .48);
    box(knee, gold, 0, -.64, .34, .2, .045, .025);
    gait.push({ hip, knee, side });
  }

  const spiders = [];
  for (let i = 0; i < (patrolOnly ? 0 : low ? 3 : 5); i++) {
    const g = new T.Group(); scene.add(g);
    ball(g, armor, 0, .25, 0, .25, .18, .34); ball(g, edge, 0, .23, .26, .19, .14, .19);
    for (const s of [-1, 1]) ball(g, gold, s * .08, .25, .41, .035, .035, .035);
    const legs = [];
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) legs.push({ s, k, a: limb(g, edge, .045), b: limb(g, armor, .038) });
    spiders.push({ g, legs, i });
  }
  const v = (x, y, z) => new T.Vector3(x, y, z);
  function animate(time) {
    torso.position.y = 1.9 + .018 * Math.sin(time * 1.8);
    head.rotation.y = .12 * Math.sin(time * .6);
    arms.forEach(({ shoulder, elbow, side }) => {
      shoulder.rotation.z = side * (.1 + .035 * Math.sin(time * .8 + side));
      elbow.rotation.x = -.12 + .1 * Math.sin(time * 1.1 + side);
    });
    for (const { g, legs, i } of spiders) {
      const a = time * (.24 + i * .018) + i * Math.PI * 2 / spiders.length, rx = 2.5 + i * .13, rz = 1.35 + i * .09;
      g.position.set(Math.cos(a) * rx, .03, Math.sin(a) * rz + .45);
      g.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz);
      for (const { s, k, a: upper, b: lower } of legs) {
        const z = -.26 + k * .18, step = Math.sin(time * 7 + k * 1.35 + (s > 0 ? Math.PI : 0) + i);
        const start = v(s * .14, .24, z), joint = v(s * .4, .34 + step * .055, z + .06), foot = v(s * .64, .05 + Math.max(0, step) * .09, z + .1 * step);
        segment(upper, start, joint, .045); segment(lower, joint, foot, .038);
      }
    }
  }
  return { animate, sentinel, gait, arms, torso, head, scanner, scannerGlow, sensorRing, scannerLens, spiders };
}
