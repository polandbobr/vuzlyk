// Автономна версія: звук за ввімкненого беззвучного режиму, збереження файлів, буфер обміну, робота без мережі
(() => {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
  const nat = window.webkit?.messageHandlers?.save;
  const save = async ({ filename, data }) => {
    if (nat) { nat.postMessage({ filename, data }); return; }
    const f = new File([data], filename, { type: 'text/plain' });
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  window.claude = { use: async n => n === 'downloads' ? { save } : null };
  if (!navigator.clipboard) Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => {
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw new Error('copy'); } } });
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) {
    const sw = navigator.serviceWorker; let had = !!sw.controller, due = false;
    const fresh = () => { if (due && document.getElementById('play')?.hidden !== false) { due = false; try { sessionStorage.setItem('nospl', 1); } catch (e) { } location.reload(); } };
    sw.addEventListener('controllerchange', () => { if (had) { due = true; fresh(); setInterval(fresh, 2000); } had = true; });
    addEventListener('load', () => sw.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); })).catch(() => { }));
  }
  try { navigator.storage?.persist?.(); } catch (e) { }
})();
