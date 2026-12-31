const $ = s => document.querySelector(s), main = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, day = s => new Date(s + 'T00:00');
const fmt = (s, o = {weekday: 'long', day: 'numeric', month: 'long'}) => day(s).toLocaleDateString('en-GB', o).replace(',', ''), short = s => fmt(s, {day: 'numeric', month: 'short', year: 'numeric'});
const today = iso(new Date()), until = s => Math.round((day(s) - day(today)) / 864e5), days = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
const store = (k, d) => { try { return JSON.parse(localStorage.getItem('ne-' + k)) ?? d; } catch { return d; } }, keep = (k, v) => { try { localStorage.setItem('ne-' + k, JSON.stringify(v)); } catch {} };
let wear, D, by, follow = new Set(store('follow', [])), calls = {}, month, picked, sort = 'size', sector = '', all = false;
const money = (v, c = '₦') => { const a = Math.abs(v), t = c === '₦' && a >= 1000, n = t ? a / 1000 : a; return (v < 0 ? '−' : '') + c + n.toLocaleString('en', {maximumFractionDigits: t ? 2 : 1}) + (t ? 'tn' : c === '$' ? 'm' : 'bn'); };
const change = x => !x ? null : x.chg ?? (x.then > 0 ? (x.now / x.then - 1) * 100 : null), pct = p => `${p < 0 ? 'down' : 'up'} ${Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0)}%`;
const said = x => !x ? '' : x.then < 0 ? 'was a loss' : change(x) == null ? '' : pct(change(x));
const SHADES = ['', 'mid', 'inv', 'deep', 'inv', 'mid', ''], tile = (t, cls) => MOTIF(by[t].motif, cls ?? SHADES[D.companies.indexOf(by[t]) % 7]);
const link = t => `<a href="#${t.toLowerCase()}">${esc(by[t].name)}</a>`, src = (u, n = 'Source') => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`;
const ahead = () => D.events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)), nextResults = () => ahead().find(e => e.kind === 'results');
const gcal = e => { const d = day(e.date), n = new Date(d); n.setDate(n.getDate() + 1); const f = x => iso(x).replace(/-/g, ''); return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: `${by[e.t].name}: ${e.text}`, dates: `${f(d)}/${f(n)}`, details: `Source: ${e.url}`}); };
const followBtn = t => `<button class="btn" data-follow="${t}" aria-pressed="${follow.has(t)}">${follow.has(t) ? 'Following' : 'Follow'}</button>`;
const evRow = e => `<div class="ev">${tile(e.t)}<div><h3>${link(e.t)}</h3><p>${esc(e.text)}</p><div class="row"><a href="${esc(gcal(e))}" target="_blank" rel="noopener">Add to Google Calendar</a>${src(e.url)}</div></div>${followBtn(e.t)}</div>`;

const setCloth = c => { wear = c; const r = document.documentElement.style; ['g', 's', 'm'].forEach(k => r.setProperty('--c' + k, c[k])); const f = $('#fband'); if (f) f.innerHTML = band(c, 40); };
function cloth() {
  const y = month.getFullYear(), m = month.getMonth(), last = new Date(y, m + 1, 0).getDate(), first = new Date(y, m, 1).getDay(), nx = nextResults()?.date, out = [];
  if (first > 1 && first < 6) for (let i = 1; i < first; i++) out.push('<div class="sq out"></div>');
  for (let n = 1; n <= last; n++) { const d = new Date(y, m, n), k = iso(d); if (d.getDay() % 6 === 0) continue;
    const ev = D.events.filter(e => e.date === k), due = D.deadlines.filter(e => e.date === k), cls = (k === nx ? ' next' : '') + (k === today ? ' today' : '');
    if (ev.length || due.length) out.push(`<button class="sq${cls}" data-day="${k}" aria-pressed="${k === picked}" aria-label="${esc(fmt(k))}: ${esc(ev.map(e => by[e.t].name + ', ' + e.text).concat(due.map(e => e.text)).join('; '))}"><span class="pics${ev.length > 1 ? ' two' : ''}">${ev.length > 1 ? [0, 1, 1, 0].map(i => tile(ev[i].t)).join('') : ev.length ? tile(ev[0].t) : `<svg class="tile" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="var(--cg)"/>${wear.draw()}</svg>`}</span><span class="d">${n}</span></button>`);
    else out.push(`<div class="sq${cls}"><svg class="plain" viewBox="0 0 100 100" aria-hidden="true">${wear.draw()}</svg><span class="d">${n}</span></div>`); }
  const has = D.events.some(e => e.date.startsWith(iso(month).slice(0, 7)));
  const lim = [new Date(day(today).getFullYear(), day(today).getMonth(), 1), new Date(2027, 4, 1)];
  $('#cal').innerHTML = `<div class="months"><h2>${month.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'})}</h2><button data-go="-1" aria-label="Previous month"${month <= lim[0] ? ' disabled' : ''}><svg viewBox="0 0 20 20"><path d="M13 3l-7 7 7 7"/></svg></button><button data-go="1" aria-label="Next month"${month >= lim[1] ? ' disabled' : ''}><svg viewBox="0 0 20 20"><path d="M7 3l7 7-7 7"/></svg></button></div>
  <div class="cloth">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(d => `<div class="dow">${d}</div>`).join('')}${out.join('')}</div><div class="day in" aria-live="polite">${dayPanel()}</div><div class="row" style="margin-top:var(--s4)">${has ? '<button class="btn" data-share="month">Share this month</button><button class="btn" data-share="week">Share this week</button>' : ''}</div><div class="wear">${band(wear, 96)}<div><h3>${wear.name}, ${wear.place}</h3><p>${wear.text} ${src(wear.url, "Read more")}</p></div></div>`;
  $('[data-share="week"]')?.toggleAttribute('hidden', !D.events.some(e => e.date === picked));
}
function dayPanel() {
  const ev = D.events.filter(e => e.date === picked), due = D.deadlines.filter(e => e.date === picked);
  if (!ev.length && !due.length) return `<p class="muted">${D.events.concat(D.deadlines).some(e => e.date.startsWith(iso(month).slice(0, 7))) ? 'Pick a patterned square to see what happens that day.' : 'No company has announced a date this month yet.'}</p>`;
  return `<h3>${fmt(picked)}</h3>${ev.map(evRow).join('')}${due.map(e => `<div><p>${esc(e.text)}</p><p class="small muted">Worked out from exchange filing rules, not announced by a company. ${src(e.url, 'Read the rule')}</p></div>`).join('')}`;
}
function mine() {
  const a = ahead().filter(e => follow.has(e.t)), quiet = [...follow].filter(t => by[t] && !a.some(e => e.t === t));
  $('#mine').innerHTML = !follow.size ? '' : `<section class="mine"><div class="wrap"><h2>Your dates</h2>${a.length ? `<ul>${a.map(e => `<li>${tile(e.t)}<div><h3>${link(e.t)}, ${days(until(e.date))}</h3><p class="small">${short(e.date)}. ${esc(e.text)}</p></div></li>`).join('')}</ul>` : ''}${quiet.length ? `<p class="muted" style="margin-top:var(--s6)">No date announced yet for ${quiet.map(link).join(', ')}.</p>` : ''}</div></section>`;
}
// Calls close when the board's day begins. Each is scored once data.json holds the outcome.
Object.entries(store('calls', {})).forEach(([k, v]) => { if (v) calls[/-\d{4}$/.test(k) ? k : k + '-2026'] = v; });
const callKey = e => `${e.t}-${e.fy}`;
function callState(e) {
  const o = (D.outcomes || []).find(o => o.t === e.t && o.year === e.fy), pick = calls[callKey(e)];
  if (!o) return {pick, state: e.date > today ? 'open' : 'waiting'};
  const went = o.now > o.then ? 'up' : o.now < o.then ? 'down' : 'level';
  return {pick, o, went, state: !pick ? 'missed' : went === 'level' ? 'void' : pick === went ? 'right' : 'wrong'};
}
function tally() {
  const a = D.events.filter(e => e.fy).map(e => ({e, ...callState(e)})), done = a.filter(x => x.state === 'right' || x.state === 'wrong').sort((x, y) => x.e.date.localeCompare(y.e.date));
  let run = 0; for (const x of [...done].reverse()) { if (x.state !== 'right') break; run++; }
  return {all: a, done, right: done.filter(x => x.state === 'right').length, run};
}
function callList() {
  const {all: a, done, right, run} = tally(), open = a.filter(x => x.state === 'open'), made = open.filter(x => x.pick).length, wait = a.filter(x => x.state === 'waiting'), over = a.filter(x => x.o).sort((x, y) => y.e.date.localeCompare(x.e.date)), word = v => v === 'up' ? 'higher' : v === 'down' ? 'lower' : 'level';
  const line = x => { const c = by[x.e.t], y = x.e.fy, k = callKey(x.e);
    if (x.state === 'open') return `<h3>${esc(c.name)}: will ${y} profit beat ${y - 1}?</h3><p>Board meets ${short(x.e.date)}. ${c.pat ? `After nine months, profit after tax was ${money(c.pat.now, c.cur)}, ${said(c.pat)} on a year earlier.` : ''}</p><div class="pick" role="group" aria-label="Your call on ${esc(c.name)}"><button data-call="${k}" data-v="up" aria-pressed="${x.pick === 'up'}">Yes, higher</button><button data-call="${k}" data-v="down" aria-pressed="${x.pick === 'down'}">No, lower</button></div>${x.pick ? `<p class="small muted">You said ${word(x.pick)}. You can change it until the end of ${fmt(iso(new Date(day(x.e.date) - 432e5)), {day: 'numeric', month: 'long'})}.</p>` : ''}`;
    if (x.state === 'waiting') return `<h3>${esc(c.name)}: calls are closed</h3><p>The board’s date was ${short(x.e.date)}. The results are not in yet, or have not been added here.</p><p class="small muted">${x.pick ? `You said ${word(x.pick)}.` : 'You did not make a call.'}</p>`;
    const mark = {right: 'You called it', wrong: 'Not this time', void: 'No winner', missed: 'You sat this one out'}[x.state];
    return `<h3>${esc(c.name)}: ${mark}</h3><p>${y} profit after tax came in ${word(x.went)}: ${money(x.o.now, c.cur)}, from ${money(x.o.then, c.cur)} in ${y - 1}. ${src(x.o.url)}</p>${x.pick ? `<p class="small muted">You said ${word(x.pick)}.</p>` : ''}`; };
  const list = (l, cls = '') => `<ul class="calls ${cls}">${l.map(x => `<li class="${x.state}"><div class="pic">${tile(x.e.t)}${x.state === 'right' || x.state === 'wrong' ? `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${x.state === 'right' ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6.5 6.5l11 11M17.5 6.5l-11 11'}"/></svg>` : ''}</div><div class="body">${line(x)}</div></li>`).join('')}</ul>`;
  $('#calls').innerHTML = (done.length ? `<div class="tally"><p class="num">${right} of ${done.length}</p><div><p>${done.length === 1 ? (right ? 'Your first call was right.' : 'Your first call was wrong.') : `You called ${right} of ${done.length} right.`}${run > 1 ? ` That is ${run} in a row.` : ''}</p><button class="btn" data-share="score">Share my score</button></div></div>` : '') + (open.length ? list(open) : over.length || wait.length ? '' : '<p>No full-year results are scheduled right now. New ones appear here as boards announce their dates.</p>') + (wait.length ? `<h3 class="sub">Waiting for results</h3>${list(wait, 'flat')}` : '') + (over.length ? `<h3 class="sub">Results in</h3>${list(over, 'flat')}` : '');
  $('#score').textContent = !open.length ? 'Calls are saved on this device only.' : made ? `You have called ${made} of the ${open.length} still open. Calls close when the board’s day begins, and are saved on this device only.` : 'Pick a side on each one before the board’s day begins. Your calls are saved on this device only.';
}
function race() {
  let a = D.companies.filter(c => c.pat && c.period.startsWith('Nine') && (!sector || c.sector === sector));
  if (sort === 'size') a = a.filter(c => c.cur === '₦').sort((x, y) => y.pat.now - x.pat.now); else a.sort((x, y) => (change(y.pat) ?? 1e9) - (change(x.pat) ?? 1e9));
  const val = c => sort === 'size' ? c.pat.now : change(c.pat), max = Math.max(...a.map(c => Math.abs(val(c) ?? 0)), 1);
  const show = all ? a : a.slice(0, 12); $('#more').hidden = all || a.length <= 12; $('#more').textContent = `Show all ${a.length} companies`;
  $('#race').innerHTML = a.length ? show.map(c => { const v = val(c); return `<li><a href="#${c.t.toLowerCase()}">${tile(c.t)}<span class="nm">${esc(c.name.replace(/ \(.*/, ''))}</span><span class="track${v < 0 ? ' neg' : ''}">${v == null ? '' : `<span class="b" style="width:${(Math.abs(v) / max * 62).toFixed(2)}%"></span>`}<span class="v"><b>${sort === 'size' ? money(v) : v == null ? 'Back in profit' : pct(v).replace(/^./, s => s.toUpperCase())}</b> <span class="muted">${sort === 'size' ? said(c.pat) : money(c.pat.now, c.cur)}</span></span></span></a></li>`; }).join('') : '<li>No nine-month figures collected for this sector yet.</li>';
  $('#racenote').textContent = sort === 'size' ? 'Airtel Africa is left out because it reports in dollars for a different period. Transcorp Power’s profit after tax is not confirmed yet.' : 'Striped bars show falls. Airtel Africa is left out because its year ends in March, and Transcorp Power because its profit after tax is not confirmed yet.';
}
const knot = w => `<span class="knot">${w}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="50" rx="50" ry="48"/></svg></span>`;
const dye = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="dye" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
home.first = true;
function home() {
  const n = nextResults(), c = n && by[n.t], sectors = [...new Set(D.companies.filter(c => c.pat && c.period.startsWith('Nine')).map(c => c.sector))].sort();
  document.title = 'The Earnings Ledger: who reports next';
  main.innerHTML = `${dye}<section class="hero" id="top"><div class="wrap"><div class="lead"><h1>Who reports ${knot('next?')}</h1><p>The results calendar for Nigeria’s biggest listed companies.</p>${n ? `<div class="count"><span class="num">${until(n.date)}</span><p>${until(n.date) === 1 ? 'day' : 'days'} until ${esc(c.name)}’s board meets, on ${fmt(n.date)}</p></div><p>Last time, ${esc(c.name)} made ${money(c.pat.now, c.cur)} after tax in ${c.period.split(' to ')[0].toLowerCase()}, ${said(c.pat)} on a year earlier.</p><div class="row"><button class="btn main" data-jump="calling">Call the result</button><a class="btn" href="#${n.t.toLowerCase()}">See ${esc(c.name)}</a></div>` : '<p>No results dates are announced yet. Follow a company and its next date will show here.</p>'}</div>
  <div><div id="cal"></div><p class="key">Each company has a sign for what it does, such as cowries for banks. The green dots mark the next results.</p></div></div></section>
  <div id="mine"></div>
  <section id="calling"><div class="wrap"><div class="head"><h2>Call it before the board does</h2><p id="score"></p></div><div id="calls"></div></div></section>
  <section class="results" id="results"><div class="wrap"><div class="head"><h2>Who made the most in nine months</h2><p>Profit after tax, January to September 2026, against the same months of 2025.</p><div class="tools"><div class="seg" role="group" aria-label="Order by"><button data-sort="size" aria-pressed="true">Biggest profit</button><button data-sort="growth" aria-pressed="false">Fastest growth</button></div><label>Sector<select id="sector"><option value="">All sectors</option>${sectors.map(s => `<option>${s}</option>`).join('')}</select></label></div></div><ol class="race" id="race"></ol><button class="btn more" id="more"></button><p class="small muted" id="racenote" style="margin-top:var(--s6)"></p></div></section>
  <section id="plans"><div class="wrap"><div class="head"><h2>What companies say is coming</h2><p>Plants, payouts and targets, dated only as closely as the reports date them.</p></div><ul class="plans">${D.plans.map(p => `<li><div class="strip">${Array(12).fill(tile(p.t)).join('')}</div><p class="when">${esc(p.when)}</p><h3>${link(p.t)}</h3><p>${esc(p.text)} ${src(p.url)}</p></li>`).join('')}</ul></div></section>
  <section id="cloths"><div class="wrap"><div class="head"><h2>A different Nigerian cloth each month</h2><p>Eight so far, from all six regions. A cloth belongs to a month, never to a company. These are simple drawings, not exact copies.</p></div><ul class="cloths">${CLOTHS.map(c => `<li>${band(c, 180)}<h3>${c.name}</h3><p>${c.people}, ${c.place}, ${c.zone}. ${c.text} ${src(c.url, "Read more")}</p><button class="btn" data-wear="${c.id}">Use this cloth</button></li>`).join('')}</ul></div></section>
  <section class="quiltsec" id="companies"><div class="wrap"><div class="head"><h2>${D.companies.length} companies to follow</h2><p>Open one for its results, dates, people and analyst targets, or to share its picture.</p></div><div class="quilt" id="quilt"></div></div></section>`;
  picked ??= n?.date; month ??= n ? new Date(day(n.date).getFullYear(), day(n.date).getMonth(), 1) : new Date(day(today).getFullYear(), day(today).getMonth(), 1);
  setCloth(wear && !home.first ? wear : clothFor(month)); home.first = false; cloth(); mine(); callList(); $('#sector').value = sector; document.querySelectorAll('[data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === sort)); race(); quilt();
}
const quilt = () => $('#quilt').innerHTML = D.companies.map(c => `<a href="#${c.t.toLowerCase()}" class="${follow.has(c.t) ? 'on' : ''}">${tile(c.t)}<span>${esc(c.name.replace(/ \(.*/, ''))}</span></a>`).join('');
function who(c) {
  const rows = [['Chief executive', c.ceo], ['Company secretary', c.secretary], ['Registrar', c.registrar], ['Investor relations', c.ir]], have = rows.filter(r => r[1]), miss = rows.filter(r => !r[1]).map(r => r[0].toLowerCase());
  return `${have.length ? `<dl class="who">${have.map(([k, p]) => `<div><dt>${k}</dt><dd>${p.name.includes('@') ? `<a href="mailto:${esc(p.name)}">${esc(p.name)}</a>` : esc(p.name)}${p.email ? `<span><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></span>` : ''}<span>${p.note ? esc(p.note).replace(/^./, s => s.toUpperCase()) + '. ' : ''}${src(p.url)}</span></dd></div>`).join('')}</dl>` : ''}${miss.length ? `<p class="small muted" style="margin-top:var(--s4)">Not confirmed yet: ${miss.join(', ')}.</p>` : ''}`;
}
function company(c) {
  if (!wear) setCloth(clothFor(nextResults() ? day(nextResults().date) : new Date()));
  document.title = `${c.name} results and dates: The Earnings Ledger`;
  const ev = ahead().filter(e => e.t === c.t), nx = ev.find(e => e.kind === 'results'), plans = D.plans.filter(p => p.t === c.t), rows = [['Revenue', c.rev], ['Profit before tax', c.pbt], ['Profit after tax', c.pat]].filter(r => r[1]);
  main.innerHTML = `${dye}<section class="co dark"><div class="wrap"><div class="txt"><a class="back" href="#companies">All companies</a><h1>${esc(c.name)}</h1><p>${esc(c.about)}</p><p>${nx ? `Next results: ${fmt(nx.date)}, ${days(until(nx.date))}.` : c.t === 'AIRTELAFRI' ? 'No results date announced yet.' : 'No results date announced yet. Audited 2026 accounts are due by 31 March 2027.'}</p><div class="row"><button class="btn main" data-share="one" data-t="${c.t}">Share ${esc(c.name.replace(/ \(.*/, ''))}</button>${followBtn(c.t)}</div></div><div class="bolt">${['', 'inv', 'mid', 'deep'].map(s => tile(c.t, s)).join('')}</div></div></section>
  <section><div class="wrap sheet"><div class="stack"><div><h2>Last results</h2><p style="margin-bottom:var(--s4)">${esc(c.why)}</p>${rows.length ? `<table><thead><tr><th>${esc(c.period)}</th><th>Reported</th><th>Year earlier</th><th>Change</th></tr></thead><tbody>${rows.map(([n, x]) => `<tr><th scope="row">${n === 'Revenue' && c.sector === 'Banks' ? 'Gross earnings' : n}</th><td><b>${money(x.now, c.cur)}</b></td><td>${x.then == null ? 'Not given' : money(x.then, c.cur)}</td><td>${(said(x) || 'Not given').replace(/^./, s => s.toUpperCase())}</td></tr>`).join('')}</tbody></table>` : '<p>No figures collected yet.</p>'}<p class="small muted" style="margin-top:var(--s4)">From ${c.src.map(s => src(s.url, s.name)).join(' and ')}.</p></div>
  <div><h2>Dates</h2><div class="stack dates" style="gap:var(--s6)">${ev.length ? ev.map(e => `<div><h3>${fmt(e.date)}</h3><p>${esc(e.text)}</p><p class="small row"><a href="${esc(gcal(e))}" target="_blank" rel="noopener">Add to Google Calendar</a>${src(e.url)}</p></div>`).join('') : '<p>Nothing announced yet. Follow the company and its next date will show on your calendar page.</p>'}</div></div></div>
  <div class="stack">${plans.length ? `<div><h2>What it says is coming</h2><ul class="list">${plans.map(p => `<li><h3>${esc(p.when)}</h3><p>${esc(p.text)} ${src(p.url)}</p></li>`).join('')}</ul></div>` : ''}<div><h2>Analyst calls</h2>${c.calls.length ? `<ul class="list">${c.calls.map(a => `<li><h3>${esc(a.broker)}: ${esc(a.rating)}, target ₦${a.target.toLocaleString('en')}</h3><p>${a.was ? `Was ₦${a.was}. ` : ''}Reported ${short(a.date)}. ${src(a.url)}</p></li>`).join('')}</ul>` : '<p>None collected yet.</p>'}</div><div><h2>Who to know</h2>${who(c)}</div></div></div></section>`;
}
function route() {
  const h = location.hash.slice(1), c = by[h.toUpperCase()]; let nav = 'top';
  if (c) { company(c); scrollTo(0, 0); nav = 'companies'; } else { if (!$('#quilt')) home(); const el = h && h !== 'main' && document.getElementById(h); if (el) { h === 'top' ? scrollTo(0, 0) : el.scrollIntoView(); if (['results', 'plans', 'companies'].includes(h)) nav = h; } else if (h && h !== 'main') { document.title = 'Not here yet: The Earnings Ledger'; main.innerHTML = '<section><div class="wrap head"><h1>That company is not here yet</h1><p>Check the spelling, or pick from the companies covered so far.</p><p><a class="btn" href="#companies">See all companies</a></p></div></section>'; } }
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.follow) { follow.has(d.follow) ? follow.delete(d.follow) : follow.add(d.follow); keep('follow', [...follow]); document.querySelectorAll(`[data-follow="${d.follow}"]`).forEach(x => { const on = follow.has(d.follow); x.textContent = on ? 'Following' : 'Follow'; x.setAttribute('aria-pressed', on); }); if ($('#mine')) { mine(); quilt(); } }
  if (d.act) return SHARE.act(d.act);
  if (d.share === 'score') return SHARE.score(tally(), wear);
  if (d.share) return d.share === 'one' ? SHARE.one(d.t, wear) : d.share === 'month' ? SHARE.month(month, wear) : SHARE.week(picked, wear);
  if (d.wear) { setCloth(CLOTHS.find(c => c.id === d.wear)); cloth(); $('#top').scrollIntoView(); }
  if (d.go) { month = new Date(month.getFullYear(), month.getMonth() + +d.go, 1); setCloth(clothFor(month)); const p = iso(month).slice(0, 7); picked = D.events.concat(D.deadlines).map(x => x.date).filter(x => x.startsWith(p) && x >= today).sort()[0]; cloth(); ($(`[data-go="${d.go}"]:not(:disabled)`) || $('[data-go]:not(:disabled)')).focus(); }
  if (d.day) { picked = d.day; document.querySelectorAll('[data-day]').forEach(x => x.setAttribute('aria-pressed', x === b)); const p = $('.day'); p.outerHTML = `<div class="day in" aria-live="polite">${dayPanel()}</div>`; $('[data-share="week"]')?.toggleAttribute('hidden', !D.events.some(x => x.date === picked)); }
  if (d.call) { const e = D.events.find(x => x.fy && callKey(x) === d.call); if (callState(e).state !== 'open') return callList(); calls[d.call] === d.v ? delete calls[d.call] : calls[d.call] = d.v; keep('calls', calls); callList(); $(`[data-call="${d.call}"][data-v="${d.v}"]`).focus(); }
  if (d.sort) { sort = d.sort; document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-pressed', x === b)); race(); }
  if (b.id === 'more') { all = true; race(); $('#race').children[12]?.querySelector('a').focus(); }
  if (d.jump) document.getElementById(d.jump).scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
});
document.addEventListener('change', e => { if (e.target.id === 'sector') { sector = e.target.value; race(); } });
const mode = () => { const d = document.documentElement.dataset.theme === 'dark'; $('#mode').setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); document.querySelector('meta[name=theme-color]').content = d ? '#0b1512' : '#ffffff'; };
$('#mode').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; keep('theme', t); mode(); }; mode();
const q = $('#q'), hits = $('#hits');
q.oninput = () => { const s = q.value.trim().toLowerCase(); hits.hidden = !s; if (s && D) { const a = D.companies.filter(c => (c.t + ' ' + c.name).toLowerCase().includes(s)).slice(0, 6); hits.innerHTML = a.map(c => `<a href="#${c.t.toLowerCase()}">${tile(c.t)}${esc(c.name)}</a>`).join('') || '<p>No company by that name yet</p>'; } };
q.onkeydown = e => { if (e.key === 'Enter') hits.querySelector('a')?.click(); if (e.key === 'Escape') { q.value = ''; hits.hidden = true; } };
document.addEventListener('click', e => { if (!e.target.closest('.find') || e.target.closest('#hits a')) { hits.hidden = true; if (e.target.closest('#hits a')) q.value = ''; } });
addEventListener('hashchange', route);
fetch('data/data.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { D = d; by = Object.fromEntries(d.companies.map(c => [c.t, c])); $('#fresh').textContent = `Last updated ${short(d.updated)}.`; route(); }).catch(() => { main.innerHTML = '<p class="wrap" style="padding-block:4rem">The calendar data did not load. Check your connection and reload the page.</p>'; });
