import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const outDir = path.join(root, 'docs/.vitepress/dist');
const sitemapPath = path.join(outDir, 'sitemap.xml');
const host = 'https://pages.wangyitu.tech';
const basePath = '/neo-open-server-docs';
const original = await readFile(sitemapPath, 'utf8');
const entries = original.split('<url>');
const declaration = entries.shift() ?? '';

function projectUrl(entry) {
  const match = entry.match(/^<loc>(.*?)<\/loc>/);
  if (!match) return entry;
  const pagePath = match[1].startsWith(host) ? match[1].slice(host.length) || '/' : match[1];
  const normalized = pagePath === '/' ? '/' : pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
  return `${host}${basePath}${normalized === '/' ? '/' : normalized}`;
}

const transformed = entries.map((entry) => {
  const match = entry.match(/^<loc>(.*?)<\/loc>/);
  return match ? entry.replace(match[0], `<loc>${projectUrl(entry)}</loc>`) : entry;
});
const kept = transformed.filter((entry) => {
  const match = entry.match(/^<loc>(.*?)<\/loc>/);
  return match?.[1] !== `${host}${basePath}/404`;
});
const updated = kept.length ? `${declaration}<url>${kept.join('<url>')}` : declaration;
await writeFile(sitemapPath, updated, 'utf8');
await writeFile(path.join(outDir, '.nojekyll'), '', 'utf8');
console.log(`Postprocessed sitemap: ${kept.length} URLs (${entries.length - kept.length} excluded).`);
