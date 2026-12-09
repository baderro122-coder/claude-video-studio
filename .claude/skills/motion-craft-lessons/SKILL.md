---
name: motion-craft-lessons
description: Measured rules for transitions, motion and timing that make a video feel premium instead of cheap - continuous camera instead of cuts, bell-shaped moves, living holds, punch-in and flash cuts on the beat, slow exposure open, reading holds. Numbers measured frame by frame from a professional promo, an open animated feature (Spring, Blender Studio) and 30 After Effects animations by professional animators. Apply to every video (explainers, drawings, promos, titles) when planning shots, writing animation timing, or reviewing a render.
---

# Motion craft: what makes motion feel precise

Measured on a professional 30 fps promo by computing frame-to-frame motion energy and brightness for every frame, then checking strips of frames around each event. The look of that video does not matter here; the craft does. Apply these rules in any style.

## 1. One continuous camera, few cuts
- In 12 s of content there were only **2 cuts**. Everything else is one camera that keeps moving: pushes, drifts, focus pulls, elements morphing into the next.
- Default: link scenes with camera motion or a shared element (the drop falls out of the cloud and the camera follows it down) instead of a cut or a wipe.
- Never use split-screen wipes or slides that reveal empty background.

## 2. Every move is a breath: ramp up, peak, settle
- Motion energy rises over **15-24 frames (0.5-0.8 s)**, peaks, then decays over **18-30 frames (0.6-1 s)**. The settle is a bit longer than the attack.
- Use `Easing.bezier(0.22, 1, 0.36, 1)` (or `inOut(cubic)`) for moves that start and stop. Linear only for constant loops (a spinning wheel, a scrolling background, steady drift).
- Overlap moves: the next one starts while the previous one is settling (offset 6-10 frames), so the energy never drops to zero between beats.

## 3. Living holds, then one real hold
- Between beats the frame is never frozen: keep a slow drift (camera push of about 1-2% scale over the hold, background waves, particles).
- The only near-static moment is the **final message: a 1.3-1.5 s hold** so it can be read. Hold any important text at least 1.2 s plus 0.3 s per extra word.

## 4. Cuts are rare, motivated and on the beat
- **Punch-in cut**: jump in one frame from the wide view to a 1.6-2x close-up of exactly where the action is about to happen (a cursor, a drop hitting water). Keep the motion direction the same across the cut.
- **Flash cut**: for the big reveal, a 2-4 frame flash (brightness up 50-60%) then the new title settles (scale 1.05 to 1, glow easing down) in 8-10 frames.
- Put cuts on musical beats. Use at most one flash cut per 10 s.

## 5. Open slowly, keep a rhythm
- Exposure ramps from black over **3-3.5 s**, not a 0.3 s fade.
- A new event (move, reveal, word change) every **1.3-2.5 s**. Faster feels frantic, slower feels dead.

## 6. Details that sell precision
- Micro-interactions happen inside a moving camera (a menu changes while the camera drifts), not on a locked frame.
- Depth: foreground slightly blurred, subject sharp; background moves slower than foreground (parallax).
- Text enters from blur (about 20 px to 0) with a small rise or scale; it leaves the same way. Words swap by cross-fade in the same position, never a gap.

## 7. Timing of single moves (from 1,748 moves in 30 pro After Effects files)
- Position or rotation move: **0.5 s typical** (most between 0.27 and 0.77 s; long travel up to 1 s). Scale pop: 0.2 s. Fade of a small element: 0.1-0.25 s.
- Designed moves: half use ease-in-out, about 10% ease-out only (fast start, soft landing), a third linear (loops and fades). The common curve is After Effects Easy Ease, bezier (0.33, 0, 0.67, 1).
- About 30% of position/scale moves overshoot the target and settle back. Use it for things that arrive (an icon, a card, a title), not for camera moves or text you must read.
- Stagger between elements entering together: **2-5 frames (0.07-0.17 s)** at 30 fps, typical 0.08 s. A group of 6 items is fully in within 0.5 s.
- The next move starts while the previous is still running (most overlaps are large). Animate in chains, not one-after-another.

## 8. Cinema pacing (from the 7-minute animated short Spring, 97 shots)
- Shot length: typical 3.6 s (most between 2.4 and 5.3 s, the shortest about 1.2 s, the longest 14 s).
- Pace follows the story: calm opening with 6 s shots, climax with 2.5 s shots, resolution back to 3.5 s. Speed up the cutting toward the peak, then let it breathe.
- Every shot has some camera motion (no locked frames). A deliberate camera move takes about **1 s to reach full speed and 1.3 s to stop**; settling is slower than starting.
- The film opens from black over 2.5 s.

## 9. Transitions that connect (seen in Spring)
- **Match cut on the same subject**: a dark sea of clouds cuts to the same sea of clouds in sunrise light. Same subject and framing, new time of day. Use it for time passing or a change of state (dry ground to rain, day to night).
- **Colour-matched cut**: the last shot and the next share the same dominant colour (teal to teal), so the cut feels smooth.
- **Light change inside the shot instead of a cut**: magic or sunrise washes across the frame in a few frames (cold blue to warm orange) while the camera keeps moving.
- **Cut from black to a wide reveal**: after a dark sequence, a hard cut straight to a bright wide landscape gives a strong "wow". Use once.

## 10. Depth in landscapes (measured on Spring landscape stills, CIELAB)
- Far mountains are much lighter than near ground: lightness about 2-3x (for example 32 vs 9, 49 vs 25, 79 vs 29 on a 0-100 scale).
- Far layers shift toward the sky colour: bluer under a blue sky, warmer and paler against a sunset or backlight.
- In haze, far contrast drops to about half of the near contrast. Darkest darks and the strongest colour stay in the foreground.
- Snow and lit peaks catch the light on the side facing the sun; every mountain is lit from the same side.

## Learning from a new reference video
Run the bundled scripts on any reference (a video, or Lottie/After Effects JSON exports) and add what you learn to `references/research-log.md`, not to the style of the next video:
- `python3 scripts/film_craft.py ref.mp4 [seconds_to_stop_before_credits]` reports shot lengths, cuts per minute, cut types, camera ramps and fade-in.
- `python3 scripts/lottie_moves.py *.json` reports move durations, easing types, overshoot, stagger and overlap.
- Then look at strips of frames around every cut (`ffmpeg -ss T -i ref.mp4 -frames:v 10 -vf scale=200:-1,tile=10x1 strip.png`) and name the transition type.
Learn the craft (timing, transitions, depth); never copy the look, characters, story or music.

## How to check a render against these rules
1. Measure motion energy per frame (grey, 256 px wide, mean absolute difference between frames):
   `ffmpeg -i out.mp4 -vf scale=256:-1,format=gray -f rawvideo -pix_fmt gray frames.raw`, then numpy diff.
2. Look for: drops to exactly zero mid-video (dead frames), single-frame spikes that are not planned cuts (jumps), and moves with no ramp (sudden starts).
3. Make an 8-frame strip around every cut and transition and look at it.
4. Report the numbers: number of cuts, typical ramp-up and settle in frames, the final hold length.
