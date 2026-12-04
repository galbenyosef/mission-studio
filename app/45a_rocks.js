// ============================================================================
// Stones on the ground round a craft standing on the Moon or Mars: a field that is the same wherever it is looked at
// (each 2.5 m cell of ground east and north of the landing site holds the stones its own number gives it), drawn for
// the cells within 40 m of the craft, each stone with its shadow on the ground. A rover's route is kept clear of the
// stones it could not drive over, and no stone lies under a lander.
// ============================================================================
const ROCKS = { key: '', sunKey: '', group: null, mesh: null, sh: null, list: [] };
const ROCK_CELL = 2.5, ROCK_HALF = 16;
const ROCK_LOOK = { moon: { n: 0.5, col: '#77736d', big: 0.22 }, mars: { n: 1.25, col: '#4f3327', big: 0.3 } };
function rockRnd(ix, iy, k) { let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(k + 1, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function rockGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, seen = new Map();
  for (let i = 0; i < p.count; i++) { // (the same push for the copies of a corner, so the stone stays closed)
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join(','); if (!seen.has(k)) seen.set(k, 0.72 + 0.5 * rockRnd(seen.size, 7, 3));
    const f = seen.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.62, p.getZ(i) * f);
  }
  g.computeVertexNormals(); return g;
}
const GLSL_ROCKSH_F = `
#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uK; varying vec2 vUv;
void main(){
  #include <logdepthbuf_fragment>
  float a = (1.0 - smoothstep(0.35, 1.0, length(vUv * 2.0 - 1.0))) * uK; if (a < 0.01) discard;
  gl_FragColor = vec4(0.0, 0.0, 0.0, a);
}`;
const GLSL_ROCKSH_V = `
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
#include <logdepthbuf_vertex>
}`;
function disposeRocks() {
  if (ROCKS.group) { R.scene.remove(ROCKS.group); ROCKS.mesh.geometry.dispose(); ROCKS.mesh.material.dispose(); ROCKS.sh.geometry.dispose(); ROCKS.sh.material.dispose(); }
  ROCKS.group = ROCKS.mesh = ROCKS.sh = null; ROCKS.key = ROCKS.sunKey = ''; ROCKS.list = [];
}
const _rkM = new THREE.Matrix4(), _rkQ = new THREE.Quaternion(), _rkP = new THREE.Vector3(), _rkS = new THREE.Vector3(), _rkE = new THREE.Euler(), _rkC = new THREE.Color();
// the stones of the cells round (ce, cn), metres east and north of the site
function rockList(body, ce, cn, md, keep) {
  const L = ROCK_LOOK[body], out = [], T = md.trav && md.trav.body === body ? md.trav : null, R0 = ROCK_HALF * ROCK_CELL;
  const cx = Math.round(ce / ROCK_CELL), cy = Math.round(cn / ROCK_CELL);
  for (let iy = cy - ROCK_HALF; iy <= cy + ROCK_HALF; iy++) for (let ix = cx - ROCK_HALF; ix <= cx + ROCK_HALF; ix++) {
    const n = Math.floor(L.n * (0.3 + 1.4 * rockRnd(ix >> 3, iy >> 3, 9)) + rockRnd(ix, iy, 0)); // (patchy: more in some places than others)
    for (let k = 0; k < n; k++) {
      const e = (ix + rockRnd(ix, iy, 10 + 4 * k)) * ROCK_CELL, nn = (iy + rockRnd(ix, iy, 11 + 4 * k)) * ROCK_CELL;
      let s = 0.025 + L.big * Math.pow(rockRnd(ix, iy, 12 + 4 * k), 5);
      const d = Math.hypot(e - ce, nn - cn); if (d > R0) continue; s *= 1 - smoothstep((d / R0 - 0.75) / 0.25);
      if (keep.some(q => Math.hypot(e - q[0], nn - q[1]) < q[2] + s)) continue;
      if (T && s > 0.07) { // a rover's wheels pass over a stone the size of a fist; anything larger is off its route
        let near = false;
        for (const m of T.moves) { if (m.kind === 'turn') continue; const ux = Math.sin(m.h0) * m.sgn, uy = Math.cos(m.h0) * m.sgn, a = clamp((e - m.e) * ux + (nn - m.n) * uy, 0, m.d); if (Math.hypot(e - m.e - ux * a, nn - m.n - uy * a) < 1.9 + s) { near = true; break; } }
        if (near) continue;
      }
      out.push({ e: e - ce, n: nn - cn, s, r: rockRnd(ix, iy, 13 + 4 * k) });
    }
  }
  return out;
}
function updateRocks(t) {
  const md = MV.md; let c = null, best = 0.5;
  for (const q of MV.crafts) { const s = q.s; if (!s || !s.surface || s.pad || !ROCK_LOOK[s.ref] || !q.node.visible) continue; const d = camDistTo(q.node.position); if (d < best) { best = d; c = q; } }
  if (!md || !c) { if (ROCKS.group) ROCKS.group.visible = false; return; }
  const body = c.s.ref, b = R.bodies[body], Rm = b.R * 1000, dC = vunit(eclToMesh(body, c.s.r, t));
  let ci = null, cd = -2; for (const q of MV.capInfo) { if (q.body !== body) continue; const C = meshDir(q.lat, q.lon), d = vdot(C, dC); if (d > cd) { cd = d; ci = q; } }
  if (!ci) { if (ROCKS.group) ROCKS.group.visible = false; return; }
  const C = meshDir(ci.lat, ci.lon), { E, N } = meshEN(ci.lat, ci.lon), en = d => [vdot(vsub(d, C), E) * Rm, vdot(vsub(d, C), N) * Rm];
  const [pe, pn] = en(dC), ce = Math.round(pe / 10) * 10, cn = Math.round(pn / 10) * 10, key = body + ':' + ci.lat + ':' + ci.lon + ':' + ce + ':' + cn;
  if (!ROCKS.group) {
    const L = ROCK_LOOK[body], MAXN = 2600;
    ROCKS.mesh = new THREE.InstancedMesh(rockGeometry(), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, flatShading: true }), MAXN);
    const sg = new THREE.PlaneGeometry(2, 2); sg.rotateX(-Math.PI / 2);
    ROCKS.sh = new THREE.InstancedMesh(sg, new THREE.ShaderMaterial({ vertexShader: GLSL_ROCKSH_V, fragmentShader: GLSL_ROCKSH_F, uniforms: { uK: { value: 0.7 } }, transparent: true, depthWrite: false }), MAXN);
    ROCKS.sh.renderOrder = 2; ROCKS.mesh.frustumCulled = ROCKS.sh.frustumCulled = false;
    ROCKS.group = new THREE.Group(); ROCKS.group.add(ROCKS.sh, ROCKS.mesh); R.scene.add(ROCKS.group); ROCKS.body = body;
  }
  const G = ROCKS.group;
  if (key !== ROCKS.key) {
    ROCKS.key = key; ROCKS.sunKey = '';
    const keep = []; for (const q of MV.crafts) { const s = q.s; if (!s || !s.surface || s.ref !== body || !q.cur) continue; const bb = q.cur.userData.bbox || { w: 3, d: 3 }, [qe, qn] = en(vunit(eclToMesh(body, s.r, t))); keep.push([qe, qn, 0.62 * Math.max(bb.w, bb.d) + 0.3]); }
    keep.push([0, 0, 1.5]);
    const list = ROCKS.list = rockList(body, ce, cn, md, keep).slice(0, 2600), L = ROCK_LOOK[body];
    ROCKS.mesh.count = ROCKS.sh.count = list.length;
    list.forEach((q, i) => { // local axes: x west, y up, z north (basisQuat below)
      _rkE.set((q.r - 0.5) * 0.7, q.r * 40, (q.r * 7 % 1 - 0.5) * 0.7); _rkQ.setFromEuler(_rkE);
      _rkS.set(q.s * (0.8 + 0.5 * (q.r * 3 % 1)), q.s * (0.7 + 0.5 * (q.r * 5 % 1)), q.s); _rkP.set(-q.e, q.s * 0.12, q.n);
      ROCKS.mesh.setMatrixAt(i, _rkM.compose(_rkP, _rkQ, _rkS));
      _rkC.set(L.col).multiplyScalar(0.75 + 0.5 * (q.r * 11 % 1)); ROCKS.mesh.setColorAt(i, _rkC);
    });
    ROCKS.mesh.instanceMatrix.needsUpdate = true; if (ROCKS.mesh.instanceColor) ROCKS.mesh.instanceColor.needsUpdate = true;
    ROCKS.ce = ce; ROCKS.cn = cn; ROCKS.E = E; ROCKS.N = N; ROCKS.C = C;
  }
  // where the field's middle is on the drawn ground, and which way that ground faces (three points of it)
  const at = (e, n) => { const d = vunit(vadd(C, vadd(vscale(E, e / Rm), vscale(N, n / Rm)))), h = capHitLocal(body, d); return h || d; };
  const p0 = at(ROCKS.ce, ROCKS.cn), p1 = at(ROCKS.ce + 25, ROCKS.cn), p2 = at(ROCKS.ce, ROCKS.cn + 25);
  let nrm = vunit(vcross(vsub(p1, p0), vsub(p2, p0))); if (vdot(nrm, p0) < 0) nrm = vscale(nrm, -1);
  const up = meshToEcl(body, nrm, t), north = meshToEcl(body, N, t), P = vadd(helio(body, t).r, vscale(meshToEcl(body, p0, t), b.R)), O = R.O;
  G.position.set(P[0] - O[0], P[1] - O[1], P[2] - O[2]); basisQuat(up, north, G.quaternion); G.scale.setScalar(0.001); G.visible = true;
  // the shadows, laid along the ground away from the Sun (again when it has moved a degree or two)
  const sunD = vunit(vscale(P, -1)), el = vdot(sunD, up), east = vcross(north, up), az = Math.atan2(vdot(sunD, east), vdot(sunD, north)), sk = Math.round(el * 40) + ':' + Math.round(az * 30);
  if (sk !== ROCKS.sunKey) {
    ROCKS.sunKey = sk; const on = el > 0.03, cot = on ? Math.min(1 / Math.tan(Math.asin(clamp(el, 0, 1))), 7) : 0;
    _rkQ.setFromAxisAngle(_rkP.set(0, 1, 0), Math.atan2(Math.sin(az), -Math.cos(az))); // the quad's long side along the Sun's direction on the ground
    const ax = Math.sin(az), an = Math.cos(az); // (that direction: east, north)
    ROCKS.list.forEach((q, i) => {
      const len = q.s * 0.75 * cot, half = q.s * 0.85 + len / 2;
      _rkP.set(-(q.e - ax * len / 2), 0.012, q.n - an * len / 2); _rkS.set(q.s * 1.15, 1, half);
      ROCKS.sh.setMatrixAt(i, _rkM.compose(_rkP, _rkQ, _rkS));
    });
    ROCKS.sh.instanceMatrix.needsUpdate = true; ROCKS.sh.material.uniforms.uK.value = on ? clamp(el * 5, 0, 1) * (body === 'moon' ? 0.92 : 0.7) : 0; ROCKS.sh.visible = on;
  }
}
