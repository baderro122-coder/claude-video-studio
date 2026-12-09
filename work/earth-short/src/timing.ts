// كل ثوابت الإطارات هنا — لا أرقام سحرية داخل المشاهد.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const BEAT = 15; // 120 BPM => نبضة كل 0.5 ث = 15 إطاراً
export const TOTAL = 1800; // 60 ث بالضبط

// حدود المشاهد (كلها مضاعفات 15)
export const SCENES = [
  { id: "s1", from: 0, to: 90 },
  { id: "s2", from: 90, to: 270 },
  { id: "s3", from: 270, to: 510 },
  { id: "s4", from: 510, to: 750 },
  { id: "s5", from: 750, to: 990 },
  { id: "s6", from: 990, to: 1230 },
  { id: "s7", from: 1230, to: 1470 },
  { id: "s8", from: 1470, to: 1680 },
  { id: "s9", from: 1680, to: 1800 },
] as const;

export const dur = (i: number) => SCENES[i].to - SCENES[i].from;

// نصف عرض نافذة كل انتقال (حول الحد بين مشهدين)
export const T_ZOOM = 12; // Zoom-through
export const T_WHIP = 8; // Whip pan
export const T_MATCH = 3; // Match cut (وميض خفيف)
export const T_WAVE = 15; // Wave wipe
export const T_FLASH = 4; // Flash cut
export const PRE = 15; // إطارات تمهيد قبل بداية كل مشهد (لنوافذ الانتقال)
export const POST = 15; // إطارات بعد نهاية كل مشهد

// النص
export const WORD_STAGGER = 3; // كل كلمة بعد 3 إطارات
export const MIN_HOLD = 45; // بقاء بعد آخر كلمة
export const COUNT_FRAMES = 20; // مدة العد التصاعدي
export const TEXT_IN = 15; // بداية النص داخل المشهد (بعد استقرار الانتقال)
export const TEXT_OUT_PAD = 14; // اختفاء النص قبل نهاية المشهد

// المنطقة الآمنة
export const SAFE_TOP = 250;
export const SAFE_BOTTOM = 350;

// أحداث الصوت (إطارات عامة)
export const HOOK_FLASH = 15;
export const SFX = {
  impacts: [HOOK_FLASH, 1230],
  whooshes: [270],
  softWhooshes: [90, 990],
  drop: 585, // اصطدام القطرة في المشهد 4
};
export const AUDIO_FADE_IN = 10;

// ألوان
export const C = {
  space: "#05070F",
  ocean: "#1E6FD9",
  land: "#2E8B57",
  atmo: "#7FD4FF",
  core: "#FF6A1A",
  text: "#FFFFFF",
};
