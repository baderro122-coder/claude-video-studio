---
name: "transition-execution"
description: "تنفيذ الانتقالات تقنيًّا: ffmpeg (xfade وacrossfade وقطع J/L)، وانتقالات صفحات الحركة HTML/CSS، وأدوات Adobe المتصلة، مع خطوات فحص. استخدمه عند تركيب فيديو فعليًّا."
---

# تنفيذ الانتقالات بين اللقطات

اقرأ مهارة shot-transitions-grammar أولًا لتختار نوع الانتقال. هذه المهارة تشرح كيف تنفّذه.

## الخطوة 0: اختر الأداة
| الحالة | الأداة |
|---|---|
| مقاطع فيديو حقيقية تريد تركيبها | ffmpeg في مساحة العمل |
| فيديو حركي أو موشن تبنيه من الصفر | نوع Motion في Artifact إن كان متاحًا، وإلا HTML/CSS ثم تسجيله |
| المستخدم يريد العمل في Adobe | أدوات Adobe المتصلة (مثل video_create_quick_cut)، بعد استدعاء adobe_mandatory_init أولًا |

## الخطوة 1: وحّد المقاطع (إلزامي قبل xfade)
فلتر xfade يفشل أو يعطي نتائج خاطئة إذا اختلفت الدقة أو معدل الكادرات أو صيغة البكسل.

```bash
# افحص كل مقطع
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,pix_fmt -show_entries format=duration -of csv=p=0 clip.mp4

# وحّد: 1920x1080، 30 كادر/ث، yuv420p، صوت 48kHz ستيريو
ffmpeg -i in.mp4 -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p,setsar=1" -c:v libx264 -preset veryfast -crf 20 -c:a aac -ar 48000 -ac 2 norm.mp4
```

## الخطوة 2: القطع العادي (أسرع وأدق)
```bash
printf "file 'a.mp4'\nfile 'b.mp4'\n" > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy out.mp4
```
النسخ المباشر (`-c copy`) يعمل فقط إذا كانت المقاطع موحّدة. للقطع بدقة كادر واحد أعد الترميز بدل النسخ.

## الخطوة 3: المزج والانتقالات الظاهرة بـ xfade
**معادلة offset:** `offset = مدة المقطع الأول − مدة الانتقال`

مثال: المقطع الأول مدته 5 ثوانٍ والانتقال ثانية واحدة، إذن offset=4.

```bash
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
"[0:v][1:v]xfade=transition=fade:duration=1:offset=4[v]; \
 [0:a][1:a]acrossfade=d=1[a]" \
-map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 20 out.mp4
```

أنواع مفيدة لقيمة transition:
- `fade` و`dissolve`: مزج (مرور الزمن)
- `fadeblack` و`fadewhite`: مرور عبر الأسود أو الأبيض
- `wipeleft` و`slideleft` و`smoothleft`: مسح أو دفع
- `circleopen` و`circleclose`: قزحية
- `zoomin` و`hblur`: طاقة عالية

**ثلاثة مقاطع أو أكثر:** الـ offset تراكمي.
إذا كانت المدد 5 و6 و4 ثوانٍ والانتقال ثانية واحدة:
- الانتقال الأول offset=4
- الانتقال الثاني offset = (5+6−1) − 1 = 9

```bash
"[0:v][1:v]xfade=transition=fade:duration=1:offset=4[v01]; \
 [v01][2:v]xfade=transition=fade:duration=1:offset=9[v]"
```
القاعدة: `offset(n) = مجموع مدد المقاطع السابقة − (n × مدة الانتقال)`، حيث n رقم الانتقال الحالي.

## الخطوة 4: قطع J وL (فصل الصوت عن الصورة)
الفكرة: الصورة تقطع عند نقطة، والصوت يقطع عند نقطة مختلفة.

قطع L (صوت (أ) يستمر ثانية بعد ظهور (ب)):
```bash
# الصورة: a من 0 إلى 5، ثم b
# الصوت: a من 0 إلى 6، ثم b من الثانية 1 من مقطعه
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
"[0:v]trim=0:5,setpts=PTS-STARTPTS[va]; [1:v]setpts=PTS-STARTPTS[vb]; \
 [va][vb]concat=n=2:v=1:a=0[v]; \
 [0:a]atrim=0:6,asetpts=PTS-STARTPTS[aa]; [1:a]atrim=start=1,asetpts=PTS-STARTPTS[ab]; \
 [aa][ab]acrossfade=d=0.3[a]" \
-map "[v]" -map "[a]" out.mp4
```
لقطع J اعكس الفكرة: صوت (ب) يبدأ قبل صورته. انتبه: acrossfade يقصّر الطول الكلي بمقدار مدته، فراجع تزامن الصوت مع الصورة.

## الخطوة 5: انتقالات الحركة في HTML/CSS (للموشن)
- المزج: `opacity` من 1 إلى 0 للمشهد (أ) ومن 0 إلى 1 لـ(ب) في الوقت نفسه.
- الدفع: `transform: translateX(-100%)` لـ(أ) و`translateX(100%→0)` لـ(ب).
- الإخفاء بجسم: عنصر يعبر الشاشة كاملة، وتبدّل المشهد عندما يغطيها 100%.
- استخدم منحنيات `cubic-bezier(.65,0,.35,1)` بدل الخطي لتبدو الحركة طبيعية.
- المدة: من 300 إلى 600 ملّي ثانية للمحتوى السريع، ومن 800 إلى 1200 للهادئ.

## الخطوة 6: الفحص (لا تسلّم قبله)
1. المدة: `ffprobe -show_entries format=duration` للناتج يجب أن تساوي مجموع المدد ناقص مجموع مدد الانتقالات.
2. استخرج كادرًا من منتصف كل انتقال واطّلع عليه بأداة Read:
   ```bash
   ffmpeg -ss 4.5 -i out.mp4 -frames:v 1 check_t1.png
   ```
3. تأكد أن الصوت متزامن وليس فيه قفزات أو صمت مفاجئ.
4. ترميز H.264 بإعداد `-preset veryfast` إلا إذا طُلبت أعلى جودة.

## أخطاء شائعة
- `offset` أكبر من مدة المقطع: الانتقال لن يظهر أو سيفشل الأمر.
- اختلاف fps أو الدقة: خطأ في xfade. الحل في الخطوة 1.
- مقطع بدون صوت: أضف صوتًا صامتًا بـ `anullsrc` قبل استخدام acrossfade.
- كثرة الانتقالات الظاهرة: ارجع إلى قاعدة «القطع هو الأصل».