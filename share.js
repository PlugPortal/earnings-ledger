// Share pictures: drawn on a canvas in the visitor's browser, 1080 by 1350.
const SHARE = (() => {
  const W = 1080, H = 1350, disp = (px) => `800 ${px}px Anybody, "Arial Black", sans-serif`, txt = (px, w = 400) => `${w} ${px}px "Radio Canada Big", system-ui, sans-serif`;
  const img = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  const fix = (s, c) => s.replace(/var\(--cg\)/g, c.g).replace(/var\(--cs\)/g, c.s).replace(/var\(--cm\)/g, c.m).replace(/var\(--ct\)/g, '#fff');
  const motif = (t, c) => img(MOTIF(by[t].motif).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ').replace(/><rect class="ground"/, `><style>svg{fill:#fff;color:#fff}.ground,.hole{fill:${c.s}}.cut,.cutwide{fill:none;stroke:${c.s};stroke-width:2.2}.thin{stroke-width:1.1}.cutwide{stroke-width:3}.line{fill:none;stroke:#fff;stroke-width:4.6}</style><rect class="ground"`));
  const cloth = c => img(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 100 100"><rect width="100" height="100" fill="${c.g}"/>${fix(c.draw(), c)}</svg>`);
  function wrap(x, s, left, y, width, lh, max = 9) { let l = '', n = 0; const out = []; for (const w of s.split(' ')) { if (x.measureText(l + w).width > width && l) { out.push(l.trim()); l = ''; } l += w + ' '; } out.push(l.trim()); if (out.length > max) { out.length = max; out[max - 1] += '…'; } out.forEach(t => x.fillText(t, left, y + lh * n++)); return y + lh * n; }
  function fit(x, s, width, px, min) { do x.font = disp(px); while (x.measureText(s).width > width && (px -= 4) > min); return px; }
  async function base(c) {
    await Promise.all([document.fonts.load(disp(80), '₦A'), document.fonts.load(txt(40), '₦A'), document.fonts.load(txt(40, 700), '₦A')]).catch(() => {});
    const el = document.createElement('canvas'); el.width = W; el.height = H; const x = el.getContext('2d'); x.fillStyle = '#123a2e'; x.fillRect(0, 0, W, H);
    const p = await cloth(c); for (let i = 0; i < 6; i++) x.drawImage(p, i * 180, 0, 180, 180);
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = disp(38); x.fillText('The Earnings Ledger', 70, H - 66); x.fillStyle = '#c4d6cd'; x.font = txt(26); x.textAlign = 'right'; x.fillText(D.site ? D.site.replace(/^https?:\/\//, '').replace(/\/$/, '') : `${c.name}, ${c.place}`, W - 70, H - 68); x.textAlign = 'left'; return [el, x];
  }
  async function company(t, c) {
    const k = by[t], [el, x] = await base(c), m = k.pat || k.pbt || k.rev, label = k.pat ? 'profit after tax' : k.pbt ? 'profit before tax' : 'revenue', nx = ahead().find(e => e.t === t && e.kind === 'results') || ahead().find(e => e.t === t);
    x.drawImage(await motif(t, c), W - 70 - 260, 240, 260, 260); x.fillStyle = '#fff'; const nm = k.name.replace(/ \(.*/, ''); let y = 310; x.font = disp(68); y = wrap(x, nm, 70, y, 620, 74, 3);
    if (m) { x.fillStyle = '#c4d6cd'; x.font = txt(36); x.fillText(k.period, 70, 590); x.fillStyle = '#fff'; fit(x, money(m.now, k.cur), W - 140, 190, 80); x.fillText(money(m.now, k.cur), 62, 780); x.font = txt(48, 700); x.fillText(label, 70, 850); if (said(m)) { x.fillStyle = '#5fdcab'; x.font = disp(54); x.fillText(m.then < 0 ? 'After a loss a year earlier' : said(m).replace(/^./, s => s.toUpperCase()) + ' on a year earlier', 70, 935, W - 140); } }
    else if (nx) { x.fillStyle = '#c4d6cd'; x.font = txt(36); x.fillText('Next date', 70, 590); const big = fmt(nx.date, {day: 'numeric', month: 'long'}); x.fillStyle = '#fff'; fit(x, big, W - 140, 150, 60); x.fillText(big, 64, 745); x.fillStyle = '#5fdcab'; x.font = disp(46); wrap(x, nx.text, 70, 835, W - 140, 56, 3); }
    x.fillStyle = '#fff'; x.font = txt(38); y = wrap(x, k.why, 70, m ? 1015 : 1060, W - 140, 48, 3); if (nx && m) { x.font = txt(36, 700); wrap(x, `${fmt(nx.date)}: ${nx.text.toLowerCase().startsWith('board') ? 'b' + nx.text.slice(1) : nx.text}`, 70, Math.max(y + 24, 1150), W - 140, 46, 2); }
    return el;
  }
  async function period(title, list, c) {
    const [el, x] = await base(c); x.fillStyle = '#c4d6cd'; x.font = txt(38); x.fillText('Nigerian company dates', 70, 262); x.fillStyle = '#fff'; fit(x, title, W - 140, 96, 48); x.fillText(title, 66, 360);
    const max = 8, show = list.slice(0, max), step = Math.min(150, (list.length > 8 ? 770 : 815) / Math.max(show.length, 1)), s = Math.min(112, step - 16); let y = 420;
    for (const e of show) { x.drawImage(await motif(e.t, c), 70, y, s, s); x.fillStyle = '#5fdcab'; x.font = disp(40); x.fillText(fmt(e.date, {day: 'numeric', month: 'short'}), 70 + s + 28, y + s * .42); x.fillStyle = '#fff'; x.font = txt(38, 700); x.fillText(by[e.t].name.replace(/ \(.*/, ''), 70 + s + 210, y + s * .42, 640 - s * .2); x.font = txt(29); x.fillStyle = '#e4e7ee'; let l = e.text; while (x.measureText(l).width > W - 140 - s - 30 && l.length > 8) l = l.replace(/\s\S+$/, ''); x.fillText(l === e.text ? l : l.replace(/[\s,]+$/, '') + '…', 70 + s + 28, y + s * .84); y += step; }
    if (list.length > max) { x.fillStyle = '#c4d6cd'; x.font = txt(32); x.fillText(`and ${list.length - max} more`, 70, y + 26); } return el;
  }
  let file, text, made = 0;
  const dlg = () => $('#share');
  async function open(name, words, draw) {
    const d = dlg(), run = ++made; file = null; text = words + (D.site ? ' ' + D.site : ''); d.querySelector('h2').textContent = name; d.querySelector('#shot').innerHTML = '<p>Drawing the picture…</p>'; d.querySelector('#msg').textContent = ''; d.querySelectorAll('[data-needs]').forEach(b => b.disabled = true);
    const u = encodeURIComponent(D.site || ''), t = encodeURIComponent(words); $('#s-x').href = `https://x.com/intent/post?text=${t}${u ? '&url=' + u : ''}`; $('#s-wa').href = `https://wa.me/?text=${encodeURIComponent(text)}`; $('#s-li').href = `https://www.linkedin.com/sharing/share-offsite/?url=${u}`; $('#s-fb').href = `https://www.facebook.com/sharer/sharer.php?u=${u}`; $('#s-li').hidden = $('#s-fb').hidden = !u;
    if (!d.open) d.showModal();
    try { const el = await draw(), blob = await new Promise(r => el.toBlob(r, 'image/png')); if (run !== made) return; file = new File([blob], name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png', {type: 'image/png'}); const i = new Image(W, H); i.alt = words; i.src = el.toDataURL('image/png'); d.querySelector('#shot').replaceChildren(i); d.querySelectorAll('[data-needs]').forEach(b => b.disabled = false); $('#s-send').hidden = !(navigator.canShare && navigator.canShare({files: [file]})); }
    catch { d.querySelector('#shot').innerHTML = '<p>The picture could not be drawn in this browser. You can still copy the text.</p>'; }
  }
  const say = s => $('#msg').textContent = s;
  async function act(k) {
    if (k === 'close') return dlg().close();
    if (k === 'send') { try { await navigator.share({files: [file], text}); say('Shared.'); } catch (e) { if (e.name !== 'AbortError') say('Sharing is blocked here. Save the picture instead.'); } }
    if (k === 'save') { try { const api = window.claude?.use && await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 2500))]); if (api) await api.save({filename: file.name, data: file}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } say('Saved. Add it to your post.'); } catch { say('Saving is blocked here. Press and hold the picture, or right-click it, to save.'); } }
    if (k === 'copy') { try { await navigator.clipboard.writeText(text); say('Text copied.'); } catch { say(text); } }
  }
  const month = (m, c) => { const p = iso(m).slice(0, 7), l = D.events.filter(e => e.date.startsWith(p)).sort((a, b) => a.date.localeCompare(b.date)), n = m.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}); return l.length && open(n, `${l.length} dates to watch on the Nigerian market in ${n}: ${[...new Set(l.map(e => by[e.t].name.replace(/ \(.*/, '')))].join(', ')}.`, () => period(n, l, c)); };
  const week = (d, c) => { const a = day(d); a.setDate(a.getDate() - (a.getDay() + 6) % 7); const b = new Date(a); b.setDate(b.getDate() + 6); const l = D.events.filter(e => e.date >= iso(a) && e.date <= iso(b)).sort((p, q) => p.date.localeCompare(q.date)), n = `Week of ${fmt(iso(a), {day: 'numeric', month: 'long'})}`; return l.length && open(n, `${n} on the Nigerian market: ${[...new Set(l.map(e => by[e.t].name.replace(/ \(.*/, '')))].join(', ')}.`, () => period(n, l, c)); };
  const one = (t, c) => { const k = by[t], m = k.pat || k.pbt; return open(k.name.replace(/ \(.*/, ''), m ? `${k.name.replace(/ \(.*/, '')} made ${money(m.now, k.cur)} ${k.pat ? 'after' : 'before'} tax in ${k.period.toLowerCase().replace('september', 'September')}${m.then < 0 ? ', after a loss a year earlier' : said(m) ? ', ' + said(m) + ' on a year earlier' : ''}.` : `${k.name}: ${k.why}`, () => company(t, c)); };
  async function scoreCard(t, c) {
    const [el, x] = await base(c); x.fillStyle = '#c4d6cd'; x.font = txt(40); x.fillText('I called company profits before they came out', 70, 270); x.fillStyle = '#fff'; const big = `${t.right} of ${t.done.length}`; fit(x, big, W - 140, 220, 90); x.fillText(big, 58, 480); x.font = txt(44, 700); x.fillText(t.run > 1 ? `right, with ${t.run} in a row` : 'right', 70, 550);
    const l = [...t.done].reverse().slice(0, 6); let y = 630;
    for (const r of l) { x.drawImage(await motif(r.e.t, c), 70, y, 84, 84); x.fillStyle = '#fff'; x.font = txt(38, 700); x.fillText(by[r.e.t].name.replace(/ \(.*/, ''), 180, y + 38, 640); x.fillStyle = '#c4d6cd'; x.font = txt(29); x.fillText(`I said ${r.pick === 'up' ? 'higher' : 'lower'}. Profit came in ${r.went === 'up' ? 'higher' : 'lower'}.`, 180, y + 76); x.fillStyle = r.state === 'right' ? '#5fdcab' : '#c4d6cd'; x.font = txt(34, 700); x.textAlign = 'right'; x.fillText(r.state === 'right' ? 'Right' : 'Wrong', W - 70, y + 54); x.textAlign = 'left'; y += 100; }
    return el;
  }
  const score = (t, c) => open('My score', `I called ${t.right} of ${t.done.length} Nigerian company profits right${t.run > 1 ? `, with ${t.run} in a row` : ''}. How would you do?`, () => scoreCard(t, c));
  return {month, week, one, score, act};
})();
