import fs from 'fs';
import path from 'path';

// Load tools data
const toolsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'tools.json'), 'utf8'));
const SITE_LAST_UPDATED = '2026-06-06';
const ASSET_VERSION = '2026-07-22-pure-css-v20';
const TOOL_UI_TEMPLATE_VERSION = 'tool-ui-2026-05-26-current';
const ADSENSE_CLIENT_ID = process.env.ADSENSE_CLIENT_ID || '';
const adsenseScript = ADSENSE_CLIENT_ID
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escapeHtml(ADSENSE_CLIENT_ID)}" crossorigin="anonymous"></script>`
  : '';

// HTML escape utility to prevent XSS
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Map tool to Material Symbol Icon Name
function getMaterialIconName(title, cat) {
  const t = (title || '').toLowerCase();
  if (t.includes('compress')) return 'compress';
  if (t.includes('crop')) return 'crop';
  if (t.includes('resize')) return 'aspect_ratio';
  if (t.includes('convert') || /\bto\b/.test(t)) return 'transform';
  if (t.includes('color') || t.includes('palette')) return 'palette';
  if (t.includes('qr') || t.includes('barcode')) return 'qr_code_2';
  if (t.includes('json')) return 'data_object';
  if (t.includes('css')) return 'code_blocks';
  if (t.includes('word') || t.includes('character') || t.includes('text') || t.includes('sentence')) return 'text_fields';
  if (t.includes('password') || t.includes('lock') || t.includes('secure')) return 'lock';
  if (t.includes('pdf')) return 'description';
  if (t.includes('hash')) return 'fingerprint';
  if (t.includes('base64')) return 'tag';
  if (t.includes('html')) return 'html';
  if (t.includes('link') || t.includes('url')) return 'link';
  if (cat === 'Image') return 'image';
  if (cat === 'PDF') return 'picture_as_pdf';
  if (cat === 'Dev') return 'code';
  if (cat === 'SEO') return 'search';
  if (cat === 'Calc') return 'calculate';
  return 'build';
}

// Head partial (No external JS tailwind compiler dependencies)
const head = `
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/assets/favicon.png">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'><rect x='43' y='10' width='14' height='40' rx='2' fill='%2306b6d4'/><polygon points='50,95 5,70 5,35 50,60' fill='%230a2a5e'/><polygon points='50,95 95,70 95,35 50,60' fill='%230a2a5e'/></svg>">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0B0E14">
<meta name="msvalidate.01" content="ABE9D58FD670A809B29645CC7CCA575E" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Inter:wght@300..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_VERSION}">
${adsenseScript}
<script src="/assets/js/theme.js?v=${ASSET_VERSION}"></script>
<script src="/assets/js/webmcp.js?v=${ASSET_VERSION}" defer></script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "6aa3328b8b2c4002bbcc18d0f5215960"}'></script><!-- End Cloudflare Web Analytics -->
`;

// Header Navigation
const header = `
<nav class="site-nav">
  <div class="nav-wrapper">
    <div class="nav-brand-group">
      <button class="menu-toggle" aria-label="Toggle navigation">
        <span class="material-symbols-outlined">menu</span>
      </button>
      <a href="/" class="logo-text">
        100ToolCrate
      </a>
    </div>

    <div class="nav-links">
      <a href="/" class="active">Home</a>
      <div class="nav-dropdown">
        <span class="nav-dropdown-trigger">
          Categories <span class="material-symbols-outlined" style="font-size: 18px;">expand_more</span>
        </span>
        <div class="nav-dropdown-content">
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
      <button id="themeToggle" aria-label="Toggle Dark Mode" class="theme-toggle-btn">
        <span class="material-symbols-outlined" style="font-size: 20px;">dark_mode</span>
      </button>
    </div>
  </div>
</nav>
`;

// Footer
const footer = `
<footer class="site-footer">
  <div class="footer-wrapper">
    <div class="footer-brand">
      <h3>100ToolCrate</h3>
      <p>Precision built utilities for the modern web. Always free, always private.</p>
      <div style="margin-top: 1.5rem; font-size: 0.8rem; color: var(--text-muted);">
        © 2026 100ToolCrate.
      </div>
    </div>
    <div class="footer-col">
      <h4>Alternatives</h4>
      <a href="/alternatives/smallseotools-alternative">SmallSEOTools</a>
      <a href="/alternatives/ilovepdf-alternative">iLovePDF</a>
      <a href="/alternatives/10015-io-alternative">10015.io</a>
      <a href="/alternatives/tinywow-alternative">TinyWow</a>
    </div>
    <div class="footer-col">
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

// Helper for generating Bento Cards
function getToolHtml(t, index) {
  const catColorMap = {
    'Image': { text: '#8B5CF6', border: 'rgba(139, 92, 246, 0.3)', bg: 'rgba(139, 92, 246, 0.12)' },
    'Dev': { text: '#06B6D4', border: 'rgba(6, 182, 212, 0.3)', bg: 'rgba(6, 182, 212, 0.12)' },
    'PDF': { text: '#FB7185', border: 'rgba(251, 113, 133, 0.3)', bg: 'rgba(251, 113, 133, 0.12)' },
    'Text': { text: '#EAB308', border: 'rgba(234, 179, 8, 0.3)', bg: 'rgba(234, 179, 8, 0.12)' },
    'SEO': { text: '#34D399', border: 'rgba(52, 211, 153, 0.3)', bg: 'rgba(52, 211, 153, 0.12)' },
    'QR': { text: '#818CF8', border: 'rgba(129, 140, 248, 0.3)', bg: 'rgba(129, 140, 248, 0.12)' },
    'Calc': { text: '#FBBF24', border: 'rgba(251, 191, 36, 0.3)', bg: 'rgba(251, 191, 36, 0.12)' },
  };
  const c = catColorMap[t.cat] || { text: '#06B6D4', border: 'rgba(6, 182, 212, 0.3)', bg: 'rgba(6, 182, 212, 0.12)' };
  const iconName = getMaterialIconName(t.title, t.cat);

  return `
    <a class="tool-card bento-card" href="/tools/${escapeHtml(t.id)}" data-category="${escapeHtml(t.cat.toLowerCase())}" data-tool-id="${escapeHtml(t.id)}">
      <span class="card-category-badge" style="color: ${c.text}; border-color: ${c.border}; background-color: ${c.bg};">${escapeHtml(t.cat.toUpperCase())}</span>
      <div class="icon-box" style="color: ${c.text}; background-color: ${c.bg};">
        <span class="material-symbols-outlined" style="font-size: 26px;">${iconName}</span>
      </div>
      <h4>${escapeHtml(t.title)}</h4>
      <p>${escapeHtml(t.desc)}</p>
    </a>
  `.trim();
}

// Canonical tool page template
const toolTemplate = `
<!DOCTYPE html>
<html class="dark" lang="en">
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
</head>
<body>
  ${header}
  <main class="main-content">
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <a href="/">&larr; Back to Home</a>
      <span>/</span>
      <a href="/tools.html">Tools</a>
      <span>/</span>
      <span style="color: var(--text-color); font-weight: 600;">{{title}}</span>
    </nav>
    <article class="tool-page-container">
      <div style="margin-bottom: 0.75rem;">
        <span class="card-category-badge" style="position: relative; top: 0; right: 0; display: inline-block;">{{cat}}</span>
      </div>
      <h1 class="tool-header-title">{{title}}</h1>
      <p class="tool-header-desc">{{desc}}</p>
      <div id="tool-app-container" class="tool-workspace" data-tool-id="{{id}}" data-category="{{cat}}" data-title="{{title}}" data-ui-template="${TOOL_UI_TEMPLATE_VERSION}">
         <p style="color: var(--text-muted);">Loading tool workspace...</p>
      </div>
    </article>
    <section class="tool-page-container">
      {{content}}
    </section>
    <section class="tool-page-container">
      <h2 style="font-size: 1.35rem; font-weight: 800; margin-bottom: 1.25rem; color: var(--text-color);">Frequently Asked Questions</h2>
      <div style="display: flex; flex-direction: column; gap: 0.85rem;">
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
  const title = tool.title;
  const desc = tool.desc;

  return `
    <h2 style="font-size: 1.35rem; font-weight: 800; margin-bottom: 0.75rem; color: var(--text-color);">About ${escapeHtml(title)}</h2>
    <p style="margin-bottom: 1rem; color: var(--text-muted);">${escapeHtml(desc)} All processing runs directly inside your web browser. No files or text are sent to external servers, ensuring 100% privacy and speed.</p>
    <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-color);">How to Use</h3>
    <ol style="padding-left: 1.25rem; margin-bottom: 1rem; color: var(--text-muted);">
      <li style="margin-bottom: 0.35rem;">Upload or paste your input into the workspace above.</li>
      <li style="margin-bottom: 0.35rem;">Adjust your desired settings or preferences.</li>
      <li style="margin-bottom: 0.35rem;">Click process to view or download your results instantly.</li>
    </ol>
  `;
}

// Generate related tools section
function generateRelatedTools(tool) {
  const cat = tool.cat.toLowerCase();
  const sameCategory = toolsData.filter(t => t.cat.toLowerCase() === cat && t.id !== tool.id);
  if (sameCategory.length < 2) return '';

  const seed = Array.from(tool.id).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const start = seed % sameCategory.length;
  const selected = sameCategory.slice(start, start + 4);

  return `
    <section style="margin-bottom: 2rem;">
      <h2 style="font-size: 1.35rem; font-weight: 800; margin-bottom: 1.25rem; color: var(--text-color);">Related Tools</h2>
      <div class="tools-grid">
        ${selected.map((t, i) => getToolHtml(t, i)).join('')}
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
  html = html.replace(/{{seoTitle}}/g, escapeHtml(tool.seoTitle));
  html = html.replace(/{{seoDesc}}/g, escapeHtml(tool.seoDesc));

  html = html.replace(/{{content}}/g, generateToolContent(tool));
  html = html.replace(/{{relatedTools}}/g, generateRelatedTools(tool));

  let faqsHtml = '';
  let faqMainEntity = [];
  if (tool.faqs) {
    tool.faqs.forEach(f => {
      faqsHtml += `<details style="border: 1px solid var(--border-light); border-radius: 0.75rem; padding: 1rem; cursor: pointer; background: var(--bg-subtle);"><summary style="font-weight: 700; color: var(--text-color);">${escapeHtml(f.q)}</summary><p style="margin-top: 0.5rem; color: var(--text-muted); font-size: 0.9rem;">${escapeHtml(f.a)}</p></details>`;
      faqMainEntity.push({
        "@type": "Question",
        "name": escapeHtml(f.q),
        "acceptedAnswer": { "@type": "Answer", "text": escapeHtml(f.a) }
      });
    });
  }
  html = html.replace(/{{faqs}}/g, faqsHtml);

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
    }
  ];
  html = html.replace(/{{schemas}}/g, JSON.stringify(schemas, null, 2));

  fs.writeFileSync(path.join(process.cwd(), 'tools', `${tool.id}.html`), html);
});

// Generate Static Pages
function writePage(filename, title, content) {
  const cleanPath = filename.replace('.html', '');
  const html = `<!DOCTYPE html>
<html class="dark" lang="en">
<head>
  ${head}
  <title>${escapeHtml(title)} - 100ToolCrate</title>
  <link rel="canonical" href="https://100toolcrate.com/${cleanPath}">
</head>
<body>
  ${header}
  <main class="main-content">
    <div class="tool-page-container">
      <h1 style="font-size: 2rem; font-weight: 900; margin-bottom: 1.25rem; color: var(--text-color);">${escapeHtml(title)}</h1>
      <div style="color: var(--text-muted); line-height: 1.7;">
        ${content}
      </div>
    </div>
  </main>
  ${footer}
</body>
</html>`;
  fs.writeFileSync(path.join(process.cwd(), filename), html);
}

writePage('privacy-policy.html', 'Privacy Policy', `<p>All processing runs locally inside your web browser. No personal data or files are collected or uploaded.</p>`);
writePage('terms.html', 'Terms of Service', `<p>100ToolCrate utilities are provided free of charge for personal and professional use.</p>`);
writePage('about.html', 'About Us', `<p>100ToolCrate delivers 100+ high-performance, private, client-side online tools for creators and developers.</p>`);
writePage('contact.html', 'Contact', `<p>Have questions or feedback? Reach out to us at contact@100toolcrate.com.</p>`);
writePage('disclaimer.html', 'Disclaimer', `<p>All tools are provided as-is without warranty.</p>`);

// Generate Homepage (index.html)
const homeHtml = `<!DOCTYPE html>
<html class="dark" lang="en">
<head>
  ${head}
  <title>100ToolCrate - The Ultimate Free Online Tools App</title>
  <meta name="description" content="100+ Free Online Tools in One Place - 100ToolCrate. Image edits, PDFs, Generators, Minifiers, and Calculators working locally in your browser.">
  <link rel="canonical" href="https://100toolcrate.com/">
</head>
<body>
  ${header}

  <main class="main-content">
    <!-- Hero Section -->
    <section class="hero-section">
      <h1 class="hero-title">
        The Utility Crate for Modern Creators
      </h1>
      <p class="hero-subtitle">
        100+ free online tools for developers, designers, and students. No bloat, no ads, just precision engineering.
      </p>

      <!-- Search Box -->
      <div class="hero-search-box">
        <span class="material-symbols-outlined search-icon" style="font-size: 24px;">search</span>
        <input id="global-search" placeholder="Search for a tool... (e.g., 'JSON Format', 'Compress JPG')" type="text" autocomplete="off" aria-expanded="false" aria-controls="search-preview"/>
        <kbd>⌘K</kbd>
        <div id="search-preview" class="search-preview" role="listbox" aria-label="Search suggestions"></div>
      </div>

      <!-- Filter Pills -->
      <div class="filter-pills" id="home-categories">
        <button class="filter-btn category-btn active" data-filter="all">All Tools</button>
        <button class="filter-btn category-btn" data-filter="image">Image Tools</button>
        <button class="filter-btn category-btn" data-filter="dev">Dev Tools</button>
        <button class="filter-btn category-btn" data-filter="pdf">PDF Utilities</button>
        <button class="filter-btn category-btn" data-filter="text">Text Tools</button>
        <button class="filter-btn category-btn" data-filter="seo">SEO Tools</button>
        <button class="filter-btn category-btn" data-filter="qr">QR Tools</button>
        <button class="filter-btn category-btn" data-filter="calc">Calculators</button>
      </div>
    </section>

    <!-- Featured Modules Section (Bento Grid) -->
    <section style="margin-bottom: 3rem;">
      <div class="section-header">
        <h2 class="section-title">Most Used Modules</h2>
        <a class="section-link" href="/tools.html">
          View All <span class="material-symbols-outlined" style="font-size: 18px;">arrow_forward</span>
        </a>
      </div>
      <div class="featured-bento-grid">
        <!-- Featured Card 1 -->
        <a href="/tools/image-compressor" class="bento-card">
          <span class="card-category-badge" style="color: #8B5CF6; border-color: rgba(139, 92, 246, 0.3); background-color: rgba(139, 92, 246, 0.12);">IMAGE</span>
          <div class="icon-box" style="color: #8B5CF6; background-color: rgba(139, 92, 246, 0.12);">
            <span class="material-symbols-outlined" style="font-size: 30px;">compress</span>
          </div>
          <h3>Image Compressor</h3>
          <p>Lossless & lossy compression for PNG, JPEG, and WebP. Drastically reduce file size without losing quality.</p>
        </a>
        <!-- Featured Card 2 -->
        <a href="/tools/json-formatter" class="bento-card">
          <span class="card-category-badge" style="color: #06B6D4; border-color: rgba(6, 182, 212, 0.3); background-color: rgba(6, 182, 212, 0.12);">DEVELOPER</span>
          <div class="icon-box" style="color: #06B6D4; background-color: rgba(6, 182, 212, 0.12);">
            <span class="material-symbols-outlined" style="font-size: 30px;">data_object</span>
          </div>
          <h3>JSON Formatter</h3>
          <p>Validate, format, and beautify your JSON data. Instantly spot errors and copy formatted output.</p>
        </a>
      </div>
    </section>

    <!-- Utility Grid -->
    <section style="margin-bottom: 3.5rem;">
      <div class="section-header">
        <h2 class="section-title">Utility Grid</h2>
      </div>
      <div class="tools-grid" id="featured-tools">
        ${toolsData.map((t, i) => getToolHtml(t, i)).join('')}
      </div>
      <div id="search-no-results" style="display:none; text-align: center; padding: 3rem; color: var(--text-muted);">
        No tools found matching your search.
      </div>
    </section>
  </main>

  ${footer}
  <script src="/assets/js/search.js?v=${ASSET_VERSION}" defer></script>
</body>
</html>`;
fs.writeFileSync(path.join(process.cwd(), 'index.html'), homeHtml);

// Generate tools.html (Categories / All Tools Page)
const toolsHtml = `<!DOCTYPE html>
<html class="dark" lang="en">
<head>
  ${head}
  <title>All Tools - 100ToolCrate</title>
  <link rel="canonical" href="https://100toolcrate.com/tools">
</head>
<body>
  ${header}
  <main class="main-content">
    <div style="text-align: center; margin-bottom: 2.5rem;">
      <h1 style="font-size: 2.5rem; font-weight: 900; color: var(--text-color); margin-bottom: 0.5rem; letter-spacing: -0.03em;">All Tools Directory</h1>
      <p style="color: var(--text-muted); font-size: 1.05rem; max-width: 36rem; margin: 0 auto;">Browse our complete collection of 100+ browser-based tools categorized by functionality.</p>
    </div>
    <div class="tools-grid" id="all-tools-grid">
      ${toolsData.map((t, i) => getToolHtml(t, i)).join('')}
    </div>
  </main>
  ${footer}
</body>
</html>`;
fs.writeFileSync(path.join(process.cwd(), 'tools.html'), toolsHtml);

process.stdout.write('Site generated successfully with pure standalone CSS layout!\n');
