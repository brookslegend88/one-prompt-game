#!/usr/bin/env bash
# Orbit Hop — one-command re-render of video.mp4 (vertical 9:16, ~21s, silent).
#
# Usage:
#   CODE=<your 8-char make.fun referral code> ./video/render-video.sh
#   ./video/render-video.sh            # CODE defaults to the XXXXXXXX placeholder
#
# The referral code comes from make.fun/profile?tab=referrals. Until the real
# code is supplied the end card shows the XXXXXXXX placeholder — do not post
# the placeholder cut to X.
#
# Timeline (21s): prompt card 3s -> code card 3s -> real gameplay 9s ->
# play card 3.5s -> make.fun end card on magenta 2.5s (code typed in once
# the field rests 1.43s in). The make.fun badge overlays every segment
# except the end card, per the press-kit README.
set -euo pipefail
cd "$(dirname "$0")/.."

CODE="${CODE:-XXXXXXXX}"
KIT="presskit/make-fun-press-kit"
BADGE="$KIT/brand-badge/9x16/makefun-badge-9x16.png"
ENDCARD="$KIT/referral-card/9x16/makefun-card-9x16-transparent.webm"
FPS=30
W=1080
H=1920

python3 video/make-cards.py "$CODE"

# A: prompt card, 3s, badge on top.
ffmpeg -y -v error -loop 1 -framerate $FPS -i video/card-a.png -i "$BADGE" \
  -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" \
  -c:v libx264 -r $FPS -t 3 video/seg-a.mp4
# B: code card, 3s, badge on top.
ffmpeg -y -v error -loop 1 -framerate $FPS -i video/card-b.png -i "$BADGE" \
  -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" \
  -c:v libx264 -r $FPS -t 3 video/seg-b.mp4
# C: real gameplay (screencast frames, 21fps) -> 9:16 with a blurred fill
#    behind the landscape playfield, badge on top. ~9s.
ffmpeg -y -v error -framerate 21 -i video/frames2/f-%04d.jpg -i "$BADGE" \
  -filter_complex "[0:v]split[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},gblur=sigma=30,eq=brightness=-0.25:saturation=0.7[bg];[b]scale=${W}:-1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p[base];[base][1:v]overlay=0:0,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -r $FPS video/seg-c.mp4
# D: play card, 3.5s, badge on top.
ffmpeg -y -v error -loop 1 -framerate $FPS -i video/card-d.png -i "$BADGE" \
  -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" \
  -c:v libx264 -r $FPS -t 3.5 video/seg-d.mp4
# E: make.fun end card on magenta, 2.5s; the referral code is typed into
#    the field once it rests (1.43s in), per the press-kit README.
ffmpeg -y -v error -i "$ENDCARD" -i video/code-overlay.png \
  -filter_complex "[0:v][1:v]overlay=0:0:enable='gte(t,1.43)',format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -r $FPS -t 2.5 video/seg-e.mp4

# Join the five segments and write video.mp4.
ffmpeg -y -v error -i video/seg-a.mp4 -i video/seg-b.mp4 -i video/seg-c.mp4 \
  -i video/seg-d.mp4 -i video/seg-e.mp4 \
  -filter_complex "[0:v]setsar=1[v0];[1:v]setsar=1[v1];[2:v]setsar=1[v2];[3:v]setsar=1[v3];[4:v]setsar=1[v4];[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[v]" -map "[v]" \
  -c:v libx264 -pix_fmt yuv420p -r $FPS -crf 20 -preset medium \
  -movflags +faststart -an video.mp4

ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,codec_name,r_frame_rate \
  -of default=noprint_wrappers=1 video.mp4
echo "wrote video.mp4 (code=$CODE)"
