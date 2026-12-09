---
name: remotion-arabic-starter
description: Verified starting point for Arabic Remotion videos (1080x1920, Cairo font bundled, RTL word-by-word spring animation) plus the fixes needed when the network blocks Remotion's browser download or Google Fonts. Use before building any Remotion video with Arabic text, or when a Remotion render fails on remotion.media or fonts.gstatic.com.
---

# Remotion Arabic starter

Tested on 2026-12-09: rendered a 5 s 1080x1920 Arabic intro, letters joined, right to left.

## Start
1. Copy `template/` (next to this file) into a new project folder and run `npm i`.
2. Edit `src/Composition.tsx`: composition `ArabicIntro`, props `title` and `sub`.
3. Follow the official `remotion-markup` skill (`arabic-text.md`) for Arabic: `dir="rtl" lang="ar"` on the container, animate words, never split Arabic into letters.

## Check, then render
- Still first, and look at it: `npx remotion still ArabicIntro out/still.png --frame=90`
- Then: `npx remotion render ArabicIntro out/video.mp4 --license-key=free-license --crf=23`
- Contact sheet before delivering: `ffmpeg -i out/video.mp4 -vf "fps=12/DURATION,scale=270:-1,tile=4x3" -frames:v 1 sheet.png`

## When the network is restricted (cloud sessions)
- **Browser download blocked (remotion.media):** use an installed headless Chrome:
  `--browser-executable=$(find /opt/pw-browsers -name chrome-headless-shell -type f | head -1)`
  Only when the download fails; otherwise let Remotion use its own browser.
- **Google Fonts blocked (fonts.gstatic.com):** the template already loads Cairo from `public/fonts/` with `@remotion/fonts`. For another font: `npm i @fontsource/<font>`, copy the `*-arabic-*.woff2` files to `public/fonts/`, load each weight with `loadFont({ family, url: staticFile(...), weight })`.
- "Failed to send usage event" is harmless.

Licence: Remotion is free for individuals and companies of up to 3 people; larger companies need a company licence (see the `remotion-license` skill).
