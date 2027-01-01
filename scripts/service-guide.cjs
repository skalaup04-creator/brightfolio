// Build crawlable companion pages for existing service cards.
// Contact details, service deliverables and artwork are taken from the exported homepage.
const fs = require("node:fs");
const path = require("node:path");
const { graph, parse } = require("./seo-files.cjs");

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
const absolute = (href, base) => new URL(href, base).href;

function renderGuide(folder, serviceId, guide) {
  const home = parse(fs.readFileSync(path.join(folder, "index.html"), "utf8"));
  const base = home.querySelector('link[rel="canonical"]').href;
  const org = graph(home).find((item) => item.hasOfferCatalog);
  const service = org.hasOfferCatalog.itemListElement
    .map((item) => item.itemOffered)
    .find((item) => new URL(item.url).hash === "#" + serviceId);
  if (!service) throw new Error("Missing service data: " + serviceId);
  const url = absolute(guide.path, base);
  const sourceLink = home.querySelector('a[data-service-guide="' + serviceId + '"]');
  if (!sourceLink || absolute(sourceLink.getAttribute("href"), base) !== url)
    throw new Error("Missing crawlable homepage link for " + serviceId);

  const rootPath = new URL(url).pathname.replace(/^\//, "");
  if (!/^[a-z0-9-]+\/$/.test(rootPath) || new URL(url).origin !== new URL(base).origin)
    throw new Error("Unexpected guide destination");
  const relative = (href) => {
    const asset = new URL(href, base);
    if (asset.origin !== new URL(base).origin) throw new Error("Guide must reuse local assets");
    return "../" + asset.pathname.replace(/^\//, "") + asset.search + asset.hash;
  };
  const logo = home.querySelector("footer img.studio-logo");
  const font = [...home.querySelectorAll('link[as="font"]')].find((e) =>
    /manrope/i.test(e.getAttribute("href")),
  );
  const serviceImage = home.querySelector("#" + serviceId + " img");
  const enquiry = home.querySelector(
    "#" + serviceId + ' a[href^="https://wa.me/"][aria-label^="Enquire Now"]',
  );
  if (!logo || !font || !serviceImage || !enquiry)
    throw new Error("Missing existing logo, font, service illustration or enquiry link");

  const title = guide.title + " | " + org.name;
  const metaFromHome = (property) =>
    home.querySelector('meta[property="' + property + '"]').getAttribute("content");
  const ogImage = absolute(serviceImage.getAttribute("src"), base);
  const ogAlt = serviceImage.alt;
  const metadata = {
    "og:title": title,
    "og:description": guide.description,
    "og:url": url,
    "og:type": "website",
    "og:image": ogImage,
    "og:image:alt": ogAlt,
    "og:image:width": guide.illustrationWidth,
    "og:image:height": guide.illustrationHeight,
    "og:image:type": "image/jpeg",
    "og:site_name": org.name,
    "og:locale": metaFromHome("og:locale"),
  };
  const twitter = {
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": guide.description,
    "twitter:image": ogImage,
    "twitter:image:alt": ogAlt,
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url + "#webpage",
        url,
        name: title,
        description: guide.description,
        isPartOf: { "@id": base + "#website" },
        about: { "@id": url + "#service" },
        inLanguage: "en",
      },
      {
        "@type": "Service",
        "@id": url + "#service",
        name: guide.title,
        serviceType: service.serviceType,
        description: guide.description,
        provider: { "@id": org["@id"] },
        areaServed: org.areaServed,
        image: service.image,
        url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: base },
          { "@type": "ListItem", position: 2, name: guide.title, item: url },
        ],
      },
    ],
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const css =
    fs.readFileSync(path.resolve(__dirname, "../src/lib/tekla-guide.css"), "utf8") +
    (guide.categories
      ? fs.readFileSync(path.resolve(__dirname, "../src/lib/signage-guide.css"), "utf8")
      : "");
  const fontHref = relative(font.getAttribute("href"));
  const imageHref = relative(serviceImage.getAttribute("src"));
  const logoHref = relative(logo.getAttribute("src"));
  const srcset = (img) =>
    (img.getAttribute("srcset") || "")
      .split(",")
      .filter(Boolean)
      .map((candidate) => {
        const [href, width] = candidate.trim().split(/\s+/);
        return relative(href) + " " + width;
      })
      .join(", ");
  const imageSet = srcset(serviceImage);
  const logoSet = srcset(logo);
  const ctaHref = enquiry.getAttribute("href");
  const cta =
    '<a class="cta" href="' +
    esc(ctaHref) +
    '" target="_blank" rel="noopener noreferrer">' +
    esc(guide.ctaLabel) +
    "</a>";
  const list = (items) => items.map((item) => "<li>" + esc(item) + "</li>").join("\n");
  const emirates = org.areaServed
    .filter((area) => area["@type"] === "AdministrativeArea")
    .map((area) => area.name);
  const catalog = guide.categories ? renderCatalog(guide, ctaHref) : "";
  const questions = guide.questions?.length
    ? `<section aria-labelledby="client-questions"><p class="eyebrow">Project questions</p><h2 id="client-questions">${esc(guide.qaTitle)}</h2><div class="question-list">${guide.questions.map((item) => '<article class="panel"><h3>' + esc(item.question) + '</h3><p>' + esc(item.answer) + '</p></article>').join("\n")}</div></section>`
    : "";
  const relatedGuides = [...new Map([...home.querySelectorAll("footer a[data-service-guide]")].map((link) => [absolute(link.getAttribute("href"), base), link.textContent.trim()])).entries()]
    .filter(([href]) => href !== url);
  const related = relatedGuides.length
    ? `<section aria-labelledby="related-guides"><h2 id="related-guides">Related SkalaUp services</h2><ul>${relatedGuides.map(([href, label]) => '<li><a href="' + esc(relative(href)) + '">' + esc(label) + '</a></li>').join("\n")}</ul></section>`
    : "";
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#12110f">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(guide.description)}">
  <link rel="canonical" href="${esc(url)}">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  ${Object.entries(metadata)
    .map(([name, value]) => '<meta property="' + name + '" content="' + esc(value) + '">')
    .join("\n  ")}
  ${Object.entries(twitter)
    .map(([name, value]) => '<meta name="' + name + '" content="' + esc(value) + '">')
    .join("\n  ")}
  <link rel="preload" as="font" href="${esc(fontHref)}" type="font/woff2" crossorigin>
  <script>try{if(localStorage.getItem("skalaup-theme")==="light")document.documentElement.dataset.theme="light"}catch{}</script>
  <style>@font-face {font-family:Manrope;src:url("${esc(fontHref)}") format("woff2");font-style:normal;font-weight:200 800;font-display:swap}
  ${css}</style>
  <script type="application/ld+json">${json}</script>
</head>
<body${catalog ? ' class="catalog-page"' : ""}>
<a class="skip" href="#main">Skip to content</a>
<header${catalog ? ' class="catalog-header"' : ""}>
  <div class="wrap">
    <a href="../" aria-label="${esc(org.name)} home"><img class="logo" src="${esc(logoHref)}" srcset="${esc(logoSet)}" sizes="(max-width: 760px) 138px, 174px" width="1024" height="367" alt="${esc(org.name)}"></a>
    <nav aria-label="Main navigation">${catalog ? '<a href="../">Home</a>' : ""}<a href="../#services">All services</a><a href="#quote">Project enquiry</a></nav>
  </div>
</header>
<main id="main" class="wrap">
  <section class="hero" aria-labelledby="heading">
    <div><p class="eyebrow">${esc(guide.eyebrow || "Structural steel & CAD detailing")}</p>
      <h1 id="heading">${esc(guide.heading)}</h1>
      <p>${esc(guide.intro)}</p><p>${esc(guide.audience)}</p>
      <a class="cta" href="#quote">Request a project quotation</a>${catalog ? ' <a href="#signage-types" style="display:inline-block;margin:12px">Explore signage types</a>' : ""}
    </div>
    <figure>
      <img src="${esc(imageHref)}" srcset="${esc(imageSet)}" sizes="(max-width: 760px) calc(100vw - 32px), 540px" alt="${esc(serviceImage.alt)}" width="${guide.illustrationWidth}" height="${guide.illustrationHeight}" fetchpriority="high">
      <figcaption>${esc(guide.illustrationCaption)}</figcaption>
    </figure>
  </section>
${catalog}  <section aria-labelledby="deliverables">
    <p class="eyebrow">Drawing package</p><h2 id="deliverables">What we can deliver</h2>
    <ul class="deliverables">${list(service.serviceType)}</ul>
  </section>
  <section aria-labelledby="scope">
    <h2 id="scope">${esc(guide.scopeTitle)}</h2><p>${esc(guide.scopeText)}</p>
    <div class="grid">${guide.stages.map((stage) => '<article class="panel"><h3>' + esc(stage.title) + "</h3><p>" + esc(stage.text) + "</p></article>").join("\n")}</div>
    <p class="note" style="margin-top:24px">${esc(guide.boundary)}</p>
  </section>
  <section aria-labelledby="markets">
    <h2 id="markets">Remote project support</h2><p>${esc(guide.markets)}</p>
    <p>UAE service coverage includes ${esc(emirates.join(", "))}.</p>
  </section>
${questions}\n  <section class="quote" id="quote" aria-labelledby="quote-heading">
    <h2 id="quote-heading">${esc(guide.quoteTitle)}</h2><p>${esc(guide.quoteIntro)}</p>
    <ul>${list(guide.quoteItems)}</ul>${cta}
  </section>
${related}\n</main>
<footer><div class="wrap"><span>${esc(org.name)} · Technical design &amp; digital services</span><a href="../#services">${esc(guide.secondaryLabel)}</a></div></footer>
${catalog ? '<script defer src="../signage-catalog/tabs.js"></script>\n' : ""}</body>
</html>
`;
  const destination = path.join(folder, rootPath, "index.html");
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
}

function renderCatalog(guide, ctaHref) {
  const jump = guide.categories
    .map(
      (category) =>
        `<a id="tab-${esc(category.id)}" href="#${esc(category.id)}" data-tab="${esc(category.id)}">${esc(category.tabLabel)}</a>`,
    )
    .join("\n");
  const fields = [
    ["Typical use", "use"],
    ["Why it matters", "benefit"],
    ["Material options", "material"],
    ["Illumination", "lighting"],
    ["Mounting concept", "mounting"],
    ["Example size", "example"],
  ];
  const groups = guide.categories
    .map(
      (
        category,
      ) => `<section class="signage-group" id="${esc(category.id)}" aria-labelledby="${esc(category.id)}-heading" data-tab-panel>
      <div class="signage-group-intro">
        <h3 id="${esc(category.id)}-heading">${esc(category.title)}</h3>
        <p>${esc(category.text)}</p>
      </div>
      <ul class="signage-types">${category.types
        .map((item, i) => {
          const enquiry = new URL(ctaHref);
          enquiry.searchParams.set(
            "text",
            "Hello SkalaUp, I am interested in " +
              item.name +
              " design and detailing. Please share a quotation for my project. Location: | Quantity: | Approximate size: ",
          );
          return `<li data-signage-type>
          <div class="signage-render" style="--col:${i % 3};--row:${Math.floor(i / 3)}"><img src="../signage-catalog/${esc(category.board)}.webp" width="1536" height="1024" loading="lazy" decoding="async" alt="${esc("Illustrative render of " + item.name)}"></div>
          <div class="signage-detail"><h4>${esc(item.name)}</h4>
          <dl>${fields.map(([label, key]) => `<dt>${label}</dt><dd>${esc(item[key])}</dd>`).join("")}</dl>
          <a class="type-enquiry" href="${esc(enquiry.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc("Enquire about " + item.name)}">Enquire about this type <span aria-hidden="true">↗</span></a></div>
        </li>`;
        })
        .join("\n")}</ul>
    </section>`,
    )
    .join("\n");
  return `  <section class="signage-catalog" id="signage-types" aria-labelledby="signage-types-heading">
    <p class="eyebrow">Signage selection guide</p>
    <h2 id="signage-types-heading">${esc(guide.typesHeading)}</h2>
    <p>${esc(guide.typesIntro)}</p>
    <p class="catalog-disclaimer">Concept renders and example dimensions are illustrative, not completed projects, brand affiliations or approved fabrication specifications. Final materials, lighting, fixing, accessibility and safety requirements depend on the project and specialist review.</p>
    <nav class="signage-jump" data-signage-tabs aria-label="Signage categories">${jump}</nav>
    ${groups}
    <div class="catalog-callout"><p>Planning a signage programme? Share your drawings, site details and required sign types so we can define your design package.</p><a class="cta" href="#quote">Discuss your project</a></div>
  </section>\n`;
}

module.exports = { renderGuide };
