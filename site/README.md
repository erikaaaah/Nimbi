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

## The app demos

Three iPhone screen recordings play in phone frames, side by side:

- Erika's demo, a collaborative project: `site/video/hallola-demo.mp4`, still at `site/images/demo-poster.jpg`.
- Madison's demo, commissioning a costume: `site/video/hallola-demo-commission.mp4`, still at `site/images/demo-commission-poster.jpg`.
- Madison's demo, posting a project: `site/video/hallola-demo-post.mp4`, still at `site/images/demo-post-poster.jpg`.

To replace one, record the iPhone screen (Control Center → Screen Recording), trim it, and export it as H.264 MP4 at about 592 px wide. Keep the same file name, or bump the `?v=` on its `src` so browsers fetch the new one.

Keep each video small (export at 1080p, ideally under 50 MB) so the page loads quickly.

## Finish the case study

Boxes marked **To write** (the yellow dashed ones) are for the team. Replace each `<p class="todo">…</p>` with your own paragraph.

## Colors and type

The colors at the top of `index.html` are copied from `src/constants/tokens.ts`. If one changes there, change it here too.
