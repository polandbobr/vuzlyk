// Моделі розділів і портрети персонажа. Один WebGL-рендерер малює у звичайні 2D-полотна.
window.Models = (() => {
  const T = window.THREE;
  if (!T) return null;
  let gl;
  try { gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return null; }
  const MAX = 760, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gl.setPixelRatio(1); gl.setSize(MAX, MAX, false); gl.setClearColor(0, 0);
  gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMappingExposure = 1.15; gl.setScissorTest(true);

  const C = h => new T.Color(h).convertSRGBToLinear();
  const mats = {};
  const mat = (h, o = {}) => {
    const k = h + JSON.stringify(o);
    return mats[k] ||= new T.MeshPhysicalMaterial({ color: C(h), roughness: .38, clearcoat: .55, clearcoatRoughness: .25, envMapIntensity: .75, ...o });
  };
  const metal = h => mat(h, { metalness: .38, roughness: .24 });
  const glass = h => mat(h, { transparent: true, opacity: .38, roughness: .05, clearcoat: 1 });

  // Студійне світло для відблисків
  const envScene = new T.Scene();
  envScene.background = C('#d9d6cf');
  [[0, 6, 2, 7, .2, 7, 5], [-6, 2, 3, .2, 5, 5, 2.4], [6, 1, 2, .2, 4, 4, 1.3], [0, -6, 0, 9, .2, 9, .25]].forEach(([x, y, z, w, h, d, i]) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(i, i, i) }));
    m.position.set(x, y, z); envScene.add(m);
  });
  const pm = new T.PMREMGenerator(gl);
  gl.setScissorTest(false);
  const env = pm.fromScene(envScene, .04).texture;
  gl.setScissorTest(true);

  const es2 = new T.Scene(); es2.background = new T.Color(.05, .07, .12); [[-4, 4, 3, 5, 5, 6, 1, .94, .86], [4, 2, -1, 3, 4, 5, .4, .65, 1], [0, 6, 0, 7, 7, 1.4, 1, 1, 1]].forEach(([x, y, z, w, h, i, r, g, b]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i * r, i * g, i * b), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es2.add(m); });
  gl.setScissorTest(false); const env2 = pm.fromScene(es2, .03).texture; gl.setScissorTest(true);
  const stage = () => {
    const s = new T.Scene(); s.environment = env;
    s.add(new T.HemisphereLight(0xffffff, 0x3a7f95, .35));
    const k = new T.DirectionalLight(0xfff3dd, 1.15); k.position.set(-3, 5, 5); s.add(k);
    const r = new T.DirectionalLight(0x8fe8ff, .3); r.position.set(4, 2, -4); s.add(r);
    return s;
  };

  // Примітиви
  const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };
  const rbox = (w, h, d, r = .12) => {
    const b = Math.min(r, d / 2 - .001), W = w / 2 - b, H = h / 2 - b, q = Math.min(r, W, H), s = new T.Shape();
    s.moveTo(-W + q, -H); s.lineTo(W - q, -H); s.quadraticCurveTo(W, -H, W, -H + q); s.lineTo(W, H - q); s.quadraticCurveTo(W, H, W - q, H);
    s.lineTo(-W + q, H); s.quadraticCurveTo(-W, H, -W, H - q); s.lineTo(-W, -H + q); s.quadraticCurveTo(-W, -H, -W + q, -H);
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(d - 2 * b, .001), bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 8 });
    g.center(); return g;
  };
  const cyl = (a, b, h, n = 40) => new T.CylinderGeometry(a, b, h, n);
  const sph = r => new T.SphereGeometry(r, 36, 26);
  const tor = (r, t, a = Math.PI * 2) => new T.TorusGeometry(r, t, 16, 48, a);
  const tube = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 48, r, 12);
  const caps = (r, l) => new T.CapsuleGeometry(r, l, 8, 20);
  const P = { coral: '#ff6a45', sun: '#ffc933', teal: '#17b3b8', blue: '#2f7bea', navy: '#3a63b8', white: '#fbfaf5', red: '#ee3f4d', green: '#35c078', pink: '#ff9db0', wood: '#b5713e', grey: '#9fb4bf', dark: '#1a2440' };
  const coin = (g, x, y, z, r = .42, c = P.sun, rx = 0, ry = 0, rz = 0) => {
    const k = new T.Group();
    add(k, cyl(r, r, .16), metal(c), 0, 0, 0, Math.PI / 2);
    add(k, tor(r * .82, .035), metal('#fff0b0'), 0, 0, .08);
    add(k, rbox(r * .5, r * .5, .06, .03), metal('#fff0b0'), 0, 0, .09, 0, 0, Math.PI / 4);
    k.position.set(x, y, z); k.rotation.set(rx, ry, rz); g.add(k); return k;
  };

  // Моделі розділів
  const M = {
    cards(g) { [['#3f7fe0', -.42, .28], ['#ffd22e', -.10, .10], ['#fbfaf5', .26, -.10]].forEach(([c, x, r], i) => add(g, rbox(1.25, 1.7, .10, .07), c, x, 0, i * .16, 0, 0, r)); add(g, rbox(.72, .12, .05, .02), '#3f7fe0', .22, .42, .40, 0, 0, -.10); add(g, rbox(.88, .08, .05, .02), P.grey, .26, .10, .40, 0, 0, -.10); add(g, rbox(.66, .08, .05, .02), P.grey, .16, -.12, .40, 0, 0, -.10); },
    books(g) { [['#ee3f4d', -.62, 1.9], ['#3f7fe0', -.12, 1.6], ['#ffc933', .36, 2.05]].forEach(([c, x, h]) => { add(g, rbox(.42, h, 1.2, .06), c, x, h / 2 - 1.05, 0); add(g, rbox(.30, .07, .04, .01), P.white, x, h - 1.4, .60); add(g, rbox(.30, .22, .04, .01), P.white, x, h - 1.75, .60); }); add(g, rbox(.40, 1.7, 1.15, .06), '#35c078', .95, -.22, 0, 0, 0, .24); },
    badge(g) { const s = new T.Shape(); s.moveTo(0, 1.1); s.quadraticCurveTo(.5, .82, .95, .82); s.quadraticCurveTo(1, -.5, 0, -1.15); s.quadraticCurveTo(-1, -.5, -.95, .82); s.quadraticCurveTo(-.5, .82, 0, 1.1); const e = new T.ExtrudeGeometry(s, { depth: .18, bevelSize: .09, bevelThickness: .09, bevelSegments: 5, curveSegments: 20 }); e.translate(0, 0, -.1); add(g, e, metal(P.sun)); const d = '#14265a'; [[0, .36], [-.42, -.28], [.42, -.28]].forEach(([x, y]) => add(g, sph(.17), d, x, y, .22)); add(g, tube([[-.42, -.28, .22], [0, .36, .22], [.42, -.28, .22]], .055), d); },
    room(g) { add(g, rbox(2.2, 1.35, .16, .10), P.navy, 0, .35, 0); add(g, rbox(1.95, 1.10, .04, .05), mat('#4fc4ff', { roughness: .1 }), 0, .35, .09); add(g, rbox(.22, .45, .14, .04), P.grey, 0, -.55, 0); add(g, rbox(.95, .10, .55, .05), P.grey, 0, -.82, .05); add(g, new T.ConeGeometry(.26, .42, 3), P.sun, .03, .35, .16, 0, 0, -Math.PI / 2); },
    blocks(g) {
      [[-.95, -.45, P.teal], [0, .1, P.sun], [.95, .65, P.coral]].forEach(([x, y, c]) => {
        add(g, rbox(.78, .78, .78, .12), c, x, y, 0, .2, .5, 0);
      });
      [[-.48, -.18], [.48, .37]].forEach(([x, y]) => { add(g, tor(.17, .055), metal(P.grey), x - .06, y, .3, 0, .4, .5); add(g, tor(.17, .055), metal(P.grey), x + .1, y + .08, .3, 1.2, .4, .5); });
    },
    transfer(g) {
      coin(g, -.85, -.5, 0, .5, P.sun, 0, .5); coin(g, .85, .5, 0, .5, '#7fd8e8', 0, .5);
      const arrow = (x, y, r, c) => { const a = new T.Group(); add(a, tor(.62, .1, Math.PI * .62), c, 0, 0, 0); add(a, new T.ConeGeometry(.24, .42, 24), c, .62, -.12, 0, 0, 0, Math.PI); a.position.set(x, y, 0); a.rotation.z = r; g.add(a); };
      arrow(-.12, .3, 0, P.coral); arrow(.12, -.3, Math.PI, P.coral);
    },
    wallet(g) {
      add(g, rbox(1.1, .7, .06, .06), P.green, .1, .42, -.12, 0, 0, .12); add(g, rbox(1.1, .7, .06, .06), P.sun, -.1, .38, -.02, 0, 0, -.06);
      add(g, rbox(2, 1.35, .5, .2), P.wood, 0, -.2, 0); add(g, rbox(2.04, .5, .54, .16), '#96562a', 0, .16, .01);
      add(g, rbox(.72, .44, .22, .11), P.sun, .82, -.22, .28); add(g, sph(.1), metal(P.white), .72, -.22, .42);
    },
    coins(g) {
      const pile = (x, n, c, z) => { for (let i = 0; i < n; i++) { add(g, cyl(.46, .46, .17), metal(c), x + Math.sin(i * 2.1) * .04, -.85 + i * .19, z); add(g, tor(.46, .03), metal('#fff0b0'), x + Math.sin(i * 2.1) * .04, -.85 + i * .19, z, Math.PI / 2); } };
      pile(-.8, 4, P.sun, 0); pile(.2, 7, P.sun, -.2); pile(.95, 3, '#7fd8e8', .3); coin(g, -.75, .5, .1, .48, P.coral, 0, .4, .2);
    },
    network(g) {
      const n = [[0, 0, 0, .42, P.coral], [-1.05, .55, .1, .27, P.sun], [1, .65, -.2, .3, P.teal], [-.75, -.8, .2, .3, P.blue], [.85, -.7, .2, .26, P.sun], [.05, 1.1, -.2, .22, P.white]];
      n.forEach(([x, y, z, r, c], i) => { add(g, sph(r), c, x, y, z); if (i) add(g, tube([[0, 0, 0], [x / 2, y / 2 + .08, z / 2], [x, y, z]], .055), metal(P.grey)); });
    },
    exchange(g) {
      add(g, rbox(2.2, .22, 1.1, .07), P.white, 0, -.95, 0); add(g, rbox(2, .2, 1, .06), P.teal, 0, -.75, 0);
      [-.72, -.24, .24, .72].forEach(x => { add(g, cyl(.13, .15, 1.05), P.white, x, -.15, .3); add(g, rbox(.36, .1, .36, .04), P.sun, x, .4, .3); });
      add(g, rbox(1.7, 1.05, .4, .05), P.navy, 0, -.15, -.15);
      const s = new T.Shape(); s.moveTo(-1.15, 0); s.lineTo(1.15, 0); s.lineTo(0, .72); s.closePath();
      const roof = new T.ExtrudeGeometry(s, { depth: .8, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }); roof.translate(0, 0, -.4);
      add(g, roof, P.coral, 0, .5, 0); coin(g, 0, .76, .5, .2);
    },
    pool(g) {
      add(g, cyl(1.1, .9, .6), P.white, 0, -.6, 0); add(g, tor(1.1, .13), P.coral, 0, -.3, 0, Math.PI / 2); add(g, cyl(1.02, 1.02, .06), mat('#2fc4e0', { roughness: .05, clearcoat: 1 }), 0, -.3, 0);
      const l = new T.LatheGeometry([[0, .75], [.08, .5], [.3, .12], [.4, -.15], [.33, -.42], [.15, -.54], [0, -.56]].map(p => new T.Vector2(...p)), 36);
      add(g, l, mat('#4fd6ee', { roughness: .05, clearcoat: 1, side: T.DoubleSide }), .1, .55, 0); coin(g, -.55, -.05, .35, .28, P.sun, -.5, .4); coin(g, .62, -.1, .3, .24, P.pink, -.6, -.3);
    },
    candles(g) {
      [[-1, -.35, .7, P.red], [-.5, -.1, .9, P.green], [0, -.3, .55, P.red], [.5, .1, 1, P.green], [1, .5, .95, P.green]].forEach(([x, y, h, c]) => { add(g, caps(.035, h + .45), P.white, x, y, 0); add(g, rbox(.34, h, .34, .08), c, x, y, 0); });
      add(g, rbox(2.7, .12, .7, .05), P.navy, 0, -1.05, 0);
    },
    magnifier(g) {
      const k = new T.Group(); add(k, tor(.72, .14), metal(P.sun)); add(k, cyl(.7, .7, .06), glass('#9fe9ff'), 0, 0, 0, Math.PI / 2); add(k, caps(.14, .75), P.coral, 0, -1.28, 0); add(k, cyl(.1, .1, .3), metal(P.grey), 0, -.86, 0);
      k.rotation.z = .7; k.position.set(-.3, .3, .2); g.add(k);
      [[-.62, .3], [-.25, .55], [.05, .2]].forEach(([x, y], i) => add(g, sph(.12), [P.teal, P.coral, P.blue][i], x, y, 0)); add(g, tube([[-.62, .3, 0], [-.25, .55, 0], [.05, .2, 0]], .035), P.navy);
    },
    graph(g) {
      const A = [[-.75, .35], [-.2, .75], [-.35, -.05], [-1, -.25]], B = [[.7, .1], [1.05, -.45], [.45, -.65]];
      A.forEach(([x, y]) => add(g, sph(.23), P.coral, x, y, 0)); B.forEach(([x, y]) => add(g, sph(.23), P.teal, x, y, 0));
      const e = (a, b, c) => add(g, tube([[...a, 0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .02], [...b, 0]], .045), c);
      e(A[0], A[1], P.white); e(A[1], A[2], P.white); e(A[2], A[3], P.white); e(A[0], A[3], P.white); e(A[0], A[2], P.white); e(B[0], B[1], P.white); e(B[1], B[2], P.white); e(B[0], B[2], P.white); e(A[2], B[0], P.sun);
      add(g, sph(.92), glass(P.coral), -.58, .2, 0); add(g, sph(.72), glass(P.teal), .74, -.33, 0);
    },
    mixer(g) {
      add(g, cyl(.52, .68, .62), P.coral, 0, -.85, 0); add(g, cyl(.14, .14, .1), metal(P.sun), 0, -.82, .62, Math.PI / 2); add(g, cyl(.72, .48, 1.3), glass('#bdf3ff'), 0, .12, 0); add(g, tor(.72, .05), P.white, 0, .77, 0, Math.PI / 2); add(g, cyl(.74, .74, .16), P.navy, 0, .87, 0); add(g, cyl(.2, .2, .16), P.sun, 0, 1.02, 0); add(g, tor(.36, .08, Math.PI), P.coral, .66, .15, 0, 0, 0, -Math.PI / 2);
      const s = new T.Group(); [[0, -.25, .25, P.sun], [.25, .05, -.1, '#7fd8e8'], [-.25, .3, .1, P.pink], [.1, .45, .2, P.sun]].forEach(([x, y, z, c], i) => coin(s, x, y, z, .2, c, i, i * 1.3)); g.add(s); g.userData.tick = t => { s.rotation.y = t * 2.4; };
    },
    gauge(g) {
      const seg = (a, c) => add(g, tor(.95, .2, Math.PI / 3.15), c, 0, -.35, 0, 0, 0, a); seg(0, P.red); seg(Math.PI / 3, P.sun); seg(Math.PI * 2 / 3, P.green);
      const n = new T.Group(); add(n, new T.ConeGeometry(.1, .85, 20), P.white, 0, .42, .12); n.position.set(0, -.35, 0); g.add(n); add(g, sph(.2), P.navy, 0, -.35, .12); add(g, rbox(1.3, .3, .5, .12), P.navy, 0, -.85, 0); g.userData.tick = t => { n.rotation.z = -.55 + Math.sin(t * 1.3) * .4; };
    },
    mask(g) {
      const m = sph(.95); m.scale(1, 1.15, .55); add(g, m, P.white, 0, 0, 0);
      [-.34, .34].forEach((x, i) => { add(g, tor(.2, .07, Math.PI), P.dark, x, .16, .48, 0, 0, 0); add(g, sph(.13), P.pink, x * 1.4, -.12, .42).scale.set(1, .7, .4); add(g, caps(.05, .26), P.dark, x, .5, .42, 0, 0, i ? -1.2 : 1.2); });
      add(g, tor(.42, .07, Math.PI), P.red, 0, -.28, .47, 0, 0, Math.PI); add(g, tube([[-.9, .2, 0], [-1.25, -.2, -.2], [-1.05, -.75, -.1]], .06), P.coral); add(g, tube([[.9, .2, 0], [1.25, -.2, -.2], [1.05, -.75, -.1]], .06), P.coral);
    },
    lock(g) {
      add(g, rbox(1.4, 1.15, .55, .2), P.sun, 0, -.4, 0); const k = add(g, tor(.45, .13, Math.PI), metal(P.grey), -.28, .42, 0, 0, 0, .55); k.scale.y = 1.2; add(g, sph(.17), P.dark, 0, -.3, .26).scale.z = .4; add(g, caps(.07, .2), P.dark, 0, -.52, .27).scale.z = .5;
      add(g, tube([[.2, .1, .3], [.38, -.12, .3], [.22, -.3, .3], [.5, -.62, .3]], .035), P.red); [[.9, .55], [1.05, .1], [-.95, .75]].forEach(([x, y], i) => add(g, new T.TetrahedronGeometry(.13 + i * .02), P.sun, x, y, .1, i, i));
    },
    virus(g) {
      const b = new T.Group(); add(b, sph(.68), P.green); for (let i = 0; i < 18; i++) { const y = 1 - (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.4, d = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); const s = add(b, cyl(.05, .08, .32, 12), P.green); s.position.copy(d).multiplyScalar(.8); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); add(b, sph(.12), P.red).position.copy(d).multiplyScalar(1.02); } g.add(b);
      [-.24, .24].forEach(x => { add(g, sph(.17), P.white, x, .1, .58); add(g, sph(.09), P.dark, x * .9, .08, .73); add(g, caps(.04, .2), P.dark, x, .33, .66, 0, 0, x > 0 ? 1.15 : -1.15); }); g.userData.tick = t => { b.rotation.set(t * .3, t * .5, 0); };
    },
    hook(g) {
      add(g, tube([[.45, 1.3, 0], [.45, .4, 0], [.45, -.35, 0], [.05, -.85, 0], [-.45, -.6, 0], [-.52, -.15, 0]], .1), metal(P.grey)); add(g, new T.ConeGeometry(.17, .4, 20), metal(P.grey), -.54, .08, 0); add(g, tor(.17, .06), metal(P.grey), .45, 1.38, 0);
      add(g, rbox(1.3, .9, .14, .08), P.white, -.05, -.05, .22, .05, .1, .12); add(g, tube([[-.62, .28, .33], [-.02, -.12, .36], [.5, .42, .33]], .04), P.coral); add(g, sph(.17), P.red, .5, .45, .36);
    },
    folder(g) {
      add(g, rbox(.9, .3, .14, .08), '#e0a312', -.5, .62, -.12); add(g, rbox(2, 1.35, .14, .1), '#e0a312', 0, -.05, -.12); add(g, rbox(1.6, 1.15, .05, .04), P.white, .05, .12, .02, 0, 0, .05); add(g, rbox(2, 1.15, .14, .1), P.sun, 0, -.22, .16, -.14); add(g, tor(.24, .07), P.coral, .1, -.2, .33); add(g, caps(.06, .22), P.coral, .34, -.45, .33, 0, 0, .75);
    },
    laptop(g) {
      add(g, rbox(2.1, .14, 1.3, .06), P.grey, 0, -.75, .2); add(g, rbox(1.7, .04, .6, .02), P.navy, 0, -.67, .1); const s = new T.Group(); add(s, rbox(2.1, 1.4, .12, .1), P.navy, 0, .7, 0); add(s, rbox(1.85, 1.15, .04, .06), mat('#38d3e6', { roughness: .1 }), 0, .72, .06); s.position.set(0, -.72, -.42); s.rotation.x = -.18; g.add(s);
      [.98, .75, .5].forEach((y, i) => add(s, rbox([1.1, 1.4, .8][i], .11, .04, .02), P.white, [-.25, -.1, -.4][i], y, .1)); add(s, cyl(.2, .2, .05), P.coral, .55, .5, .12, Math.PI / 2);
    },
    gavel(g) {
      const k = new T.Group(); add(k, cyl(.38, .38, 1), P.wood, 0, 0, 0, 0, 0, Math.PI / 2); [-.42, .42].forEach(x => add(k, tor(.38, .06), metal(P.sun), x, 0, 0, 0, Math.PI / 2)); add(k, caps(.1, 1.3), P.wood, 0, -.95, 0); k.position.set(-.15, .5, 0); k.rotation.z = -.75; g.add(k); add(g, cyl(.75, .85, .2), P.wood, -.3, -.95, .1); add(g, tor(.78, .05), metal(P.sun), -.3, -.86, .1, Math.PI / 2); g.userData.tick = t => { k.rotation.z = -.75 + Math.max(0, Math.sin(t * 2.2)) * .28; };
    },
    envelope(g) {
      add(g, rbox(2.1, 1.4, .2, .12), P.white, 0, -.1, 0); const s = new T.Shape(); s.moveTo(-1, .55); s.lineTo(1, .55); s.lineTo(0, -.22); s.closePath(); add(g, new T.ExtrudeGeometry(s, { depth: .04, bevelSize: .04, bevelThickness: .03, bevelSegments: 3 }), '#ffd9c9', 0, 0, .1); add(g, cyl(.27, .27, .12), P.red, 0, -.22, .2, Math.PI / 2); add(g, tor(.16, .04), P.sun, 0, -.22, .27); [.25, 0, -.25].forEach((y, i) => add(g, caps(.04, .3 + i * .12), P.sun, -1.45, y, 0, 0, 0, Math.PI / 2));
    },
    globe(g) {
      const b = new T.Group(); add(b, sph(.85), P.blue); [[.3, .4, .62, .4], [-.45, .1, .62, .34], [.2, -.45, .6, .3], [-.3, .5, -.55, .4], [.6, -.1, -.5, .36], [-.7, -.35, -.2, .28]].forEach(([x, y, z, r]) => { const m = add(b, sph(r), P.green, x, y, z); m.scale.setScalar(1); m.position.setLength(.85 - r * .72); }); g.add(b); add(g, tor(1.15, .05), metal(P.sun), 0, 0, 0, 1.2, .3); add(g, sph(.14), P.coral, 1.05, .32, .3); g.userData.tick = t => { b.rotation.y = t * .5; };
    },
    report(g) {
      add(g, rbox(1.6, 2.05, .1, .08), P.teal, .1, -.06, -.12, 0, 0, -.08); add(g, rbox(1.55, 2, .1, .08), P.white, 0, 0, 0); add(g, rbox(.6, .2, .16, .06), metal(P.sun), 0, .98, .05); [.62, .42].forEach((y, i) => add(g, rbox([1, .7][i], .09, .04, .02), P.grey, [-.12, -.27][i], y, .07)); [[-.45, .4, P.coral], [-.12, .65, P.sun], [.21, .5, P.teal], [.54, .85, P.blue]].forEach(([x, h, c]) => add(g, rbox(.23, h, .1, .04), c, x, -.75 + h / 2, .1));
    }
  };

  // Подання: полотно + сцена
  const views = new Map(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const io = new IntersectionObserver(es => es.forEach(e => { const v = views.get(e.target); if (v) { v.on = e.isIntersecting; if (v.on) v.dirty = true; } }));
  const draw = (v, t, dt) => {
    const cv = v.cv, css = cv.clientWidth, ch = cv.clientHeight; if (!css) return;
    const dpr = v.tone ? Math.min((devicePixelRatio || 1) * 1.5, 4) : Math.min(devicePixelRatio || 1, 2), k = Math.min(dpr, MAX / css, MAX / ch), w = Math.round(css * k), h = Math.round(ch * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    v.tick(t, dt); cam.aspect = w / h; const z = v.dist / Math.min(1, w / h); cam.position.set(0, v.cy + z * .14, z); cam.lookAt(0, v.cy, 0); cam.updateProjectionMatrix();
    gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.toneMapping = v.tone ? T.ACESFilmicToneMapping : T.NoToneMapping; gl.clear(); gl.render(v.scene, cam);
    v.ctx.clearRect(0, 0, w, h); v.ctx.drawImage(gl.domElement, 0, MAX - h, w, h, 0, 0, w, h);
  };
  const reg = (cv, o) => { const v = { cv, ctx: cv.getContext('2d'), on: true, dirty: true, dist: 6.6, cy: 0, ...o }; views.set(cv, v); io.observe(cv); return v; };
  const lib = {};
  const model = (cv, name, lazy) => {
    const L = lib[name] ||= (() => { const scene = stage(), g = new T.Group(); (M[name] || M.blocks)(g); scene.add(g); return { scene, g }; })();
    const ph = name.length * 1.7;
    const vw = reg(cv, { lazy, dist: lazy ? 5.6 : 6.6, scene: L.scene, tick(t) { if (lazy) t = vw.hov ? t * 2 : .6; L.g.rotation.y = -.35 + Math.sin(t * .8 + ph) * .3; L.g.rotation.x = .08; L.g.position.y = Math.sin(t * 1.4 + ph) * .06; L.g.userData.tick?.(t); } });
  };
  const octos = [];
  // Портрет персонажа: поки скульптура вантажиться, команди чекають у черзі
  // Сцена одна на кожен ракурс, щоб не плодити скелети й карти тіней з кожним запитанням
  const pool = {}, octo = (cv, o = {}) => {
    const dist = o.dist || 8.4, S = pool[dist] ||= (() => {
      const s = new T.Scene(), g = new T.Group(); s.environment = env2; s.add(g); g.scale.setScalar(.78); g.position.y = .37; s.add(new T.HemisphereLight(0xbcd4ff, 0x1a2340, .5));
      const k = new T.DirectionalLight(0xffe8d2, 2.0); k.position.set(-2, 2.4, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -2, right: 2, top: 2.2, bottom: -2.4 }); k.shadow.bias = -.0005; k.shadow.normalBias = .008; s.add(k); const r = new T.DirectionalLight(0x4f9dff, 2.6); r.position.set(3, 2, -3); s.add(r);
      return { s, g, a: null };
    })(), base = dist < 5 ? 'rest' : 'idle'; let wear = o.wear || 'none', color = o.color, mood = base;
    const put = () => { S.a.base(base); S.a.dress(wear, color); S.a.mood(mood); }; if (S.a) put();
    const api = { cv, look: { x: 0, y: 0 }, dress(w, c) { wear = w; color = c || color; S.a?.dress(w, color); }, mood(m) { mood = m === 'idle' ? base : m; S.a?.mood(mood); }, get state() { return S.a?.state; } };
    reg(cv, { scene: S.s, tone: 1, dist, cy: o.cy ?? .02, tick(t, dt) { if (!S.a && window.makeOfficer) { S.a = window.makeOfficer({ notab: dist < 5 }); S.a.fur(dist < 5 ? 26 : 20); S.g.add(S.a.root); put(); } if (S.a) { S.a.look.x = api.look.x * .8; S.a.look.y = api.look.y * .5; S.a.tick(t, dt); } } });
    octos.push(api); return api;
  };
  addEventListener('pointermove', e => octos.forEach(a => { const r = a.cv.getBoundingClientRect(); if (!r.width) return; a.look.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 400)); a.look.y = Math.max(-1, Math.min(1, -(e.clientY - r.top - r.height / 2) / 400)); }), { passive: true });
  let last = 0;
  const frame = now => {
    requestAnimationFrame(frame); if (now - last < 30 || document.hidden) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
    for (const [cv, v] of views) { if (!cv.isConnected) { io.unobserve(cv); views.delete(cv); const i = octos.findIndex(a => a.cv === cv); if (i >= 0) octos.splice(i, 1); continue; } if (v.on && (v.lazy ? v.hov || v.dirty : !still || v.dirty)) { draw(v, still ? 1 : now / 1000, still ? 1 : dt); v.dirty = false; } }
  };
  if (!window.__still) requestAnimationFrame(frame);
  return { hov(cv, h) { const v = views.get(cv); if (v) { v.hov = h && !still; v.dirty = true; } }, model, octo, names: Object.keys(M), renderAll(t = 1) { for (const v of views.values()) draw(v, t, 1); } };
})();
