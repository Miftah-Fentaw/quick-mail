#!/bin/sh
# Makes the images the extension uses from the artwork in assets/.
# Needs ffmpeg. Run it with: npm run images
set -eu
cd "$(dirname "$0")/.."

LOGO="assets/Quick Mail.png"
ANIMATION="assets/Quick Mail.gif"

# The artwork is one blue (#3498db) on white. How far a pixel is from white
# becomes how solid it is, which leaves clean edges on any background. Stopping
# a little short of both colours leaves out the noise in the animation.
CUT_OUT="format=rgba,split[color][mask];\
[mask]extractplanes=r,lut=y='clip((244-val)*255/(244-58),0,255)'[alpha];\
[color]lutrgb=r=52:g=152:b=219[blue];\
[blue][alpha]alphamerge"

# The envelope is 1600 pixels wide, in the middle of a 2000 pixel square.
for size in 16 32 48 96; do
  ffmpeg -v error -y -i "$LOGO" -frames:v 1 \
    -vf "$CUT_OUT,crop=1640:1640,scale=$size:$size:flags=area" \
    "public/icon/$size.png"
done
# The Chrome Web Store asks for an empty edge of 16 pixels around this one.
ffmpeg -v error -y -i "$LOGO" -frames:v 1 \
  -vf "$CUT_OUT,crop=1640:1640,scale=96:96:flags=area,pad=128:128:16:16:color=black@0" \
  public/icon/128.png
ffmpeg -v error -y -i "$LOGO" -frames:v 1 \
  -vf "$CUT_OUT,crop=1640:1180,scale=264:-2:flags=area" public/logo.png

# Everything has stopped moving after 1.7 of the 5 seconds. Plays once.
ffmpeg -v error -y -i "$ANIMATION" -t 1.7 -fps_mode passthrough \
  -vf "$CUT_OUT,crop=680:560:60:100,scale=480:-2:flags=area" \
  -f apng -plays 1 -pred mixed public/splash.png
