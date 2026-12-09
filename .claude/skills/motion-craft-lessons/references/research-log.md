# Research log

Each entry: source, what was measured, the numbers, the lesson. Add new entries at the end.

## 2026-12-09: Spring (Blender Studio, 2019, CC BY 4.0)
- Source: Wikimedia Commons, 720p transcode, 464 s (story 0-408 s, then credits).
- Tool: `scripts/film_craft.py film.webm 408`.
- 97 shots, 14.1 cuts per minute. Shot length p10 1.2 s, p25 2.4 s, median 3.6 s, p75 5.3 s, p90 7.8 s, max 14 s.
- Pace by section: 0-100 s median 5.9 s; 100-200 s 4.0 s; 200-300 s (climax) 2.5 s; 300-400 s 3.5 s.
- Cuts: 78 hard, 2 to or from black, 16 to a much brighter shot (looked at: most are matched cuts between a dark and a lit version of a place, or colour-matched cuts; one is a light change inside a shot).
- Camera: every shot drifts. 31 deliberate moves: 10-90% speed-up median 1.04 s, 90-10% slow-down median 1.33 s.
- Opens from black in 2.46 s.
- Landscape depth (CIELAB, far vs near): L 32 vs 9; 49 vs 25; 79 vs 29. b* far more toward the sky colour. Hazy shot: contrast 6.9 far vs 11.5 near.

## 2026-12-09: Big Buck Bunny opening 30 s (Blender, CC BY 3.0)
- One continuous shot. Camera always moving (87% of frames); its move takes 3.5 s to reach speed and 4.5 s to stop: an establishing shot moves very slowly.
- Fade from black 0.5 s.

## 2026-12-09: 30 After Effects animations exported to Lottie
- Sources: airbnb/lottie-web demo and test animations, airbnb/lottie-android sample animations (made by professional motion designers).
- Tool: `scripts/lottie_moves.py`.
- 1,748 whole moves. Duration median: position 0.52 s (p25 0.27, p75 0.77), rotation 0.47 s, scale 0.20 s, opacity 0.07 s (p75 0.22).
- Two-key moves (1,034): ease-in-out 51%, linear 36%, ease-out 10%, ease-in 2%. Typical curve (0.33, 0, 0.67, 1) = AE Easy Ease 33%.
- Overshoot in 30% of multi-key position/scale moves.
- Stagger between layers: p25 0.03 s, median 0.08 s, p75 0.17 s.
- Moves overlap heavily: the next move usually starts before the previous one ends.

## Cross-check with written guidelines
- Material Design: an asymmetric standard easing that speeds up fast and slows down gently, to focus attention on the end of a move; short functional moves around 300 ms, expressive moves up to about 650 ms. Matches the 0.27-0.77 s range above for UI-scale moves; video and cinema moves are slower (about 1 s ramps).

## Sources
- https://studio.blender.org/films/spring/pages/about/ (licence)
- https://github.com/airbnb/lottie-web
- https://github.com/airbnb/lottie-android
- https://material.io/design/motion/customization.html
- https://medium.com/google-design/33089196e6c2
