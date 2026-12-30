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
