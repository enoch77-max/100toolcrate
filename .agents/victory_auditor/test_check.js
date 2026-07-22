import fs from 'fs';
import path from 'path';

const ROOT_DIR = path.resolve(process.cwd());

function getWorkspaceHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    if (file.startsWith('.')) return; // Skip hidden dirs like .kilo, .git, .agents
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file !== 'node_modules') {
        results = results.concat(getWorkspaceHtmlFiles(fullPath));
      }
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  });
  return results;
}

const swContent = fs.readFileSync(path.join(ROOT_DIR, 'sw.js'), 'utf8');
const swVersionMatch = swContent.match(/ASSET_VERSION\s*=\s*['"]([^'"]+)['"]/);
const swVersion = swVersionMatch ? swVersionMatch[1] : null;

console.log('Target swVersion:', swVersion);

const htmlFiles = getWorkspaceHtmlFiles(ROOT_DIR);
console.log('Total project workspace HTML files:', htmlFiles.length);

const mismatches = [];
const assetRegex = /(?:src|href)=["'](\/(?:assets)\/[^"']+)["']/g;

htmlFiles.forEach(file => {
  const relPath = path.relative(ROOT_DIR, file);
  const html = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = assetRegex.exec(html)) !== null) {
    const assetUrl = match[1];
    const cleanAsset = assetUrl.split('?')[0];
    if (cleanAsset.endsWith('.css') || cleanAsset.endsWith('.js')) {
      if (!assetUrl.includes('?v=')) {
        mismatches.push({ file: relPath, asset: assetUrl, reason: 'unhashed' });
      } else {
        const ver = assetUrl.split('?v=')[1];
        if (ver !== swVersion) {
          mismatches.push({ file: relPath, asset: assetUrl, expected: swVersion, actual: ver, reason: 'version_mismatch' });
        }
      }
    }
  }
});

console.log('Total mismatches in workspace HTML files:', mismatches.length);
mismatches.forEach(m => console.log(m));
