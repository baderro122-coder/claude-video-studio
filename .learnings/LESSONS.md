# دروس من الأخطاء

اقرأ هذا الملف في بداية كل جلسة قبل أي عمل. أضف درسًا بعد كل خطأ أو تصحيح من المستخدم.
الصيغة: `- [التاريخ] الخطأ ← السبب ← القاعدة الجديدة`

- [2026-12-09] المستخدم لا يريد كرتون أطفال ولا واقعية فوتوغرافية ← طلب أسلوبًا توضيحيًا تثقيفيًا ← الافتراضي: رسم توضيحي متقن.
- [2026-12-09] المستخدم يريد مهارات من GitHub لا مهارات مبنية ذاتيًا ← ← ابحث في GitHub أولًا، وابنِ فقط إن لم يوجد وأخبره.
- [2026-12-09] painterly-video توقف عند مهلة ساعة ← بطيء جدًا بدون كرت شاشة ← اعرض على 720×1280 وعلى مقاطع بـ --start/--end ثم ادمج.
- [2026-12-09] ملفات .skill رُفضت ← وصف أطول من 1024، أكثر من 200 ملف، اسم محجوز أو فيه claude، مجلد .claude-plugin ← افحص هذه الحدود قبل الإرسال.
- [2026-12-09] تصدير Remotion فشل مرتين في الجلسة السحابية ← remotion.media وfonts.gstatic.com محجوبان ← استخدم chrome-headless-shell من /opt/pw-browsers وخطوطًا محلية من @fontsource. القالب المجرّب: templates/remotion-arabic.
- [2026-12-09] فيديو دورة الماء: نهر يبدأ من تلة ويتعرّج كموجة منتظمة، أشجار بنفس الحجم ملاصقة للنهر، جبال مثلثات متطابقة، غيوم شفافة متكررة ← رُسمت بلا منظور ولا رجوع لـ landscape.md ← طبّق قسم «دقة رسم الطبيعة» في CLAUDE.md على كل لقطة.

- 2026-12-09 Finding reference videos in the cloud session: YouTube, Vimeo, archive.org, blender.org are blocked; Wikimedia upload works but rate-limits (429), so download one file at a time with pauses; public GitHub repos clone fine (use `--filter=blob:none --no-checkout` then `git ls-tree -r --name-only`, never `ls-tree -l`, which downloads every blob). Pro After Effects animations as Lottie JSON (airbnb/lottie-web, lottie-android) give exact keyframes and easing. Rule: learn craft numbers, log them in motion-craft-lessons/references/research-log.md.
- [2026-12-26] طلب «نفس فكرة الموقع» فُهم صفحة واحدة والمطلوب كتاب يُقلَّب ← الشكل لم يكن محسومًا ← اذكر للمستخدم الشكل المفهوم في أول سطر قبل البناء.
- [2026-12-26] النص القرآني: لا يُكتب من الذاكرة أبدًا ← استخرجه من `@quran.ws/text` (نص وخط مجمع الملك فهد بأسطر مصحف المدينة)، وقارنه بمصدر ثانٍ، ثم طابق النص المعروض في المتصفح بالمصدر. مثال جاهز: `work/kahf-book/src/`.
- [2026-12-26] في صفحة RTL العنصر المطلق بلا `left` يبدأ من اليمين ← حدّد `left:0` صراحةً. وخط Reem Kufi يصعّب قراءة الأسماء (مثل «لح») ← الأسماء بخط Amiri عريض.
- [2026-12-26] اسم السورة بالخط الكوفي على الغلاف رفضه المستخدم ← خط هندسي شوّه الكلمة وبلا تشكيل ← أسماء السور بخط رؤوس السور المشكول (header-surah-name من QUL، CC BY 4.0) كمسار SVG: `work/kahf-book/src/surah-name.txt`.
- [2026-12-26] المستخدم لا يريح عينه الذهبي مع الأخضر الغامق ← ← في الأعمال القرآنية: درجات الأخضر للزخرفة، وكل الكتابة أسود صريح على أبيض، حتى في الوضع الليلي.
