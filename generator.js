
import fs from 'fs';
import path from 'path';

// Load tools data
const toolsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'tools.json'), 'utf8'));
const SITE_LAST_UPDATED = '2026-06-06';
const ASSET_VERSION = '2026-07-21-stitch-final';
const TOOL_UI_TEMPLATE_VERSION = 'tool-ui-2026-05-26-current';
const ADSENSE_CLIENT_ID = process.env.ADSENSE_CLIENT_ID || '';
const adsenseScript = ADSENSE_CLIENT_ID
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escapeHtml(ADSENSE_CLIENT_ID)}" crossorigin="anonymous"></script>`
  : '';

// Canonical future-tool UI contract:
// - Every generated tool page must use this shared shell.
// - Tool-specific behavior belongs in assets/js/tools-logic.js.
// - Shared visual treatment belongs in assets/css/style.css.
// Do not hand-roll older per-tool upload panels or page wrappers in generated HTML.

// HTML escape utility to prevent XSS
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Common layout partials
const head = `
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/assets/favicon.png">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'><rect x='43' y='10' width='14' height='40' rx='2' fill='%2306b6d4'/><polygon points='50,95 5,70 5,35 50,60' fill='%230a2a5e'/><polygon points='50,95 95,70 95,35 50,60' fill='%230a2a5e'/></svg>">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#4f46e5">
<meta name="msvalidate.01" content="ABE9D58FD670A809B29645CC7CCA575E" />
<link rel="api-catalog" type="application/linkset+json" href="/.well-known/api-catalog">
<link rel="service-doc" type="text/html" href="/docs/api">
<link rel="mcp-server-card" type="application/json" href="/.well-known/mcp/server-card.json">
<link rel="agent-skills" type="application/json" href="/.well-known/agent-skills/index.json">
<link rel="dns-prefetch" href="https://fonts.googleapis.com">
<link rel="dns-prefetch" href="https://fonts.gstatic.com">
<link rel="dns-prefetch" href="https://cdnjs.cloudflare.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400..900&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400..900&display=swap"></noscript>
${adsenseScript}
<link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_VERSION}">
<script src="/assets/js/theme.js?v=${ASSET_VERSION}"></script>
<script src="/assets/js/webmcp.js?v=${ASSET_VERSION}" defer></script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "6aa3328b8b2c4002bbcc18d0f5215960"}'></script><!-- End Cloudflare Web Analytics -->
`;

// Logo HTML using the uploaded banner image
const logoHtml = `
<div style="display: flex; align-items: center; gap: 0.5rem;">
  <img src="/assets/logo.png" alt="100ToolCrate Logo" style="height: 2.85rem; width: auto; transition: transform 0.2s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" />
  <span style="font-size: 1.5rem; font-weight: 800; letter-spacing: -0.5px; white-space: nowrap;">
    <span style="color: var(--primary);">100</span><span style="color: var(--text-color);">ToolCrate</span>
  </span>
</div>
`;

// Added a category section to the header via a simple dropdown or just links
const header = `
<header class="header">
  <div class="container navbar">
    <div class="nav-left">
      <button class="menu-toggle" aria-label="Toggle navigation"><span></span><span></span><span></span></button>
      <a href="/" class="logo text-decoration-none">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <img src="/assets/logo.png" alt="100ToolCrate Logo" style="height: 3rem; width: auto; filter: drop-shadow(0 0 8px rgba(0,229,255,0.4)); transition: transform 0.2s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" />
          <span style="font-size: 1.6rem; font-weight: 800; letter-spacing: -0.5px; white-space: nowrap; background: linear-gradient(to right, var(--primary), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
            100ToolCrate
          </span>
        </div>
      </a>
    </div>
    <nav class="nav-links">
      <a href="/">Home</a>
      <div class="dropdown">
        <a href="/tools.html" class="dropbtn">Categories <svg fill="none" class="dropdown-icon" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></a>
        <div class="dropdown-content">
          <a href="/tools?cat=image">Image Tools</a>
          <a href="/tools?cat=pdf">PDF Tools</a>
          <a href="/tools?cat=text">Text Tools</a>
          <a href="/tools?cat=seo">SEO Tools</a>
          <a href="/tools?cat=qr">QR Tools</a>
          <a href="/tools?cat=dev">Dev Tools</a>
          <a href="/tools?cat=calc">Calculators</a>
        </div>
      </div>
      <a href="/blog/index.html">Blog</a>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
    </nav>
    <div class="nav-right">
      <button id="themeToggle" aria-label="Toggle Dark Mode" class="theme-btn">
        <svg fill="none" class="w-5 h-5" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
      </button>
    </div>
  </div>
</header>
`;

const footer = `

<footer class="footer">
  <div class="container footer-content">
    <div class="footer-brand">
       <h3>100ToolCrate</h3>
       <p>100 Free Online Tools in One Place - 100ToolCrate</p>
    </div>
    <div class="footer-column">
       <h4>Alternatives</h4>
       <a href="/alternatives/smallseotools-alternative">SmallSEOTools Alternative</a>
       <a href="/alternatives/ilovepdf-alternative">iLovePDF Alternative</a>
       <a href="/alternatives/10015-io-alternative">10015.io Alternative</a>
       <a href="/alternatives/tinywow-alternative">TinyWow Alternative</a>
       <a href="/alternatives/duplichecker-alternative">DupliChecker Alternative</a>
    </div>
    <div class="footer-column">
       <h4>Legal & Info</h4>
       <a href="/about">About</a>
       <a href="/contact">Contact</a>
       <a href="/privacy-policy">Privacy Policy</a>
       <a href="/terms">Terms of Service</a>
       <a href="/disclaimer">Disclaimer</a>
    </div>
  </div>
</footer>
<script src="/assets/js/main.js?v=${ASSET_VERSION}" defer></script>
`;

const vibrantColors = [
  { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6', hoverBg: '#3b82f6', hoverText: '#ffffff' }, // blue
  { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444', hoverBg: '#ef4444', hoverText: '#ffffff' }, // red
  { bg: 'rgba(16, 185, 129, 0.15)', text: '#10b981', hoverBg: '#10b981', hoverText: '#ffffff' }, // green
  { bg: 'rgba(139, 92, 246, 0.15)', text: '#8b5cf6', hoverBg: '#8b5cf6', hoverText: '#ffffff' }, // purple
  { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b', hoverBg: '#f59e0b', hoverText: '#ffffff' }, // amber
  { bg: 'rgba(236, 72, 153, 0.15)', text: '#ec4899', hoverBg: '#ec4899', hoverText: '#ffffff' }, // pink
  { bg: 'rgba(6, 182, 212, 0.15)', text: '#06b6d4', hoverBg: '#06b6d4', hoverText: '#ffffff' }, // cyan
];

function getIconForTool(title, cat) {
  const t = title.toLowerCase();
  
  if (t.includes('compress') || t.includes('minify') || t.includes('reduce')) return 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4 4m4-4v12'; 
  if (t.includes('resize') || t.includes('crop')) return 'M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4';
  if (t.includes('convert') || /\bto\b/.test(t)) return 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4';
  if (t.includes('color') || t.includes('palette') || t.includes('gradient')) return 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01';
  if (t.includes('qr') || t.includes('barcode')) return 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z';
  if (t.includes('format') || t.includes('beautif') || t.includes('clean')) return 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4';
  if (t.includes('calc') || t.includes('count') || t.includes('percent')) return 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z';
  if (t.includes('password') || t.includes('lock') || t.includes('secure')) return 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z';
  if (t.includes('link') || t.includes('url')) return 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1';
  
  if (cat === 'Image') return 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 002-2H6a2 2 0 00-2 2v12a2 2 0 002 2z';
  if (cat === 'PDF') return 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z';
  if (cat === 'Text') return 'M4 6h16M4 12h16M4 18h7';
  if (cat === 'SEO') return 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z';
  if (cat === 'Dev') return 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4';
  
  return 'M13 10V3L4 14h7v7l9-11h-7z'; // default bolt
}

function getToolHtml(t, index) {
  // Use index to pick a reliable colorful palette
  const colorNode = vibrantColors[(parseInt(index) || 0) % vibrantColors.length];
  const iconPath = getIconForTool(t.title, t.cat);

  return `
    <a href="/tools/${escapeHtml(t.id)}" class="tool-card group" data-category="${escapeHtml(t.cat.toLowerCase())}" data-tool-id="${escapeHtml(t.id)}">
       <div class="icon-box" style="--icon-bg:${colorNode.bg}; --icon-text:${colorNode.text}; --icon-hover-bg:${colorNode.hoverBg}; --icon-hover-text:${colorNode.hoverText};">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${iconPath}"></path></svg>
       </div>
       <h3>${escapeHtml(t.title)}</h3>
       <p>${escapeHtml(t.desc)}</p>
     </a>
  `.trim();
}

// 1. Generate Tool Pages
function getCdnScripts(cat) {
  const scripts = [];
  if (cat === 'PDF') {
    scripts.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js" integrity="sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e" crossorigin="anonymous"></script>');
    scripts.push('<script src="https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js" crossorigin="anonymous"></script>');
  }
  if (cat === 'QR') {
    scripts.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" integrity="sha384-3zSEDfvllQohrq0PHL1fOXJuC/jSOO34H46t6UQfobFOmxE5BpjjaIJY5F2/bMnU" crossorigin="anonymous"></script>');
  }
  return scripts.join('\n  ');
}

// Canonical tool page template used for all current and future generated tools.
const toolTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  ${head}
  <title>{{seoTitle}}</title>
  <meta name="description" content="{{seoDesc}}">
  <meta property="og:title" content="{{seoTitle}}">
  <meta property="og:description" content="{{seoDesc}}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://100toolcrate.com/tools/{{id}}">
  <meta property="og:site_name" content="100ToolCrate">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{{seoTitle}}">
  <meta name="twitter:description" content="{{seoDesc}}">
  <link rel="canonical" href="https://100toolcrate.com/tools/{{id}}">
  <script type="application/ld+json">
  {{schemas}}
  </script>
  {{cdnScripts}}
</head>
<body>
  ${header}
  <main class="container tool-page">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/" class="back-btn">&larr; Back</a>
      <span class="divider">|</span>
      <a href="/">Home</a> &gt; <a href="/tools.html">Tools</a> &gt; <a href="/tools?cat={{catLower}}">{{cat}}</a> &gt; <span>{{title}}</span>
    </nav>
    <article class="card">
      <h1 class="tool-title">{{title}}</h1>
      <p class="tool-desc">{{desc}}</p>
      <div id="tool-app-container" data-tool-id="{{id}}" data-category="{{cat}}" data-title="{{title}}" data-ui-template="${TOOL_UI_TEMPLATE_VERSION}">
         <p>Loading tool...</p>
      </div>
    </article>
    <section class="tool-content-seo content-box">
      {{content}}
    </section>
    <section class="tool-faqs content-box">
      <h2>Frequently Asked Questions</h2>
      <div class="faq-list">
        {{faqs}}
      </div>
    </section>
    {{relatedTools}}
  </main>
  ${footer}
  <script src="/assets/js/tools-logic.js?v=${ASSET_VERSION}" defer></script>
</body>
</html>
`;

if (!fs.existsSync(path.join(process.cwd(), 'tools'))) {
  fs.mkdirSync(path.join(process.cwd(), 'tools'));
}

// Generate unique SEO content per tool
function generateToolContent(tool) {
  const cat = tool.cat;
  const title = tool.title;
  const desc = tool.desc;
  const id = tool.id;
  const lower = title.toLowerCase();

  const catDescriptions = {
    'Image': 'This image tool runs entirely in your browser. Upload an image using the drag-and-drop area and process it instantly — nothing leaves your device. All image tools support JPG, PNG, WebP, and most common formats.',
    'PDF': 'This PDF tool processes your document locally — no uploads to any server. Upload your PDF and get results immediately. All PDF tools respect your privacy and work completely offline.',
    'Text': 'This text tool works instantly in your browser. Paste or type your content and see real-time results — no data is stored or transmitted.',
    'SEO': 'This SEO tool analyzes content directly in your browser. Get instant diagnostics for meta tags, keywords, and social previews — perfect for content creators and marketers.',
    'QR': 'This QR tool generates or scans codes entirely in your browser. Create QR codes for URLs, WiFi, contacts, labels, and more — no data leaves your device.',
    'Dev': 'This developer tool processes code locally in your browser. Format, validate, convert, or minify — all processing happens client-side with zero data sent anywhere.',
    'Calc': 'This calculator runs entirely in your browser. Instant results for financial, mathematical, and conversion calculations — fully private and accurate.'
  };

  const formatInstructions = {
    'Image': {
      input: 'Upload your image by dragging and dropping it into the upload area, or click to browse. Images up to 10 MB are accepted.',
      step3: 'Use the on-screen controls to set your preferences (quality, dimensions, format, etc.).',
      step4: 'Click the action button — the tool processes your image entirely in your browser.',
      note: 'Maximum file size for images is 10 MB.'
    },
    'PDF': {
      input: 'Upload your PDF by dragging and dropping it into the upload area, or click to browse. PDF files up to 20 MB are accepted.',
      step3: 'Adjust any options like page ranges, rotation, or compression settings.',
      step4: 'Click the action button — the tool processes your PDF entirely in your browser.',
      note: 'Maximum file size for PDFs is 20 MB.'
    },
    'Text': {
      input: 'Type or paste your text into the input field above.',
      step3: 'Adjust any settings like case transformation, sorting, or formatting options.',
      step4: 'Click the action button — the tool processes your text instantly.',
      note: 'All text processing happens locally in your browser.'
    },
    'SEO': {
      input: 'Enter your URL, text, or keyword into the input field above.',
      step3: 'Review the analysis parameters or options if available.',
      step4: 'Click the action button — the tool analyzes your content instantly.',
      note: 'Analysis happens entirely in your browser.'
    },
    'QR': {
      input: 'Enter your URL, text, or data into the input field above.',
      step3: 'Customize size, colors, or data type if options are available.',
      step4: 'Click the generate button — your QR code is created instantly.',
      note: 'QR codes are generated locally. You can download or share them.'
    },
    'Dev': {
      input: 'Paste your code or data into the input field above.',
      step3: 'Choose formatting or conversion options if available.',
      step4: 'Click the action button — your code is processed instantly.',
      note: 'Code processing is entirely client-side. Your data stays private.'
    },
    'Calc': {
      input: 'Enter your values into the input fields above.',
      step3: 'Review the calculation parameters.',
      step4: 'Click the calculate button — results appear instantly.',
      note: 'All calculations happen in your browser. Results are private.'
    }
  };

  const fi = formatInstructions[cat] || formatInstructions['Text'];


  return `
    <h2>About the ${title}</h2>
    <p>${desc} ${catDescriptions[cat] || 'This tool works entirely in your browser — no data leaves your device.'}</p>
    ${fi.note ? `<p style="margin-bottom:0.75rem;font-size:0.85rem;color:var(--text-muted);"><svg style="width:16px;height:16px;vertical-align:middle;margin-right:0.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>${fi.note}</p>` : ''}

    <h3>How to Use the ${title}</h3>
    <ol style="padding-left:1.25rem;margin-bottom:1rem;">
      <li style="margin-bottom:0.5rem;"><strong>Open the tool</strong> — it loads instantly in your browser. No installation or registration needed.</li>
      <li style="margin-bottom:0.5rem;"><strong>Provide your input</strong> — ${fi.input}</li>
      <li style="margin-bottom:0.5rem;"><strong>Configure settings</strong> — ${fi.step3}</li>
      <li style="margin-bottom:0.5rem;"><strong>Process</strong> — ${fi.step4}</li>
      <li><strong>Get your result</strong> — view, copy, or download your output instantly.</li>
    </ol>

    <h3>Why Choose Our ${title}?</h3>
    <ul style="padding-left:1.25rem;margin-bottom:1rem;">
      <li style="margin-bottom:0.4rem;"><strong>100% Free</strong> — No hidden fees, no premium tiers, no registration required. All 100+ tools on this site are completely free.</li>
      <li style="margin-bottom:0.4rem;"><strong>Private & Secure</strong> — Everything processes locally in your browser. Your files and data never leave your device. We never see, store, or transmit your content.</li>
      <li style="margin-bottom:0.4rem;"><strong>No Installation</strong> — Works directly in your browser on any device. No plugins, no downloads, no setup.</li>
      <li style="margin-bottom:0.4rem;"><strong>Fast Results</strong> — Instant client-side processing with no server latency. Get your output in seconds.</li>
      <li><strong>Works Offline</strong> — Installable as a PWA. Use our tools even without an internet connection.</li>
    </ul>
    <p><em>Your privacy matters. Close the tab and your data is permanently gone — nothing is stored on our servers. For more details, read our <a href="/privacy-policy">Privacy Policy</a>.</em></p>
  `;
}

// Generate related tools section for internal linking
function generateRelatedTools(tool) {
  const cat = tool.cat.toLowerCase();
  const sameCategory = toolsData.filter(t => t.cat.toLowerCase() === cat && t.id !== tool.id);
  if (sameCategory.length < 2) return '';

  const seed = Array.from(tool.id).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const pickStable = (items, count) => {
    if (items.length <= count) return items;
    const start = seed % items.length;
    return Array.from({ length: count }, (_, i) => items[(start + i) % items.length]);
  };

  // Pick 4 related tools from same category + 2 across categories.
  const fromCat = pickStable(sameCategory, 4);
  const fromOther = pickStable(toolsData.filter(t => t.cat.toLowerCase() !== cat), 2);
  const all = [...fromCat, ...fromOther];

  return `
    <section class="content-box" style="margin-top:1.5rem;">
      <h2 style="margin-bottom:1rem;">Related Tools You Might Like</h2>
      <div class="tools-grid" style="margin-top:0;">
        ${all.map(t => getToolHtml(t, toolsData.indexOf(t))).join('')}
      </div>
    </section>
  `;
}

toolsData.forEach(tool => {
  let html = toolTemplate;
  html = html.replace(/{{title}}/g, escapeHtml(tool.title));
  html = html.replace(/{{desc}}/g, escapeHtml(tool.desc));
  html = html.replace(/{{id}}/g, escapeHtml(tool.id));
  html = html.replace(/{{cat}}/g, escapeHtml(tool.cat));
  html = html.replace(/{{catLower}}/g, escapeHtml(tool.cat.toLowerCase()));
  html = html.replace(/{{seoTitle}}/g, escapeHtml(tool.seoTitle));
  html = html.replace(/{{seoDesc}}/g, escapeHtml(tool.seoDesc));
  html = html.replace(/{{cdnScripts}}/g, getCdnScripts(tool.cat));

  // Auto-generate unique content for every tool
  html = html.replace(/{{content}}/g, tool.content || generateToolContent(tool));

  // Generate related tools section
  html = html.replace(/{{relatedTools}}/g, generateRelatedTools(tool));

  let faqsHtml = '';
  let faqMainEntity = [];
  if (tool.faqs) {
    tool.faqs.forEach(f => {
      faqsHtml += `<details class="faq-item"><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`;
      faqMainEntity.push({
        "@type": "Question",
        "name": escapeHtml(f.q),
        "acceptedAnswer": {
          "@type": "Answer",
          "text": escapeHtml(f.a)
        }
      });
    });
  }
  html = html.replace(/{{faqs}}/g, faqsHtml);

  // Generate Schemas
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": tool.title,
      "description": tool.seoDesc,
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "All",
      "url": `https://100toolcrate.com/tools/${tool.id}`,
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://100toolcrate.com/" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://100toolcrate.com/tools" },
        { "@type": "ListItem", "position": 3, "name": tool.cat, "item": `https://100toolcrate.com/tools?cat=${tool.cat.toLowerCase()}` },
        { "@type": "ListItem", "position": 4, "name": tool.title, "item": `https://100toolcrate.com/tools/${tool.id}` }
      ]
    }
  ];
  if (faqMainEntity.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqMainEntity
    });
  }
  html = html.replace(/{{schemas}}/g, JSON.stringify(schemas, null, 2));


  fs.writeFileSync(path.join(process.cwd(), 'tools', `${tool.id}.html`), html);
});

// 2. Generate Static Pages
function writePage(filename, title, content) {
  const cleanPath = filename.replace('.html', '');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  ${head}
  <title>${escapeHtml(title)} - 100ToolCrate</title>
  <meta property="og:title" content="${escapeHtml(title)} - 100ToolCrate">
  <meta property="og:site_name" content="100ToolCrate">
  <meta property="og:type" content="website">
  <link rel="canonical" href="https://100toolcrate.com/${cleanPath}">
</head>
<body>
  ${header}
  <main class="container py-4 content-box" style="margin-top: 1rem;">
    <div style="margin-bottom: 1rem;">
        <a href="/" class="back-btn">&larr; Back</a>
    </div>
    <h1>${escapeHtml(title)}</h1>
    ${content}
  </main>
  ${footer}
</body>
</html>`;
  fs.writeFileSync(path.join(process.cwd(), filename), html);
}

writePage('privacy-policy.html', 'Privacy Policy', `<p><strong>Last Updated:</strong> ${SITE_LAST_UPDATED}</p>

<h2>1. Introduction</h2>
<p>100ToolCrate ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we handle information when you visit <a href="https://100toolcrate.com">100toolcrate.com</a> and use our tools.</p>

<h2>2. Information We Do NOT Collect</h2>
<p>We do <strong>not</strong> collect, store, or transmit your files, documents, images, PDFs, text, code, or any content you process using our tools. All tool processing occurs <strong>entirely in your web browser</strong>. Your data never leaves your device. We have no access to it.</p>

<h2>3. Information We Collect</h2>

<h3>3.1 Automatically Collected Information</h3>
<p>Like most websites, our server may log basic technical information when you visit, including: IP address, browser type, device type, referring URL, pages visited, and timestamp. This information is used for security monitoring and is not linked to any personal identity.</p>

<h3>3.2 Tool Usage Statistics</h3>
<p>We maintain anonymous counters of how many times each tool is opened. This tells us "Image Compressor was used 50 times today" — nothing more. No personal data, no file content, no user identity is associated with these counts.</p>

<h3>3.3 Cookies</h3>
<p>We use a single functional cookie to remember your theme preference (dark mode or light mode). This cookie contains no personal information and is stored locally in your browser. You can clear it at any time through your browser settings.</p>

<h2>4. Third-Party Services</h2>

<h3>4.1 Google Fonts</h3>
<p>We use Google Fonts for typography. When you load our pages, your browser connects to Google's servers to download font files. Google may log this request. For details, see <a href="https://policies.google.com/privacy" rel="noopener">Google's Privacy Policy</a>.</p>

<h3>4.2 CDN Resources</h3>
<p>Some tools (PDF and QR tools) load JavaScript libraries from Cloudflare CDN (cdnjs.cloudflare.com). These are served with Subresource Integrity (SRI) hashes for security. Cloudflare may log these requests per their privacy policy.</p>

<h3>4.3 Google AdSense (Future)</h3>
<p>We may display advertisements via Google AdSense. Google uses cookies to serve ads based on prior visits to our site and other sites. You can opt out of personalized advertising by visiting <a href="https://adssettings.google.com" rel="noopener">Google Ads Settings</a>. For details on how Google uses data, see <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">How Google Uses Information From Sites</a>.</p>

<h2>5. Data Retention</h2>
<p>Anonymous tool usage counters are retained indefinitely for trend analysis. Server logs may be retained for up to 30 days for security purposes. No user-uploaded content is ever stored — it exists only in your browser's memory and is deleted when you close the tab.</p>

<h2>6. Your Rights</h2>

<h3>6.1 GDPR Rights (EU/EEA Users)</h3>
<p>If you are in the European Economic Area, you have the right to access, rectify, or request deletion of any personal data we may hold. Since we do not collect personal data beyond server logs, there is typically nothing to access or delete. Contact us for any GDPR inquiries.</p>

<h3>6.2 CCPA Rights (California Users)</h3>
<p>California residents have the right to know what personal information is collected, request deletion, and opt out of its sale. We do not sell personal information. We do not collect personal information beyond anonymous server logs. Contact us for any CCPA inquiries.</p>

<h3>6.3 COPPA (Children's Privacy)</h3>
<p>Our site is not directed to children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided personal information, please contact us so we can delete it.</p>

<h2>7. Data Security</h2>
<p>We implement technical measures including HTTPS encryption, Content Security Policy headers, and Subresource Integrity checks to protect data in transit. Since tools process data locally on your device, your content is inherently protected from server-side breaches — it never reaches our servers.</p>

<h2>8. Contact Information</h2>
<p>For privacy-related inquiries, contact us at <a href="mailto:contact@100toolcrate.com">contact@100toolcrate.com</a>.</p>
<p><strong>Address:</strong> King Abdulaziz Street, Postal Code 32211, Dammam, Eastern Province, Saudi Arabia.</p>

<h2>9. Changes to This Policy</h2>
<p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated date. We encourage you to review this policy periodically.</p>`);

writePage('contact.html', 'Contact Us', `<p>We'd love to hear from you. Whether you have a question, found a bug, or want to discuss a partnership — reach out and we'll get back to you as soon as possible.</p>

<h2>Email</h2>
<p><strong>General inquiries:</strong> <a href="mailto:contact@100toolcrate.com">contact@100toolcrate.com</a></p>
<p>We typically respond within 24-48 hours on business days.</p>

<h2>Our Location</h2>
<p>King Abdulaziz Street<br>Postal Code 32211<br>Dammam, Eastern Province<br>Saudi Arabia</p>

<h2>Important Note About Files</h2>
<p>Because all 100+ tools on 100ToolCrate process files entirely in your browser, we cannot retrieve or recover any files you may have processed. Your data never reaches our servers — it exists only in your browser's temporary memory and is permanently deleted when you close the tab.</p>

<h2>Report an Issue</h2>
<p>Found a bug or a tool that's not working? Let us know which tool and what went wrong. Send us an email with as much detail as possible and we'll fix it promptly.</p>`);

writePage('about.html', 'About 100ToolCrate', `<p><strong>100ToolCrate</strong> is a collection of 100+ free online utility tools built for speed, privacy, and simplicity. Every tool runs entirely in your browser — no uploads, no cloud processing, no data collection.</p>

<h2>Our Mission</h2>
<p>We believe that essential tools — image editors, PDF converters, text formatters, developer utilities, and calculators — should be free, private, and accessible to everyone. No subscriptions. No tracking. No accounts. Just tools that work.</p>

<h2>What Makes Us Different</h2>
<ul style="padding-left:1.25rem;">
  <li style="margin-bottom:0.5rem;"><strong>100% Free Forever</strong> — All tools are completely free. No premium tiers, no credit card required, no hidden fees.</li>
  <li style="margin-bottom:0.5rem;"><strong>Client-Side Processing</strong> — Every tool processes your files locally in your browser. Your images, PDFs, text, and code never leave your device.</li>
  <li style="margin-bottom:0.5rem;"><strong>No Registration</strong> — Open a tool and start using it instantly. No accounts, no sign-ups, no emails.</li>
  <li style="margin-bottom:0.5rem;"><strong>Works Offline</strong> — Installable as a Progressive Web App (PWA). Use tools even without an internet connection.</li>
  <li style="margin-bottom:0.5rem;"><strong>Privacy By Design</strong> — Because nothing is uploaded, there's nothing for us to store, sell, or leak. Your privacy is built into the architecture.</li>
</ul>

<h2>Our Tools</h2>
<p>We offer 106 tools across 7 categories: Image Tools (image editing, conversion, compression), PDF Tools (merge, split, compress, convert), Text Tools (counters, formatters, encoders), SEO Tools (meta tag checkers, OG previewers), QR Tools (generators, scanners), Developer Tools (JSON, SQL, CSS, HTML, JS formatters and minifiers), and Calculators (percentage, loan, date, unit).</p>

<h2>Our Address</h2>
<p>King Abdulaziz Street, Postal Code 32211, Dammam, Eastern Province, Saudi Arabia.</p>`);

writePage('terms.html', 'Terms of Service', `<p><strong>Last Updated:</strong> ${SITE_LAST_UPDATED}</p>

<h2>1. Acceptance of Terms</h2>
<p>By accessing or using 100ToolCrate.com, you agree to be bound by these Terms of Service. If you do not agree, please do not use our site.</p>

<h2>2. Description of Service</h2>
<p>100ToolCrate provides free browser-based utility tools for image editing, PDF processing, text formatting, code manipulation, QR code generation, and calculations. All tools process data locally in your web browser.</p>

<h2>3. User Responsibilities</h2>
<p>You agree to use our tools only for lawful purposes. You are solely responsible for any content you process using our tools. Do not use our tools to process illegal, infringing, or harmful content.</p>

<h2>4. Intellectual Property</h2>
<p>The 100ToolCrate website, including its code, design, logo, and content, is our intellectual property. You may use the tools and download your processed output freely. You may not copy, redistribute, or resell our tools or website code.</p>

<h2>5. Disclaimer of Warranties</h2>
<p>All tools are provided "as is" and "as available" without warranties of any kind, express or implied. We do not guarantee that tools will always be available, error-free, or produce specific results. Use the tools at your own discretion.</p>

<h2>6. Limitation of Liability</h2>
<p>To the fullest extent permitted by law, 100ToolCrate shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our tools. Since all processing is client-side, we have no control over, nor liability for, your input data or output results.</p>

<h2>7. Privacy</h2>
<p>Your use of 100ToolCrate is also governed by our <a href="/privacy-policy">Privacy Policy</a>, which explains how we handle information. Key point: we do not collect, store, or transmit your files or tool input data.</p>

<h2>8. Third-Party Links and Services</h2>
<p>Our site may include links to third-party websites, CDN resources (Cloudflare, unpkg), and fonts (Google Fonts). We are not responsible for the content or privacy practices of these third parties.</p>

<h2>9. Changes to Terms</h2>
<p>We may modify these terms at any time. Changes will be posted on this page. Continued use after changes constitutes acceptance.</p>

<h2>10. Contact</h2>
<p>For questions about these terms, contact <a href="mailto:contact@100toolcrate.com">contact@100toolcrate.com</a>.</p>
<p>King Abdulaziz Street, Postal Code 32211, Dammam, Eastern Province, Saudi Arabia.</p>`);

writePage('disclaimer.html', 'Disclaimer', `<p>All tools on 100ToolCrate are provided for general informational and utility purposes only.</p>
<ul style="padding-left:1.25rem;">
  <li style="margin-bottom:0.5rem;">We do not guarantee the accuracy, completeness, or fitness of any tool output for a specific purpose.</li>
  <li style="margin-bottom:0.5rem;">Users are responsible for verifying results, especially for financial calculations, legal documents, or professional work.</li>
  <li style="margin-bottom:0.5rem;">Since all processing is client-side, we cannot access or recover your files. You are responsible for managing your own data.</li>
  <li>Use of these tools is at your own risk. By using this site, you accept these terms.</li>
</ul>`);

// 3. Generate All Tools Page
let toolsGrid = '<div class="tools-grid">';
toolsData.forEach((t, i) => {
  toolsGrid += getToolHtml(t, i);
});
toolsGrid += '</div>';

writePage('tools.html', 'All Tools Categories', `
  <section class="category-tabs" style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom: 1rem;">
      <button class="cat-btn active" data-filter="all">All</button>
      <button class="cat-btn" data-filter="image">Image</button>
      <button class="cat-btn" data-filter="pdf">PDF</button>
      <button class="cat-btn" data-filter="text">Text</button>
      <button class="cat-btn" data-filter="seo">SEO</button>
      <button class="cat-btn" data-filter="qr">QR</button>
      <button class="cat-btn" data-filter="dev">Dev</button>
      <button class="cat-btn" data-filter="calc">Calc</button>
  </section>
  <p>Browse our complete collection of 100 free browser-based tools.</p>
  ${toolsGrid}
  
  <section class="content-box" style="margin-top: 3rem; margin-bottom: 2rem;">
    <h2>100ToolCrate Tool Categories</h2>
    <p>We've designed our platform to be your one-stop shop for digital utilities. All tools execute locally in your browser, ensuring maximum privacy and speed without relying on external servers to process your files.</p>
    <ul style="padding-left:1.5rem; margin-top: 1rem;">
      <li style="margin-bottom:0.5rem;"><strong>Image Tools:</strong> Optimize your visual media with our image compressors, resizers, croppers, format converters (including modern WebP), and metadata strippers. Our image processing happens entirely client-side.</li>
      <li style="margin-bottom:0.5rem;"><strong>PDF Tools:</strong> Manage your documents securely. Merge multiple PDFs, split large documents, compress files for email, and lock/unlock PDFs without ever uploading sensitive documents to a server.</li>
      <li style="margin-bottom:0.5rem;"><strong>Text Tools:</strong> Perfect for writers and editors. Perform real-time word counting, change text cases, remove line breaks, and convert between various string encodings instantly.</li>
      <li style="margin-bottom:0.5rem;"><strong>SEO Tools:</strong> Build better websites. Generate Open Graph tags, check your SERP preview, extract meta data, and create robust robots.txt files.</li>
      <li style="margin-bottom:0.5rem;"><strong>Developer Tools:</strong> Streamline your coding workflow. Format JSON, minify CSS and JavaScript, convert JSON to CSV, generate UUIDs, and more.</li>
      <li style="margin-bottom:0.5rem;"><strong>Calculators:</strong> Solve everyday math. From percentage calculators and loan estimators to margin calculators and random number generators, get precise results instantly.</li>
    </ul>
    <p style="margin-top:1rem;">Select a category above to filter the tools and find exactly what you need.</p>
  </section>

  <script>
    document.addEventListener('DOMContentLoaded', () => {
        const btns = document.querySelectorAll('.cat-btn');
        const cards = document.querySelectorAll('.tool-card');
        
        function applyFilter(filter) {
            btns.forEach(b => b.classList.remove('active'));
            const activeBtn = document.querySelector(\`.cat-btn[data-filter="\${filter}"]\`);
            if (activeBtn) activeBtn.classList.add('active');
            
            cards.forEach(card => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Apply from URL param if present
        const urlParams = new URLSearchParams(window.location.search);
        const catParam = urlParams.get('cat');
        if (catParam) {
            applyFilter(catParam.toLowerCase());
        }

        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                applyFilter(btn.getAttribute('data-filter'));
                // Update URL without reload
                const url = new URL(window.location);
                url.searchParams.set('cat', btn.getAttribute('data-filter'));
                window.history.pushState({}, '', url);
            });
        });
    });
  </script>
  <style>
    .cat-btn { padding: 0.5rem 1rem; border-radius: 9999px; border: 1px solid var(--border); background: var(--card-bg); color: var(--text-muted); cursor: pointer; transition: 0.2s; }
    .cat-btn:hover { border-color: var(--primary); color: var(--primary); }
    .cat-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
  </style>
`);

// 4. Generate Homepage
const homeHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  ${head}
  <title>100ToolCrate - The Ultimate Free Online Tools App</title>
  <meta name="description" content="100 Free Online Tools in One Place - 100ToolCrate. Image edits, PDFs, Generators, Minifiers, and Calculators working locally in your browser.">
  <meta property="og:title" content="100ToolCrate - The Ultimate Free Online Tools App">
  <meta property="og:description" content="100 Free Online Tools in One Place - 100ToolCrate. Image edits, PDFs, Generators, Minifiers, and Calculators working locally in your browser.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://100toolcrate.com/">
  <meta property="og:site_name" content="100ToolCrate">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="100ToolCrate - The Ultimate Free Online Tools App">
  <meta name="twitter:description" content="100 Free Online Tools in One Place - 100ToolCrate.">
  <link rel="canonical" href="https://100toolcrate.com/">
</head>
<body>
  ${header}
  <main>
    
    
    <section class="hero-banner">
      <h1 class="hero-title"><span class="hero-title-main">The Utility Crate</span> <span class="hero-title-accent">for Modern Creators</span></h1>
      <p class="hero-subtitle">100+ free online tools for developers, designers, and creators. Private, fast, browser-based — no account needed.</p>
      <div class="hero-controls">
        <div class="hero-search-wrapper" style="position: relative;">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          <input type="text" id="global-search" placeholder="Search 100+ tools... (e.g. 'JSON Format', 'Compress JPG', 'PDF Merge')" autocomplete="off" aria-expanded="false" aria-controls="search-preview">
          <div style="position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); pointer-events: none;" class="hidden-mobile">
            <kbd style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 0.35rem; padding: 0.15rem 0.45rem; font-size: 0.75rem; color: var(--text-muted); font-family: monospace;">⌘K</kbd>
          </div>
          <div id="search-preview" class="search-preview" role="listbox" aria-label="Search suggestions"></div>
        </div>
      </div>
      <div class="hero-category-filters" id="home-categories">
          <button class="filter-btn category-btn active" data-filter="all">All Categories</button>
          <button class="filter-btn category-btn" data-filter="image">Image Tools</button>
          <button class="filter-btn category-btn" data-filter="pdf">PDF Tools</button>
          <button class="filter-btn category-btn" data-filter="text">Text Tools</button>
          <button class="filter-btn category-btn" data-filter="seo">SEO Tools</button>
          <button class="filter-btn category-btn" data-filter="qr">QR Tools</button>
          <button class="filter-btn category-btn" data-filter="dev">Dev Tools</button>
          <button class="filter-btn category-btn" data-filter="calc">Calculators</button>
      </div>
      <div class="hero-actions" style="gap: 1rem!important;">
        <a href="#featured-tools" class="explore-btn">Explore Tools <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:1.1em;height:1.1em;margin-left:0.4rem;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg></a>
        <button id="shuffle-btn" class="secondary-hero-btn">Shuffle Tool</button>
      </div>
    </section>

    <section class="container py-4" style="padding-top: 0;">
      <div class="tools-grid" id="featured-tools">
        ${toolsData.map((t, i) => {
          let html = getToolHtml(t, i);
          if (i >= 16) {
             html = html.replace('class="tool-card group"', 'class="tool-card group hidden-initially" style="display:none;"');
          }
          return html;
        }).join('')}
      </div>
      <div id="search-no-results" style="display:none; text-align:center; padding: 2rem; color: var(--text-muted);">
          No tools found matching your search.
      </div>

      
    </section>
    
    <section class="container content-box" style="margin-top: 3rem; margin-bottom: 3rem;">
      <h2>Your All-in-One Collection of Free Online Tools</h2>
      <p>Welcome to <strong>100ToolCrate</strong>, the ultimate suite of free online utilities designed to make your digital life easier. Whether you're a developer, designer, student, or professional, our extensive collection of over 100 tools has everything you need to get the job done quickly and efficiently. Best of all, our tools run directly in your browser, ensuring maximum privacy and blazing-fast performance.</p>

      <h3>Why Choose 100ToolCrate?</h3>
      <ul style="padding-left:1.5rem; margin-bottom: 1rem;">
        <li style="margin-bottom:0.5rem;"><strong>100% Free Forever:</strong> Say goodbye to paywalls, subscriptions, and hidden fees. Every tool on our site is completely free to use without any restrictions.</li>
        <li style="margin-bottom:0.5rem;"><strong>Privacy First (Client-Side Processing):</strong> Your security is our top priority. Unlike other platforms that upload your files to external servers, our tools process your images, PDFs, text, and code locally on your device. Your sensitive data never leaves your browser.</li>
        <li style="margin-bottom:0.5rem;"><strong>No Registration Required:</strong> Skip the tedious sign-up process. You don't need an account or an email address to use our services. Just open a tool and start instantly.</li>
        <li style="margin-bottom:0.5rem;"><strong>Lightning Fast:</strong> Because processing happens locally, you don't have to wait for files to upload or download from distant servers. Enjoy near-instant results for image compression, PDF merging, code minification, and more.</li>
      </ul>

      <h3>Explore Our Tool Categories</h3>
      <p>We've organized our 100+ utilities into intuitive categories so you can find exactly what you're looking for:</p>
      <ul style="padding-left:1.5rem; margin-bottom: 1rem;">
        <li style="margin-bottom:0.5rem;"><strong><a href="/tools?cat=image">Image Tools:</a></strong> Compress, resize, crop, convert (JPG, PNG, WebP), and edit images effortlessly.</li>
        <li style="margin-bottom:0.5rem;"><strong><a href="/tools?cat=pdf">PDF Tools:</a></strong> Merge, split, compress, and secure your PDF documents with ease.</li>
        <li style="margin-bottom:0.5rem;"><strong><a href="/tools?cat=text">Text Tools:</a></strong> Count words, format text, change cases, and encode/decode strings instantly.</li>
        <li style="margin-bottom:0.5rem;"><strong><a href="/tools?cat=seo">SEO Tools:</a></strong> Optimize your web presence with meta tag generators and keyword analyzers.</li>
        <li style="margin-bottom:0.5rem;"><strong><a href="/tools?cat=dev">Developer Tools:</a></strong> Format JSON, minify CSS/JS, format HTML, and utilize specialized developer utilities.</li>
        <li style="margin-bottom:0.5rem;"><strong><a href="/tools?cat=calc">Calculators:</a></strong> Solve percentage problems, calculate loans, and perform complex math in seconds.</li>
      </ul>
      
      <p>Start exploring our comprehensive tool crate today and discover how easy it is to handle everyday digital tasks without downloading heavy software or compromising your privacy.</p>
    </section>
  </main>
  ${footer}
  <script src="/assets/js/search.js?v=${ASSET_VERSION}" defer></script>
  <script>
    document.addEventListener('DOMContentLoaded', () => {
        const popBtn = document.getElementById('most-popular-btn');
        if (popBtn) {
            popBtn.addEventListener('click', () => {
                fetch('/api/top-tools')
                    .then(r => r.json())
                    .then(data => {
                        const topIds = data.topTools || [];
                        const container = document.getElementById('featured-tools');
                        const cards = Array.from(container.querySelectorAll('.tool-card'));

                        let foundAny = false;
                        cards.forEach(card => card.style.display = 'none');

                        topIds.forEach(id => {
                            const matchingCard = cards.find(c => c.getAttribute('data-tool-id') === id);
                            if (matchingCard) {
                                matchingCard.style.display = 'flex';
                                container.appendChild(matchingCard);
                                foundAny = true;
                            }
                        });

                        if (!foundAny && topIds.length === 0) {
                            alert("Not enough usage data yet! Try opening some tools first.");
                            cards.forEach((card, index) => {
                                if (index < 16) card.style.display = 'flex';
                            });
                        } else {
                           document.getElementById('featured-tools').scrollIntoView({behavior: 'smooth'});
                        }
                    })
                    .catch(e => console.error(e));
            });
        }

        const shuffleBtn = document.getElementById('shuffle-btn');
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', () => {
                const container = document.getElementById('featured-tools');
                const cards = Array.from(container.querySelectorAll('.tool-card'));
                for (let i = cards.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    container.appendChild(cards[j]);
                    [cards[i], cards[j]] = [cards[j], cards[i]];
                }
                cards.forEach(card => { card.style.display = 'flex'; });
                container.scrollIntoView({ behavior: 'smooth' });
            });
        }
    });
  </script>
</body>
</html>`;
fs.writeFileSync(path.join(process.cwd(), 'index.html'), homeHtml);

// 5. Generate Sitemap and Robots.txt
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://100toolcrate.com/</loc><changefreq>weekly</changefreq><priority>1.0</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/tools</loc><changefreq>weekly</changefreq><priority>0.9</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/about</loc><changefreq>monthly</changefreq><priority>0.5</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/contact</loc><changefreq>monthly</changefreq><priority>0.5</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/privacy-policy</loc><changefreq>yearly</changefreq><priority>0.3</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/terms</loc><changefreq>yearly</changefreq><priority>0.3</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/disclaimer</loc><changefreq>yearly</changefreq><priority>0.3</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/smallseotools-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/ilovepdf-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/10015-io-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/tinywow-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  <url><loc>https://100toolcrate.com/alternatives/duplichecker-alternative</loc><changefreq>monthly</changefreq><priority>0.8</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>
  ${toolsData.map(t => `<url><loc>https://100toolcrate.com/tools/${t.id}</loc><changefreq>monthly</changefreq><priority>0.7</priority><lastmod>${SITE_LAST_UPDATED}</lastmod></url>`).join('\n  ')}
</urlset>`;
fs.writeFileSync(path.join(process.cwd(), 'sitemap.xml'), sitemap);

const robots = `User-agent: *
Allow: /
Disallow: /scripts/
Disallow: /node_modules/
Disallow: /*.json$
Content-Signal: ai-train=no, search=yes, ai-input=no
Sitemap: https://100toolcrate.com/sitemap.xml`;
fs.writeFileSync(path.join(process.cwd(), 'robots.txt'), robots);

// Generate Agent Skills Index (.well-known/agent-skills/index.json)
const agentSkillsDir = path.join(process.cwd(), '.well-known', 'agent-skills');
if (!fs.existsSync(agentSkillsDir)) {
  fs.mkdirSync(agentSkillsDir, { recursive: true });
}

const agentSkillsIndex = {
  "$schema": "https://agentskills.io/schemas/v0.2.0/index.json",
  "skills": toolsData.map(t => ({
    "name": t.id,
    "type": t.cat || "utility",
    "description": t.desc || `${t.title} - Free online tool on 100ToolCrate.`,
    "url": `https://100toolcrate.com/tools/${t.id}`,
    "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  }))
};
fs.writeFileSync(path.join(agentSkillsDir, 'index.json'), JSON.stringify(agentSkillsIndex, null, 2));

process.stdout.write('Site generated successfully!\n');
