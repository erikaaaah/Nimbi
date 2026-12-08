# hallola.app landing page

One static page: a hero, the promo video, what the app does, and the case study. No build step.

## Preview it

```bash
python3 -m http.server 8090 --directory site
```

Then open http://localhost:8090.

## Add the promo video

Put the file at `site/video/hallola-promo.mp4` and a still frame at `site/images/promo-poster.jpg`. Until the video is there, the page shows "The promo video is on its way".

To use YouTube or Vimeo instead, replace the `<video>` in `index.html` with the embed `<iframe>` the site gives you.

## Add the app demo

Record the iPhone screen while using the app (Control Center → Screen Recording), trim it, and put it at `site/video/hallola-demo.mp4`, with a still frame at `site/images/demo-poster.jpg`. A portrait recording fills the phone frame. Until it's there, the page shows "The app demo is on its way".

Keep each video small (export at 1080p, ideally under 50 MB) so the page loads quickly.

## Finish the case study

Boxes marked **To write** (the yellow dashed ones) are for the team. Replace each `<p class="todo">…</p>` with your own paragraph.

## Colors and type

The colors at the top of `index.html` are copied from `src/constants/tokens.ts`. If one changes there, change it here too.
