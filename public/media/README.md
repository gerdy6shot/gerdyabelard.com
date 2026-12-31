# Homepage media

## Placeholders

- `public/media/bodies-void.mp4`
- `public/images/bodies-poster.webp`

Both files are **placeholder stand-ins**: generated abstract shapes drifting in a
near-black void. The poster is the first frame of the video. Replace them with
Gerdy's real dancer footage before publishing, keeping the same file names so
no code changes are needed.

## Recommended replacement specs

- **Video:** H.264 MP4 (yuv420p, faststart), 1920x1080 or 1280x720, a seamless
  loop of 6–12 seconds, under 4 MB, muted (no audio track).
- **Poster:** WebP with the same aspect ratio as the video, ideally its first
  frame, under 150 KB.
- **Optional WebM:** VP9 or AV1 WebM with the same dimensions, length, and size
  limit, as an additional source. Serving it also requires adding a
  `<source>` element to `src/components/unfazed/BodiesScene.tsx`.
