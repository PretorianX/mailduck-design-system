#!/usr/bin/env node
/**
 * Rewrite relative imports/exports in dist/ so Node ESM consumers resolve them.
 * tsc with moduleResolution bundler emits extensionless and directory imports.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const SPEC_RE = /((?:from|import)\s*\(?\s*|export\s+\*\s+from\s+)(['"])(\.[^'"]+)\2/g;

function fixSpecifier(fromFile, spec) {
  const abs = path.resolve(path.dirname(fromFile), spec);
  if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
    const indexJs = path.join(abs, 'index.js');
    if (fs.existsSync(indexJs)) {
      return spec.endsWith('/') ? `${spec}index.js` : `${spec}/index.js`;
    }
  }
  if (fs.existsSync(`${abs}.js`)) {
    return `${spec}.js`;
  }
  if (fs.existsSync(abs) && abs.endsWith('.js')) {
    return spec;
  }
  return spec;
}

function fixStyledComponentsImports(source) {
  // Node ESM needs the named `styled` export; default import is a module namespace.
  return source
    .replace(
      /import\s+styled\s*,\s*\{([^}]+)\}\s+from\s+(['"])styled-components\2/g,
      (_m, named, q) => `import { styled,${named} } from ${q}styled-components${q}`,
    )
    .replace(
      /import\s+styled\s+from\s+(['"])styled-components\1/g,
      (_m, q) => `import { styled } from ${q}styled-components${q}`,
    );
}

function rewriteFile(file) {
  const original = fs.readFileSync(file, 'utf8');
  let updated = original.replace(SPEC_RE, (match, prefix, quote, spec) => {
    const next = fixSpecifier(file, spec);
    if (next === spec) return match;
    return `${prefix}${quote}${next}${quote}`;
  });
  updated = fixStyledComponentsImports(updated);
  if (updated !== original) {
    fs.writeFileSync(file, updated);
    return true;
  }
  return false;
}

let changed = 0;
for (const entry of fs.readdirSync(DIST, { recursive: true })) {
  if (!String(entry).endsWith('.js')) continue;
  const file = path.join(DIST, entry);
  if (!fs.statSync(file).isFile()) continue;
  if (rewriteFile(file)) changed += 1;
}

console.log(`fix-esm-imports: updated ${changed} files`);
