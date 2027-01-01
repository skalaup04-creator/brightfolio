# SkalaUp portfolio

[View the website](https://skalaup.com/)

This repository hosts the SkalaUp portfolio on GitHub Pages. The site is a single scrolling page with service details, a filterable project gallery, and WhatsApp and email enquiry links.

## Editing the site

- Update business information and social links in `src/lib/site-config.ts`.
- Edit services, portfolio entries and section text in `src/lib/site-content.ts`.
- Keep local photos and the logo in `src/assets/`. The share image and favicon live in `public/`.
- Edit the dedicated Tekla guide in `src/lib/tekla-guide.json` and its page styles in `src/lib/tekla-guide.css`. The Pages export renders the standalone companion page from the existing home service data. Edit the signage catalogue in `src/lib/signage-guide.json` and its catalogue styles in `src/lib/signage-guide.css`. Dedicated exhibition and joinery guides use `src/lib/exhibition-guide.json` and `src/lib/joinery-guide.json`; buyer questions and related service links are rendered by the common exporter. All guides read the homepage theme preference before first paint and still work without JavaScript. Day Mode styles for the homepage live in `src/daylight.css`. All guides share the export renderer and preserve homepage service dialogs. Preview them from the built `docs/` folder after `npm run build:pages`. The homepage and in-page service dialogs retain their existing routes.

## Publishing changes

Use Node.js 22.12 or newer and npm. Run `npm ci`, then `npm run dev` to preview the source. Run `npm test` to check routing, metadata and contact links.

Run `npm run build:pages` to regenerate `docs/`. Review the generated site at the `/brightfolio/` path, then commit the source and the refreshed `docs/` directory together. GitHub Pages publishes from `main` and `/docs`.

The public domain comes from the Pages CNAME. Keep it intact across releases.

## Reference photography

The [drawing review by Pedro Miranda](https://unsplash.com/photos/3QzMBrvCeyQ) is used under the [Unsplash License](https://unsplash.com/license). The steel workshop frame and the laptop and phone showing the Dubai Villa website are AI-generated service illustrations.

The owner supplied the concept image for the first workflow stage. The drawing review and fabrication scenes in this section are AI-generated illustrations.

## Search and deployment checks

The Pages export reads canonical prerendered HTML, the service catalog, company details, workflow and gallery. It refreshes the discovery files in the public and docs directories. Page fingerprints in seo-pages.json preserve modification dates unless the content changes. New indexable pages must be prerendered with a matching canonical link. Filters, fragments, redirects, private paths and noindex pages are excluded. Keep the separately hosted blog in its own sitemap.

Run the following commands before merging an update.

```sh
npm ci
npm test
npx tsc --noEmit
npm run build:pages
node --test scripts/seo-test.cjs
```

For the additional checks, install the isolated audit dependencies from .github/workflows/seo.yml and start an HTTP server for docs on 127.0.0.1 port 8872. Set CHROME_PATH if Chrome is outside PATH. Run `node scripts/seo-audit.cjs --local` to test the export without sending any submissions. Commit the source, generated public files, seo-pages.json and docs together in a pull request. Review the changes before merging. To roll back, revert that merge through a new pull request, retaining any later unrelated edits.

The site checks run after publication changes, on demand, and at 05:00 UTC (09:00 Dubai). They wait for the built homepage to match production. Read the run summary and public-site-checks artifact in GitHub Actions. Reports include only checks of public pages. Use the private webmaster dashboards for impressions, clicks, queries and indexing details.

The IndexNow verification file must be publicly readable. It is not an account credential. Main-branch checks submit changed URLs only after the deployment checks pass. The acknowledgement cache records successful or pending submissions. A missing or evicted cache triggers a fresh baseline. Changes to the website remain subject to review. The public check job has read-only repository access and cannot push content or create deployment loops.
