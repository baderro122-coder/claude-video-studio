#!/bin/sh
# Installs the 12 video tools: Remotion, Motion Canvas, HyperFrames, Three.js, Manim,
# Rough.js, mo.js, Anime.js, GSAP, WhisperX, Auto-Editor, FFmpeg 7.
# Usage: sh tools/setup-video-tools.sh [whisperx] [manim]   (heavy Python tools are opt-in)
set -e
cd "$(dirname "$0")/.."
mkdir -p work && cd work
[ -f package.json ] || npm init -y >/dev/null
npm i --silent gsap animejs roughjs @mojs/core three @motion-canvas/core @motion-canvas/2d remotion @remotion/cli hyperframes
pip install -q --break-system-packages auto-editor imageio-ffmpeg
mkdir -p "$HOME/bin"
ln -sf "$(python3 -c 'import imageio_ffmpeg,os,glob;print(glob.glob(os.path.dirname(imageio_ffmpeg.__file__)+"/binaries/ffmpeg-linux*")[0])')" "$HOME/bin/ffmpeg"
for a in "$@"; do
  case $a in
    whisperx) pip install -q --break-system-packages whisperx ;;
    manim) pip install -q --break-system-packages manim ;;
  esac
done
echo "Done. Run: export PATH=\$HOME/bin:\$PATH  (ffmpeg 7)"
