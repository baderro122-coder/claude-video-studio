# استوديو الرسم والمونتاج لـ Claude Code

افتح Claude Code من تطبيق Claude على الجوال، واختر هذا المستودع، واكتب طلبك بالعربي، مثل:

> اصنع فيديو 20 ثانية عمودي: غروب على بحيرة جبلية، اللوحة تُرسم أمام المشاهد ثم تتحرك.

سيرسم ويحرّك ويمنتج ويفحص وحده، ثم يرفع الفيديو إلى `outputs/` ويعطيك رابطه.

## المهارات (في `.claude/skills/`)
| المهارة | المصدر |
|---|---|
| painterly-video — مشاهد واقعية بأسلوب لوحة زيتية متحركة | github.com/ninjasweb/painter-skill |
| svg-creator — رسم متجهي بإضاءة وظلال | github.com/upbrew-tech/svg-creator-skill (Apache 2.0، عُدّلت المسارات فقط) |
| svg-animations — تقنيات تحريك SVG | github.com/supermemoryai/skills (مع تصحيحين) |
| disney-animation-rule-skill — مبادئ ديزني للحركة | github.com/vibe-motion/skills |
| remotion-best-practices — المونتاج بالكود | github.com/remotion-dev/skills |

### مهارات إضافية من GitHub
| المهارة | المصدر | الترخيص |
|---|---|---|
| drawing-styles — 83 أسلوب رسم بالكود مع GIF للرسم | github.com/cloveric/claude-drawing-skill | MIT |
| pixel2motion — رسم خطي يُرسم ثم يتحرك | github.com/vibe-motion/skills | — |
| image-to-svg — تحويل صورة إلى رسم متجهي | github.com/oaustegard/claude-skills | MIT |
| 13 مهارة موشن جرافيك (motion-effects, title-sequence-3d, animated-chart, vox-explainer…) | github.com/charlie947/motion-graphics-skills | MIT |

### مهاراتك من حسابك
36 مهارة في الرسم والتحريك والمونتاج والمحتوى العربي، منسوخة من حسابك لتعمل في جلسات Claude Code.

موسيقاك ضعها في `assets/music/`.
