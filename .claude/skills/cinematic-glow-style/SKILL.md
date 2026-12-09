---
name: cinematic-glow-style
description: Premium cinematic motion-graphics look for titles, intros, promos and explainer openers - black background, crimson-to-orange glowing light trails, a glowing ring, red silk waves rising from the bottom, cream serif type with bloom, words that blur in and out. Verified Remotion template with Arabic serif type. Use when the user asks for this look, a cinematic/premium/luxury intro, glowing titles, or shares a reference with light streaks and red glow.
---

# Cinematic glow style

Verified template: `templates/remotion-glow/` (composition `GlowTitle`, 1080x1920, 11 s, Amiri Arabic serif bundled).
Look reference: `references/glow-style-sheet.png`.

## The look, layer by layer (back to front)
1. **Black** `#000`. Everything else is light on black.
2. **Silk waves**: 3-4 SVG wave paths from the bottom, crimson `#d60008` to `#ff2a14`, one dark fold crossing them, whole layer `blur(34px)`, phase moving slowly, rising in with ease-out.
3. **Ring**: glowing red circle behind the title that grows and fades in the first 4 s.
4. **Title**: elegant serif (Amiri for Arabic), cream `#f6d9b0`; the changing word bold gold `#ffc27a`. Bloom = 3 stacked text-shadows (8px cream, 24px orange, 60px red). Enter from `blur(24px)` + scale 1.08 to sharp. Slow push-in over the whole clip.
5. **Light trails**: comets on spiral paths, head `#fff3c4`, body `#ffab3d`, tail `#ff2a10`, width tapering 28 to 2 px, SVG gaussian glow, `mix-blend-mode: screen`. They converge on the title, then sweep out.
6. **Vignette** on top.

## Motion rules
- Easing `bezier(0.22, 1, 0.36, 1)` for everything that arrives; nothing linear.
- Word swap: cross-fade the outgoing and incoming word in the same grid cell (blur 18px + 24px drift). Never leave an empty gap.
- Max 3 colours of light: red, orange, cream. No blue, no green.

## Checks (stills at the start, middle and each word swap)
- Waves fill the bottom third and read as soft fabric, not a blob.
- Trails are thick and bright enough to read on a phone.
- Title at least 180px at 1080 wide, centred, letters joined, right to left.
- No frame where the changing word is missing.

Do not copy a brand's logo, UI or wordmark from a reference; take only the look.
