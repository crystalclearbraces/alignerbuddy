// Ask Buddy — واجهة المحادثة (ES module, no dependencies)
// الاستخدام:  <script type="module" src="ask-buddy-ui.js"></script>
//             import { mountAskBuddy } from './ask-buddy-ui.js';
//             mountAskBuddy(document.getElementById('buddy'), { patient: {name, aligner, total}, clinicWa: '20102844281' });
import { ask, TOPICS } from './ask-buddy-engine.js?v=8';
import { refsFor, noteFor } from './ask-buddy-refs.js?v=8';

const CHIPS = [
    'الاينر الجديد بيوجعني',
    'كام ساعة ألبسه في اليوم؟',
    'لثتي بتنزف',
    'الاينر اتكسر',
    'مش شايفة نتيجة وزهقت'
];

function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
}

function waLink(number, text) {
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
}

export function mountAskBuddy(root, options) {
    const opts = options || {};
    const patient = opts.patient || {};
    const clinicWa = opts.clinicWa || '20102844281';
    const history = (opts.history || []).slice();
    const due = history.find(h => h && Number(h.daysAgo) >= 2);

    root.classList.add('buddy-app');
    root.setAttribute('dir', 'rtl');

    const chat = el('div', 'buddy-chat');
    const chips = el('div', 'buddy-chips');
    const form = el('form', 'buddy-input');
    const input = el('textarea');
    input.setAttribute('rows', '1');
    input.setAttribute('placeholder', 'اكتبي سؤالك هنا');
    input.setAttribute('aria-label', 'سؤالك');
    input.setAttribute('enterkeyhint', 'send');
    /* الصندوق بيكبر مع الكلام، لحد ٥ سطور، وبعدها بيتسكرول */
    function grow() {
        try {
            input.style.height = 'auto';
            const cs = getComputedStyle(input);
            const cap = parseFloat(cs.maxHeight) || 150;
            const floor = parseFloat(cs.minHeight) || 0;
            input.style.height = Math.max(floor, Math.min(input.scrollHeight, cap)) + 'px';
            /* بنثبت السكرول على أول السطر، عشان ميبقاش في نص سطر مقطوع فوق عند الحد */
            const lh = parseFloat(getComputedStyle(input).lineHeight) || 0;
            if (lh > 0 && input.scrollHeight > input.clientHeight + 1) {
                input.scrollTop = Math.floor(input.scrollTop / lh) * lh;
            }
        } catch (e) { }
    }
    input.addEventListener('input', grow);
    /* Enter يبعت زي الأول، وShift+Enter ينزّل سطر جديد */
    input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            try { form.requestSubmit(); } catch (err) { sendBtn.click(); }
        }
    });
    /* الشكل (الحدود والزوايا والقَص) على الغلاف، والنص جواه.
       كده أي حاجة تعدي حد الغلاف بتتقص عليه فعلاً، ومفيش نص بيطلع بره الشكل. */
    const field = el('div', 'buddy-field');
    field.appendChild(input);
    const sendBtn = el('button', 'buddy-send', 'ابعتي');
    sendBtn.type = 'submit';
    form.appendChild(field);
    form.appendChild(sendBtn);

    root.appendChild(chat);
    root.appendChild(form);
    root.appendChild(chips);

    if (opts.demo !== false) {
        const demoRow = el('div', 'buddy-demo');
        demoRow.appendChild(el('span', null, 'ديمو: '));
        const demoBtn = el('button', null, 'شوفي بادي بعد يومين');
        demoBtn.type = 'button';
        demoBtn.addEventListener('click', () => simulateDays(2));
        demoRow.appendChild(demoBtn);
        root.appendChild(demoRow);
    }

    const hello = el('div', 'buddy-hello');
    hello.appendChild(el('p', null, 'أهلاً' + (patient.name ? ' ' + patient.name : '') + '، أنا بادي. أنا مش دكتور، أنا بشرح وأسأل. اسأليني أي حاجة عن الاينر.'));
    chat.appendChild(hello);

    // لو المريضة سألت عن حاجة قبل يومين، بادي يفتح الكلام بسؤال عنها
    if (due) {
        const dueTopic = TOPICS.find(t => t.id === due.id);
        if (dueTopic) {
            const row = el('div', 'buddy-row is-bot');
            const card = el('div', 'buddy-card buddy-follow');
            card.appendChild(el('div', 'buddy-card-title', 'بادي افتكر سؤالك'));
            card.appendChild(el('p', null, 'سألتيني عن «' + dueTopic.title + '» قبل ' + Number(due.daysAgo) + ' يوم. خف ولا لسه زي ما هو؟'));
            row.appendChild(card);
            chat.appendChild(row);
        }
    }

    function bubble(text) {
        const row = el('div', 'buddy-row is-me');
        row.appendChild(el('div', 'buddy-bubble', text));
        chat.appendChild(row);
    }

    function part(parent, label, text) {
        const p = el('div', 'buddy-part');
        p.appendChild(el('span', 'buddy-label', label));
        p.appendChild(el('p', null, text));
        parent.appendChild(p);
        return p;
    }

    function listPart(parent, label, items) {
        const p = el('div', 'buddy-part');
        p.appendChild(el('span', 'buddy-label', label));
        const ul = el('ul');
        items.forEach(t => ul.appendChild(el('li', null, t)));
        p.appendChild(ul);
        parent.appendChild(p);
    }

    // سطر واحد للعيادة، مش شات: الحالات اللي محتاجة عين تبص.
    function escalation(reply, isQuestion) {
        const box = el('div', 'buddy-doc');
        box.appendChild(el('p', null, isQuestion
            ? 'لو السؤال ده عن حاجة في بقّك، العيادة تبص عليها — أنا مساعد مش دكتور.'
            : 'الحالة دي محتاجة العيادة تبص عليها — أنا مساعد مش دكتور.'));
        const wa = el('a', 'buddy-wa', 'واتساب العيادة');
        wa.href = waLink(clinicWa, reply && reply.handover ? reply.handover : 'سؤال من تطبيق كريستال كلير');
        wa.target = '_blank';
        wa.rel = 'noreferrer';
        box.appendChild(wa);
        const tel = el('a', 'buddy-wa buddy-call', 'اتصال');
        tel.href = 'tel:+' + clinicWa;
        box.appendChild(tel);
        return box;
    }

    function answerCard(reply) {
        const row = el('div', 'buddy-row is-bot');
        const card = el('div', 'buddy-card');
        card.appendChild(el('div', 'buddy-card-title', reply.title));

        // وش الكارت: سطر واحد للحالة، وبالكتير سطرين للخطوات، وبعدين سؤال صغير.
        card.appendChild(el('p', 'buddy-say', reply.say || reply.what));
        const steps = (reply.shortDo || reply.todo || []).slice(0, 2);
        if (steps.length) {
            const ul = el('ul', 'buddy-do');
            steps.forEach(t => ul.appendChild(el('li', null, t)));
            card.appendChild(ul);
        }

        const lessonBox = el('div', 'buddy-lesson');
        lessonBox.style.display = 'none';
        lessonBox.appendChild(el('span', 'buddy-label', 'درس صغير'));
        lessonBox.appendChild(el('p', null, reply.lesson.body));
        card.appendChild(lessonBox);

        const check = el('div', 'buddy-check');
        check.appendChild(el('span', 'buddy-label', 'سؤال صغير'));
        check.appendChild(el('p', 'buddy-q', reply.check.q));
        const opts = el('div', 'buddy-opts');
        const fb = el('p', 'buddy-fb');
        fb.style.display = 'none';
        reply.check.options.forEach(o => {
            const b = el('button', 'buddy-opt', o.t);
            b.type = 'button';
            b.addEventListener('click', () => {
                Array.from(opts.children).forEach(c => c.classList.remove('is-right', 'is-wrong'));
                b.classList.add(o.ok ? 'is-right' : 'is-wrong');
                fb.textContent = o.why;
                fb.className = 'buddy-fb ' + (o.ok ? 'is-right' : 'is-wrong');
                fb.style.display = 'block';
            });
            opts.appendChild(b);
        });
        check.appendChild(opts);
        check.appendChild(fb);
        card.appendChild(check);

        const foot = el('div', 'buddy-foot');
        const det = el('button', 'buddy-more', 'الموضوع كامل');
        det.type = 'button';
        det.addEventListener('click', () => detailPanel(reply.id));
        foot.appendChild(det);
        const more = el('button', 'buddy-more', 'ليه؟ كمّلي');
        more.type = 'button';
        more.addEventListener('click', () => {
            lessonBox.style.display = 'block';
            more.style.display = 'none';
        });
        foot.appendChild(more);
        card.appendChild(foot);

        if (reply.needsDoctor) card.appendChild(escalation(reply));
        if (reply.nextTitles && reply.nextTitles.length) setChips(reply.nextTitles);

        row.appendChild(card);
        chat.appendChild(row);
    }

    function unknownCard(reply) {
        const row = el('div', 'buddy-row is-bot');
        const card = el('div', 'buddy-card');
        card.appendChild(el('div', 'buddy-card-title', 'مش متأكد إني فهمت قصدك'));
        card.appendChild(el('p', null, reply.message));
        const opts = el('div', 'buddy-opts');
        reply.suggestions.slice(0, 4).forEach(s => {
            const b = el('button', 'buddy-opt', s);
            b.type = 'button';
            b.addEventListener('click', () => send(s));
            opts.appendChild(b);
        });
        card.appendChild(opts);
        card.appendChild(escalation(reply, true));
        row.appendChild(card);
        chat.appendChild(row);
    }

    function followUpCard(text) {
        const row = el('div', 'buddy-row is-bot');
        const card = el('div', 'buddy-card buddy-follow');
        card.appendChild(el('div', 'buddy-card-title', 'بادي افتكر سؤالك'));
        card.appendChild(el('p', null, text));
        row.appendChild(card);
        chat.appendChild(row);
    }

    function send(text) {
        const q = (text || '').trim();
        if (!q) return;
        bubble(q);
        const reply = ask(q, patient, history);
        if (reply.ok) {
            history.unshift({ id: reply.id, daysAgo: 0 });
            answerCard(reply);
        } else {
            unknownCard(reply);
        }
        input.value = '';
        try {
            input.style.height = '';
        } catch (e) { }
        if (chat && chat.scrollTo) chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
    }

    function simulateDays(days) {
        const d = days || 2;
        const last = history[0];
        const t = last && TOPICS.find(x => x.id === last.id);
        if (!t) return null;
        followUpCard('سألتيني عن «' + t.title + '» قبل ' + d + ' يوم. خف ولا لسه زي ما هو؟');
        return t.id;
    }

    function setChips(list) {
        chips.textContent = '';
        const items = (list && list.length) ? list : CHIPS;
        items.slice(0, 4).forEach(c => {
            const b = el('button', 'buddy-chip', c);
            b.type = 'button';
            b.addEventListener('click', () => send(c));
            chips.appendChild(b);
        });
    }
    setChips(CHIPS.slice(0, 4));

    form.addEventListener('submit', e => {
        e.preventDefault();
        send(input.value);
    });

    // ===== المواضيع + شات الدكتور =====
    const tools = el('div', 'buddy-tools');
    const topicsBtn = el('button', 'buddy-tool', 'المواضيع (' + TOPICS.length + ')');
    topicsBtn.type = 'button';
    tools.appendChild(topicsBtn);
    root.insertBefore(tools, chat);

    const overlay = el('div', 'buddy-overlay');
    const sheet = el('div', 'buddy-sheet');
    overlay.appendChild(sheet);
    overlay.style.display = 'none';
    root.appendChild(overlay);

    function openSheet() { overlay.style.display = 'block'; }
    function closeSheet() { overlay.style.display = 'none'; sheet.textContent = ''; }
    overlay.addEventListener('click', e => { if (e.target === overlay) closeSheet(); });

    function sheetHead(title) {
        const h = el('div', 'buddy-sheet-head');
        h.appendChild(el('div', 'buddy-sheet-title', title));
        const x = el('button', 'buddy-close', '\u00d7');
        x.type = 'button';
        x.setAttribute('aria-label', 'إغلاق');
        x.addEventListener('click', closeSheet);
        h.appendChild(x);
        sheet.appendChild(h);
    }

    function sheetSection(label, text) {
        if (!text) return;
        const s = el('div', 'buddy-part');
        s.appendChild(el('span', 'buddy-label', label));
        s.appendChild(el('p', null, text));
        sheet.appendChild(s);
    }

    function sheetList(label, items) {
        if (!items || !items.length) return;
        const s = el('div', 'buddy-part');
        s.appendChild(el('span', 'buddy-label', label));
        const ul = el('ul');
        items.forEach(t => ul.appendChild(el('li', null, t)));
        s.appendChild(ul);
        sheet.appendChild(s);
    }

    function refTitle(r) {
        return r.title + (r.year ? ' — ' + r.year : '');
    }

    function researchBlock(id) {
        const refs = refsFor(id);
        const box = el('div', 'buddy-research');
        const onlyProtocol = refs.length && refs.every(r => r.kind === 'protocol');
        box.appendChild(el('span', 'buddy-label', onlyProtocol ? 'مصدر البروتوكول' : 'أبحاث تقرايها'));
        if (!refs.length) {
            const note = noteFor(id);
            if (note) {
                box.appendChild(el('p', 'buddy-note', note));
            } else {
                box.appendChild(el('p', 'buddy-note', 'الموضوع ده مالوش بحث منشور اتأكدنا منه. المرجع هو مقال العيادة اللي تحت.'));
            }
            sheet.appendChild(box);
            return;
        }
        if (!onlyProtocol) box.appendChild(el('p', 'buddy-note', 'دي أبحاث منشورة بتتكلم عن الموضوع بشكل عام، مش تشخيص لحالتك.'));
        refs.forEach(r => {
            const a = el('a', 'buddy-ref', refTitle(r));
            a.href = r.url;
            a.target = '_blank';
            a.rel = 'noreferrer';
            box.appendChild(a);
            box.appendChild(el('p', 'buddy-refclaim', r.claim));
        });
        sheet.appendChild(box);
    }

    function detailPanel(id) {
        const t = TOPICS.find(x => x.id === id);
        if (!t) return;
        sheet.textContent = '';
        sheetHead(t.title);
        sheetSection('اللي بيحصل', t.facts && t.facts[0]);
        sheetList('كمان', (t.facts || []).slice(1));
        sheetSection('ليه بيحصل', t.deeper);
        sheetList('تعملي إيه', t.do);
        sheetSection('درس صغير', t.lesson);
        researchBlock(id);

        const src = el('a', 'buddy-src', 'المقال الكامل: ' + t.sourceLabel);
        src.href = t.source;
        src.target = '_blank';
        src.rel = 'noreferrer';
        sheet.appendChild(src);

        if (t.redFlag) sheet.appendChild(escalation({ handover: 'سؤال من تطبيق كريستال كلير: ' + t.title }));

        const rel = TOPICS.filter(x => x.id !== id && x.sourceLabel === t.sourceLabel).slice(0, 3);
        if (rel.length) {
            const s = el('div', 'buddy-part');
            s.appendChild(el('span', 'buddy-label', 'مواضيع قريبة'));
            const row = el('div', 'buddy-opts');
            rel.forEach(x => {
                const b = el('button', 'buddy-opt', x.title);
                b.type = 'button';
                b.addEventListener('click', () => detailPanel(x.id));
                row.appendChild(b);
            });
            s.appendChild(row);
            sheet.appendChild(s);
        }
        openSheet();
    }

    function topicList() {
        sheet.textContent = '';
        sheetHead('كل المواضيع');
        const groups = {};
        TOPICS.forEach(t => { (groups[t.sourceLabel] = groups[t.sourceLabel] || []).push(t); });
        Object.keys(groups).forEach(label => {
            const s = el('div', 'buddy-part');
            s.appendChild(el('span', 'buddy-label', label));
            const row = el('div', 'buddy-opts');
            groups[label].forEach(t => {
                const b = el('button', 'buddy-opt', t.title);
                b.type = 'button';
                b.addEventListener('click', () => detailPanel(t.id));
                row.appendChild(b);
            });
            s.appendChild(row);
            sheet.appendChild(s);
        });
        openSheet();
    }

    topicsBtn.addEventListener('click', topicList);

    return {
        ask: send,
        topics: TOPICS,
        history,
        // لتجربة الذاكرة في الديمو فقط: بترجّع الأسئلة القديمة كأنها من يومين
        simulateDays,
        openTopic: detailPanel,
        openTopics: topicList,
    };
}
