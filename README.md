# Atlas Uganda Explorers website

Static site for https://atlasugandaexplorers.com, deployed to Cloudflare Pages from `main` (see [DEPLOYMENT.md](DEPLOYMENT.md)).

## Change a price, package or contact detail

The HTML pages are generated, so edit the data and rebuild instead of editing the pages.

1. Edit `data/packages.mjs` (packages) or `data/site.mjs` (contact details, questions, social links).
2. Run `node scripts/build.mjs`. It needs Node 18 or newer and nothing else.
3. Commit the changed data and the regenerated pages together.

The build also writes `sitemap.xml`, `robots.txt`, `llms.txt` and the structured data on each page, so prices stay the same everywhere.

Page layout and wording for the other pages is in `scripts/build.mjs`. Styles are in `css/style.css`.

## Preview

`node server.js`, then open http://localhost:3000.

## Add a photo

Save WebP copies in `images/` as `name-480.webp`, `name-960.webp` and `name-1600.webp`, and a 1200 by 630 share image as `images/og/name.jpg`. Add the original width and height to `data/images.json` and a description to `alts` in `data/packages.mjs`. Strip location data from phone photos first.
