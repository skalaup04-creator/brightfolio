// Export the prerendered site for either the GitHub project URL or the custom domain.
import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const source = '.output/public'
const staging = '.output/pages'
await rm(staging, { recursive: true, force: true })
await mkdir(staging, { recursive: true })
for (const name of ['index.html', 'assets', 'favicon.svg', 'og-image.jpg', 'llms.txt', 'robots.txt', 'sitemap.xml']) {
  await cp(join(source, name), join(staging, name), { recursive: true })
}
// GitHub creates this file when the custom domain is attached in Pages settings.
if (existsSync('docs/CNAME')) await cp('docs/CNAME', join(staging, 'CNAME'))
const filenames = await readdir(join(staging, 'assets'))
let routerFound = false
for (const name of ['index.html', ...filenames.filter(x => x.endsWith('.js') || x.endsWith('.css')).map(x => 'assets/' + x)]) {
  const path = join(staging, name)
  const original = await readFile(path, 'utf8')
  // All pages use section anchors on one document, so relative paths work at both URLs.
  let text = original.replace(/(["'`(])\/(assets\/|favicon\.svg)/g, '$1./$2')
  if (name.endsWith('.js')) {
    text = text.replace(/(\.update\(\{basepath:)([`"'])\2,serializationAdapters:/g, (_, start) => {
      routerFound = true
      return start + '(location.pathname.startsWith("/brightfolio/")?"/brightfolio":""),serializationAdapters:'
    }).replace(/(modulepreload[`"'],\w+=function\(\w+\)\{return)([`"'])\/\2\+/g, '$1$2./$2+')
      .replace(/href:([`"'])\/\1/g, 'href:$1./$1')
  }
  if (text !== original) await writeFile(path, text)
}
if (!routerFound) throw new Error('Review the router base path before publishing this build.')
await writeFile(join(staging, '.nojekyll'), '\n')
await rm('docs', { recursive: true, force: true })
await rename(staging, 'docs')
