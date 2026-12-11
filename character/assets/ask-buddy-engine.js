// Ask Buddy engine — كريستال كلير
// Deterministic, offline, no API. Every answer is written from the clinic's own articles.
// أول جملة بس، عشان وش الكارت يفضل سطر واحد.
function firstSentence(x) {
  const s0 = String(x || '').trim();
  if (!s0) return '';
  const i = s0.indexOf('. ');
  return i === -1 ? s0 : s0.slice(0, i + 1);
}

import { TOPICS } from './ask-buddy-library.js?v=8';
export { TOPICS };

// كل موضوع ليه جيرانه، عشان الاقتراحات تحت المحادثة تبقى أسئلة ليها علاقة بالسؤال اللي اتجاوب.
for (const t of TOPICS) {
  const pool = TOPICS.filter(x => x.id !== t.id && x.group === t.group);
  const overlap = (a, b) => {
    const A = new Set((a || []).map(norm));
    let n = 0;
    for (const k of (b || [])) if (A.has(norm(k))) n += 1;
    return n;
  };
  pool.sort((a, b) => {
    const sa = (a.sourceLabel === t.sourceLabel ? 3 : 0) + overlap(a.kw, t.kw);
    const sb = (b.sourceLabel === t.sourceLabel ? 3 : 0) + overlap(b.kw, t.kw);
    return sb - sa;
  });
  t.nextIds = pool.slice(0, 3).map(x => x.id);
}

export function norm(s) {
  s = (s === undefined || s === null) ? '' : String(s).toLowerCase();
  s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
  s = s.replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A');
  s = s.replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648');
  s = s.replace(/[^\p{L}\p{N}\s]/gu, ' ');
  return s.replace(/\s+/g, ' ').trim();
}

// كل كلمة مفتاحية بتاخد وزن بطولها، والكلمة النادرة (اللي في موضوع واحد) بتغلب الكلمة العامة.
const KW_FREQ = {};
for (const t of TOPICS) {
  for (const k of t.kw) {
    const nk = norm(k);
    if (nk) KW_FREQ[nk] = (KW_FREQ[nk] || 0) + 1;
  }
}

function scoreTopic(qn, topic) {
  let s = 0;
  let hits = 0;
  let rare = 0;
  for (const k of topic.kw) {
    const nk = norm(k);
    if (!nk) continue;
    if (qn.indexOf(nk) !== -1) {
      s += nk.length;
      hits += 1;
      rare += 1 / (KW_FREQ[nk] || 1);
    }
  }
  return { s, hits, rare };
}

export function handoverText(ctx, question) {
  const lines = ['سؤال من تطبيق كريستال كلير'];
  if (ctx && ctx.name) lines.push('الاسم: ' + ctx.name);
  if (ctx && ctx.aligner) lines.push('الاينر: ' + ctx.aligner + (ctx.total ? ' من ' + ctx.total : ''));
  lines.push('السؤال: ' + question);
  return lines.join('\n');
}

export function ask(question, ctx, history) {
  const qn = ' ' + norm(question) + ' ';
  const scored = TOPICS
    .map(t => { const r = scoreTopic(qn, t); return { t, s: r.s, hits: r.hits, rare: r.rare }; })
    .filter(x => x.s > 0)
    .sort((a, b) => (b.s - a.s) || (b.hits - a.hits) || (b.rare - a.rare));
  const best = scored[0];
  if (!best || best.s < 3) {
    return {
      ok: false, kind: 'unknown',
      message: 'السؤال ده لسه مش في مكتبتي، ومش هخمّن عشان متضيعيش وقت.',
      suggestions: TOPICS.slice(0, 6).map(t => t.title),
      handover: handoverText(ctx || {}, question)
    };
  }
  const t = best.t;
  let followUp = null;
  const prev = (history || []).find(h => h && h.id === t.id && Number(h.daysAgo) >= 2);
  if (prev) followUp = 'سألتيني عن «' + t.title + '» قبل ' + Number(prev.daysAgo) + ' يوم. خف ولا لسه زي ما هو؟';
  return {
    ok: true, id: t.id, title: t.title,
    what: t.facts[0] || '', more: t.facts.slice(1),
    say: (t.brief && t.brief.say) || firstSentence(t.facts[0]),
    shortDo: (t.brief && t.brief.do) ? t.brief.do.slice(0, 2) : (t.do || []).slice(0, 2),
    why: t.deeper || '', todo: t.do || [],
    check: { q: t.check.q, options: t.check.options.map(o => ({ t: o.t, ok: !!o.ok, why: o.why || '' })) },
    lesson: { title: t.title, body: t.lesson || '' },
    source: { label: t.sourceLabel, url: t.source },
    needsDoctor: !!t.redFlag,
    nextTitles: (t.nextIds || []).map(id => (TOPICS.find(x => x.id === id) || {}).title).filter(Boolean),
    followUp, handover: handoverText(ctx || {}, question),
    alt: scored.slice(1, 3).map(x => x.t.title)
  };
}
