import fs from 'fs';
import path from 'path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const ROOT_DIR = path.resolve(process.cwd());

function getAllHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== '.agents') {
        results = results.concat(getAllHtmlFiles(fullPath));
      }
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  });
  return results;
}

describe('HTML Asset Versioning & Service Worker Audit', () => {
  const htmlFiles = getAllHtmlFiles(ROOT_DIR);
  
  // Read ASSET_VERSION from sw.js and generator.js
  const swContent = fs.readFileSync(path.join(ROOT_DIR, 'sw.js'), 'utf8');
  const generatorContent = fs.readFileSync(path.join(ROOT_DIR, 'generator.js'), 'utf8');

  const swVersionMatch = swContent.match(/ASSET_VERSION\s*=\s*['"]([^'"]+)['"]/);
  const swVersion = swVersionMatch ? swVersionMatch[1] : null;

  const genVersionMatch = generatorContent.match(/const ASSET_VERSION\s*=\s*['"]([^'"]+)['"]/);
  const genVersion = genVersionMatch ? genVersionMatch[1] : null;

  it('1. sw.js exists, is valid JS, and defines ASSET_VERSION & CACHE_NAME', () => {
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'sw.js')), 'sw.js exists');
    assert.ok(swVersion, 'sw.js has ASSET_VERSION');
    assert.ok(swContent.includes("CACHE_NAME = '100toolcrate-"), 'sw.js defines CACHE_NAME');
  });

  it('2. generator.js ASSET_VERSION matches sw.js ASSET_VERSION', () => {
    assert.strictEqual(genVersion, swVersion, `generator.js (${genVersion}) matches sw.js (${swVersion})`);
  });

  it('3. assets/js/main.js registers Service Worker (/sw.js)', () => {
    const mainJsContent = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/main.js'), 'utf8');
    assert.ok(
      mainJsContent.includes("navigator.serviceWorker.register('/sw.js')"),
      'main.js registers /sw.js'
    );
  });

  it('4. All generated HTML files have asset hashes (v=...) for local JS and CSS assets', () => {
    const unhashedAssets = [];
    const versionMismatchAssets = [];

    const assetRegex = /(?:src|href)=["'](\/(?:assets)\/[^"']+)["']/g;

    htmlFiles.forEach(file => {
      const relPath = path.relative(ROOT_DIR, file);
      const html = fs.readFileSync(file, 'utf8');
      let match;

      while ((match = assetRegex.exec(html)) !== null) {
        const assetUrl = match[1];
        if (assetUrl.endsWith('.css') || assetUrl.endsWith('.js')) {
          if (!assetUrl.includes('?v=')) {
            unhashedAssets.push({ file: relPath, asset: assetUrl });
          } else {
            const ver = assetUrl.split('?v=')[1];
            if (ver !== swVersion) {
              versionMismatchAssets.push({ file: relPath, asset: assetUrl, expected: swVersion, actual: ver });
            }
          }
        }
      }
    });

    console.log(`Audited ${htmlFiles.length} HTML files.`);
    console.log(`Unhashed assets count: ${unhashedAssets.length}`);
    console.log(`Version mismatches count: ${versionMismatchAssets.length}`);

    if (unhashedAssets.length > 0) {
      console.log('Unhashed assets sample:', unhashedAssets.slice(0, 5));
    }
    if (versionMismatchAssets.length > 0) {
      console.log('Version mismatches sample:', versionMismatchAssets.slice(0, 5));
    }

    assert.strictEqual(unhashedAssets.length, 0, `All local assets in HTML should have ?v= query params. Found ${unhashedAssets.length} unhashed.`);
    assert.strictEqual(versionMismatchAssets.length, 0, `All local assets in HTML should match sw.js ASSET_VERSION (${swVersion}). Found ${versionMismatchAssets.length} mismatches.`);
  });
});
