# Homepage media

## Act I — floating bodies

The following files contain Gerdy's final dancer footage:

- `public/media/bodies-void.mp4` — canonical H.264 video
- `public/media/bodies-void.webm` — VP9 alternative, listed first in the player
- `public/images/bodies-poster.webp` — first frame of the encoded loop

### Source

- Clip: `Video.mp4` (19.40 s, 978×720, 30 fps, HEVC)
- Segment: 3.50 s to 11.80 s
- Loop: 7.50 s. Playback starts at the source's 4.30 s point; the final 0.80 s
  crossfades the end of the segment (11.00–11.80 s) into its beginning
  (3.50–4.30 s) with ffmpeg `xfade`, returning to the starting frame.
- Framing: cropped to `978:550:0:20` (16:9), which removes the burned-in player
  controls at the bottom of the source, then scaled to 1280×720 with Lanczos
  filtering. Full-range input was converted to standard limited-range video
  without lifting the blacks. No color grading was applied during encoding.

### Encoding

| File | Settings | Output | Size |
| --- | --- | --- | --- |
| `bodies-void.mp4` | H.264 (libx264), preset slow, CRF 24, High profile, yuv420p, 30 fps, no audio, `-movflags +faststart` | 1280×720, 7.50 s | 1,435,847 bytes (1.44 MB) |
| `bodies-void.webm` | VP9 (libvpx-vp9), CRF 32, `-b:v 0`, row-mt, good deadline, cpu-used 2, yuv420p, 30 fps, no audio | 1280×720, 7.50 s | 1,327,366 bytes (1.33 MB) |
| `bodies-poster.webp` | WebP, quality 86, method 6, first frame of the MP4 | 1280×720 | 28,502 bytes (28.5 KB) |

## Act II — seated figure (interim)

public/images/gerdy-seated.png is a low-resolution INTERIM cutout of Gerdy
seated on a stool, extracted from the UNFAZED reference photograph
(1500x2000) with rembg (isnet-general-use) and a small manual cleanup that
removed a fragment of the UNFAZED wordmark beside the extended boot.
Trimmed size: 596x989, transparent PNG.
It is a stand-in until a high-resolution cutout is supplied.
