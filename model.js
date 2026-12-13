// The demonstration vehicle is assembled from Three.js primitives.
window.buildCity = async function buildCity(scene, timeOfDay) {
  const T = THREE;
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const root = new T.Group();
  const cabin = new T.Group();
  root.add(cabin);
  scene.add(root);

  const draws = [];
  const box = new T.BoxGeometry();
  const sphere = new T.SphereGeometry(1, 20, 12);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 20);
  const roof = new T.ConeGeometry(1, 1, 8);
  const palette = {};
  for (const [name, color] of Object.entries({
    granite: 0xaaa694, ash: 0x6f776d, bronze: 0xb9804f, iron: 0x445555,
    copper: 0x9d532c, green: 0x38635b, enamel: 0x3e6552, cedar: 0x734536,
    ivory: 0xffd895, dark: 0x2d4141, grass: 0x588151, rug: 0xab483f
  })) {
    palette[name] = new T.MeshStandardMaterial({
      color, roughness: .81, flatShading: name !== 'iron'
    });
  }
  palette.glass = new T.MeshStandardMaterial({
    color: 0xe6b16b, emissive: 0xffaf57, emissiveIntensity: .46, roughness: .48
  });
  function part(parent, geometry, material, x, y, z, w, h, d) {
    const mesh = new T.Mesh(geometry, palette[material]);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    draws.push(mesh);
    return mesh;
  }
  const panel = (parent, mat, x, y, z, w, h, d) =>
    part(parent, box, mat, x, y, z, w, h, d);
  const barrel = (parent, mat, x, y, z, r, h) =>
    part(parent, cylinder, mat, x, y, z, r, h, r);
  function rail(parent, x, y, z, width, depth) {
    for (const side of [-1, 1]) {
      panel(parent, 'bronze', x, y + .7, z + side * depth / 2, width, .08, .06);
      for (let i = 0; i <= Math.ceil(width); i++) {
        const post = x + width * (i / Math.ceil(width) - .5);
        panel(parent, 'iron', post, y + .33, z + side * depth / 2, .06, .73, .065);
      }
    }
  }
  function windowBox(parent, x, y, z, face = 1, scale = 1) {
    panel(parent, 'cedar', x, y, z, .55 * scale, .9 * scale, .10);
    panel(parent, 'glass', x, y, z + .054 * face, .36 * scale, .68 * scale, .018);
    panel(parent, 'iron', x, y, z + .069 * face, .044 * scale, .68 * scale, .023);
    panel(parent, 'iron', x, y, z + .069 * face, .37 * scale, .045 * scale, .023);
  }
  const hull = part(cabin, sphere, 'iron', 0, 3.38, 0, 5.05, 1.45, 3.17);
  hull.rotation.y = .013;
  panel(cabin, 'cedar', 0, 4.35, 0, 9.3, .36, 5.95);
  panel(cabin, 'bronze', 0, 4.54, 0, 9.27, .15, 5.95);
  panel(cabin, 'granite', .22, 5.93, 0, 6.82, 2.81, 4.26);
  panel(cabin, 'ash', .22, 7.38, 0, 7.16, .27, 4.62);
  for (const side of [-1, 1]) {
    const z = side * 2.14;
    for (let i = -2; i <= 2; i++) windowBox(cabin, i * 1.04 - .45, 6.07, z, side);
    for (let i = 0; i < 7; i++)
      panel(cabin, i % 3 ? 'ash' : 'bronze', -2.8 + i * .94, 5.01, z + side * .04, .88, .21, .12);
    const float = part(cabin, sphere, 'green', .1, 3.73, side * 3.14, 3.1, .64, .51);
    float.rotation.z = -.07;
    for (let i = -2; i <= 2; i++) {
      const y = 3.73 - .07 * i;
      const band = part(cabin, new T.TorusGeometry(.53, .042, 8, 28), 'bronze',
        .1 + i * .89, y, side * 3.14, 1, 1.11, 1);
      band.rotation.y = Math.PI / 2;
    }
    const gear = new T.Group();
    gear.position.set(.03, 3.76, side * 3.66);
    cabin.add(gear);
    part(gear, new T.TorusGeometry(.55, .082, 8, 36), 'bronze', 0, 0, 0, 1, 1, 1);
    part(gear, sphere, 'copper', 0, 0, 0, .2, .2, .17);
    for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 6;
      const cog = panel(gear, 'bronze', Math.cos(a) * .6, Math.sin(a) * .6, 0, .2, .145, .14);
      cog.rotation.z = a;
    }
    gear.userData.driveGear = side;
  }
  rail(cabin, 0, 4.6, 0, 9.16, 5.83);
  rail(cabin, .22, 7.53, 0, 7.02, 4.49);
  for (const side of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      panel(cabin, 'granite', .2 + 1.0 * i, 7.7, side * 2.20, .53, .47, .31);
    }
  }

  // Octagonal central observatory and two flanking lookout posts.
  const octagon = new T.CylinderGeometry(1, 1, 1, 8);
  part(cabin, octagon, 'granite', -.70, 9.13, 0, 1.77, 3.46, 1.77);
  part(cabin, octagon, 'iron', -.70, 10.57, 0, 1.84, .31, 1.84);
  for (let i = 0; i < 8; i++) {
    const angle = (i + .5) * Math.PI / 4;
    const pane = new T.Group();
    cabin.add(pane);
    pane.position.set(-.70 + 1.65 * Math.sin(angle), 9.74, 1.65 * Math.cos(angle));
    pane.rotation.y = angle;
    windowBox(pane, 0, 0, 0, 1, 1.15);
  }
  part(cabin, roof, 'enamel', -.7, 11.46, 0, 2, 2.02, 2);
  barrel(cabin, 'bronze', -.7, 12.78, 0, .054, .9);
  part(cabin, sphere, 'bronze', -.7, 13.24, 0, .17,.17,.17);
  for (const [x, z] of [[-2.77, 1.33], [2.52, -1.31]]) {
    barrel(cabin, 'ash', x, 8.51, z, .83, 2.25);
    barrel(cabin, 'bronze', x, 9.58, z, .91, .13);
    part(cabin, roof, 'enamel', x, 10.31, z, 1.05, 1.50, 1.05);
  }
  for (const z of [-.99, .99]) {
    barrel(cabin, 'iron', 2.25, 10.73, z, .27, 2.05);
    barrel(cabin, 'copper', 2.25, 11.75, z, .36, .23);
  }

  const rear = new T.Group();
  rear.position.set(3.66, 6.06, 0);
  rear.rotation.y = Math.PI / 2;
  cabin.add(rear);
  panel(rear, 'cedar', 0, -.52, 0, .76, 1.75, .18);
  panel(rear, 'green', 0, -.51, .104, .59, 1.56, .06);
  windowBox(rear, -.9, .06, .035, 1, .82);
  windowBox(rear, .9, .06, .035, 1, .82);
  part(rear, roof, 'rug', 0, .98, .12, 1.38, .68, .58);
  const arboretum = [[1.36, 1.75], [2.38, .99], [-2.68, -1.15], [2.5, 1.56]];
  for (const [x, z] of arboretum) {
    panel(cabin, 'copper', x, 7.62, z, .68, .23, .64);
    barrel(cabin, 'cedar', x, 7.92, z, .064, .59);
    part(cabin, sphere, 'grass', x, 8.18, z, .39,.55,.40);
  }

  const wings = [], rotors = [], liftLimit = 6;
  for (const side of [-1, 1]) {
    const wing = new T.Group();
    wing.position.set(1.16, 4.52, side * 2.97);
    const outline = new T.Shape();
    outline.moveTo(-.86, 0);
    outline.lineTo(1.14, 0);
    outline.lineTo(3.06, side * 3.5);
    outline.lineTo(2.6, side * liftLimit);
    outline.lineTo(.23, side * 4.5);
    outline.lineTo(-.86, 0);
    const skin = new T.ExtrudeGeometry(outline, {depth:.063, bevelEnabled:false});
    skin.rotateX(Math.PI / 2);
    part(wing, skin, 'ivory', 0, 0, 0, 1, 1, 1);
    for (let i = 1; i <= 4; i++) {
      const rib = panel(wing, 'bronze', .65 + i * .31, .069, side * .93 * i, 1.89, .08, .11);
      rib.rotation.y = -side * i * .075;
    }
    cabin.add(wing);
    wings.push({side, wing});

    const prop = new T.Group();
    prop.position.set(5.1, 3.97, side * 1.8);
    cabin.add(prop);
    part(prop, sphere, 'bronze', 0, 0, 0, .24, .28, .29);
    for (let j = 0; j < 3; j++) {
      const a = j * Math.PI * 2 / 3;
      const blade = part(prop, sphere, 'cedar', 0, Math.cos(a) * .62, Math.sin(a) * .62, .065, .64, .18);
      blade.rotation.x = a;
    }
    rotors.push(prop);
  }

  const contacts = [];
  const legs = [[-2.81,-2.13], [-2.81,2.13], [2.81,-2.13], [2.81,2.13]]
    .map(([x,z], index) => {
      const side = Math.sign(z);
      const hip = v(x, 3.46, .82*z);
      const foot = v(x, .19, z + side * .18);
      contacts.push(foot);
      const joint = part(root, sphere, 'bronze', x, 2.1, z, .25, .25, .27);
      const upper = barrel(root, 'iron', 0, 0, 0, .22, 1);
      const lower = barrel(root, 'bronze', 0, 0, 0, .146, 1);
      const pad = part(root, sphere, 'iron', 0, 0, 0, .52, .19, .36);
      return {x, z, side, index, hip, foot, joint, upper, lower, pad};
    });

  const up = v(0,1,0);
  const axis = v(0,0,0);
  function link(mesh, a, b) {
    axis.subVectors(b, a);
    mesh.position.copy(a).lerp(b, .5);
    mesh.scale.y = axis.length();
    mesh.quaternion.setFromUnitVectors(up, axis.normalize());
  }
  const illumination = new T.HemisphereLight(0xc9dcff, 0xb09368, .4);
  const flood = new T.DirectionalLight(0x8cb8f8, .22);
  flood.position.set(-4,6,4);
  scene.add(illumination, flood);

  function update(seconds, flight, alt, _viewportHeight, move) {
    const {x: day, y: dusk, z: night} = timeOfDay;
    root.position.y = alt;
    cabin.rotation.z = .024 * Math.sin(move.step * 1.9) * (1 - flight)
      + flight * .045 * Math.min(1, move.speed / 8);
    cabin.rotation.x = -.19 * flight * move.turn;
    const stride = Math.min(1, Math.abs(move.speed) / 2 + Math.abs(move.turn));
    for (const leg of legs) {
      const {index, side, x, z, hip, foot, joint, upper, lower, pad} = leg;
      const phase = 2 * move.step + Math.PI * ((index === 0 || index === 3) ? 0 : 1);
      const step = Math.cos(phase) * .47 * stride;
      const lift = Math.max(0, Math.sin(phase)) * .48 * stride;
      const fx = x + step * (1 - flight) + .92 * flight;
      const fz = z + side * (.4 - .73 * flight);
      const ground = move.feet(fx, fz);
      foot.set(fx, (ground + .19 + lift) * (1 - flight) + 2.61 * flight, fz);
      joint.position.set(x + .79 + .23 * flight,
        (hip.y + foot.y)*.51 + .23*flight, z + .27 * side);
      const anchor = hip.clone().applyEuler(cabin.rotation);
      link(upper, anchor, joint.position);
      link(lower, joint.position, foot);
      pad.position.copy(foot);
      pad.rotation.z = -flight * .72;
    }
    for (const {side, wing} of wings) {
      wing.rotation.x = side * ((1-flight) * 1.18 + .086 * Math.sin(seconds * 4) * flight);
      wing.rotation.y = side * (1 - flight) * .13;
    }
    for (const prop of rotors) prop.rotation.x += .019 + .33 * flight;
    for (const gear of cabin.children.filter(node => node.userData.driveGear)) {
      gear.rotation.z = gear.userData.driveGear * (seconds * .41 + move.step * .7);
    }
    palette.glass.emissiveIntensity = .4 * day + .67 * dusk + 1.46 * night;
    illumination.intensity = .1 * day + .31 * dusk + .87 * night;
    flood.intensity = .12 * day + .24 * dusk + .75 * night;
  }
  return {root, draws, contacts, update};
};
