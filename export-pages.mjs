// Export the prerendered TanStack Start site for the GitHub Pages project path.
import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const base = '/brightfolio'
const source = '.output/public'
const staging = '.output/pages'
await rm(staging, { recursive: true, force: true })
await mkdir(staging, { recursive: true })
for (const name of ['index.html', 'assets', 'favicon.svg', 'og-image.jpg', 'llms.txt', 'robots.txt', 'sitemap.xml']) {
  await cp(join(source, name), join(staging, name), { recursive: true })
}
const filenames = await readdir(join(staging, 'assets'))
let routerFound = false
for (const name of ['index.html', ...filenames.filter(x => x.endsWith('.js') || x.endsWith('.css')).map(x => 'assets/' + x)]) {
  const path = join(staging, name)
  const original = await readFile(path, 'utf8')
  // Vite and the server manifest both emit absolute URLs from the origin root.
  let text = original.replace(/(["'`(])\/(assets\/|favicon\.svg)/g, '$1' + base + '/$2')
  if (name.endsWith('.js')) {
    text = text.replace(/(\.update\(\{basepath:)([`"'])\2,serializationAdapters:/g, (_, start, q) => {
      routerFound = true
      return start + q + base + q + ',serializationAdapters:'
    }).replace(/(modulepreload[`"'],\w+=function\(\w+\)\{return)([`"'])\/\2\+/g, '$1$2' + base + '/$2+')
      .replace(/href:([`"'])\/\1/g, 'href:$1' + base + '/$1')
  }
  if (text !== original) await writeFile(path, text)
}
if (!routerFound) throw new Error('Check the TanStack router base path before publishing this build.')
await writeFile(join(staging, '.nojekyll'), '\n')
// Keep the prior export until the new files have passed the checks.
await rm('docs', { recursive: true, force: true })
await rename(staging, 'docs')
