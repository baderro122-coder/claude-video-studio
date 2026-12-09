---
name: skill-router
description: Decides which installed drawing, painting, design, animation or video skill to use for a request, in what order, which to combine, and which NOT to use. Read it first, before loading any other skill, whenever the user asks for a drawing, painting, illustration, poster, post, ad, banner, logo, character, animal, landscape, weather, film, cartoon, explainer, reel, animation or edit, or asks which skill fits. Picks one lead skill plus supporting skills by priority (speed, requested style, subject, medium) and resolves overlaps between similar skills.
---

# موجّه المهارات: أي مهارة، متى، وبأي ترتيب

اقرأ هذا الملف **قبل** تحميل أي مهارة رسم أو تصميم أو تحريك. مهمته اختيار:
1. **مهارة قائدة واحدة** تبني العمل.
2. **مهارات مساندة** (موضوع، حركة، مونتاج، فحص) عند الحاجة فقط.
3. ما **لا** يُستخدم، حتى لا تتعارض الأساليب أو يضيع الوقت.

## القواعد الذهبية (بالترتيب، الأعلى يغلب)

1. **طلب المستخدم الصريح يغلب كل شيء.** إن سمّى مهارة أو أسلوبًا (زيتي، بكسل، ورق، مائي، فان جوخ…) فاتبعه.
2. **مهارة قائدة واحدة فقط لكل قطعة.** لا تخلط أسلوبين قائدين في صورة واحدة (مثلًا: illustration-flat مع oil-painting). المساندة تضيف معرفة، لا أسلوبًا ثانيًا.
3. **السرعة أولًا عند عدم التحديد.** إن لم يُطلب أسلوب ثقيل فابدأ بالسريع (انظر "سلم السرعة").
4. **الأسلوب الافتراضي: توضيحي/تثقيفي متقن، لا كرتون أطفال ولا تصوير واقعي.** المستخدم لا يحب الكرتون الطفولي ولا الواقعية الفوتوغرافية ما لم يطلبها.
5. **الموضوع يحدد المساندة، والوسيط يحدد القائدة.** "أسد" موضوع ← مهارة معرفة (drawing/quadruped). "فيديو قصير" وسيط ← مهارة إنتاج.
6. **لا تحمّل مهارة لا تحتاجها.** كل مهارة تستهلك سياقًا. 1–4 مهارات تكفي لمعظم الأعمال.
7. **إن فشلت مهارة مرتين بنفس الطريقة** (أداة ناقصة، WebGPU غير متوفر) فانتقل للبديل في الجدول ولا تكرر.

## سلم السرعة (من الأسرع إلى الأبطأ)

| السرعة | المهارات | متى |
|---|---|---|
| ثوانٍ | `art-poster-canvas`/`canvas-design`, `generative-code-art`/`algorithmic-art`, `p5js`, `illustration-*`, `draw-better-svg`, `svg-creator` | الافتراضي لأي صورة أو منشور |
| دقيقة أو أقل | `drawing`, `drawing-styles`, `procedural-canvas`, `pixelcore`, `papercraft`, مهارات Three.js (`procedural-*`) | رسم بقياس، أسلوب فني، منظر كامل |
| دقائق | `painting`, `procedural-painting`, `procedural-painter`, `anidoodle`, `animate`, `animation-studio` | لوحة بأسلوب رسام، فيلم مرسوم |
| بطيء جدًا | `oil-painting`, `painterly-video` (بدون كرت شاشة 0.1–0.5 إطار/ث) | فقط عند طلب "زيتي واقعي يُرسم ضربة ضربة" صراحةً |

## شجرة القرار

### أ) ما الوسيط المطلوب؟
- **صورة ثابتة / منشور / ملصق** ← القسم ب.
- **فيديو أو تحريك** ← القسم ج.
- **صفحة تفاعلية أو شرح يُسحب ويُدار** ← `anatomy` (آلة/نظام)، `anatomy-reveal` (منتج/جماد)، `human-anatomy` (جسم الإنسان).
- **نص فقط (سيناريو، تعليق، عناوين)** ← `pro-content-writer`، `motion-brief-writer`، `ad-creative`، `social`.

### ب) صورة ثابتة: اختر القائدة
| الطلب | القائدة | لا تستخدم |
|---|---|---|
| منشور تجاري (تخفيض، مطعم، عقار، خدمة) | `poster-design` | `canvas-design` (فني لا تجاري) |
| حملة منشورات كاملة لعلامة | `social-post-designer` | — |
| بنر بمقاسات المنصات / إعلان | `banner-design` (+`ad-creative` للنص) | — |
| صورة مصغرة يوتيوب | `youtube-thumbnail` | — |
| ملصق فني / غلاف / لوحة بفلسفة تصميم | `art-poster-canvas` | `poster-design` |
| فن توليدي (جسيمات، حقول تدفق، أنماط) | `generative-code-art` أو `p5js` (إن احتجت GIF/MP4) | — |
| رسم توضيحي رقمي لموقع/إعلان بأسلوب محدد | واحدة من `illustration-*` حسب الأسلوب | خلطها مع أسلوب آخر |
| شعار، أيقونة، رسم متجهي | `draw-better-svg` (+`pro-vector-illustration`) | `painting` |
| تحويل صورة إلى متجه | `image-to-svg` | — |
| إنفوجرافيك | `infographic-design` (+`arabic-typography-pairing`) | — |
| رسم بقياس كإنسان (شخص، حيوان، جماد، شجرة) | `drawing` | — |
| مشهد بأسلوب فني من 83 (مائي، حبر صيني، أنمي، طباعة) + GIF الرسم | `drawing-styles` | — |
| لوحة بأسلوب رسام (تيرنر، مونيه، فان جوخ) أو رصاص/فحم/مائي | `painting` | `oil-painting` (أبطأ) |
| لوحة من الخيال بضربات فرشاة وخلط ألوان حقيقي | `procedural-painting` | — |
| انطباعي/أوكييو-إي من نموذج ثلاثي الأبعاد | `procedural-painter` | — |
| زيتي واقعي يُرسم ضربة ضربة (طلب صريح) | `oil-painting` | الباقي |
| منظر طبيعي كامل في ملف HTML واحد | `procedural-canvas` | — |
| بكسل آرت (أو حر وسراب بأسلوب بكسل) | `pixelcore` | — |
| أسلوب ورق مقصوص منبثق | `papercraft` | — |

### ج) فيديو/تحريك: اختر القائدة
| الطلب | القائدة |
|---|---|
| شرح/تثقيف مرسوم بالكامل مع موسيقى وتعليق (الافتراضي للمستخدم) | `anidoodle` أو `animation-studio` |
| فيلم قصير بأسلوب معيّن (ورق، حبر، ريزو، كراسة) بقصة وستوري بورد | `animate` |
| فيلم قصير بأسلوب سينمائي من مكتبة 99 أسلوبًا، أو بناء أسلوب خاص بالمستخدم | `lemo-opuscar` (يحتاج Node 20+ وffmpeg 7+ وPython 3.11+، ويأخذ 30–60 دقيقة) |
| رسم يدوي مفصل جدًا (ورق محبب، تظليل، حشرات، مقاطع عرضية) | `claude-animation` |
| رسم يُبنى بالترتيب ثم يتحرك بسلاسة بتفاصيل دقيقة (عش طير، طير، نبتة، حشرة) | `claude-animation` قائدة + `javascript-animation` + `animation-principles` + `soundtrack` |
| قصة إسلامية أو سيرة | `islamic-story-video` (+القائدة المرئية من هذا الجدول) |
| شرح بأسلوب Vox / رسوم بيانية متحركة | `vox-explainer` / `animated-chart` |
| شرح رياضي أو علمي بالمعادلات | `manimce-best-practices` |
| موشن جرافيك (عناوين، إطلاق منتج، إنجاز، غلاف متكرر) | `motion-effects`، `title-sequence-3d`، `launch-video`، `milestone-reveal`، `loop-cover` |
| فيديو منتج / تفكيك منتج | `anatomy-reveal` (أو `animation-direction` إن كان Blender متاحًا) |
| لوحة حية تُرسم أمام المشاهد | `painterly-video` (بطيء) أو `drawing-styles` GIF (سريع) |
| خط يُرسم ثم يتحرك / شعار يتحرك | `line-art-animation` / `pixel2motion` |
| كرتون شخصيات في عالم 3D ملون | `cartoon-3d-short` (فقط إن طلب كرتونًا صراحةً) |
| تقليد حركة من فيديو مرجعي | `reference-to-motion` |
| فيديو HTML حتمي بقوالب جاهزة (عناوين، كابشن، رسوم بيانية) | `hyperframes` |
| شرح برمجي متزامن مع تعليق صوتي | `motion-canvas` |
| فيديو من تسجيل كلام: قص الصمت ثم كابشن بتوقيت الكلمة | `auto-editor` ثم `whisper` ثم `hyperframes` أو `remotion-best-practices` |

## المهارات المساندة (أضفها حسب الموضوع)

| الموضوع في الطلب | المساندة |
|---|---|
| إنسان: نسب الجسم | `human-figure` |
| إنسان: وجه، يد، قدم، جسم كامل بالقياس | `drawing` (head, figure, hands-and-feet) |
| إنسان يتحرك (مشي، قفز) شرحًا | `human-anatomy` |
| حيوان (أسد، حصان، كلب، طير) | `drawing` (quadruped, bird) |
| شجرة، نبات، جبل، منظر، ضوء | `drawing` (tree-and-plant, landscape, light) |
| غيوم | `procedural-clouds` |
| مطر، ثلج، ضباب، برق، عاصفة رملية | `procedural-weather` (مشهد ثلاثي الأبعاد) أو `threejs-weather` |
| ثلج قريب بعمق ميدان | `render-depth-snow` |
| فصول السنة الأربعة وانتقالها | `3d-four-seasons` |
| جبال وتضاريس وماء | `procedural-landscapes` |
| عشب وحقول مع الريح | `procedural-grass` |
| سماء الليل والنجوم | `procedural-starfield` |
| حرّ الصيف والسراب | `pixelcore` (shimmer) أو تشويه ضوضاء في المونتاج |
| صحراء وكثبان | `procedural-landscapes` أو `papercraft` |
| آلاف العناصر (شعر، فرو، عشب، نجوم) | `procedural-detail-generation` |
| ألوان من المحتوى / من صورة مرجعية | `content-color-harmony` / `reference-palette-extraction` |
| نص عربي في التصميم | `arabic-typography-pairing` (دائمًا عند وجود عربي) |
| هوية علامة تجارية | `brand-intake` قبل التصميم، ثم `brand`/`design-system` |

### مساندة الحركة (لأي شيء حي يتحرك)
- دائمًا: `disney-animation-rule-skill` (المرجع الأساسي).
- عند مشكلة محددة فقط: `timing-mastery` (توقيت)، `anticipation-mastery` (ترقب)، `squash-stretch-mastery` (مطاطية)، `arc-mastery` (أقواس)، `follow-through-overlapping` (تداخل)، `rhythm-pacing` (إيقاع).
- شخصية بهيكل ومفاصل: `character-rigging` + `pose-library-design`، والجاذبية `character-appeal`.
- فحص التحريك قبل التسليم: `character-animation-qa`.
- لا تحمّل كل مهارات المبادئ دفعة واحدة؛ واحدة عامة + واحدة للمشكلة.

### مساندة الترتيب والألوان (لأي صورة أو مشهد)
- ترتيب المشهد ونقطة التركيز والطبقات: `shot-composition`.
- اختيار الألوان وتناغمها وتباينها: `color-expert` (أو `content-color-harmony` السريعة).
- ألوان الفيديو والتصحيح اللوني: `color-motion`.
- الإخراج العام والإيقاع: `motion-art-direction`.
- ترتيب مراحل الرسم من أول خط لآخر لمسة: `drawing` (للصورة) أو `whiteboard-animation` (لفيديو يظهر الرسم خطًا خطًا).

### مساندة الحركة والانتقالات (لكل فيديو)
- قواعد الحرفة المقاسة: `motion-craft-lessons` (دائمًا مع أي فيديو).

### مساندة المونتاج والتسليم (آخر مرحلة)
- القص على الإيقاع وخطة اللقطات: `beat-sync-editing`.
- قص، دمج، صوت، ضغط: `ffmpeg` أو `video-edit`.
- مونتاج بالكود والنصوص والترجمة: `remotion-best-practices`.
- الانتقالات: `shot-transitions-grammar` (متى) + `transition-execution` (كيف).
- لغة السينما: `filmmaker`.
- مقاسات المنصات: `reel-export`.

## خط الإنتاج: ترتيب الاستخدام في الفيديو

1. `step-by-step-execution` ← خطة.
2. الكتابة: `pro-content-writer` / `motion-brief-writer`.
3. الستوري بورد: `sketch-character-storyboard`.
4. **القائدة المرئية** (من القسم ج) + **مساندة الموضوع**.
5. مساندة الحركة.
6. المونتاج والانتقالات والموسيقى.
7. الفحص (`character-animation-qa` + لوحة 12 لقطة + ffprobe) ثم `reel-export`.

## تعارضات شائعة وحسمها

- **painting أم oil-painting أم procedural-painting أم painterly-video؟** أسلوب رسام معروف ← `painting`. خيال حر بخلط ألوان ← `procedural-painting`. زيتي واقعي بطلب صريح ← `oil-painting`. فيديو لوحة تُرسم ← `painterly-video`.
- **drawing أم drawing-styles؟** دقة الشكل والقياس (وجه، حيوان، يد) ← `drawing`. الأسلوب الفني هو الأهم ← `drawing-styles`.
- **poster-design أم art-poster-canvas أم banner-design؟** تجاري بمعلومات تواصل ← `poster-design`. فني ← `art-poster-canvas`. مقاسات منصات إعلانية ← `banner-design`.
- **anidoodle أم animation-studio أم animate؟** شرح بشخصيات بشرية ← `anidoodle`. قصة أو إعلان بموسيقى مولّدة ← `animation-studio`. أسلوب بصري محدد بمراجعات ← `animate`.
- **procedural-weather أم threejs-weather؟** طقس كامل بانتقالات وعاصفة رملية ← `procedural-weather`. مطر/ثلج متحكم به كزر داخل مشهد قائم ← `threejs-weather`.
- **canvas-design و art-poster-canvas** نفس المهارة؛ استخدم أيهما متاح. وكذلك `algorithmic-art` و `generative-code-art`.
- **roundimals و cartoon-3d-short**: كرتون لطيف؛ لا تستخدمهما إلا عند طلب كرتون صراحةً.

## متى لا تستخدم مهارة أصلًا
- سؤال أو شرح بالكلام فقط ← لا مهارة رسم.
- تعديل بسيط على عمل قائم ← عدّل بنفس المهارة التي صنعته، لا تبدأ بأخرى.
- لا أدوات متوفرة (لا متصفح، لا WebGPU، لا Blender) ← تجنب المهارات التي تحتاجها: `painterly-video` و`oil-painting` (WebGPU/متصفح)، `animation-direction` و`cartoon-motion` بنسخة 3D (Blender).

## قبل البدء: اقرأ الدروس
اقرأ `.learnings/LESSONS.md` إن وُجد، وطبّق أي درس يخص المهارة المختارة.

## قبل البدء: أعلن اختيارك في سطر واحد
مثال: «القائدة: anidoodle. المساندة: drawing (quadruped)، procedural-clouds، disney-animation-rule-skill، ffmpeg.» ثم ابدأ.
