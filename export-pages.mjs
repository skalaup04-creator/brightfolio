// Export the prerendered site for either the GitHub project URL or the custom domain.
import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import seo from './scripts/seo-files.cjs'
import guide from './scripts/tekla-guide.cjs'
import signageGuide from './scripts/signage-guide.cjs'
import serviceGuide from './scripts/service-guide.cjs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)

const source = '.output/public'
const staging = '.output/pages'
await rm(staging, { recursive: true, force: true })
await mkdir(staging, { recursive: true })
const pages = (await readdir(source, {recursive:true})).filter(name => name.endsWith('.html') && !name.startsWith('assets/'))
for (const name of [...pages, 'assets', 'signage-catalog', 'favicon.svg', 'og-image.jpg', 'manrope-license.txt', 'newsreader-license.txt', 'greeting-calendar.json', 'llms.txt', 'robots.txt', 'sitemap.xml']) {
  await cp(join(source, name), join(staging, name), { recursive: true })
}
// Rebuild the sitemap and machine-readable overview from the finished HTML.
// GitHub creates this file when the custom domain is attached in Pages settings.
if (existsSync('docs/CNAME')) await cp('docs/CNAME', join(staging, 'CNAME'))
const filenames = await readdir(join(staging, 'assets'))
let routerFound = false
for (const name of ['index.html', ...filenames.filter(x => x.endsWith('.js') || x.endsWith('.css')).map(x => 'assets/' + x)]) {
  const path = join(staging, name)
  const original = await readFile(path, 'utf8')
  // All pages use section anchors on one document, so relative paths work at both URLs.
  // Font URLs in stylesheets resolve relative to assets/. SSR srcset candidates
  // after the first comma and lazy chunks must resolve relative to the document.
  let text = name.endsWith('.css')
    ? original.replace(/url\((["']?)\/assets\//g, 'url($1./')
    : original.replace(/(["'`(]|, )\/(assets\/|favicon\.svg)/g, '$1./$2')
  if (name.endsWith('.js')) {
    text = text.replace(/(\.update\(\{basepath:)([`"'])\2,serializationAdapters:/g, (_, start) => {
      routerFound = true
      return start + '(location.pathname.startsWith("/brightfolio/")?"/brightfolio":""),serializationAdapters:'
    }).replace(/href:([`"'])\/\1/g, 'href:$1./$1')
    if (name.startsWith('assets/preload-helper-')) {
      text = text.replace(/function\((\w+)\)\{return([`"'])\/\2\+\1\}/, 'function($1){return new URL($1,document.baseURI).href}')
      if (!text.includes('document.baseURI')) throw new Error('Review the Vite preload helper before publishing.')
    }
  }
  if (text !== original) await writeFile(path, text)
}
if (!routerFound) throw new Error('Review the router base path before publishing this build.')
await writeFile(join(staging, '.nojekyll'), '\n')
guide.render(staging)
signageGuide.render(staging)
serviceGuide.renderGuide(staging, 'exhibition', require('./src/lib/exhibition-guide.json'))
serviceGuide.renderGuide(staging, 'joinery', require('./src/lib/joinery-guide.json'))
seo.generate(staging)
await rm('docs', { recursive: true, force: true })
await rename(staging, 'docs')
