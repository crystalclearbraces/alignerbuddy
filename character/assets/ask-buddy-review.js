// عرض المكتبة للقراءة — نفس ملف المكتبة اللي التطبيق بيجاوب منه، مفيش نسخة تانية.
import { TOPICS } from './ask-buddy-library.js';
import { refsFor } from './ask-buddy-refs.js';

const SECTIONS = [
    ['redflags', 'حاجات لازم تتكلمي مع العيادة عليها'],
    ['wear', 'ساعات اللبس والتغيير'],
    ['care', 'التنضيف ولون الألينر'],
    ['daily', 'الحياة اليومية'],
    ['treatment', 'العلاج والمتابعة']
];

function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
}

function label(text) { return el('div', 'lib-label', text); }

export function mountLibraryReview(root) {
    root.setAttribute('dir', 'rtl');
    const head = el('header', 'lib-head');
    head.appendChild(el('h1', null, 'مكتبة بادي — كل اللي بيجاوب منه'));
    head.appendChild(el('p', 'lib-sub', TOPICS.length + ' موضوع. دي نفس المكتبة اللي التطبيق بيقرا منها، مفيش نسخة تانية؛ أي تعديل هنا هو اللي المريضة بتشوفه.'));
    head.appendChild(el('p', 'lib-sub', 'كل موضوع: السطر اللي بيظهر في الرد، الشرح الكامل اللي تحت «الموضوع كامل»، سؤال صغير، الاقتراحات اللي بتظهر تحته، والمصدر.'));
    root.appendChild(head);

    // فهرس
    const toc = el('nav', 'lib-toc');
    SECTIONS.forEach(([g, name]) => {
        const items = TOPICS.filter(t => t.group === g);
        if (!items.length) return;
        const box = el('div', 'lib-toc-group');
        box.appendChild(el('div', 'lib-toc-title', name + ' (' + items.length + ')'));
        items.forEach(t => {
            const a = el('a', 'lib-toc-link', t.title);
            a.href = '#' + t.id;
            box.appendChild(a);
        });
        toc.appendChild(box);
    });
    root.appendChild(toc);

    let n = 0;
    SECTIONS.forEach(([g, name]) => {
        const items = TOPICS.filter(t => t.group === g);
        if (!items.length) return;
        const sec = el('section', 'lib-section');
        const h = el('h2', 'lib-h2', name);
        sec.appendChild(h);

        items.forEach(t => {
            n += 1;
            const card = el('article', 'lib-card');
            card.id = t.id;

            const top = el('div', 'lib-card-top');
            top.appendChild(el('span', 'lib-num', String(n)));
            top.appendChild(el('h3', 'lib-h3', t.title));
            if (t.redFlag) top.appendChild(el('span', 'lib-flag', 'بتوجّه للعيادة'));
            card.appendChild(top);

            // اللي بيظهر في الرد
            const face = el('div', 'lib-block');
            face.appendChild(label('اللي بيظهر في الرد'));
            face.appendChild(el('p', 'lib-say', (t.brief && t.brief.say) || (t.facts && t.facts[0]) || ''));
            const steps = (t.brief && t.brief.do) || (t.do || []).slice(0, 2);
            if (steps.length) {
                const ul = el('ul', 'lib-ul');
                steps.forEach(x => ul.appendChild(el('li', null, x)));
                face.appendChild(ul);
            }
            card.appendChild(face);

            // السؤال
            if (t.check) {
                const q = el('div', 'lib-block');
                q.appendChild(label('سؤال صغير'));
                q.appendChild(el('p', 'lib-q', t.check.q));
                const ul = el('ul', 'lib-ul lib-opts');
                (t.check.options || []).forEach(o => {
                    const li = el('li', null, o.t);
                    if (o.ok) li.classList.add('is-ok');
                    ul.appendChild(li);
                });
                q.appendChild(ul);
                card.appendChild(q);
            }

            // الشرح الكامل
            const full = el('div', 'lib-block lib-full');
            full.appendChild(label('الشرح الكامل (ورا «الموضوع كامل»)'));
            (t.facts || []).forEach(f => full.appendChild(el('p', 'lib-p', f)));
            if (t.deeper) {
                full.appendChild(el('p', 'lib-mini', 'ليه بيحصل'));
                full.appendChild(el('p', 'lib-p', t.deeper));
            }
            if (t.do && t.do.length) {
                full.appendChild(el('p', 'lib-mini', 'تعملي إيه'));
                const ul = el('ul', 'lib-ul');
                t.do.forEach(x => ul.appendChild(el('li', null, x)));
                full.appendChild(ul);
            }
            if (t.lesson) {
                full.appendChild(el('p', 'lib-mini', 'درس صغير'));
                full.appendChild(el('p', 'lib-p', t.lesson));
            }
            card.appendChild(full);

            // العيادة
            if (t.redFlag) {
                const c = el('div', 'lib-block lib-clinic');
                c.appendChild(label('سطر العيادة'));
                c.appendChild(el('p', 'lib-p', 'الحالة دي محتاجة العيادة تبص عليها — أنا مساعد مش دكتور.'));
                c.appendChild(el('p', 'lib-mini', 'الزرين: واتساب العيادة · اتصال'));
                card.appendChild(c);
            }

            // الاقتراحات
            const nextTitles = (t.nextIds || []).map(id => (TOPICS.find(x => x.id === id) || {}).title).filter(Boolean);
            if (nextTitles.length) {
                const s = el('div', 'lib-block');
                s.appendChild(label('الاقتراحات اللي بتظهر تحته'));
                const row = el('div', 'lib-chips');
                nextTitles.forEach(x => row.appendChild(el('span', 'lib-chip', x)));
                s.appendChild(row);
                card.appendChild(s);
            }

            // المصدر
            const src = el('div', 'lib-block lib-src');
            src.appendChild(label('المصدر'));
            const a = el('a', 'lib-link', t.sourceLabel || '');
            a.href = t.source || '#';
            a.target = '_blank';
            a.rel = 'noreferrer';
            src.appendChild(a);
            const refs = refsFor(t.id);
            if (refs.length) {
                refs.forEach(r => {
                    const ra = el('a', 'lib-link lib-link-sm', r.title + (r.year ? ' — ' + r.year : ''));
                    ra.href = r.url;
                    ra.target = '_blank';
                    ra.rel = 'noreferrer';
                    src.appendChild(ra);
                });
            } else {
                src.appendChild(el('p', 'lib-mini', 'مفيش بحث منشور اتأكدنا منه للموضوع ده. المرجع هو مقال العيادة.'));
            }
            card.appendChild(src);

            sec.appendChild(card);
        });
        root.appendChild(sec);
    });

    const foot = el('footer', 'lib-foot');
    foot.appendChild(el('p', 'lib-sub', 'المكتبة: ask-buddy-library.js — نفس الملف اللي ask-buddy-engine.js بيقرا منه.'));
    root.appendChild(foot);
}
