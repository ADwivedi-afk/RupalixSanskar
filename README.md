# Wedding site demo

A page-turning book: cover, welcome, story, three events (Sangeet, Shubh Lagn, Reception), slambook (RSVP) and guest wall.
Every event is a postage stamp.
Plain HTML, CSS and JavaScript, with no build step.

## Run it

    cd site && python3 -m http.server 4173

Then open http://localhost:4173. For hosting, serve the `site` folder.

## Make it yours

- All words, dates and picture paths are in `site/content.js`.
- Photos and paintings are in `site/img`. The photos show inside an arch, so keep faces near the middle.
- `site/stamp.js` draws the stamps, the arches and the cover stamp. Each event's colour, painting and page-foot motifs are in `STYLE` there.
- Fonts, colours and the paper grain are set at the top of `site/style.css`.
- `img/lagn-soft.webp` is the earlier, softer Shubh Lagn painting. Point `STYLE.lagn.picture` at it to swap back.
- `python3 tools/make_assets.py` writes the music loop again.

## Not finished on purpose

- Dates, times and the venue are real. The other wording is placeholder text, and every person is a stock model.
- **The RSVP is a demo.** An answer, including the selfie, stays in that visitor's own browser. Nobody receives it. `submit()` in `site/rsvp.js` is where a server goes.
- The camera only works on https or localhost.
- There is no link-preview image yet, because it needs the final web address.

## Licences

- Photos: Adobe Stock, free collection. The licence covers use on the site, not handing out the files, so keep this repository private.
- Playfair Display, EB Garamond and Tiro Devanagari Marathi: SIL Open Font License. The texts are in `site/fonts`. The files are cut down to the letters the site needs.
- Paintings: generated in Canva from written descriptions. The logo is the couple's own.
- Grain, pen cursor, stamp drawing and music were made for this site.
