import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const docsDir = path.join(root, 'docs');
const failures = [];
const warnings = [];

const requiredPages = [
  'index.md',
  '404.md',
  'getting-started/introduction.md',
  'getting-started/local-development.md',
  'getting-started/first-api.md',
  'concepts/architecture.md',
  'concepts/accounts-and-workspaces.md',
  'concepts/authentication.md',
  'concepts/authorization.md',
  'build/quick-apis/create.md',
  'build/quick-apis/records.md',
  'build/quick-apis/openapi.md',
  'build/functions/create-and-publish.md',
  'build/functions/bindings.md',
  'build/functions/diagnostics.md',
  'integrate/api-apps.md',
  'integrate/call-quick-api.md',
  'integrate/call-function.md',
  'integrate/oauth.md',
  'integrate/codevault.md',
  'storage/overview.md',
  'storage/providers/s3-compatible.md',
  'storage/providers/cloudinary.md',
  'storage/providers/github.md',
  'usage/overview.md',
  'usage/alerts.md',
  'operations/deployment.md',
  'operations/configuration.md',
  'operations/migrations.md',
  'operations/rollback.md',
  'operations/security.md',
  'api/errors.md',
  'api/authentication.md',
  'api/quick-api.md',
  'api/function.md',
  'api/storage.md',
  'api/oauth.md',
  'api/codevault.md',
  'about/changelog.md'
];

async function walk(dir) {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

function parseFrontmatter(raw) {
  if (!raw.startsWith('---\n')) return { data: {}, body: raw };
  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) return { data: {}, body: raw };
  const lines = raw.slice(4, end).split('\n');
  const data = {};
  for (const line of lines) {
    const match = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (match) data[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
  return { data, body: raw.slice(end + 5) };
}

function pageExists(link) {
  if (!link.startsWith('/')) return true;
  const clean = link.split('#')[0].split('?')[0];
  if (!clean || clean.startsWith('//')) return true;
  return existsSync(path.join(docsDir, `${clean.replace(/^\//, '')}.md`)) ||
    existsSync(path.join(docsDir, clean.replace(/^\//, ''), 'index.md'));
}

for (const page of requiredPages) {
  if (!existsSync(path.join(docsDir, page))) failures.push(`Missing required page: docs/${page}`);
}

const pages = await walk(docsDir);
if (!pages.length) failures.push('No Markdown pages found under docs/');

for (const file of pages) {
  const relative = path.relative(docsDir, file).replaceAll('\\', '/');
  if (relative.includes('/plans/')) failures.push(`Public docs must not contain implementation plans: ${relative}`);
  const raw = await readFile(file, 'utf8');
  const { data, body } = parseFrontmatter(raw);
  if (!data.title) failures.push(`${relative}: missing frontmatter title`);
  if (!data.description) failures.push(`${relative}: missing frontmatter description`);
  if (data.description && (data.description.length < 20 || data.description.length > 185)) {
    failures.push(`${relative}: description must be 20–185 characters`);
  }
  if (!/^#\s+\S+/m.test(body)) failures.push(`${relative}: missing H1`);
  if (/\bTODO\b|\bTBD\b|Lorem ipsum/.test(body)) failures.push(`${relative}: contains unresolved placeholder`);
  const links = [...body.matchAll(/\[[^\]]+\]\(([^)\s]+)[^)]*\)/g)].map(match => match[1]);
  for (const link of links) {
    if (/^(https?:|mailto:|mailto:|#|\/assets\/|\/images\/)/i.test(link)) continue;
    if (!pageExists(link)) failures.push(`${relative}: broken internal link ${link}`);
  }
  const source = body.length;
  if (relative !== 'index.md' && source < 700) warnings.push(`${relative}: page is short (${source} chars); consider expanding it.`);
}

if (warnings.length) {
  console.warn('Warnings:');
  for (const warning of warnings) console.warn(`- ${warning}`);
}
if (failures.length) {
  console.error('Documentation checks failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`Documentation checks passed (${pages.length} Markdown pages).`);
