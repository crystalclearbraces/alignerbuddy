/* لوحة العيادة — نسخة المعاينة.
   نفس التطبيق ونفس الجهاز: المرضى هنا بيانات تجريبية على الجهاز بس،
   والإشعارات مش بتتبعت لحد — بتتسجل عشان تشوفي الشكل والكلام.
   والمكتبة هنا هي نفس مكتبة بادي بالحرف، مقروءة من ملفاتها، مش نسخة تانية. */
import { mountAskBuddy } from './ask-buddy-ui.js?v=10';
import { TOPICS } from './ask-buddy-engine.js';
import { refsFor } from './ask-buddy-refs.js';

const KEY = 'cc_admin_v1';
const CASES = [
  { key: 'spacing', label: 'فراغات' },
  { key: 'crowding', label: 'تزاحم' },
  { key: 'openbite', label: 'عضّة مفتوحة' },
  { key: 'protrusion', label: 'بروز' },
  { key: 'crossbite', label: 'عضّة معكوسة' }
];

const CARDS = [
  { id: 'change', text: 'النهاردة يوم تغيير القالب. البسي الجديد قبل ما تنامي، وقوليلنا إزاي حسّيتي.' },
  { id: 'wear', text: 'إزاي الإلينر معاكي؟ لو أقل من 22 ساعة، خديها واحدة واحدة النهاردة.' },
  { id: 'photo', text: 'ابعتيلنا صورة تقدّمك من نفس الزاوية اللي بدأتي بيها — بنشوف الفرق أحسن منك.' },
  { id: 'visit', text: 'فاكرة معاد المراجعة؟ لو محتاجة تغيّريه، قوليلنا قبلها بيوم.' },
  { id: 'care', text: 'اغسلي الإلينر بميّة فاترة وصابون سايل، وميّة سخنة لأ خالص.' }
];

const SEED = {
  patients: [
    {
      id: 'p1', name: 'سارة محمد', phone: '01000000001', months: 12, stage: 9, caseKey: 'crowding',
      notes: [
        { text: 'النهاردة يوم تغيير القالب. البسي الجديد قبل ما تنامي.', at: 'قبل يومين' },
        { text: 'ابعتيلنا صورة تقدّمك من نفس الزاوية.', at: 'قبل 5 أيام' },
        { text: 'فاكرة معاد المراجعة؟ لو محتاجة تغيّريه، قوليلنا.', at: 'قبل أسبوع' }
      ]
    },
    {
      id: 'p2', name: 'منة أحمد', phone: '01000000002', months: 18, stage: 22, caseKey: 'spacing',
      notes: [
        { text: 'اغسلي الإلينر بميّة فاترة وصابون سايل، وميّة سخنة لأ خالص.', at: 'قبل 3 أيام' }
      ]
    }
  ]
};

let state = load();
let view = 'list';
let openId = null;
let pickedCard = null;
let stageCase = 'crowding';

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.patients) && raw.patients.length) return raw;
  } catch (e) { /* ignore */ }
  return JSON.parse(JSON.stringify(SEED));
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
function stagesFor(months) { return Math.max(3, Math.round(Number(months) * 3)); }
function ar(n) { return String(n); }
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function caseLabel(k) { const c = CASES.find(x => x.key === k); return c ? c.label : 'تزاحم'; }

function build() {
  const v = document.getElementById('adminview');
  if (!v) return;
  v.innerHTML = '';

  const top = el('div', 'adm-top');
  top.appendChild(el('span', 'ttl', 'لوحة العيادة'));
  top.appendChild(el('span', 'tag', 'نسخة تجريبية'));
  const back = el('button', 'back', 'رجوع لواجهة المريضة');
  back.type = 'button';
  back.addEventListener('click', close);
  top.appendChild(back);
  v.appendChild(top);

  v.appendChild(el('p', 'adm-prev', 'دور العيادة هنا على الجهاز بس: دي معاينة، مفيش مصادقة حقيقية لسه. الصلاحية الحقيقية هتتقرر من السيرفر وقت إنشاء الحساب، بمطابقة الرقم مع قائمة موظفي العيادة.'));

  const tabs = el('div', 'adm-tabs');
  [['list', 'المرضى'], ['content', 'المحتوى'], ['buddy', 'بادي']].forEach(([k, label]) => {
    const on = (k === 'list' && (view === 'list' || view === 'patient'))
      || (k === 'content' && (view === 'content' || view === 'stages' || view === 'chars' || view === 'library'))
      || (k === 'buddy' && view === 'buddy');
    const b = el('button', 'adm-tab' + (on ? ' on' : ''), label);
    b.type = 'button';
    b.addEventListener('click', () => { view = k; openId = null; pickedCard = null; build(); v.scrollTop = 0; });
    tabs.appendChild(b);
  });
  v.appendChild(tabs);

  const body = el('div', 'adm-body');
  v.appendChild(body);

  if (view === 'patient' && openId) renderPatient(body, openId);
  else if (view === 'content') renderContent(body);
  else if (view === 'stages') renderStages(body);
  else if (view === 'chars') renderChars(body);
  else if (view === 'library') renderLibrary(body);
  else if (view === 'buddy') renderBuddyOnly(body);
  else renderHome(body);

  body.appendChild(el('p', 'adm-foot', 'بيانات تجريبية على الجهاز. مفيش رسالة بتوصل لمريضة حقيقية من هنا.'));
}

function navRow(title, sub, go) {
  const row = el('button', 'prow');
  row.type = 'button';
  row.appendChild(el('div', 'av', '‹'));
  const box = el('div');
  box.appendChild(el('div', 'nm', title));
  box.appendChild(el('div', 'meta', sub));
  row.appendChild(box);
  row.appendChild(el('span', 'chev', '›'));
  row.addEventListener('click', () => { view = go; openId = null; pickedCard = null; build(); document.getElementById('adminview').scrollTop = 0; });
  return row;
}

function renderHome(body) {
  body.appendChild(el('h2', 'adm-h', 'المرضى'));
  body.appendChild(el('p', 'adm-sub', 'دوسي على أي مريضة تشوفي مرحلتها وخطتها والإشعارات اللي وصلتها.'));
  const list = el('div', 'plist');
  state.patients.forEach(p => {
    const row = el('button', 'prow');
    row.type = 'button';
    row.appendChild(el('div', 'av', p.name.trim().charAt(0)));
    const box = el('div');
    box.appendChild(el('div', 'nm', p.name));
    const total = stagesFor(p.months);
    box.appendChild(el('div', 'meta', 'المرحلة ' + ar(p.stage) + ' من ' + ar(total) + ' · خطة ' + ar(p.months) + ' شهر · ' + ar(p.notes.length) + ' إشعار'));
    row.appendChild(box);
    row.appendChild(el('span', 'chev', '‹'));
    row.addEventListener('click', () => { view = 'patient'; openId = p.id; pickedCard = null; build(); document.getElementById('adminview').scrollTop = 0; });
    list.appendChild(row);
  });
  body.appendChild(list);

  body.appendChild(el('h2', 'adm-h', 'مراجعة المحتوى'));
  body.appendChild(el('p', 'adm-sub', 'كل حاجة زي ما المريضة هتشوفها، مفتوحة من غير قفل ولا تمويه.'));
  const nav = el('div', 'plist');
  nav.appendChild(navRow('المحتوى', 'كل المراحل · الشخصيات الخمسة · مكتبة بادي', 'content'));
  body.appendChild(nav);

  body.appendChild(el('h2', 'adm-h', 'اسألي بادي من ناحية العيادة'));
  body.appendChild(el('p', 'adm-sub', 'نفس بادي اللي المريضة بتشوفه — العيادة هتستخدمه زيها بالظبط.'));
  const bwrap = el('div', 'adm-card adm-buddy');
  body.appendChild(bwrap);
  mountAskBuddy(bwrap, { patient: { name: '', aligner: 1, total: 20 }, clinicWa: '20102844281' });
}

function renderContent(body) {
  body.appendChild(el('h2', 'adm-h', 'المحتوى'));
  body.appendChild(el('p', 'adm-sub', 'كل حاجة زي ما المريضة هتشوفها، مفتوحة من غير قفل ولا تمويه.'));
  const nav = el('div', 'plist');
  nav.appendChild(navRow('كل المراحل — 5 حالات', '54 مرحلة لكل حالة، مفتوحة كلها، والأربع سطور كاملة', 'stages'));
  nav.appendChild(navRow('الشخصيات الخمسة', 'كل شكل جنب بعضه، وبمراحل من الأول للآخر', 'chars'));
  nav.appendChild(navRow('مكتبة بادي', TOPICS.length + ' موضوع · نص الرد · المصدر اللي اتبنى عليه', 'library'));
  body.appendChild(nav);
}

function renderPatient(body, id) {
  const p = state.patients.find(x => x.id === id);
  if (!p) { view = 'list'; openId = null; build(); return; }
  const total = stagesFor(p.months);

  const head = el('div', 'adm-card');
  head.appendChild(el('h2', 'adm-h', p.name));
  const kv = (k, val) => { const r = el('div', 'adm-kv'); r.appendChild(el('span', '', k)); r.appendChild(el('span', '', val)); head.appendChild(r); };
  kv('المرحلة الحالية', ar(p.stage) + ' من ' + ar(total));
  kv('طول الخطة', ar(p.months) + ' شهر');
  kv('عدد المراحل', ar(total) + ' مرحلة');
  kv('الحالة', caseLabel(p.caseKey));
  kv('إشعارات وصلتها', ar(p.notes.length));
  body.appendChild(head);

  const plan = el('div', 'adm-card');
  plan.appendChild(el('h2', 'adm-h', 'تعديل الخطة'));
  plan.appendChild(el('p', 'adm-sub', 'طول الخطة هو اللي بيحدد عدد المراحل: 6 شهور = 18 مرحلة، 12 شهر = 36، 18 شهر = 54.'));
  plan.appendChild(el('label', 'adm-lbl', 'طول الخطة'));
  const sel = el('select', 'adm-sel');
  [6, 9, 12, 18, 24].forEach(m => {
    const o = el('option', '', ar(m) + ' شهر · ' + ar(stagesFor(m)) + ' مرحلة');
    o.value = String(m);
    if (Number(p.months) === m) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', () => {
    p.months = Number(sel.value);
    const t = stagesFor(p.months);
    if (p.stage > t) p.stage = t;
    save(); build();
    toast('اتغيّرت الخطة — ' + ar(p.months) + ' شهر و' + ar(t) + ' مرحلة');
  });
  plan.appendChild(sel);
  body.appendChild(plan);

  const notes = el('div', 'adm-card');
  notes.appendChild(el('h2', 'adm-h', 'الإشعارات اللي وصلتها'));
  if (!p.notes.length) notes.appendChild(el('p', 'adm-empty', 'لسه مفيش إشعارات.'));
  p.notes.slice().reverse().forEach(n => {
    const row = el('div', 'adm-note');
    row.appendChild(el('span', '', n.text));
    row.appendChild(el('span', 'when', n.at || ''));
    notes.appendChild(row);
  });
  body.appendChild(notes);

  const send = el('div', 'adm-card');
  send.appendChild(el('h2', 'adm-h', 'ابعتيلها إشعار'));
  send.appendChild(el('p', 'adm-sub', 'كروت جاهزة — دوسي على واحد، وبعدين ابعت. ده تسجيل في المعاينة بس، مفيش رسالة حقيقية بتطلع.'));
  const cards = el('div', 'adm-cards');
  CARDS.forEach(c => {
    const b = el('button', 'adm-card-pick' + (pickedCard === c.id ? ' on' : ''), c.text);
    b.type = 'button';
    b.addEventListener('click', () => { pickedCard = pickedCard === c.id ? null : c.id; build(); });
    cards.appendChild(b);
  });
  send.appendChild(cards);
  const go = el('button', 'adm-send', 'ابعت الإشعار (تجريبي)');
  go.type = 'button';
  go.disabled = !pickedCard;
  go.addEventListener('click', () => {
    const c = CARDS.find(x => x.id === pickedCard);
    if (!c) return;
    p.notes.push({ text: c.text, at: 'دلوقتي' });
    pickedCard = null;
    save(); build();
    toast('اتسجل الإشعار — معاينة، مفيش رسالة طلعت');
  });
  send.appendChild(go);
  body.appendChild(send);

  const back2 = el('button', 'adm-send', 'رجوع لقايمة المرضى');
  back2.type = 'button';
  back2.style.background = '#fff';
  back2.style.color = 'var(--blue)';
  back2.style.border = '1.5px solid var(--sky)';
  back2.style.marginTop = '10px';
  back2.addEventListener('click', () => { view = 'list'; openId = null; pickedCard = null; build(); document.getElementById('adminview').scrollTop = 0; });
  body.appendChild(back2);
}

/* ---- كل المراحل، مفتوحة، لكل الحالات ---- */
function renderStages(body) {
  body.appendChild(el('h2', 'adm-h', 'كل المراحل'));
  body.appendChild(el('p', 'adm-sub', 'مفيش قفل ولا تمويه هنا. اختاري الحالة، وكل مرحلة مكتوبة بأربع سطورها كاملة.'));

  const pick = el('div', 'adm-cases');
  CASES.forEach(c => {
    const b = el('button', 'adm-case' + (stageCase === c.key ? ' on' : ''), c.label);
    b.type = 'button';
    b.addEventListener('click', () => { stageCase = c.key; build(); document.getElementById('adminview').scrollTop = 0; });
    pick.appendChild(b);
  });
  body.appendChild(pick);

  const total = 54;
  const wrap = el('div', 'adm-stagelist');
  for (let i = 1; i <= total; i++) {
    const info = window.CC_STEP_INFO ? window.CC_STEP_INFO(stageCase, i) : null;
    const card = el('div', 'adm-stage');
    const h = el('div', 'adm-stage-h');
    h.appendChild(el('span', 'n', ar(i)));
    h.appendChild(el('span', 't', info && info.tag ? info.tag : '—'));
    card.appendChild(h);
    ['doing', 'feel', 'closing', 'calm'].forEach(k => {
      if (info && info[k]) card.appendChild(el('p', 'adm-line', info[k]));
    });
    wrap.appendChild(card);
  }
  body.appendChild(wrap);
}

/* ---- الشخصيات الخمسة جنب بعض ---- */
function renderChars(body) {
  body.appendChild(el('h2', 'adm-h', 'الشخصيات الخمسة'));
  body.appendChild(el('p', 'adm-sub', 'كل شكل في مرحلة مختلفة، عشان تشوفي الفرق بين الحالات من أول نظرة.'));
  const grid = el('div', 'adm-chars');
  CASES.forEach((c, idx) => {
    const box = el('div', 'adm-char');
    box.appendChild(el('div', 'adm-char-t', c.label));
    const row = el('div', 'adm-char-row');
    const stages = [1, 14 + idx * 4, 54];
    stages.forEach(st => {
      const cell = el('div', 'adm-char-cell');
      const svgHost = el('div', 'adm-char-svg');
      if (window.toothSvg) svgHost.innerHTML = window.toothSvg(c.key, st, 54);
      cell.appendChild(svgHost);
      cell.appendChild(el('div', 'adm-char-cap', 'مرحلة ' + ar(st)));
      row.appendChild(cell);
    });
    box.appendChild(row);
    grid.appendChild(box);
  });
  body.appendChild(grid);

  body.appendChild(el('h2', 'adm-h', 'كل شخصية في كل مرحلة'));
  body.appendChild(el('p', 'adm-sub', 'شريط كامل لكل حالة — 54 شكل من أول مرحلة لآخرها.'));
  CASES.forEach(c => {
    const box = el('div', 'adm-card');
    box.appendChild(el('div', 'adm-char-t', c.label));
    const strip = el('div', 'adm-strip');
    for (let i = 1; i <= 54; i++) {
      const cell = el('div', 'adm-strip-cell');
      if (window.toothSvg) cell.innerHTML = window.toothSvg(c.key, i, 54);
      cell.title = c.label + ' — ' + i;
      strip.appendChild(cell);
    }
    box.appendChild(strip);
    body.appendChild(box);
  });
}

/* ---- مكتبة بادي: نفس الملفات، مقروءة ---- */
const GROUPS = { redflags: 'حاجات لازم العيادة تشوفها', wear: 'اللبس والوقت', care: 'تنظيف وعناية', daily: 'اليوم بيومه', treatment: 'العلاج نفسه' };
function renderLibrary(body) {
  body.appendChild(el('h2', 'adm-h', 'مكتبة بادي'));
  body.appendChild(el('p', 'adm-sub', ar(TOPICS.length) + ' موضوع. ده نفس الملف اللي بادي بيجاوب منه — مش نسخة تانية، وأي تعديل فيه هو الرد اللي المريضة بتاخده.'));
  const full = el('a', 'adm-send', 'افتحي صفحة المراجعة الكاملة');
  full.href = 'library.html';
  full.style.display = 'block';
  full.style.textAlign = 'center';
  full.style.textDecoration = 'none';
  full.style.margin = '0 0 12px';
  body.appendChild(full);

  const order = ['redflags', 'wear', 'care', 'daily', 'treatment'];
  order.forEach(g => {
    const list = TOPICS.filter(t => (t.group || 'treatment') === g);
    if (!list.length) return;
    body.appendChild(el('h2', 'adm-h', GROUPS[g] || g));
    list.forEach(t => {
      const card = el('div', 'adm-card');
      const h = el('div', 'adm-stage-h');
      h.appendChild(el('span', 'n', t.id));
      h.appendChild(el('span', 't', t.title || ''));
      if (t.redFlag === true || t.redFlag === 'True' || t.redFlag === 'true') h.appendChild(el('span', 'adm-red', 'عيادة'));
      card.appendChild(h);

      const brief = t.brief || {};
      if (brief.say) { card.appendChild(el('div', 'adm-lbl', 'الوش — السطر اللي بتقراه')); card.appendChild(el('p', 'adm-line', brief.say)); }
      if (Array.isArray(brief.do) && brief.do.length) { card.appendChild(el('div', 'adm-lbl', 'النقطتين')); brief.do.forEach(x => card.appendChild(el('p', 'adm-line', '• ' + x))); }

      if (t.check && t.check.q) {
        card.appendChild(el('div', 'adm-lbl', 'السؤال الصغير'));
        card.appendChild(el('p', 'adm-line', t.check.q));
        const opts = Array.isArray(t.check.options) ? t.check.options : [];
        opts.forEach(o => {
          const txt = typeof o === 'string' ? o : (o.text || o.label || '');
          const right = typeof o === 'object' && (o.right || o.correct || o.ok);
          card.appendChild(el('p', 'adm-line' + (right ? ' adm-right' : ''), (right ? '✓ ' : '· ') + txt));
        });
      }

      const long = [];
      if (Array.isArray(t.facts)) t.facts.forEach(x => long.push(x));
      if (t.deeper) long.push('ليه بيحصل: ' + t.deeper);
      if (Array.isArray(t.do)) t.do.forEach(x => long.push('• ' + x));
      if (t.lesson) long.push('الدرس: ' + t.lesson);
      if (long.length) {
        card.appendChild(el('div', 'adm-lbl', 'الموضوع كامل — اللي ورا الزرار'));
        long.forEach(x => card.appendChild(el('p', 'adm-line', x)));
      }

      if (t.source) {
        card.appendChild(el('div', 'adm-lbl', 'المصدر'));
        const p = el('p', 'adm-line');
        const a = el('a', 'adm-src', t.sourceLabel || t.source);
        a.href = t.source; a.target = '_blank'; a.rel = 'noopener';
        p.appendChild(a);
        card.appendChild(p);
      }
      body.appendChild(card);
    });
  });
}

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast._h);
  toast._h = setTimeout(() => t.classList.remove('on'), 2600);
}


/* ---------- قفل لوحة العيادة ----------
   اللوحة للعيادة بس. القفل ده معاينة على الجهاز، مش مصادقة حقيقية:
   المصادقة الحقيقية بتتقرر على السيرفر لما يبقى موجود، بمطابقة الرقم مع قائمة
   موظفي العيادة. لحد ساعتها الرقم اللي بيفتح هنا هو رقم العيادة اللي في store.js. */
var CLINIC_UNLOCK_KEY = 'cc_clinic_unlock_v1';
var CLINIC_UNLOCK_PHONES = ['201099349944'];
function clinicDigits(v) {
  var d = String(v || '').replace(/[\u0660-\u0669]/g, function (c) { return String('0123456789'['\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(c)]); }).replace(/[^0-9]/g, '');
  if (d.indexOf('00') === 0) d = d.slice(2);
  if (d.length === 11 && d.charAt(0) === '0') d = '20' + d.slice(1);
  else if (d.length === 10 && d.charAt(0) === '1') d = '20' + d;
  return d;
}
function clinicUnlocked() {
  try { if (localStorage.getItem(CLINIC_UNLOCK_KEY) === '1') return true; } catch (e) {}
  try { var S = window.CCStore; if (S && S.isClinic && S.isClinic()) return true; } catch (e) {}
  return false;
}
function renderLock(host) {
  host.hidden = false;
  document.body.style.overflow = 'hidden';
  host.innerHTML = '';
  var wrap = el('div', 'adm-lock');
  wrap.appendChild(el('h2', 'adm-lock-h', 'لوحة العيادة'));
  wrap.appendChild(el('p', 'adm-lock-p', 'الصفحة دي للعيادة بس. اكتبي رقم موبايل العيادة مرة واحدة، والجهاز ده هيفضل فاتح بعد كده.'));
  var input = document.createElement('input');
  input.className = 'adm-lock-in';
  input.type = 'tel';
  input.inputMode = 'tel';
  input.placeholder = '01xxxxxxxxx';
  input.setAttribute('aria-label', 'رقم موبايل العيادة');
  wrap.appendChild(input);
  var btn = el('button', 'adm-lock-go', 'افتحي اللوحة');
  btn.type = 'button';
  wrap.appendChild(btn);
  var err = el('p', 'adm-lock-err', 'الرقم ده مش رقم عيادة.');
  err.hidden = true;
  wrap.appendChild(err);
  var back = el('a', 'adm-lock-back', 'رجوع لواجهة المريضة');
  back.href = 'index.html';
  wrap.appendChild(back);
  host.appendChild(wrap);
  function go() {
    if (CLINIC_UNLOCK_PHONES.indexOf(clinicDigits(input.value)) >= 0) {
      try { localStorage.setItem(CLINIC_UNLOCK_KEY, '1'); } catch (e) {}
      open();
      return;
    }
    err.hidden = false;
    input.focus();
  }
  btn.addEventListener('click', go);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  setTimeout(function () { input.focus(); }, 120);
}

function open() {
  const v = document.getElementById('adminview');
  if (!v) return;
  if (!clinicUnlocked()) { renderLock(v); return; }
  view = 'list'; openId = null; pickedCard = null;
  v.hidden = false;
  document.body.style.overflow = 'hidden';
  build();
  v.scrollTop = 0;
}
function close() {
  if (!document.getElementById('onboard')) { location.href = 'index.html'; return; }
  const v = document.getElementById('adminview');
  if (!v) return;
  v.hidden = true;
  document.body.style.overflow = '';
}

function renderBuddyOnly(body) {
  body.appendChild(el('h2', 'adm-h', 'اسألي بادي'));
  body.appendChild(el('p', 'adm-sub', 'نفس بادي اللي المريضة بتشوفه، من ناحية العيادة.'));
  const wrap = el('div', 'adm-card adm-buddy');
  body.appendChild(wrap);
  mountAskBuddy(wrap, { patient: { name: '', aligner: 1, total: 20 }, clinicWa: '20102844281' });
}

window.ccAdminOpen = function (v) {
  const host0 = document.getElementById('adminview');
  if (host0 && !clinicUnlocked()) { renderLock(host0); return; }
  view = v || 'stages';
  openId = null; pickedCard = null;
  const host = document.getElementById('adminview');
  if (!host) return;
  host.hidden = false;
  document.body.style.overflow = 'hidden';
  build();
  host.scrollTop = 0;
};

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('adminopen');
  if (btn) btn.addEventListener('click', open);
  const v = document.getElementById('adminview');
  if (v) v.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
});
