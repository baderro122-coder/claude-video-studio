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

موسيقاك ضعها في `assets/music/`.
