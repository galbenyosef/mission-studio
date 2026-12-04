// ============================================================================
// Three upper stages drawn by hand over their plain geometry (src/vehicles.js, look).
// The SLS's Interim Cryogenic Propulsion Stage and the Long March 5's second stage are built the same way (NASA's ICPS
// reference page; Spaceflight101 on the CZ-5): a wide hydrogen tank on top, a narrower oxygen tank hung under it on a
// truss, the engines under that. On the rocket only the outside shows, so the stacked stage keeps its plain shell; flying
// free, the shell gives way to the two tanks, the truss between them, the equipment shelf and its bottles. The Falcon's
// second stage is one white tank with its engine section under a blanket.
// Sizes inside the published length and diameter are estimated, and so are the colours of the insulation. No emblems.
// ============================================================================
function upperFoamMat(key, base, speck) {
  return lnMat('up-' + key, () => {
    const t = skinTex(1024, 1024, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      lnSeed = 71; for (let i = 0; i < 4200; i++) { g.fillStyle = lnRnd() > 0.5 ? 'rgba(255,245,225,0.10)' : speck; g.fillRect(lnRnd() * w, lnRnd() * h, 2 + lnRnd() * 6, 2 + lnRnd() * 6); }
      g.fillStyle = 'rgba(40,30,15,0.2)'; for (let x = 0; x < w; x += w / 10) g.fillRect(x, 0, 2, h); for (const v of [0.3, 0.6]) g.fillRect(0, v * h, w, 3);
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.05 });
  });
}
// P: h2 — the share of the stage's length the hydrogen tank takes; rO — the oxygen tank's radius; foam, tank — materials
function cryoUpperLook(g, st, opts, P) {
  if (opts && opts.stacked) return;
  const L = st.geom[0][0], R = st.geom[0][1], shell = g.children[0]; if (shell && shell.isMesh) shell.visible = false;
  const dk = mat('#3a3d42', 'metal'), al = mat('#c4c8cc', 'metal'), y1 = L * (1 - P.h2), dH = R * 0.42, pts = [];
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push([R * Math.sin(a), y1 + dH * (1 - Math.cos(a))]); } // the aft dome
  pts.push([R, L - 0.9]); g.add(lathe(pts, P.foam, 56));
  const fwd = cyl(R, R, 0.9, mat('#e9e7e1', 'paint'), 56, true); fwd.position.y = L - 0.9; g.add(fwd); // the forward skirt the payload's adapter stands on
  const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 56), dk); cap.rotation.x = -Math.PI / 2; cap.position.y = L - 0.02; g.add(cap);
  const rO = P.rO, yO = Math.max(rO * 0.8 + 0.9, y1 - rO * 0.8 - 1.0), ox = new THREE.Mesh(new THREE.SphereGeometry(rO, 40, 24), P.tank); ox.scale.y = 0.8; ox.position.y = yO; g.add(ox); // the oxygen tank
  const ring = new THREE.Mesh(new THREE.TorusGeometry(rO + 0.04, 0.07, 8, 48), al); ring.rotation.x = Math.PI / 2; ring.position.y = yO; g.add(ring);
  const yT = y1 + dH * 0.45, rT = R * Math.sin(Math.acos(1 - 0.45)); // where the truss meets the hydrogen tank's dome
  for (let k = 0; k < 12; k++) { const a0 = k * TAU / 12, a1 = a0 + (k % 2 ? -1 : 1) * TAU / 24; g.add(lmRodA([Math.cos(a0) * rT, yT, Math.sin(a0) * rT], [Math.cos(a1) * (rO + 0.05), yO + 0.05, Math.sin(a1) * (rO + 0.05)], 0.05, al)); }
  const shelf = new THREE.Mesh(new THREE.TorusGeometry(rO * 0.92, 0.09, 8, 40), dk); shelf.rotation.x = Math.PI / 2; shelf.position.y = yO - rO * 0.45; g.add(shelf); // the equipment shelf under the tank
  for (let k = 0; k < (P.bottles || 4); k++) { const a = k * TAU / (P.bottles || 4) + 0.5, b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), k % 2 ? mat('#b9892f', 'foil') : mat('#d9dcdf', 'metal')); b.position.set(Math.cos(a) * (rO + 0.42), yO - rO * 0.4, Math.sin(a) * (rO + 0.42)); g.add(b); }
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.2, p = box(0.4, 0.3, 0.5, dk); p.position.set(Math.cos(a) * rO * 0.95, yO - rO * 0.62, Math.sin(a) * rO * 0.95); p.rotation.y = -a; g.add(p); }
  const yB = yO - rO * 0.8, thr = cyl(P.eng || 0.45, rO * 0.5, yB, dk, 24, true); g.add(thr); // the thrust structure down to the engines
}
Object.assign(STAGE_LOOK, {
  icps(g, st, opts) { cryoUpperLook(g, st, opts, { h2: 0.5, rO: 1.6, bottles: 6, foam: upperFoamMat('icps', '#c58a4c', 'rgba(110,60,20,0.10)'), tank: mat('#d7d9dc', 'metal'), eng: 0.5 }); },
  lm5Upper(g, st, opts) {
    if (opts && opts.stacked) { const m = g.children[0]; if (m && m.isMesh) m.material = atlasVWhiteMat('lm5s2', [0.25, 0.5, 0.75]); return; }
    cryoUpperLook(g, st, opts, { h2: 0.52, rO: 1.7, bottles: 4, foam: upperFoamMat('lm5', '#ddd8c4', 'rgba(120,110,80,0.09)'), tank: mat('#cfd2d6', 'metal'), eng: 0.9 });
  },
  falconUpper(g, st) {
    const tank = g.children[0]; if (tank && tank.isMesh) tank.material = atlasVWhiteMat('f9s2', [0.2, 0.45, 0.7, 0.93], (c, w, h) => { c.fillStyle = '#1c1d20'; c.fillRect(0, 0.955 * h, w, 0.045 * h); c.fillStyle = '#2a2b2e'; c.fillRect(0, 0, w, 0.03 * h); c.fillStyle = 'rgba(90,92,96,0.5)'; c.fillRect(0.495 * w, 0.03 * h, 0.012 * w, 0.92 * h); }); // the black ring where the interstage held it, the adapter's ring on top, the raceway
    const r = st.geom[0][1], dk = mat('#2c2d31', 'dark');
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.97, 40, 12, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#b7b3a6', 'fabric')); dome.scale.y = 0.4; dome.position.y = 0.02; g.add(dome); // the engine section under its blanket
    for (const a of [0.6, 0.6 + Math.PI]) { const p = box(0.3, 0.34, 0.4, dk); p.position.set(Math.cos(a) * (r + 0.08), 0.5, Math.sin(a) * (r + 0.08)); p.rotation.y = -a; g.add(p); } // the nitrogen thruster pods
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 1.2, b = cyl(0.2, 0.2, 0.9, dk, 14); b.position.set(Math.cos(a) * r * 0.6, -r * 0.33 - 0.3, Math.sin(a) * r * 0.6); g.add(b); } // pressure vessels by the engine
  },
});
