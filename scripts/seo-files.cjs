// Generate discovery files from prerendered pages, not from URLs guessed from filters.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { JSDOM } = require("jsdom");
const read = (file) => fs.readFileSync(file, "utf8");
const lines = (list) => list.join("\n") + "\n";
const urlFor = (doc, selector, attr = "content") => doc.querySelector(selector)?.getAttribute(attr);
const xml = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const digest = (data) => crypto.createHash("sha256").update(data).digest("hex");
const key = "2adf6d6bba8163a9c21a465b62a10495";
const today = () => new Date().toISOString().slice(0, 10);
const parse = (html) => new JSDOM(html).window.document;
const graph = (doc) =>
  [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap((el) => {
    const json = JSON.parse(el.textContent);
    return json["@graph"] || [json];
  });
function fingerprint(doc, imageHash) {
  const root = doc.querySelector("main") || doc.body;
  const markup = [...root.querySelectorAll("img,a")].map((e) => [
    e.getAttribute("alt"),
    e.getAttribute("src"),
    e.getAttribute("href"),
  ]);
  const metadata = [...doc.querySelectorAll("meta[property^='og:'],meta[name='description']")].map(
    (e) => e.content,
  );
  return digest(
    JSON.stringify([
      doc.title,
      root.textContent.replace(/\s+/g, " ").trim(),
      markup,
      metadata,
      graph(doc),
      imageHash,
    ]),
  );
}
function indexable(file, doc, base) {
  if (
    /(^|\/)(404|500|_.*|admin|private|preview|drafts?)(\/|\.html)/i.test(file) ||
    doc.querySelector('meta[http-equiv="refresh" i]') ||
    [...doc.querySelectorAll('meta[name="robots" i],meta[name="googlebot" i]')].some((e) =>
      /\b(noindex|none)\b/i.test(e.content),
    )
  )
    return;
  const canonical = urlFor(doc, 'link[rel="canonical"]', "href");
  const expected = new URL(file.replace(/(^|\/)index\.html$/, "$1"), base);
  if (!canonical || !canonical.startsWith(base) || /[?#]/.test(canonical)) return;
  if (
    canonical !== expected.href &&
    !(file.endsWith("/index.html") && canonical + "/" === expected.href)
  )
    return;
  return canonical;
}
function generated(folder, previous = {}, date = today()) {
  const home = parse(read(path.join(folder, "index.html")));
  const base = urlFor(home, 'link[rel="canonical"]', "href");
  if (!base || new URL(base).origin + "/" !== base || !base.startsWith("https://"))
    throw Error("Homepage canonical must be the HTTPS root");
  const org = graph(home).find((item) => item.hasOfferCatalog);
  if (!org || org.url !== base) throw Error("Missing organisation data or canonical mismatch");
  const pages = {};
  const guides = [];
  const img = digest(fs.readFileSync(path.join(folder, "og-image.jpg")));
  for (const file of fs
    .readdirSync(folder, { recursive: true })
    .map((f) => f.split(path.sep).join("/"))
    .sort()) {
    if (!file.endsWith(".html") || file.startsWith("assets/")) continue;
    const doc = file === "index.html" ? home : parse(read(path.join(folder, file)));
    const url = indexable(file, doc, base);
    if (!url || pages[url]) continue;
    const hash = fingerprint(doc, img);
    pages[url] = { hash, lastmod: previous[url]?.hash === hash ? previous[url].lastmod : date };
    if (url !== base)
      guides.push({ url, title: doc.title, description: urlFor(doc, "meta[name=description]") });
  }
  if (!pages[base]) throw Error("Homepage is excluded from indexing");
  const sitemap = lines([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Object.entries(pages).map(
      ([url, item]) =>
        "  <url><loc>" + xml(url) + "</loc><lastmod>" + item.lastmod + "</lastmod></url>",
    ),
    "</urlset>",
  ]);
  const robots = lines(["User-agent: *", "Allow: /", "", "Sitemap: " + base + "sitemap.xml"]);
  const link = (name, url) => "[" + name + "](" + url + ")";
  const sections = [...home.querySelectorAll("footer a[href^='#']")].filter(
    (a) => a.textContent.trim() && home.querySelector('section[id="' + a.hash.slice(1) + '"]'),
  );
  const services = org.hasOfferCatalog.itemListElement.map((o) => o.itemOffered);
  const portfolio = [...home.querySelectorAll(".project-title")].map((t) => t.textContent.trim());
  const regions = org.areaServed
    .filter((a) => a["@type"] === "AdministrativeArea")
    .map((a) => a.name);
  const countries = org.areaServed.filter((a) => a["@type"] === "Country").map((a) => a.name);
  const llms = lines([
    "# " + org.name,
    "",
    "> " + org.description,
    "",
    "- " + link("Official website", base),
    "- " + link("Sitemap", base + "sitemap.xml"),
    "",
    "## Service areas",
    "",
    "Remote project support: " +
      new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(countries) +
      ". UAE coverage includes " +
      regions.join(", ") +
      ".",
    "",
    "## Services",
    "",
    home.querySelector("#about .about-detail p").textContent,
    "",
    ...services.map(
      (s) =>
        "- " + link(s.name, s.url) + " — " + s.description + " " + s.serviceType.join(" · ") + ".",
    ),
    "",
    ...(guides.length
      ? [
          "## Dedicated service guides",
          "",
          ...guides.map((g) => "- " + link(g.title, g.url) + " — " + g.description),
          "",
        ]
      : []),
    "## Technical workflow",
    "",
    ...Array.from(home.querySelectorAll(".workflow-card")).map(
      (e) =>
        "- " +
        e.querySelector("h3")?.textContent +
        " — " +
        e.querySelector(".workflow-body > p")?.textContent,
    ),
    "",
    "## Website sections",
    "",
    ...sections.map(
      (a) => "- " + link(a.textContent.trim(), new URL(a.getAttribute("href"), base).href),
    ),
    "",
    "## Selected Work",
    "",
    link("Portfolio", base + "#portfolio") + " includes the following design concepts.",
    "",
    ...portfolio.map((t) => "- " + t),
    "",
    "## Contact",
    "",
    "- " + link(org.email, "mailto:" + org.email),
    ...org.contactPoint.map(
      (c) =>
        "- " +
        link(
          "WhatsApp (" + c.areaServed + ") " + c.telephone,
          "https://wa.me/" + c.telephone.slice(1),
        ),
    ),
    "",
    "## Official profiles",
    "",
    ...org.sameAs.map((url) => "- " + link(new URL(url).hostname.replace(/^www\./, ""), url)),
  ]);
  if (/undefined|\[object Object\]/.test(llms)) throw Error("Incomplete llms.txt");
  return {
    pages,
    files: {
      "sitemap.xml": sitemap,
      "robots.txt": robots,
      "llms.txt": llms,
      [key + ".txt"]: key + "\n",
    },
  };
}
function generate(folder) {
  const state = "seo-pages.json";
  const previous = fs.existsSync(state) ? JSON.parse(read(state)) : {};
  const { pages, files } = generated(folder, previous);
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(folder, name), content);
    if (name !== key + ".txt") fs.writeFileSync(path.join("public", name), content);
  }
  fs.writeFileSync(state, JSON.stringify(pages, null, 2) + "\n");
}
module.exports = { parse, graph, generated, generate, key, indexable, fingerprint };
if (require.main === module) generate(process.argv[2] || "docs");
