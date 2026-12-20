# encode.sh <framesdir> <hex> <out basename (no ext)> [fps] [crf]
set -e
SRC=$1; HEX=$2; OUT=$3; FPS=${4:-24}; CRF=${5:-19}
TMP=$(mktemp -d)
python "$(dirname "$0")/comp.py" "$SRC" "$HEX" "$TMP"
ffmpeg -y -loglevel error -framerate $FPS -i "$TMP/f%04d.png" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf $CRF -tune film -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an "$OUT.mp4"
python -c "import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], quality=88)" "$TMP/f0000.png" "$OUT.jpg"
rm -rf "$TMP"; ls -la "$OUT.mp4" | awk "{print \$5, \$9}"
