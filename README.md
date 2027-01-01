<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/81bd151b-0efd-4fc4-928a-fbc2f9d2d967

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## UNFAZED layered scene (preview branch)

The scene-unfazed section is a 250vh runway with a 100vh sticky stage. Layers, back to front:

1. public/images/layers/unfazed-plate.webp (JPG fallback): the TV stack kept whole, with its starry sky and floor extended outward.
2. Video-4, only in the outer sky. Controlled by videoInSky in src/config/unfazed-layers.json (true by default). The mask sky-video-mask.webp keeps it off the tower and the floor.
3. CRT media, only on screens whose kind is not null.
4. The seated figure, public/images/layers/gerdy-seated.webp. Only the black background was removed.
5. The live UNFAZED lockup.

Placement and parallax live in src/config/unfazed-layers.json. Coordinates are plate pixels (plate is 5400x4200; the original 1500x2000 stack sits at sourceX 1950, sourceY 1300). The figure torso is aligned to the stack's center axis, and its height is a fraction of the stage height (desktopHeight and mobileHeight). The UNFAZED lockup is pinned below the figure at the bottom of the stage.

### Filling the CRT screens

Each screen is an entry in src/config/crt-media.json. Quads are pixels of the original 1500x2000 stack image, corners in order top-left, top-right, bottom-right, bottom-left. There are 18 screens, crt-01 through crt-18.

Leave a screen as the original picture:

    { "id": "crt-06", "quad": [[628, 644], [856, 638], [860, 838], [624, 844]], "kind": null, "src": null, "webm": null, "poster": null }

Put an image on it:

    { "id": "crt-06", "quad": [[628, 644], [856, 638], [860, 838], [624, 844]], "kind": "image", "src": "/media/crt/crt-11.webp", "webm": null, "poster": null }

Put a video on it (muted, looping, plays inline, loaded when the scene is near):

    { "id": "crt-06", "quad": [[628, 644], [856, 638], [860, 838], [624, 844]], "kind": "video", "src": "/media/crt/crt-06.mp4", "webm": "/media/crt/crt-06.webm", "poster": "/media/crt/crt-06-poster.webp" }

Media is perspective-mapped onto the quad and clipped to the glass, with scanlines and a light glass vignette on the media only. Do not change the quads unless a screen's glass boundary changes. Cabinets and bezels are part of the plate and are not redrawn.
