// Ask Buddy — طبقة المصادر الخارجية
// قاعدة النشر: مفيش موضوع في المكتبة من غير مصدر منشور بيتأيد اللي بيقوله.
// كل مصدر هنا اتفتح واتقرا، والـ claim مكتوب بالكلام اللي المصدر بيقوله فعلًا.
// لو topic مش موجود هنا، يبقى مش منشور.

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
    title: 'Comparison of pain intensity and impacts on oral health-related quality of life between orthodontic patients treated with clear aligners and fixed appliances: a systematic review and meta-analysis',
    year: 2023,
    url: 'https://link.springer.com/article/10.1186/s12903-023-03681-w',
    claim: 'مراجعة منهجية: الألم في التقويم الشفاف بيوصل قمته أول يوم بعد التغيير وبعدها بيقل تدريجيًا.'
  }],

  'severe-pain': [{
    title: 'Adverse effects of removable orthodontic aligners: A systematic review with single-arm meta-analysis',
    year: 2026,
    url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0350741',
    claim: 'مراجعة منهجية لـ٣٤ دراسة: الألم بيوصل قمته بعد ٢٤ ساعة، وبيقل بعد ٣ أيام، وبيبقى بسيط بعد أسبوع. الألم اللي بيكمّل بنفس الشدة مش المسار المعتاد.'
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

  'change-schedule': [{
    title: 'Efficacy of clear aligner wear protocols in orthodontic tooth movement — a systematic review',
    year: 2024,
    url: 'https://academic.oup.com/ejo/article/46/3/cjae020/7658609',
    claim: 'المراجعة المنهجية بتقارن بروتوكولات التغيير (٧ / ١٠ / ١٤ يوم) وملقتش فرق واضح في الحركة، يعني الجدول اللي العيادة بتحدده هو اللي يمشي.'
  }],

  'long-break': [{
    title: 'Factors Influencing Appliance Wearing Time during Orthodontic Treatments: A Literature Review',
    year: 2022,
    url: 'https://www.mdpi.com/2076-3417/12/15/7807',
    claim: 'مراجعة أدبيات: ساعات اللبس الفعلية هي العامل الأهم في نتيجة العلاج، وأي فترة من غير الجهاز بتقلل الحركة.'
  }],

  'broken': [{
    title: 'Accidental ingestion of a fractured piece of orthodontic aligner: a case report',
    year: 2024,
    url: 'https://link.springer.com/article/10.1186/s12903-024-04830-5',
    claim: 'حالة منشورة: قطعة من ألينر مكسور اتلغمت بالغلط، والعلاج اتسجل بالتفصيل. الألينر المكسور بيتشال من البق.'
  }],

  'not-seating': [{
    title: 'Adaptational changes in clear aligner fit with time: A scanning electron microscopy analysis',
    year: null,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8887393/',
    claim: 'قياس بالمسح الإلكتروني: المسافة بين الألينر والسن بتتغير مع أيام الاستخدام، يعني القعاد مش ثابت طول ما هو في البق.'
  }],

  'cleaning': [{
    title: 'Cleaning and Disinfection Protocols for Clear Orthodontic Aligners: A Systematic Review',
    year: 2022,
    url: 'https://www.mdpi.com/2227-9032/10/2/340',
    claim: 'المراجعة المنهجية لقت إن أنضف طريقة هي خطوتين مع بعض: تنظيف ميكانيكي (فرشاة) + محلول كيميائي، مش طريقة واحدة بس.'
  }],

  'stains': [{
    title: 'Color stability of clear aligners exposed to various beverages: an in vitro study',
    year: 2025,
    url: 'https://link.springer.com/article/10.1186/s12903-025-06343-1',
    claim: 'دراسة معملية: القهوة والشاي عملوا تغيير واضح في لون الألينر، والكولا ما عملتش تغيير ملحوظ.'
  }],

  'hot-water': [{
    title: 'Effect of elevated beverage temperatures on the physical and mechanical properties of clear aligners: an in-vitro simulation study',
    year: 2025,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12151980/',
    claim: 'دراسة معملية: مشروب على ٥٧ درجة قلل صلابة الألينر، والدراسة ربطت ده بزيادة احتمال التشوه أو الكسر.'
  }],

  'aligner-warped': [{
    title: 'Effect of elevated beverage temperatures on the physical and mechanical properties of clear aligners: an in-vitro simulation study',
    year: 2025,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12151980/',
    claim: 'نفس الدراسة: الحرارة العالية بتغيّر خواص المادة وتزوّد احتمال إن الألينر يتشوه، وده اللي بيخليه مش قاعد زي الأول.'
  }, {
    title: 'Adaptational changes in clear aligner fit with time: A scanning electron microscopy analysis',
    year: null,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8887393/',
    claim: 'المسافة بين الألينر والسن بتتغير مع الاستخدام، فالألينر اللي مش قاعد بيتقاس مش بالعين بس.'
  }],

  'bad-breath': [{
    title: 'White spot lesions, plaque accumulation and salivary caries-associated bacteria in clear aligners compared to fixed orthodontic treatment: a systematic review and meta-analysis',
    year: 2023,
    url: 'https://link.springer.com/article/10.1186/s12903-023-03257-8',
    claim: 'المراجعة بتقول إن البلاك بيتجمع تحت الألينر، واللبس ٢٢ ساعة بيقلل تنظيف اللعاب للبق، والبكتيريا المسببة للتسوس بتزيد.'
  }, {
    title: 'Cleaning and Disinfection Protocols for Clear Orthodontic Aligners: A Systematic Review',
    year: 2022,
    url: 'https://www.mdpi.com/2227-9032/10/2/340',
    claim: 'سطح الألينر بيلم بكتيريا وبلاك، والتنضيف الميكانيكي مع محلول هو الأنضف.'
  }],

  'gums': [{
    title: 'Impact of Clear Aligners versus Fixed Appliances on Periodontal Status of Patients Undergoing Orthodontic Treatment: A Systematic Review of Systematic Reviews',
    year: 2023,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10178428/',
    claim: 'مراجعة لأربع مراجعات منهجية: صحة اللثة مع الألينر مش أسوأ من التقويم الثابت، وفيه ميل بسيط لصالح الألينر، والالتزام بالتنضيف هو الفرق الحقيقي.'
  }],

  'speech': [{
    title: 'Impact of clear aligner therapy on speech: does clear aligner therapy cause any speech difficulty?',
    year: 2024,
    url: 'https://www.nature.com/articles/s41432-024-00969-w',
    claim: 'مراجعة منهجية لسبع دراسات: الألينر بيعمل صعوبات نطق مؤقتة، أكترها في حرف السين، وسبع حالات من عشر بترجع طبيعية في ٧–١٤ يوم، وبعض الحالات بتاخد شهر لشهرين.'
  }],

  'attachments': [{
    title: 'Effects of Composite Attachments on Orthodontic Clear Aligners Therapy: A Systematic Review',
    year: 2022,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8778413/',
    claim: 'مراجعة منهجية: الزوايد بتحسّن فعالية الحركة (تورك ودوران وحركة)، والدليل أقوى في بعض الحركات وأضعف في غيرها.'
  }],

  'smoking': [{
    title: 'Effect of cigarette smoking on alveolar bone thickness and density in patients undergoing leveling and alignment of crowded lower anterior teeth: a controlled clinical trial',
    year: 2022,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9703496/',
    claim: 'تجربة إكلينيكية: المدخنين كان عندهم نقص أكبر في سماكة وكثافة العظم حوالين الأسنان أثناء العلاج، مقارنة بغير المدخنين.'
  }],

  'fillings': [{
    title: 'Evaluation of bonding of clear aligner attachments on aesthetic crown materials: a systematic review of in vitro studies',
    year: 2026,
    url: 'https://www.frontiersin.org/journals/dental-medicine/articles/10.3389/fdmed.2026.1888333/full',
    claim: 'مراجعة منهجية لدراسات معملية: الزوايد بتتلزق على مواد التلبيسة التجميلية، وبتحتاج تحضير سطح مخصوص عشان تمسك كويس.'
  }],

  'duration': [{
    title: 'Duration of orthodontic treatment with clear aligners versus fixed appliances in crowding cases: a systematic review',
    year: 2024,
    url: 'https://pubmed.ncbi.nlm.nih.gov/38607436/',
    claim: 'مراجعة منهجية: مدة العلاج بالألينر في التزاحم البسيط والمتوسط قريبة من الثابت، وعوامل المريض والخطة بتأثر في المدة زي نوع الجهاز.'
  }],

  'followup': [{
    title: 'Is teledentistry effective to monitor the evolution of orthodontic treatment? A systematic review and meta-analysis',
    year: 2023,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10508050/',
    claim: 'مراجعة منهجية: المتابعة عن بعد قللت عدد الزيارات للعيادة بشكل واضح، من غير فرق في مدة العلاج.'
  }],

  'pregnancy': [{
    title: 'Consideration of hormonal changes for orthodontic treatment during pregnancy and lactation - a review',
    year: 2024,
    url: 'https://link.springer.com/article/10.1186/s12958-024-01281-z',
    claim: 'مراجعة: هرمونات الحمل بتأثر على اللثة وحركة الأسنان، لكن تطبيق قوة التقويم أثناء الحمل والرضاعة مش بيبان إنه بيأذي الأم ولا الجنين.'
  }],

  'suitable': [{
    title: 'Predictability of orthodontic tooth movement with aligners: effect of treatment design',
    year: 2023,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9840984/',
    claim: 'دراسة على ٧٩ مريض: اللي بيترسم في الخطة مش بيتحقق بالكامل، وفيه حركات أقل قابلية للتنبؤ زي دوران الأسنان المدورة، وده بيتحدد في تصميم الخطة.'
  }],

  'home-vs-clinic': [{
    title: 'Direct-to-Consumer Orthodontics: Surveying the User Experience',
    year: 2020,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7391059/',
    claim: 'استبيان لمستخدمي الألينر المباشر: أغلبهم راضيين، لكن ٦.٦٪ احتاجوا يزوروا دكتور بسبب شدة الأعراض الجانبية، والجمعيات الأمريكية (ADA وAAO) ضد العلاج من غير إشراف.'
  }],

  'dental-hygiene': [{
    title: 'White spot lesions, plaque accumulation and salivary caries-associated bacteria in clear aligners compared to fixed orthodontic treatment: a systematic review and meta-analysis',
    year: 2023,
    url: 'https://link.springer.com/article/10.1186/s12903-023-03257-8',
    claim: 'مراجعة منهجية: خطر التبيض السني (white spot) أقل مع الألينر منه مع الثابت، لكن البلاك بيتجمع تحت الألينر واللبس ٢٢ ساعة بيقلل التنضيف الطبيعي باللعاب.'
  }],

  'digital-plan': [{
    title: 'Clinical aspects of digital three-dimensional intraoral scanning in orthodontics – A systematic review',
    year: 2023,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10373090/',
    claim: 'مراجعة منهجية: المسح الرقمي دقيق وقابل للتكرار، ووقته أقصر وراحة المريض أحسن من الطبعة التقليدية.'
  }],

  'sports': [{
    title: 'Mouthguards During Orthodontic Treatment: Perspectives of Orthodontists and a Survey of Orthodontic Patients Playing School-Sponsored Basketball and Football',
    year: null,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7537672/',
    claim: 'مجلس الأسنان الأمريكي بيوصي بواقي الأسنان في الرياضة لتقليل إصابات الأسنان، والدراسة بتقول إن نص أطباء التقويم بيتكلموا مع مرضاهم عن الواقي.'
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
  }]
};

// ملاحظات بتتعرض مكان الأبحاث لما مفيش مصدر بحثي.
export const NOTES = {};

export function noteFor(id) {
  return NOTES[id] || '';
}

export function refsFor(id) {
  return REFS[id] || [];
}
