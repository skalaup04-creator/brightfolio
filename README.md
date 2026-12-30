# SkalaUp portfolio

[View the website](https://skalaup04-creator.github.io/brightfolio/)

This repository hosts the SkalaUp portfolio on GitHub Pages. The site is a single scrolling page with service details, a filterable project gallery, and WhatsApp and email enquiry links.

## Editing the site

- Update business information and social links in `src/lib/site-config.ts`.
- Edit services, portfolio entries and section text in `src/lib/site-content.ts`.
- Keep local photos and the logo in `src/assets/`. The share image and favicon live in `public/`.

## Publishing changes

Use Node.js 22.12 or newer and npm. Run `npm ci`, then `npm run dev` to preview the source. Run `npm test` to check routing, metadata and contact links.

Run `npm run build:pages` to regenerate `docs/`. Review the generated site at the `/brightfolio/` path, then commit the source and the refreshed `docs/` directory together. GitHub Pages publishes from `main` and `/docs`.

The Pages copy uses its own project URL. The existing custom domain is managed separately.

## Reference photography

The [drawing review by Pedro Miranda](https://unsplash.com/photos/3QzMBrvCeyQ) is used under the [Unsplash License](https://unsplash.com/license). The steel workshop frame and the laptop and phone showing the Dubai Villa website are AI-generated service illustrations.

The owner supplied the concept image for the first workflow stage. The drawing review and fabrication scenes in this section are AI-generated illustrations.
