#!/usr/bin/env bash
# Builds the two hero media files for the MB-SIMS homepage from your original video.
# Usage: ./make-hero-assets.sh gemini_generated_video_2623cff4.mp4 [START] [END] [POSTER_TIME]
#   START / END  = seconds of the segment that has NO baked-in headline text (default 0 to 6)
#   POSTER_TIME  = second to grab the still from (default 1)
# Needs ffmpeg. Output goes to ./assets/
set -euo pipefail
IN="${1:?give the path to the original video}"
START="${2:-0}"; END="${3:-6}"; POSTER="${4:-1}"
mkdir -p assets
# Background loop: H.264, 1080p max, no audio, fast start, light file size
ffmpeg -y -ss "$START" -to "$END" -i "$IN" -an -vf "scale='min(1920,iw)':-2" \
  -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart assets/mb-sims-hero.mp4
# Poster: one clean frame (must be before the headline appears in the video)
ffmpeg -y -ss "$POSTER" -i "$IN" -frames:v 1 -vf "scale='min(1920,iw)':-2" -q:v 3 assets/mb-sims-hero-poster.jpg
echo "Done. Check assets/mb-sims-hero-poster.jpg has no text, player controls or UI."
