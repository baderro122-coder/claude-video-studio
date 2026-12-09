# HEALS

- [2026-12-09] render.mjs: ERR_MODULE_NOT_FOUND playwright ← السبب: حزمة عامة مع ESM ← الإصلاح: createRequire ← أعيد التشغيل ونجح.
- [2026-12-09] scene.html: addColorStop rgb(NaN) ← السبب: mix متداخل يرجع rgb() ← الإصلاح: hx يحلل rgb() ← أعيد الرسم ونجح.
