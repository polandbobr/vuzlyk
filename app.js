{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = n => `<svg class="i" aria-hidden="true"><use href="#${n}"/></svg>`;
const pl = (n, a) => n + ' ' + a[n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2];
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuf(a).slice(0, n), dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDay = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const art = window.Art;

/* ---------- Дані ---------- */
const mk = (r, u, i) => { const [en, ipa, ua, def, ex, exu] = r.split('|'), m = ex.match(/\[(.+?)\]/); return { id: en.replace(/^to /, '').replace(/[^a-z]+/gi, '-').toLowerCase(), u, i, en, ipa, ua, def, form: m[1], ex: ex.replace(/[\[\]]/g, ''), gap: ex.replace(/\[.+?\]/, '_____'), exu }; };
UNITS.forEach(u => u.terms = u.rows.map((r, i) => mk(r, u.id, i)));
const TERMS = UNITS.flatMap(u => u.terms), BY = Object.fromEntries(TERMS.map(t => [t.id, t]));
const LES = [['Урок 1', 0, 5], ['Урок 2', 5, 10], ['Урок 3', 10, 14], ['Закріплення', 0, 14], ['Контрольна', 0, 14]];

/* ---------- Стан ---------- */
const KEY = 'vuzlyk-v1';
const fresh = () => ({ v: 1, xp: 0, pearls: 0, days: {}, track: 'en', cards: {}, done: {}, cases: {}, own: [], chain: [], have: ['none', 'coral'], wear: 'none', skin: 'coral', day: {}, best: 0, ach: {}, log: {}, sk: {}, hr: [], set: { sound: true, music: true, fxv: .8, muv: .45, voice: 'sys', goal: 50 } });
let st = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v) st = { ...fresh(), ...s, set: { ...fresh().set, ...s.set } }; } catch (e) { }
let cloud = null, cloudT = 0, cloudBusy = false, cloudReady = false, pushed = 0, syncBad = false;
const clone = x => JSON.parse(JSON.stringify(x));
const save = () => { st.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } clearTimeout(cloudT); cloudT = setTimeout(push, 1500); };
const push = async () => { if (!cloud || !cloudReady) return; if (cloudBusy) { cloudT = setTimeout(push, 1500); return; } cloudBusy = true; try { const r = await cloud.get(); if (r.exists && !r.metadata?.fromCache && r.data().at > pushed) st = merge(st, clone(r.data().s)); const at = Date.now(); await cloud.set({ s: clone(st), at }); pushed = at; syncBad = false; } catch (e) { syncBad = true; } cloudBusy = false; };
// Злиття двох пристроїв: для кожної картки береться пізніше повторення
const merge = (a, b) => {
  const n = (b.at || 0) > (a.at || 0) ? b : a, o = n === a ? b : a, r = { ...fresh(), ...o, ...n };
  r.set = { ...fresh().set, ...o.set, ...n.set };
  for (const k of ['done', 'cases', 'days']) { r[k] = { ...o[k] }; for (const i in n[k]) r[k][i] = Math.max(n[k][i], r[k][i] || 0); }
  r.cards = { ...o.cards }; for (const i in n.cards) if (!r.cards[i] || (n.cards[i].last_review || 0) >= (r.cards[i].last_review || 0)) r.cards[i] = n.cards[i];
  r.log = {}; for (const k of new Set([...Object.keys(a.log || {}), ...Object.keys(b.log || {})])) { const x = a.log?.[k] || {}, y = b.log?.[k] || {}; r.log[k] = {}; for (const f of new Set([...Object.keys(x), ...Object.keys(y)])) r.log[k][f] = Math.max(x[f] || 0, y[f] || 0); } r.sk = {}; for (const k of new Set([...Object.keys(a.sk || {}), ...Object.keys(b.sk || {})])) { const x = a.sk?.[k] || [0, 0], y = b.sk?.[k] || [0, 0]; r.sk[k] = x[0] + x[1] >= y[0] + y[1] ? x : y; } r.hr = Array.from({ length: Math.max(a.hr?.length || 0, b.hr?.length || 0) }, (_, i) => Math.max(a.hr?.[i] || 0, b.hr?.[i] || 0));
  r.xp = Math.max(a.xp, b.xp); r.best = Math.max(a.best, b.best); r.chain = (a.chain.at(-1)?.h || 0) >= (b.chain.at(-1)?.h || 0) ? a.chain : b.chain; r.have = [...new Set([...a.have, ...b.have])]; r.ach = { ...o.ach, ...n.ach };
  const gone = n.gone || []; r.own = [...new Map([...o.own, ...n.own].map(x => [x.id, x])).values()].filter(x => !gone.includes(x.id)); return r;
};
const today = () => { const k = dayKey(); if (st.day.k !== k) st.day = { k, rev: 0, les: 0, perf: 0, cas: 0, fresh: 0, paid: {} }; return st.day; };
const lg = (o) => { const l = (st.log ||= {})[dayKey()] ||= {}; for (const k in o) l[k] = (l[k] || 0) + o[k]; };
const SKILL = x => x.k === 'node' || x.k === 'pick' ? 'Розслідування' : x.k === 'build' || x.t === 'build' || x.q === 'gap' ? 'Речення' : x.t === 'type' || x.t === 'spell' ? 'Письмо' : x.q === 'snd' ? 'На слух' : x.t === 'tf' || ['def', 'udef', 'uterm'].includes(x.q) ? 'Означення' : 'Переклад';
const logAns = (x, ok) => { lg(ok ? { ok: 1 } : { no: 1 }); const s = (st.sk ||= {})[SKILL(x)] ||= [0, 0]; s[ok ? 0 : 1]++; st.hr ||= []; const h = new Date().getHours(); for (let i = 0; i < 24; i++) st.hr[i] ||= 0; st.hr[h]++; };
const streak = () => { let n = 0, i = st.days[dayKey()] ? 0 : -1; while (st.days[dayKey(addDay(i))]) { n++; i--; } return n; };
const RANKS = [[0, 'Стажер відділу'], [200, 'Шукач транзакцій'], [600, 'Дослідник гаманців'], [1300, 'Слідопит графів'], [2500, 'Аналітик кластерів'], [4500, 'Майстер деміксингу'], [8000, 'Легенда кіберпростору']];
const rank = () => RANKS.filter(r => st.xp >= r[0]).pop();

/* ---------- FSRS ---------- */
const F = window.FSRS, sched = F.fsrs({ request_retention: .9, enable_fuzz: true, enable_short_term: true }), days = F.fsrs({ request_retention: .9, enable_fuzz: true, enable_short_term: false });
const thaw = c => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });
const freeze = c => ({ ...c, due: +c.due, last_review: c.last_review ? +c.last_review : undefined });
const cardOf = k => st.cards[k] ? thaw(st.cards[k]) : F.createEmptyCard(new Date());
const rate = (k, g, s = sched) => { if (!st.cards[k]) lg({ fresh: 1 }); st.cards[k] = freeze(s.next(cardOf(k), new Date(), g).card); };
const pre = (track = st.track) => track === 'en' ? 'e:' : 'u:';
const key = (id, tr) => pre(tr) + id;
const confs = k => { const c = st.cards[k]; if (!c) return 0; return 1 + [2, 7, 16, 35, 90].filter(d => c.stability >= d).length; };
const confHTML = k => { const n = confs(k); return `<span class="conf" role="img" aria-label="${n} із 6 підтверджень">${[1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; };
const termOf = k => BY[k.slice(2)] || st.own.find(o => o.id === k.slice(2));
const dueKeys = () => Object.keys(st.cards).filter(k => k.startsWith(pre()) && termOf(k) && st.cards[k].due <= Date.now()).sort((a, b) => st.cards[a].due - st.cards[b].due);
const freshKeys = n => [...st.own.filter(o => st.track === 'en' || o.def), ...TERMS].map(t => key(t.id)).filter(k => !st.cards[k]).slice(0, n);
const inText = d => { const m = (d - Date.now()) / 6e4; return m < 1 ? '1 хв' : m < 60 ? Math.round(m) + ' хв' : m < 1440 ? Math.round(m / 60) + ' год' : m < 43200 ? Math.round(m / 1440) + ' д' : m < 525600 ? Math.round(m / 43200) + ' міс' : (m / 525600).toFixed(1).replace('.', ',') + ' р'; };

/* ---------- SHA-256 і ланцюг знань ---------- */
const sha = s => {
  const K = [], H = []; let n = 2; const fr = x => ((x - Math.floor(x)) * 4294967296) | 0;
  while (K.length < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(fr(Math.sqrt(n))); K.push(fr(Math.cbrt(n))); } n++; }
  const b = [...new TextEncoder().encode(s)], l = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); b.push(0, 0, 0, 0, l >>> 24 & 255, l >>> 16 & 255, l >>> 8 & 255, l & 255);
  const R = (x, k) => x >>> k | x << 32 - k;
  for (let o = 0; o < b.length; o += 64) {
    const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? b[o + i * 4] << 24 | b[o + i * 4 + 1] << 16 | b[o + i * 4 + 2] << 8 | b[o + i * 4 + 3] : (w[i - 16] + (R(w[i - 15], 7) ^ R(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (R(w[i - 2], 17) ^ R(w[i - 2], 19) ^ w[i - 2] >>> 10)) | 0;
    let [A, B, C, D, E, G, I, J] = H;
    for (let i = 0; i < 64; i++) { const t = (J + (R(E, 6) ^ R(E, 11) ^ R(E, 25)) + (E & G ^ ~E & I) + K[i] + w[i]) | 0, u = ((R(A, 2) ^ R(A, 13) ^ R(A, 22)) + (A & B ^ A & C ^ B & C)) | 0; J = I; I = G; G = E; E = (D + t) | 0; D = C; C = B; B = A; A = (t + u) | 0; }
    [A, B, C, D, E, G, I, J].forEach((x, i) => H[i] = (H[i] + x) | 0);
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
};
const bhash = b => sha([b.h, b.prev, b.t, b.name, b.xp, b.n].join('|'));
const mine = (name, xp) => { const p = st.chain[st.chain.length - 1], b = { h: p ? p.h + 1 : 1, prev: p ? p.hash : '0'.repeat(64), t: Date.now(), name, xp, n: 0 }; while (!(b.hash = bhash(b)).startsWith('00')) b.n++; st.chain.push(b); if (st.chain.length > 300) st.chain = st.chain.slice(-300); return b; };
const blk = (b, bad) => `<div class="blk ${bad ? 'bad' : ''}"><b>Блок ${b.h}</b><br>${esc(b.name)}<br>${b.xp} XP, ${new Date(b.t).toLocaleDateString('uk-UA')}<br>Попередній <code>${b.prev.slice(0, 10)}…</code><br>Хеш <code>${(bad ? bhash(b) : b.hash).slice(0, 10)}…</code><br>Nonce ${b.n}</div>`;

/* ---------- Звук і голос ---------- */
const sfx = window.Snd; const sndCfg = () => sfx.set({ sound: st.set.sound, music: st.set.music, fxv: st.set.fxv, muv: st.set.muv }); sndCfg();
let tts = null, enV = null; const loadV = () => { try { const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); enV = v.find(v => /en[-_]GB/i.test(v.lang)) || v[0] || null; } catch (e) { } }; loadV(); [400, 1500, 4000].forEach(t => setTimeout(() => { if (!enV) loadV(); }, t)); try { speechSynthesis.onvoiceschanged = loadV; } catch (e) { }
const canSay = () => !!(enV || tts);
const say = (t, k) => { (S ? po : room?.officer)?.talk?.(Math.min(3.5, .35 + t.length * .075 / (k || .9))); if (tts && (st.set.voice === 'claude' || !enV)) { tts.speak(t, { language: 'en', rate: k ? .7 : .9 }).catch(() => { }); return; } if (enV) try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = enV; u.lang = enV.lang; u.rate = k || .88; speechSynthesis.speak(u); } catch (e) { } };
const spk = t => canSay() ? `<button class="ic" data-say="${esc(t)}" aria-label="Прослухати">${ic('i-snd')}</button>` : '';
const hush = () => { try { speechSynthesis.cancel(); } catch (e) { } try { tts?.stop(); } catch (e) { } };

/* ---------- Ефекти ---------- */
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2300); };
let fxN = 0; const confetti = () => { const me = ++fxN;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = $('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const P = Array.from({ length: 110 }, () => ({ x: Math.random() * c.width, y: c.height + Math.random() * 120, r: 4 + Math.random() * 13, v: 3 + Math.random() * 6, s: Math.random() * 6, c: ['#ffd22e', '#3f9dff', '#8fd0ff', '#ffffff'][Math.random() * 4 | 0] })); let n = 0;
  (function f() { x.clearRect(0, 0, c.width, c.height); if (n++ > 190 || me !== fxN) return; P.forEach(p => { p.y -= p.v; x.strokeStyle = p.c; x.lineWidth = 3; x.save(); x.translate(p.x + Math.sin(n / 14 + p.s) * 14, p.y); x.rotate(n / 20 + p.s); x.strokeRect(-p.r / 2, -p.r / 2, p.r, p.r); x.restore(); }); requestAnimationFrame(f); })();
};
const SKINS = { coral: ['Синя форма', 0, '#2f5fd0', '#4aa3ff'], sea: ['Блакитна форма', 60, '#2fa8d8', '#d6ecff'], gold: ['Пісочна форма', 90, '#b98a48', '#ffe2a8'], berry: ['Бордова форма', 120, '#a63a5e', '#ffb3c6'], ink: ['Чорна форма', 160, '#3c4560', '#ffd22e'] };
const WEAR = { none: ['Службова кепка', 0], headset: ['Гарнітура', 40], shades: ['Темні окуляри', 60], detective: ['Капелюх детектива', 90], cap: ['Берет', 110], diver: ['Тактичний шолом', 150], crown: ['Корона', 250] };
const octo = (sel, o = {}) => { const c = typeof sel === 'string' ? $(sel) : sel; if (!c || !window.Cat) return null; const s = SKINS[st.skin]; return window.Cat.make(c, { wear: st.wear, color: [s[2], s[3]], bust: (o.dist || 9) < 5 }); };


/* ---------- Прогрес ---------- */
const dk = (u, i, tr = st.track) => `${tr}:${u}:${i}`;
const isDone = (u, i) => !!st.done[dk(u, i)];
const open = (u, i) => i === 0 || i === 4 || isDone(u, i - 1) || isDone(u, 4);
const nextNode = () => { for (const u of UNITS) for (let i = 0; i < 5; i++) if (!isDone(u.id, i)) return [u, i]; return null; };
const lessons = () => Object.keys(st.done).length;
const gain = xp => { const k = dayKey(), was = st.days[k] || 0, g = st.set.goal; st.xp += xp; st.days[k] = was + xp; if (was < g && was + xp >= g) { st.pearls += 10; setTimeout(() => toast('Денну ціль виконано: +10 жетонів'), 900); } };
const QUESTS = () => { const d = today(); return [['goal', `Набрати ${st.set.goal} XP`, st.days[d.k] || 0, st.set.goal], ['rev', 'Повторити 15 карток', d.rev, 15], ['perf', 'Пройти урок без помилок', d.perf, 1], ['cas', 'Розслідувати одну справу', d.cas, 1]]; };
const ACH = [['first', 'i-star', 'Перший блок', 'Завершіть перший урок', () => st.chain.length > 0], ['w50', 'i-dictionary', 'Пів сотні', 'Вивчайте 50 термінів', () => Object.keys(st.cards).length >= 50], ['w200', 'i-dictionary', 'Двісті слів', 'Вивчайте 200 термінів', () => Object.keys(st.cards).length >= 200], ['s7', 'i-fire', 'Тиждень поспіль', 'Серія із 7 днів', () => streak() >= 7], ['s30', 'i-fire', 'Місяць поспіль', 'Серія із 30 днів', () => streak() >= 30], ['c1', 'i-cases', 'Перша справа', 'Закрийте справу', () => Object.keys(st.cases).length >= 1], ['c8', 'i-cases', 'Архів закрито', 'Закрийте всі справи', () => Object.keys(st.cases).length >= CASES.length], ['conf', 'i-check', 'Шість підтверджень', 'Доведіть слово до 6 підтверджень', () => Object.keys(st.cards).some(k => confs(k) === 6)], ['bolt', 'i-bolt', 'Блискавка', '20 відповідей за хвилину', () => st.best >= 20], ['exam', 'i-cup', 'Перша контрольна', 'Складіть контрольну розділу', () => Object.keys(st.done).some(k => k.endsWith(':4'))]];
const settle = () => { const d = today(); QUESTS().forEach(([k, , v, m]) => { if (k !== 'goal' && v >= m && !d.paid[k]) { d.paid[k] = 1; st.pearls += 15; setTimeout(() => toast('Завдання виконано: +15 жетонів'), 1500); } }); ACH.forEach(([k, , n, , f]) => { if (!st.ach[k] && f()) { st.ach[k] = Date.now(); st.pearls += 20; setTimeout(() => toast(`Досягнення «${n}»: +20 жетонів`), 2600); } }); };

/* ---------- Навігація ---------- */
const TABS = [['office', 'Головна', 'room'], ['path', 'Уроки', 'network'], ['review', 'Картки', 'cards'], ['cases', 'Справи', 'magnifier'], ['dictionary', 'Словник', 'books'], ['stats', 'Статистика', 'candles'], ['profile', 'Профіль', 'badge']];
let tab = 'office', room = null, LV = null; const mq = matchMedia('(max-width:760px)'), SUB = ['stats', 'cases']; let from = 'office'; mq.addEventListener?.('change', () => { if (!S) go(tab, true); });
const nav = () => { const n = dueKeys().length, el = $('#tabs'); if (!el.firstChild) { el.innerHTML = `<i class="pill"></i>` + TABS.map(([k, l, m]) => `<button data-tab="${k}" title="${l}">${art(m)}<span>${l}</span></button>`).join(''); el.querySelectorAll('button[data-tab]').forEach(b => b.addEventListener('pointerenter', () => sfx.hover())); }
  el.querySelectorAll('button[data-tab]').forEach(b => { const k = b.dataset.tab; k === (mq.matches && SUB.includes(tab) ? from : tab) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); if (k === 'review') { b.querySelector('b')?.remove(); if (n) b.insertAdjacentHTML('beforeend', `<b>${n}</b>`); } }); pill(); hud(); };
const pill = () => { const p = $('#tabs .pill'), b = $('#tabs [aria-current]'); if (!b?.offsetWidth) return; p.style.cssText = `width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`; }; addEventListener('resize', () => pill()); document.fonts?.ready.then(() => $('#tabs .pill') && pill());
const hud = () => { const r = rank(), nr = RANKS.find(x => x[0] > st.xp), p = nr ? (st.xp - r[0]) / (nr[0] - r[0]) : 1; $('#idc').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#0c1a40" stroke="#2c4a94" stroke-width="4"/><circle cx="24" cy="24" r="20" fill="none" stroke="#ffd22e" stroke-width="4" stroke-linecap="round" stroke-dasharray="${p * 125.6} 126" transform="rotate(-90 24 24)" opacity="${p > .01 ? 1 : 0}"/><svg x="12" y="12" width="24" height="24"><use href="#i-pearl"/></svg></svg><span><b>${r[1]}</b><small>${st.xp}${nr ? ' / ' + nr[0] : ''} XP</small></span>`;
  const now = { s: streak(), t: st.pearls }, old = seen || now; if (!S) seen = now;
  $('#hudc').innerHTML = `<span class="fl" title="Серія днів">${ic('i-fire')}<b data-n="${old.s}">${now.s}</b></span><span class="tk" title="Жетони">${ic('i-pearl')}<b data-n="${old.t}">${now.t}</b></span><button data-sw="sound" class="${st.set.sound ? '' : 'off'}" aria-pressed="${!!st.set.sound}" aria-label="Звуки">${ic('i-snd')}</button><button data-sw="music" class="${st.set.music ? '' : 'off'}" aria-pressed="${!!st.set.music}" aria-label="Музика">${ic('i-note')}</button>`; if (!S) $('#hudc').querySelectorAll('[data-n]').forEach(count); };
let seen = null; const wkH = () => { const wd = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']; return `<div class="wk">${[-6, -5, -4, -3, -2, -1, 0].map(n => { const d = addDay(n), on = st.days[dayKey(d)]; return `<div class="${n ? '' : 'td'}">${wd[d.getDay()]}<i class="${on ? 'on' : ''}">${on ? ic('i-check') : ''}</i></div>`; }).join('')}</div>`; };
// Число біжить від старого значення до нового
const count = b => { const a = +b.dataset.n, z = parseInt(b.textContent, 10); if (a === z || calm()) return; const t0 = performance.now(); b.parentElement.classList.add('bump'); const f = t => { const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3; b.textContent = Math.round(a + (z - a) * e); if (k < 1 && b.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
const calm = () => window.__still || matchMedia('(prefers-reduced-motion: reduce)').matches;
const go = (t, keep) => { const was = tab; tab = TABS.some(x => x[0] === t) ? t : 'office'; if (!SUB.includes(tab)) from = tab; TABS.forEach(([k]) => $('#v-' + k).hidden = k !== tab); document.body.classList.toggle('home', tab === 'office'); document.body.dataset.tab = tab; document.title = tab === 'office' ? TITLE : `${TABS.find(x => x[0] === tab)[1]} | Вузлик`; if (was !== t && !keep) { const v = $('#v-' + tab); v.classList.remove('ent'); void v.offsetWidth; v.classList.add('ent'); clearTimeout(entT); entT = setTimeout(() => v.classList.remove('ent'), 1300); } nav(); ({ office: vOffice, path: vPath, review: vReview, cases: vCases, dictionary: vDict, stats: vStats, profile: vProf })[tab](); if (!keep) scrollTo(0, 0); if (!S) room?.pause(tab !== 'office'); if (was !== tab) { sfx.whoosh(); if (tab === 'office') room?.officer?.mood('wave'); } };
const vStats = () => window.Stats.render($('#p-stats'), { st, UNITS, SECTIONS, confs, streak, pl, esc, plain: plainUa, term: termOf, retr: (k, t) => { try { return sched.get_retrievability(thaw(st.cards[k]), t, false) || 0; } catch (e) { return 0; } } });


/* ---------- Кабінет ---------- */
var entT, TITLE = document.title; let sayI = 0, typT = 0;
const LINES = () => { const n = dueKeys().length, nx = nextNode(), w = TERMS[(new Date().getDate() * 37 + sayI * 11) % TERMS.length], h = new Date().getHours(), hi = h < 5 ? 'Нічна зміна?' : h < 11 ? 'Доброго ранку!' : h < 18 ? 'Привіт!' : 'Доброго вечора!', cs = CASES.find(c => !st.cases[c.id]); return [lessons() ? n ? `${hi} ${pl(n, ['картка чекає', 'картки чекають', 'карток чекають'])} на повторення.` : nx ? `${hi} Готовий до уроку?` : `${hi} Усі уроки пройдено!` : `${hi} Почнімо з першого уроку.`, `Слово дня: ${w.en}, тобто «${plainUa(w)}».`, cs ? `Є нова справа: «${cs.ua}». Візьмешся?` : 'Усі справи закрито. Чиста робота!', `У тебе ${pl(st.pearls, ['жетон', 'жетони', 'жетонів'])}. Їх можна обміняти на спорядження.`, 'Погладь мене, я мурчу.', 'Мур-р… Дякую! Готовий до справи.']; };
const speak = first => { const L = LINES(), t = sayI === 5 ? L[5] : L[sayI % 5], el = $('#sayl'); clearInterval(typT); if (matchMedia('(prefers-reduced-motion: reduce)').matches || window.__still) { el.textContent = t; return; } let i = 0; typT = setInterval(() => { i += 2; el.textContent = t.slice(0, i); if (!first && i % 6 === 0) sfx.key(); if (i >= t.length) clearInterval(typT); }, 28); };
const vOffice = () => { const nx = nextNode(), g = st.days[dayKey()] || 0, i = nx ? [0, 1, 2, 3, 4].filter(k => isDone(nx[0].id, k)).length : 5; $('#mob').innerHTML = `<small>${nx ? `Рівень ${SECTIONS.findIndex(s => s.id === nx[0].sec) + 1}. ${LES[nx[1]][0]}` : 'Курс пройдено'}</small><b>${nx ? nx[0].name : 'Час повторити картки'}</b><div class="dots" role="img" aria-label="Пройдено ${i} з 5">${nx ? [0, 1, 2, 3, 4].map(k => `<i class="${isDone(nx[0].id, k) ? 'on' : k === nx[1] ? 'now' : ''}"></i>`).join('') : ''}</div>`;
  $('#mob2').innerHTML = `<button class="goal" data-tab="stats" aria-label="Ціль дня: ${g} з ${st.set.goal} XP. Відкрити статистику"><span>${ic(g >= st.set.goal ? 'i-check' : 'i-bolt')}Сьогодні</span><i><u style="width:${Math.min(100, g / st.set.goal * 100)}%"></u></i><b>${g} / ${st.set.goal} XP</b></button>`; $('#cont').textContent = nx ? (lessons() ? 'Продовжити' : 'Почати') : 'До карток'; homeX(); speak(true); };
const homeX = () => { const n = dueKeys().length, cs = CASES.find(x => !st.cases[x.id]), w = TERMS[(new Date().getDate() * 37) % TERMS.length]; $('#homex').innerHTML = `<h2>Що далі</h2><div class="acts3">${[['data-tab="review"', 'cards', '#4aa3ff', n ? 'Повторити слова' : 'Нові слова', n ? `${pl(n, ['картка чекає', 'картки чекають', 'карток чекають'])} на сьогодні` : '10 карток на сьогодні'], [cs ? `data-case="${cs.id}"` : 'data-tab="cases"', 'magnifier', '#ff9d2e', cs ? 'Розслідувати' : 'Архів справ', cs ? `Справа «${cs.ua}»` : 'Усі справи закрито'], ['data-mode="bolt"', 'bolt', '#ffd22e', 'Блискавка', st.best ? `60 секунд. Рекорд: ${st.best}` : 'Скільки встигнете за 60 секунд']].map(([d, a, k, l, t]) => `<button class="ac3" ${d} style="--k:${k}">${art(a)}<b>${l}</b><small>${t}</small></button>`).join('')}</div><h2>Слово дня</h2><div class="wod">${spk(w.en)}<div><em>Слово дня</em><b lang="en">${esc(w.en)}</b><span class="ipa">/${esc(w.ipa)}/</span><p>${esc(w.ua)}. ${esc(w.def)}</p></div>${art(UNITS.find(u => u.id === w.u).model)}</div>`; };
const pickSpot = k => { sfx.tap(); if (k === 'go') { const n = nextNode(); return n ? startLesson(...n) : nto('review'); } nto(k); };
const nto = k => { if (location.hash.slice(1) === k) return go(k); try { location.hash = k; } catch (e) { go(k); } };
const mount = () => { const c = octo('#hero'); c?.mood('wave'); room = { officer: c, pause(p) { if (c) c.paused = p; } }; };
addEventListener('hashchange', () => go(location.hash.slice(1)));

/* ---------- Шлях ---------- */
const COL = { a: ['#49a6ff', '#1f73d1'], b: ['#1fb8a6', '#0f8577'], c: ['#f59a23', '#c26f05'], d: ['#ef5d6c', '#bb3646'], e: ['#7b87f5', '#4f5bc9'] };
const QI = ['i-bolt', 'i-review', 'i-star', 'i-cases'], QC = ['#ffc91f', '#49a6ff', '#58c322', '#ef5d6c'];
const vPath = () => {
  const nx = nextNode(), wd = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  $('#rail').innerHTML = `<div class="pn"><h3>Курс</h3>${[['en', 'Англійська', 'EN'], ['ua', 'Терміни українською', 'UA']].map(([k, l, g]) => `<button class="pass" data-track="${k}" aria-pressed="${st.track === k}"><i>${g}</i><span><b>${l}</b><small>${Object.keys(st.done).filter(x => x.startsWith(k + ':')).length} зі 110 уроків</small></span></button>`).join('')}</div><div class="pn q3"><h3>${streak() ? 'Серія: ' + pl(streak(), ['день', 'дні', 'днів']) : 'Почніть серію сьогодні'}</h3>${wkH()}</div><div class="pn q3"><h3>Завдання дня</h3>${QUESTS().map(([, l, v, m], i) => `<div class="q ${v >= m ? 'dn' : ''}">${v >= m ? `<svg class="i" style="color:#58c322"><use href="#i-check"/></svg>` : art(['bolt', 'cards', 'badge', 'magnifier'][i])}<div>${l}<div class="bar"><i style="width:${Math.min(100, v / m * 100)}%"></i><b>${Math.min(v, m)} / ${m}</b></div></div></div>`).join('')}</div>`;
  LV ??= nx ? SECTIONS.findIndex(s => s.id === nx[0].sec) : 0; $('#lvs').innerHTML = SECTIONS.map((s, i) => `<button data-lv="${i}" aria-pressed="${i === LV}" style="--k:${COL[s.id][0]};--k2:${COL[s.id][1]}">Рівень ${i + 1}</button>`).join('') + `<button data-tab="cases">Справи</button>`;
  let un = 0; $('#secs').innerHTML = SECTIONS.map((s, si) => `<section class="sec ${si === LV ? 'on' : ''}" style="--k:${COL[s.id][0]};--k2:${COL[s.id][1]}"><div class="lvl">${s.topic}</div>${UNITS.filter(u => u.sec === s.id).map(u => {
    const cur = nx && nx[0] === u ? nx[1] : -1, m = un++ % 2 ? -1 : 1, XS = [0, 62, 88, 46, 0].map(x => x * m);
    return `<article class="unit"><div class="uh"><div><p>Рівень ${si + 1}, тема ${un}</p><h3>${u.name}</h3></div><button class="words" data-words="${u.id}" aria-label="Слова теми ${u.name}">${ic('i-dictionary')}<span>Слова</span></button></div><div class="path"><div class="mdl" aria-hidden="true" style="${m > 0 ? 'left:0' : 'right:0'}">${art(u.model)}</div>${XS.map((x, i) => {
      const dn = isDone(u.id, i), op = open(u.id, i), stars = st.done[dk(u.id, i)] || 0, y = 66 + i * 102;
      return `<button class="nd ${dn ? 'done' : op ? '' : 'lock'} ${i === cur ? 'cur' : ''}" style="--x:${x}px;top:${y}px" data-node="${u.id}:${i}" aria-label="${LES[i][0]}, ${u.name}${dn ? ', пройдено' : op ? '' : ', закрито'}">${ic(!op ? 'i-lock' : i === 4 ? 'i-cup' : dn ? (stars > 1 ? 'i-star' : 'i-check') : i === 3 ? 'i-loop' : 'i-star')}</button>${i === cur ? `<span class="go1" style="--x:${x}px;top:${y}px">${lessons() ? 'Далі' : 'Почати'}</span>` : i > 2 ? `<span class="nl" style="--x:${x}px;top:${y}px">${LES[i][0]}</span>` : ''}`;
    }).join('')}</div></article>`;
  }).join('')}</section>`).join('');
  { const c = $('.sec .nd.cur')?.closest('.unit')?.querySelector('.mdl'); if (c && (!mq.matches || c.closest('.sec.on'))) { const n = document.createElement('canvas'); n.className = 'mdl pcat'; n.style.cssText = c.style.cssText; n.setAttribute('aria-hidden', 'true'); c.replaceWith(n); octo(n, { dist: 7.2, cy: .03 })?.mood('wave'); } } if (!S && nx && SECTIONS[LV].id === nx[0].sec) requestAnimationFrame(() => { const u = $('.nd.cur')?.closest('.unit'); if (tab === 'path' && u && u !== $('.sec.on .unit')) scrollTo(0, u.getBoundingClientRect().top + scrollY - (mq.matches ? 62 : 14)); });
};
const openNode = (uid, i) => { const u = UNITS.find(x => x.id === uid); if (!open(uid, i)) { sfx.lock(); toast('Спершу пройдіть попередній урок або складіть контрольну'); return; } startLesson(u, i); };

/* ---------- Генерація вправ ---------- */
const near = t => { const u = UNITS.find(u => u.id === t.u); return (u ? u.terms : TERMS).filter(x => x.id !== t.id); };
const others = (t, n, f) => { const seen = new Set([f(t)]), out = []; for (const x of [...shuf(near(t)), ...pick(TERMS, 20)]) { if (x.id === t.id || seen.has(f(x))) continue; seen.add(f(x)); out.push(f(x)); if (out.length === n) break; } return out; };
const ch = (t, f, o) => ({ ...o, id: t.id, a: f(t), opts: shuf([f(t), ...others(t, 3, f)]) });
const words = s => s.replace(/[.?!;]+(?=\s|$)/g, '').replace(/,$/, '').split(/\s+/);
const bld = (id, a, ua, ex) => { const w = words(a), pool = ex || pick(TERMS, 3).map(x => x.form.split(' ')[0].toLowerCase()).filter(x => !w.includes(x)); return { t: 'build', id, a: w.join(' '), ua, bank: shuf([...w, ...pool]) }; };
const plainUa = t => t.ua.replace(/\s*\(.*?\)/g, '').split(/,\s*/)[0];
const EX = {
  intro: t => ({ t: 'intro', id: t.id }),
  uaOf: t => ch(t, x => x.ua, { t: 'choose', q: 'en' }),
  enOf: t => ch(t, x => x.en, { t: 'choose', q: 'ua' }),
  gap: t => t.gap ? ch(t, x => x.form || x.en, { t: 'choose', q: 'gap' }) : EX.enOf(t),
  def: t => ch(t, x => x.en, { t: 'choose', q: 'def' }),
  listen: t => canSay() ? ch(t, x => x.en, { t: 'choose', q: 'snd' }) : EX.enOf(t),
  type: t => ({ t: 'type', id: t.id, a: t.en }),
  build: t => t.ex && t.exu ? bld(t.id, t.ex, t.exu) : EX.type(t),
  match: (ts, tr) => ({ t: 'match', ids: ts.map(x => x.id), L: shuf(ts.map(x => x.id)), R: shuf(ts.map(x => x.id)), tr }),
  uTerm: t => ch(t, x => x.ua, { t: 'choose', q: 'udef' }),
  uDef: t => ch(t, x => x.def, { t: 'choose', q: 'uterm' }),
  uTf: t => { const ok = Math.random() < .5, o = ok ? t : pick(near(t), 1)[0]; return { t: 'tf', id: t.id, d: o.def, a: ok ? 'Так' : 'Ні', opts: ['Так', 'Ні'] }; },
  spell: t => { const a = plainUa(t).toLowerCase(); return /\s/.test(a) || a.length > 13 || a.length < 4 ? EX.uTerm(t) : { t: 'spell', id: t.id, a, bank: shuf([...a, ...pick([...'аоиенртсвк'], 2)]) }; }
};
const plan = (u, i, tr) => {
  const T = u.terms.slice(LES[i][1], LES[i][2]), q = [], hard = tr === 'en' ? ['gap', 'type', 'build', 'listen', 'def', 'enOf'] : ['uDef', 'spell', 'uTf', 'uTerm'];
  if (i < 3) { T.forEach((t, k) => { q.push(EX.intro(t), EX[tr === 'en' ? (k % 2 ? 'enOf' : 'uaOf') : 'uTerm'](t)); if (k % 2) q.push(EX[tr === 'en' ? 'uaOf' : 'uTf'](T[k - 1])); }); q.push(EX.match(T, tr)); const h = shuf(hard); shuf(T).forEach((t, k) => q.push(EX[h[k % h.length]](t))); if (tr === 'en') shuf(T).slice(0, 3).forEach(t => q.push(EX.build(t))); else shuf(T).slice(0, 3).forEach(t => q.push(EX.uDef(t))); }
  else if (i === 3) { const S = shuf(T); q.push(EX.match(S.slice(0, 5), tr)); S.forEach((t, k) => q.push(EX[hard[k % hard.length]](t))); q.push(EX.match(S.slice(5, 10), tr)); }
  else shuf(T).forEach((t, k) => q.push(EX[(tr === 'en' ? ['type', 'gap', 'build', 'def', 'listen'] : ['uDef', 'spell', 'uTerm'])[k % (tr === 'en' ? 5 : 3)]](t)));
  return q;
};

/* ---------- Сесія ---------- */
let S = null, po = null, back = null;
const play = $('#play');
const start = (o, resume) => { back ||= document.activeElement; S = resume || { hp: 5, max: 5, i: 0, bad: {}, seen: {}, right: 0, wrong: 0, combo: 0, t0: Date.now(), ...o, total: o.q.length }; play.hidden = false; $('#app').inert = true; room?.pause(true); sfx.duck(.35); document.body.style.overflow = 'hidden'; S.over ? finish() : render(); };
const close = () => { hush(); $('#toast').hidden = true; clearTimeout(dozeT); if (++fxN) { const c = $('#fx'); c.width = c.width; } clearInterval(S?.tick); S = null; po = null; play.hidden = true; play.innerHTML = ''; $('#app').inert = false; room?.pause(false); sfx.duck(1); document.body.style.overflow = ''; go(tab, true); try { back?.focus({ preventScroll: true }); } catch (e) { } back = null; };
const startLesson = (u, i) => (LV = null) || start({ kind: 'lesson', u: u.id, n: i, tr: st.track, name: `${u.name}: ${LES[i][0].toLowerCase()}`, q: plan(u, i, st.track), hp: i === 4 ? 3 : 5, max: i === 4 ? 3 : 5 });
const frame = (body, foot, wide) => { play.innerHTML = `<div class="ptop"><button class="x" data-quit aria-label="Закрити">${ic('i-x')}</button><div class="bar pg" role="progressbar" aria-label="Поступ" aria-valuenow="${Math.round(S.i / S.q.length * 100)}"><i style="width:${S.kind === 'bolt' ? 100 : S.pw || 0}%"></i></div>${S.kind === 'bolt' ? `<b id="clock">60</b>` : S.kind === 'case' ? '' : `<span class="hp">${ic('i-heart')}${S.hp}</span>`}</div><div class="pbody"><div class="pin ${wide ? 'wide' : ''}">${body}</div></div><div class="pfoot" id="foot"><div>${foot}</div></div>`; if (S.kind !== 'bolt') { const w = Math.min(100, S.i / S.q.length * 100), b = $('.pg i', play); S.pw = w; void b.offsetWidth; b.style.width = w + '%'; } if (S.li !== S.i) { S.li = S.i; $('.pin', play).classList.add('sl'); } };
const chk = (dis = true, l = 'Перевірити') => `<span></span><button class="btn" id="check" ${dis ? 'disabled' : ''}>${l}</button>`;
const HINTS = 3, canHint = () => S.kind !== 'bolt' && S.kind !== 'case' && ['choose', 'type', 'build', 'spell'].includes(cur()?.t) && (S.hints ?? HINTS) > 0;
const ask = (lbl, html, no) => `<h2 class="qt">${lbl}</h2><div class="ask"><button class="cat" data-cat aria-label="${!no && canHint() ? 'Попросити підказку в котика' : 'Погладити котика'}"><canvas id="po"></canvas>${!no && canHint() ? `<em>${ic('i-bolt')}Підказка ${S.hints ?? HINTS}</em>` : ''}</button><div class="say">${html}</div></div>`;
const optH = (o, i, en) => `<button class="opt" data-opt="${i}" aria-pressed="false" ${en ? 'lang="en"' : ''}>${esc(o)}</button>`;
let sel = null, locked = false;
const T = id => BY[id] || st.own.find(o => o.id === id) || {};
const render = () => {
  sel = null; locked = false; if (S.kind === 'case') return renderCase();
  if (S.i >= S.q.length) return finish(); const x = S.q[S.i], t = T(x.id);
  if (x.t === 'intro') {
    const en = S.tr === 'en', md = art(UNITS.find(u => u.id === t.u)?.model || 'blocks'); frame(ask('Нове слово', en ? `<span class="nw" lang="en">${esc(t.en)}</span><span class="nr">${spk(t.en)}<span class="ipa">/${esc(t.ipa)}/</span></span><span class="nt">${esc(t.ua)}</span>` : `<span class="nw">${esc(t.ua)}</span><span class="ipa" lang="en">${esc(t.en)}</span>`, 1) + `<div class="nwd"><p>${esc(t.def)}</p>${md}</div><div class="ex">${en ? `<b lang="en">${esc(t.ex)}</b><br>` : ''}${esc(t.exu)}</div>`, chk(false, 'Зрозуміло')); if (en) say(t.en);
  } else if (x.t === 'choose') {
    const q = { en: ['Що це означає?', `<span class="sp">${spk(t.en)}<span lang="en">${esc(t.en)}</span></span>`], ua: ['Виберіть англійською', esc(t.ua)], gap: ['Доповніть речення', `<span lang="en">${gloss(t.gap)}</span><span class="lbl">${esc(t.exu)}</span>`], def: ['Який це термін?', esc(t.def)], snd: ['Що ви чуєте?', `<span class="sp">${spk(t.en).replace('class="ic"', 'class="ic big"')}<button class="ic" data-slow="${esc(t.en)}" aria-label="Повільно">${ic('i-slow')}</button></span>`], udef: ['Який термін відповідає означенню?', esc(t.def)], uterm: ['Виберіть означення', esc(t.ua)] }[x.q];
    frame(ask(...q) + `<div class="opts ${x.opts.every(o => o.length < 26) ? 'g' : ''}">${x.opts.map((o, i) => optH(o, i, /ua|gap|def|snd/.test(x.q) && !/^u(def|term)$/.test(x.q))).join('')}</div>`, x.q === 'snd' ? chk().replace('<span></span>', '<button class="skip" data-skip>Зараз не можу слухати</button>') : chk()); if (x.q === 'snd' || x.q === 'en') say(t.en);
  } else if (x.t === 'tf') frame(ask('Чи правильне це означення?', `${esc(t.ua)}<br><span style="font-weight:500">${esc(x.d)}</span>`) + `<div class="opts g">${x.opts.map((o, i) => optH(o, i)).join('')}</div>`, chk());
  else if (x.t === 'type') { frame(ask('Напишіть англійською', `${esc(t.ua)}<span class="lbl">${esc(t.def)}</span>`) + `<input class="fld" id="typ" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Відповідь англійською" style="min-height:60px;font-size:21px;font-weight:700">`, chk()); $('#typ').focus(); }
  else if (x.t === 'build' || x.t === 'spell') { sel = []; frame(ask(x.t === 'build' ? 'Складіть речення англійською' : 'Складіть термін із літер', esc(x.t === 'build' ? x.ua : t.def)) + `<div class="line" id="line" aria-label="Ваша відповідь"></div><div class="bank" id="bank"></div>`, chk()); tiles(); }
  else if (x.t === 'match') { S.mt = { l: null, r: null, ok: [] }; const f = tr => id => tr === 'en' ? [T(id).en, T(id).ua] : [plainUa(T(id)), T(id).def.split(/[;,.]/)[0]]; const g = f(x.tr); frame(ask("З'єднайте пари", 'Торкніться слова, а потім його перекладу.', 1) + `<div class="opts g mt" style="align-items:start"><div class="opts">${x.L.map(i => `<button class="opt" data-l="${i}" aria-pressed="false">${esc(g(i)[0])}</button>`).join('')}</div><div class="opts">${x.R.map(i => `<button class="opt" data-r="${i}" aria-pressed="false">${esc(g(i)[1])}</button>`).join('')}</div></div>`, chk()); }
  po = octo('#po', { dist: 3.3, cy: .74 }); po?.mood(x.t === 'intro' ? 'wave' : ['type', 'build', 'spell'].includes(x.t) ? 'think' : 'idle'); doze();
};
let dozeT; const doze = () => { clearTimeout(dozeT); dozeT = setTimeout(() => { if (S && !S.over) po?.mood('sleep'); else if (tab === 'office') { room?.officer?.mood('sleep'); $('#sayl').textContent = 'Хр-р… мур-р…'; } }, 40000); };
['pointerdown', 'keydown'].forEach(k => addEventListener(k, () => { if (po?.state === 'sleep') po.mood('idle'); if (room?.officer?.state === 'sleep') { room.officer.mood('wow'); speak(); } doze(); }, { capture: true, passive: true }));
const pet = c => { sfx.purr(); c?.mood('happy'); };
const hint = () => { const x = cur(), n = S.hints ?? HINTS; if (locked || !canHint()) return pet(po); S.hints = n - 1; const e = $('.cat em'); if (e) e.innerHTML = `${ic('i-bolt')}Підказка ${n - 1}`; if (n === 1) e?.remove(); sfx.flip(); po?.mood('wow');
  if (x.t === 'choose') { const bad = shuf($$('#play .opt').filter((b, i) => x.opts[i] !== x.a)).slice(0, 2); bad.forEach(b => { b.disabled = true; b.classList.add('gone'); if (b.getAttribute('aria-pressed') === 'true') { b.setAttribute('aria-pressed', false); sel = null; $('#check').disabled = true; } }); }
  else if (x.t === 'type') { const i = $('#typ'); i.placeholder = x.a.slice(0, Math.min(x.a.length, (i.placeholder.length || 0) + 2)) + (x.a.length > 2 ? '…' : ''); i.value = ''; $('#check').disabled = true; i.focus(); }
  else { const w = x.t === 'spell' ? [...x.a] : x.a.split(' '); let k = 0; while (k < sel.length && x.bank[sel[k]] === w[k]) k++; sel = sel.slice(0, k); const j = x.bank.findIndex((v, i) => v === w[k] && !sel.includes(i)); if (j >= 0) sel.push(j); tiles(); } };
const tiles = () => { const x = cur(), sp = x.t === 'spell'; $('#line').innerHTML = sel.map((b, i) => `<button class="chip" data-un="${i}">${esc(x.bank[b])}</button>`).join(''); $('#bank').innerHTML = x.bank.map((w, i) => `<button class="chip" data-tile="${i}" ${sel.includes(i) ? 'disabled' : ''} ${sp ? 'style="min-width:46px"' : 'lang="en"'}>${esc(w)}</button>`).join(''); $('#check').disabled = !sel.length; };
const cur = () => S.kind === 'case' ? S.steps[S.i] : S.q[S.i];
const norm = s => s.toLowerCase().replace(/[’`]/g, "'").replace(/organiz/g, 'organis').replace(/licens/g, 'licenc').replace(/[^a-z0-9'а-яіїєґ]+/g, ' ').replace(/^(to|a|an|the) /, '').trim();
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const cheer = n => { $('.cheer')?.remove(); const d = document.createElement('div'); d.className = 'cheer'; d.setAttribute('role', 'status'); d.innerHTML = `<canvas id="chc" aria-hidden="true"></canvas><b>${n} поспіль!</b><span>${['Нюх як у детектива', 'Жоден гаманець не сховається', 'Котик у захваті', 'Біржі вже нервують'][(n / 5 - 1) % 4]}</span>`; play.append(d); octo('#chc', { dist: 7.4, cy: .02, notab: 1 })?.mood('happy'); setTimeout(() => sfx.purr(), 500); setTimeout(() => d.remove(), 2300); };
const verdict = (ok, ans, note) => {
  locked = true; const x = cur(), f = $('#foot'); f.className = 'pfoot ' + (ok ? 'ok' : 'no');
  const good = ['Мур-р, точно!', 'Так тримати!', 'Є контакт!', 'Слід узято!', 'Лапи вгору!', 'Чиста робота!'][S.right % 6]; f.innerHTML = `<div><div><b>${ok ? good : 'Правильна відповідь'}</b>${ok ? '' : `<p><b style="font-size:17px">${esc(ans)}</b></p>`}${note ? `<p>${esc(note)}</p>` : ''}</div><button class="btn" id="next">Далі</button></div>`; $('#next').focus();
  logAns(x, ok); ok ? x.t === 'match' ? sfx.combo() : sfx.ok(S.combo + 1) : sfx.no(); po?.mood(ok ? 'happy' : 'sad');
  if (ok) { S.right++; S.combo++; if (S.combo % 5 === 0) { S.kind === 'bolt' ? toast(`${S.combo} поспіль!`) : cheer(S.combo); setTimeout(() => sfx.combo(), 260); } } else { S.wrong++; S.combo = 0; if (S.kind !== 'case' && S.kind !== 'bolt') { S.hp--; const h = $('.hp'); if (h) h.innerHTML = ic('i-heart') + S.hp; } }
  if (x.id) { S.seen[x.id] = 1; if (!ok) { S.bad[x.id] = (S.bad[x.id] || 0) + 1; if (S.q && !(S.kind === 'lesson' && S.n === 4) && S.bad[x.id] < 3) S.q.push({ ...x, ...(x.opts ? { opts: shuf(x.opts) } : {}) }); } }
};
const check = () => {
  if (locked) return next(); const x = cur(), t = T(x.id);
  if (x.t === 'intro') { S.seen[x.id] = 1; return next(); }
  if (x.t === 'choose' || x.t === 'tf' || x.k === 'pick') { if (sel == null) return; const ok = x.opts[sel] === x.a; $$('#play .opt').forEach((b, i) => { b.disabled = true; if (x.opts[i] === x.a) b.classList.add('ok'); else if (i === sel) b.classList.add('no'); }); const en = x.t === 'choose' && !/^u/.test(x.q) ? `${t.en}: ${t.ua}` : ''; if (/gap/.test(x.q)) say(t.ex); return verdict(ok, x.a, x.why || (ok ? '' : x.t === 'tf' ? t.def : en !== x.a ? en : '')); }
  if (x.t === 'type') { const v = $('#typ').value, a = norm(v), b = norm(x.a); if (!a) return; $('#typ').disabled = true; const d = lev(a, b), ok = d === 0 || (b.length > 5 && d === 1); say(x.a); return verdict(ok, x.a, ok && d ? `Описка. Правильно: ${x.a}` : ok ? '' : t.ipa ? `/${t.ipa}/` : ''); }
  if (x.t === 'build' || x.t === 'spell' || x.k === 'build') { if (!sel.length) return; const j = x.t === 'spell' ? '' : ' ', v = sel.map(i => x.bank[i]).join(j), ok = norm(v) === norm(x.a); $$('#play .chip').forEach(b => b.disabled = true); $$('#line .chip').forEach(b => { b.style.opacity = 1; b.style.borderColor = ok ? 'var(--ok)' : 'var(--no)'; }); if (x.t !== 'spell') say(x.a); return verdict(ok, x.a); }
  if (x.k === 'node') { if (sel == null) return; const ok = sel === x.a; $$('.gn').forEach(b => { b.disabled = true; b.classList.remove('sel'); if (b.dataset.gn === x.a) b.classList.add('ok'); else if (b.dataset.gn === sel) b.classList.add('no'); }); return verdict(ok, CASES.find(c => c.id === S.id).nodes.find(n => n[0] === x.a)[4], x.why); }
};
const next = () => { S.i++; if (S.kind === 'lesson' && S.hp <= 0) return fail(); render(); };
const matchTap = b => { const m = S.mt, x = cur(), side = b.dataset.l ? 'l' : 'r', id = b.dataset[side]; if (m.ok.includes(id) && b.classList.contains('gone')) return; $$(`#play [data-${side}]`).forEach(e => e.setAttribute('aria-pressed', e === b)); m[side] = id; sfx.tap(); if (side === 'l' && x.tr === 'en') say(T(id).en); if (!m.l || !m.r) return; const L = $(`#play [data-l="${m.l}"]`), R = $(`#play [data-r="${m.r}"]`); if (m.l === m.r) { m.ok.push(m.l);[L, R].forEach(e => { e.classList.add('ok', 'gone'); e.disabled = true; }); if (m.ok.length < x.ids.length) sfx.match(m.ok.length - 1); S.seen[m.l] = 1; if (m.ok.length === x.ids.length) verdict(true); } else { [L, R].forEach(e => { e.classList.add('no'); setTimeout(() => e.classList.remove('no'), 380); }); sfx.no(); logAns(x, false); S.bad[m.l] = (S.bad[m.l] || 0) + 1; } [L, R].forEach(e => e.setAttribute('aria-pressed', false)); m.l = m.r = null; };
const fail = () => { hush(); sfx.fail(); lg({ sec: Math.min(1800, Math.round((Date.now() - S.t0) / 1000)) }); play.innerHTML = `<div></div><div class="pbody"><div class="pin"><div class="end"><canvas class="o" id="eo"></canvas><h1>Спроби скінчилися</h1><p>Помилки вже записано. Перегляньте слова й спробуйте ще раз, чекати не треба.</p>${wrongList()}</div></div></div><div class="pfoot"><div><button class="btn gh" data-quit2>На шлях</button><button class="btn" id="again">Ще раз</button></div></div>`; grade(true); save(); const o = octo('#eo', { dist: 7.8, cy: .03 }); o?.mood('sad'); $('#again').onclick = () => { const s = S; startLesson(UNITS.find(u => u.id === s.u), s.n); }; };
const wrongList = () => { const w = Object.keys(S.bad).map(T).filter(t => t.en); return w.length ? `<p style="max-width:52ch"><b>Повторити:</b> ${w.map(t => S.tr === 'ua' ? esc(plainUa(t)) : `<span lang="en">${esc(t.en)}</span> (${esc(plainUa(t))})`).join(', ')}</p>` : ''; };
const grade = failed => { if (S.graded) return; S.graded = true; Object.keys(S.seen).forEach(id => { if (!T(id).en) return; const b = S.bad[id] || 0, k = key(id, S.tr || st.track); if (failed && !b) return; rate(k, b >= 2 ? 1 : b ? 2 : 3, days); }); };
const finish = () => {
  hush(); clearInterval(S.tick);
  if (!S.over) {
    const perf = !S.wrong && !Object.keys(S.bad).length; S.perf = perf; const d = today();
    S.xp = S.kind === 'bolt' ? S.right : S.kind === 'case' ? 30 + (perf ? 15 : 0) : S.kind === 'lesson' ? (S.n === 4 ? 25 : 15) + (perf ? 10 : 0) : 10;
    if (S.kind !== 'bolt') grade(); if (S.kind === 'lesson') { const k = dk(S.u, S.n, S.tr); st.done[k] = Math.max(st.done[k] || 0, perf ? 2 : 1); if (S.n === 4) for (let i = 0; i < 4; i++) st.done[dk(S.u, i, S.tr)] ||= 1; d.les++; if (perf) d.perf++; }
    if (S.kind === 'case') { st.cases[S.id] = Math.max(st.cases[S.id] || 0, perf ? 3 : S.wrong < 3 ? 2 : 1); d.cas++; } if (S.kind === 'bolt') { S.rec = S.right > st.best; st.best = Math.max(st.best, S.right); }
    gain(S.xp); st.pearls += S.kind === 'bolt' ? 0 : perf ? 8 : 5; S.blk = mine(S.name, S.xp); S.sec = Math.round((Date.now() - S.t0) / 1000); S.over = true; lg({ sec: Math.min(S.sec, 1800) }); settle(); save(); sfx.win(); setTimeout(() => sfx.mint(), 900); confetti();
  }
  play.innerHTML = `<div></div><div class="pbody"><div class="pin"><div class="end"><canvas class="o" id="eo"></canvas><h1>${S.kind === 'case' ? 'Справу розкрито' : S.kind === 'bolt' ? `${S.right} за хвилину` : S.perf ? 'Без жодної помилки' : 'Пройдено'}</h1>${S.rec ? '<p>Новий рекорд.</p>' : ''}<div class="fin"><div style="--c0:#ffc91f"><span>Досвід</span><b>${ic('i-bolt')}${S.xp}</b></div><div style="--c0:#58c322"><span>Точність</span><b>${ic('i-check')}${Math.round(S.right / Math.max(1, S.right + S.wrong) * 100)}%</b></div><div style="--c0:#49a6ff"><span>Час</span><b>${Math.floor(S.sec / 60)}:${String(S.sec % 60).padStart(2, '0')}</b></div></div>${wrongList()}<p>Результат записано у ваш ланцюг знань:</p>${blk(S.blk)}</div></div></div><div class="pfoot"><div><span></span><button class="btn co" data-quit2>Продовжити</button></div></div>`;
  const o = octo('#eo', { dist: 7.8, cy: .03 }); o?.mood('salute'); $('[data-quit2]').focus();
};

/* ---------- Режими ---------- */
const known = () => { const k = TERMS.filter(t => st.cards[key(t.id)]); return k.length >= 8 ? k : UNITS[0].terms; };
const MODES = {
  bolt: ['Блискавка', 'Якнайбільше відповідей за 60 секунд', 'i-bolt', '#1d62c9', () => { const ts = known(), q = Array.from({ length: 80 }, (_, i) => EX[st.track === 'en' ? (i % 2 ? 'enOf' : 'uaOf') : 'uTerm'](ts[Math.random() * ts.length | 0])); start({ kind: 'bolt', tr: st.track, name: 'Блискавка', q, end: Date.now() + 60000 }); S.tick = setInterval(() => { if (!S) return; const l = Math.ceil((S.end - Date.now()) / 1000), c = $('#clock'); if (c) c.textContent = Math.max(0, l); if (l <= 0) finish(); }, 250); }],
  weak: ['Слабкі слова', 'Терміни, у яких ви помиляєтеся найчастіше', 'i-loop', '#8c2446', () => { const ks = Object.keys(st.cards).filter(k => k.startsWith(pre()) && termOf(k)).sort((a, b) => (st.cards[b].lapses - st.cards[a].lapses) || (st.cards[b].difficulty - st.cards[a].difficulty)).slice(0, 10); if (ks.length < 4) return toast('Спершу пройдіть хоча б один урок'); const h = st.track === 'en' ? ['type', 'gap', 'build', 'enOf'] : ['uDef', 'uTerm', 'spell', 'uTf']; start({ kind: 'mix', tr: st.track, name: 'Слабкі слова', q: ks.map((k, i) => EX[h[i % 4]](termOf(k))) }); }],
  ear: ['На слух', 'Розпізнавайте терміни у вимові', 'i-snd', '#1b7a9c', () => { if (!canSay()) return toast('У цьому браузері немає англійського голосу'); start({ kind: 'mix', tr: 'en', name: 'На слух', q: pick(known(), 12).map(t => EX.listen(t)) }); }],
  letter: ['Лист біржі', 'Складайте готові фрази для офіційних запитів', 'i-mail', '#3a3f9e', () => start({ kind: 'mix', tr: 'en', name: 'Лист біржі', q: pick(PHRASES.flatMap(p => p[1]), 8).map(([e, u]) => bld(null, e, u)) })]
};

/* ---------- Картки ---------- */
let R = null, nap = null;
const vReview = () => {
  const due = dueKeys(), d = today(), nw = freshKeys(Math.max(0, 10 - (d.fresh || 0)));
  R = { q: [...due, ...nw], flip: false, n: 0 }; card(); fore();
  $('#modes').innerHTML = Object.entries(MODES).map(([k, m]) => `<button class="mode" data-mode="${k}" style="background:${m[3]}">${ic(m[2])}<b>${m[0]}</b><span>${m[1]}${k === 'bolt' && st.best ? `. Рекорд: ${st.best}` : ''}</span></button>`).join('');
};
const fore = () => { const ks = Object.keys(st.cards).filter(k => k.startsWith(pre())), c = Array(7).fill(0); const t0 = new Date(); t0.setHours(0, 0, 0, 0); ks.forEach(k => { const n = Math.max(0, Math.floor((st.cards[k].due - t0) / 864e5)); if (n < 7) c[n]++; }); const m = Math.max(...c, 1), cf = [1, 2, 3, 4, 5, 6].map(n => ks.filter(k => confs(k) === n).length); $('#fore').innerHTML = `<h3>Повторення на тиждень</h3><div class="fore">${c.map((n, i) => `<div>${n || ''}<i style="height:${n / m * 70}%"></i>${i ? addDay(i).toLocaleDateString('uk-UA', { weekday: 'short' }) : 'нині'}</div>`).join('')}</div><h3 style="margin-top:20px">Підтвердження</h3><p style="font-size:15px;color:var(--soft);margin:4px 0 10px">Що довше пам'ятаєте слово, то більше підтверджень, як у транзакції.</p>${cf.map((n, i) => `<div style="display:grid;grid-template-columns:22px 1fr 34px;gap:8px;align-items:center;font-size:14px">${i + 1}<div class="bar" style="margin:3px 0;height:12px"><i style="width:${ks.length ? n / ks.length * 100 : 0}%;background:var(--coral)"></i></div>${n}</div>`).join('')}`; };
const card = () => {
  const k = R.q[0], el = $('#deck'); if (!k) { el.innerHTML = `<div class="napb"><button class="cat" data-nap aria-label="Погладити котика"><canvas id="napc"></canvas></button><div class="big">На зараз усе</div><p class="d">${R.n ? `Повторено ${pl(R.n, ['картку', 'картки', 'карток'])}. ` : ''}Наступні картки з'являться за розкладом.</p><button class="btn" data-more>Ще 10 нових слів</button></div>`; nap = octo('#napc', { dist: 3.4, cy: .74 }); nap?.mood('sleep'); return; }
  const t = termOf(k), en = st.track === 'en', rev = en && st.cards[k]?.state === 2 && st.cards[k].reps % 2, isNew = !st.cards[k];
  const e = `<div class="big" lang="en">${esc(t.en)}</div>${t.ipa ? `<span class="ipa" style="color:inherit">/${esc(t.ipa)}/</span>` : ''}`, u = `<div class="big">${esc(t.ua)}</div>`;
  R.flip = false; R.t = Date.now(); el.innerHTML = `<p style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:10px"><span>${isNew ? 'Нове слово' : 'Повторення'}</span><span>Залишилося ${R.q.length}</span></p><button class="flip" id="flip" aria-label="Перевернути картку"><span><span class="face f">${en ? (rev ? u : e) : u}<span class="d">Натисніть, щоб перевернути</span></span><span class="face r">${en ? (rev ? e : u) : `<span class="d" style="font-size:20px;font-weight:700">${esc(t.def)}</span>`}${en ? `<span class="d">${esc(t.def || '')}</span>${t.ex ? `<span class="d"><b lang="en">${esc(t.ex)}</b><br>${esc(t.exu)}</span>` : ''}` : `<span class="d" lang="en">${esc(t.en)}</span>`}</span></span></button><div id="rt" style="display:flex;justify-content:center;gap:12px;margin-top:24px">${en && !rev ? spk(t.en) : ''}<button class="btn" id="show">Показати відповідь</button></div>`;
};
const flip = () => { if (!R?.q[0]) return; const k = R.q[0], f = $('#flip'); f.classList.toggle('on'); sfx.flip(); if (R.flip) return; R.flip = true; if (st.track === 'en') say(termOf(k).en); const p = sched.repeat(cardOf(k), new Date()); $('#rt').outerHTML = `<div class="rate" id="rt">${[[1, 'Не знаю', '#ff9aa0'], [2, 'Важко', '#ffd08a'], [3, 'Добре', '#9be8bd'], [4, 'Легко', '#a5e4f5']].map(([g, l, c]) => `<button data-rate="${g}" style="background:${c}">${l}<small>${inText(p[g].card.due)}</small></button>`).join('')}</div>`; };
const rateCard = g => { sfx.rate(g); lg({ rev: 1, sec: Math.min(60, Math.round((Date.now() - (R.t || Date.now())) / 1000)), ...(g > 1 ? { ok: 1 } : { no: 1 }) }); const k = R.q.shift(), d = today(); if (!st.cards[k]) d.fresh++; rate(k, g); d.rev++; R.n++; if (st.cards[k].due - Date.now() < 12e5) R.q.splice(Math.min(R.q.length, g === 1 ? 4 : 9), 0, k); gain(g === 1 ? 1 : 2); settle(); save(); nav(); card(); fore(); $('#show')?.focus({ preventScroll: true }); };

/* ---------- Справи ---------- */
const mapSvg = c => { const N = Object.fromEntries(c.nodes.map(n => [n[0], n])); const X = n => 24 + n[1] * 2.52, Y = n => 18 + n[2] * 1.14; return `<svg class="map" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:var(--${['a', 'b', 'c', 'd', 'e'][CASES.indexOf(c) % 5]})"><g stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round">${c.edges.map(([a, b]) => `<path d="M${X(N[a])} ${Y(N[a])}L${X(N[b])} ${Y(N[b])}"/>`).join('')}</g>${c.nodes.map(n => `<circle cx="${X(n)}" cy="${Y(n)}" r="15" fill="${n[3] === 'person' || n[3] === 'company' ? '#ffc933' : n[3] === 'exchange' ? '#6db8ff' : '#fff'}"/><svg x="${X(n) - 9}" y="${Y(n) - 9}" width="18" height="18" color="#0c2230"><use href="#n-${n[3]}"/></svg>`).join('')}</svg>`; };
const vCases = () => { const L = lessons(); $('#caseg').innerHTML = CASES.map(c => `<button class="case" data-case="${c.id}">${mapSvg(c)}<span class="in"><b lang="en">${c.title}</b><span>${c.ua}. ${c.kind}</span><small>${st.cases[c.id] ? `Закрито, ${['', 'є над чим працювати', 'добре', 'без помилок'][st.cases[c.id]]}` : `Рівень ${c.level}, ${pl(c.steps.length, ['крок', 'кроки', 'кроків'])}${c.need > L ? `. Радимо після ${pl(c.need, ['уроку', 'уроків', 'уроків'])}` : ''}`}</small></span></button>`).join(''); };
const startCase = id => { const c = CASES.find(x => x.id === id); start({ kind: 'case', id, tr: 'en', name: `Справа: ${c.ua}`, q: c.steps, steps: c.steps.map(s => s.k === 'pick' ? { ...s, opts: shuf([s.a, ...s.opts]) } : s.k === 'build' ? { ...s, bank: shuf([...words(s.a), ...s.extra]) } : s) }); };
let glRe; const gloss = s => { glRe ||= new RegExp('\\b(' + TERMS.flatMap(t => [t.en.replace(/^to /, ''), t.form]).filter((x, i, a) => x.length > 3 && a.indexOf(x) === i).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')s?\\b', 'gi'); return esc(s).replace(glRe, (m, w) => { const l = w.toLowerCase(), t = TERMS.find(t => t.en.replace(/^to /, '').toLowerCase() === l || t.form.toLowerCase() === l); return t ? `<button class="gl" data-gl="${t.id}">${m}</button>` : m; }); };
const renderCase = () => {
  const c = CASES.find(x => x.id === S.id), x = S.steps[S.i]; if (!x) return finish(); const vis = c.nodes.filter(n => n[6] <= S.i), N = Object.fromEntries(vis.map(n => [n[0], n])), X = n => n[1] * .88 + 6, Y = n => n[2] * .78 + 9;
  frame(`<div><h1 lang="en" style="font-size:30px">${c.title}</h1><p class="brief" lang="en" style="margin-top:8px">${gloss(c.brief)}</p><p style="color:var(--soft);font-size:14px;margin-top:4px">Натисніть підкреслене слово, щоб побачити переклад.</p></div><div class="gwrap"><div class="gr"><svg class="e" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${c.edges.filter(([a, b]) => N[a] && N[b]).map(([a, b]) => { const d = `M${X(N[a])} ${Y(N[a])}L${X(N[b])} ${Y(N[b])}`; return `<path d="${d}" stroke="#fff" stroke-opacity=".35" stroke-width="4" vector-effect="non-scaling-stroke"/><path class="flow" d="${d}" stroke="#ffc933" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>${vis.map(n => `<button class="gn ${n[6] === S.i && S.i ? 'pop' : ''}" data-gn="${n[0]}" lang="en" style="left:${X(n)}%;top:${Y(n)}%" ${x.k === 'node' ? '' : 'disabled'}><i>${ic('n-' + n[3])}</i><b>${esc(n[4])}</b>${esc(n[5])}</button>`).join('')}</div></div><div class="say" style="background:var(--wash)">${x.k === 'build' ? esc(x.q) : `<span lang="en">${gloss(x.q)}</span><span class="lbl">${esc(x.qa)}</span>`}</div>${x.k === 'pick' ? `<div class="opts g">${x.opts.map((o, i) => optH(o, i, 1)).join('')}</div>` : x.k === 'build' ? '<div class="line" id="line"></div><div class="bank" id="bank"></div>' : ''}`, chk(), true);
  if (x.k === 'build') { sel = []; tiles(); }
};

/* ---------- Словник ---------- */
let D = { t: 'terms', q: '', u: '', lim: 40, open: null };
const vDict = () => { $('#dtabs').innerHTML = [['terms', 'Терміни'], ['phr', 'Фрази'], ['own', 'Мої слова']].map(([k, l]) => `<button data-dt="${k}" aria-pressed="${D.t === k}">${l}</button>`).join('');
  if (D.t === 'terms') { $('#dict').innerHTML = `<div class="tools"><input class="fld" id="dq" type="search" placeholder="Пошук англійською або українською" aria-label="Пошук" value="${esc(D.q)}"><select class="fld" id="du" aria-label="Розділ"><option value="">Усі розділи</option>${SECTIONS.map(s => `<optgroup label="${s.topic}">${UNITS.filter(u => u.sec === s.id).map(u => `<option value="${u.id}" ${D.u === u.id ? 'selected' : ''}>${u.name}</option>`).join('')}</optgroup>`).join('')}</select><button class="btn gh sm" id="anki">${dl ? 'Завантажити для Anki' : 'Скопіювати для Anki'}</button></div><div id="list" style="margin-top:14px"></div>`; dlist(); }
  else if (D.t === 'phr') $('#dict').innerHTML = `<p class="lede">Готові речення для запитів. Перевірте факти та підстави перед надсиланням.</p>` + PHRASES.map(([h, p]) => `<h2>${h}</h2>${p.map(([e, u]) => `<div class="ph">${spk(e) || '<span></span>'}<div><b lang="en">${esc(e)}</b>${esc(u)}</div><button class="ic" data-copy="${esc(e)}" aria-label="Скопіювати">${ic('i-copy')}</button></div>`).join('')}`).join('');
  else $('#dict').innerHTML = `<p class="lede">Додайте слова зі своїх справ. Вони потраплять у картки першими.</p><form id="own" class="tools"><input class="fld" id="oe" lang="en" required maxlength="80" placeholder="Англійською" aria-label="Англійською"><input class="fld" id="ou" required maxlength="120" placeholder="Українською" aria-label="Українською"><input class="fld" id="od" maxlength="240" placeholder="Означення або приклад (необов'язково)" aria-label="Означення"><button class="btn sm">Додати</button></form><div style="margin-top:14px">${st.own.length ? st.own.map(o => `<div class="ph">${spk(o.en) || '<span></span>'}<div><b lang="en">${esc(o.en)}</b>${esc(o.ua)}${o.def ? `. ${esc(o.def)}` : ''}</div><button class="x" data-del="${esc(o.id)}" aria-label="Видалити ${esc(o.en)}">${ic('i-x')}</button></div>`).join('') : '<p style="color:var(--soft)">Тут поки порожньо. Наприклад, додайте термін із листа, який сьогодні довелося перекладати.</p>'}</div>`; };
const dfound = () => { const q = D.q.toLowerCase().trim(); return TERMS.filter(t => (!D.u || t.u === D.u) && (!q || (t.en + ' ' + t.ua + ' ' + t.def).toLowerCase().includes(q))).sort((a, b) => D.u ? 0 : a.en.replace(/^to /, '').localeCompare(b.en.replace(/^to /, ''))); };
const dlist = () => { const f = dfound(); $('#list').innerHTML = `<p style="color:var(--soft);margin-bottom:6px">${pl(f.length, ['термін', 'терміни', 'термінів'])}</p>` + f.slice(0, D.lim).map(t => `<div class="term"><button data-term="${t.id}" aria-expanded="${D.open === t.id}"><span class="en" lang="en">${esc(t.en)}</span><span>${esc(t.ua)}</span>${confHTML(key(t.id))}</button>${D.open === t.id ? `<div class="more"><div style="display:flex;gap:12px;align-items:center">${spk(t.en)}<span class="ipa">/${esc(t.ipa)}/</span><span style="color:var(--soft)">${UNITS.find(u => u.id === t.u).name}</span></div><p>${esc(t.def)}</p><div class="ex"><b lang="en">${esc(t.ex)}</b><br>${esc(t.exu)}</div></div>` : ''}</div>`).join('') + (f.length > D.lim ? '<button class="btn gh" id="dmore" style="margin-top:20px">Показати ще</button>' : ''); };
let dl = null; const copy = async (t, m = 'Скопійовано') => { try { await navigator.clipboard.writeText(t); toast(m); } catch (e) { toast('Браузер не дозволив копіювання'); } };
const anki = async () => { const s = [...st.own.filter(o => !D.u && !D.q), ...dfound()].map(t => [t.en, t.ua, t.ipa ? `/${t.ipa}/` : '', t.def || '', t.ex || '', t.exu || ''].map(x => x.replace(/\t/g, ' ')).join('\t')).join('\n'); if (dl) { try { await dl.save({ filename: 'vuzlyk-anki.txt', data: '#separator:tab\n#html:false\n' + s }); toast('Файл готовий. В Anki: Файл, Імпорт'); } catch (e) { } } else copy('#separator:tab\n#html:false\n' + s, 'Скопійовано. Збережіть як .txt та імпортуйте в Anki'); };

/* ---------- Профіль ---------- */
let tam = 0, pOcto; const vProf = () => {
  const r = rank(), nr = RANKS.find(x => x[0] > st.xp), ks = Object.keys(st.cards), en = ks.filter(k => k[0] === 'e').length, ua = ks.length - en; tam = 0;
  $('#h-profile').textContent = r[1]; $('#l-profile').textContent = nr ? `До рангу «${nr[1]}» залишилося ${nr[0] - st.xp} XP.` : 'Найвищий ранг.'; $('#p-profile').innerHTML = `<button class="pst" data-tab="stats">${ic('i-stats')}<span>Статистика</span>${st.xp} XP</button><button class="pst" data-tab="cases">${ic('i-cases')}<span>Справи</span>${Object.keys(st.cases).length} з ${CASES.length}</button><div class="prof" style="margin-top:0"><div class="tank"><canvas id="pocto" role="img" aria-label="Вузлик"></canvas></div><div><h2 style="margin-top:0">Форма і спорядження</h2><p class="lede">У вас ${pl(st.pearls, ['жетон', 'жетони', 'жетонів'])}.</p><div class="shop" id="shop"></div></div></div><h2>Ланцюг знань</h2><p class="lede">Кожне заняття стає блоком зі справжнім хешем SHA-256, що спирається на попередній. Підробіть результат і подивіться, чому історію блокчейну не можна змінити непомітно.</p><div class="kch" id="kch" tabindex="0" aria-label="Блоки"></div><div id="kbt"></div><h2>Досягнення</h2><div class="ach">${ACH.map(([k, i, n, d]) => `<div class="${st.ach[k] ? 'on' : ''}">${ic(i)}<span><b>${n}</b><small>${d}</small></span></div>`).join('')}</div><h2>Налаштування</h2><div class="set"><label><input type="checkbox" id="ss" ${st.set.sound ? 'checked' : ''}>Звуки</label><label>Гучність <input type="range" id="rf" min="0" max="1" step=".05" value="${st.set.fxv}"></label><label><input type="checkbox" id="sm" ${st.set.music ? 'checked' : ''}>Музика</label><label>Гучність <input type="range" id="rm" min="0" max="1" step=".05" value="${st.set.muv}"></label><label>Денна ціль <select class="fld" id="sg" style="width:auto">${[20, 50, 100, 150].map(g => `<option ${st.set.goal === g ? 'selected' : ''} value="${g}">${g} XP</option>`).join('')}</select></label>${tts && enV ? `<label>Голос <select class="fld" id="sv" style="width:auto"><option value="sys">Системний</option><option value="claude" ${st.set.voice === 'claude' ? 'selected' : ''}>Claude</option></select></label>` : ''}</div><p style="color:var(--soft);margin-top:14px;font-size:15px" id="sync">${syncBad ? 'Не вдалося зберегти поступ в обліковому записі. Він є в цьому браузері.' : cloudReady ? 'Поступ зберігається у вашому обліковому записі й доступний на інших пристроях.' : 'Поступ зберігається на цьому пристрої.'}</p>`;
  pOcto = octo('#pocto', { dist: 7.6 }); shop(); kch();
};
const shop = () => { $('#shop').innerHTML = Object.entries(WEAR).map(([k, [n, c]]) => ['wear', k, n, c]).concat(Object.entries(SKINS).map(([k, [n, c]]) => ['skin', k, n, c])).map(([t, k, n, c]) => `<button data-buy="${t}:${k}" aria-pressed="${st[t] === k}">${n}<small>${st[t] === k ? 'Обрано' : st.have.includes(k) ? 'Є у вас' : pl(c, ['жетон', 'жетони', 'жетонів'])}</small></button>`).join(''); };
const buy = (t, k) => { const c = (t === 'wear' ? WEAR : SKINS)[k][1]; if (!st.have.includes(k)) { if (st.pearls < c) { sfx.no(); return toast(`Бракує ${pl(c - st.pearls, ['жетона', 'жетонів', 'жетонів'])}`); } st.pearls -= c; st.have.push(k); sfx.coin(); } else sfx.lock(); st[t] = k; save(); const s = SKINS[st.skin];[room?.officer, pOcto].forEach(o => o?.dress(st.wear, [s[2], s[3]])); pOcto?.mood('happy'); shop(); };
const kch = () => { if (!st.chain.length) { $('#kch').innerHTML = '<p style="color:var(--soft)">Перший блок з\'явиться після першого уроку.</p>'; $('#kbt').innerHTML = ''; return; } const c = st.chain.slice(-12).map(b => ({ ...b })); if (tam) c[Math.floor((c.length - 1) / 2)].xp = 9999; let bad = false; $('#kch').innerHTML = c.map((b, i) => { if (bhash(b) !== b.hash || (i && b.prev !== c[i - 1].hash)) bad = true; return blk(b, bad); }).join(''); $('#kbt').innerHTML = `<button class="btn sm ${tam ? '' : 'co'}" id="tam">${tam ? 'Повернути справжні дані' : 'Підробити блок'}</button>${tam ? '<p style="margin-top:12px;max-width:62ch">У блоці змінено лише XP, але його хеш став іншим. Наступний блок посилається на старий хеш, тому весь ланцюг після підробки недійсний.</p>' : ''}`; };

/* ---------- Події ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'), tip = $('#tip'); if (!e.target.closest('#tip')) tip.hidden = true; if (!b) return; const d = b.dataset; if (d.lv) { LV = +d.lv; sfx.tap(); vPath(); return scrollTo(0, 0); } if ('back' in d) { sfx.tap(); return nto(from); }
  if (d.say) return say(d.say); if (d.slow) return say(d.slow, .55); if ('skip' in d) { S.q = S.q.map((x, i) => i >= S.i && x.q === 'snd' ? EX.enOf(T(x.id)) : x); return render(); } if (d.tab) { sfx.tap(); return nto(d.tab); } if ('hero' in d) { sayI++; pet(room?.officer); if (sayI % 5 === 1) { const m = LINES()[1].match(/: (.+?),/); if (m) setTimeout(() => say(m[1]), 700); } return speak(); } if (d.sw) { st.set[d.sw] = !st.set[d.sw]; sndCfg(); save(); return hud(); } if (tab === 'stats' && window.Stats.click(d, vStats)) return sfx.tap();
  if (d.track) { st.track = d.track; save(); nav(); return vPath(); } if (b.id === 'cont') { const n = nextNode(); return n ? startLesson(...n) : nto('review'); } if (d.node) { const [u, i] = d.node.split(':'); return openNode(u, +i); }
  if (d.words) { D = { ...D, t: 'terms', u: d.words, q: '', open: null, lim: 40 }; return nto('dictionary'); }
  if ('quit' in d) { if (S.i > 1 && !d.sure) { d.sure = 1; toast('Натисніть ще раз, щоб вийти без збереження'); setTimeout(() => delete d.sure, 2500); return; } return close(); } if ('quit2' in d) return close();
  if (b.id === 'check') return check(); if (b.id === 'next') return next(); if ('cat' in d) return $('.cat em') ? hint() : pet(po); if ('nap' in d) return pet(nap);
  if (d.opt && !locked) { sel = +d.opt; sfx.tap(); $$('#play .opt').forEach(o => o.setAttribute('aria-pressed', o === b)); $('#check').disabled = false; if (S.kind === 'bolt') { check(); setTimeout(() => S && !S.over && S.kind === 'bolt' && locked && next(), cur()?.opts[sel] === cur()?.a ? 260 : 900); } return; }
  if (d.l || d.r) return matchTap(b); if (d.tile && !locked) { sel.push(+d.tile); sfx.tile(); return tiles(); } if (d.un && !locked) { sel.splice(+d.un, 1); sfx.tile(); return tiles(); }
  if (d.gn && !locked) { sel = d.gn; sfx.tap(); $$('.gn').forEach(o => o.classList.toggle('sel', o === b)); $('#check').disabled = false; return; }
  if (d.gl) { const t = BY[d.gl], r = b.getBoundingClientRect(); say(t.en); const inDeck = st.cards['e:' + t.id]; tip.innerHTML = `<b lang="en">${esc(t.en)}</b> <span style="opacity:.75">/${esc(t.ipa)}/</span><br>${esc(t.ua)}${inDeck ? '' : `<br><button data-add="${t.id}" style="text-decoration:underline;font-weight:700;min-height:44px;padding:0">Додати до карток</button>`}`; tip.hidden = false; tip.style.left = Math.max(10, Math.min(innerWidth - tip.offsetWidth - 10, r.left)) + 'px'; tip.style.top = (r.bottom + tip.offsetHeight + 10 > innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + 'px'; return; }
  if (d.add) { st.cards['e:' + d.add] = freeze(F.createEmptyCard(new Date())); save(); tip.hidden = true; return toast('Додано до карток'); }
  if (d.mode) return MODES[d.mode][4](); if (b.id === 'flip' || b.id === 'show') return flip(); if (d.rate) return rateCard(+d.rate); if ('more' in d) { R.q = freshKeys(10); if (!R.q.length) return toast('Усі слова вже в картках'); return card(); }
  if (d.case) return startCase(d.case); if (d.dt) { D.t = d.dt; return vDict(); } if (d.term) { D.open = D.open === d.term ? null : d.term; dlist(); return $(`[data-term="${d.term}"]`)?.focus({ preventScroll: true }); } if (b.id === 'dmore') { D.lim += 60; return dlist(); } if (b.id === 'anki') return anki(); if (d.copy) return copy(d.copy);
  if (d.del) { st.own = st.own.filter(o => o.id !== d.del); st.gone = [...(st.gone || []), d.del]; delete st.cards['e:' + d.del]; delete st.cards['u:' + d.del]; save(); return vDict(); } if (d.buy) return buy(...d.buy.split(':')); if (b.id === 'tam') { tam = !tam; tam ? sfx.no() : sfx.ok(); return kch(); }
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'typ') sfx.key(); if (t.id === 'typ') $('#check').disabled = !t.value.trim(); if (t.id === 'dq') { D.q = t.value; D.lim = 40; dlist(); } });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'du') { D.u = t.value; D.lim = 40; dlist(); } if (t.id === 'ss') { st.set.sound = t.checked; sndCfg(); save(); hud(); } if (t.id === 'sm') { st.set.music = t.checked; sndCfg(); save(); hud(); } if (t.id === 'rf' || t.id === 'rm') { st.set[t.id === 'rf' ? 'fxv' : 'muv'] = +t.value; sndCfg(); save(); if (t.id === 'rf') sfx.ok(1); } if (t.id === 'sg') { st.set.goal = +t.value; save(); } if (t.id === 'sv') { st.set.voice = t.value; save(); say('chain of custody'); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'own') return; const en = $('#oe').value.trim(), ua = $('#ou').value.trim(); if (!en || !ua) return; st.own.push({ id: 'own-' + Date.now().toString(36), en, ua, def: $('#od').value.trim() }); save(); vDict(); $('#oe').focus(); toast('Додано до карток'); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && !$('#tip').hidden) { $('#tip').hidden = true; return; }
  if (S) { const typing = e.target.id === 'typ'; if (e.key === 'Tab') return; if (e.key === 'Enter' && (typing || !e.target.closest?.('button') || e.target.classList.contains('opt') && sel != null)) { e.preventDefault(); if (S.over) return close(); $('#next') ? next() : $('#check') && !$('#check').disabled && check(); } else if (!typing && /^[1-4]$/.test(e.key)) $$('#play [data-opt]')[e.key - 1]?.click(); return; }
  if (tab === 'review' && R && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { if (e.key === ' ' && R.q[0]) { e.preventDefault(); flip(); } else if (R.flip && /^[1-4]$/.test(e.key)) rateCard(+e.key); }
});

/* ---------- Запуск ---------- */
// Заставка (раз на відкриття сайту): котик вистрибує, складається назва, далі навколо нього збирається головна
const intro = d => {
  const el = $('#spl'); if (!el) return; const hero = $('#hero'), cv = el.querySelector('canvas'), B = document.body.classList, cat = !d && !calm() && octo(cv); if (!cat) return el.remove();
  try { sessionStorage.setItem('vz-intro', 1); } catch (e) { }
  const sky = document.querySelector('.scene .bg').cloneNode(true); sky.querySelectorAll('g:not(.st)').forEach(g => g.remove()); el.querySelector('.sb').append(sky);
  el.style.animation = 'none'; el.classList.add('on'); B.add('pre'); cat.mood('happy'); room?.pause(true); let gone = false; clearInterval(typT); $('#sayl').textContent = '';
  const end = () => { hero.style.visibility = ''; if (tab === 'office') { room?.pause(false); room?.officer?.like(cat); } cat.paused = true; el.remove(); setTimeout(() => B.remove('intro'), 700); };
  const out = () => {
    if (gone) return; gone = true; T.forEach(clearTimeout); removeEventListener('keydown', out); cv.style.animation = 'none';
    const a = cv.getBoundingClientRect(), b = hero.getBoundingClientRect(), fly = tab === 'office' && b.width > 40, o = { duration: 460, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'forwards' };
    B.remove('pre'); B.add('intro'); el.classList.add('out'); el.style.pointerEvents = 'none'; if (tab === 'office') setTimeout(() => speak(true), 420);
    if (fly) { const za = Math.min(a.width / 400, a.height / 540), zb = Math.min(b.width / 400, b.height / 540), ox = a.width / 2, oy = a.height - 268 * za; hero.style.visibility = 'hidden'; cv.style.transformOrigin = `${ox}px ${oy}px`; cv.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - ox}px,${b.bottom - 268 * zb - a.top - oy}px) scale(${zb / za})` }], o); } else cv.animate([{ transform: 'none' }, { transform: 'translateY(100vh)' }], o);
    setTimeout(end, 465);
  };
  const T = [setTimeout(() => cat.mood('wave'), 700), setTimeout(out, 1350)];
  el.addEventListener('pointerdown', out); addEventListener('keydown', out);
};
const boot = d => { mount(); go(d?.tab || location.hash.slice(1) || 'office'); if (d?.S) start({ q: [] }, d.S); intro(d); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ tab, S: S && S.kind !== 'bolt' ? S : null }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
const use = n => { try { return window.claude?.use ? window.claude.use(n) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
use('tts').then(t => { tts = t; }).catch(() => { });
use('downloads').then(d => { dl = d; if (tab === 'dictionary' && !S) vDict(); }).catch(() => { });
Promise.all([use('db'), use('user')]).then(async ([db, user]) => {
  if (!db || !user) return; const id = await user.id(); if (!id) return; const ref = db.doc(`data/users/${id}/progress`); let s = await ref.get(); if (s.metadata?.fromCache) { await new Promise(r => setTimeout(r, 2500)); s = await ref.get(); if (s.metadata?.fromCache) return; }
  if (s.exists) { try { const r = clone(s.data().s); pushed = s.data().at; if (r?.v) { st = merge(st, r); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } } } catch (e) { return; } }
  cloud = ref; cloudReady = true; if (!S) { go(tab, true); const k = SKINS[st.skin]; room?.officer?.dress(st.wear, [k[2], k[3]]); sndCfg(); } if (st.xp) push();
}).catch(() => { });
window.__t = { get room() { return room; }, get st() { return st; }, get S() { return S; }, EX, plan, sha, merge, UNITS };
}
