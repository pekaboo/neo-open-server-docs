import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const docsDir = path.join(root, 'docs');
const publicDir = path.join(docsDir, 'public');
const siteOrigin = 'https://pages.wangyitu.tech/neo-open-server-docs';

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public') continue;
      files.push(...await walk(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files;
}

function frontmatter(raw) {
  if (!raw.startsWith('---\n')) return {};
  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) return {};
  const data = {};
  for (const line of raw.slice(4, end).split('\n')) {
    const match = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (match && !['layout', 'lastUpdated'].includes(match[1])) {
      data[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
  return data;
}

function pageUrl(file) {
  const relative = path.relative(docsDir, file).replaceAll('\\', '/');
  if (relative === 'index.md') return `${siteOrigin}/`;
  return `${siteOrigin}/${relative.replace(/\.md$/, '')}`;
}

const files = (await walk(docsDir)).sort((a, b) => {
  const aIndex = path.relative(docsDir, a) === 'index.md' ? 0 : 1;
  const bIndex = path.relative(docsDir, b) === 'index.md' ? 0 : 1;
  return aIndex - bIndex || a.localeCompare(b);
});

const pages = [];
for (const file of files) {
  const raw = await readFile(file, 'utf8');
  const metadata = frontmatter(raw);
  if (path.relative(docsDir, file) === '404.md') continue;
  pages.push({
    title: metadata.title || path.basename(file, '.md'),
    description: metadata.description || '',
    url: pageUrl(file),
    raw
  });
}

const index = [
  '# Neo Open Server Documentation',
  '',
  `> ${siteOrigin} — task-oriented product documentation for Neo Open Server, an edge-native API platform on Cloudflare Workers.`,
  '',
  'The site covers Quick APIs, sandboxed Functions, scoped API Apps, OAuth, CodeVault sync, multi-provider storage, usage quotas, and production operations.',
  '',
  '## Pages',
  '',
  ...pages.flatMap((page) => [`- [${page.title}](${page.url}): ${page.description}`]),
  '',
  '## Policy',
  '',
  '- Public documentation describes stable user-visible behavior.',
  '- Credentials and customer data are never included in examples.',
  '- Internal implementation plans and engineering reviews are not published here.',
  ''
].join('\n');

const full = [
  `# Neo Open Server Documentation (full text)`,
  '',
  `> Source: ${siteOrigin}. Generated from the documentation repository Markdown sources.`,
  '',
  ...pages.flatMap((page) => [
    `## ${page.title}`,
    '',
    `URL: ${page.url}`,
    '',
    page.description ? `${page.description}\n` : '',
    page.raw.trim(),
    '',
    '---',
    ''
  ])
].join('\n');

await mkdir(publicDir, { recursive: true });
await writeFile(path.join(publicDir, 'llms.txt'), `${index}\n`, 'utf8');
await writeFile(path.join(publicDir, 'llms-full.txt'), `${full}\n`, 'utf8');
console.log(`Generated AI distribution files for ${pages.length} pages.`);
