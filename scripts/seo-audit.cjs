// Public checks only. No webmaster credentials or private search data in logs.
const fs = require("node:fs");
const tls = require("node:tls");
const { JSDOM } = require("jsdom");
const { chromium } = require("playwright-core");
const { graph, parse, generated, key } = require("./seo-files.cjs");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const state = JSON.parse(fs.readFileSync("seo-pages.json", "utf8"));
const base = "https://" + fs.readFileSync("docs/CNAME", "utf8").trim() + "/";
const origin = new URL(base);
const local = process.argv.includes("--local");
const root = local ? "http://127.0.0.1:8872/" : base;
const time = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dubai" });
const notes = [
  "# Public website checks",
  "",
  time + " Dubai time · " + (local ? "local preview" : base),
  "",
];
const errors = [];
const log = (str) => {
  notes.push("- " + str);
  console.log(str);
};
const issue = (message) => {
  errors.push(message);
  log("Check needed — " + message);
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const read = (p) => fs.readFileSync(p);
const hash = (b) => crypto.createHash("sha256").update(b).digest("hex");
function urlFor(url) {
  const u = new URL(url, base);
  assert.equal(u.origin, origin.origin, "URL outside this property");
  return new URL(u.pathname + u.search, root);
}
async function fetchSite(url, opts = {}) {
  let failure;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
        ...opts,
      });
      if (res.status < 500) return res;
      failure = Error("HTTP " + res.status + " on " + url);
    } catch (err) {
      failure = err;
    }
    await sleep(1500 * (i + 1));
  }
  throw failure;
}
async function get(url) {
  const res = await fetchSite(urlFor(url));
  if (res.status !== 200) throw Error(new URL(url, base).pathname + " returned HTTP " + res.status);
  return Buffer.from(await res.arrayBuffer());
}
async function verifyTLS(host) {
  const expiry = await new Promise((resolve, reject) => {
    const socket = tls.connect(
      { host, port: 443, servername: host, rejectUnauthorized: true },
      () => {
        resolve(Date.parse(socket.getPeerCertificate().valid_to));
        socket.end();
      },
    );
    socket.setTimeout(12000, () => socket.destroy(Error("TLS timeout")));
    socket.once("error", reject);
  });
  const days = Math.floor((expiry - Date.now()) / 86400000);
  if (!Number.isFinite(days) || days < 10)
    issue(host + " certificate expires in " + days + " days");
  else log(host + " certificate valid for " + days + " more days");
}
async function redirects() {
  const apex = origin.hostname;
  for (const url of [
    "http://" + apex + "/",
    "http://www." + apex + "/",
    "https://www." + apex + "/",
  ]) {
    let u = url;
    for (let i = 0; i < 5 && u !== base; i++) {
      const res = await fetchSite(u);
      const location = res.headers.get("location");
      if (![301, 302, 307, 308].includes(res.status) || !location) break;
      const next = new URL(location, u);
      if (
        ![apex, "www." + apex].includes(next.host) ||
        !["http:", "https:"].includes(next.protocol)
      )
        break;
      u = next.href;
    }
    if (u !== base) issue(url + " does not redirect to " + base);
    else log(url + " redirects to the HTTPS canonical");
  }
}
function analyze(doc, url, seen) {
  const at = new URL(url).pathname;
  const one = (selector, attr) => {
    const matches = [...doc.querySelectorAll(selector)];
    const value = (attr ? matches[0]?.getAttribute(attr) : matches[0]?.textContent)?.trim();
    if (matches.length !== 1 || !value) issue(at + " missing or duplicate " + selector);
    return value;
  };
  const title = one("title");
  const desc = one("meta[name=description]", "content");
  for (const val of [title, desc]) {
    if (seen.has(val)) issue("Repeated title or description on " + at);
    seen.add(val);
  }
  if (one("link[rel=canonical]", "href") !== url) issue("Canonical mismatch on " + at);
  if (
    [...doc.querySelectorAll("meta[name=robots],meta[name=googlebot]")].some((e) =>
      /\b(noindex|none)\b/i.test(e.content),
    )
  )
    issue(at + " blocked in meta robots");
  one("meta[name=viewport]", "content");
  const meta = {};
  for (const field of [
    "og:title",
    "og:description",
    "og:image",
    "og:image:alt",
    "og:image:width",
    "og:image:height",
    "og:url",
    "og:type",
    "og:locale",
    "og:site_name",
    "twitter:title",
    "twitter:description",
    "twitter:card",
    "twitter:image",
    "twitter:image:alt",
  ]) {
    meta[field] = one(
      "meta[" + (field.startsWith("og:") ? "property" : "name") + "='" + field + "']",
      "content",
    );
  }
  if (
    meta["og:url"] !== url ||
    !meta["og:image"]?.startsWith(base) ||
    meta["twitter:image"] !== meta["og:image"] ||
    meta["og:title"] !== title ||
    meta["twitter:title"] !== title ||
    meta["og:description"] !== desc ||
    meta["twitter:description"] !== desc
  )
    issue("Social metadata mismatch on " + at);
  if (doc.querySelectorAll("img:not([alt])").length) issue("Missing image alt on " + at);
  const data = graph(doc);
  if (!data.length) issue("Missing JSON-LD on " + at);
  if (url === base) {
    const offers = data.find((o) => o.hasOfferCatalog)?.hasOfferCatalog.itemListElement ?? [];
    if (!offers.length) issue("No services in structured data");
    for (const { itemOffered: s } of offers) {
      const id = new URL(s.url).hash.slice(1);
      if (!doc.getElementById(id) || !s.description || !s.name) issue("Invalid service " + id);
      const share = [...doc.querySelectorAll('a[href^="https://wa.me/?"]')].find((a) =>
        new URL(a.href).searchParams.get("text")?.endsWith(s.url),
      );
      if (!share) issue("Missing WhatsApp share for " + id);
    }
    const titles = [...doc.querySelectorAll(".project-title")].map((e) => e.textContent.trim());
    if (!titles.length || titles.length !== new Set(titles).size)
      issue("Missing or duplicate gallery projects");
    log(offers.length + " services and " + titles.length + " portfolio entries inspected");
  }
  return meta;
}
async function browserCheck(urls) {
  const executablePath =
    process.env.CHROME_PATH ||
    execFileSync("which", ["google-chrome"], { encoding: "utf8" }).trim();
  const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
  try {
    for (const url of urls) {
      const routeUrl = urlFor(url);
      const pathname = new URL(url).pathname;
      for (const width of [390, 1366]) {
        const page = await browser.newPage({
          viewport: { width, height: 860 },
          hasTouch: width < 500,
          isMobile: width < 500,
          reducedMotion: "reduce",
        });
        await page.route("**/*", (route) =>
          new URL(route.request().url()).origin === new URL(root).origin
            ? route.continue()
            : route.abort(),
        );
        page.on("pageerror", () => issue("Runtime error on " + pathname + " at " + width + " px"));
        page.on("response", (res) => {
          if (res.status() >= 400)
            issue("HTTP " + res.status() + " on " + new URL(res.url()).pathname);
        });
        await page.goto(routeUrl.href, { waitUntil: "load", timeout: 45000 });
        await page.evaluate(() => document.fonts.ready);
        const info = await page.evaluate(() => {
          const nav = performance.getEntriesByType("navigation")[0];
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            ms: Math.round(nav.loadEventEnd),
            ttfb: Math.round(nav.responseStart),
            h1: document.querySelectorAll("h1").length,
          };
        });
        if (info.overflow || info.h1 !== 1)
          issue("Layout or heading issue on " + pathname + " at " + width + " px");
        log(
          pathname +
            " · " +
            width +
            " px · load " +
            info.ms +
            " ms · TTFB " +
            info.ttfb +
            " ms (lab sample)",
        );
        if (width === 390) {
          const size = await page.evaluate(async () => {
            const img = new Image();
            img.src = document
              .querySelector('meta[property="og:image"]')
              .content.replace(/^https?:\/\/[^/]+\//, location.origin + "/");
            await img.decode();
            return [img.naturalWidth, img.naturalHeight].join("x");
          });
          const expected = await page.evaluate(() =>
            ["width", "height"]
              .map((k) => document.querySelector('meta[property="og:image:' + k + '"]').content)
              .join("x"),
          );
          if (size !== expected) issue("Open Graph dimensions are incorrect");
          log("Decoded social image " + size);
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}
async function fieldData() {
  try {
    const result = await fetch(
      "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&url=" +
        encodeURIComponent(base),
      { signal: AbortSignal.timeout(38000) },
    );
    if (!result.ok) throw Error("HTTP " + result.status);
    const data = await result.json();
    const experience = data.loadingExperience?.metrics
      ? data.loadingExperience
      : data.originLoadingExperience;
    const keys = [
      "LARGEST_CONTENTFUL_PAINT_MS",
      "INTERACTION_TO_NEXT_PAINT",
      "CUMULATIVE_LAYOUT_SHIFT_SCORE",
    ];
    if (!experience?.metrics) throw Error("insufficient field samples");
    log(
      "Chrome UX p75 · " +
        keys
          .map((key, i) => {
            const v = experience.metrics[key]?.percentile;
            return (
              ["LCP", "INP", "CLS"][i] +
              " " +
              (v == null ? "unavailable" : i === 2 ? v / 100 : v + " ms")
            );
          })
          .join(" · "),
    );
  } catch (e) {
    log(
      "Core Web Vitals field data unavailable (" +
        e.message +
        "). Check Search Console for field data.",
    );
  }
}
function changedURLs(sent, current) {
  return [...new Set([...Object.keys(current), ...Object.keys(sent)])].filter(
    (url) => sent[url] !== current[url],
  );
}
async function notify() {
  const file = ".indexnow-sent.json";
  const sent = fs.existsSync(file) ? JSON.parse(read(file)) : {};
  const current = Object.fromEntries(Object.entries(state).map(([url, v]) => [url, v.hash]));
  const changes = changedURLs(sent, current);
  if (!changes.length) {
    log("IndexNow · no changes to submit");
    return;
  }
  if (changes.length > 10000) throw Error("Split the IndexNow queue before submitting");
  for (const url of changes) {
    const u = urlFor(url);
    if (!current[url] && ![404, 410].includes((await fetchSite(u)).status))
      throw Error("Removal not yet published for " + u.pathname);
  }
  if ((await get(base + key + ".txt")).toString().trim() !== key)
    throw Error("IndexNow verification file mismatch");
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: origin.host,
      key,
      keyLocation: base + key + ".txt",
      urlList: changes,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (![200, 202].includes(r.status)) throw Error("IndexNow HTTP " + r.status);
  fs.writeFileSync(file, JSON.stringify(current));
  log(
    "IndexNow HTTP " +
      r.status +
      " · " +
      changes.length +
      " changed URL(s) submitted" +
      (r.status === 202 ? " · validation pending" : ""),
  );
}
async function audit() {
  const expected = generated("docs", state);
  assert.deepEqual(
    expected.pages,
    state,
    "Export content has changed. Rebuild the discovery files.",
  );
  for (const [file, body] of Object.entries(expected.files))
    assert.equal(read("docs/" + file).toString(), body, "Regenerate " + file);
  let homepage;
  const attempts = local ? 1 : 25;
  for (let i = 0; i < attempts; i++) {
    try {
      homepage = await get(base);
      if (hash(homepage) === hash(read("docs/index.html"))) break;
    } catch (err) {
      if (i + 1 === attempts) throw err;
    }
    if (i + 1 === attempts)
      throw Error("Publishing mismatch. Wait for Pages or check the active release.");
    await sleep(10000);
  }
  log("Homepage matches the release");
  if (!local) {
    for (const host of [origin.host, "www." + origin.host])
      await verifyTLS(host).catch((e) => issue("TLS " + e.message));
    await redirects().catch((e) => issue("Redirect check " + e.message));
  }
  for (const [file, body] of Object.entries(expected.files)) {
    const actual = (await get(base + file)).toString();
    if (actual !== body) issue(file + " does not match the build");
  }
  const sm = new JSDOM(expected.files["sitemap.xml"], { contentType: "text/xml" }).window.document;
  const urls = [...sm.querySelectorAll("loc")].map((e) => e.textContent);
  assert.deepEqual(urls, Object.keys(state), "Sitemap differs from the page register");
  log("Sitemap XML, robots, llms and IndexNow file checked · " + urls.length + " canonical URL(s)");
  const seen = new Set(),
    assets = new Set();
  for (const url of urls) {
    const doc = parse((url === base ? homepage : await get(url)).toString());
    const meta = analyze(doc, url, seen);
    assets.add(meta["og:image"]);
    for (const link of doc.querySelectorAll("a[href],img[src],script[src],link[rel=stylesheet]")) {
      const u = new URL(link.getAttribute("href") || link.getAttribute("src"), url);
      if (u.origin !== origin.origin) continue;
      if (
        u.hash &&
        u.pathname === new URL(url).pathname &&
        !doc.getElementById(decodeURIComponent(u.hash.slice(1)))
      )
        issue("Broken target " + u.hash);
      u.hash = "";
      if (!urls.includes(u.href)) assets.add(u.href);
    }
  }
  const list = [...assets];
  for (let a = 0; a < list.length; a += 5)
    await Promise.all(
      list.slice(a, a + 5).map(async (url) => {
        try {
          const b = await get(url);
          if (!b.length) issue("Empty resource " + url);
        } catch (e) {
          issue(e.message);
        }
      }),
    );
  log("Checked " + assets.size + " internal resources and links");
  await browserCheck(urls);
  if (
    !local &&
    !errors.length &&
    process.env.GITHUB_ACTIONS === "true" &&
    process.env.GITHUB_REF === "refs/heads/main"
  )
    await notify().catch((e) => issue(e.message));
  if (!local) await fieldData();
}
if (require.main === module)
  audit()
    .catch((err) => issue(String(err.message).split("\n")[0].slice(0, 200)))
    .finally(() => {
      notes.push(
        "",
        errors.length
          ? "**Action required** · " +
              errors.length +
              " issue(s). Inspect the checks above, correct the source and retest."
          : "**Passed** · no technical fixes required.",
        "",
        "Private search metrics are excluded from this public report. A successful submission does not guarantee indexing.",
      );
      fs.writeFileSync("seo-report.md", notes.join("\n") + "\n");
      if (process.env.GITHUB_STEP_SUMMARY)
        fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, notes.join("\n") + "\n");
      if (errors.length) process.exitCode = 1;
    });
module.exports = { analyze, changedURLs };
