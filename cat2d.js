// Вузлик: плаский векторний котик. Усе малюється на canvas і рухається на пружинах.
(() => {
  const O = '#ff9d2e', OD = '#ee7f12', OL = '#ffb95c', ST = '#d9630a', W = '#ffffff', WS = '#e6ecfa', INK = '#2b2340', PINK = '#ff8fa3', Y = '#ffd22e', YD = '#e8a800';
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const P = {}, path = d => P[d] ||= new Path2D(d);
  const HEAD = 'M0-118C74-118 126-84 134-20L156 8C160 14 156 20 148 20L141 21L150 46C152 53 146 57 139 55L124 54C102 82 58 92 0 92C-58 92-102 82-124 54L-139 55C-146 57-152 53-150 46L-141 21L-148 20C-156 20-160 14-156 8L-134-20C-126-84-74-118 0-118Z';
  const EAR = 'M-128-30C-140-90-142-146-128-168C-121-179-109-178-98-169C-76-150-52-126-36-104Z', EARI = 'M-116-56C-122-96-123-128-116-146C-112-153-105-151-99-146C-84-133-70-118-58-104Z';
  const BODY = 'M-62 62C-96 98-104 150-92 186C-86 204-66 212-44 212L44 212C66 212 86 204 92 186C104 150 96 98 62 62Z', SHIELD = 'M0-24C10-16 20-13 28-13C29 8 20 24 0 34C-20 24-29 8-28-13C-20-13-10-16 0-24Z';
  // [ліва лапа x,y | права лапа x,y | повіка | радість | погляд x,y | рот | смуток | вуха | нахил]
  const R = [-104, 158], L = [104, 158], M = {
    idle: { a: R, b: L, lid: 0, joy: 0, m: .12, sad: 0, ear: 0, tilt: 0 },
    wave: { a: R, b: [150, 0], lid: 0, joy: 0, m: .7, sad: 0, ear: 0, tilt: -.06 },
    salute: { a: [-116, -62], b: L, lid: 0, joy: 0, m: .35, sad: 0, ear: 0, tilt: .04 },
    happy: { a: [-152, -10], b: [152, -10], lid: 0, joy: 1, m: 1, sad: 0, ear: -.1, tilt: 0 },
    sad: { a: [-88, 176], b: [88, 176], lid: .22, joy: 0, m: 0, sad: 1, ear: 1, tilt: .05 },
    think: { a: [-60, 150], b: [50, 62], lid: .12, joy: 0, m: 0, sad: 0, ear: 0, tilt: .09, lx: .5, ly: -.8 },
    wow: { a: [-98, 66], b: [98, 66], lid: -.12, joy: 0, m: .8, sad: 0, ear: -.2, tilt: 0, o: 1 },
    sleep: { a: [-70, 172], b: [70, 172], lid: 1, joy: 0, m: 0, sad: 0, ear: .3, tilt: .10 }
  };
  const all = new Set(), mouse = { x: -1, y: -1, t: 0 }; let last = 0;
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); }, { passive: true });
  addEventListener('pointerdown', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); }, { passive: true });

  const hats = {
    none(g, c) { const d = mix(c, '#0b1230', .30); g.fillStyle = c; g.fill(path('M-78-100C-92-160-54-188 0-188C54-188 92-160 78-100Z')); g.fillStyle = mix(c, '#ffffff', .18); g.fill(path('M-66-142C-58-172-30-180 0-180C-20-172-44-160-50-134C-56-124-70-128-66-142Z')); g.fillStyle = d; g.fill(path('M-80-120C-40-134 40-134 80-120L78-98C40-112-40-112-78-98Z')); g.fillStyle = mix(c, '#0b1230', .62); g.fill(path('M-88-100C-50-120 50-120 88-100C92-86 60-76 0-76C-60-76-92-86-88-100Z')); shield(g, 0, -150, .94); },
    headset(g, c, a) { g.lineCap = 'round'; g.strokeStyle = '#38456b'; g.lineWidth = 15; g.stroke(path('M-132-24C-136-150-70-176 0-176C70-176 136-150 132-24')); g.lineWidth = 8; g.stroke(path('M-130 10C-122 62-86 78-48 72')); [-1, 1].forEach(k => { rr(g, k * 136 - 19, -44, 38, 66, 17, '#38456b'); rr(g, k * 143 - 9, -32, 18, 42, 9, a); }); el(g, -44, 70, 13, 10, a); },
    shades(g, c) { hats.none(g, c); g.fillStyle = '#1b2036'; g.fill(path('M-112-56C-112-66-104-70-94-70L-22-68C-8-68-8-60 0-60C8-60 8-68 22-68L94-70C104-70 112-66 112-56C112-8 92 12 62 12C32 12 20-14 14-34C10-46-10-46-14-34C-20-14-32 12-62 12C-92 12-112-8-112-56Z')); g.fillStyle = '#ffffff40'; [-1, 1].forEach(k => g.fill(path(k < 0 ? 'M-96-58L-66-58L-88-14C-98-26-100-44-96-58Z' : 'M32-58L62-58L40-14C30-26 28-44 32-58Z'))); },
    detective(g) { g.fillStyle = '#9b6a3c'; g.fill(path('M-72-104C-76-168-52-192-22-186C-8-182 8-182 22-186C52-192 76-168 72-104Z')); g.fillStyle = '#b9824c'; g.fill(path('M-60-140C-58-172-40-182-24-178C-34-166-44-150-46-128Z')); g.fillStyle = '#4b2f1c'; g.fill(path('M-73-126C-40-138 40-138 73-126L72-104L-72-104Z')); g.fillStyle = '#84552c'; g.fill(path('M-128-104C-70-128 70-128 128-104C134-92 92-80 0-80C-92-80-134-92-128-104Z')); },
    cap(g, c, a) { g.fillStyle = a; g.fill(path('M-86-100C-120-150-70-186 0-184C74-182 118-146 84-100Z')); g.fillStyle = mix(a, '#ffffff', .3); g.fill(path('M-78-134C-70-160-40-172-6-172C-34-160-54-144-58-122Z')); g.fillStyle = mix(a, '#0b1230', .45); g.fill(path('M-88-108C-44-124 44-124 88-108L86-90C44-106-44-106-86-90Z')); shield(g, 42, -140, .74); },
    diver(g) { g.fillStyle = '#4a5a78'; g.fill(path('M-104-84C-108-164-58-194 0-194C58-194 108-164 104-84Z')); g.fillStyle = '#6d80a5'; g.fill(path('M-86-122C-80-164-44-182-6-182C-38-168-60-146-62-112C-66-100-88-104-86-122Z')); rr(g, -108, -104, 216, 24, 12, '#2f3a54'); rr(g, -20, -152, 40, 34, 9, '#2f3a54'); el(g, 0, -135, 9, 9, '#5de0ff'); },
    crown(g) { g.fillStyle = Y; g.fill(path('M-74-96L-86-168C-87-176-79-179-74-173L-44-142L-8-190C-4-196 4-196 8-190L44-142L74-173C79-179 87-176 86-168L74-96C40-110-40-110-74-96Z')); g.fillStyle = YD; g.fill(path('M-76-112C-40-126 40-126 76-112L74-94C40-108-40-108-74-94Z')); el(g, 0, -140, 11, 11, '#ff5a6e'); el(g, -52, -130, 7, 7, '#4db1ff'); el(g, 52, -130, 7, 7, '#4db1ff'); }
  };
  const el = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), r, 0, 7); g.fill(); };
  const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  // Кібер-значок: золотий щит із мікросхемою в кольорах форми
  const NV = '#1c3272', chip = (g, x, y, s, c, core) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); [-5, 5].forEach(p => { g.moveTo(p, -15); g.lineTo(p, 15); g.moveTo(-15, p); g.lineTo(15, p); }); g.stroke(); rr(g, -11, -11, 22, 22, 6, c); rr(g, -5, -5, 10, 10, 3, core); g.restore(); };
  const shield = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = YD; g.translate(0, 5); g.fill(path(SHIELD)); g.translate(0, -5); g.fillStyle = Y; g.fill(path(SHIELD)); g.fillStyle = '#ffe680'; g.fill(path('M0-24C-10-16-20-13-28-13C-28.500-6-27.500-1-25.500 4C-22-2-12-10 0-13Z')); g.restore(); chip(g, x, y + 3 * s, s * .92, NV, Y); };
  // Напис на бронежилеті: літери лежать по вигину грудей, з нижньою гранню, як у лап і щита
  const chest = (g, y) => { const T = 'CYBER'; g.font = '900 30px Nunito,"Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const w = [...T].map(q => g.measureText(q).width + 1.5), all = w.reduce((a, b) => a + b, 0), k = Math.min(1, 98 / all), R = 260; [[2.6, YD], [0, Y]].forEach(([d, f]) => { let p = -all * k / 2; g.fillStyle = f; w.forEach((q, i) => { const m = p + q * k / 2; p += q * k; g.save(); g.translate(m, y + d - m * m / (2 * R)); g.rotate(-m / R); g.scale(k, k); g.fillText(T[i], 0, 0); g.restore(); }); }); };

  const make = (cv, o = {}) => {
    const g = cv.getContext('2d'), bust = !!o.bust, s = { mood: 'idle', base: 'idle', mt: 0, wear: o.wear || 'none', uni: (o.color || [])[0] || '#2f5fd0', acc: (o.color || [])[1] || '#4aa3ff', bl: 1.5, blink: 0, sac: 1, talk: 0, gx: 0, gy: 0, paused: false, ph: Math.random() * 6 };
    const v = {}, sp = (k, to, dt, kk = 190, c = 17) => { const q = v[k] ||= { x: to, v: 0 }; if (window.__still || dt > .2) { q.x = to; q.v = 0; return q.x; } for (let i = 0, h = dt / 2; i < 2; i++) { q.v += ((to - q.x) * kk - q.v * c) * h; q.x += q.v * h; } return q.x; };
    const arm = (k, x, y, c) => { // рукав і лапа
      const sx = k * 70, sy = 92, up = y < 70, mx = (sx + x) / 2 + k * (up ? 26 : 16), my = (sy + y) / 2 + (up ? 26 : 0); g.lineCap = 'round'; g.lineWidth = 44; g.strokeStyle = c; const ex = sx + (x - sx) * .80, ey = sy + (y - sy) * .80; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      const an = Math.atan2(y - my, x - mx); g.save(); g.translate(x, y); g.rotate(an - Math.PI / 2); el(g, 0, -3, 28, 26, WS); el(g, 0, 0, 27, 25, W); g.strokeStyle = '#c3cee6'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-8, 12); g.lineTo(-8, 21); g.moveTo(8, 12); g.lineTo(8, 21); g.stroke(); g.restore(); };
    const draw = (t, dt) => {
      const cw = cv.clientWidth, ch = cv.clientHeight; if (!cw || !ch) return; const d = Math.min(3, window.devicePixelRatio || 1), w = Math.round(cw * d), h = Math.round(ch * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      s.mt += dt; if (!['idle', 'think', 'sleep'].includes(s.mood) && s.mt > (s.mood === 'salute' ? 3 : 2.6) && !window.__still) { s.mood = s.base; s.mt = 0; }
      const m = M[s.mood] || M.idle, hap = s.mood === 'happy', slp = s.mood === 'sleep', T = t + s.ph, br = Math.sin(T * (slp ? 1.3 : 2.2));
      // стрибок із присіданням і розтягуванням
      let hop = 0, sq = 0; if (hap && s.mt < 1.9) { const p = (s.mt % .62) / .62, f = 1 - s.mt / 2.2; hop = Math.sin(p * Math.PI) * 44 * f; sq = (Math.cos(p * Math.PI * 2) * -.07 + .01) * f; } if (s.mood === 'wow' && s.mt < .5) hop = Math.sin(s.mt / .5 * Math.PI) * 26;
      const S = {}; S.ax = sp('ax', m.a[0], dt); S.ay = sp('ay', m.a[1], dt); S.bx = sp('bx', m.b[0], dt); S.by = sp('by', m.b[1], dt); S.lid = sp('lid', m.lid, dt, 150, 22); S.joy = sp('joy', m.joy, dt, 260, 26); S.m = sp('m', m.m, dt, 240, 20); S.sad = sp('sad', m.sad, dt, 120, 20); S.ear = sp('ear', m.ear, dt); S.tilt = sp('tilt', m.tilt, dt, 110, 14); S.o = sp('o', m.o || 0, dt, 240, 24);
      if (s.mood === 'wave') { S.bx += Math.sin(s.mt * 13) * 17; S.by += Math.abs(Math.cos(s.mt * 13)) * 7; } S.ay += br * 2; S.by += br * 2;
      s.bl -= dt; if (s.bl < 0) { s.blink = 1; s.bl = 1.6 + Math.random() * 3.4; } s.blink = Math.max(0, s.blink - dt * 6); const bk = s.blink > 0 ? Math.sin(s.blink * Math.PI) : 0;
      s.sac -= dt; if (s.sac < 0) { s.sac = .9 + Math.random() * 2.4; s.gx = (Math.random() - .5) * .7; s.gy = (Math.random() - .5) * .4; } let lx = m.lx ?? s.gx, ly = m.ly ?? s.gy; if (m.lx === undefined && performance.now() - mouse.t < 2500 && mouse.t) { const r = cv.getBoundingClientRect(); lx = Math.max(-1, Math.min(1, (mouse.x - r.left - r.width / 2) / 240)); ly = Math.max(-1, Math.min(1, (mouse.y - r.top - r.height * .4) / 240)); } if (S.sad > .5) ly = .7; lx = sp('lx', lx, dt, 130, 20); ly = sp('ly', ly, dt, 130, 20);
      const z = bust ? Math.min(w / 372, h / 372) : Math.min(w / 400, h / 540); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(z, 0, 0, z, w / 2, bust ? h - 164 * z : h - 268 * z); g.lineJoin = 'round';
      const c = s.uni, cd = mix(c, '#0b1230', .28), cl = mix(c, '#ffffff', .14);
      if (!bust && !o.noshadow) el(g, 0, 254, 92 - hop * .7, 11 - hop * .08, '#0a143040');
      g.save(); g.translate(0, 250 - hop); g.scale(1 - sq * .8, 1 + sq); g.translate(0, -250);
      // хвіст
      const tw = Math.sin(T * (hap ? 9 : slp ? .8 : 2.1)) * (hap ? 20 : slp ? 5 : 12), sd = S.sad * 60; g.lineCap = 'round'; const tl = new Path2D(); tl.moveTo(56, 186); tl.bezierCurveTo(140, 214, 176, 160 + sd * .5, 150 + tw * .6, 112 + sd); tl.bezierCurveTo(136 + tw * .7, 88 + sd, 148 + tw, 66 + sd, 166 + tw * 1.2, 62 + sd); g.strokeStyle = OD; g.lineWidth = 38; g.stroke(tl); g.strokeStyle = O; g.lineWidth = 30; g.stroke(tl); g.save(); g.lineCap = 'butt'; g.setLineDash([15, 24]); g.lineDashOffset = -44; g.strokeStyle = ST; g.lineWidth = 30; g.stroke(tl); g.restore(); el(g, 166 + tw * 1.2, 62 + sd, 19, 19, W);
      // ноги
      [-1, 1].forEach(k => { const lf = hop * .22 * (k > 0 ? 1 : .55); g.strokeStyle = cd; g.lineWidth = 46; g.beginPath(); g.moveTo(k * 38, 200); g.lineTo(k * 39, 224 + lf); g.stroke(); el(g, k * 43, 240 + lf, 33, 17, WS); el(g, k * 43, 237 + lf, 33, 16, W); });
      // тулуб
      g.fillStyle = c; g.fill(path(BODY)); g.save(); g.clip(path(BODY)); g.fillStyle = cd; g.fill(path('M-110 160C-60 196 60 196 110 160L110 220L-110 220Z')); const vs = mix(c, '#0b1230', .52); rr(g, -60, 60, 120, 122, 24, vs); rr(g, -60, 60, 120, 60, 24, mix(vs, '#ffffff', .07)); rr(g, -110, 180, 220, 17, 0, mix(c, '#0b1230', .74)); rr(g, -15, 176, 30, 25, 7, Y); g.restore(); if (!bust) chest(g, 160);
      const back = S.ay > 66, back2 = S.by > 66; if (back) arm(-1, S.ax, S.ay, c); if (back2) arm(1, S.bx, S.by, c);
      // голова
      g.save(); const hb = (slp ? br * 4 + 8 : br * 2.2) + S.sad * 10; g.translate(0, 74 + hb); g.rotate(S.tilt + Math.sin(T * .8) * .018 + (hap ? Math.sin(s.mt * 10) * .05 * Math.max(0, 1 - s.mt / 2) : 0)); g.translate(0, -74);
      g.fillStyle = '#ffffff'; g.fill(path('M-64 62C-60 104-26 118 0 120C26 118 60 104 64 62Z'));
      const tk = Math.max(0, Math.sin(T * 1.1) - .96) * 3; [-1, 1].forEach(k => { g.save(); g.scale(k, 1); g.translate(-88, -86); g.rotate(-S.ear * .62 - (k > 0 ? tk : 0)); g.translate(88, 86); g.fillStyle = O; g.fill(path(EAR)); g.fillStyle = PINK; g.fill(path(EARI)); g.fillStyle = '#e8708a'; g.fill(path('M-116-56C-122-96-123-128-116-146C-104-120-90-104-58-104Z')); g.restore(); });
      g.fillStyle = O; g.fill(path(HEAD)); g.save(); g.clip(path(HEAD)); g.fillStyle = OD; g.fill(path('M-170 30C-110 84 110 84 170 30L170 120L-170 120Z')); g.fillStyle = OL; g.fill(path('M-104-60C-92-98-52-114 0-116C-40-102-74-84-84-48C-90-34-108-42-104-60Z'));
      g.fillStyle = ST; [-1, 1].forEach(k => { g.save(); g.scale(k, 1); g.fill(path('M160-30C140-34 122-26 112-18C124-10 142-10 160-12Z')); g.fill(path('M160 22C140 14 124 18 113 26C126 34 144 34 160 38Z')); g.restore(); }); g.fill(path('M-9-124L9-124L5-74C4-68-4-68-5-74Z')); g.fill(path('M-38-124L-22-124L-24-86C-25-80-31-80-32-86Z')); g.fill(path('M38-124L22-124L24-86C25-80 31-80 32-86Z'));
      el(g, -88, 30, 20, 13, '#ff7a6b55'); el(g, 88, 30, 20, 13, '#ff7a6b55'); g.restore();
      // мордочка
      el(g, -27, 42, 40, 30, W); el(g, 27, 42, 40, 30, W); el(g, 0, 58, 40, 27, W);
      const tk2 = s.talk > 0 ? (s.talk -= dt, .25 + .45 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1))) : 0, op = Math.max(0, S.m, tk2), mo = Math.max(0, S.o); if (op > .2) { const a = 34 - mo * 14, dp = 46 * op, p = new Path2D(); p.moveTo(-a, 45); p.quadraticCurveTo(0, 45 - mo * 16 + 8, a, 45); p.bezierCurveTo(a + 3, 45 + dp * .7, a * .6, 48 + dp, 0, 48 + dp); p.bezierCurveTo(-a * .6, 48 + dp, -a - 3, 45 + dp * .7, -a, 45); g.fillStyle = '#7a1f33'; g.fill(p); g.save(); g.clip(p); el(g, 0, 54 + dp, a * .78, dp * .46, '#ff7088'); g.restore(); }
      g.strokeStyle = INK; g.lineWidth = 5.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 28); g.lineTo(0, 38); if (S.sad > .5) { g.moveTo(-20, 60); g.quadraticCurveTo(0, 42, 20, 60); } else { const q = op > .2 ? 34 - mo * 14 : 27; g.moveTo(-q, 43); g.quadraticCurveTo(-q * .5, 55, 0, 39); g.quadraticCurveTo(q * .5, 55, q, 43); } g.stroke();
      g.fillStyle = '#ff6f8b'; g.fill(path('M-15 13C-15 8-10 7 0 7C10 7 15 8 15 13C15 21 6 29 0 29C-6 29-15 21-15 13Z')); el(g, -5, 13, 5, 2.6, '#ffc2cd');
      g.strokeStyle = '#ffffffd9'; g.lineWidth = 4.5; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(k * 86, 42); g.lineTo(k * 136, 34); g.moveTo(k * 84, 55); g.lineTo(k * 130, 62); g.stroke(); });
      // очі
      const big = 1 + S.o * .10; [-1, 1].forEach(k => { const x = k * 58, y = -30, a = 41 * big, b = 45 * big; if (S.joy > .5) { g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 29, y + 9); g.quadraticCurveTo(x, y - 34, x + 29, y + 9); g.stroke(); return; }
        const li = Math.max(0, Math.min(1, Math.max(S.lid, bk))); if (li > .93) { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 29, y + 2); g.quadraticCurveTo(x, y + 26, x + 29, y + 2); g.stroke(); return; }
        g.save(); g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = W; g.fill(); g.clip(); el(g, x + 2, y + b * 1.05, a, b * .42, '#dfe7f7'); const px = x - k * 6 + lx * 13, py = y + 2 + ly * 12, ps = 1 - S.o * .12; el(g, px, py, 25 * ps, 31 * ps, INK); el(g, px - 8, py - 13, 9, 10, W); el(g, px + 9, py + 12, 4.5, 5, '#ffffffb0');
        if (li > .02) { g.fillStyle = OD; g.beginPath(); const yy = y - b + 2 * b * li; g.moveTo(x - a - 4, y - b - 6); g.lineTo(x + a + 4, y - b - 6); g.lineTo(x + a + 4, yy + (k > 0 ? S.sad * 20 : -S.sad * 6)); g.quadraticCurveTo(x, yy + 10 * (1 - li), x - a - 4, yy + (k < 0 ? S.sad * 20 : -S.sad * 6)); g.fill(); } g.restore(); });
      if (S.sad > .6 && !window.__still) { const p = (s.mt * .7) % 1; el(g, 84, 12 + p * 46, 7, 10, `rgba(110,200,255,${1 - p})`); }
      (hats[s.wear] || hats.none)(g, c, s.acc); g.restore();
      if (!back) arm(-1, S.ax, S.ay, c); if (!back2) arm(1, S.bx, S.by, c); g.restore();
      if (slp) { g.fillStyle = '#dcebff'; for (let i = 0; i < 3; i++) { const p = (T * .32 + i / 3) % 1; g.globalAlpha = Math.sin(p * Math.PI); g.font = `900 ${18 + p * 26}px Nunito,sans-serif`; g.fillText('z', 108 + p * 34 + Math.sin(p * 6) * 6, -70 - p * 74); } g.globalAlpha = 1; }
    };
    const api = { cv, draw, _s: s, _v: v, like(o) { ['mood', 'mt', 'ph', 'bl', 'blink', 'gx', 'gy', 'sac'].forEach(k => s[k] = o._s[k]); Object.keys(o._v).forEach(k => v[k] = { ...o._v[k] }); }, get state() { return s.mood; }, set paused(p) { s.paused = p; }, get paused() { return s.paused; }, mood(m) { s.mood = m === 'idle' ? s.base : m; s.mt = 0; }, base(b) { s.base = b; s.mood = b; }, talk(x) { s.talk = x; }, dress(w, c) { s.wear = w; if (c) { s.uni = c[0]; s.acc = c[1]; } if (window.__still) draw(1, 1); } };
    all.add(api); draw(1, .016); return api;
  };
  const loop = now => { requestAnimationFrame(loop); if (window.__still) return; const dt = Math.min(.05, (now - last) / 1000); last = now; all.forEach(c => { if (!c.cv.isConnected) return all.delete(c); if (c.paused || !c.cv.clientWidth) return; const r = c.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; c.draw(now / 1000, dt); }); };
  requestAnimationFrame(loop);
  window.Cat = { make, renderAll: () => all.forEach(c => c.cv.isConnected && c.draw(1, 1)) };
})();
