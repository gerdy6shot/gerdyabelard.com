# Homepage media

## Act I — floating bodies

The following files contain Gerdy's final dancer footage:

- `public/media/bodies-void.mp4` — canonical H.264 video
- `public/media/bodies-void.webm` — VP9 alternative, listed first in the player
- `public/images/bodies-poster.webp` — first frame of the encoded loop

### Source

- Clip: `Video-3.mp4` (42.41 s, 1100×720, 30 fps, HEVC, 951 kbps) — highest-resolution source available (no 1080p/1440p master exists in attachments or `source-media/`; clean full frame with no burned-in player controls).
- Segment: 1.00 s to 9.80 s
- Loop: 8.00 s. Playback starts at 1.80 s; the final 0.80 s crossfades 9.00–9.80 s into 1.00–1.80 s with ffmpeg `xfade`, returning seamlessly to the starting frame.
- Framing: native 1100×720 (no upscaling).

### Encoding

| File | Settings | Output | Size |
| --- | --- | --- | --- |
| `bodies-void.mp4` | H.264 (libx264), High profile, preset slow, CRF 16, yuv420p, 30 fps, no audio, `-movflags +faststart` | 1100×720, 8.00 s, 3.92 Mbps | 3,916,890 bytes (3.8 MB) |
| `bodies-void.webm` | VP9 (libvpx-vp9), CRF 20, `-b:v 0`, row-mt, good deadline, cpu-used 2, yuv420p, 30 fps, no audio | 1100×720, 8.00 s, 3.34 Mbps | 3,338,645 bytes (3.2 MB) |
| `bodies-poster.webp` | WebP, quality 92, method 6, first frame of the MP4 | 1100×720 | 52 KB |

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

## Act II — standing figure

public/images/gerdy-standing.png and gerdy-standing.webp are the standing
photograph of Gerdy with only the black background removed. The figure pixels
are otherwise unchanged: no crop, filter, recolor, glow, or shadow on him.

## Act II — CRT screen media (placeholders)

All 15 screens are glowing placeholders for now. Each screen can take its own
image or muted looping video through src/components/unfazed/crt-media.json,
keyed by CRT id (crt-01 through crt-15).

null keeps the glowing placeholder.

    {
      "crt-01": null,
      "crt-03": { "kind": "image", "src": "/media/crt/crt-01.webp" },
      "crt-04": {
        "kind": "video",
        "src": "/media/crt/crt-04.mp4",
        "webm": "/media/crt/crt-04.webm",
        "poster": "/media/crt/crt-04-poster.webp"
      }
    }

- kind "image" shows src.
- kind "video" plays muted, looping, and inline. webm is optional and is preferred when the browser can play it. poster is optional.
- Media is lazy: sources attach when the screen is near the viewport, and playback pauses when the screen leaves the viewport or the tab is hidden.
- With reduced motion, a video shows its poster if one is set, otherwise the glowing placeholder.
- If a file fails to load, that screen falls back to the glowing placeholder.

Earlier CRT files remain under public/media/crt/ and can be reused. The table above describes that earlier set.

## Act II — backdrop video

src/components/unfazed/backdrop-video.json controls the full-bleed video behind the TV tower:

    {
      "backdropVideo": {
        "src": "/media/backdrop-loop.mp4",
        "webm": "/media/backdrop-loop.webm",
        "poster": "/media/backdrop-poster.webp"
      }
    }

Set "backdropVideo": null to hide the layer and restore the previous look.

The current files are a muted seamless loop made from Video-4.mp4 (886x720, native resolution, no upscaling):

| File | Settings | Size |
| --- | --- | --- |
| backdrop-loop.mp4 | H.264 High, CRF 24, no audio, faststart | 2,647,013 bytes |
| backdrop-loop.webm | VP9, CRF 34, no audio | 2,020,780 bytes |
| backdrop-poster.webp | first frame, quality 82 | 15,234 bytes |

The loop is 13.97 s. The last 0.8 s crossfades into the first 0.8 s so the end meets the start.

The layer sits above the star/void and below the cabinets. It covers the 100vh stage edge to edge, fades into #030405 toward the floor, loads only when Act II is near, and pauses off-screen and when the tab is hidden. On scroll it drifts more slowly than the tower. Reduced motion shows the poster only, with no parallax.
