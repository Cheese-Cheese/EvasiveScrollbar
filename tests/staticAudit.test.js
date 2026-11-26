import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function collectFiles(dir, extensions) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(fullPath, extensions)));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

test('TC-15: zero forbidden native dialog calls (alert/confirm/prompt) across all .js and .html files', async () => {
  const files = await collectFiles(ROOT_DIR, ['.js', '.html']);
  const forbiddenDialogRegex = new RegExp('\\b(?:alert|confirm|prompt)\\s*\\(', 'g');
  const violations = [];

  for (const filePath of files) {
    const content = await fs.readFile(filePath, 'utf8');
    const matches = content.match(forbiddenDialogRegex);
    if (matches) {
      violations.push(`${path.relative(ROOT_DIR, filePath)}: ${matches.join(', ')}`);
    }
  }

  assert.deepEqual(violations, []);
});

test('TC-16: zero root-absolute local asset paths in index.html and CSS files', async () => {
  const cssFiles = await collectFiles(path.join(ROOT_DIR, 'styles'), ['.css']);
  const targetFiles = [path.join(ROOT_DIR, 'index.html'), ...cssFiles];

  const htmlRootPathRegex = /(?:href|src)\s*=\s*["']\//gi;
  const cssRootUrlRegex = /url\(\s*["']?\//gi;
  const violations = [];

  for (const filePath of targetFiles) {
    const content = await fs.readFile(filePath, 'utf8');
    const htmlMatches = content.match(htmlRootPathRegex) || [];
    const cssMatches = content.match(cssRootUrlRegex) || [];
    if (htmlMatches.length > 0 || cssMatches.length > 0) {
      violations.push(
        `${path.relative(ROOT_DIR, filePath)}: ${[...htmlMatches, ...cssMatches].join(', ')}`
      );
    }
  }

  assert.deepEqual(violations, []);
});
