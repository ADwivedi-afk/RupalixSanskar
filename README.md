# Wedding site demo

A page-turning book: cover, story, four events, slambook (RSVP) and guest wall.
Plain HTML, CSS and JavaScript, with no build step.

## Run it

    cd site && python3 -m http.server 4173

Then open http://localhost:4173. For hosting, serve the `site` folder.

## Make it yours

- All words, dates and picture paths are in `site/content.js`.
- Pictures are in `site/img`. Full-page photos are 900 x 1216. Event pictures can be any shape; the grid crops them square and shows the whole picture when opened.
- `python3 tools/make_assets.py` redraws the linen, fabrics and music.

## Not finished on purpose

- Everything written on the pages is placeholder text and every person is a stock model.
- **The RSVP is a demo.** An answer, including the selfie, stays in that visitor's own browser. Nobody receives it. `submit()` in `site/rsvp.js` is where a server goes.
- The camera only works on https or localhost.
- There is no link-preview image yet, because it needs the final web address.

## Licences

- Photos: Adobe Stock, free collection. The licence covers use on the site, not handing out the files, so keep this repository private.
- Open Runde: SIL Open Font License. Homemade Apple: Apache 2.0. Both texts are in `site/fonts`.
- Linen, fabrics, pen cursor and music were made for this site.
