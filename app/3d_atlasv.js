// ============================================================================
// Atlas V 541 drawn by hand over its stages' plain geometry (src/vehicles.js, look), as it launched Mars 2020: the
// Common Core Booster's bronze-anodised tank with its ring seams, the liquid-oxygen feed line down the kerosene tank and
// the cable raceway, the dark aft skirt round the RD-180, and at its top the white boat-tail that flares out to the 5-m
// fairing and stays with the core; the four solid boosters, white, their noses cut on a slant toward the core; the
// Centaur inside the fairing, its steel tank under pale foam between bare steel rings, with the aft bulkhead's blanket
// and the helium and hydrazine bottles round the RL10; the fairing's white panels and its split line. Shapes are from
// published dimensions; the finish is read off photographs and is approximate. No emblems or lettering.
// ============================================================================
function atlasVCoreMat() {
  return lnMat('av-ccb', () => {
    const t = skinTex(1024, 4096, (g, w, h) => {
      g.fillStyle = '#b26f3f'; g.fillRect(0, 0, w, h);
      lnSeed = 31; for (let i = 0; i < 2600; i++) { g.fillStyle = lnRnd() > 0.5 ? 'rgba(255,205,150,0.07)' : 'rgba(70,35,10,0.07)'; g.fillRect(lnRnd() * w, lnRnd() * h, 2 + lnRnd() * 5, 30 + lnRnd() * 200); } // the anodised sheet's streaks, along the tank
      g.fillStyle = 'rgba(60,30,10,0.08)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 1); // a hint of the isogrid's panels
      g.fillStyle = 'rgba(50,25,8,0.4)'; for (const v of [0.075, 0.2, 0.33, 0.46, 0.585, 0.63, 0.75, 0.87, 0.955]) g.fillRect(0, v * h, w, 5); // ring frames and weld seams
      g.fillStyle = '#9a9da1'; g.fillRect(0, 0.595 * h, w, 0.03 * h); // the intertank band between the oxygen tank (above) and the kerosene
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.55 });
  });
}
function atlasVWhiteMat(key, seams, extra) {
  return lnMat('av-' + key, () => {
    const t = skinTex(512, 2048, (g, w, h) => {
      g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h);
      lnSeed = 41; for (let i = 0; i < 500; i++) { g.fillStyle = lnRnd() > 0.5 ? 'rgba(255,255,255,0.3)' : 'rgba(110,108,100,0.05)'; g.fillRect(lnRnd() * w, lnRnd() * h, 2 + lnRnd() * 5, 10 + lnRnd() * 90); }
      g.fillStyle = 'rgba(0,0,0,0.13)'; for (const v of seams) g.fillRect(0, v * h, w, 3);
      if (extra) extra(g, w, h);
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.05 });
  });
}
function atlasVFoamMat() {
  return lnMat('av-foam', () => {
    const t = skinTex(1024, 2048, (g, w, h) => {
      g.fillStyle = '#d6cfb9'; g.fillRect(0, 0, w, h);
      lnSeed = 53; for (let i = 0; i < 5000; i++) { g.fillStyle = lnRnd() > 0.5 ? 'rgba(255,250,235,0.12)' : 'rgba(120,105,75,0.09)'; g.fillRect(lnRnd() * w, lnRnd() * h, 2 + lnRnd() * 5, 2 + lnRnd() * 5); } // the foam's mottle
      g.fillStyle = 'rgba(90,80,60,0.25)'; for (let x = 0; x < w; x += w / 8) g.fillRect(x, 0.1 * h, 2, 0.74 * h); for (const v of [0.35, 0.6]) g.fillRect(0, v * h, w, 3); // the foam panels' joints
      const steel = (v0, v1) => { const gr = g.createLinearGradient(0, v0 * h, 0, v1 * h); gr.addColorStop(0, '#aeb3b9'); gr.addColorStop(0.5, '#d4d8dc'); gr.addColorStop(1, '#a4a9af'); g.fillStyle = gr; g.fillRect(0, v0 * h, w, (v1 - v0) * h); };
      steel(0, 0.1); steel(0.84, 1); // the bare steel of the forward adapter ring and the aft ring
      g.fillStyle = 'rgba(40,42,46,0.5)'; g.fillRect(0, 0.1 * h - 2, w, 4); g.fillRect(0, 0.84 * h - 2, w, 4);
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.15 });
  });
}
Object.assign(STAGE_LOOK, {
  atlasVCore(g, st) {
    const tank = g.children[0]; if (tank && tank.isMesh) tank.material = atlasVCoreMat();
    const r = st.geom[0][1], L = st.geom[0][0], dk = mat('#4c4f54', 'metal'), br = mat('#a56a3e', 'metal');
    const skirt = cyl(r + 0.02, r + 0.02, 1.7, dk, 48, true); g.add(skirt); // the aft transition skirt round the engine
    const shield = new THREE.Mesh(new THREE.CircleGeometry(r * 0.99, 48), mat('#2a2b2e', 'dark')); shield.rotation.x = Math.PI / 2; shield.position.y = 0.04; g.add(shield);
    const yInt = L * (1 - 0.61); // the intertank: the oxygen feed line comes out of it and runs down the kerosene tank to the engine
    const line = cyl(0.21, 0.21, yInt - 1.2, mat('#c9ccd0', 'metal'), 16); line.position.set(r + 0.2, 1.2, 0); g.add(line);
    for (let y = 2.5; y < yInt; y += 2.6) { const b = box(0.3, 0.14, 0.5, dk); b.position.set(r + 0.08, y, 0); g.add(b); }
    const race = box(0.16, L - 3.4, 0.42, br); race.position.set(-(r + 0.06), 1.7, 0); g.add(race); // the cable raceway, on the far side
    for (const a of [0.9, -0.9]) { const p = box(0.5, 2.2, 0.9, dk); p.position.set(Math.cos(a + Math.PI) * (r + 0.05), 0.4, Math.sin(a + Math.PI) * (r + 0.05)); p.rotation.y = -a - Math.PI; g.add(p); } // equipment pods above the skirt
    const pf = LAUNCHERS.atlasV541.payloadFairing, bt = cyl(r, pf.r, 1.9, atlasVWhiteMat('boat', [0.5]), 48, true); bt.material.side = THREE.DoubleSide; bt.position.y = L - 2.4; g.add(bt); // the boat-tail up to the 5-m fairing
  },
  atlasVSRB(g, st, opts) {
    const body = g.children[0]; if (body && body.isMesh) body.material = atlasVWhiteMat('srb', [0.24, 0.48, 0.72], (c, w, h) => { c.fillStyle = '#3a3c40'; c.fillRect(0, 0.015 * h, w, 0.02 * h); });
    const r = st.geom[0][1], L = st.geom[0][0], a = (opts && opts.az != null ? opts.az : 0) + Math.PI;
    const cone = g.children[1]; if (cone && cone.isMesh) { cone.visible = false; const nose = slantNose(r, st.geom[1][0], 0.55, a, mat('#eceae4', 'paint')); nose.position.y = L; g.add(nose); }
    const skirt = cyl(r + 0.02, r + 0.09, 1.1, mat('#8d9094', 'metal'), 32, true); g.add(skirt);
    if (opts && opts.az != null) for (const y of [1.6, L - 1.2]) { const f = box(0.5, 0.5, 0.36, mat('#6e7175', 'metal')); f.position.set(Math.cos(a) * (r + 0.1), y, Math.sin(a) * (r + 0.1)); f.rotation.y = -a; g.add(f); } // the thrust and stabilising fittings on the core's side
  },
  atlasVCentaur(g, st) {
    const tank = g.children[0]; if (tank && tank.isMesh) tank.material = atlasVFoamMat();
    const r = st.geom[0][1], foil = mat('#b9892f', 'foil'), dk = mat('#3a3d42', 'metal');
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.985, 40, 12, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#c8c2b0', 'fabric')); dome.scale.y = 0.42; dome.position.y = 0.02; g.add(dome); // the aft bulkhead under its blanket
    const beam = cyl(0.55, 0.3, 0.7, dk, 16); beam.position.y = -r * 0.42 - 0.62; g.add(beam); // the thrust structure the RL10 hangs from
    for (const [a, rr] of [[0.6, 0.34], [2.5, 0.34], [3.9, 0.28], [5.4, 0.24]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(rr, 20, 14), a > 3 ? mat('#d9dcdf', 'metal') : foil); b.position.set(Math.cos(a) * r * 0.62, -r * 0.33, Math.sin(a) * r * 0.62); g.add(b); } // helium and hydrazine bottles
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, p = box(0.22, 0.3, 0.3, dk); p.position.set(Math.cos(a) * (r + 0.05), 0.25, Math.sin(a) * (r + 0.05)); p.rotation.y = -a; g.add(p); } // the attitude-control jets round the aft ring
  },
});
// a payload fairing's finish (src/vehicles.js, payloadFairing.look): called with the plain ogive
const FAIRING_LOOK = {
  atlasV5m(f) {
    f.material = atlasVWhiteMat('plf', [0.18, 0.4, 0.62, 0.84], (g, w, h) => {
      g.fillStyle = 'rgba(0,0,0,0.22)'; for (const u of [0, 0.5]) g.fillRect(u * w, 0, 3, h); // the split line between the halves
      g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2; for (const [u, v] of [[0.2, 0.7], [0.7, 0.55], [0.35, 0.86]]) g.strokeRect(u * w, v * h, 0.05 * w, 0.03 * h); // access doors
      g.fillStyle = '#d8d6cf'; g.fillRect(0, 0.965 * h, w, 0.035 * h);
    });
  },
};
