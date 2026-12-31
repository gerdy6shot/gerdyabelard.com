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

## Act II — CRT screen media

15 assets under `public/media/crt/` mapped in `src/components/unfazed/crt-media.json` (6 muted seamless loops on prominent screens, 9 WebP stills elsewhere; `crt-11` and `crt-14` behind the seated figure use stills).

| CRT | Kind | Source | Encoded | Notes |
|---|---|---|---|---|
| crt-01 | still | still-02-bw-hair-gown.png | crt-01.webp (520×484) | B&W surreal figure on curly hair |
| crt-02 | still | still-01-red-car.png | crt-02.webp (520×480) | Man in cream suit leaning on red vintage car |
| crt-03 | video | clip-01-ede23d.mp4 | crt-03.{mp4,webm} + poster (480×374, 5.58s) | Crumbuckle gate handoff |
| crt-04 | video | clip-04-6aedc0.mp4 | crt-04.{mp4,webm} + poster (480×366, 5.58s) | Subway cowboy with cookie and milk |
| crt-05 | still | still-05-crumbuckle.png | crt-05.webp (520×364) | Crumbuckle cookies packshot |
| crt-06 | video | clip-06-5e3ab2.mov | crt-06.{mp4,webm} + poster (480×434, 4.38s) | Man on park bench with dog |
| crt-07 | video | clip-03-cde742.mov | crt-07.{mp4,webm} + poster (480×356, 4.08s) | Kitchen cookie and milk |
| crt-08 | still | still-09-gym-fighter.jpg | crt-08.webp (520×320) | Fighter with wrapped hands in gym |
| crt-09 | still | still-03-huffy-bike.png | crt-09.webp (520×428) | Woman on Huffy bike with Haitian flag scarf |
| crt-10 | still | still-04-bw-hernandez.png | crt-10.webp (520×434) | B&W boxer HERNANDEZ |
| crt-11 | still | still-07-barber-smoke.jpg | crt-11.webp (520×492) | Barber styling hair in smoke (behind figure) |
| crt-12 | still | still-08-orange-throne.jpg | crt-12.webp (520×412) | Man in orange velour on white throne |
| crt-13 | video | clip-02-06f160.mp4 | crt-13.{mp4,webm} + poster (480×400, 7.42s) | Crumbuckle street cyclist |
| crt-14 | still | still-06-ring-light.jpg | crt-14.webp (520×402) | Man with ring light over eyes (behind figure) |
| crt-15 | video | clip-05-acc95f.mp4 | crt-15.{mp4,webm} + poster (480×376, 7.42s) | Crumbuckle curtain reveal |
