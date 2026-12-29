// Vite fingerprints both source and derivative URLs. Match by the original filename
// before bundling so neither the markup nor this lookup depends on the hash format.
const originals = import.meta.glob<string>("../assets/*.{jpg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});
const variants = import.meta.glob<string>("../assets/responsive/*.webp", {
  eager: true,
  query: "?url&no-inline",
  import: "default",
});
const sets = new Map<string, string[]>();
for (const [path, url] of Object.entries(variants)) {
  const match = path.match(/\/responsive\/(.+)\.(\d+)\.webp$/);
  if (!match) continue;
  const original = originals["../assets/" + match[1]];
  if (!original) continue;
  const set = sets.get(original) ?? [];
  set.push(url + " " + match[2] + "w");
  sets.set(original, set);
}

export function responsiveImage(src: string, sizes: string) {
  const sources = sets.get(src);
  return sources ? { src, srcSet: sources.join(", "), sizes } : { src };
}
