import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

console.log('=== RUNNING COMPREHENSIVE DISK HTML ARTIFACT AUDIT ===\n');

const testResults = [];

function recordTest(name, passed, details) {
  testResults.push({ name, passed, details });
  const status = passed ? '[PASS]' : '[FAIL]';
  console.log(`${status} ${name}: ${details}`);
}

// 1. Hub Pages Back Button Check (#nav-back-btn hidden on hub pages)
const hubPages = [
  'index.html',
  'tools.html',
  'blog/index.html',
  'about.html',
  'contact.html'
];

hubPages.forEach(filePath => {
  const absolutePath = path.join(projectRoot, filePath);
  if (!fs.existsSync(absolutePath)) {
    recordTest(`Hub Page Exists: ${filePath}`, false, `File not found at ${absolutePath}`);
    return;
  }
  const content = fs.readFileSync(absolutePath, 'utf8');
  
  const navBackMatch = content.match(/<a[^>]*id="nav-back-btn"[^>]*>/i);
  if (!navBackMatch) {
    recordTest(`Hub Page Back Button Hidden: ${filePath}`, true, `#nav-back-btn is absent from DOM (hidden by default)`);
  } else {
    const navBackTag = navBackMatch[0];
    const isStyleHidden = /style="[^"]*display:\s*none;?[^"]*"/i.test(navBackTag);
    if (isStyleHidden) {
      recordTest(`Hub Page Back Button Hidden: ${filePath}`, true, `#nav-back-btn possesses style="display: none;"`);
    } else {
      recordTest(`Hub Page Back Button Hidden: ${filePath}`, false, `#nav-back-btn present but missing inline style="display: none;". Tag: ${navBackTag}`);
    }
  }
});

// 2. Filter Pills Check (.filter-pills on index.html and tools.html)
['index.html', 'tools.html'].forEach(filePath => {
  const absolutePath = path.join(projectRoot, filePath);
  const content = fs.readFileSync(absolutePath, 'utf8');
  const hasFilterPills = /class="[^"]*filter-pills[^"]*"/i.test(content) || /class='[^']*filter-pills[^']*'/i.test(content);
  if (hasFilterPills) {
    recordTest(`Filter Pills Check: ${filePath}`, true, `Element with class .filter-pills found`);
  } else {
    recordTest(`Filter Pills Check: ${filePath}`, false, `Missing .filter-pills class element`);
  }
});

// 3. Search Script Linked Check (search.js)
['index.html', 'tools.html'].forEach(filePath => {
  const absolutePath = path.join(projectRoot, filePath);
  const content = fs.readFileSync(absolutePath, 'utf8');
  const hasSearchScript = /<script[^>]*src="[^"]*search\.js[^"]*"[^>]*>/i.test(content);
  if (hasSearchScript) {
    recordTest(`Search Script Linked: ${filePath}`, true, `<script src="...search.js..."> found`);
  } else {
    recordTest(`Search Script Linked: ${filePath}`, false, `Missing search.js script tag link`);
  }
});

// 4. 107 Tool Cards & Material Symbols Icons Check in tools.html
const toolsHtmlPath = path.join(projectRoot, 'tools.html');
const toolsHtmlContent = fs.readFileSync(toolsHtmlPath, 'utf8');

const cardRegex = /<a\s+class="tool-card bento-card"[^>]*>([\s\S]*?)<\/a>/gi;
const cards = [];
let match;
while ((match = cardRegex.exec(toolsHtmlContent)) !== null) {
  cards.push({
    full: match[0],
    inner: match[1]
  });
}

recordTest(`Tool Card Count in tools.html`, cards.length === 107, `Found ${cards.length} tool cards in tools.html (expected 107)`);

let validIconCount = 0;
let invalidIcons = [];
const iconNamesSet = new Set();

cards.forEach((card, idx) => {
  const iconMatch = card.inner.match(/<span\s+class="material-symbols-outlined"[^>]*>([a-z0-9_]+)<\/span>/i);
  if (iconMatch && iconMatch[1] && iconMatch[1].trim().length > 0) {
    validIconCount++;
    iconNamesSet.add(iconMatch[1]);
  } else {
    invalidIcons.push({ idx: idx + 1, snippet: card.inner.substring(0, 100) });
  }
});

if (validIconCount === 107) {
  recordTest(`All 107 Tool Cards Material Symbols Icons (tools.html)`, true, `All 107 tool cards contain valid Material Symbols icon tags (Unique icons: ${iconNamesSet.size})`);
} else {
  recordTest(`All 107 Tool Cards Material Symbols Icons (tools.html)`, false, `${validIconCount}/107 valid icons. Invalid: ${JSON.stringify(invalidIcons)}`);
}

// 5. Tool Cards & Material Symbols Icons Check in index.html (Featured Tools Grid)
const indexHtmlPath = path.join(projectRoot, 'index.html');
const indexHtmlContent = fs.readFileSync(indexHtmlPath, 'utf8');

const indexCardRegex = /<a\s+class="tool-card bento-card"[^>]*>([\s\S]*?)<\/a>/gi;
const indexCards = [];
let indexMatch;
while ((indexMatch = indexCardRegex.exec(indexHtmlContent)) !== null) {
  indexCards.push({
    full: indexMatch[0],
    inner: indexMatch[1]
  });
}

recordTest(`Tool Card Count in index.html`, indexCards.length === 107, `Found ${indexCards.length} tool cards in index.html (expected 107)`);

let indexValidIconCount = 0;
indexCards.forEach(card => {
  const iconMatch = card.inner.match(/<span\s+class="material-symbols-outlined"[^>]*>([a-z0-9_]+)<\/span>/i);
  if (iconMatch && iconMatch[1] && iconMatch[1].trim().length > 0) {
    indexValidIconCount++;
  }
});

recordTest(`All 107 Tool Cards Material Symbols Icons (index.html)`, indexValidIconCount === 107, `All ${indexValidIconCount}/107 tool cards contain valid Material Symbols icon tags in index.html`);

// 6. Representative Tool Pages Inspection
const sampleToolFiles = [
  'tools/image-compressor.html',
  'tools/json-formatter.html',
  'tools/age-calculator.html',
  'tools/base64-encoder.html',
  'tools/qr-code-generator.html'
];

sampleToolFiles.forEach(tf => {
  const abs = path.join(projectRoot, tf);
  if (fs.existsSync(abs)) {
    const content = fs.readFileSync(abs, 'utf8');
    const hasBackBtn = /<a[^>]*id="nav-back-btn"[^>]*>/i.test(content);
    const hasIcon = /<span\s+class="material-symbols-outlined"[^>]*>[a-z0-9_]+<\/span>/i.test(content);
    recordTest(`Sample Tool Page Structure: ${tf}`, hasBackBtn && hasIcon, `Contains #nav-back-btn tag and Material Symbols icon tag`);
  }
});

// Summary
const totalTests = testResults.length;
const passedTests = testResults.filter(t => t.passed).length;
const failedTests = totalTests - passedTests;

console.log(`\nAudit Complete: ${passedTests}/${totalTests} Passed (${failedTests} Failed)`);

if (failedTests > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
