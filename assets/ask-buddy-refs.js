// Ask Buddy — طبقة المصادر الخارجية
// كل مصدر هنا اتفتح واتقرا، والـ claim مكتوب بالكلام اللي المصدر بيقوله فعلًا.
// لو topic مش موجود هنا، معناها لسه مفيش مصدر خارجي اتأكدنا منه، وساعتها بنعرض مقال العيادة بس.
export const REFS = {
  // توصية جهة مختصة بالبروتوكول (مش دراسة)
  'wear-hours': [{
    kind: 'protocol',
    title: 'Clear Aligners — American Association of Orthodontists',
    year: null,
    url: 'https://aaoinfo.org/treatments/aligners/',
    claim: 'الجمعية الأمريكية لتقويم الأسنان بتقول إن الاينر بيتلبس على الأقل ٢٢ ساعة في اليوم، وبيتغير كل أسبوع. دي توصية الجمعية للبروتوكول، مش نتيجة دراسة.'
  }],
  'pressure-new': [{
    title: 'Analysis of pain level in cases treated with Invisalign aligner: comparison with fixed edgewise appliance therapy',
    year: 2014,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4240829/',
    claim: 'ألم التقويم الشفاف أقل من التقويم الثابت، والفرق بيبان في أول أيام بعد تركيب أو تغيير الاينر.'
  }],
  'early-change': [{
    title: 'Efficacy of clear aligner wear protocols in orthodontic tooth movement — a systematic review',
    year: 2024,
    url: 'https://academic.oup.com/ejo/article/46/3/cjae020/7658609',
    claim: 'مراجعة منهجية قارنت تغيير الاينر كل ٧ و١٠ أيام مع الـ١٤ يوم: مفيش فرق واضح في حركة الأسنان في أغلب الحالات، وبعض الحركات المعقدة كانت أحسن مع الـ١٤ يوم.'
  }],
  'late-change': [{
    title: 'Efficacy of clear aligner wear protocols in orthodontic tooth movement — a systematic review',
    year: 2024,
    url: 'https://academic.oup.com/ejo/article/46/3/cjae020/7658609',
    claim: 'نفس المراجعة: مدة التغيير (٧ / ١٠ / ١٤ يوم) مش بتفرق في النتيجة، والأهم إن الخطة تمشي زي ما الدكتور محددها.'
  }],
  'cleaning': [{
    title: 'Cleaning and Disinfection Protocols for Clear Orthodontic Aligners: A Systematic Review',
    year: 2022,
    url: 'https://www.mdpi.com/2227-9032/10/2/340',
    claim: 'المراجعة المنهجية لقت إن أنضف طريقة هي خطوتين مع بعض: تنظيف ميكانيكي (فرشاة) + محلول كيميائي، مش طريقة واحدة بس.'
  }],
  'retainer': [{
    title: 'What is the best method for maintaining the correct position of teeth after orthodontic treatment? (Cochrane)',
    year: 2023,
    url: 'https://www.cochrane.org/evidence/CD002283_what-best-method-maintaining-correct-position-teeth-after-orthodontic-treatment',
    claim: 'كوشرين: لازم مثبت بعد التقويم عشان الأسنان تفضل في مكانها، لكن الدليل على إن نوع مثبت أحسن من التاني لسه ضعيف.'
  }],
  'relapse': [{
    title: 'What is the best method for maintaining the correct position of teeth after orthodontic treatment? (Cochrane)',
    year: 2023,
    url: 'https://www.cochrane.org/evidence/CD002283_what-best-method-maintaining-correct-position-teeth-after-orthodontic-treatment',
    claim: 'كوشرين بيأكد إن الأسنان بترجع تتلخبط بعد التقويم لو مفيش مثبت، وإن الانتكاس حاجة معروفة ومتوقعة مش غلطة منك.'
  }],
};

// ملاحظات بتتعرض مكان الأبحاث لما مفيش مصدر بحثي.
// ٢٠–٢٢ ساعة: دي مش نتيجة بحث، دي البروتوكول المتعارف عليه في علاج التقويم الشفاف نفسه.
export const NOTES = {
  // فاضي دلوقتي: ٢٠–٢٢ ساعة بقى ليها مصدر بروتوكول من الجمعية الأمريكية لتقويم الأسنان.
  // أي موضوع مالوش مصدر بياخد الرسالة الافتراضية في الواجهة.
};

export function noteFor(id) {
  return NOTES[id] || '';
}

export function refsFor(id) {
  return REFS[id] || [];
}
