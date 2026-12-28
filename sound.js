// Звук: записані семпли, окремі гучності ефектів і музики.
window.Snd = (() => {
  const L = ['tap', 'hover', 'tile0', 'tile1', 'tile2', 'key0', 'key1', 'key2', 'ok', 'no', 'flip', 'rate', 'match', 'combo', 'mint', 'win', 'fail', 'whoosh', 'lock', 'coin', 'tick', 'purr', 'music'], B = {};
  let ac, fx, mu, src, cfg = { sound: true, music: true, fxv: .8, muv: .45 }, duck = 1, started = false;
  const level = () => { if (!ac) return; const t = ac.currentTime; fx.gain.setTargetAtTime(cfg.sound ? cfg.fxv : 0, t, .02); mu.gain.setTargetAtTime(cfg.music ? cfg.muv * .5 * duck : 0, t, .5); if (cfg.music && !src && B.music) music(); };
  const music = () => { src = ac.createBufferSource(); src.buffer = B.music; src.loop = true; src.loopStart = .2; src.loopEnd = .2 + 53.3333333; src.connect(mu); src.start(0, .2); };
  const load = async n => { try { const r = await fetch(`snd/${n}.mp3`); if (!r.ok) return; B[n] = await ac.decodeAudioData(await r.arrayBuffer()); if (n === 'music') level(); } catch (e) { } };
  const init = () => { if (started) { if (ac?.state === 'suspended') ac.resume().catch(() => { }); return; } started = true; try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 4; c.connect(ac.destination); fx = ac.createGain(); mu = ac.createGain(); fx.gain.value = cfg.fxv; mu.gain.value = 0; fx.connect(c); mu.connect(c); L.forEach(load); } catch (e) { ac = null; } };
  ['pointerdown', 'keydown'].forEach(k => addEventListener(k, init, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => { }) : ac.resume().catch(() => { }); });
  const play = (n, { rate = 1, vol = 1, pan = 0, at = 0 } = {}) => { if (!ac || !cfg.sound || !B[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[n]; s.playbackRate.value = rate; g.gain.value = vol; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(fx); } else s.connect(g).connect(fx); s.start(ac.currentTime + at); };
  const st = n => 2 ** (n / 12), r = (a, b) => a + Math.random() * (b - a);
  return {
    set(c) { cfg = { ...cfg, ...c }; level(); }, duck(d) { duck = d; level(); }, play,
    tap: () => play('tap', { rate: r(.96, 1.05) }), hover: () => play('hover', { rate: r(.97, 1.04) }), tile: () => play('tile' + (Math.random() * 3 | 0), { rate: r(.95, 1.07), pan: r(-.25, .25) }), key: () => play('key' + (Math.random() * 3 | 0), { rate: r(.92, 1.08), pan: r(-.3, .3), vol: r(.7, 1) }),
    ok: combo => play('ok', { rate: st([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, Math.max(0, (combo || 1) - 1))]) }), no: () => play('no'), flip: () => play('flip', { rate: r(.95, 1.05) }), rate: g => play('rate', { rate: st([0, -4, -2, 0, 3][g] || 0) }), match: k => play('match', { rate: st((k || 0) * 2) }), combo: () => play('combo'), mint: () => play('mint'), win: () => play('win'), fail: () => play('fail'), whoosh: () => play('whoosh', { rate: r(.94, 1.06) }), lock: () => play('lock'), coin: () => play('coin'), tick: () => play('tick'), purr: () => play('purr', { rate: r(.94, 1.06), vol: .9 })
  };
})();
