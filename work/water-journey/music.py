"""موسيقى «رحلة قطرة»: 120 BPM، 60 ث، كل قطعة مرئية على رأس مازورة."""
import numpy as np, wave, sys

SR = 44100
DUR = 60.0
BPM = 120
BEAT = 60 / BPM          # 0.5 ث = 15 إطارًا
BAR = BEAT * 4           # 2 ث = 60 إطارًا
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def t_(d): return np.arange(int(d * SR)) / SR
def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N: return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * np.sqrt((1 - pan) / 2) * 1.414
    R[i:i + len(s)] += s * np.sqrt((1 + pan) / 2) * 1.414
def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, a):  # مرشح تمرير منخفض بسيط (أحادي القطب)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y

# مستوى كل قسم (لكل مازورة 0..29)
def section(bar):
    if bar < 2: return "intro"
    if bar < 6: return "cloud"
    if bar < 10: return "rain"
    if bar < 14: return "river"
    if bar < 18: return "sea"
    if bar < 22: return "evap"
    if bar < 26: return "montage"
    return "outro"

CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
BASS = [45, 41, 36, 43]

# 1) الوسادة: موجات منشارية مفكوكة الضبط ثم ترشيح
for bar in range(30):
    ch = CHORDS[(bar // 2) % 4]
    d = BAR; tt = t_(d)
    sig = np.zeros(len(tt))
    for m in ch:
        for det in (-0.07, 0.07):
            f = midi(m + 12) * (1 + det / 100 * 12)
            sig += 2 * ((tt * f) % 1) - 1
    sig = lp(sig / 6, 0.035) * env(len(tt), 0.25, 0.25)
    sec = section(bar)
    g = {"intro": .22, "outro": .25, "montage": .2, "evap": .3}.get(sec, .24)
    add(sig, bar * BAR, g, pan=-0.3 if bar % 2 else 0.3)

# 2) الجهير
for bar in range(2, 28):
    sec = section(bar)
    if sec == "evap" and bar < 21: continue
    m = BASS[(bar // 2) % 4]
    for b in range(4):
        if sec in ("cloud",) and b % 2: continue
        tt = t_(BEAT * 0.9)
        s = np.sin(2 * np.pi * midi(m) * tt) + 0.3 * np.sin(4 * np.pi * midi(m) * tt)
        add(s * np.exp(-tt * 3), bar * BAR + b * BEAT, .32)

# 3) الطبول
def kick():
    tt = t_(0.4); f = 50 + 110 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7)
def snare():
    tt = t_(0.25)
    return (rng.normal(0, 1, len(tt)) * 0.7 + np.sin(2 * np.pi * 190 * tt) * 0.5) * np.exp(-tt * 18)
def hat():
    tt = t_(0.06); n = rng.normal(0, 1, len(tt)); n = n - lp(n, 0.5)
    return n * np.exp(-tt * 70)
K, S = kick(), snare()
for bar in range(2, 28):
    sec = section(bar)
    t0 = bar * BAR
    if sec == "cloud":
        add(K, t0, .55); add(K, t0 + 2 * BEAT, .45)
    elif sec in ("rain", "river", "sea"):
        for b in range(4): add(K, t0 + b * BEAT, .6)
        for b in range(8): add(hat(), t0 + b * BEAT / 2, .12 if b % 2 else .07, pan=.4)
        if sec != "river": add(S, t0 + BEAT, .25); add(S, t0 + 3 * BEAT, .25)
    elif sec == "evap" and bar >= 20:
        for b in range(4): add(hat(), t0 + b * BEAT, .08, pan=.4)
    elif sec == "montage":
        for b in range(4): add(K, t0 + b * BEAT, .7)
        add(S, t0 + BEAT, .35); add(S, t0 + 3 * BEAT, .35)
        step = 8 if bar < 25 else 16
        for b in range(step): add(hat(), t0 + b * BAR / step, .1, pan=.4)
# لفة طبول قبل الختام
for i in range(8): add(S, 25 * BAR + BAR / 2 + i * BEAT / 4, .12 + i * .03)

# 4) الأربيجيو (نقر) في النهر والبحر والمونتاج والخاتمة
def pluck(m, d=0.35):
    tt = t_(d); f = midi(m)
    s = (2 * ((tt * f) % 1) - 1) * 0.5 + np.sin(2 * np.pi * f * tt)
    return lp(s, 0.25) * np.exp(-tt * 9)
for bar in range(10, 30):
    sec = section(bar)
    if sec == "evap": continue
    ch = CHORDS[(bar // 2) % 4]
    seq = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
    for i in range(8):
        g = .13 if sec != "outro" else .13 * max(0, 1 - (bar - 26) / 4)
        add(pluck(seq[i % 4]), bar * BAR + i * BEAT / 2, g, pan=-.5 + (i % 4) * .33)

# 5) مؤثرات: قطرة، اصطدام، صاعد، مطر، رعد
def plip():
    tt = t_(0.25); f = 900 + 1500 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 22)
def impact():
    tt = t_(1.6); f = 40 + 60 * np.exp(-tt * 8)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.5)
    n = lp(rng.normal(0, 1, len(tt)), 0.08) * np.exp(-tt * 4)
    return boom + n * 0.6
def riser(d):
    tt = t_(d); n = rng.normal(0, 1, len(tt))
    a = np.linspace(0.02, 0.5, len(tt)); y = np.empty_like(n); acc = 0.0
    for i in range(len(n)):
        acc += a[i] * (n[i] - acc); y[i] = acc
    return y * np.linspace(0, 1, len(tt)) ** 2
add(plip(), 40 / 30, .7)            # اصطدام القطرة في الخطّاف
add(plip(), 1785 / 30 - 0.05, .6)   # القطرة الأخيرة
for f in (120, 360, 600, 840, 1080, 1320, 1560):
    add(impact(), f / 30, .45)
add(riser(4.0), 1320 / 30 - 4.0, .35)   # قبل المونتاج
add(riser(1.0), 360 / 30 - 1.0, .25)    # قبل المطر
rain = lp(rng.normal(0, 1, int(8 * SR)), 0.3) * env(int(8 * SR), 0.6, 1.2)
add(rain, 360 / 30, .12, pan=-.2)
thunder = lp(rng.normal(0, 1, int(2.5 * SR)), 0.02) * np.exp(-t_(2.5) * 1.6) * 3
add(thunder, 455 / 30, .5)

# الماستر: تلاشٍ وتحديد ذروة ناعم
mix = np.stack([L, R], 1)
mix *= np.minimum(1, np.arange(N) / (SR * 0.8))[:, None]
mix *= np.minimum(1, (N - np.arange(N)) / (SR * 2.0))[:, None]
mix = np.tanh(mix * 1.1)
mix /= np.abs(mix).max() / 0.89
pcm = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", pcm.shape)
