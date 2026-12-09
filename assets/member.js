/* X2 member app — card, rotating QR, classes, progress, requests */
(() => {
'use strict';
const N = window.N, R = N.R, ST = N.store, h = N.h, ic = N.icon;
const S = () => ST.S;
const root = document.getElementById('mp');
const SK = 'x2.portal';
let me = null, tab = 'home', qrT = null;
N.me = { id: 'app', name: 'الأبلكيشن', role: 'member' };

const save = () => { try { sessionStorage.setItem(SK, JSON.stringify({ m: me && me.id, t: Date.now() })); } catch (e) { } };
const tries = () => { try { return JSON.parse(sessionStorage.getItem('x2.ptries') || '{"n":0,"u":0}'); } catch (e) { return { n: 0, u: 0 }; } };

/* ---------- login ---------- */
const login = () => {
  clearInterval(qrT);
  const withProg = new Set(S().progs.map(x => x.m)); const ok = m => ['active', 'expiring'].includes(R.status(m).k); const demo = [S().members.find(m => m.photo && ok(m) && withProg.has(m.id)), S().members.find(m => m.photo && ok(m) && !withProg.has(m.id)), S().members.find(m => m.g === 'f' && ok(m) && withProg.has(m.id))].filter(Boolean);
  N.set(root, h`<div class="mp-login"><div class="mp-hero"><img src="assets/img/ph/front.webp" alt=""><div class="mp-hero-t"><img class="mk" src="assets/img/x2-logo-white.webp" alt="X2 GYM"><div><b style="font:800 12.5px/1 CG;letter-spacing:.2em;margin-bottom:7px">STRONGER EVERYDAY</b><span>${S().gym.ar} · ${S().branches[0].name}</span></div></div></div>
    <form class="mp-card col" style="gap:14px" autocomplete="off"><div><div style="font:800 26px CG">Member app</div><div class="mut">ادخل برقم العضوية والموبايل</div></div>
      <div class="field"><label>رقم العضوية</label><input class="inp big num" name="no" inputmode="numeric" placeholder="1042"></div>
      <div class="field"><label>رقم الموبايل</label><input class="inp big num" name="ph" inputmode="tel" placeholder="01xxxxxxxxx"></div>
      <div class="hint bad" data-err></div>
      <button class="btn pri xl block">ادخل</button>
      <div class="tiny mut">تجربة: اختار عضو</div><div class="chips">${demo.map(m => h`<button type="button" class="chip" data-demo="${m.id}">${N.av(m, 's')}${m.name.split(' ')[0]} · ${m.no}</button>`)}</div></form>
    <div class="mp-foot"><span class="demo-tag">DEMO</span> Built by ATHR</div></div>`);
  const f = root.querySelector('form'), err = root.querySelector('[data-err]');
  root.onclick = e => { const d = e.target.closest('[data-demo]'); if (d) { const m = R.mem(d.dataset.demo); f.no.value = m.no; f.ph.value = m.ph; } };
  f.onsubmit = e => {
    e.preventDefault();
    const t = tries(); if (Date.now() < t.u) { err.textContent = 'محاولات كتير. استنى ' + Math.ceil((t.u - Date.now()) / 1000) + ' ثانية'; return; }
    const m = R.byNo(f.no.value.trim());
    if (!m || m.ph !== N.normPhone(f.ph.value) || m.arch) {
      t.n++; if (t.n >= 5) { t.u = Date.now() + 60000 * Math.pow(2, Math.floor(t.n / 5) - 1); }
      sessionStorage.setItem('x2.ptries', JSON.stringify(t));
      err.textContent = 'البيانات مش مظبوطة' + (t.n >= 5 ? '. اتقفل دقيقة' : ''); f.ph.classList.add('err'); return;
    }
    sessionStorage.removeItem('x2.ptries');
    me = m; save(); tab = 'home'; app();
  };
};

/* ---------- shell ---------- */
const app = () => {
  me = R.mem(me.id);
  N.set(root, h`<div class="mp"><header class="mp-top"><img class="mk" src="assets/img/x2-logo.webp" alt="X2 GYM"><div class="grow"><b>Member</b><div class="tiny mut">${S().gym.ar} · ${R.branch(me.b).name}</div></div>${N.av(me, 's')}</header><main id="mpv"></main>
    <nav class="mp-tabs">${[['home', 'home', 'الرئيسية'], ['workout', 'dumbbell', 'تمريني'], ['classes', 'zap', 'الكلاسات'], ['progress', 'chart', 'تقدّمي'], ['account', 'user', 'حسابي']].map(t => h`<button data-t="${t[0]}" class="${tab === t[0] ? 'on' : ''}">${ic(t[1])}<span>${t[2]}</span></button>`)}</nav></div>`);
  root.querySelector('.mp-tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; N.$$('.mp-tabs button').forEach(x => x.classList.toggle('on', x === b)); draw(); scrollTo({ top: 0 }); };
  draw();
};
const draw = () => {
  clearInterval(qrT); me = R.mem(me.id);
  const v = N.$('#mpv'); v.classList.remove('view-enter'); void v.offsetWidth; v.classList.add('view-enter');
  ({ home, workout, classes, progress, account })[tab](v);
  N.count(v); N.animRings(v);
};

/* ---------- home ---------- */
const home = v => {
  const st = R.status(me), sub = st.sub, p = sub && R.plan(sub.p);
  const total = sub ? (sub.n != null ? sub.n : N.diffD(sub.s, sub.e) + 1) : 1;
  const left = st.left ? (sub.n != null ? Math.max(0, st.left.sess) : Math.max(0, st.left.days)) : 0;
  const b = me.b, fl = R.floorOf(me), inside = R.inside(b, N.now(), fl).length, cap = R.floor(fl).cap;
  const load = inside / cap; const lvl = load < .35 ? ['هادي', 'ok'] : load < .7 ? ['متوسط', 'warn'] : ['زحمة', 'bad'];
  const wd = new Date().getDay(); const hrs = new Array(24).fill(0); let weeks = 0;
  for (let k = 1; k <= 4; k++) { const st0 = N.bdStart() - k * 7 * N.DAY; weeks++; S().ins.forEach(x => { if (!x.v && x.b === b && R.recFl(x) === fl && x.t >= st0 && x.t < st0 + N.DAY) hrs[new Date(x.t).getHours()]++; }); }
  const avg = hrs.map(x => x / weeks); const curH = new Date().getHours();
  const open = [...Array(24).keys()].filter(hh => hh >= 7 && hh <= 23);
  const best = open.filter(hh => hh > curH).sort((a, c) => avg[a] - avg[c])[0];
  const bk = (R.ix().bksM.get(me.id) || []).filter(x => x.d >= N.today() && ['in', 'wait'].includes(x.st)).sort(N.by('d'))[0];
  const pt = (R.ix().pt.get(me.id) || []).filter(x => x.st === 'plan' && x.at > N.now()).sort(N.by('at'))[0];
  const bal = R.balance(me);
  N.set(v, h`<div class="mp-hi"><div><div class="mut small">${new Date().getHours() < 12 ? 'صباح الخير' : 'مسا الخير'}</div><h1>${me.name.split(' ')[0]}</h1></div>${N.stp(st)}</div>
    <section class="mp-pass rise"><div class="row" style="align-items:flex-start"><div class="grow"><div class="tiny" style="opacity:.7;font-family:CG;font-weight:700">${p ? p.en.toUpperCase() : 'NO PLAN'}</div><b style="font-size:22px">${p ? p.ar : 'مفيش اشتراك'}</b>${sub ? h`<div class="small" style="opacity:.8;margin-top:4px">لحد ${N.fd(sub.e, true)}</div>` : ''}</div>${sub ? N.ring(total ? left / total : 0, { size: 92, sw: 8, color: '#fff', center: h`<b style="font:800 24px CG;color:#fff">${left}</b><div class="tiny" style="color:rgba(255,255,255,.7)">${sub.n != null ? 'حصة' : 'يوم'}</div>` }) : ''}</div>
      <div class="mp-qr"><div class="qrbox" id="qr"></div><div class="col" style="gap:6px"><b>Show at the gate</b><span class="small" style="opacity:.8">وريه للبوابة أو الاستقبال. الكود بيتغير كل 30 ثانية، فالسكرين شوت مش هيشتغل.</span><span class="num" style="font:800 20px CG">#${me.no}</span></div></div><div class="timer-bar" style="background:rgba(255,255,255,.18)"><i id="qrbar"></i></div></section>
    ${bal.due ? h`<div class="banner bad" style="margin-top:12px">${ic('wallet')}<span>عليك ${N.mt(bal.due)} · ميعادها ${N.fd(bal.next)}</span></div>` : ''}
    ${st.k === 'expiring' || st.k === 'expired' || st.k === 'used' ? h`<button class="banner warn" data-renew style="width:100%;margin-top:12px;border:0">${ic('renew')}<span>${st.k === 'expiring' ? 'اشتراكك قرّب يخلص' : 'اشتراكك خلص'}. اطلب تجديد من هنا</span></button>` : ''}
    <section class="card pad" style="margin-top:12px"><div class="row"><div class="grow"><b>${R.floor(fl).ar} دلوقتي</b><div class="small mut">${inside} جوّه من ${cap} · ${R.floor(fl).loc}</div></div>${N.pill(lvl[1], lvl[0])}</div>
      <div class="occ" style="margin-top:12px;height:54px">${open.map(hh => h`<i class="${hh === curH ? 'now' : ''}" style="height:${Math.max(4, avg[hh] / Math.max(1, ...avg) * 100).toFixed(0)}%" title="${N.fmin(hh * 60)}"></i>`)}</div>
      <div class="row tiny mut" style="justify-content:space-between;direction:ltr;margin-top:4px"><span>7am</span><span>3pm</span><span>11pm</span></div>${best != null ? h`<div class="small mut2" style="margin-top:8px">أهدى وقت النهارده حوالي ${N.fmin(best * 60)}</div>` : ''}</section>
    ${bk || pt ? h`<section class="card" style="margin-top:12px">${bk ? (() => { const sl = R.slot(bk.sl); return h`<div class="li">${N.raw('<span class="av s sq" style="background:' + R.cls(sl.c).color + '">' + ic('zap', 's') + '</span>')}<div class="grow"><div class="t1">${R.cls(sl.c).ar}${bk.st === 'wait' ? ' (انتظار)' : ''}</div><div class="t2">${N.WD[N.wd(bk.d)]} ${N.fd(bk.d)} · ${N.fmin(sl.tm)} · ${R.uname(sl.coach)}</div></div></div>`; })() : ''}${pt ? h`<div class="li"><span class="av s sq" style="background:var(--ink)">${ic('award', 's')}</span><div class="grow"><div class="t1">برايفت مع ${R.uname(pt.coach)}</div><div class="t2">${N.fdt(pt.at)}</div></div></div>` : ''}</section>` : ''}
    <div class="grid g4" style="margin-top:12px;gap:8px">${[['workout', 'dumbbell', 'تمرين النهارده'], ['classes', 'zap', 'احجز كلاس'], ['freeze', 'snow', 'جمّد'], ['renewq', 'renew', 'جدّد']].map(a => h`<button class="qa" data-q="${a[0]}" style="flex-direction:column;align-items:center;min-height:84px"><span class="qi">${ic(a[1])}</span><span class="small b">${a[2]}</span></button>`)}</div>`);
  const paint = async () => {
    const code = await R.phoneCode(me); const box = N.$('#qr'); if (!box) return clearInterval(qrT);
    N.set(box, N.qrSvg(code, 'M'));
    const left = R.WIN - (Math.floor(Date.now() / 1000) % R.WIN); const bar = N.$('#qrbar'); if (bar) bar.style.transform = `scaleX(${left / R.WIN})`;
  };
  paint(); qrT = setInterval(paint, 1000);
  v.onclick = e => { const q = e.target.closest('[data-q]'); if (q) { if (q.dataset.q === 'classes' || q.dataset.q === 'workout') { tab = q.dataset.q; app(); } if (q.dataset.q === 'freeze') reqFreeze(); if (q.dataset.q === 'renewq') reqRenew(); } if (e.target.closest('[data-renew]')) reqRenew(); };
};


/* ---------- workout (program from the coach, logged set by set) ---------- */
let wDay = null; const draft = {};
const workout = v => {
  const prog = S().progs.filter(x => x.m === me.id).pop();
  if (!prog) {
    N.set(v, h`<h2 class="mp-h">Workout <small>تمريني</small></h2><div class="card pad-l"><div class="empty">${ic('list')}<b>لسه مفيش برنامج</b><span class="small">اطلب برنامج من الكابتن، وأول ما يبعته هيظهر هنا بالتمارين والعدّات</span><button class="btn pri" data-req>اطلب برنامج</button></div></div>`);
    v.onclick = e => { if (e.target.closest('[data-req]')) sendReq('pt', 'عايز برنامج تمرين من الكابتن'); };
    return;
  }
  const logs = (S().wlogs || []).filter(x => x.m === me.id && x.prog === prog.id).sort(N.by('at'));
  const di = wDay != null ? wDay : (logs.length ? (logs[logs.length - 1].day + 1) % prog.days.length : 0);
  const day = prog.days[di];
  const last = n => { for (let i = logs.length - 1; i >= 0; i--) { const e = logs[i].ex.find(x => x.n === n); if (e) return e; } return null; };
  const key = prog.id + '|' + di;
  const D = draft[key] || (draft[key] = day.ex.map(e => { const lp = last(e[0]); const n = Math.max(1, Math.min(6, +e[1] || 1)); return Array.from({ length: n }, (_, i) => ({ w: lp && lp.sets[i] ? lp.sets[i].w : '', r: lp && lp.sets[i] ? lp.sets[i].r : (parseInt(e[2]) || ''), ok: 0 })); }));
  const timed = e => /د|ث/.test(String(e[2]));
  const doneN = N.sum(D, s => s.filter(x => x.ok).length), allN = N.sum(D, s => s.length);
  const todayLog = logs.find(l => N.today(l.at) === N.today());
  N.set(v, h`<h2 class="mp-h">Workout <small>${prog.name}</small></h2>
    <div class="chips scroll" style="margin-bottom:12px">${prog.days.map((d, i) => h`<button class="chip ${i === di ? 'on' : ''}" data-day="${i}">${d.n}</button>`)}</div>
    ${todayLog ? h`<div class="banner ok">${ic('check')}<span>سجّلت تمرين النهارده (${prog.days[todayLog.day].n}). برافو</span></div>` : ''}
    <div class="card pad" style="margin-bottom:12px"><div class="row"><b class="grow">${day.n}</b><span class="num small mut">${doneN}/${allN} مجموعة</span></div><div class="bar ac" style="margin-top:8px"><i style="width:${allN ? doneN / allN * 100 : 0}%;animation:none;transition:width .4s"></i></div><div class="tiny mut" style="margin-top:6px">${R.uname(prog.coach)} · الأرقام متملية من آخر مرة</div></div>
    ${day.ex.map((e, i) => { const lp = last(e[0]); return h`<div class="card pad" style="margin-bottom:10px"><div class="row"><b class="grow">${e[0]}</b><span class="tag">${e[1]} × ${e[2]}</span></div>${lp ? h`<div class="tiny mut" style="margin-top:4px">آخر مرة: ${lp.sets.filter(s => s.ok).map(s => (s.w ? s.w + '×' : '') + s.r).join('  ')}</div>` : ''}
      <div class="col" style="gap:6px;margin-top:10px">${D[i].map((s, j) => h`<div class="row" style="gap:6px"><span class="num mut" style="width:18px">${j + 1}</span>${timed(e) ? h`<span class="grow small">${e[2]}</span>` : h`<input class="inp num" data-w="${i}|${j}" value="${s.w}" placeholder="كجم" inputmode="decimal" style="min-height:40px" data-live="1"><span class="mut">×</span><input class="inp num" data-r="${i}|${j}" value="${s.r}" placeholder="عدّة" inputmode="numeric" style="min-height:40px" data-live="1">`}<button class="btn icon ${s.ok ? 'ok' : ''}" data-ok="${i}|${j}" aria-label="خلصت المجموعة">${ic('check', 's')}</button></div>`)}</div></div>`; })}
    <button class="btn pri xl block" data-save style="margin:6px 0 24px" ${doneN ? '' : N.raw('disabled')}>${ic('check')} خلصت التمرين</button>`);
  v.onclick = e => {
    const d = e.target.closest('[data-day]'); if (d) { wDay = +d.dataset.day; draw(); return; }
    const o = e.target.closest('[data-ok]'); if (o) { const [i, j] = o.dataset.ok.split('|').map(Number); D[i][j].ok = D[i][j].ok ? 0 : 1; if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) { } draw(); return; }
    if (e.target.closest('[data-save]')) {
      N.tx(s => { s.wlogs = s.wlogs || []; s.wlogs.push({ id: N.uid('wl'), m: me.id, at: N.now(), prog: prog.id, day: di, by: 'self', ex: day.ex.map((x, i) => ({ n: x[0], sets: D[i].map(z => ({ w: +z.w || 0, r: timed(x) ? x[2] : (+z.r || 0), ok: z.ok })) })) }); N.audit.add(s, 'workout.log', 'member', me.id, me.name + ' · ' + day.n); });
      delete draft[key]; wDay = null;
      N.toast('اتسجل. ' + R.uname(prog.coach) + ' هيشوفه', 'ok'); draw();
    }
  };
  v.oninput = e => { const w = e.target.dataset.w, r = e.target.dataset.r; if (w) { const [i, j] = w.split('|').map(Number); D[i][j].w = e.target.value; } if (r) { const [i, j] = r.split('|').map(Number); D[i][j].r = e.target.value; } };
};

/* ---------- classes ---------- */
let day = 0;
const classes = v => {
  const days = [...Array(7).keys()].map(i => N.addD(N.today(), i));
  const dk = days[day];
  const list = R.slotsOn(dk, me.b).filter(x => x.end > N.now());
  const mine = (R.ix().bksM.get(me.id) || []);
  N.set(v, h`<h2 class="mp-h">Classes <small>الكلاسات</small></h2>
    <div class="chips scroll" style="margin-bottom:12px">${days.map((d, i) => h`<button class="chip ${i === day ? 'on' : ''}" data-day="${i}">${i === 0 ? 'النهارده' : i === 1 ? 'بكرة' : N.WD[N.wd(d)]} <span class="num" style="opacity:.6">${d.slice(8)}</span></button>`)}</div>
    ${me.strikes && me.strikes.until >= N.today() ? h`<div class="banner bad">${ic('ban')}<span>الحجز متوقف لحد ${N.fd(me.strikes.until)} بسبب الغياب</span></div>` : ''}
    <div class="col" style="gap:10px">${list.map(x => { const b = mine.find(y => y.sl === x.sl.id && y.d === dk && ['in', 'wait'].includes(y.st)); const err = b ? null : R.canBook(me, x); const leftN = x.sl.cap - x.in.length; return h`<div class="card mp-cls" style="--c:${x.cls.color}"><img src="assets/img/${x.cls.img}" alt="" loading="lazy"><div class="grow" style="min-width:0"><div class="row"><b class="grow">${x.cls.ar}</b><span class="num b">${N.fmin(x.sl.tm)}</span></div><div class="small mut ell">${R.uname(x.sl.coach)} · ${x.sl.dur} دقيقة${x.cx ? ' · اتلغى' : ''}</div>
      <div class="row" style="margin-top:8px">${b ? N.pill(b.st === 'wait' ? 'warn' : 'ok', b.st === 'wait' ? 'في الانتظار' : 'محجوز') : leftN > 0 ? h`<span class="small mut">فاضل ${N.pl(leftN, 'مكان واحد', 'مكانين', 'أماكن', 'مكان')}</span>` : h`<span class="small" style="color:var(--bad)">كامل · ${x.wait.length} انتظار</span>`}<span class="sp"></span>${b ? h`<button class="btn sm" data-cx="${b.id}">الغي</button>` : err ? h`<span class="tiny mut">${err}</span>` : h`<button class="btn sm pri" data-bk="${x.sl.id}">${leftN > 0 ? 'احجز' : 'انتظار'}</button>`}</div></div></div>`; })}${!list.length ? N.empty('zap', 'مفيش كلاسات في اليوم ده') : ''}</div>`);
  v.onclick = async e => {
    const d = e.target.closest('[data-day]'); if (d) { day = +d.dataset.day; draw(); return; }
    const b = e.target.closest('[data-bk]'); if (b) { const inst = R.slotsOn(dk, me.b).find(x => x.sl.id === b.dataset.bk); const bk = R.book(me, inst, 'app'); N.toast(bk.st === 'wait' ? 'اتسجلت في الانتظار. هنبلغك لو مكان فضي' : 'اتحجز ' + inst.cls.ar + ' ' + N.fmin(inst.sl.tm), bk.st === 'wait' ? 'warn' : 'ok'); draw(); return; }
    const c = e.target.closest('[data-cx]'); if (c) { const bk = S().bks.find(x => x.id === c.dataset.cx); const sl = R.slot(bk.sl); const late = N.parse(bk.d) + sl.tm * N.MIN - N.now() < S().settings.rules.lateCancel * N.HOUR; if (late && !(await N.confirm({ title: 'Late cancel', text: 'الكلاس فاضل عليه أقل من ' + N.hrs(S().settings.rules.lateCancel) + '. الإلغاء دلوقتي بيتحسب غياب، و' + S().settings.rules.strikes + ' غيابات بيوقفوا الحجز ' + N.days(S().settings.rules.strikeDays) + '.', ok: 'الغي برضه', tone: 'bad' }))) return; R.cancelBooking(bk); N.toast('الحجز اتلغى', 'ok'); draw(); }
  };
};

/* ---------- progress ---------- */
const progress = v => {
  const ins = R.insOf(me).filter(x => !x.v);
  const mo = N.parse(N.today().slice(0, 8) + '01'); const thisMo = ins.filter(x => x.t >= mo).length;
  let streak = 0; for (let w = 0; w < 52; w++) { const a = N.bdStart() - (w + 1) * 7 * N.DAY, b2 = N.bdStart() - w * 7 * N.DAY + N.DAY; if (ins.some(x => x.t >= a && x.t < b2)) streak++; else break; }
  const ms = S().meas.filter(x => x.m === me.id).sort(N.by('at'));
  const prog = S().progs.filter(x => x.m === me.id).pop();
  const weeks = 12, end = N.parse(N.today()), start = end - (weeks * 7 - 1) * N.DAY; const by = new Map(); ins.forEach(x => { const k = N.today(x.t); by.set(k, (by.get(k) || 0) + 1); });
  const cells = []; for (let i = 0; i < new Date(start).getDay(); i++) cells.push(h`<i style="visibility:hidden"></i>`); for (let t = start; t <= end; t += N.DAY) { const k = N.dk(t); cells.push(h`<i class="${by.get(k) ? 'l3' : ''}"></i>`); }
  N.set(v, h`<h2 class="mp-h">Progress <small>تقدّمك</small></h2>
    <div class="grid g3" style="gap:8px">${[[thisMo, 'زيارة الشهر ده'], [streak, 'أسبوع ورا بعض'], [ins.length, 'زيارة كلها']].map((x, i) => h`<div class="card pad" style="text-align:center"><div class="num xb" style="font-size:26px" data-count="${x[0]}">${x[0]}</div><div class="tiny mut">${x[1]}</div></div>`)}</div>
    <div class="card pad" style="margin-top:12px"><b>آخر 12 أسبوع</b><div class="heat" style="margin-top:10px">${cells}</div></div>
    ${ms.length > 1 ? h`<div class="card pad" style="margin-top:12px"><div class="row"><b class="grow">الوزن</b><span class="num b">${ms[ms.length - 1].w} كجم</span><span class="trend ${ms[ms.length - 1].w <= ms[0].w ? 'up' : 'down'}" style="margin-inline-start:6px">${(ms[ms.length - 1].w - ms[0].w > 0 ? '+' : '') + (ms[ms.length - 1].w - ms[0].w).toFixed(1)}</span></div>${N.chart.line(ms.map(x => ({ l: N.fd(x.at).split(' ').slice(0, 2).join(' '), y: x.w })), { h: 150, labels: 4 })}</div>` : ''}
    ${prog ? h`<div class="card pad" style="margin-top:12px"><div class="row"><b class="grow">${prog.name}</b><span class="tag">${R.uname(prog.coach)}</span></div>${prog.days.map(d => h`<details style="margin-top:10px"><summary class="b small" style="cursor:pointer">${d.n}</summary>${d.ex.map(x => h`<div class="row small" style="padding:6px 0;border-bottom:1px dashed var(--line)"><span class="grow">${x[0]}</span><span class="num mut2">${x[1]} × ${x[2]}</span></div>`)}</details>`)}</div>` : h`<div class="card pad mut small" style="margin-top:12px">لما الكابتن يعملك برنامج هيظهر هنا</div>`}`);
};

/* ---------- account ---------- */
const account = v => {
  const st = R.status(me), sub = st.sub, p = sub && R.plan(sub.p), fi = sub && R.freezeInfo(sub);
  const invs = R.invsOf(me).filter(i => i.st !== 'void').slice(0, 8);
  const reqs = S().reqs.filter(r => r.m === me.id).slice(-4).reverse();
  const code = 'X2-' + me.no;
  N.set(v, h`<h2 class="mp-h">Account <small>حسابي</small></h2>
    <div class="card pad"><div class="row">${N.av(me, 'l')}<div class="grow"><b style="font-size:18px">${me.name}</b><div class="small mut num">#${me.no} · ${N.mph(me.ph)}</div></div></div>
      ${sub ? h`<div class="sum" style="margin-top:14px"><div class="r"><span>الباقة</span><span>${p.ar}</span></div><div class="r"><span>من</span><span class="v">${N.fd(sub.s, true)}</span></div><div class="r"><span>لحد</span><span class="v">${N.fd(sub.e, true)}</span></div>${fi.maxDays ? h`<div class="r"><span>التجميد المتاح</span><span>${fi.leftDays} يوم</span></div>` : ''}${sub.g ? h`<div class="r"><span>زيارات ضيوف</span><span>${sub.g}</span></div>` : ''}</div>` : ''}
      <div class="row" style="margin-top:12px;gap:8px"><button class="btn grow" data-a="freeze">${ic('snow', 's')} طلب تجميد</button><button class="btn pri grow" data-a="renew">${ic('renew', 's')} طلب تجديد</button></div></div>
    ${reqs.length ? h`<div class="card" style="margin-top:12px"><div class="card-h"><h3>طلباتي</h3></div>${reqs.map(r => h`<div class="li"><div class="grow"><div class="t1">${R.REQ[r.k]}</div><div class="t2">${r.d} · ${N.ago(r.at)}</div></div>${N.pill(r.st === 'new' ? 'ac' : r.st === 'done' ? 'ok' : 'bad', r.st === 'new' ? 'مستني' : r.st === 'done' ? 'اتعمل' : 'اترفض')}</div>`)}</div>` : ''}
    <div class="card" style="margin-top:12px"><div class="card-h"><h3>Payments <small>فواتيري</small></h3></div>${invs.map(i => { const due = R.due(i); return h`<div class="li"><div class="grow"><div class="t1">${i.lines.map(l => l.d).join(' + ')}</div><div class="t2">#${i.no} · ${N.fd(i.at, true)}</div></div><div style="text-align:end"><b class="num">${N.fmt(i.tot)}</b>${due ? h`<div class="tiny" style="color:var(--bad)">باقي ${N.fmt(due)}</div>` : ''}</div></div>`; })}</div>
    <div class="card pad" style="margin-top:12px"><b>هات صاحبك</b><div class="small mut2" style="margin:4px 0 10px">لما صاحبك يشترك بكودك ياخد خصم 10%</div><div class="row"><span class="tag ac en" style="font-size:15px;padding:8px 12px">${code}</span><span class="sp"></span><a class="btn sm" href="${N.wa('', 'تعالى اتمرن معايا في ' + S().gym.ar + '. قول كود ' + code + ' في الاستقبال وخد خصم 10%.')}" target="_blank" rel="noopener">${ic('wa', 's')} ابعت</a></div></div>
    <div class="card" style="margin-top:12px"><div class="card-h"><h3>${S().gym.name} <small>المواعيد والعنوان</small></h3></div>${S().branches.map(b => h`<div class="li"><span class="av s sq" style="background:var(--ink)">${ic('building', 's')}</span><div class="grow"><div class="t1">${b.name}</div><div class="t2">${b.addr} · ${R.hoursText(b.id)}${(b.periods || []).length ? ' · سيدات ' + N.fmin(b.periods[0].f) + '–' + N.fmin(b.periods[0].t) : ''}</div></div><a class="btn sm icon" href="tel:${b.phone}" aria-label="اتصل">${ic('call', 's')}</a></div>`)}</div>
    <button class="btn ghost block" data-out style="margin:16px 0 30px">${ic('out', 's')} خروج</button>`);
  v.onclick = e => { const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'freeze') reqFreeze(); else reqRenew(); } if (e.target.closest('[data-out]')) { sessionStorage.removeItem(SK); me = null; login(); } };
};

/* ---------- requests ---------- */
const sendReq = (k, d) => { N.tx(s => { s.reqs.push({ id: N.uid('rq'), m: me.id, k, d, at: N.now(), st: 'new' }); N.audit.add(s, 'request.new', 'member', me.id, me.name + ' · ' + R.REQ[k] + ' · ' + d); }); N.toast('الطلب وصل للاستقبال. هيكلموك', 'ok'); draw(); };
const reqFreeze = async () => {
  const st = R.status(me); if (!st.sub || !['active', 'expiring'].includes(st.k)) return N.toast('مفيش اشتراك شغّال يتجمّد', 'warn');
  const fi = R.freezeInfo(st.sub); if (!fi.leftDays) return N.toast('باقتك مفيهاش تجميد متاح', 'warn');
  const d = await N.ask({ title: 'Freeze request', text: 'متاح لك ' + fi.leftDays + ' يوم', label: 'من إمتى وكام يوم وليه', ph: 'مثلاً: من السبت أسبوعين، سفر', long: true }); if (d) sendReq('freeze', d);
};
const reqRenew = async () => { const d = await N.ask({ title: 'Renew request', label: 'عايز تجدد إيه', options: S().plans.filter(p => p.on && ['time', 'sess'].includes(p.k)).slice(0, 4).map(p => p.ar + ' · ' + N.mt(p.price)), ok: 'ابعت الطلب' }); if (d) sendReq('renew', d); };

/* ---------- boot ---------- */
(async () => {
  const ok = await ST.init();
  if (!ok) { N.set(root, h`<div class="mp-login"><div class="mp-card" style="margin-top:30vh;text-align:center"><b>افتح السيستم الأول</b><p class="mut">الأبلكيشن التجريبي بيقرا بيانات الجيم من نفس الجهاز.</p><a class="btn pri" href="app.html">افتح السيستم</a></div></div>`); return; }
  let s = null; try { s = JSON.parse(sessionStorage.getItem(SK) || 'null'); } catch (e) { }
  if (s && s.m && R.mem(s.m) && Date.now() - s.t < 30 * 60000) { me = R.mem(s.m); app(); } else login();
  ST.on('change', e => { if (e && e.remote && me && !N.overlayOpen()) draw(); });
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (me) save(); }, { passive: true }));
})();
})();
