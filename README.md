# Atlas Uganda Explorers website

Static site for https://atlasugandaexplorers.com, deployed to Cloudflare Pages from `main` (see [DEPLOYMENT.md](DEPLOYMENT.md)).

## Change a price, package or contact detail

The HTML pages are generated, so edit the data and rebuild instead of editing the pages.

1. Edit `data/packages.mjs` (packages) or `data/site.mjs` (contact details, questions, social links).
2. Run `node scripts/build.mjs`. It needs Node 18 or newer and nothing else.
3. Commit the changed data and the regenerated pages together.

The build also writes `sitemap.xml`, `robots.txt`, `llms.txt` and the structured data on each page, so prices stay the same everywhere.

In `data/packages.mjs`, `homeOrder` sets the order of trips on the home page, `focus` sets which part of a photo stays in view when it is cropped, and `places` holds the river stops. A trip appears at a stop when one of its items matches that stop's `match` pattern.

Page layout and wording for the other pages is in `scripts/build.mjs`. Styles are in `css/style.css`.

The logo is `images/logo.webp` on the pages and `images/logo.svg` for print and other uses. Keep it on a white background, because its lettering is black.

## Preview

`node server.js`, then open http://localhost:3000.

## Add a photo

Save WebP copies in `images/` as `name-480.webp`, `name-960.webp` and `name-1600.webp`, and a 1200 by 630 share image as `images/og/name.jpg`. Add the original width and height to `data/images.json` and a description to `alts` in `data/packages.mjs`. A package without photos shows a coloured tile instead: give it `words` and a `tone` (`sky`, `orange` or `brown`), and replace those with `imgs` when photos arrive. Strip location data from phone photos first.
