/* X2 member app — English, on the X2 identity. Every member action in a few taps.
   Reads and writes the same encrypted store as the staff system, so bookings, orders
   and requests show up at reception and with the coach right away. */
(() => {
'use strict';
const N = window.N, R = N.R, ST = N.store, h = N.h, raw = N.raw, ic = N.icon;
const S = () => ST.S;
const root = document.getElementById('mp');
const SK = 'x2.member';
const IMG = 'assets/img/app/';
N.me = { id: 'app', name: 'Member app', role: 'member' };

/* ================= format ================= */
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dOf = x => new Date(typeof x === 'number' ? x : N.parse(x));
const fDate = (x, y) => { const d = dOf(x); return d.getDate() + ' ' + MO[d.getMonth()] + (y ? ' ' + d.getFullYear() : ''); };
const fDay = x => { const d = dOf(x); return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()]; };
const rel = dk => dk === N.today() ? 'Today' : dk === N.addD(N.today(), 1) ? 'Tomorrow' : fDay(dk);
const fMin = m => { m = ((m % 1440) + 1440) % 1440; let hh = Math.floor(m / 60); const mm = m % 60, ap = hh < 12 ? 'am' : 'pm'; hh = hh % 12 || 12; return hh + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ap; };
const fTs = ts => { const d = new Date(ts); return fMin(d.getHours() * 60 + d.getMinutes()); };
const relTs = ts => { const k = N.dk(ts), t = N.dk(); return k === t ? 'Today' : k === N.addD(t, 1) ? 'Tomorrow' : fDay(k); };
const fWhen = ts => relTs(ts) + ', ' + fTs(ts);
const egp = n => 'EGP ' + Math.round(+n || 0).toLocaleString('en-US');
const pl = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
const dur = d => d >= 365 && d % 365 === 0 ? pl(d / 365, 'year') : d >= 30 && d % 30 === 0 ? pl(d / 30, 'month') : pl(d, 'day');
const ago = ts => { const s = (N.now() - ts) / 1000; if (s < 60) return 'Just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return pl(Math.floor(s / 3600), 'hour') + ' ago'; const d = Math.floor(s / 86400); return d === 1 ? 'Yesterday' : d < 7 ? d + ' days ago' : fDate(ts); };
const first = n => String(n || '').trim().split(/\s+/)[0];
const digits = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

/* data written in Arabic by the system, shown in English here */
const EX = { 'بنش برس': 'Bench press', 'إنكلاين دمبل': 'Incline dumbbell press', 'كابل فلاي': 'Cable fly', 'ديبس': 'Dips', 'تراي بوش داون': 'Triceps pushdown', 'ديدليفت': 'Deadlift', 'لات بول داون': 'Lat pulldown', 'سيتد رو': 'Seated row', 'باي باربل': 'Barbell curl', 'سكوات': 'Squat', 'ليج برس': 'Leg press', 'ليج كيرل': 'Leg curl', 'سمانة': 'Calf raise', 'أوفرهيد برس': 'Overhead press', 'لاترال ريز': 'Lateral raise', 'فيس بول': 'Face pull', 'بلانك': 'Plank', 'جوبلت سكوات': 'Goblet squat', 'بوش أب': 'Push-up', 'رو بالدمبل': 'Dumbbell row', 'تريدميل مايل': 'Incline treadmill', 'روينج': 'Rowing', 'بايك': 'Bike', 'دد باج': 'Dead bug', 'رومانيان ديدليفت': 'Romanian deadlift', 'لانجز': 'Lunges', 'فارمر ووك': "Farmer's walk" };
const DAYN = { 'صدر وتراي': 'Chest & triceps', 'ضهر وباي': 'Back & biceps', 'رجل': 'Legs', 'كتف وبطن': 'Shoulders & core', 'جسم كامل A': 'Full body A', 'كارديو وبطن': 'Cardio & core', 'جسم كامل B': 'Full body B' };
const PROGN = { 'تضخيم 4 أيام': 'Muscle gain · 4 days', 'نزول وزن 3 أيام': 'Fat loss · 3 days' };
const GOALS = [['تخسيس', 'Lose fat'], ['تضخيم', 'Build muscle'], ['لياقة', 'Get fit'], ['قوة', 'Get stronger'], ['علاج طبيعي', 'Recover']];
const exN = s => EX[s] || s;
const dayN = s => DAYN[s] || String(s).replace(/^يوم\s*(\d+)$/, 'Day $1');
const progN = s => PROGN[s] || s;
const repsN = s => String(s).replace('لحد الفشل', 'To failure').replace(/(\d+)\s*ث$/, '$1 s').replace(/(\d+)\s*د$/, '$1 min').replace(/(\d+)\s*م$/, '$1 m');
const noLoad = s => /[دثم]$/.test(String(s).trim());
const goalN = g => (GOALS.find(x => x[0] === g) || [0, g || 'Not set'])[1];
const planN = p => p ? (p.en || p.ar) : 'No plan';
const EXTRA = { vip: 'Locker and towel' };
const perks = p => {
  const a = [];
  if (p.k === 'sess') a.push(pl(p.n, 'visit') + ' in ' + p.days + ' days');
  else if (p.k === 'pass') a.push('One visit');
  else if (p.k === 'cls') a.push(pl(p.n, 'class', 'classes') + ' in ' + p.days + ' days');
  else if (p.k === 'pt') a.push(pl(p.n, 'session') + ' in ' + p.days + ' days');
  else a.push(dur(p.days));
  if (p.win) a.push(fMin(p.win[0]) + ' to ' + fMin(p.win[1]));
  if (p.k === 'time' || p.k === 'sess') a.push(p.cls ? 'Classes included' : 'Gym floor only');
  if (p.fz) a.push('Freeze ' + p.fz + ' days');
  if (p.guests) a.push(pl(p.guests, 'guest pass', 'guest passes'));
  if (EXTRA[p.id]) a.push(EXTRA[p.id]);
  if (p.tag === 'student') a.push('Student ID needed');
  return a;
};
const SP = { 'قوة وتضخيم': 'Strength & muscle', 'بوكسينج': 'Boxing', 'كروس فيت': 'CrossFit', 'كارديو وهيت': 'Cardio & HIIT', 'فانكشنال': 'Functional', 'بيلاتس وتنشيف': 'Pilates & toning', 'فانكشنال سيدات': 'Functional', 'كارديو دانس': 'Dance cardio' };
const spN = s => s ? (SP[s] || s) : 'Coach';
const coachN = id => { const u = R.user(id); return u ? u.name : 'your coach'; };
const floorN = m => R.floor(R.floorOf(m), m.b).en;
const lineN = l => {
  if (['sub', 'day', 'pt', 'cls'].includes(l.k)) { const p = R.plan(l.ref); return planN(p) + (l.coach ? ' · ' + coachN(l.coach) : ''); }
  if (l.k === 'fee') return /تحويل/.test(l.d) ? 'Transfer fee' : 'Registration fee';
  if (l.k === 'credit') return 'Unused value of current plan';
  if (l.k === 'prod') { const p = R.prod(l.ref); return p ? p.en : l.d; }
  if (l.k === 'locker') { const x = /(\d+)/.exec(l.d); return 'Locker' + (x ? ' ' + x[1] : ''); }
  if (l.k === 'due') return 'Balance';
  return l.en || l.d;
};
const MT = { insta: ['InstaPay', 'zap', 'إنستاباي'], vf: ['Vodafone Cash', 'phone', 'فودافون كاش'], desk: ['At reception', 'building', 'في الاستقبال'], card: ['Card', 'card', 'كارت'], cash: ['Cash', 'wallet', 'كاش'], bank: ['Bank transfer', 'building', 'تحويل بنكي'] };
const REQ_EN = { freeze: 'Freeze', renew: 'Renewal', pt: 'Personal training', info: 'Question', cancel: 'Cancel membership', pay: 'Payment', guest: 'Guest pass', transfer: 'Plan transfer', issue: 'Problem report', feedback: 'Feedback', program: 'Training program', profile: 'Profile change', delete: 'Delete account' };

/* ================= small UI kit ================= */
const av = (p, cls = '') => {
  if (!p) return h`<span class="av ${cls}">?</span>`;
  const pic = p.photo && (p.g !== 'f' || String(p.photo).startsWith('data:'));
  return pic ? h`<span class="av ${cls}"><img src="${String(p.photo).startsWith('data:') ? p.photo : 'assets/img/' + p.photo}" alt=""></span>` : h`<span class="av ${cls}">${N.ini(p.name)}</span>`;
};
const chev = raw('<svg class="ic s chev" viewBox="0 0 24 24" aria-hidden="true" style="transform:scaleX(-1)"><path d="m15 6-6 6 6 6"/></svg>');
const row = (o) => h`<button class="li ${o.cls || ''}" ${o.act ? raw('data-act="' + N.esc(o.act) + '"') : ''} ${o.arg != null ? raw('data-arg="' + N.esc(o.arg) + '"') : ''}>${o.i ? h`<span class="li-i">${ic(o.i, 's')}</span>` : ''}<span class="grow"><span class="t1" style="display:block">${o.t}</span>${o.s ? h`<span class="t2" style="display:block">${o.s}</span>` : ''}</span>${o.v != null ? h`<span class="v">${o.v}</span>` : ''}${o.noChev ? '' : chev}</button>`;
const empty = (i, t, s, btn) => h`<div class="empty">${ic(i)}<b>${t}</b>${s ? h`<span class="small">${s}</span>` : ''}${btn || ''}</div>`;
const stChip = st => h`<span class="st ${st.tone || ''}">${st.en}</span>`;

let toastT;
const toast = (t, tone = 'ok') => {
  let el = N.$('.toast');
  if (!el) { el = document.createElement('div'); el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.className = 'toast ' + tone; N.set(el, h`${ic(tone === 'ok' ? 'check' : 'alert', 's')}<span>${t}</span>`);
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3000);
};
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };

/* layers (pages and sheets) live in browser history, so the phone's back button closes them */
const layers = []; let after = null;
const pushLayer = close => { layers.push(close); history.pushState({ x2: layers.length }, ''); };
addEventListener('popstate', e => {
  const want = (e.state && e.state.x2) || 0;
  while (layers.length > want) layers.pop()();
  if (after) { const f = after; after = null; setTimeout(f, 0); }
});
const back = fn => { if (layers.length) { if (fn) after = fn; history.back(); } else if (fn) fn(); };
const backAll = fn => { if (layers.length) { if (fn) after = fn; history.go(-layers.length); } else if (fn) fn(); };

const sheet = (title, opt = {}) => {
  const el = N.el(String(h`<div class="sh-wrap"><div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true" aria-label="${title}"><div class="sh-grab"></div><div class="sh-h"><b>${title}</b><button class="ib" data-x aria-label="Close">${ic('x')}</button></div><div class="sh-b"></div></div></div>`));
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  const sh = { el, b: el.querySelector('.sh-b'), open: true, set: x => N.set(sh.b, x), close: fn => back(fn) };
  pushLayer(() => { sh.open = false; clearInterval(sh.t); el.classList.remove('on'); setTimeout(() => el.remove(), 330); if (opt.onClose) opt.onClose(); });
  el.querySelector('.sh-bg').onclick = () => sh.close();
  el.querySelector('[data-x]').onclick = () => sh.close();
  return sh;
};
const ask = (title, text, ok = 'Confirm', danger) => new Promise(res => {
  let v = false; const sh = sheet(title, { onClose: () => res(v) });
  sh.set(h`<p class="soft">${text}</p><div class="btns"><button class="btn line" data-n>Not now</button><button class="btn ${danger ? 'danger' : 'red'}" data-y>${ok}</button></div>`);
  sh.b.onclick = e => { if (e.target.closest('[data-y]')) { v = true; sh.close(); } else if (e.target.closest('[data-n]')) sh.close(); };
});
const doneSheet = (title, text, btn = 'Done', fn) => {
  const sh = sheet(title);
  sh.set(h`<div class="done"><span class="done-i">${ic('check')}</span><p class="soft">${text}</p></div><button class="btn red block xl" data-ok>${btn}</button>`);
  sh.b.querySelector('[data-ok]').onclick = () => sh.close(fn);
  return sh;
};

const pages = [];
const openPage = (title, fn, opt = {}) => {
  const el = N.el(String(h`<section class="page" role="dialog" aria-label="${title}"><header class="page-h"><button class="ib" data-back aria-label="Back">${ic('arrow')}</button><b>${title}</b></header><div class="page-b ${opt.bar ? 'has-bar' : ''}"></div></section>`));
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
  const pg = { el, b: el.querySelector('.page-b'), title, draw: () => fn(pg.b, pg) };
  pages.push(pg);
  pushLayer(() => { pages.splice(pages.indexOf(pg), 1); if (pg.bye) pg.bye(); el.remove(); if (!pages.length) document.body.style.overflow = ''; refresh(); });
  el.querySelector('[data-back]').onclick = () => back();
  pg.draw(); pg.b.classList.add('enter');
  return pg;
};

/* images picked on the phone get shrunk before they are stored */
const shrink = (file, max = 900, q = .72) => new Promise((res, rej) => {
  const url = URL.createObjectURL(file); const img = new Image();
  img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q)); };
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
  img.src = url;
});
const pickImage = (max, q) => new Promise(res => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return res(null); try { res(await shrink(f, max, q)); } catch (e) { toast('That image could not be read', 'bad'); res(null); } };
  i.click();
});

/* ================= state & data ================= */
let me = null, tab = 'home', trainSeg = 'workout', cDay = 0, qrT = null;
const save = () => { try { localStorage.setItem(SK, JSON.stringify({ m: me.id, t: Date.now() })); } catch (e) { } };
const rules = () => S().settings.rules;
const myReqs = () => S().reqs.filter(r => r.m === me.id);
const pendingOrders = () => myReqs().filter(r => r.k === 'pay' && r.st === 'new');
const orderTitle = o => o ? o.lines.map(lineN).join(' + ') : 'Order';
const myProg = () => S().progs.filter(x => x.m === me.id).pop();
const curFreeze = () => { const sub = R.status(me).sub; const dk = N.today(); return sub && (sub.fz || []).find(z => z.f <= dk && dk <= z.t); };
const classPack = dk => R.subsOf(me).find(x => x.k === 'cls' && x.st === 'ok' && x.s <= dk && dk <= x.e && x.u < x.n);
const req = (k, d, o) => {
  N.tx(s => { s.reqs.push(Object.assign({ id: N.uid('rq'), m: me.id, k, d, at: N.now(), st: 'new', src: 'app' }, o ? { o } : {})); N.audit.add(s, 'request.new', 'member', me.id, me.name + ' · ' + (R.REQ[k] || k) + ' · ' + d); });
};
const whyNot = inst => {
  if (inst.cx) return 'Cancelled';
  if (inst.end < N.now()) return 'Finished';
  if (inst.sl.g !== 'any' && inst.sl.g !== me.g) return inst.sl.g === 'f' ? 'Ladies only' : 'Men only';
  if (me.strikes && me.strikes.until && me.strikes.until >= N.today()) return 'Booking paused';
  if (classPack(inst.d)) return null;
  const st = R.status(me, inst.d);
  if (!st.sub || !['active', 'expiring'].includes(st.k)) return 'Needs a plan';
  if (!(R.plan(st.sub.p) || {}).cls) return 'Not in your plan';
  return null;
};
const promoCheck = (code, planId) => {
  code = String(code || '').trim(); if (!code) return null;
  const p = S().promos.find(x => x.code.toUpperCase() === code.toUpperCase()); const dk = N.today();
  if (!p) return { err: "That code doesn't exist." };
  if (!p.on || (p.t && dk > p.t)) return { err: 'That code has expired.' };
  if (p.f && dk < p.f) return { err: 'That code starts on ' + fDate(p.f) + '.' };
  if (p.max && p.used >= p.max) return { err: 'That code has run out.' };
  if (p.plans && p.plans.length && (!planId || !p.plans.includes(planId))) return { err: "That code doesn't work here." };
  return p;
};

/* ================= welcome, sign in, join ================= */
const welcome = () => {
  clearInterval(qrT); stopRest();
  const progs = new Set(S().progs.map(x => x.m));
  const recent = new Set(S().ins.filter(x => !x.v && x.t > N.now() - 4 * N.DAY).map(x => x.m));
  const ok = m => m && !m.arch && recent.has(m.id) && ['active', 'expiring'].includes(R.status(m).k);
  const demo = [S().members.find(m => m.g === 'm' && m.photo && ok(m) && progs.has(m.id) && R.ptPacks(m).length), S().members.find(m => m.g === 'm' && ok(m) && progs.has(m.id)), S().members.find(m => m.g === 'f' && ok(m) && progs.has(m.id))].filter(Boolean).filter((m, i, a) => a.indexOf(m) === i);
  N.set(root, h`<div class="wel"><img class="wel-bg" src="${IMG}welcome.webp" alt="">
    <div class="wel-in"><img class="wel-mk" src="${IMG}mark.webp" alt="X2"><div class="wel-gym">GYM</div><div class="wel-tag"><i></i>Stronger everyday<i></i></div></div>
    <div class="wel-cta"><button class="btn red xl block" data-w="signin">Sign in</button><button class="btn line xl block" data-w="join">Join X2</button>
      ${demo.length ? h`<div class="demo"><div class="row"><span class="badge">Demo</span><span class="tiny mute">Try it as a member</span></div><div class="chips">${demo.map(m => h`<button class="chip" data-demo="${m.id}">${av(m, 's')}<span><bdi>${first(m.name)}</bdi> · ${m.g === 'f' ? 'Ladies' : 'Men'}</span></button>`)}</div></div>` : ''}
      <div class="foot">Built by <b>ATHR</b></div></div></div>`);
  root.onclick = e => {
    const d = e.target.closest('[data-demo]'); if (d) { signIn(R.mem(d.dataset.demo)); return; }
    const w = e.target.closest('[data-w]'); if (!w) return;
    if (w.dataset.w === 'signin') signInSheet(); else joinPage();
  };
};
const signIn = m => { me = m; save(); tab = 'home'; root.onclick = null; backAll(() => shell()); };
const tries = () => { try { return JSON.parse(sessionStorage.getItem('x2.ptries') || '{"n":0,"u":0}'); } catch (e) { return { n: 0, u: 0 }; } };
const signInSheet = () => {
  const sh = sheet('Sign in');
  sh.set(h`<form class="form" autocomplete="off" novalidate><div class="field"><label for="f-no">Member number</label><input class="inp num" id="f-no" name="no" inputmode="numeric" placeholder="1042" autocomplete="off"></div>
    <div class="field"><label for="f-ph">Mobile number</label><input class="inp num" id="f-ph" name="ph" inputmode="tel" placeholder="01X XXXX XXXX" autocomplete="tel"></div>
    <div class="err" data-err></div><button class="btn red block xl">Sign in</button><p class="tiny mute" style="text-align:center">No member number yet? Ask reception, or join from the app.</p></form>`);
  const f = sh.b.querySelector('form'), err = sh.b.querySelector('[data-err]');
  setTimeout(() => f.no.focus(), 350);
  f.onsubmit = e => {
    e.preventDefault();
    const t = tries(); if (Date.now() < t.u) { err.textContent = 'Too many tries. Wait ' + Math.ceil((t.u - Date.now()) / 1000) + ' seconds.'; return; }
    const m = R.byNo(digits(f.no.value).trim());
    if (!m || m.ph !== N.normPhone(digits(f.ph.value)) || m.arch) {
      t.n++; if (t.n >= 5) t.u = Date.now() + 60000 * Math.pow(2, Math.floor(t.n / 5) - 1);
      sessionStorage.setItem('x2.ptries', JSON.stringify(t));
      err.textContent = t.n >= 5 ? 'Too many tries. Locked for a minute.' : "That doesn't match our records."; return;
    }
    sessionStorage.removeItem('x2.ptries'); signIn(m);
  };
};
const joinPage = () => {
  const d = { step: 1, name: '', ph: '', g: 'm', goal: 'لياقة', plan: 'm1' };
  const redraw = () => { pg.draw(); pg.el.scrollTop = 0; };
  const pg = openPage('Join X2', (b) => {
    const plans = S().plans.filter(p => p.on && ['time', 'sess', 'pass'].includes(p.k));
    if (d.step === 1) {
      N.set(b, h`<div class="dots"><i class="on"></i><i></i><i></i></div><h1 class="h1" style="margin:16px 0 6px">About you</h1><p class="soft small">Two floors, one standard. Pick yours.</p>
        <form class="form" style="margin-top:20px" novalidate autocomplete="off">
          <div class="field"><label for="j-n">Full name</label><input class="inp" id="j-n" name="name" value="${d.name}" autocomplete="name" dir="auto"></div>
          <div class="field"><label for="j-p">Mobile number</label><input class="inp num" id="j-p" name="ph" value="${d.ph}" inputmode="tel" placeholder="01X XXXX XXXX" autocomplete="tel"></div>
          <div class="field"><label>Your floor</label><div class="pick">${[['m', "Men's floor"], ['f', "Ladies' floor"]].map(x => h`<button type="button" class="${d.g === x[0] ? 'on' : ''}" data-g="${x[0]}">${x[1]}</button>`)}</div></div>
          <div class="field"><label>Your goal</label><div class="pick">${GOALS.slice(0, 4).map(x => h`<button type="button" class="${d.goal === x[0] ? 'on' : ''}" data-goal="${x[0]}">${x[1]}</button>`)}</div></div>
          <div class="err" data-err></div><button class="btn red block xl">Continue</button></form>`);
      const f = b.querySelector('form'), err = b.querySelector('[data-err]');
      b.onclick = e => { const g = e.target.closest('[data-g]'); if (g) { d.g = g.dataset.g; b.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === g)); } const o = e.target.closest('[data-goal]'); if (o) { d.goal = o.dataset.goal; b.querySelectorAll('[data-goal]').forEach(x => x.classList.toggle('on', x === o)); } };
      f.onsubmit = e => {
        e.preventDefault(); d.name = f.name.value.trim().replace(/\s+/g, ' '); d.ph = N.normPhone(digits(f.ph.value));
        if (d.name.length < 3 || !/\s/.test(d.name)) { err.textContent = 'Please write your first and last name.'; f.name.focus(); return; }
        if (!N.okPhone(d.ph)) { err.textContent = 'Use an Egyptian mobile number, 11 digits.'; f.ph.focus(); return; }
        if (R.dupes(d.ph).length) { err.textContent = 'This number already has an account. Sign in instead.'; return; }
        d.step = 2; b.onclick = null; redraw();
      };
    } else {
      N.set(b, h`<div class="dots"><i class="on"></i><i class="on"></i><i></i></div><div class="row" style="margin:16px 0 6px"><h1 class="h1 grow">Pick a plan</h1>${plans.some(p => p.demo) ? h`<span class="badge">Demo prices</span>` : ''}</div><p class="soft small">You pay in the next step. Your plan starts once the payment is confirmed.</p>
        <div style="margin-top:18px">${plans.map(p => planCard(p, d.plan === p.id))}</div>
        <button class="btn red block xl" data-next style="margin-top:18px">Continue to payment</button><button class="btn ghost block" data-prev style="margin-top:6px">Back</button>`);
      b.onclick = e => {
        const p = e.target.closest('[data-plan]'); if (p) { d.plan = p.dataset.plan; b.querySelectorAll('[data-plan]').forEach(x => x.classList.toggle('on', x === p)); return; }
        if (e.target.closest('[data-prev]')) { d.step = 1; redraw(); return; }
        if (e.target.closest('[data-next]')) {
          const m = R.addMember({ name: d.name, ph: d.ph, g: d.g, dob: '', src: 'app', em: null, goal: d.goal, photo: null, tags: [], b: 'b1' });
          me = m; save(); tab = 'home'; root.onclick = null;
          const planId = d.plan;
          backAll(() => { shell(); checkoutPage({ kind: 'plan', plan: planId, welcome: true }); });
        }
      };
    }
  });
};
const planCard = (p, on) => h`<button class="plan ${on ? 'on' : ''}" data-plan="${p.id}">${p.pop ? h`<span class="tag red pop">Most popular</span>` : ''}<div class="plan-h"><b>${planN(p)}</b><span class="p num">${egp(p.price)}</span></div><div class="perks">${perks(p).map(x => h`<span>${x}</span>`)}</div></button>`;

/* ================= shell & tabs ================= */
const TABS = [['home', 'home', 'Home'], ['classes', 'calendar', 'Classes'], ['train', 'dumbbell', 'Train'], ['progress', 'chart', 'Progress'], ['me', 'user', 'Account']];
const shell = () => {
  N.set(root, h`<div class="app"><main class="view" id="view"></main><nav class="tabs" aria-label="Main">${TABS.map(t => h`<button data-tab="${t[0]}" class="${t[0] === tab ? 'on' : ''}">${ic(t[1])}<span>${t[2]}</span></button>`)}</nav></div>`);
  root.querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); };
  draw(true);
};
const goTab = t => { tab = t; N.$$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); if (t !== 'train') stopRest(); draw(true); scrollTo(0, 0); };
const draw = anim => {
  clearInterval(qrT); const v = N.$('#view'); if (!v || !me) return;
  me = R.mem(me.id) || me;
  v.onclick = null; v.oninput = null;
  VIEWS[tab](v);
  if (anim) { v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); }
};
const refresh = () => { if (!me) return; me = R.mem(me.id) || me; if (pages.length) pages[pages.length - 1].draw(); else draw(); };

/* ================= HOME ================= */
const feed = () => {
  const out = [], st = R.status(me);
  myReqs().filter(r => r.st !== 'new' && r.at2 && !(r.k === 'pay' && r.st === 'done')).forEach(r => out.push({ t: r.at2, i: r.st === 'done' ? 'check' : 'x', ti: (REQ_EN[r.k] || 'Request') + (r.st === 'done' ? ': done' : ': declined'), s: r.k === 'pay' ? orderTitle(r.o) : (r.why || '') }));
  (R.ix().bksM.get(me.id) || []).forEach(b => {
    const sl = R.slot(b.sl); if (!sl || b.d < N.addD(N.today(), -7)) return; const c = R.cls(sl.c);
    if (b.prom) out.push({ t: b.prom, i: 'zap', ti: "You're in from the waitlist", s: c.en + ', ' + rel(b.d) + ' ' + fMin(sl.tm) });
    if (b.byGym) { const x = S().cxl.find(q => q.sl === b.sl && q.d === b.d); out.push({ t: x ? x.at : b.at, i: 'ban', ti: 'Class cancelled by the gym', s: c.en + ', ' + rel(b.d) + ' ' + fMin(sl.tm) }); }
  });
  R.invsOf(me).filter(i => i.st !== 'void' && i.at > N.now() - 30 * N.DAY).forEach(i => out.push({ t: i.at, i: 'receipt', ti: 'Payment received', s: egp(R.paid(i)) + ' · ' + i.lines.map(lineN).join(' + ') }));
  const pt = (R.ix().pt.get(me.id) || []).find(x => x.st === 'plan' && x.at > N.now() && x.at < N.now() + 26 * N.HOUR);
  if (pt) out.push({ t: pt.at - 24 * N.HOUR, i: 'award', ti: 'Personal training ' + relTs(pt.at).toLowerCase(), s: fTs(pt.at) + ' with ' + coachN(pt.coach) });
  if (st.k === 'expiring' && !R.nextSub(me, st.sub)) out.push({ t: N.bdStart(), i: 'renew', ti: 'Your plan ends soon', s: planN(R.plan(st.sub.p)) + ' ends ' + fDate(st.sub.e) });
  const bal = R.balance(me); if (bal.due) out.push({ t: N.bdStart() + 1, i: 'wallet', ti: egp(bal.due) + ' due', s: bal.next ? 'By ' + fDate(bal.next) : '' });
  return out.filter(x => x.t <= N.now()).sort(N.by('t', -1)).slice(0, 30);
};
const seenKey = () => 'x2.seen.' + me.id;
const unread = () => { const s = +localStorage.getItem(seenKey()) || 0; return feed().filter(x => x.t > s).length; };

const alerts = () => {
  const st = R.status(me), sub = st.sub, out = [], p = sub && R.plan(sub.p);
  const pend = pendingOrders(), nx = sub && R.nextSub(me, sub);
  if (pend.length) out.push({ i: 'clock', tone: 'warn', t: 'Payment under review', s: pend.length > 1 ? pend.length + ' orders waiting' : orderTitle(pend[0].o), act: 'requests', a: 'View' });
  const bal = R.balance(me); if (bal.due) out.push({ i: 'wallet', t: egp(bal.due) + ' due', s: bal.next ? 'By ' + fDate(bal.next) : 'Pay any time', act: 'paydue', a: 'Pay' });
  if (st.k === 'frozen') { const z = curFreeze(); out.push({ i: 'snow', tone: 'warn', t: 'Plan frozen', s: z ? 'Until ' + fDate(z.t) : '', act: 'unfreeze', a: 'Unfreeze' }); }
  const planPending = pend.some(r => r.o && ['plan'].includes(r.o.kind));
  if (nx) out.push({ i: 'calendar', tone: 'ok', t: 'Next plan starts ' + fDate(nx.s), s: planN(R.plan(nx.p)) });
  else if (!planPending) {
    if (st.k === 'expiring') out.push({ i: 'renew', tone: 'warn', t: sub.n != null && st.left.sess <= rules().lowSess ? pl(Math.max(0, st.left.sess), 'visit') + ' left' : 'Ends in ' + pl(st.left.days, 'day'), s: planN(p), act: 'renew', a: 'Renew' });
    if (['expired', 'used'].includes(st.k)) out.push({ i: 'renew', t: 'Your plan has ended', s: 'Renew to keep training', act: 'renew', a: 'Renew' });
    if (st.k === 'none') out.push({ i: 'ticket', t: 'No active plan', s: 'Pick a plan to get in', act: 'renew', a: 'Plans' });
  }
  if (st.k === 'future') out.push({ i: 'calendar', tone: 'ok', t: 'Your plan starts ' + fDate(sub.s), s: planN(p) });
  if (me.strikes && me.strikes.until && me.strikes.until >= N.today()) out.push({ i: 'ban', t: 'Class booking paused', s: 'Until ' + fDate(me.strikes.until) + ' after missed classes' });
  return out;
};
const alertRow = a => h`<button class="alert ${a.tone || ''}" ${a.act ? raw('data-act="' + a.act + '"') : ''}>${ic(a.i)}<span class="grow"><b>${a.t}</b>${a.s ? h`<span>${a.s}</span>` : ''}</span>${a.a ? h`<span class="btn sm line" style="pointer-events:none">${a.a}</span>` : ''}</button>`;

const nextBk = () => (R.ix().bksM.get(me.id) || []).filter(x => ['in', 'wait'].includes(x.st)).map(x => { const sl = R.slot(x.sl); return { x, sl, at: N.parse(x.d) + sl.tm * N.MIN }; }).filter(o => o.at + o.sl.dur * N.MIN > N.now()).sort(N.by('at'))[0];
const nextPt = () => (R.ix().pt.get(me.id) || []).filter(x => x.st === 'plan' && x.at > N.now() - N.HOUR).sort(N.by('at'))[0];

const liveCard = () => {
  const b = me.b, fl = R.floorOf(me), F = R.floor(fl, b), inside = R.inside(b, N.now(), fl).length, cap = F.cap || 1;
  const load = inside / cap, open = R.isOpen(b);
  const lvl = !open ? 'Closed' : load < .35 ? 'Quiet' : load < .7 ? 'Steady' : 'Busy';
  const hrs = new Array(24).fill(0);
  for (let k = 1; k <= 4; k++) { const s0 = N.bdStart() - k * 7 * N.DAY; S().ins.forEach(x => { if (!x.v && x.b === b && R.recFl(x) === fl && x.t >= s0 && x.t < s0 + N.DAY) hrs[new Date(x.t).getHours()]++; }); }
  const avg = hrs.map(x => x / 4), cur = new Date().getHours(), span = [...Array(17).keys()].map(i => i + 7), mx = Math.max(1, ...avg);
  const best = span.filter(x => x > cur).sort((a, c) => avg[a] - avg[c])[0];
  return h`<section class="card"><div class="row"><div class="grow"><div class="lbl">${F.en} · Live</div><div class="h3" style="margin-top:8px">${lvl}${open ? h` <span class="mute small" style="font-weight:600">· ${inside} of ${cap} inside</span>` : ''}</div></div><span class="st ${!open ? '' : load < .35 ? 'ok' : load < .7 ? 'warn' : 'bad'}">${open ? 'Open' : 'Closed'}</span></div>
    <div class="occ" aria-hidden="true">${span.map(x => h`<i class="${x === cur ? 'now' : ''}" style="height:${Math.max(6, avg[x] / mx * 100).toFixed(0)}%"></i>`)}</div>
    <div class="occ-x tiny mute"><span>7 am</span><span>3 pm</span><span>11 pm</span></div>${best != null && open ? h`<div class="small soft" style="margin-top:10px">Quietest later today: around ${fMin(best * 60)}</div>` : ''}</section>`;
};

const QA = [['classes', 'calendar', 'Classes'], ['workout', 'dumbbell', 'Workout'], ['coach', 'award', 'Coach'], ['guest', 'userplus', 'Guests'], ['freeze', 'snow', 'Freeze'], ['renew', 'renew', 'Renew'], ['shop', 'bag', 'Shop'], ['locker', 'locker', 'Locker']];
const home = v => {
  const st = R.status(me), sub = st.sub, p = sub && R.plan(sub.p);
  const total = sub ? (sub.n != null ? sub.n : N.diffD(sub.s, sub.e) + 1) : 0;
  const left = sub && st.left ? (sub.n != null ? Math.max(0, st.left.sess) : Math.max(0, st.left.days)) : 0;
  const unit = sub && sub.n != null ? (left === 1 ? 'visit left' : 'visits left') : (left === 1 ? 'day left' : 'days left');
  const hr = new Date().getHours(), greet = hr >= 5 && hr < 12 ? 'Good morning' : hr >= 12 && hr < 17 ? 'Good afternoon' : 'Good evening';
  const nb = nextBk(), np = nextPt(), un = unread(), al = alerts();
  const frozen = st.k === 'frozen';
  N.set(v, h`<div class="top"><div class="grow hello"><div class="eb">${greet}</div><h1 class="h1"><bdi>${first(me.name)}</bdi></h1></div><button class="ib" data-act="notifs" aria-label="Notifications">${ic('bell')}${un ? h`<i class="dot"></i>` : ''}</button></div>
    <section class="pass"><div class="pass-top"><img src="${IMG}mark-160.webp" alt="X2">${stChip(st)}</div>
      <div class="pass-mid"><button class="qr" data-act="qr" aria-label="Show my entry code"><div id="qr"></div><div class="qr-bar"><i id="qrbar"></i></div></button>
        <div class="pass-info grow"><div class="lbl">${planN(p)}</div>${sub && !['none', 'expired', 'used'].includes(st.k) ? h`<b class="big num">${left}</b><div class="small soft">${unit}${total ? h` <span class="mute">of ${total}</span>` : ''}</div><div class="tiny mute" style="margin-top:4px">${st.k === 'future' ? 'Starts ' + fDate(sub.s) : 'Until ' + fDate(sub.e, true)}</div>` : h`<b class="big">—</b><div class="small soft">${st.en}</div>`}</div></div>
      <div class="pass-foot"><span class="num">#${me.no}</span><span>${floorN(me)}</span><span>Scan at the gate</span></div></section>
    ${al.length ? h`<div class="stack" style="margin-top:12px">${al.map(alertRow)}</div>` : ''}
    <div class="qa" style="margin-top:14px">${QA.map(a => { const lab = a[0] === 'freeze' && frozen ? 'Unfreeze' : a[2]; return h`<button data-act="${a[0] === 'freeze' && frozen ? 'unfreeze' : a[0]}">${ic(a[1])}<span>${lab}</span></button>`; })}</div>
    ${nb || np ? h`<div class="sec"><div class="sec-h"><span class="lbl">Up next</span></div><div class="list">${nb ? row({ i: 'calendar', t: R.cls(nb.sl.c).en + (nb.x.st === 'wait' ? ' · waitlist' : ''), s: rel(nb.x.d) + ', ' + fMin(nb.sl.tm) + ' · ' + nb.sl.dur + ' min', act: 'mybk' }) : ''}${np ? row({ i: 'award', t: 'Personal training', s: fWhen(np.at) + ' · ' + coachN(np.coach), act: 'coach' }) : ''}</div></div>` : ''}
    <div class="sec">${liveCard()}</div>`);
  paintQr();
};
const paintQr = () => {
  clearInterval(qrT);
  const paint = async () => {
    const box = N.$('#qr'); if (!box || !me) return clearInterval(qrT);
    const code = await R.phoneCode(me); N.set(box, N.qrSvg(code, 'M'));
    const leftS = R.WIN - (Math.floor(Date.now() / 1000) % R.WIN); const bar = N.$('#qrbar'); if (bar) bar.style.transform = `scaleX(${leftS / R.WIN})`;
  };
  paint(); qrT = setInterval(paint, 1000);
};
const qrSheet = () => {
  const sh = sheet('Entry code');
  sh.set(h`<div class="qr-big" id="qrbig"></div><div style="text-align:center"><div class="h3"><bdi>${me.name}</bdi></div><div class="small mute num" style="margin-top:4px">#${me.no} · ${floorN(me)}</div></div><div class="bar"><i id="qrbig-bar" style="width:100%"></i></div><p class="tiny mute" style="text-align:center">The code changes every ${R.WIN} seconds, so screenshots won't work. Turn your brightness up.</p>`);
  const paint = async () => { if (!sh.open) return; const code = await R.phoneCode(me); N.set(sh.b.querySelector('#qrbig'), N.qrSvg(code, 'M')); sh.b.querySelector('#qrbig-bar').style.width = ((R.WIN - (Math.floor(Date.now() / 1000) % R.WIN)) / R.WIN * 100) + '%'; };
  paint(); sh.t = setInterval(paint, 1000);
};

/* ================= CLASSES ================= */
const clsCard = (x, mine) => {
  const b = mine.find(y => y.sl === x.sl.id && y.d === x.d && ['in', 'wait'].includes(y.st));
  const why = b ? null : whyNot(x), left = x.sl.cap - x.in.length, t = fMin(x.sl.tm).split(' ');
  const action = b ? h`<span class="tag ${b.st === 'wait' ? 'warn' : 'red'}">${b.st === 'wait' ? 'Waitlist' : 'Booked'}</span><button class="btn sm line" data-cx="${b.id}">Cancel</button>`
    : x.cx ? '' : why ? h`<span class="tag">${why}</span>${why === 'Not in your plan' || why === 'Needs a plan' ? h`<button class="btn sm line" data-act="renew" data-arg="cls">Get access</button>` : ''}`
      : h`<button class="btn sm red" data-bk="${x.sl.id}">${left > 0 ? 'Book' : 'Waitlist'}</button>`;
  return h`<article class="cls ${b ? 'mine' : ''} ${x.cx ? 'off' : ''}"><div class="cls-t"><b>${t[0]}</b><small>${t[1]}</small></div><div class="cls-m grow"><b>${x.cls.en}</b><span>${x.sl.dur} min · <bdi>${coachN(x.sl.coach)}</bdi></span>${x.cx ? h`<span class="full">Cancelled by the gym</span>` : b ? '' : left > 0 ? h`<span class="left">${pl(left, 'spot')} left</span>` : h`<span class="full">Full · ${x.wait.length} waiting</span>`}</div><div class="cls-a">${action}</div></article>`;
};
const cancelBk = async id => {
  const bk = S().bks.find(x => x.id === id); if (!bk) return; const sl = R.slot(bk.sl);
  const late = bk.st === 'in' && N.parse(bk.d) + sl.tm * N.MIN - N.now() < rules().lateCancel * N.HOUR;
  const ok = await ask(late ? 'Late cancel' : 'Cancel booking', late ? 'The class starts in less than ' + pl(rules().lateCancel, 'hour') + '. Cancelling now counts as a no-show. ' + rules().strikes + ' no-shows pause booking for ' + pl(rules().strikeDays, 'day') + '.' : R.cls(sl.c).en + ', ' + rel(bk.d) + ' at ' + fMin(sl.tm) + '.', late ? 'Cancel anyway' : 'Cancel booking', true);
  if (!ok) return; R.cancelBooking(bk); toast('Booking cancelled'); refresh();
};
const classes = v => {
  const days = [...Array(7).keys()].map(i => N.addD(N.today(), i)), dk = days[cDay];
  const list = R.slotsOn(dk, me.b).filter(x => (x.sl.g === 'any' || x.sl.g === me.g) && x.end > N.now());
  const mine = R.ix().bksM.get(me.id) || [];
  const upc = mine.filter(x => ['in', 'wait'].includes(x.st) && x.d >= N.today()).length;
  N.set(v, h`<div class="top"><div class="grow"><div class="eb">${floorN(me)}</div><h1 class="h1">Classes</h1></div>${upc ? h`<button class="btn sm line" data-act="mybk">My bookings · ${upc}</button>` : ''}</div>
    <div class="chips">${days.map((d, i) => h`<button class="chip ${i === cDay ? 'on' : ''}" data-day="${i}">${i === 0 ? 'Today' : WD[dOf(d).getDay()]}<small>${dOf(d).getDate()}</small></button>`)}</div>
    <div class="stack" style="margin-top:16px">${list.map(x => clsCard(x, mine))}${!list.length ? h`<div class="card">${empty('calendar', 'No more classes this day', 'Try another day.')}</div>` : ''}</div>
    <p class="tiny mute" style="margin-top:16px;text-align:center">Cancel at least ${pl(rules().lateCancel, 'hour')} before. Later counts as a no-show.</p>`);
  v.onclick = e => {
    const d = e.target.closest('[data-day]'); if (d) { cDay = +d.dataset.day; draw(); return; }
    const b = e.target.closest('[data-bk]');
    if (b) { const inst = R.slotsOn(dk, me.b).find(x => x.sl.id === b.dataset.bk); const err = whyNot(inst); if (err) return toast(err, 'warn'); const bk = R.book(me, inst, 'app'); buzz(15); toast(bk.st === 'wait' ? "You're on the waitlist. You'll move in if a spot opens." : 'Booked: ' + inst.cls.en + ', ' + rel(inst.d) + ' ' + fMin(inst.sl.tm)); draw(); return; }
    const c = e.target.closest('[data-cx]'); if (c) cancelBk(c.dataset.cx);
  };
};
const myBookings = () => {
  const sh = sheet('My bookings');
  const paint = () => {
    const list = (R.ix().bksM.get(me.id) || []).filter(x => ['in', 'wait'].includes(x.st)).map(x => ({ x, sl: R.slot(x.sl) })).filter(o => N.parse(o.x.d) + (o.sl.tm + o.sl.dur) * N.MIN > N.now()).sort((a, b) => (N.parse(a.x.d) + a.sl.tm * N.MIN) - (N.parse(b.x.d) + b.sl.tm * N.MIN));
    sh.set(list.length ? h`<div class="list">${list.map(o => h`<div class="li"><span class="li-i">${ic('calendar', 's')}</span><div class="grow"><div class="t1">${R.cls(o.sl.c).en}${o.x.st === 'wait' ? ' · waitlist' : ''}</div><div class="t2">${rel(o.x.d)}, ${fMin(o.sl.tm)} · <bdi>${coachN(o.sl.coach)}</bdi></div></div><button class="btn sm line" data-cx="${o.x.id}">Cancel</button></div>`)}</div>` : empty('calendar', 'No bookings', 'Book a class from the Classes tab.'));
  };
  paint();
  sh.b.onclick = e => { const c = e.target.closest('[data-cx]'); if (c) sh.close(() => cancelBk(c.dataset.cx)); };
};

/* ================= TRAIN ================= */
let wDay = null; const draft = {};
let restEnd = 0, restT = null;
const stopRest = () => { clearInterval(restT); restT = null; const el = N.$('#rest'); if (el) el.remove(); };
const startRest = sec => {
  restEnd = Date.now() + sec * 1000; clearInterval(restT);
  let el = N.$('#rest');
  if (!el) { el = N.el('<div class="rest" id="rest" role="timer"><span class="lbl">Rest</span><b class="num"></b><button class="btn sm line" data-rest="15">+15</button><button class="btn sm ghost" data-rest="0">Skip</button></div>'); document.body.appendChild(el); el.onclick = e => { const b = e.target.closest('[data-rest]'); if (!b) return; if (+b.dataset.rest) restEnd += 15000; else stopRest(); }; }
  const tick = () => { const l = Math.ceil((restEnd - Date.now()) / 1000); if (l <= 0) { stopRest(); buzz([180, 90, 180]); toast('Rest over. Next set.'); return; } el.querySelector('b').textContent = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); };
  tick(); restT = setInterval(tick, 250);
};
const workout = el => {
  const prog = myProg();
  if (!prog) {
    const asked = myReqs().some(r => r.k === 'program' && r.st === 'new');
    N.set(el, h`<div class="card">${empty('list', 'No program yet', asked ? 'You asked for one. A coach will set it up and it shows up here.' : 'Ask a coach. Your program shows up here, set by set.', asked ? '' : h`<button class="btn red" data-act="askprog">Ask for a program</button>`)}</div>`);
    return;
  }
  const logs = (S().wlogs || []).filter(x => x.m === me.id && x.prog === prog.id).sort(N.by('at'));
  const di = wDay != null ? wDay : (logs.length ? (logs[logs.length - 1].day + 1) % prog.days.length : 0);
  const day = prog.days[di];
  const last = n => { for (let i = logs.length - 1; i >= 0; i--) { const e = logs[i].ex.find(x => x.n === n); if (e) return e; } return null; };
  const key = prog.id + '|' + di;
  const D = draft[key] || (draft[key] = day.ex.map(e => { const lp = last(e[0]); const n = Math.max(1, Math.min(8, +e[1] || 1)); return Array.from({ length: n }, (_, i) => ({ w: lp && lp.sets[i] ? lp.sets[i].w || '' : '', r: lp && lp.sets[i] && !noLoad(e[2]) ? lp.sets[i].r : (parseInt(e[2]) || ''), ok: 0 })); }));
  const doneN = N.sum(D, s => s.filter(x => x.ok).length), allN = N.sum(D, s => s.length);
  const todayLog = logs.find(l => N.today(l.at) === N.today());
  N.set(el, h`<div class="row" style="margin-bottom:12px"><div class="grow"><div class="lbl">${progN(prog.name)}</div><div class="tiny mute" style="margin-top:6px">By <bdi>${coachN(prog.coach)}</bdi> · numbers filled from last time</div></div></div>
    <div class="chips" style="margin-bottom:12px">${prog.days.map((d, i) => h`<button class="chip ${i === di ? 'on' : ''}" data-wd="${i}">${dayN(d.n)}</button>`)}</div>
    ${todayLog ? h`<div class="alert ok" style="margin-bottom:12px">${ic('check')}<span class="grow"><b>Logged today</b><span>${dayN(prog.days[todayLog.day].n)}. Nice work.</span></span></div>` : ''}
    <div class="card" style="margin-bottom:12px;padding:14px 16px"><div class="row"><b class="grow">${dayN(day.n)}</b><span class="small mute num">${doneN}/${allN} sets</span></div><div class="bar" style="margin-top:10px"><i style="width:${allN ? doneN / allN * 100 : 0}%"></i></div></div>
    ${day.ex.map((e, i) => { const lp = last(e[0]); const nl = noLoad(e[2]); return h`<div class="ex"><div class="ex-h"><b>${exN(e[0])}</b><span class="tag">${e[1]} × ${repsN(e[2])}</span></div>${lp ? h`<div class="ex-last">Last time: ${lp.sets.filter(s => s.ok).map(s => (s.w ? s.w + ' kg × ' : '') + (nl ? repsN(s.r) : s.r)).join(', ') || '—'}</div>` : ''}
      <div class="sets">${D[i].map((s, j) => nl ? h`<div class="set timed ${s.ok ? 'on' : ''}"><span class="n">${j + 1}</span><span class="small soft">${repsN(e[2])}</span><button class="tick ${s.ok ? 'on' : ''}" data-ok="${i}|${j}" aria-label="Set ${j + 1} done">${ic('check', 's')}</button></div>` : h`<div class="set ${s.ok ? 'on' : ''}"><span class="n">${j + 1}</span><input class="inp num" data-w="${i}|${j}" value="${s.w}" placeholder="kg" inputmode="decimal" aria-label="Weight, set ${j + 1}"><span class="x">×</span><input class="inp num" data-r="${i}|${j}" value="${s.r}" placeholder="reps" inputmode="numeric" aria-label="Reps, set ${j + 1}"><button class="tick ${s.ok ? 'on' : ''}" data-ok="${i}|${j}" aria-label="Set ${j + 1} done">${ic('check', 's')}</button></div>`)}</div></div>`; })}
    <button class="btn red block xl" data-save style="margin-top:16px" ${doneN ? '' : raw('disabled')}>Finish workout</button>
    <button class="btn ghost block" data-act="askprog" style="margin-top:6px">Ask for a new program</button>`);
  el.onclick = e => {
    const d = e.target.closest('[data-wd]'); if (d) { wDay = +d.dataset.wd; draw(); return; }
    const o = e.target.closest('[data-ok]');
    if (o) { const [i, j] = o.dataset.ok.split('|').map(Number); D[i][j].ok = D[i][j].ok ? 0 : 1; buzz(12); const nowDone = N.sum(D, s => s.filter(x => x.ok).length); if (D[i][j].ok && nowDone < allN && !noLoad(day.ex[i][2])) startRest(90); draw(); return; }
    if (e.target.closest('[data-save]')) {
      N.tx(s => { s.wlogs = s.wlogs || []; s.wlogs.push({ id: N.uid('wl'), m: me.id, at: N.now(), prog: prog.id, day: di, by: 'self', ex: day.ex.map((x, i) => ({ n: x[0], sets: D[i].map(z => ({ w: +z.w || 0, r: noLoad(x[2]) ? x[2] : (+z.r || 0), ok: z.ok })) })) }); N.audit.add(s, 'workout.log', 'member', me.id, me.name + ' · ' + day.n); });
      delete draft[key]; wDay = null; stopRest(); buzz([20, 40, 20]);
      toast('Workout saved. Your coach can see it.'); draw();
    }
  };
  el.oninput = e => { const w = e.target.dataset.w, r = e.target.dataset.r; if (w) { const [i, j] = w.split('|').map(Number); D[i][j].w = e.target.value; } if (r) { const [i, j] = r.split('|').map(Number); D[i][j].r = e.target.value; } };
};
const ptPack = () => { const dk = N.today(); const ps = R.ptPacks(me).filter(x => x.s <= dk && x.e >= dk); return ps.find(x => x.n - (x.u || 0) > 0) || ps[0]; };
const ptPlanned = pack => (R.ix().pt.get(me.id) || []).filter(x => x.st === 'plan' && x.sub === pack.id);
const coachesHere = () => S().users.filter(u => u.role === 'coach' && u.on && u.b === me.b && (u.fl || 'm') === R.floorOf(me));
const coach = el => {
  const pack = ptPack();
  const sess = (R.ix().pt.get(me.id) || []).filter(x => x.st === 'plan' && x.at > N.now() - N.HOUR).sort(N.by('at'));
  if (!pack) {
    const cs = coachesHere();
    N.set(el, h`<div class="card tight"><img src="${IMG}coach.webp" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover"><div style="padding:16px"><div class="eb">Personal training</div><div class="h2" style="margin-top:8px">One coach. Your plan.</div><p class="small soft" style="margin-top:8px">A program built for you, sessions booked here, every set tracked.</p><button class="btn red block" data-act="ptbuy" style="margin-top:14px">Choose a coach</button></div></div>
      ${cs.length ? h`<div class="sec"><div class="sec-h"><span class="lbl">Coaches on your floor</span></div><div class="list">${cs.map(u => h`<button class="li" data-act="ptbuy" data-arg="${u.id}">${av(u, 's')}<span class="grow"><span class="t1" style="display:block"><bdi>${u.name}</bdi></span><span class="t2" style="display:block"><bdi>${spN(u.sp)}</bdi></span></span>${chev}</button>`)}</div></div>` : ''}`);
    return;
  }
  const leftN = pack.n - (pack.u || 0), planned = ptPlanned(pack).length, canBook = leftN - planned > 0 && pack.e >= N.today();
  N.set(el, h`<section class="pass" style="padding:16px"><div class="row"><div class="grow"><div class="lbl">${planN(R.plan(pack.p))}</div><div class="h3" style="margin-top:8px"><bdi>${coachN(pack.coach)}</bdi></div><div class="tiny mute" style="margin-top:4px">Until ${fDate(pack.e, true)}</div></div><div style="text-align:right"><b class="num" style="font:900 34px/1 var(--f)">${leftN}</b><div class="tiny mute">of ${pack.n} left</div></div></div></section>
    <button class="btn red block xl" data-act="ptbook" style="margin-top:12px" ${canBook ? '' : raw('disabled')}>Book a session</button>
    ${!canBook && leftN > 0 ? h`<p class="tiny mute" style="text-align:center;margin-top:8px">All your sessions are booked.</p>` : ''}
    ${leftN <= 0 ? h`<button class="btn line block" data-act="ptbuy" data-arg="${pack.coach}" style="margin-top:8px">Get more sessions</button>` : ''}
    <div class="sec"><div class="sec-h"><span class="lbl">Booked sessions</span></div>${sess.length ? h`<div class="list">${sess.map(x => h`<div class="li"><span class="li-i">${ic('award', 's')}</span><div class="grow"><div class="t1">${fWhen(x.at)}</div><div class="t2"><bdi>${coachN(x.coach)}</bdi> · 60 min</div></div><button class="btn sm line" data-ptcx="${x.id}">Cancel</button></div>`)}</div>` : h`<div class="card">${empty('calendar', 'Nothing booked', 'Pick a time that works for you.')}</div>`}</div>`);
  el.onclick = async e => {
    const c = e.target.closest('[data-ptcx]'); if (!c) return;
    const x = S().pt.find(y => y.id === c.dataset.ptcx); if (!x) return;
    if (x.at - N.now() < rules().lateCancel * N.HOUR) return toast('Too late to cancel. Talk to your coach.', 'warn');
    if (!(await ask('Cancel session', fWhen(x.at) + ' with ' + coachN(x.coach) + '. The session goes back to your package.', 'Cancel session', true))) return;
    N.tx(s => { const y = s.pt.find(q => q.id === x.id); y.st = 'cxl'; y.cxAt = N.now(); N.audit.add(s, 'pt.cancel', 'member', me.id, me.name + ' · ' + N.fdt(x.at)); });
    toast('Session cancelled'); refresh();
  };
};
const ptBookSheet = () => {
  const pack = ptPack(); if (!pack) return;
  const sh = sheet('Book a session'); let di = 0, pick = null;
  const days = [...Array(7).keys()].map(i => N.addD(N.dk(), i));
  const busy = (ts) => S().pt.some(x => x.coach === pack.coach && x.st === 'plan' && Math.abs(x.at - ts) < N.HOUR) || R.slotsOn(N.today(ts), me.b).some(x => x.sl.coach === pack.coach && !x.cx && x.start < ts + N.HOUR && x.end > ts) || (R.ix().pt.get(me.id) || []).some(x => x.st === 'plan' && Math.abs(x.at - ts) < N.HOUR);
  const paint = () => {
    const dk = days[di], base = N.parse(dk);
    const slots = [...Array(15).keys()].map(i => (i + 8) * 60).map(mn => ({ mn, ts: base + mn * N.MIN })).filter(x => x.ts > N.now() + 2 * N.HOUR && R.isOpen(me.b, x.ts));
    sh.set(h`<div class="row"><span class="small soft grow">With <bdi>${coachN(pack.coach)}</bdi> · 60 min</span></div>
      <div class="chips">${days.map((d, i) => h`<button class="chip ${i === di ? 'on' : ''}" data-d="${i}">${i === 0 ? 'Today' : WD[dOf(d).getDay()]}<small>${dOf(d).getDate()}</small></button>`)}</div>
      ${slots.length ? h`<div class="pick" style="grid-template-columns:repeat(3,1fr)">${slots.map(x => { const b = busy(x.ts); return h`<button class="${pick === x.ts ? 'on' : ''}" data-t="${x.ts}" ${b ? raw('disabled style="opacity:.3"') : ''}>${fMin(x.mn)}</button>`; })}</div>` : empty('clock', 'No times left this day', 'Try another day.')}
      <button class="btn red block xl" data-go ${pick ? '' : raw('disabled')}>${pick ? 'Book ' + relTs(pick) + ', ' + fTs(pick) : 'Pick a time'}</button>`);
  };
  paint();
  sh.b.onclick = e => {
    const d = e.target.closest('[data-d]'); if (d) { di = +d.dataset.d; pick = null; paint(); return; }
    const t = e.target.closest('[data-t]'); if (t && !t.disabled) { pick = +t.dataset.t; paint(); return; }
    if (e.target.closest('[data-go]') && pick) { R.ptBook(pack, pick); buzz(15); const at = pick; sh.close(() => { toast('Booked: ' + fWhen(at)); refresh(); }); }
  };
};
const ptBuyPage = coachId => {
  const st = { coach: coachId || null, plan: null };
  const pg = openPage('Personal training', b => {
    const cs = coachesHere(); const packs = S().plans.filter(p => p.on && p.k === 'pt');
    if (!st.plan && packs.length) st.plan = packs[0].id;
    N.set(b, h`<div class="lbl">1 · Your coach</div><div style="margin-top:10px">${cs.map(u => h`<button class="pm ${st.coach === u.id ? 'on' : ''}" data-c="${u.id}"><span class="radio"></span>${av(u, 's')}<span class="grow"><b style="display:block"><bdi>${u.name}</bdi></b><span class="tiny mute"><bdi>${spN(u.sp)}</bdi></span></span></button>`)}</div>
      <div class="lbl" style="margin-top:24px">2 · Your package</div><div style="margin-top:10px">${packs.map(p => planCard(p, st.plan === p.id))}</div>
      <button class="btn red block xl" data-next style="margin-top:18px" ${st.coach && st.plan ? '' : raw('disabled')}>Continue</button>`);
    b.onclick = e => { const c = e.target.closest('[data-c]'); if (c) { st.coach = c.dataset.c; pg.draw(); return; } const p = e.target.closest('[data-plan]'); if (p) { st.plan = p.dataset.plan; pg.draw(); return; } if (e.target.closest('[data-next]')) checkoutPage({ kind: 'pt', plan: st.plan, coach: st.coach }); };
  });
};
const history_ = el => {
  const logs = (S().wlogs || []).filter(x => x.m === me.id).sort(N.by('at', -1)).slice(0, 40);
  N.set(el, logs.length ? h`<div class="list">${logs.map(l => { const sets = N.sum(l.ex, x => x.sets.filter(s => s.ok).length); const vol = N.sum(l.ex, x => N.sum(x.sets.filter(s => s.ok), s => (+s.w || 0) * (+s.r || 0))); const prog = S().progs.find(p => p.id === l.prog); return h`<button class="li" data-log="${l.id}"><span class="li-i">${ic('dumbbell', 's')}</span><span class="grow"><span class="t1" style="display:block">${prog ? dayN(prog.days[l.day].n) : 'Workout'}</span><span class="t2" style="display:block">${relTs(l.at)} · ${pl(sets, 'set')}${vol ? ' · ' + Math.round(vol).toLocaleString('en-US') + ' kg moved' : ''}${l.by !== 'self' ? ' · with coach' : ''}</span></span>${chev}</button>`; })}</div>` : h`<div class="card">${empty('history', 'No workouts yet', 'Finish a workout and it shows up here.')}</div>`);
  el.onclick = e => {
    const b = e.target.closest('[data-log]'); if (!b) return; const l = S().wlogs.find(x => x.id === b.dataset.log);
    const sh = sheet(fDay(N.dk(l.at)));
    sh.set(h`${l.ex.map(x => h`<div class="ex"><div class="ex-h"><b>${exN(x.n)}</b></div><div class="ex-last">${x.sets.filter(s => s.ok).map(s => (s.w ? s.w + ' kg × ' : '') + (typeof s.r === 'string' ? repsN(s.r) : s.r)).join(', ') || 'Skipped'}</div></div>`)}`);
  };
};
const train = v => {
  N.set(v, h`<div class="top"><div class="grow"><div class="eb">Train. Progress. Repeat.</div><h1 class="h1">Train</h1></div></div>
    <div class="seg" role="tablist">${[['workout', 'Workout'], ['coach', 'Coach'], ['history', 'History']].map(s => h`<button role="tab" class="${trainSeg === s[0] ? 'on' : ''}" data-seg="${s[0]}">${s[1]}</button>`)}</div><div id="tseg" style="margin-top:16px"></div>`);
  v.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-seg]'); if (b) { trainSeg = b.dataset.seg; if (trainSeg !== 'workout') stopRest(); draw(); } };
  const el = v.querySelector('#tseg');
  ({ workout, coach, history: history_ })[trainSeg](el);
};

/* ================= PROGRESS ================= */
const spark = (pts) => {
  if (pts.length < 2) return '';
  const W = 320, H = 110, ys = pts.map(p => p.y), mn = Math.min(...ys), mx = Math.max(...ys), rg = Math.max(1, mx - mn);
  const xy = pts.map((p, i) => [12 + i * (W - 24) / (pts.length - 1), 14 + (1 - (p.y - mn) / rg) * (H - 34)]);
  const d = xy.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  return raw(`<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${xy[xy.length - 1][0]} ${H - 14} L${xy[0][0]} ${H - 14}Z" fill="rgba(225,6,6,.10)"/><path d="${d}" fill="none" stroke="#E10606" stroke-width="2" vector-effect="non-scaling-stroke"/>${xy.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="#050505" stroke="#E10606" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`);
};
const progress = v => {
  const ins = R.insOf(me).filter(x => !x.v);
  const mo = N.parse(N.today().slice(0, 8) + '01'), thisMo = ins.filter(x => x.t >= mo).length;
  let streak = 0; for (let w = 0; w < 52; w++) { const a = N.bdStart() - (w + 1) * 7 * N.DAY + N.DAY, b2 = N.bdStart() - w * 7 * N.DAY + N.DAY; if (ins.some(x => x.t >= a && x.t < b2)) streak++; else break; }
  const ms = S().meas.filter(x => x.m === me.id && x.w).sort(N.by('at'));
  const body = S().meas.filter(x => x.m === me.id && x.fat).sort(N.by('at')).pop();
  const weeks = 12, end = N.parse(N.today()), start = end - (weeks * 7 - 1) * N.DAY, by = new Set(ins.map(x => N.today(x.t)));
  const cells = []; for (let t = start; t <= end; t += N.DAY) cells.push(h`<i class="${by.has(N.dk(t)) ? 'on' : ''}"></i>`);
  const best = new Map();
  (S().wlogs || []).filter(x => x.m === me.id).forEach(l => l.ex.forEach(x => x.sets.forEach(s => { if (s.ok && +s.w > 0) { const c = best.get(x.n); if (!c || +s.w > c.w || (+s.w === c.w && +s.r > c.r)) best.set(x.n, { w: +s.w, r: s.r, at: l.at }); } })));
  const pbs = [...best.entries()].sort((a, b) => b[1].w - a[1].w).slice(0, 6);
  const lw = ms[ms.length - 1], fw = ms[0];
  N.set(v, h`<div class="top"><div class="grow"><div class="eb">A stronger you</div><h1 class="h1">Progress</h1></div></div>
    <div class="stats">${[[thisMo, 'Visits this month'], [streak, streak === 1 ? 'Week streak' : 'Weeks in a row'], [ins.length, 'Total visits']].map(x => h`<div class="stat"><b class="num">${x[0]}</b><span>${x[1]}</span></div>`)}</div>
    <div class="card" style="margin-top:12px"><div class="row"><span class="lbl grow">Last 12 weeks</span><span class="tiny mute">${by.size ? pl([...by].filter(k => N.parse(k) >= start).length, 'day') + ' in' : ''}</span></div><div class="heat">${cells}</div></div>
    <div class="card" style="margin-top:12px"><div class="row"><div class="grow"><div class="lbl">Weight</div>${lw ? h`<div class="h2 num" style="margin-top:8px">${lw.w} <span class="small mute">kg</span></div>` : ''}</div>${lw && fw && lw !== fw ? h`<span class="tag ${lw.w <= fw.w ? 'ok' : 'warn'}">${(lw.w - fw.w > 0 ? '+' : '') + (lw.w - fw.w).toFixed(1)} kg</span>` : ''}<button class="btn sm line" data-act="logw">Log</button></div>${ms.length > 1 ? spark(ms.slice(-10).map(x => ({ y: x.w }))) : h`<p class="small mute" style="margin-top:10px">${ms.length ? 'Log again next week to see your trend.' : 'Log your weight to track it here.'}</p>`}</div>
    ${body ? h`<div class="card" style="margin-top:12px"><div class="row"><span class="lbl grow">Body check</span><span class="tiny mute">${fDate(body.at)}</span></div><div class="kv">${body.fat ? h`<div><b class="num">${body.fat}%</b><span>Body fat</span></div>` : ''}${body.mus ? h`<div><b class="num">${body.mus}</b><span>Muscle, kg</span></div>` : ''}${body.waist ? h`<div><b class="num">${body.waist}</b><span>Waist, cm</span></div>` : ''}</div></div>` : ''}
    <div class="sec"><div class="sec-h"><span class="lbl">Personal bests</span></div>${pbs.length ? h`<div class="list">${pbs.map(([n, b]) => h`<div class="li"><span class="li-i">${ic('award', 's')}</span><div class="grow"><div class="t1">${exN(n)}</div><div class="t2">${fDate(b.at)}</div></div><span class="v num">${b.w} kg × ${b.r}</span></div>`)}</div>` : h`<div class="card">${empty('award', 'No bests yet', 'Log your sets in Train and your best lifts show up here.')}</div>`}</div>
    <div class="sec"><div class="list">${row({ i: 'target', t: 'Goal', s: goalN(me.goal), act: 'profile' })}</div></div>`);
};
const logWeight = () => {
  const lw = S().meas.filter(x => x.m === me.id && x.w).sort(N.by('at')).pop();
  const sh = sheet('Log weight');
  sh.set(h`<form class="form" novalidate><div class="field"><label for="lw">Weight, kg</label><input class="inp num" id="lw" name="w" inputmode="decimal" value="${lw ? lw.w : ''}" placeholder="80.5"></div><div class="err" data-err></div><button class="btn red block xl">Save</button></form>`);
  const f = sh.b.querySelector('form'); setTimeout(() => f.w.select(), 350);
  f.onsubmit = e => { e.preventDefault(); const w = Math.round(parseFloat(digits(f.w.value).replace(',', '.')) * 10) / 10; if (!(w >= 30 && w <= 250)) { sh.b.querySelector('[data-err]').textContent = 'Enter a weight between 30 and 250 kg.'; return; } N.tx(s => { s.meas.push({ id: N.uid('q'), m: me.id, at: N.now(), w, by: 'self' }); N.audit.add(s, 'member.weight', 'member', me.id, me.name + ' · ' + w); }); sh.close(() => { toast('Logged: ' + w + ' kg'); refresh(); }); };
};

/* ================= ACCOUNT ================= */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const account = v => {
  const st = R.status(me), sub = st.sub, p = sub && R.plan(sub.p), bal = R.balance(me), lk = R.ix().lk.get(me.id), code = 'X2-' + me.no;
  const fi = sub && R.freezeInfo(sub), frozen = st.k === 'frozen', pend = myReqs().filter(r => r.st === 'new').length;
  N.set(v, h`<div class="top"><div class="grow"><div class="eb">Account</div><h1 class="h1"><bdi>${first(me.name)}</bdi></h1></div></div>
    <button class="card row" data-act="profile" style="width:100%;text-align:left">${av(me, 'l')}<span class="grow"><span class="h3" style="display:block"><bdi>${me.name}</bdi></span><span class="small mute num" style="display:block;margin-top:4px">#${me.no} · ${floorN(me)}</span></span>${chev}</button>
    <button class="pass" data-act="membership" style="display:block;width:100%;text-align:left;margin-top:12px;padding:16px"><div class="row"><div class="grow"><div class="lbl">My plan</div><div class="h3" style="margin-top:8px">${planN(p)}</div><div class="tiny mute" style="margin-top:4px">${sub ? (st.k === 'future' ? 'Starts ' + fDate(sub.s, true) : (sub.e >= N.today() ? 'Until ' : 'Ended ') + fDate(sub.e, true)) : 'Pick a plan to get started'}</div></div>${stChip(st)}</div></button>
    <div class="sec"><div class="sec-h"><span class="lbl">Membership</span></div><div class="list">
      ${row({ i: 'renew', t: 'Renew or change plan', act: 'renew' })}
      ${row({ i: 'snow', t: frozen ? 'Unfreeze' : 'Freeze my plan', s: frozen ? 'Frozen until ' + fDate((curFreeze() || {}).t || sub.e) : fi && fi.maxDays ? fi.leftDays + ' of ' + fi.maxDays + ' freeze days left' : 'Not in your plan', act: frozen ? 'unfreeze' : 'freeze' })}
      ${row({ i: 'userplus', t: 'Bring a guest', s: sub && sub.g ? pl(sub.g, 'guest pass', 'guest passes') + ' left' : 'No guest passes in your plan', act: 'guest' })}
      ${row({ i: 'swap', t: 'Transfer my plan', s: 'To a friend · fee ' + egp(rules().transferFee), act: 'transfer' })}
    </div></div>
    <div class="sec"><div class="sec-h"><span class="lbl">Payments</span></div><div class="list">
      ${bal.due ? row({ i: 'wallet', t: 'Pay balance', s: bal.next ? 'Due ' + fDate(bal.next) : '', v: egp(bal.due), act: 'paydue', cls: '' }) : ''}
      ${row({ i: 'receipt', t: 'Payments and receipts', act: 'payments' })}
      ${row({ i: 'list', t: 'My requests', s: pend ? pend + ' waiting' : '', act: 'requests' })}
    </div></div>
    <div class="sec"><div class="sec-h"><span class="lbl">Extras</span></div><div class="list">
      ${row({ i: 'award', t: 'Personal training', act: 'coach' })}
      ${row({ i: 'bag', t: 'Shop', s: 'Order here, pick up at reception', act: 'shop' })}
      ${row({ i: 'locker', t: 'Locker', s: lk ? 'Locker ' + lk.no + ' until ' + fDate(lk.until) : 'Rent one on your floor', act: 'locker' })}
    </div></div>
    <div class="sec card"><div class="row"><div class="grow"><div class="lbl">Invite a friend</div><div class="small soft" style="margin-top:8px">Friends get 10% off their first plan with your code.</div></div><span class="tag red num" style="font-size:13px;height:30px;padding:0 12px">${code}</span></div><button class="btn line block" data-act="share" style="margin-top:14px">Share my code</button></div>
    <div class="sec"><div class="sec-h"><span class="lbl">Help</span></div><div class="list">
      ${row({ i: 'bell', t: 'Notifications', act: 'notifs' })}
      ${row({ i: 'wrench', t: 'Report a problem', s: 'A machine, cleanliness, anything', act: 'issue' })}
      ${row({ i: 'star', t: 'Rate your visit', act: 'feedback' })}
      ${row({ i: 'building', t: 'Hours and location', act: 'gym' })}
      ${row({ i: 'file', t: 'Gym rules', act: 'rules' })}
    </div></div>
    <div class="sec"><div class="list">
      ${!standalone() ? row({ i: 'download', t: 'Install the app', s: 'Add X2 to your home screen', act: 'install' }) : ''}
      ${row({ i: 'out', t: 'Sign out', act: 'signout', noChev: true })}
      ${row({ i: 'trash', t: 'Delete my account', act: 'delete', cls: 'danger', noChev: true })}
    </div></div>
    <div class="foot" style="margin-top:22px"><span class="badge">Demo</span> &nbsp;Built by <b>ATHR</b></div>`);
};
const membershipPage = () => openPage('My plan', b => {
  const st = R.status(me), sub = st.sub, p = sub && R.plan(sub.p), fi = sub && R.freezeInfo(sub), nx = sub && R.nextSub(me, sub);
  N.set(b, sub ? h`<section class="pass"><div class="pass-top"><img src="${IMG}mark-160.webp" alt="X2">${stChip(st)}</div><div class="h2">${planN(p)}</div><div class="small soft" style="margin-top:6px">${perks(p).join(' · ')}</div></section>
    <div class="card" style="margin-top:12px"><div class="sum">
      <div class="r"><span>Started</span><span>${fDate(sub.s, true)}</span></div>
      <div class="r"><span>${sub.e >= N.today() ? 'Ends' : 'Ended'}</span><span>${fDate(sub.e, true)}</span></div>
      ${st.left && !['expired', 'none'].includes(st.k) ? h`<div class="r"><span>Left</span><span>${sub.n != null ? pl(Math.max(0, st.left.sess), 'visit') : pl(Math.max(0, st.left.days), 'day')}</span></div>` : ''}
      <div class="r"><span>Classes</span><span>${p.cls ? 'Included' : 'Not included'}</span></div>
      ${fi.maxDays ? h`<div class="r"><span>Freeze days left</span><span>${fi.leftDays} of ${fi.maxDays}</span></div>` : ''}
      ${p.guests ? h`<div class="r"><span>Guest passes left</span><span>${sub.g || 0}</span></div>` : ''}
      <div class="r"><span>Floor</span><span>${floorN(me)}</span></div></div></div>
    ${nx ? h`<div class="alert ok" style="margin-top:12px">${ic('calendar')}<span class="grow"><b>Next: ${planN(R.plan(nx.p))}</b><span>Starts ${fDate(nx.s, true)}</span></span></div>` : ''}
    <div class="btns" style="margin-top:16px"><button class="btn line" data-act="${st.k === 'frozen' ? 'unfreeze' : 'freeze'}">${st.k === 'frozen' ? 'Unfreeze' : 'Freeze'}</button><button class="btn red" data-act="renew">Renew</button></div>
    <button class="btn ghost block" data-act="cancelplan" style="margin-top:18px">Cancel membership</button>`
    : h`<div class="card">${empty('ticket', 'No plan yet', 'Pick a plan and pay from the app.', h`<button class="btn red" data-act="renew">See plans</button>`)}</div>`);
});
const plansPage = filter => openPage(filter === 'cls' ? 'Class access' : 'Plans', b => {
  const st = R.status(me), sub = st.sub, live = sub && ['active', 'expiring', 'frozen', 'future'].includes(st.k);
  const main = S().plans.filter(p => p.on && ['time', 'sess'].includes(p.k));
  const add = S().plans.filter(p => p.on && ['cls', 'pass'].includes(p.k));
  const list = filter === 'cls' ? main.filter(p => p.cls).concat(add.filter(p => p.k === 'cls')) : main;
  N.set(b, h`<div class="row"><h1 class="h1 grow">${filter === 'cls' ? 'Get classes' : 'Plans'}</h1>${S().plans.some(p => p.demo) ? h`<span class="badge">Demo prices</span>` : ''}</div>
    <p class="small soft" style="margin:8px 0 18px">${live ? 'Renewing? Your new plan starts the day after ' + fDate(sub.e) + '. You can also switch today.' : 'Your plan starts once the payment is confirmed.'}</p>
    ${list.map(p => planCard(p, sub && sub.p === p.id && live))}
    ${filter !== 'cls' ? h`<div class="sec"><div class="sec-h"><span class="lbl">Add-ons</span></div>${add.map(p => planCard(p))}</div>` : ''}`);
  b.onclick = e => { const p = e.target.closest('[data-plan]'); if (p) checkoutPage({ kind: 'plan', plan: p.dataset.plan }); };
});

/* ================= CHECKOUT ================= */
const LOCK_PER = [[30, 150, '1 month', 'شهر'], [90, 400, '3 months', '3 شهور'], [180, 750, '6 months', '6 شهور']];
const checkoutPage = o => {
  const c = { promo: '', promoOk: null, mt: 'insta', proof: null, start: 'next', sent: null };
  const pg = openPage(o.kind === 'due' ? 'Pay balance' : 'Checkout', b => {
    if (c.sent) return sentView(b, c.sent, o);
    me = R.mem(me.id) || me;
    const st = R.status(me), sub = st.sub, live = sub && ['active', 'expiring', 'frozen'].includes(st.k) && o.kind === 'plan';
    const plan = o.plan && R.plan(o.plan);
    const isAccess = plan && ['time', 'sess'].includes(plan.k);
    const credit = live && isAccess ? R.upgradeCredit(sub) : 0;
    const canSwitch = live && isAccess && plan.price > credit;
    if (!canSwitch) c.start = live ? 'next' : 'now';
    let q, lines, startDk = null;
    if (o.kind === 'due') { const due = R.balance(me).due; lines = [{ k: 'due', d: 'سداد متأخرات', q: 1, p: due, t: due }]; q = { lines, sub: due, tot: due, prAmt: 0 }; }
    else if (o.kind === 'cart' || o.kind === 'locker') { q = R.quote({ m: me, promo: c.promoOk ? c.promo : null, extra: o.lines.map(l => Object.assign({}, l)) }); lines = q.lines; }
    else {
      const extra = c.start === 'now' && credit && live ? [{ k: 'credit', d: 'رصيد الباقة الحالية', q: 1, p: -credit, t: -credit }] : [];
      q = R.quote({ plan: o.plan, m: me, promo: c.promoOk ? c.promo : null, extra }); lines = q.lines;
      if (lines[0]) { if (o.coach) lines[0].coach = o.coach; if (o.kind === 'pt') lines[0].k = 'pt'; if (plan.k === 'cls') lines[0].k = 'cls'; if (live && c.start === 'next' && isAccess) { startDk = N.addD((R.nextSub(me, sub) || sub).e, 1); lines[0].start = startDk; } }
    }
    const proofNeeded = ['insta', 'vf'].includes(c.mt);
    N.set(b, h`${o.welcome ? h`<div class="dots"><i class="on"></i><i class="on"></i><i class="on"></i></div><h1 class="h1" style="margin:16px 0 6px">Pay</h1><p class="small soft" style="margin-bottom:16px">Welcome to X2. Your member number is <b class="num">#${me.no}</b>.</p>` : ''}
      <div class="card"><div class="sum">${lines.map(l => h`<div class="r"><span>${lineN(l)}${l.q > 1 ? ' × ' + l.q : ''}</span><span class="num">${l.t < 0 ? '−' + egp(-l.t) : egp(l.t)}</span></div>`)}
        ${q.prAmt ? h`<div class="r disc"><span>Code ${c.promo.toUpperCase()}</span><span class="num">−${egp(q.prAmt)}</span></div>` : ''}
        <div class="r tot"><span>Total</span><span class="num">${egp(q.tot)}</span></div></div>
        ${startDk ? h`<div class="tiny mute" style="margin-top:10px">Starts ${fDate(startDk, true)}</div>` : ''}</div>
      ${canSwitch ? h`<div class="field" style="margin-top:16px"><label>Start</label><div class="pick"><button type="button" class="${c.start === 'next' ? 'on' : ''}" data-start="next">After my plan<br><span class="tiny mute">${fDate(N.addD((R.nextSub(me, sub) || sub).e, 1))}</span></button><button type="button" class="${c.start === 'now' ? 'on' : ''}" data-start="now">Switch today<br><span class="tiny mute">−${egp(credit)} credit</span></button></div></div>` : ''}
      ${o.kind !== 'due' ? h`<div class="field" style="margin-top:16px"><label for="promo">Promo code</label><div class="row"><input class="inp grow" id="promo" value="${c.promo}" placeholder="Optional" autocapitalize="characters" style="text-transform:uppercase"><button class="btn line" data-promo>Apply</button></div>${c.promoErr ? h`<div class="err">${c.promoErr}</div>` : ''}</div>` : ''}
      <div class="field" style="margin-top:18px"><label>Pay with</label><div>${['insta', 'vf', 'desk', 'card'].map(k => h`<button class="pm ${c.mt === k ? 'on' : ''}" data-mt="${k}" ${k === 'card' ? raw('disabled') : ''}><span class="radio"></span>${ic(MT[k][1], 's')}<span class="grow"><b style="display:block">${MT[k][0]}</b><span class="tiny mute">${k === 'card' ? 'Coming at opening' : k === 'desk' ? 'Cash or card on your next visit' : 'Send, then attach the receipt'}</span></span></button>`)}</div></div>
      ${proofNeeded ? h`<div class="box" style="margin-top:12px"><div class="small">Send <b class="num">${egp(q.tot)}</b> to X2 GYM on ${MT[c.mt][0]}.</div><div class="tiny mute" style="margin-top:6px"><span class="badge">Demo</span> The gym's ${MT[c.mt][0]} details appear here.</div>
        ${c.proof ? h`<div class="proof"><img src="${c.proof}" alt="Receipt"><span class="grow small soft">Receipt attached</span><button class="btn sm line" data-proof>Change</button></div>` : h`<button class="btn line block" data-proof style="margin-top:12px">${ic('camera', 's')} Attach receipt</button>`}</div>` : ''}
      <button class="btn red block xl" data-pay style="margin-top:18px" ${(proofNeeded && !c.proof) || q.tot <= 0 ? raw('disabled') : ''}>${proofNeeded ? "I've paid " + egp(q.tot) : 'Place order'}</button>
      <p class="tiny mute" style="text-align:center;margin-top:10px">${o.kind === 'due' ? 'Reception confirms the payment.' : o.kind === 'cart' ? 'Pick up at reception once paid.' : 'Starts as soon as reception confirms the payment.'}</p>`);
    b.onclick = async e => {
      const s = e.target.closest('[data-start]'); if (s) { c.start = s.dataset.start; pg.draw(); return; }
      const m = e.target.closest('[data-mt]'); if (m && !m.disabled) { c.mt = m.dataset.mt; pg.draw(); return; }
      if (e.target.closest('[data-promo]')) { const v = b.querySelector('#promo').value.trim(); c.promo = v; const r = promoCheck(v, o.plan); c.promoOk = r && !r.err; c.promoErr = r && r.err ? r.err : (v ? '' : ''); if (c.promoOk) toast('Code applied'); pg.draw(); return; }
      if (e.target.closest('[data-proof]')) { const img = await pickImage(900, .7); if (img) { c.proof = img; pg.draw(); } return; }
      if (e.target.closest('[data-pay]')) {
        const order = { kind: o.kind, lines: lines.map(l => Object.assign({}, l)), tot: q.tot, sub: q.sub, prAmt: q.prAmt || 0, promo: c.promoOk ? c.promo.toUpperCase() : null, mt: c.mt, proof: proofNeeded ? c.proof : null };
        if (o.kind === 'plan' && c.start === 'now' && credit && live) order.upgrade = sub.id;
        if (o.kind === 'locker') order.locker = o.lines[0].ref;
        const ar = (o.kind === 'due' ? 'سداد متأخرات' : order.lines.filter(l => l.k !== 'credit').map(l => l.d + (l.q > 1 ? ' × ' + l.q : '')).join(' + ')) + ' · ' + N.mt(q.tot) + ' · ' + MT[c.mt][2] + (order.upgrade ? ' · ترقية من النهارده' : '');
        req('pay', ar, order); buzz([20, 40, 20]);
        if (o.onSent) o.onSent();
        c.sent = order; pg.draw(); pg.el.scrollTop = 0;
      }
    };
  });
  return pg;
};
const sentView = (b, order, o) => {
  const desk = order.mt === 'desk';
  N.set(b, h`<div class="done" style="padding-top:30px"><span class="done-i">${ic(desk ? 'receipt' : 'clock')}</span><h1 class="h1">${desk ? 'Order placed' : 'Payment sent'}</h1><p class="soft">${desk ? 'Pay ' + egp(order.tot) + ' at reception on your next visit.' : 'Reception is checking your transfer. You get a notification once it is confirmed.'}</p></div>
    <div class="card" style="margin-top:18px"><div class="sum">${order.lines.map(l => h`<div class="r"><span>${lineN(l)}</span><span class="num">${l.t < 0 ? '−' + egp(-l.t) : egp(l.t)}</span></div>`)}<div class="r tot"><span>Total</span><span class="num">${egp(order.tot)}</span></div></div></div>
    <button class="btn red block xl" data-home style="margin-top:18px">Done</button>`);
  b.onclick = e => { if (e.target.closest('[data-home]')) backAll(() => goTab(o.kind === 'pt' ? 'train' : 'home')); };
};

/* ================= sheets & pages from the account ================= */
const freezeSheet = () => {
  const st = R.status(me), sub = st.sub;
  if (st.k === 'frozen') return unfreeze();
  if (!sub || !['active', 'expiring'].includes(st.k)) return toast('You need an active plan to freeze it.', 'warn');
  const fi = R.freezeInfo(sub), min = rules().freezeMin || 7;
  if (!fi.maxDays) { const sh = sheet('Freeze'); sh.set(h`<p class="soft">Your plan has no freeze days. Longer plans include them.</p><button class="btn red block" data-x2>See plans</button>`); sh.b.querySelector('[data-x2]').onclick = () => sh.close(() => plansPage()); return; }
  if (!fi.leftTimes || fi.leftDays < min) { const sh = sheet('Freeze'); sh.set(h`<p class="soft">You've used the freeze days in this plan.</p>`); return; }
  const why = ['Travel', 'Injury', 'Exams', 'Work', 'Other'];
  const d = { off: 0, days: Math.min(Math.max(min, 7), fi.leftDays), why: 'Travel' };
  const maxOff = Math.max(0, Math.min(13, N.diffD(N.today(), sub.e)));
  const sh = sheet('Freeze my plan');
  const paint = () => {
    const from = N.addD(N.today(), d.off), to = N.addD(from, d.days - 1), newEnd = N.addD(sub.e, d.days);
    sh.set(h`<p class="small soft">Up to ${pl(fi.leftDays, 'day')} · ${pl(fi.leftTimes, 'freeze', 'freezes')} left · at least ${pl(min, 'day')} at a time</p>
      <div class="field"><label>From</label><div class="chips">${[...Array(maxOff + 1).keys()].map(i => { const dk = N.addD(N.today(), i); return h`<button class="chip ${i === d.off ? 'on' : ''}" data-off="${i}">${i === 0 ? 'Today' : WD[dOf(dk).getDay()]}<small>${dOf(dk).getDate()}</small></button>`; })}</div></div>
      <div class="field"><label>Days</label><div class="step"><button data-dd="-1" aria-label="Fewer days">${ic('minus', 's')}</button><input class="inp num" value="${d.days}" readonly aria-label="Days"><button data-dd="1" aria-label="More days">${ic('plus', 's')}</button><span class="small mute">Back on ${fDay(N.addD(to, 1))}</span></div></div>
      <div class="field"><label>Reason</label><div class="chips">${why.map(x => h`<button class="chip ${d.why === x ? 'on' : ''}" data-why="${x}">${x}</button>`)}</div></div>
      <div class="alert">${ic('calendar')}<span class="grow"><b>Your plan now ends ${fDate(newEnd, true)}</b><span>Instead of ${fDate(sub.e, true)}</span></span></div>
      <button class="btn red block xl" data-go>Freeze ${pl(d.days, 'day')}</button>`);
  };
  paint();
  sh.b.onclick = e => {
    const o = e.target.closest('[data-off]'); if (o) { d.off = +o.dataset.off; paint(); return; }
    const dd = e.target.closest('[data-dd]'); if (dd) { d.days = Math.max(min, Math.min(fi.leftDays, d.days + +dd.dataset.dd)); paint(); return; }
    const w = e.target.closest('[data-why]'); if (w) { d.why = w.dataset.why; paint(); return; }
    if (e.target.closest('[data-go]')) {
      const from = N.addD(N.today(), d.off), to = N.addD(from, d.days - 1);
      R.freeze(sub, from, d.days, ({ Travel: 'سفر', Injury: 'إصابة', Exams: 'امتحانات', Work: 'شغل', Other: 'سبب تاني' })[d.why] + ' · من الأبلكيشن', null);
      buzz(15); sh.close(() => { toast((d.off ? 'Freeze set: ' + fDay(from) : 'Frozen') + ' until ' + fDate(to)); refresh(); });
    }
  };
};
const unfreeze = async () => {
  const st = R.status(me), sub = st.sub; if (!sub) return;
  const z = (sub.fz || []).find(q => q.t >= N.today()); if (!z) return toast('Your plan is not frozen.', 'warn');
  if (!(await ask(z.f > N.today() ? 'Cancel freeze' : 'Unfreeze now', z.f > N.today() ? 'Your freeze from ' + fDay(z.f) + ' is cancelled and the days go back to you.' : 'Welcome back. Unused freeze days go back to you.', z.f > N.today() ? 'Cancel freeze' : 'Unfreeze'))) return;
  const n = R.unfreeze(sub); toast(n ? 'Done. ' + pl(n, 'day') + ' back in your plan.' : 'Done'); refresh();
};
const guestSheet = () => {
  const sub = R.status(me).sub, st = R.status(me);
  const pend = myReqs().filter(r => r.k === 'guest' && r.st === 'new').length;
  const left = sub && ['active', 'expiring'].includes(st.k) ? Math.max(0, (sub.g || 0) - pend) : 0;
  const sh = sheet('Bring a guest');
  if (!left) {
    sh.set(h`<p class="soft">${sub && sub.g ? "You've used your guest passes." : 'Your plan has no guest passes.'} Your friend can buy a day pass at reception for ${egp((R.plan('day') || { price: 0 }).price)}.</p>${pend ? h`<p class="small mute">${pl(pend, 'invite')} waiting at reception.</p>` : ''}`);
    return;
  }
  const d = { off: 0 };
  const paint = (nm = '', ph = '') => sh.set(h`<p class="small soft">${pl(left, 'guest pass', 'guest passes')} left. Your guest shows an ID at reception.</p>
    <form class="form" novalidate autocomplete="off"><div class="field"><label for="g-n">Guest's name</label><input class="inp" id="g-n" name="name" value="${nm}" dir="auto"></div><div class="field"><label for="g-p">Guest's mobile</label><input class="inp num" id="g-p" name="ph" value="${ph}" inputmode="tel" placeholder="01X XXXX XXXX"></div>
      <div class="field"><label>Day</label><div class="chips">${[0, 1, 2, 3, 4, 5, 6].map(i => { const dk = N.addD(N.today(), i); return h`<button type="button" class="chip ${i === d.off ? 'on' : ''}" data-off="${i}">${i === 0 ? 'Today' : WD[dOf(dk).getDay()]}<small>${dOf(dk).getDate()}</small></button>`; })}</div></div>
      <div class="err" data-err></div><button class="btn red block xl">Send invite</button></form>`);
  paint();
  sh.b.onclick = e => { const o = e.target.closest('[data-off]'); if (o) { const f = sh.b.querySelector('form'); d.off = +o.dataset.off; paint(f.name.value, f.ph.value); } };
  sh.b.onsubmit = e => {
    e.preventDefault(); const f = e.target, nm = f.name.value.trim(), ph = N.normPhone(digits(f.ph.value)), err = sh.b.querySelector('[data-err]');
    if (nm.length < 2) { err.textContent = "Write your guest's name."; return; }
    if (!N.okPhone(ph)) { err.textContent = 'Use an Egyptian mobile number, 11 digits.'; return; }
    const dk = N.addD(N.today(), d.off);
    req('guest', 'ضيف: ' + nm + ' · ' + ph + ' · يوم ' + N.fd(dk), { name: nm, ph, d: dk });
    const text = "You're my guest at X2 GYM on " + fDay(dk) + '. Show your ID at reception. ' + floorN(me) + ', Nile Corniche, Beni Suef.';
    sh.close(() => { const s2 = sheet('Invite sent'); s2.set(h`<div class="done"><span class="done-i">${ic('check')}</span><p class="soft">Reception has <bdi>${nm}</bdi> on the list for ${rel(dk).toLowerCase() === 'today' ? 'today' : fDay(dk)}.</p></div><a class="btn line block" href="${'https://wa.me/2' + ph + '?text=' + encodeURIComponent(text)}" target="_blank" rel="noopener">${ic('wa', 's')} Tell them on WhatsApp</a>`); refresh(); });
  };
};
const transferSheet = () => {
  const st = R.status(me), sub = st.sub;
  if (!sub || !['active', 'expiring', 'frozen'].includes(st.k) || !['time', 'sess'].includes(sub.k)) return toast('You need an active plan to transfer it.', 'warn');
  if (myReqs().some(r => r.k === 'transfer' && r.st === 'new')) return toast('Your transfer request is with reception.', 'warn');
  const sh = sheet('Transfer my plan');
  sh.set(h`<p class="small soft">The rest of your plan (${sub.n != null ? pl(Math.max(0, st.left.sess), 'visit') : pl(Math.max(0, st.left.days), 'day')}) moves to a friend. Transfer fee: ${egp(rules().transferFee)}.</p>
    <form class="form" novalidate autocomplete="off"><div class="field"><label for="t-n">Friend's full name</label><input class="inp" id="t-n" name="name" dir="auto"></div><div class="field"><label for="t-p">Friend's mobile</label><input class="inp num" id="t-p" name="ph" inputmode="tel" placeholder="01X XXXX XXXX"></div><div class="err" data-err></div><button class="btn red block xl">Send request</button><p class="tiny mute" style="text-align:center">Reception calls you both to finish it.</p></form>`);
  sh.b.onsubmit = e => {
    e.preventDefault(); const f = e.target, nm = f.name.value.trim(), ph = N.normPhone(digits(f.ph.value)), err = sh.b.querySelector('[data-err]');
    if (nm.length < 3 || !/\s/.test(nm)) { err.textContent = "Write your friend's first and last name."; return; }
    if (!N.okPhone(ph)) { err.textContent = 'Use an Egyptian mobile number, 11 digits.'; return; }
    req('transfer', 'تحويل الاشتراك لـ ' + nm + ' · ' + ph + ' · رسوم ' + N.mt(rules().transferFee), { name: nm, ph, sub: sub.id });
    sh.close(() => { doneSheet('Request sent', 'Reception will call you and ' + nm + ' to finish the transfer.'); refresh(); });
  };
};
const cancelPlanSheet = () => {
  if (myReqs().some(r => r.k === 'cancel' && r.st === 'new')) return toast('Your request is with reception.', 'warn');
  const why = ['Moving away', 'Health', 'Price', 'Schedule', 'Other']; let w = null;
  const sh = sheet('Cancel membership');
  const paint = () => sh.set(h`<p class="small soft">Sorry to see you go. Refunds follow the gym's policy, and reception will call you.</p><div class="chips">${why.map(x => h`<button class="chip ${w === x ? 'on' : ''}" data-w="${x}">${x}</button>`)}</div><textarea class="inp" placeholder="Anything we should know? (optional)" dir="auto"></textarea><button class="btn danger block xl" data-go ${w ? '' : raw('disabled')}>Send request</button>`);
  paint();
  sh.b.onclick = e => {
    const b = e.target.closest('[data-w]'); if (b) { const t = sh.b.querySelector('textarea').value; w = b.dataset.w; paint(); sh.b.querySelector('textarea').value = t; return; }
    if (e.target.closest('[data-go]')) { const t = sh.b.querySelector('textarea').value.trim(); req('cancel', 'إلغاء الاشتراك · ' + ({ 'Moving away': 'هيعزّل', Health: 'صحة', Price: 'السعر', Schedule: 'المواعيد', Other: 'سبب تاني' })[w] + (t ? ' · ' + t : '')); sh.close(() => { doneSheet('Request sent', 'Reception will call you about your membership.'); refresh(); }); }
  };
};
const lockerSheet = () => {
  const cur = R.ix().lk.get(me.id);
  const held = new Set(myReqs().concat(S().reqs).filter(r => r.k === 'pay' && r.st === 'new' && r.o && r.o.locker).map(r => r.o.locker));
  const free = S().lockers.filter(l => l.b === me.b && l.z === me.g && l.st === 'free' && !held.has(l.id));
  const mine = myReqs().find(r => r.k === 'pay' && r.st === 'new' && r.o && r.o.kind === 'locker');
  const sh = sheet('Locker'); let per = 0;
  if (mine) { sh.set(h`<p class="soft">Your locker order is waiting for reception to confirm the payment.</p>`); return; }
  if (!cur && !free.length) { sh.set(h`<p class="soft">All lockers on your floor are taken right now. Ask reception to add you to the list.</p>`); return; }
  const lk = cur || free[0];
  const paint = () => {
    const P = LOCK_PER[per], base = cur && cur.until >= N.today() ? cur.until : N.addD(N.today(), -1), until = N.addD(base, P[0]);
    sh.set(h`${cur ? h`<div class="alert">${ic('locker')}<span class="grow"><b>Locker ${cur.no}</b><span>${cur.until >= N.today() ? 'Until ' : 'Ended '}${fDate(cur.until, true)}</span></span></div>` : h`<p class="small soft">${pl(free.length, 'locker')} free on your floor. We hold locker <b class="num">${lk.no}</b> for you.</p>`}
      <div class="field"><label>${cur ? 'Extend by' : 'Rent for'}</label><div class="pick" style="grid-template-columns:repeat(3,1fr)">${LOCK_PER.map((x, i) => h`<button class="${i === per ? 'on' : ''}" data-per="${i}">${x[2]}<br><span class="tiny mute num">${egp(x[1])}</span></button>`)}</div></div>
      <div class="small mute">Until ${fDate(until, true)}</div><button class="btn red block xl" data-go>Continue · ${egp(P[1])}</button>`);
  };
  paint();
  sh.b.onclick = e => {
    const p = e.target.closest('[data-per]'); if (p) { per = +p.dataset.per; paint(); return; }
    if (e.target.closest('[data-go]')) { const P = LOCK_PER[per], base = cur && cur.until >= N.today() ? cur.until : N.addD(N.today(), -1), until = N.addD(base, P[0]); sh.close(() => checkoutPage({ kind: 'locker', lines: [{ k: 'locker', ref: lk.id, d: 'لوكر ' + lk.no + ' · ' + P[3], q: 1, p: P[1], t: P[1], until }] })); }
  };
};
const shopPage = () => {
  const cart = new Map();
  const pg = openPage('Shop', b => {
    const prods = S().prods.filter(p => p.on);
    const n = N.sum([...cart.values()]), tot = N.sum([...cart.entries()], ([id, q]) => R.prod(id).price * q);
    N.set(b, h`<div class="row" style="margin-bottom:6px"><h1 class="h1 grow">Shop</h1></div><p class="small soft" style="margin-bottom:16px">Order here, pick up at reception.</p>
      <div class="shop">${prods.map(p => { const q = cart.get(p.id) || 0, out = p.qty <= 0; return h`<div class="prod"><img src="assets/img/${p.img}" alt="" loading="lazy"><div class="prod-b"><b>${p.en}</b><div class="row"><span class="p num grow">${egp(p.price)}</span></div>${out ? h`<span class="tag">Sold out</span>` : q ? h`<div class="qty"><button data-q="${p.id}|-1" aria-label="Remove one">${ic('minus', 's')}</button><b class="num">${q}</b><button data-q="${p.id}|1" aria-label="Add one" ${q >= p.qty ? raw('disabled style="opacity:.3"') : ''}>${ic('plus', 's')}</button></div>` : h`<button class="btn sm line" data-q="${p.id}|1">Add</button>`}</div></div>`; })}</div>
      ${n ? h`<div class="cartbar"><button class="btn red block xl" data-co>Checkout · ${pl(n, 'item')} · ${egp(tot)}</button></div>` : ''}`);
    b.onclick = e => {
      const q = e.target.closest('[data-q]'); if (q && !q.disabled) { const [id, d] = q.dataset.q.split('|'); const p = R.prod(id); const v = Math.max(0, Math.min(p.qty, (cart.get(id) || 0) + +d)); if (v) cart.set(id, v); else cart.delete(id); buzz(8); pg.draw(); return; }
      if (e.target.closest('[data-co]')) checkoutPage({ kind: 'cart', lines: [...cart.entries()].map(([id, q]) => { const p = R.prod(id); return { k: 'prod', ref: id, d: p.n, q, p: p.price, t: p.price * q }; }), onSent: () => cart.clear() });
    };
  }, { bar: true });
};
const paymentsPage = () => openPage('Payments', b => {
  const invs = R.invsOf(me).filter(i => i.st !== 'void').slice().sort(N.by('at', -1));
  const pend = pendingOrders();
  N.set(b, h`${pend.length ? h`<div class="lbl" style="margin-bottom:10px">Waiting for confirmation</div><div class="list" style="margin-bottom:22px">${pend.map(r => h`<div class="li"><span class="li-i">${ic('clock', 's')}</span><div class="grow"><div class="t1">${orderTitle(r.o)}</div><div class="t2">${MT[r.o.mt][0]} · ${ago(r.at)}</div></div><span class="v num">${egp(r.o.tot)}</span></div>`)}</div>` : ''}
    <div class="lbl" style="margin-bottom:10px">Receipts</div>${invs.length ? h`<div class="list">${invs.map(i => { const due = R.due(i); return h`<button class="li" data-inv="${i.id}"><span class="li-i">${ic('receipt', 's')}</span><span class="grow"><span class="t1 ell" style="display:block">${i.lines.map(lineN).join(' + ')}</span><span class="t2" style="display:block">#${i.no} · ${fDate(i.at, true)}${due ? ' · ' + egp(due) + ' due' : ''}</span></span><span class="v num">${egp(i.tot)}</span></button>`; })}</div>` : h`<div class="card">${empty('receipt', 'No payments yet')}</div>`}`);
  b.onclick = e => {
    const x = e.target.closest('[data-inv]'); if (!x) return; const i = S().invs.find(v => v.id === x.dataset.inv); const pays = R.paysOf(i), due = R.due(i);
    const sh = sheet('Receipt #' + i.no);
    sh.set(h`<div class="row"><img src="${IMG}mark-160.webp" alt="X2" style="height:22px;width:auto"><span class="grow"></span><span class="small mute">${fDate(i.at, true)} · ${fTs(i.at)}</span></div>
      <div class="sum">${i.lines.map(l => h`<div class="r"><span>${lineN(l)}${l.q > 1 ? ' × ' + l.q : ''}</span><span class="num">${egp(l.t)}</span></div>`)}${i.prAmt ? h`<div class="r disc"><span>Code ${i.promo || ''}</span><span class="num">−${egp(i.prAmt)}</span></div>` : ''}${i.disc ? h`<div class="r disc"><span>Discount</span><span class="num">−${egp(i.disc)}</span></div>` : ''}<div class="r tot"><span>Total</span><span class="num">${egp(i.tot)}</span></div>
      ${pays.map(p => h`<div class="r"><span>${p.a < 0 ? 'Refund' : 'Paid'} · ${(MT[p.mt] || [p.mt])[0]} · ${fDate(p.at)}</span><span class="num">${egp(p.a)}</span></div>`)}${due ? h`<div class="r" style="color:#ff6b6b"><span>Still due</span><span class="num">${egp(due)}</span></div>` : ''}</div>
      ${due ? h`<button class="btn red block" data-pd>Pay ${egp(due)}</button>` : ''}`);
    const pd = sh.b.querySelector('[data-pd]'); if (pd) pd.onclick = () => sh.close(() => payDue());
  };
});
const payDue = () => { if (pendingOrders().some(r => r.o && r.o.kind === 'due')) return toast('Your payment is already with reception.', 'warn'); if (!R.balance(me).due) return toast('Nothing due. You are all set.'); checkoutPage({ kind: 'due' }); };
const requestsPage = () => openPage('My requests', b => {
  const rs = myReqs().slice().sort(N.by('at', -1));
  N.set(b, rs.length ? h`<div class="list">${rs.map(r => h`<div class="li" style="align-items:flex-start"><span class="li-i">${ic(r.k === 'pay' ? 'wallet' : r.k === 'guest' ? 'userplus' : r.k === 'issue' ? 'wrench' : r.k === 'feedback' ? 'star' : 'list', 's')}</span><div class="grow"><div class="t1">${REQ_EN[r.k] || 'Request'}${r.k === 'pay' && r.o ? ' · ' + egp(r.o.tot) : ''}</div><div class="t2">${r.k === 'pay' && r.o ? orderTitle(r.o) + ' · ' : r.k === 'guest' && r.o ? h`<bdi>${r.o.name}</bdi> · ${fDay(r.o.d)} · ` : ''}${ago(r.at)}</div>${r.st === 'no' && r.why ? h`<div class="t2" style="color:#ff6b6b"><bdi>${r.why}</bdi></div>` : ''}${r.st === 'new' && ['pay', 'guest', 'transfer', 'cancel', 'program'].includes(r.k) ? h`<button class="btn sm ghost" data-wd="${r.id}" style="padding:0;margin-top:6px">Withdraw</button>` : ''}</div><span class="st ${r.st === 'new' ? 'warn' : r.st === 'done' ? 'ok' : 'bad'}">${r.st === 'new' ? 'Waiting' : r.st === 'done' ? 'Done' : 'Declined'}</span></div>`)}</div>` : h`<div class="card">${empty('list', 'No requests', 'Anything you ask from the app shows up here.')}</div>`);
  b.onclick = async e => { const w = e.target.closest('[data-wd]'); if (!w) return; if (!(await ask('Withdraw request', 'Reception will not act on it.', 'Withdraw', true))) return; N.tx(s => { const r = s.reqs.find(x => x.id === w.dataset.wd); if (r && r.st === 'new') { r.st = 'no'; r.why = 'سحبه العضو من الأبلكيشن'; r.by = 'app'; r.at2 = N.now(); } }); toast('Request withdrawn'); refresh(); };
});
const notifsPage = () => {
  const pg = openPage('Notifications', b => {
    const items = feed(), seen = +localStorage.getItem(seenKey()) || 0;
    N.set(b, items.length ? h`<div class="list">${items.map(x => h`<div class="li" style="align-items:flex-start">${x.t > seen ? h`<i class="dot" style="position:static;flex:none;margin-top:16px"></i>` : ''}<span class="li-i">${ic(x.i, 's')}</span><div class="grow"><div class="t1">${x.ti}</div>${x.s ? h`<div class="t2">${x.s}</div>` : ''}<div class="t2">${ago(x.t)}</div></div></div>`)}</div>` : h`<div class="card">${empty('bell', 'All caught up')}</div>`);
  });
  pg.bye = () => { try { localStorage.setItem(seenKey(), String(N.now())); } catch (e) { } };
};
const profilePage = () => openPage('Profile', b => {
  const d = { goal: me.goal, en: (me.em && me.em.n) || '', ep: (me.em && me.em.p) || '', med: me.med || '' };
  const paint = () => {
    N.set(b, h`<div class="row" style="gap:16px">${av(me, 'l')}<div class="grow"><div class="h3"><bdi>${me.name}</bdi></div><div class="small mute num" style="margin-top:4px">#${me.no} · ${floorN(me)}</div><button class="btn sm line" data-photo style="margin-top:10px">${ic('camera', 's')} ${me.photo ? 'Change photo' : 'Add photo'}</button></div></div>
      <div class="list" style="margin-top:18px"><div class="li"><div class="grow"><div class="t2">Mobile</div><div class="t1 num">${N.fph ? N.fph(me.ph) : me.ph}</div></div><button class="btn sm line" data-chph>Change</button></div><div class="li"><div class="grow"><div class="t2">Member since</div><div class="t1">${fDate(me.joined, true)}</div></div></div></div>
      <form class="form" style="margin-top:22px" novalidate>
        <div class="field"><label>Goal</label><div class="pick">${GOALS.map(x => h`<button type="button" class="${d.goal === x[0] ? 'on' : ''}" data-goal="${x[0]}">${x[1]}</button>`)}</div></div>
        <div class="field"><label for="p-en">Emergency contact</label><input class="inp" id="p-en" name="en" value="${d.en}" placeholder="Name" dir="auto"><input class="inp num" name="ep" value="${d.ep}" placeholder="Mobile" inputmode="tel"></div>
        <div class="field"><label for="p-med">Injuries or health notes</label><textarea class="inp" id="p-med" name="med" placeholder="Only your coach and the manager see this" dir="auto">${d.med}</textarea></div>
        <div class="err" data-err></div><button class="btn red block xl">Save</button></form>
      <p class="tiny mute" style="text-align:center;margin-top:12px">To change your name, visit reception with your ID.</p>`);
  };
  paint();
  b.onclick = async e => {
    const g = e.target.closest('[data-goal]'); if (g) { d.goal = g.dataset.goal; b.querySelectorAll('[data-goal]').forEach(x => x.classList.toggle('on', x === g)); return; }
    if (e.target.closest('[data-photo]')) { const img = await pickImage(480, .8); if (img) { R.editMember(me, { photo: img }, 'member.photo'); me = R.mem(me.id); toast('Photo saved'); paint(); } return; }
    if (e.target.closest('[data-chph]')) {
      const sh = sheet('Change mobile'); sh.set(h`<form class="form" novalidate><div class="field"><label for="n-ph">New mobile</label><input class="inp num" id="n-ph" name="ph" inputmode="tel" placeholder="01X XXXX XXXX"></div><div class="err" data-err></div><button class="btn red block xl">Send request</button><p class="tiny mute" style="text-align:center">Reception confirms the change with you first.</p></form>`);
      sh.b.onsubmit = ev => { ev.preventDefault(); const ph = N.normPhone(digits(ev.target.ph.value)); if (!N.okPhone(ph)) { sh.b.querySelector('[data-err]').textContent = 'Use an Egyptian mobile number, 11 digits.'; return; } req('profile', 'تغيير الموبايل إلى ' + ph); sh.close(() => toast('Sent. Reception will confirm.')); };
    }
  };
  b.onsubmit = e => {
    e.preventDefault(); const f = e.target, ep = N.normPhone(digits(f.ep.value)), en = f.en.value.trim();
    if (ep && !N.okPhone(ep)) { b.querySelector('[data-err]').textContent = 'Check the emergency mobile number.'; return; }
    R.editMember(me, { goal: d.goal, em: en || ep ? { n: en, p: ep } : null, med: f.med.value.trim() }, 'member.edit');
    me = R.mem(me.id); toast('Saved');
  };
});
const issueSheet = () => {
  const fl = R.floorOf(me);
  const eqs = S().eq.filter(e => e.b === me.b && e.fl === fl);
  const types = [['machine', 'Machine'], ['clean', 'Cleanliness'], ['staff', 'Staff'], ['other', 'Other']];
  const d = { t: 'machine', eq: '' };
  const sh = sheet('Report a problem');
  const paint = txt => {
    sh.set(h`<div class="pick">${types.map(x => h`<button type="button" class="${d.t === x[0] ? 'on' : ''}" data-t="${x[0]}">${x[1]}</button>`)}</div>
      ${d.t === 'machine' ? h`<div class="field"><label for="i-eq">Which one</label><select class="inp" id="i-eq">${h`<option value="">Pick a machine</option>`}${eqs.map(e => { const n = (/(\d+)/.exec(e.n) || [])[1]; return h`<option value="${e.id}" ${d.eq === e.id ? raw('selected') : ''}>${e.en}${n ? ' ' + n : ''}</option>`; })}</select></div>` : ''}
      <div class="field"><label for="i-t">What happened</label><textarea class="inp" id="i-t" placeholder="A few words are enough" dir="auto">${txt || ''}</textarea></div><div class="err" data-err></div><button class="btn red block xl" data-go>Send</button>`);
  };
  paint();
  sh.b.onchange = e => { if (e.target.id === 'i-eq') d.eq = e.target.value; };
  sh.b.onclick = e => {
    const t = e.target.closest('[data-t]'); if (t) { const txt = sh.b.querySelector('textarea').value; d.t = t.dataset.t; paint(txt); return; }
    if (e.target.closest('[data-go]')) {
      const txt = sh.b.querySelector('textarea').value.trim(); if (txt.length < 3 && !(d.t === 'machine' && d.eq)) { sh.b.querySelector('[data-err]').textContent = 'Tell us a little about it.'; return; }
      const eq = d.eq && S().eq.find(x => x.id === d.eq);
      req('issue', 'مشكلة · ' + ({ machine: 'جهاز', clean: 'نضافة', staff: 'موظفين', other: 'تانية' })[d.t] + (eq ? ' · ' + eq.n : '') + (txt ? ' · ' + txt : ''));
      if (eq) N.tx(s => { s.maint.push({ id: N.uid('mt'), eq: eq.id, at: N.now(), k: 'issue', d: (txt || 'بلاغ من عضو') + ' · من الأبلكيشن', by: 'app', m: me.id }); });
      sh.close(() => toast("Thanks. We're on it."));
    }
  };
};
const feedbackSheet = () => {
  let n = 0; const sh = sheet('Rate your visit');
  const paint = txt => sh.set(h`<div class="stars">${[1, 2, 3, 4, 5].map(i => h`<button class="${i <= n ? 'on' : ''}" data-s="${i}" aria-label="${pl(i, 'star')}">${ic('star')}</button>`)}</div><textarea class="inp" placeholder="What should we keep, or fix? (optional)" dir="auto">${txt || ''}</textarea><button class="btn red block xl" data-go ${n ? '' : raw('disabled')}>Send</button>`);
  paint();
  sh.b.onclick = e => {
    const s = e.target.closest('[data-s]'); if (s) { const t = sh.b.querySelector('textarea').value; n = +s.dataset.s; buzz(8); paint(t); return; }
    if (e.target.closest('[data-go]')) { const t = sh.b.querySelector('textarea').value.trim(); req('feedback', 'تقييم ' + n + '/5' + (t ? ' · ' + t : ''), { stars: n }); sh.close(() => toast('Thank you. It goes straight to the manager.')); }
  };
};
const gymPage = () => openPage('Hours and location', b => {
  const br = R.branch(me.b), order = [6, 0, 1, 2, 3, 4, 5], groups = [];
  order.forEach(wd => { const x = br.hours[wd], k = x ? x.join('-') : 'closed', g = groups[groups.length - 1]; if (g && g.k === k) g.d.push(wd); else groups.push({ k, d: [wd], x }); });
  const dayRange = d => d.length === 1 ? WD[d[0]] : WD[d[0]] + ' – ' + WD[d[d.length - 1]];
  N.set(b, h`<div class="card tight"><img src="${IMG}classes.webp" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover"><div style="padding:16px"><div class="eb">Beni Suef</div><div class="h2" style="margin-top:8px">Nile Corniche</div><p class="small soft" style="margin-top:6px">Full address and map at opening.</p></div></div>
    <div class="sec"><div class="sec-h"><span class="lbl">Hours</span><span class="st ${R.isOpen(me.b) ? 'ok' : ''}">${R.isOpen(me.b) ? 'Open now' : 'Closed now'}</span></div><div class="card"><div class="sum">${groups.map(g => h`<div class="r"><span>${dayRange(g.d)}</span><span class="num">${g.x ? fMin(g.x[0]) + ' – ' + fMin(g.x[1]) : 'Closed'}</span></div>`)}</div><p class="tiny mute" style="margin-top:10px">Both floors keep the same hours.</p></div></div>
    <div class="sec"><div class="sec-h"><span class="lbl">Floors</span></div><div class="list">${R.floors(me.b).map(f => h`<div class="li"><span class="li-i">${ic('building', 's')}</span><div class="grow"><div class="t1">${f.en}</div><div class="t2">${f.id === 'f' ? 'Ground floor · a private floor, just for ladies' : 'First floor'}</div></div></div>`)}</div></div>
    <div class="sec"><a class="btn line block xl" href="https://m.me/x2gym.benisuef" target="_blank" rel="noopener">${ic('msg', 's')} Message us</a></div>`);
});
const rulesPage = () => openPage('Gym rules', b => {
  const r = rules();
  const items = [['qr', 'Your entry code', 'It changes every ' + R.WIN + ' seconds, so screenshots don\'t work. Your membership is for you only.'], ['calendar', 'Classes', 'Cancel at least ' + pl(r.lateCancel, 'hour') + ' before. ' + r.strikes + ' no-shows pause booking for ' + pl(r.strikeDays, 'day') + '.'], ['snow', 'Freezing', 'At least ' + pl(r.freezeMin, 'day') + ' at a time, up to what your plan allows.'], ['userplus', 'Guests', 'Guests use your plan\'s guest passes and show an ID at reception.'], ['swap', 'Transfers', 'You can pass the rest of your plan to a friend for ' + egp(r.transferFee) + '.'], ['shield', "Ladies' floor", 'A private floor, just for ladies.']];
  N.set(b, h`<div class="list">${items.map(x => h`<div class="li" style="align-items:flex-start"><span class="li-i">${ic(x[0], 's')}</span><div class="grow"><div class="t1">${x[1]}</div><div class="t2" style="line-height:1.5">${x[2]}</div></div></div>`)}</div>`);
});

/* ================= global actions ================= */
const ACT = {
  classes: () => goTab('classes'), workout: () => { trainSeg = 'workout'; goTab('train'); }, coach: () => { trainSeg = 'coach'; backAll(() => goTab('train')); },
  guest: guestSheet, freeze: freezeSheet, unfreeze, renew: arg => plansPage(arg), shop: shopPage, locker: lockerSheet, qr: qrSheet, notifs: notifsPage, mybk: myBookings,
  paydue: payDue, requests: requestsPage, payments: paymentsPage, membership: membershipPage, profile: profilePage, transfer: transferSheet, cancelplan: cancelPlanSheet,
  issue: issueSheet, feedback: feedbackSheet, gym: gymPage, rules: rulesPage, logw: logWeight, ptbook: ptBookSheet, ptbuy: arg => ptBuyPage(arg),
  askprog: () => { if (myReqs().some(r => r.k === 'program' && r.st === 'new')) return toast('You already asked. A coach will reach out.', 'warn'); req('program', 'عايز برنامج تمرين' + (myProg() ? ' جديد' : '') + ' · هدفه: ' + (me.goal || '—')); toast('Sent. A coach will set up your program.'); refresh(); },
  share: async () => { const text = 'Train with me at X2 GYM, Beni Suef. Use my code X2-' + me.no + ' for 10% off your first plan.'; if (navigator.share) { try { await navigator.share({ text }); } catch (e) { } } else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); },
  install: async () => { if (installEvt) { installEvt.prompt(); installEvt = null; return; } const sh = sheet('Install the app'); sh.set(h`<p class="soft">On iPhone, tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>. On Android, open the browser menu and tap <b>Install app</b>.</p>`); },
  signout: async () => { if (!(await ask('Sign out', 'You can sign back in with your member number and mobile.', 'Sign out'))) return; try { localStorage.removeItem(SK); } catch (e) { } location.replace('member.html'); },
  delete: async () => { if (myReqs().some(r => r.k === 'delete' && r.st === 'new')) return toast('Your request is with reception.', 'warn'); if (!(await ask('Delete my account', 'Reception will confirm with you, then delete your account and data. Any active plan ends.', 'Send request', true))) return; req('delete', 'طلب حذف الحساب والبيانات'); toast('Sent. Reception will confirm with you.'); },
};
document.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (!a || !me) return; const f = ACT[a.dataset.act]; if (f) { e.preventDefault(); f(a.dataset.arg); } });

const VIEWS = { home, classes, train, progress, me: account };

/* ================= boot ================= */
(async () => {
  history.replaceState({ x2: 0 }, '');
  N.set(root, h`<div class="wel"><div class="wel-in"><img class="wel-mk" src="${IMG}mark.webp" alt="X2"><div class="wel-tag" style="margin-top:22px"><i></i>Loading<i></i></div></div></div>`);
  let ok = await ST.init();
  if (!ok) {
    try { await N.loadScript('assets/seed.js?v=5'); const S0 = await N.seed(() => { }); if (ST.mem) { ST.S = S0; ST.ver++; } else await ST.replace(S0, 'seed'); ok = true; }
    catch (e) { console.error(e); N.set(root, h`<div class="wel"><div class="wel-in"><b class="h2">Something went wrong</b><p class="soft" style="margin-top:10px">${e.message}</p><a class="btn red" href="member.html" style="margin-top:18px">Try again</a></div></div>`); return; }
  }
  let s = null; try { s = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { }
  const m = s && s.m && R.mem(s.m);
  if (m && !m.arch && Date.now() - s.t < 30 * N.DAY) { me = m; save(); shell(); } else welcome();
  ST.on('change', e => { if (!e || !e.remote || !me) return; const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; refresh(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && me && !N.$('.sh-wrap')) refresh(); });
})();
})();
