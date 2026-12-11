/* المراحل — الخطوات العملية المشتركة، والمحتوى المكتوب لكل حالة في assets/cases/.
   الخطوات العملية هنا مشتركة بين الست حالات، لأنها سلوك: تعملي إيه، تسألي عن إيه، امتى تكلمي العيادة.
   الكلام اللي بيوصف نوع الحالة (بتعمل إيه / هتحسي بإيه / بيتظبط إزاي / متقلقيش ليه) في assets/cases/،
   ملف لكل حالة، وكلهم مسودة تتراجع من الدكتور قبل أي نشر.
   chip: Ask | Book | Doctor   ·   topic: موضوع في محرك بادي
   Ask بيفتح بادي على الموضوع، Book بيفتح حجز العيادة، Doctor بيقولها تكلم العيادة على الرقم. */
window.CC_ITEMS = [
[
  {t:"غيّري الاينر قبل النوم", why:"أول ليلة بتعدي وانتي نايمة.", chip:"Ask", topic:"pressure-new"},
  {t:"خليكي على ٢٢ ساعة", why:"الساعات هي اللي بتخلّص الخطة.", chip:"Ask", topic:"wear-hours"},
  {t:"كلي حاجات طرية", why:"الأكل الصلب بيلخبط الاينر.", chip:"Ask", topic:"eating"},
],
[
  {t:"نضّفي الاينر بالقرص", why:"البلاك بيتراكم على البلاستيك.", chip:"Ask", topic:"cleaning"},
  {t:"خلي العلبة في الشنطة", why:"ترجّعي الاينر بسرعة.", chip:"Ask", topic:"wear-hours"},
  {t:"اشربي ماية بعد القهوة", why:"القهوة بتسيب لون.", chip:"Ask", topic:"stains"},
  {t:"اقري بصوت عالي ٥ دقايق", why:"لسانك يتعوّد على الاينر.", chip:"Ask", topic:"speech"}
],
[
  {t:"شيلي الاينر قبل الأكل", why:"الحرارة والأكل الصلب بيلخبطوه.", chip:"Ask", topic:"eating"},
  {t:"قطّعي الأكل صغير", why:"العض على حاجة قاسية بيكسره.", chip:"Ask", topic:"broken"},
  {t:"اغسلي سنانك بعد الأكل", why:"ترجّعي الاينر على نضافة.", chip:"Ask", topic:"cleaning"},
],
[
  {t:"اقري بصوت عالي", why:"النطق بيرجع أسرع.", chip:"Ask", topic:"speech"},
  {t:"اسألي بادي عن اللسغة", why:"بيقولك دي عادية ولا محتاجة دكتور.", chip:"Ask", topic:"speech"},
  {t:"لو اللثة بتوجعك قوليلي", why:"ممكن تحتاج تظبيط.", chip:"Doctor", topic:"gums"},
  {t:"متشربيش سخن بالاينر", why:"السخن بيلوّح البلاستيك.", chip:"Ask", topic:"hot-water"}
],
[
  {t:"استخدمي خيط بين السنان", why:"الأكل بيتحبس بينهم.", chip:"Ask", topic:"cleaning"},
  {t:"لو الاينر مش قاعد صح قوليلي", why:"مش قاعد يعني مش بيشتغل.", chip:"Doctor", topic:"not-seating"},
  {t:"صوّري سنانك من قريب", why:"الصورة بتوريك الفرق.", chip:"Ask", topic:"followup"}
],
[
  {t:"اسألي بادي لو زهقتي", why:"بيرجّعك للخطة في دقيقة.", chip:"Ask", topic:"fed-up"},
  {t:"متغيّريش الاينر بدري", why:"التبديل البدري بيعطّل الخطة.", chip:"Ask", topic:"early-change"},
  {t:"متأخريش على التغيير", why:"التأخير بيطوّل العلاج.", chip:"Ask", topic:"late-change"},
  {t:"احجزي مراجعة", why:"نتأكد إن الخطة ماشية.", chip:"Book", topic:"followup"}
],
[
  {t:"انقعي الاينر في القرص", why:"بيرجّعه شفاف.", chip:"Ask", topic:"cleaning"},
  {t:"متستخدميش معجون مبيّض", why:"بيخدش البلاستيك.", chip:"Ask", topic:"whitening"},
  {t:"متسيبيش الاينر في الشمس", why:"الشمس بتلوّحه.", chip:"Ask", topic:"hot-water"}
],
[
  {t:"صوّري من قدام والجنب", why:"الفرق بيبان في الصور.", chip:"Ask", topic:"followup"},
  {t:"قارني بأول صورة", why:"التغيير بيشجّعك تكمّلي.", chip:"Ask", topic:"followup"},
  {t:"لو الزوايد مضايقة قوليلي", why:"ممكن تحتاج تظبيط.", chip:"Doctor", topic:"attachments"},
  {t:"اشربي ماية كتير", why:"الفم الناشف بيزوّد الريحة.", chip:"Ask", topic:"bad-breath"}
],
[
  {t:"حددي السن اللي بيوجعك", why:"التظبيط أسهل لما نعرف مكانه.", chip:"Doctor", topic:"severe-pain"},
  {t:"متعدّليش الاينر بنفسك", why:"التعديل من عندك بيلغي الحركة.", chip:"Ask", topic:"not-seating"},
  {t:"كلي طرية يومين", why:"لو الوجع كمل، كلمينا.", chip:"Ask", topic:"eating"},
  {t:"احجزي لو الوجع كمل", why:"الدكتور يشوفه.", chip:"Book", topic:"severe-pain"}
],
[
  {t:"احجزي مراجعة النص", why:"وقت مناسب للتأكد.", chip:"Book", topic:"followup"},
  {t:"راجعي ساعاتك", why:"الساعات هي الخطة.", chip:"Ask", topic:"wear-hours"},
  {t:"لو ضاع منك اينر كلميني", why:"البديل بياخد وقت.", chip:"Doctor", topic:"lost"},
  {t:"كمّلي الصور", why:"سلسلة بتوريك الفرق.", chip:"Ask", topic:"followup"}
],
[
  {t:"خليكي على ٢٢ ساعة", why:"أقل من كده بيطوّل الخطة.", chip:"Ask", topic:"wear-hours"},
  {t:"لو شلتي، رجّعيه بسرعة", why:"كل ساعة بتفرق.", chip:"Ask", topic:"long-break"},
  {t:"اسألي بادي عن الساعات", why:"بيحسبها معاك.", chip:"Ask", topic:"wear-hours"},
  {t:"احجزي لو مش عارفة", why:"الدكتور يظبط الخطة.", chip:"Book", topic:"followup"}
],
[
  {t:"استخدمي معجون للحساسية", why:"بيهدي إحساس البرد.", chip:"Ask", topic:"severe-pain"},
  {t:"قلّلي المشروبات الغازية", why:"السكر والحمض بيزوّدوا.", chip:"Ask", topic:"eating"},
  {t:"خلي الاينر في علبته", why:"المنديل بيلوّثه.", chip:"Ask", topic:"cleaning"},
  {t:"احجزي لو مش بتهدى", why:"ممكن يكون محتاج تعديل.", chip:"Book", topic:"severe-pain"}
],
[
  {t:"قولي لو سن واحد بياخد الضغط", why:"ده بيبان في المراجعة.", chip:"Doctor", topic:"not-seating"},
  {t:"اعضي على حاجة طرية", why:"تعرفي منها لو العضة متساوية.", chip:"Ask", topic:"eating"},
  {t:"صوّري العضة من الجنب", why:"التغيير بيبان من الجنب.", chip:"Ask", topic:"followup"},
  {t:"نضّفي الزوايد بالفرشاة", why:"الأكل بيتعلّق فيها.", chip:"Ask", topic:"attachments"}
],
[
  {t:"احجزي مراجعة", why:"نتأكد إن كل حاجة ماشية.", chip:"Book", topic:"followup"},
  {t:"خدي صورك معاك", why:"بتوري الفرق.", chip:"Ask", topic:"followup"},
  {t:"لو بتدخني، قلّلي", why:"التدخين بيأثر على اللثة.", chip:"Ask", topic:"smoking"},
  {t:"اشربي ماية بعد كل أكل", why:"أقل بلاك على الاينر.", chip:"Ask", topic:"cleaning"}
],
[
  {t:"كلمي العيادة لو اتكسر", why:"متعمليش حاجة بنفسك.", chip:"Doctor", topic:"broken"},
  {t:"متستخدميش اينر قديم", why:"بيرجّع الحركة لورا.", chip:"Ask", topic:"relapse"},
  {t:"اسألي عن المثبت", why:"تعرفي شكله من بدري.", chip:"Ask", topic:"retainer"}
],
[
  {t:"اسألي عن نوع المثبت", why:"تعرفي شكله ومواعيده.", chip:"Ask", topic:"retainer"},
  {t:"احجزي ميعاد المثبت", why:"بيتبني على المراجعة.", chip:"Book", topic:"retainer"},
  {t:"كمّلي الصور", why:"سلسلة بتبقى مرجعك.", chip:"Ask", topic:"followup"},
  {t:"لو سن رجع شوية قوليلي", why:"الرجوع بيبان بدري.", chip:"Doctor", topic:"relapse"}
],
[
  {t:"خلي الاينر إلا في الأكل", why:"آخر المراحل بتثبّت النتيجة.", chip:"Ask", topic:"wear-hours"},
  {t:"احجزي مراجعة النهاية", why:"نحدد ميعاد المثبت.", chip:"Book", topic:"retainer"},
  {t:"اسألي عن التبييض", why:"التبييض بعد التثبيت أنسب.", chip:"Ask", topic:"whitening"},
  {t:"خدي صورة للنتيجة", why:"هتحبي تشوفيها بعدين.", chip:"Ask", topic:"followup"}
],
[
  {t:"نضّفي الاينر كل يوم", why:"آخر المراحل بتحتاج نضافة.", chip:"Ask", topic:"cleaning"},
  {t:"راجعي مواعيدك", why:"ميعاد المثبت بيتبني عليها.", chip:"Book", topic:"followup"},
  {t:"متسيبيش الاينر", why:"التسييب بيرجّع السن.", chip:"Ask", topic:"relapse"},
  {t:"اسألي بادي عن المثبت", why:"بيرد على أسئلتك.", chip:"Ask", topic:"retainer"}
],
[
  {t:"كمّلي آخر اينر بالساعات", why:"آخر مرحلة بتقفل الخطة.", chip:"Ask", topic:"wear-hours"},
  {t:"احجزي ميعاد المثبت", why:"المثبت بيبدأ بعد آخر اينر.", chip:"Book", topic:"retainer"},
  {t:"صوّري الفرق", why:"النتيجة تستاهل صورة.", chip:"Ask", topic:"followup"},
  {t:"اسألي عن التبييض", why:"لو عايزة لون أوضح.", chip:"Ask", topic:"whitening"}
],
[
  {t:"استلمي المثبت", why:"بيشتغل بالساعات زي الاينر.", chip:"Ask", topic:"retainer"},
  {t:"صوّري النتيجة", why:"الفرق هو اللي بتفتكريه.", chip:"Ask", topic:"followup"},
  {t:"اعملي مراجعة بعد ٦ شهور", why:"الرجوع بيبان بدري.", chip:"Book", topic:"relapse"},
  {t:"شاركي الفرق", why:"تجربتك بتشجّع غيرك.", chip:"Ask", topic:"followup"}
]
];

/* الست حالات بالترتيب اللي بيتعرض بيه */
/* الأسماء بس. قايمة الحالات نفسها بتتقرا من toothCases اللي في ملف الشخصية. */
window.CC_CASE_NAMES = {
  spacing: "مسافات", crowding: "زحمة", openbite: "عضة مفتوحة",
  protrusion: "بروز", crossbite: "عضة معكوسة"
};
window.CC_STEPS = 54;

/* info(caseKey, step 1..20) -> {n, tag, doing, feel, closing, calm}
   لو الحالة مش معروفة بيرجع للزحمة، ولو الخطوة مش موجودة بيرجع لآخر خطوة. */
window.CC_STEP_INFO = function (caseKey, step) {
  var all = window.CC_CASES || {};
  var set = all[caseKey] || all.crowding || [];
  var i = Math.max(1, Math.min(set.length || 1, step || 1));
  return set[i - 1] || null;
};
