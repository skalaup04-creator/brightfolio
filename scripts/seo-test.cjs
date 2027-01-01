const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { generated, indexable, parse } = require("./seo-files.cjs");
const { changedURLs } = require("./seo-audit.cjs");
const base = "https://" + fs.readFileSync("docs/CNAME", "utf8").trim() + "/";
const sample = (url, extra = "") => parse('<link rel="canonical" href="' + url + '">' + extra);
test("future prerendered pages require a unique self-canonical destination", () => {
  assert.equal(
    indexable("services/design/index.html", sample(base + "services/design/"), base),
    base + "services/design/",
  );
  for (const doc of [
    sample(base),
    sample(base + "#design"),
    sample(base + "design/?x=1"),
    sample("https://example.org/design/"),
    sample(base + "design/", '<meta name="robots" content="noindex,follow">'),
    sample(base + "design/", '<meta http-equiv="refresh" content="0">'),
  ]) {
    assert.equal(indexable("design/index.html", doc, base), undefined);
  }
  assert.equal(indexable("private/index.html", sample(base + "private/"), base), undefined);
});
test("identical exports keep modification dates, services, social links and projects", () => {
  const state = JSON.parse(fs.readFileSync("seo-pages.json", "utf8"));
  const { pages, files } = generated("docs", state, "2099-01-01");
  assert.deepEqual(pages, state);
  for (const [name, content] of Object.entries(files))
    assert.equal(fs.readFileSync("docs/" + name, "utf8"), content);
  const links = files["llms.txt"];
  for (const label of [
    "AutoCAD",
    "Tekla Structures",
    "Wayfinding Totem",
    "Poster Series",
    "Responsive Business Website",
    "Umm Al Quwain",
    "linkedin.com",
    "WhatsApp",
  ])
    assert(links.includes(label));
  assert(!links.includes("Studio Website"));
  assert(!files["sitemap.xml"].includes("#"));
});
test("IndexNow includes changed, deleted and newly added URLs, skipping unchanged ones", () => {
  assert.deepEqual(
    changedURLs({ first: 1, old: 1, same: 7 }, { same: 7, first: 2, added: 5 }).sort(),
    ["added", "first", "old"],
  );
  assert.deepEqual(changedURLs({ first: 1 }, { first: 1 }), []);
});

test("Tekla guide is a standalone, linked indexable page with genuine service scope", () => {
  const url = base + "tekla-steel-detailing/";
  const doc = parse(fs.readFileSync("docs/tekla-steel-detailing/index.html", "utf8"));
  const home = parse(fs.readFileSync("docs/index.html", "utf8"));
  const state = JSON.parse(fs.readFileSync("seo-pages.json", "utf8"));
  assert.equal(indexable("tekla-steel-detailing/index.html", doc, base), url);
  assert.ok(state[url]);
  assert.equal(doc.querySelectorAll("h1").length, 1);
  assert.match(doc.querySelector("h1").textContent, /Tekla steel detailing/);
  assert.match(doc.querySelector("figcaption").textContent, /illustration/);
  assert.equal(
    new URL(
      home.querySelector('[data-service-guide="tekla-structures"]').getAttribute("href"),
      base,
    ).href,
    url,
  );
  assert.notEqual(doc.title, home.title);
  assert.ok(doc.body.textContent.includes("Approximate steel tonnage"));
  assert.ok(doc.body.textContent.includes("Umm Al Quwain"));
  assert.ok(doc.body.textContent.includes("Saudi Arabia"));
  assert.ok(doc.body.textContent.includes("Switzerland"));
  assert.ok(doc.body.textContent.includes("Australia"));
  assert.ok(fs.readFileSync("docs/llms.txt", "utf8").includes(url));
  assert.ok(fs.readFileSync("docs/sitemap.xml", "utf8").includes(url));
  const homeEnquiry = home.querySelector('#tekla-structures a[aria-label^="Enquire Now"]');
  assert.equal(
    doc.querySelector("#quote a.cta").getAttribute("href"),
    homeEnquiry.getAttribute("href"),
  );
});

test("signage guide includes the complete catalogue, uses, benefits and quotation link", () => {
  const url = base + "signage-design/";
  const doc = parse(fs.readFileSync("docs/signage-design/index.html", "utf8"));
  const home = parse(fs.readFileSync("docs/index.html", "utf8"));
  const state = JSON.parse(fs.readFileSync("seo-pages.json", "utf8"));
  const guide = require("../src/lib/signage-guide.json");
  assert.equal(indexable("signage-design/index.html", doc, base), url);
  assert.ok(state[url]);
  assert.equal(doc.querySelectorAll("h1").length, 1);
  const card = home.querySelector('#signage a[data-service-guide="signage"]');
  assert.equal(new URL(card.getAttribute("href"), base).href, url);
  assert.notEqual(doc.title, home.title);
  const items = [...doc.querySelectorAll("[data-signage-type]")];
  const expected = guide.categories.flatMap((category) => category.types);
  assert.equal(items.length, expected.length);
  assert.equal(new Set(expected.map((item) => item.name)).size, expected.length);
  items.forEach((element, i) => {
    assert.equal(element.querySelector("h4").textContent, expected[i].name);
    assert.deepEqual(
      [...element.querySelectorAll("dd")].map((dd) => dd.textContent),
      [
        expected[i].use,
        expected[i].benefit,
        expected[i].material,
        expected[i].lighting,
        expected[i].mounting,
        expected[i].example,
      ],
    );
    assert.ok(expected[i].use && expected[i].benefit);
  });
  assert.equal(doc.querySelectorAll(".signage-jump a").length, guide.categories.length);
  assert.equal(guide.categories.length, 8);
  assert.equal(items.length, 48);
  const panels = [...doc.querySelectorAll("[data-tab-panel]")];
  assert.equal(panels.length, 8);
  assert.equal(doc.querySelectorAll(".signage-render img[alt]").length, 48);
  panels.forEach((panel, i) => {
    assert.equal(panel.id, guide.categories[i].id);
    assert.equal(panel.querySelectorAll("[data-signage-type]").length, 6);
    const image = panel.querySelector(".signage-render img");
    assert.equal(
      image.getAttribute("src"),
      "../signage-catalog/" + guide.categories[i].board + ".webp",
    );
    assert.ok(fs.existsSync("docs/signage-catalog/" + guide.categories[i].board + ".webp"));
  });
  assert.equal(doc.querySelector("header a").getAttribute("href"), "../");
  assert.ok(doc.querySelector('script[src="../signage-catalog/tabs.js"]'));
  assert.ok(fs.existsSync("docs/signage-catalog/tabs.js"));
  for (const item of items) {
    const enquiry = new URL(item.querySelector("a.type-enquiry").href);
    assert.equal(enquiry.origin, "https://wa.me");
    assert.ok(enquiry.searchParams.get("text").includes(item.querySelector("h4").textContent));
  }
  assert.ok(fs.readFileSync("docs/llms.txt", "utf8").includes(url));
  assert.ok(fs.readFileSync("docs/sitemap.xml", "utf8").includes(url));
  const homeEnquiry = home.querySelector('#signage a[aria-label^="Enquire Now"]');
  assert.equal(
    doc.querySelector("#quote a.cta").getAttribute("href"),
    homeEnquiry.getAttribute("href"),
  );
});

test("new exhibition and joinery guides have standalone canonical pages and genuine scope", () => {
  const home = parse(fs.readFileSync("docs/index.html", "utf8"));
  const state = JSON.parse(fs.readFileSync("seo-pages.json", "utf8"));
  for (const [service, slug, source] of [
    ["exhibition", "exhibition-stand-design", "../src/lib/exhibition-guide.json"],
    ["joinery", "joinery-shop-drawings", "../src/lib/joinery-guide.json"],
  ]) {
    const url = base + slug + "/";
    const doc = parse(fs.readFileSync("docs/" + slug + "/index.html", "utf8"));
    const guide = require(source);
    assert.equal(indexable(slug + "/index.html", doc, base), url);
    assert.ok(state[url]);
    assert.equal(doc.querySelectorAll("h1").length, 1);
    assert.equal(doc.querySelector("h1").textContent, guide.heading);
    assert.match(doc.querySelector("figcaption").textContent, /concept illustration/);
    assert.equal(new URL(home.querySelector('footer a[data-service-guide="' + service + '"]').getAttribute("href"), base).href, url);
    assert.equal(doc.querySelector("#quote a.cta").getAttribute("href"), home.querySelector('#' + service + ' a[aria-label^="Enquire Now"]').getAttribute("href"));
    assert.equal(doc.querySelectorAll(".question-list article").length, guide.questions.length);
    assert.ok(doc.querySelector('nav a[href="../#services"]'));
    assert.ok(fs.readFileSync("docs/sitemap.xml", "utf8").includes(url));
    assert.ok(fs.readFileSync("docs/llms.txt", "utf8").includes(url));
    for (const link of doc.querySelectorAll("section[aria-labelledby='related-guides'] a")) {
      const href = new URL(link.getAttribute("href"), url).href;
      assert.ok(state[href] && href !== url);
    }
  }
});
test("Tekla buyer questions and related service destinations are public, not hidden", () => {
  const doc = parse(fs.readFileSync("docs/tekla-steel-detailing/index.html", "utf8"));
  assert.equal(doc.querySelectorAll(".question-list article").length, 4);
  assert.match(doc.querySelector(".question-list").textContent, /appointed engineer/);
  assert.ok(doc.querySelector('a[href="../exhibition-stand-design/"]'));
  assert.ok(doc.querySelector('a[href="../joinery-shop-drawings/"]'));
});
