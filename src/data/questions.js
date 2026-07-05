export const DEFAULT_QUESTIONS = [
  {
    id: 1,
    title: "لو اتكلفت بمهمة ومعرفتش تخلصها في الوقت، هتعمل إيه؟",
    tag: "Responsibility",
    options: [
      { key: "A", text: "أبلغ المسؤول بدري وأوضح المشكلة وأقترح حل", scores: { responsibility: 3 } },
      { key: "B", text: "أحاول لوحدي لحد آخر وقت", scores: { responsibility: 1 } },
      { key: "C", text: "أسيبها لحد ما حد يسألني", scores: { responsibility: 0 } },
      { key: "D", text: "أقول إن المشكلة مش مني", scores: { responsibility: 0 } },
    ],
  },
  {
    id: 2,
    title: "لو جهاز موظف مش بيفتح، أول حاجة تعملها إيه؟",
    tag: "Technical + Remote Support",
    options: [
      { key: "A", text: "أغير الويندوز فورًا", scores: { technical: 0, remote: 0 } },
      { key: "B", text: "أتأكد من الكهرباء والكابل والشاشة وأسمع وصف المشكلة", scores: { technical: 3, remote: 2 } },
      { key: "C", text: "أقول له الجهاز بايظ", scores: { technical: 0, remote: 0 } },
      { key: "D", text: "أطلب منه يجيب جهاز جديد", scores: { technical: 0, remote: 0 } },
    ],
  },
  {
    id: 3,
    title: "لو الإنترنت واقع عند مستخدم واحد، تبدأ بإيه؟",
    tag: "Network Thinking",
    options: [
      { key: "A", text: "أعمل restart للراوتر الرئيسي", scores: { network: 1 } },
      { key: "B", text: "أتأكد هل المشكلة عنده بس ولا عند الكل", scores: { network: 3 } },
      { key: "C", text: "أغير كل إعدادات الشبكة", scores: { network: 0 } },
      { key: "D", text: "أقول له يستنى وخلاص", scores: { network: 0 } },
    ],
  },
  {
    id: 4,
    title: "لو عميل أو مستخدم متعصب وبيشتكي، تتصرف إزاي؟",
    tag: "Remote Support",
    options: [
      { key: "A", text: "أسمعه بهدوء وأأكد له إني هتابع المشكلة", scores: { remote: 3, responsibility: 1 } },
      { key: "B", text: "أرد عليه بنفس العصبية", scores: { remote: 0 } },
      { key: "C", text: "أقفل الكلام بسرعة", scores: { remote: 0 } },
      { key: "D", text: "أقول له دي مش مشكلتي", scores: { remote: 0 } },
    ],
  },
  {
    id: 5,
    title: "هل تعرف تستخدم Remote Desktop / AnyDesk / TeamViewer؟",
    tag: "Remote Tools",
    options: [
      { key: "A", text: "آه واستخدمته قبل كده", scores: { remote: 3 } },
      { key: "B", text: "سمعت عنه وممكن أتعلمه بسرعة", scores: { remote: 2, learning: 1 } },
      { key: "C", text: "لا ومش بحب الشغل الريموت", scores: { remote: 0 } },
      { key: "D", text: "معرفش يعني إيه", scores: { remote: 0 } },
    ],
  },
  {
    id: 6,
    title: "لو مطلوب منك تسجل مشكلة حصلت، هتكتب إيه؟",
    tag: "Documentation",
    options: [
      { key: "A", text: "المشكلة + اسم المستخدم + الوقت + الخطوات اللي اتعملت + النتيجة", scores: { responsibility: 3, remote: 2 } },
      { key: "B", text: "أكتب المشكلة اتحلت وخلاص", scores: { responsibility: 1, remote: 1 } },
      { key: "C", text: "مش لازم أسجل", scores: { responsibility: 0 } },
      { key: "D", text: "أكتب أي حاجة بسرعة", scores: { responsibility: 0 } },
    ],
  },
  {
    id: 7,
    title: "لو جهاز مش شايف الطابعة على الشبكة، تختار تعمل إيه؟",
    tag: "Technical / Network",
    options: [
      { key: "A", text: "أتأكد إن الجهاز والطابعة على نفس الشبكة", scores: { technical: 2, network: 3 } },
      { key: "B", text: "أمسح كل البرامج", scores: { technical: 0, network: 0 } },
      { key: "C", text: "أغير الطابعة", scores: { technical: 0, network: 0 } },
      { key: "D", text: "أقول للمستخدم يطبع من جهاز تاني وخلاص", scores: { technical: 0, network: 0 } },
    ],
  },
  {
    id: 8,
    title: "لو حد بعتلك ملف غريب على الإيميل، تعمل إيه؟",
    tag: "Security Awareness",
    options: [
      { key: "A", text: "أفتحه بسرعة", scores: { security: 0, responsibility: 0 } },
      { key: "B", text: "أتأكد من المصدر ومفتحوش لو مش موثوق", scores: { security: 3, responsibility: 2 } },
      { key: "C", text: "أبعته لزمايلي", scores: { security: 0 } },
      { key: "D", text: "أحمله وأجرب", scores: { security: 0 } },
    ],
  },
  {
    id: 9,
    title: "لما بتتعلم حاجة جديدة في الكمبيوتر، بتعمل إيه غالبًا؟",
    tag: "Learning Ability",
    options: [
      { key: "A", text: "أجرب بنفسي وأدور وأطبق", scores: { learning: 3, technical: 2 } },
      { key: "B", text: "أستنى حد يشرحلي كل حاجة", scores: { learning: 1 } },
      { key: "C", text: "بتوتر ومكملش", scores: { learning: 0 } },
      { key: "D", text: "مش مهتم", scores: { learning: 0 } },
    ],
  },
  {
    id: 10,
    title: "لو المستخدم مش فاهم خطوات الحل، تعمل إيه؟",
    tag: "Remote Support",
    options: [
      { key: "A", text: "أشرحله خطوة خطوة بلغة بسيطة", scores: { remote: 3 } },
      { key: "B", text: "أقول له ركز", scores: { remote: 0 } },
      { key: "C", text: "أعملها من غير ما أفهمه", scores: { remote: 1 } },
      { key: "D", text: "أتضايق منه", scores: { remote: 0 } },
    ],
  },
  {
    id: 11,
    title: "لو عندك شغل متكرر كل يوم، الأفضل تعمل إيه؟",
    tag: "Responsibility",
    options: [
      { key: "A", text: "أعمل checklist وأتابعها", scores: { responsibility: 3 } },
      { key: "B", text: "أشتغل من الذاكرة", scores: { responsibility: 1 } },
      { key: "C", text: "أعمل اللي فاكره بس", scores: { responsibility: 0 } },
      { key: "D", text: "أسيبها حسب الظروف", scores: { responsibility: 0 } },
    ],
  },
  {
    id: 12,
    title: "اختار أقرب وصف ليك",
    tag: "Direct Recommendation",
    options: [
      { key: "A", text: "ملتزم وبحب أتابع الشغل لحد ما يخلص", scores: { responsibility: 3 }, direct: "مسؤولية" },
      { key: "B", text: "شاطر في الكمبيوتر وبحب أصلح المشاكل", scores: { technical: 3, network: 2 }, direct: "IT / Network" },
      { key: "C", text: "بعرف أتكلم مع الناس وأساعدهم عن بعد", scores: { remote: 3 }, direct: "Remote Support" },
      { key: "D", text: "محتاج تدريب ولسه بتعلم", scores: { learning: 1 }, direct: "Trainee" },
    ],
  },
];