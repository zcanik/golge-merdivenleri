/* Gölge Merdivenleri — çizim ve arayüz. Kurallar motor.js'de, metinler metin.js'de. */
{
  const M = window.METIN, E = window.MotorGM, $ = id => document.getElementById(id);
  const KEY = 'golge-merdivenleri:v1';
  const cv = $('cv'), cx = cv.getContext('2d');
  const HW = 32, HH = 16, ZH = 32;
  let save = E.emptySave(), storeOk = true;
  try { save = E.parseSave(localStorage.getItem(KEY)); } catch (e) { storeOk = false; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { storeOk = false; } };
  const sysReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reduce = () => sysReduce || save.azHareket;

  let roomIdx = 0, w = null, lv = null, reveal = {}, marks = [], screen = 'baslik', prevScreen = 'baslik', time = 0;
  let view = { s: 1, ox: 0, oy: 0 }, W = 0, H = 0;

  // ---- metinleri yerleştir
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = M[el.dataset.t]; });
  $('bSol').setAttribute('aria-label', M.solaCevir); $('bSag').setAttribute('aria-label', M.sagaCevir);
  $('bYeniden').setAttribute('aria-label', M.yenidenBasla); $('bYardim').setAttribute('aria-label', M.yardim);
  $('bGeri').setAttribute('aria-label', M.odalar);
  $('yardimListe').innerHTML = M.yardimMetni.map(t => `<p>${t}</p>`).join('');
  const glyphSvg = k => {
    const s = 'fill="none" stroke="#e0b25c" stroke-width="2.2"';
    const g = { halka: `<circle cx="14" cy="14" r="8" ${s}/>`, plaka: `<rect x="5" y="5" width="18" height="18" ${s}/><rect x="10" y="10" width="8" height="8" fill="#e0b25c"/>`,
      kemer: `<path d="M8 23V13a6 6 0 0 1 12 0v10" ${s}/>`, mercek: `<path d="M4 14q10-10 20 0q-10 10-20 0z" ${s}/><circle cx="14" cy="14" r="2.5" fill="#e0b25c"/>`,
      kesik: `<rect x="5" y="5" width="18" height="18" ${s} stroke-dasharray="4 3"/>`,
      kilit: `<rect x="7" y="13" width="14" height="10" rx="2" ${s}/><path d="M10 13v-3a4 4 0 0 1 8 0v3" ${s}/>`,
      tik: `<path d="M6 15l5 5 11-12" ${s}/>`, ok: `<path d="M10 7l8 7-8 7" ${s}/>` }[k];
    return `<svg viewBox="0 0 28 28" aria-hidden="true">${g}</svg>`;
  };
  $('simgeListe').innerHTML = M.simgeler.map(([k, t]) => `<li>${glyphSvg(k)}<span>${t}</span></li>`).join('');

  // ---- ekranlar
  const SCREENS = ['baslik', 'odalar', 'ayar', 'yardim', 'bitti'];
  function show(name) {
    if (name !== screen) prevScreen = screen;
    screen = name;
    SCREENS.forEach(s => { $('e-' + s).hidden = s !== name; });
    const playing = name === 'oyun' || name === 'yardim';
    $('hud').hidden = !(name === 'oyun' || name === 'yardim' || name === 'bitti');
    $('alt').hidden = name !== 'oyun' || !Object.keys(lv.groups).length;
    $('ipucu').hidden = name !== 'oyun';
    if (name === 'odalar') renderRooms();
    if (name === 'baslik') $('bBasla').textContent = save.done.length ? M.devam : M.basla;
    if (name === 'ayar') { $('azHareket').checked = save.azHareket; $('kayitUyari').hidden = storeOk; $('onay').hidden = true; }
    const first = name === 'oyun' ? null : $('e-' + name).querySelector('button,input');
    if (first) first.focus({ preventScroll: true });
    void playing;
  }
  function back() {
    if (screen === 'oyun') show('odalar');
    else if (screen === 'yardim') show('oyun');
    else if (screen === 'odalar' || screen === 'ayar') show(prevScreen === 'oyun' ? 'oyun' : 'baslik');
    else if (screen === 'bitti') show('odalar');
  }
  function renderRooms() {
    $('odaListe').innerHTML = E.ODALAR.map((o, i) => {
      const open = E.unlocked(save, i), done = save.done.includes(o.id);
      const st = done ? M.durumTamam : open ? M.durumAcik : M.durumKilitli;
      return `<li><button data-oda="${i}" ${open ? '' : 'disabled'} aria-label="${M.odaAdlari[o.id]}, ${st}"><span class="no">${i + 1}</span><span class="bilgi">${M.odaAdlari[o.id]}<small>${st}</small></span>${glyphSvg(done ? 'tik' : open ? 'ok' : 'kilit')}</button></li>`;
    }).join('');
  }
  $('odaListe').addEventListener('click', e => { const b = e.target.closest('button[data-oda]'); if (b && !b.disabled) startRoom(+b.dataset.oda); });
  document.querySelectorAll('.geriBtn').forEach(b => b.addEventListener('click', back));
  $('bBasla').onclick = () => { const i = E.ODALAR.findIndex((o, k) => !save.done.includes(o.id) && E.unlocked(save, k)); startRoom(i < 0 ? 0 : i); };
  $('bOdalar').onclick = () => show('odalar');
  $('bAyarlar').onclick = () => show('ayar');
  $('bGeri').onclick = back;
  $('bYeniden').onclick = () => startRoom(roomIdx);
  $('bYardim').onclick = () => show('yardim');
  $('bSol').onclick = () => rotate(-1);
  $('bSag').onclick = () => rotate(1);
  $('bListe').onclick = () => show('odalar');
  $('bSonraki').onclick = () => { if (roomIdx + 1 < E.ODALAR.length) startRoom(roomIdx + 1); else show('odalar'); };
  $('azHareket').onchange = e => { save = Object.assign({}, save, { azHareket: e.target.checked }); persist(); applyMotion(); };
  $('bSifirla').onclick = () => { $('onay').hidden = false; $('bHayir').focus(); };
  $('bHayir').onclick = () => { $('onay').hidden = true; $('bSifirla').focus(); };
  $('bEvet').onclick = () => { save = Object.assign(E.emptySave(), { azHareket: save.azHareket }); persist(); $('onay').hidden = true; toast(M.sifirlandi); prevScreen = 'baslik'; };

  let toastT = 0;
  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }

  function applyMotion() { if (w) w.rotDur = reduce() ? 0.12 : 0.45; }
  function startRoom(i) {
    roomIdx = i; lv = E.ODALAR[i]; w = E.createWorld(lv); reveal = {}; marks = []; applyMotion();
    $('hAd').textContent = M.odaAdlari[lv.id]; $('hSayac').textContent = M.odaSayac(i + 1, E.ODALAR.length);
    $('ipucu').textContent = M.odaIpucu[lv.id];
    fit(); show('oyun');
  }
  function rotate(dir) {
    if (screen !== 'oyun' || !w) return;
    const g = Object.keys(lv.groups)[0]; if (!g) return;
    const r = E.requestRotate(w, g, dir);
    if (r === 'queued') toast(M.donusBekliyor);
  }

  // ---- geometri
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  function proj(x, y, z) { return [view.ox + (x - y) * HW * view.s, view.oy + ((x + y) * HH - z * ZH) * view.s]; }
  function groupAngle(g) { const a = w.anim[g]; return (a ? a.from + (a.to - a.from) * ease(Math.min(a.t, 1)) : w.rot[g]) * Math.PI / 2; }
  function tileWorld(i) {
    const t = lv.tiles[i]; let x = t.x, y = t.y, z = t.z, ang = 0, alpha = 1, ghost = false;
    if (t.g) { const G = lv.groups[t.g]; ang = groupAngle(t.g); const dx = t.x - G.px, dy = t.y - G.py, c = Math.cos(ang), s = Math.sin(ang); x = G.px + dx * c - dy * s; y = G.py + dx * s + dy * c; }
    if (t.hidden) { const p = reveal[t.hidden] || 0; if (!w.pressed[t.hidden]) ghost = true; else { z -= (1 - ease(p)) * 1.2; alpha = Math.max(.15, p); } }
    return { x, y, z, ang, alpha, ghost };
  }
  function fit() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!lv) return;
    let a = [1e9, 1e9, -1e9, -1e9];
    const add = (x, y, z) => { const sx = (x - y) * HW, sy = (x + y) * HH - z * ZH; a = [Math.min(a[0], sx), Math.min(a[1], sy), Math.max(a[2], sx), Math.max(a[3], sy)]; };
    lv.tiles.forEach(t => { for (let r = 0; r < 4; r++) { let x = t.x, y = t.y; if (t.g) { const G = lv.groups[t.g]; const [dx, dy] = E.rotOff(t.x - G.px, t.y - G.py, r); x = G.px + dx; y = G.py + dy; }
      add(x - .5, y - .5, t.z + 1.3); add(x + .5, y + .5, -1); add(x + .5, y - .5, t.z); add(x - .5, y + .5, t.z); } });
    for (const g in lv.groups) { const G = lv.groups[g]; add(G.hx, G.hy, G.hz + 1.6); add(G.hx - .9, G.hy + .9, G.hz + .6); add(G.hx + .9, G.hy - .9, G.hz + .6); add(G.hx + .6, G.hy + .6, -1); }
    const top = 76, bot = Object.keys(lv.groups).length ? 150 : 110, bw = a[2] - a[0], bh = a[3] - a[1];
    view.s = Math.max(.45, Math.min((W - 32) / bw, (H - top - bot) / bh, 2.2));
    view.ox = W / 2 - (a[0] + bw / 2) * view.s; view.oy = top + (H - top - bot) / 2 - (a[1] + bh / 2) * view.s;
  }
  addEventListener('resize', fit);

  // ---- çizim
  const PAL = { tas: ['#ece7f7', '#a79ed0', '#726aa3'], pirinc: ['#f3dca0', '#cfa257', '#94702f'], mercek: ['#dbe9ff', '#93a9d8', '#62759f'], cikis: ['#e6f3ee', '#9cc1b4', '#6a8f83'] };
  const stars = Array.from({ length: 90 }, (_, i) => [(Math.sin(i * 91.7) * .5 + .5), (Math.sin(i * 37.3 + 1) * .5 + .5), (i % 3) + 1]);
  function background() {
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#10112e'); g.addColorStop(1, '#2b2356'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (const [sx, sy, k] of stars) { const tw = reduce() ? .6 : .45 + .35 * Math.sin(time * 1.3 + sx * 40); cx.fillStyle = `rgba(243,239,230,${tw * k / 3})`; cx.fillRect(sx * W, sy * H * .8, k * .8, k * .8); }
    const R = Math.max(W, H) * .42, cxp = W * .5, cyp = H * .62; // gök haritası halkaları
    cx.strokeStyle = 'rgba(224,178,92,.12)'; cx.lineWidth = 1;
    for (let k = 1; k <= 4; k++) { cx.beginPath(); cx.arc(cxp, cyp, R * k / 4, 0, Math.PI * 2); cx.stroke(); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + (reduce() ? 0 : time * .01); cx.beginPath(); cx.moveTo(cxp, cyp); cx.lineTo(cxp + Math.cos(a) * R, cyp + Math.sin(a) * R); cx.stroke(); }
    const mx = W - Math.min(110, W * .18), my = 120, mr = Math.min(46, W * .08);
    cx.fillStyle = '#f1e9d2'; cx.beginPath(); cx.arc(mx, my, mr, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#181940'; cx.beginPath(); cx.arc(mx - mr * .45, my - mr * .2, mr * .92, 0, Math.PI * 2); cx.fill();
  }
  function poly(pts) { cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); }
  function corners(tw, t) {
    const c = Math.cos(tw.ang), s = Math.sin(tw.ang), d = t.up != null ? E.D[t.up] : null;
    return [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([ox, oy]) => {
      const dz = d ? (ox * d[0] + oy * d[1]) + .5 : 0;
      return [tw.x + ox * c - oy * s, tw.y + ox * s + oy * c, tw.z + dz];
    });
  }
  function block(pts3, base, pal) {
    const top = pts3.map(p => proj(...p)), bot = pts3.map(p => proj(p[0], p[1], base));
    const mx = pts3.reduce((a, p) => a + p[0], 0) / 4, my = pts3.reduce((a, p) => a + p[1], 0) / 4;
    for (let k = 0; k < 4; k++) {
      const a = pts3[k], b = pts3[(k + 1) % 4], nx = (a[0] + b[0]) / 2 - mx, ny = (a[1] + b[1]) / 2 - my;
      if (nx + ny <= .01) continue;
      poly([top[k], top[(k + 1) % 4], bot[(k + 1) % 4], bot[k]]);
      cx.fillStyle = nx > ny ? pal[1] : pal[2]; cx.fill();
    }
    poly(top); cx.fillStyle = pal[0]; cx.fill();
    cx.strokeStyle = 'rgba(21,22,58,.35)'; cx.lineWidth = 1; cx.stroke();
  }
  function onTop(tw, t, fn) { // taş yüzeyinde (u,v) birim koordinatlarla çiz
    const zc = tw.z + (t.up != null ? .5 : 0), [ox, oy] = proj(tw.x, tw.y, zc), s = view.s, c = Math.cos(tw.ang), sn = Math.sin(tw.ang);
    const ex = [HW * s, HH * s], ey = [-HW * s, HH * s];
    const a = [c * ex[0] + sn * ey[0], c * ex[1] + sn * ey[1]], b = [-sn * ex[0] + c * ey[0], -sn * ex[1] + c * ey[1]];
    cx.save(); cx.transform(a[0], a[1], b[0], b[1], ox, oy); cx.lineWidth = .07; fn(); cx.restore();
  }
  function glyph(i, tw, t) {
    const ink = '#3a2f6b';
    onTop(tw, t, () => {
      cx.strokeStyle = ink; cx.fillStyle = ink;
      if (t.g) { cx.beginPath(); cx.arc(0, 0, .27, 0, Math.PI * 2); cx.stroke(); if (t.pivot) { cx.beginPath(); cx.arc(0, 0, .08, 0, Math.PI * 2); cx.fill(); } }
      if (t.plate) { cx.strokeRect(-.3, -.3, .6, .6); const on = w.pressed[t.plate]; if (on) cx.fillRect(-.14, -.14, .28, .28); else cx.strokeRect(-.14, -.14, .28, .28); }
      if (t.optic) { cx.beginPath(); cx.moveTo(-.34, 0); cx.quadraticCurveTo(0, -.34, .34, 0); cx.quadraticCurveTo(0, .34, -.34, 0); cx.stroke(); cx.beginPath(); cx.arc(0, 0, .07, 0, Math.PI * 2); cx.fill(); }
      if (t.goal) { cx.lineWidth = .09; cx.beginPath(); cx.moveTo(-.22, .3); cx.lineTo(-.22, 0); cx.arc(0, 0, .22, Math.PI, 0); cx.lineTo(.22, .3); cx.stroke(); }
      if (t.up != null) { const d = E.D[t.up]; for (let k = -1; k <= 1; k++) { const o = k * .3; cx.beginPath(); cx.moveTo(o * d[0] - .35 * d[1], o * d[1] - .35 * d[0]); cx.lineTo(o * d[0] + .35 * d[1], o * d[1] + .35 * d[0]); cx.stroke(); } }
    });
  }
  function drawTile(i) {
    const t = lv.tiles[i], tw = tileWorld(i), pts = corners(tw, t);
    if (tw.ghost) { cx.save(); cx.setLineDash([5, 4]); cx.strokeStyle = 'rgba(224,178,92,.55)'; cx.lineWidth = 1.5; poly(pts.map(p => proj(...p))); cx.stroke(); cx.restore(); return; }
    cx.save(); cx.globalAlpha = tw.alpha;
    const pal = t.g ? PAL.pirinc : t.optic ? PAL.mercek : t.goal ? PAL.cikis : PAL.tas;
    if (t.pillar) { const q = .22; block([[tw.x - q, tw.y - q, tw.z - .4], [tw.x + q, tw.y - q, tw.z - .4], [tw.x + q, tw.y + q, tw.z - .4], [tw.x - q, tw.y + q, tw.z - .4]], -1, PAL.tas); }
    const base = Math.min(...pts.map(p => p[2])) - (t.z > 0 ? .4 : 1);
    block(pts, base, pal); glyph(i, tw, t);
    if (t.goal) { const [gx, gy] = proj(tw.x, tw.y, tw.z); const r = 26 * view.s, gr = cx.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(255,230,160,.45)'); gr.addColorStop(1, 'rgba(255,230,160,0)'); cx.fillStyle = gr; cx.fillRect(gx - r, gy - r, 2 * r, 2 * r); }
    cx.restore();
  }
  function handleScreen(g) { const G = lv.groups[g]; const [x, y] = proj(G.hx, G.hy, G.hz); return { x, y: y - 26 * view.s, r: 16 * view.s }; }
  function drawHandle(g) {
    const G = lv.groups[g], h = handleScreen(g), [bx, by] = proj(G.hx, G.hy, G.hz - .2), s = view.s;
    cx.strokeStyle = '#94702f'; cx.lineWidth = 4 * s; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(h.x, h.y); cx.stroke();
    cx.fillStyle = 'rgba(224,178,92,.18)'; cx.beginPath(); cx.arc(h.x, h.y, h.r * 1.6, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = '#e0b25c'; cx.lineWidth = 3 * s; cx.beginPath(); cx.arc(h.x, h.y, h.r, 0, Math.PI * 2); cx.stroke();
    const a0 = groupAngle(g);
    for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2 + Math.PI / 4; cx.beginPath(); cx.moveTo(h.x, h.y); cx.lineTo(h.x + Math.cos(a) * h.r, h.y + Math.sin(a) * h.r); cx.stroke(); cx.beginPath(); cx.arc(h.x + Math.cos(a) * h.r, h.y + Math.sin(a) * h.r, 3 * s, 0, Math.PI * 2); cx.fillStyle = '#f3dca0'; cx.fill(); }
  }
  function tileCenter(i) { const t = lv.tiles[i], tw = tileWorld(i); return proj(tw.x, tw.y, tw.z + (t.up != null ? .5 : 0)); }
  function playerScreen() {
    const pl = w.player;
    if (!pl.step) return tileCenter(pl.at);
    const a = tileCenter(pl.step.from), b = tileCenter(pl.step.to), k = Math.min(pl.step.t, 1);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  function drawPlayer() {
    const [px, py0] = playerScreen(), s = view.s, walking = !!w.player.step;
    const py = py0 - (walking && !reduce() ? Math.abs(Math.sin(time * 14)) * 2 * s : 0);
    cx.fillStyle = 'rgba(21,22,58,.35)'; cx.beginPath(); cx.ellipse(px, py0, 9 * s, 4.5 * s, 0, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#fbf6ea'; cx.beginPath(); cx.moveTo(px - 8 * s, py); cx.quadraticCurveTo(px - 6 * s, py - 18 * s, px, py - 24 * s); cx.quadraticCurveTo(px + 6 * s, py - 18 * s, px + 8 * s, py); cx.closePath(); cx.fill();
    cx.strokeStyle = '#3a2f6b'; cx.lineWidth = 1.2 * s; cx.stroke();
    cx.fillStyle = '#3a2f6b'; cx.beginPath(); cx.arc(px, py - 16 * s, 2.6 * s, 0, Math.PI * 2); cx.fill();
    const lx = px + 9 * s, ly = py - 9 * s, fl = reduce() ? 1 : .85 + .15 * Math.sin(time * 9);
    const gr = cx.createRadialGradient(lx, ly, 0, lx, ly, 18 * s * fl); gr.addColorStop(0, 'rgba(255,214,120,.8)'); gr.addColorStop(1, 'rgba(255,214,120,0)');
    cx.fillStyle = gr; cx.fillRect(lx - 20 * s, ly - 20 * s, 40 * s, 40 * s);
    cx.fillStyle = '#ffd27a'; cx.beginPath(); cx.arc(lx, ly, 3.4 * s, 0, Math.PI * 2); cx.fill();
  }
  function depthKey(i) { const tw = tileWorld(i); return tw.x + tw.y + tw.z * .01; }
  function drawWorld() {
    const items = lv.tiles.map((t, i) => ({ k: depthKey(i), f: () => drawTile(i) }));
    for (const g in lv.groups) { const G = lv.groups[g]; items.push({ k: G.hx + G.hy, f: () => drawHandle(g) }); }
    const pl = w.player, pk = pl.step ? Math.max(depthKey(pl.step.from), depthKey(pl.step.to)) : depthKey(pl.at);
    items.push({ k: pk + .05, f: drawPlayer });
    items.sort((a, b) => a.k - b.k).forEach(it => it.f());
    marks = marks.filter(m => time - m.t < .7);
    for (const m of marks) { const [x, y] = tileCenter(m.i), a = 1 - (time - m.t) / .7, r = 7 * view.s; cx.strokeStyle = `rgba(255,120,140,${a})`; cx.lineWidth = 3 * view.s; cx.beginPath(); cx.moveTo(x - r, y - r / 2); cx.lineTo(x + r, y + r / 2); cx.moveTo(x + r, y - r / 2); cx.lineTo(x - r, y + r / 2); cx.stroke(); }
  }

  // ---- girdi
  function inPoly(x, y, pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function hitHandle(x, y) { for (const g in lv.groups) { const h = handleScreen(g); if (Math.hypot(x - h.x, y - h.y) < Math.max(h.r * 1.7, 24)) return g; } return null; }
  function hitTile(x, y) {
    const order = lv.tiles.map((t, i) => i).sort((a, b) => depthKey(b) - depthKey(a));
    for (const i of order) { const tw = tileWorld(i); if (tw.ghost) continue; if (inPoly(x, y, corners(tw, lv.tiles[i]).map(p => proj(...p)))) return i; }
    return -1;
  }
  let down = null;
  cv.addEventListener('pointerdown', e => { if (screen !== 'oyun') return; down = { x: e.clientX, y: e.clientY, g: hitHandle(e.clientX, e.clientY), used: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!down || !down.g || down.used) return;
    const dx = e.clientX - down.x; if (Math.abs(dx) > 34) { down.used = true; rotate(dx > 0 ? 1 : -1); }
  });
  cv.addEventListener('pointerup', e => {
    if (!down || screen !== 'oyun') { down = null; return; }
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (!down.used && moved < 12) {
      if (down.g) rotate(1);
      else { const i = hitTile(e.clientX, e.clientY); if (i >= 0) { const r = E.tap(w, i); if (r === 'unreachable') { marks.push({ i, t: time }); toast(M.ulasilamaz); } else if (r === 'busy') toast(M.mesgul); } }
    }
    down = null;
  });
  cv.addEventListener('pointercancel', () => { down = null; });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); back(); return; }
    if (screen !== 'oyun') return;
    const k = e.key.toLowerCase();
    if (k === 'q' || e.key === 'ArrowLeft') rotate(-1);
    else if (k === 'e' || e.key === 'ArrowRight') rotate(1);
    else if (k === 'r') startRoom(roomIdx);
    else if (k === 'h' || k === '?') show('yardim');
  });

  // ---- olaylar ve döngü
  function drain() {
    for (const ev of w.events.splice(0)) {
      if (ev.type === 'switch') toast(M.salterAcildi);
      else if (ev.type === 'rerouteStop') toast(M.yolKesildi);
      else if (ev.type === 'complete') {
        const r = E.completeRoom(save, ev.id); if (r.changed) { save = r.save; persist(); }
        const last = roomIdx + 1 >= E.ODALAR.length;
        $('bittiMetin').textContent = last ? M.hepsiBitti : M.odaAdlari[lv.id] + ' · ' + M.durumTamam;
        $('bSonraki').textContent = last ? M.odalaraDon : M.sonrakiOda;
        setTimeout(() => { if (screen === 'oyun') show('bitti'); }, reduce() ? 150 : 700);
      }
    }
  }
  let last = 0, raf = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now; time += dt;
    if (screen === 'oyun') { E.update(w, dt); drain(); }
    for (const sid in w.pressed) reveal[sid] = Math.min(1, (reveal[sid] || 0) + dt * (reduce() ? 8 : 1.6));
    background(); drawWorld();
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
  });

  lv = E.ODALAR[0]; w = E.createWorld(lv); fit(); show('baslik');
  raf = requestAnimationFrame(t => { last = t; frame(t); });
  window.__oyun = { get w() { return w; }, get screen() { return screen; }, tileCenter, startRoom, rotate };
}
