---
name: motion-craft-lessons
description: Measured rules for transitions, motion and timing that make a video feel premium instead of cheap - continuous camera instead of cuts, bell-shaped moves, living holds, punch-in and flash cuts on the beat, slow exposure open, reading holds. Numbers measured frame by frame from a professional reference. Apply to every video (explainers, drawings, promos, titles) when planning shots, writing animation timing, or reviewing a render.
---

# Motion craft: what makes motion feel precise

Measured on a professional 30 fps promo by computing frame-to-frame motion energy and brightness for every frame, then checking strips of frames around each event. The look of that video does not matter here; the craft does. Apply these rules in any style.

## 1. One continuous camera, few cuts
- In 12 s of content there were only **2 cuts**. Everything else is one camera that keeps moving: pushes, drifts, focus pulls, elements morphing into the next.
- Default: link scenes with camera motion or a shared element (the drop falls out of the cloud and the camera follows it down) instead of a cut or a wipe.
- Never use split-screen wipes or slides that reveal empty background.

## 2. Every move is a breath: ramp up, peak, settle
- Motion energy rises over **15-24 frames (0.5-0.8 s)**, peaks, then decays over **18-30 frames (0.6-1 s)**. The settle is a bit longer than the attack.
- Use `Easing.bezier(0.22, 1, 0.36, 1)` (or `inOut(cubic)`) for moves; never linear for anything visible.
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

## How to check a render against these rules
1. Measure motion energy per frame (grey, 256 px wide, mean absolute difference between frames):
   `ffmpeg -i out.mp4 -vf scale=256:-1,format=gray -f rawvideo -pix_fmt gray frames.raw`, then numpy diff.
2. Look for: drops to exactly zero mid-video (dead frames), single-frame spikes that are not planned cuts (jumps), and moves with no ramp (sudden starts).
3. Make an 8-frame strip around every cut and transition and look at it.
4. Report the numbers: number of cuts, typical ramp-up and settle in frames, the final hold length.
