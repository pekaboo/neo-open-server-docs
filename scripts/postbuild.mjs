import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const sitemapPath = path.join(root, 'docs/.vitepress/dist/sitemap.xml');
const excludedPrefix = '<loc>https://docs.neo-open-server.wangyitu.tech/404</loc>';
const original = await readFile(sitemapPath, 'utf8');
const entries = original.split('<url>');
const declaration = entries.shift() ?? '';
const kept = entries.filter((entry) => !entry.startsWith(excludedPrefix));
const updated = kept.length ? `${declaration}<url>${kept.join('<url>')}` : declaration;
await writeFile(sitemapPath, updated, 'utf8');
console.log(`Postprocessed sitemap: ${kept.length} URLs (${entries.length - kept.length} excluded).`);
