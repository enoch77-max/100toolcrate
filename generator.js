import fs from 'fs';
import path from 'path';

// Load tools data
const toolsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'tools.json'), 'utf8'));
const SITE_LAST_UPDATED = '2026-06-06';
const ASSET_VERSION = '2026-07-21-stitch-theme-fix';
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

// Stitch Modern Redesign Head partial
const head = `
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/assets/favicon.png">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'><rect x='43' y='10' width='14' height='40' rx='2' fill='%2306b6d4'/><polygon points='50,95 5,70 5,35 50,60' fill='%230a2a5e'/><polygon points='50,95 95,70 95,35 50,60' fill='%230a2a5e'/></svg>">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0B0E14">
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
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap" rel="stylesheet">
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script id="tailwind-config">
    try {
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "surface-dim": "#0B0E14",
                        "on-secondary": "#c3c6d1",
                        "surface-variant": "#1A1C1E",
                        "on-surface-variant": "#94A3B8",
                        "primary": "#F8FAFC",
                        "glass-bg": "rgba(15, 23, 42, 0.75)",
                        "electric-violet": "#8B5CF6",
                        "cyber-cyan": "#06B6D4",
                        "soft-rose": "#FB7185",
                        "surface-container": "#0B0E14",
                        "surface-container-high": "#1E293B",
                        "background": "#0B0E14",
                        "on-background": "#F8FAFC",
                        "on-surface": "#F8FAFC"
                    },
                    "spacing": {
                        "margin-desktop": "40px",
                        "margin-mobile": "16px",
                        "gutter": "24px",
                        "container-max": "1280px"
                    },
                    "fontFamily": {
                        "display-lg-mobile": ["Geist", "sans-serif"],
                        "label-sm": ["Geist", "sans-serif"],
                        "display-lg": ["Geist", "sans-serif"],
                        "body-md": ["Inter", "sans-serif"],
                        "body-lg": ["Inter", "sans-serif"],
                        "button-text": ["Geist", "sans-serif"],
                        "headline-md": ["Geist", "sans-serif"]
                    }
                }
            }
        };
    } catch (_e) {}
</script>
<style>
    .bento-card {
        background: var(--card-bg);
        backdrop-filter: blur(8px);
        border: 1px solid var(--border-light);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    :root:not([data-theme="light"]) .bento-card, html.dark .bento-card {
        background: rgba(30, 41, 59, 0.4);
        border-color: rgba(255, 255, 255, 0.05);
    }
    [data-theme="light"] .bento-card, html:not(.dark) .bento-card {
        background: #FFFFFF !important;
        border-color: #E2E8F0 !important;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05) !important;
    }
    .bento-card:hover {
        border-color: var(--accent);
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
    }
    [data-theme="light"] .bento-card:hover, html:not(.dark) .bento-card:hover {
        background: #FFFFFF !important;
        border-color: #4F46E5 !important;
        box-shadow: 0 10px 25px -5px rgba(79, 70, 229, 0.15) !important;
    }
    .glow-text {
        text-shadow: 0 0 20px rgba(248, 250, 252, 0.2);
    }
    .search-input {
        background: rgba(15, 23, 42, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .search-input:focus {
        border-color: rgba(139, 92, 246, 0.5);
        box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
        outline: none;
    }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
</style>
${adsenseScript}
<link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_VERSION}">
<script src="/assets/js/theme.js?v=${ASSET_VERSION}"></script>
<script src="/assets/js/webmcp.js?v=${ASSET_VERSION}" defer></script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "6aa3328b8b2c4002bbcc18d0f5215960"}'></script><!-- End Cloudflare Web Analytics -->
`;

// Stitch Header Navigation
// Far left: 3-line hamburger menu toggle. Logo immediately to its right. Far right: theme toggle icon.
const header = `
<nav class="fixed top-0 w-full z-50 backdrop-blur-xl bg-glass-bg border-b border-white/5">
  <div class="flex justify-between items-center h-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
    <!-- Far Left: Hamburger Menu Toggle + Logo -->
    <div class="flex items-center gap-3">
      <button class="menu-toggle p-2 text-white flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors" aria-label="Toggle navigation">
        <span class="material-symbols-outlined text-[24px]">menu</span>
      </button>
      <a href="/" class="flex items-center text-decoration-none">
        <span class="text-headline-md font-headline-md font-bold text-white tracking-tighter text-xl md:text-2xl">
          100ToolCrate
        </span>
      </a>
    </div>

    <!-- Navigation Links -->
    <div class="nav-links hidden md:flex items-center gap-6">
      <div class="flex gap-6 items-center">
        <a href="/" class="text-white border-b-2 border-electric-violet pb-0.5 text-sm font-medium">Home</a>
        <div class="dropdown relative group">
          <a href="/tools.html" class="text-on-surface-variant hover:text-white transition-colors duration-200 px-2 py-1 rounded text-sm font-medium flex items-center gap-1">
            Categories <span class="material-symbols-outlined text-[16px]">expand_more</span>
          </a>
          <div class="dropdown-content hidden group-hover:block absolute top-full left-0 bg-surface-container-high border border-white/10 rounded-xl p-2 min-w-[180px] shadow-2xl z-50">
            <a href="/tools?cat=image" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">Image Tools</a>
            <a href="/tools?cat=pdf" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">PDF Tools</a>
            <a href="/tools?cat=text" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">Text Tools</a>
            <a href="/tools?cat=seo" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">SEO Tools</a>
            <a href="/tools?cat=qr" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">QR Tools</a>
            <a href="/tools?cat=dev" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">Dev Tools</a>
            <a href="/tools?cat=calc" class="block px-3 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg">Calculators</a>
          </div>
        </div>
        <a href="/blog/index.html" class="text-on-surface-variant hover:text-white transition-colors duration-200 px-2 py-1 rounded text-sm font-medium">Blog</a>
        <a href="/about" class="text-on-surface-variant hover:text-white transition-colors duration-200 px-2 py-1 rounded text-sm font-medium">About</a>
        <a href="/contact" class="text-on-surface-variant hover:text-white transition-colors duration-200 px-2 py-1 rounded text-sm font-medium">Contact</a>
      </div>

      <!-- Far Right Actions: Theme Toggle Icon -->
      <div class="flex items-center gap-4 text-white">
        <button id="themeToggle" aria-label="Toggle Dark Mode" class="hover:bg-white/5 transition-colors duration-200 p-2 rounded-full flex items-center justify-center text-white">
          <span class="material-symbols-outlined text-[20px]">dark_mode</span>
        </button>
      </div>
    </div>
  </div>
</nav>
`;

// Stitch Footer
const footer = `
<footer class="bg-surface-dim border-t border-white/5 w-full py-16 px-margin-mobile md:px-margin-desktop">
  <div class="grid grid-cols-1 md:grid-cols-4 gap-gutter max-w-container-max mx-auto">
    <!-- Brand / Copyright -->
    <div class="col-span-1 md:col-span-2">
      <div class="text-xl font-bold text-white mb-4">
        100ToolCrate
      </div>
      <p class="text-on-surface-variant max-w-xs text-sm">
        Precision built utilities for the modern web. Always free, always private.
      </p>
      <div class="mt-8 text-xs text-on-surface-variant opacity-50">
        © 2026 100ToolCrate.
      </div>
    </div>
    <!-- Links -->
    <div class="col-span-1 md:col-span-2 flex justify-start md:justify-end gap-10 flex-wrap items-start">
      <div class="flex flex-col gap-3">
        <span class="text-white font-semibold text-xs mb-1 uppercase tracking-widest opacity-50">Alternatives</span>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/alternatives/smallseotools-alternative">SmallSEOTools</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/alternatives/ilovepdf-alternative">iLovePDF</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/alternatives/10015-io-alternative">10015.io</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/alternatives/tinywow-alternative">TinyWow</a>
      </div>
      <div class="flex flex-col gap-3">
        <span class="text-white font-semibold text-xs mb-1 uppercase tracking-widest opacity-50">Legal & Info</span>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/about">About</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/contact">Contact</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/privacy-policy">Privacy Policy</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/terms">Terms of Service</a>
        <a class="text-on-surface-variant hover:text-white transition-colors text-sm" href="/disclaimer">Disclaimer</a>
      </div>
    </div>
  </div>
</footer>
<script src="/assets/js/main.js?v=${ASSET_VERSION}" defer></script>
`;

// Helper for generating Bento Cards
function getToolHtml(t, index) {
  const catColorMap = {
    'Image': { text: 'text-electric-violet', border: 'border-electric-violet/20', bg: 'bg-electric-violet/10' },
    'Dev': { text: 'text-cyber-cyan', border: 'border-cyber-cyan/20', bg: 'bg-cyber-cyan/10' },
    'PDF': { text: 'text-soft-rose', border: 'border-soft-rose/20', bg: 'bg-soft-rose/10' },
    'Text': { text: 'text-yellow-500', border: 'border-yellow-500/20', bg: 'bg-yellow-500/10' },
    'SEO': { text: 'text-emerald-400', border: 'border-emerald-400/20', bg: 'bg-emerald-400/10' },
    'QR': { text: 'text-indigo-400', border: 'border-indigo-400/20', bg: 'bg-indigo-400/10' },
    'Calc': { text: 'text-amber-400', border: 'border-amber-400/20', bg: 'bg-amber-400/10' },
  };
  const c = catColorMap[t.cat] || { text: 'text-cyber-cyan', border: 'border-cyber-cyan/20', bg: 'bg-cyber-cyan/10' };
  const iconName = getMaterialIconName(t.title, t.cat);

  return `
    <a class="bento-card block rounded-xl p-6 relative group h-52 tool-card" href="/tools/${escapeHtml(t.id)}" data-category="${escapeHtml(t.cat.toLowerCase())}" data-tool-id="${escapeHtml(t.id)}">
      <div class="absolute top-4 right-4 text-xs font-semibold px-2 py-0.5 rounded-full border ${c.text} ${c.border} ${c.bg}">${escapeHtml(t.cat.toUpperCase())}</div>
      <div class="mb-4 group-hover:-translate-y-1 transition-transform ${c.text}">
        <span class="material-symbols-outlined text-[28px]">${iconName}</span>
      </div>
      <h4 class="font-semibold mb-2 text-base" style="color: var(--text-color);">${escapeHtml(t.title)}</h4>
      <p class="text-sm line-clamp-2" style="color: var(--text-muted);">${escapeHtml(t.desc)}</p>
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
  {{cdnScripts}}
</head>
<body class="min-h-screen flex flex-col bg-background text-on-background">
  ${header}
  <main class="flex-grow pt-24 pb-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
    <nav class="flex items-center gap-2 text-sm text-on-surface-variant mb-6" aria-label="Breadcrumb">
      <a href="/" class="hover:text-white transition-colors">&larr; Back to Home</a>
      <span>/</span>
      <a href="/tools.html" class="hover:text-white transition-colors">Tools</a>
      <span>/</span>
      <span class="text-white">{{title}}</span>
    </nav>
    <article class="bento-card rounded-2xl p-6 md:p-8 mb-8">
      <div class="flex items-center gap-3 mb-3">
        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full border text-cyber-cyan border-cyber-cyan/20 bg-cyber-cyan/10">{{cat}}</span>
      </div>
      <h1 class="text-2xl md:text-4xl font-bold text-white mb-3 tracking-tight">{{title}}</h1>
      <p class="text-on-surface-variant text-base mb-6 max-w-3xl">{{desc}}</p>
      <div id="tool-app-container" data-tool-id="{{id}}" data-category="{{cat}}" data-title="{{title}}" data-ui-template="${TOOL_UI_TEMPLATE_VERSION}">
         <p class="text-on-surface-variant">Loading tool...</p>
      </div>
    </article>
    <section class="bento-card rounded-2xl p-6 md:p-8 mb-8 text-on-surface-variant">
      {{content}}
    </section>
    <section class="bento-card rounded-2xl p-6 md:p-8 mb-8">
      <h2 class="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
      <div class="space-y-4">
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

  return `
    <h2 class="text-xl font-bold text-white mb-3">About ${escapeHtml(title)}</h2>
    <p class="mb-4">${escapeHtml(desc)} All processing runs directly inside your web browser. No files or text are sent to external servers, ensuring 100% privacy and speed.</p>
    <h3 class="text-lg font-semibold text-white mb-2">How to Use</h3>
    <ol class="list-decimal list-inside space-y-1 mb-4">
      <li>Upload or paste your input into the workspace above.</li>
      <li>Adjust your desired settings or preferences.</li>
      <li>Click process to view or download your results instantly.</li>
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
    <section class="mb-8">
      <h2 class="text-xl font-bold text-white mb-6">Related Tools</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
  html = html.replace(/{{cdnScripts}}/g, '');

  html = html.replace(/{{content}}/g, generateToolContent(tool));
  html = html.replace(/{{relatedTools}}/g, generateRelatedTools(tool));

  let faqsHtml = '';
  let faqMainEntity = [];
  if (tool.faqs) {
    tool.faqs.forEach(f => {
      faqsHtml += `<details class="border border-white/10 rounded-xl p-4 cursor-pointer hover:bg-white/5 transition-colors"><summary class="font-semibold text-white">${escapeHtml(f.q)}</summary><p class="mt-2 text-on-surface-variant text-sm">${escapeHtml(f.a)}</p></details>`;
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
<body class="min-h-screen flex flex-col bg-background text-on-background">
  ${header}
  <main class="flex-grow pt-28 pb-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
    <div class="bento-card rounded-2xl p-8 text-on-surface-variant">
      <h1 class="text-3xl font-bold text-white mb-6">${escapeHtml(title)}</h1>
      ${content}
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

// Generate Homepage (index.html) matching Stitch Redesign
const homeHtml = `<!DOCTYPE html>
<html class="dark" lang="en">
<head>
  ${head}
  <title>100ToolCrate - The Ultimate Free Online Tools App</title>
  <meta name="description" content="100+ Free Online Tools in One Place - 100ToolCrate. Image edits, PDFs, Generators, Minifiers, and Calculators working locally in your browser.">
  <link rel="canonical" href="https://100toolcrate.com/">
</head>
<body class="min-h-screen flex flex-col bg-background text-on-background font-body-md">
  ${header}

  <main class="flex-grow pt-32 pb-24 px-margin-mobile md:px-margin-desktop">
    <div class="max-w-container-max mx-auto">
      <!-- Hero Section -->
      <section class="flex flex-col items-center justify-center text-center py-16 md:py-24 max-w-4xl mx-auto">
        <h1 class="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-6 glow-text tracking-tighter">
          The Utility Crate for Modern Creators
        </h1>
        <p class="text-on-surface-variant text-base md:text-lg mb-12 max-w-2xl">
          100+ free online tools for developers, designers, and students. No bloat, no ads, just precision engineering.
        </p>

        <!-- Giant Search Bar -->
        <div class="w-full max-w-3xl relative mb-8 group">
          <div class="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <span class="material-symbols-outlined text-on-surface-variant text-[28px]">search</span>
          </div>
          <input id="global-search" class="w-full search-input text-white text-base md:text-lg rounded-2xl py-5 pl-16 pr-6 transition-all shadow-2xl placeholder:text-slate-500" placeholder="Search for a tool... (e.g., 'JSON Format', 'Compress JPG')" type="text" autocomplete="off" aria-expanded="false" aria-controls="search-preview"/>
          <div class="absolute inset-y-0 right-0 pr-4 flex items-center">
            <kbd class="hidden sm:inline-block bg-white/5 text-on-surface-variant px-2 py-1 rounded text-xs font-mono border border-white/10">⌘K</kbd>
          </div>
          <div id="search-preview" class="search-preview" role="listbox" aria-label="Search suggestions"></div>
        </div>

        <!-- Filter Pills -->
        <div class="flex flex-wrap justify-center gap-3" id="home-categories">
          <button class="filter-btn category-btn active px-4 py-1.5 rounded-full bg-white/10 text-white border border-white/20 text-xs font-semibold cursor-pointer hover:bg-white/20 transition-colors" data-filter="all">All Tools</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-electric-violet/10 text-electric-violet border border-electric-violet/20 text-xs font-semibold cursor-pointer hover:bg-electric-violet/20 transition-colors" data-filter="image">Image Tools</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20 text-xs font-semibold cursor-pointer hover:bg-cyber-cyan/20 transition-colors" data-filter="dev">Dev Tools</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-soft-rose/10 text-soft-rose border border-soft-rose/20 text-xs font-semibold cursor-pointer hover:bg-soft-rose/20 transition-colors" data-filter="pdf">PDF Utilities</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-xs font-semibold cursor-pointer hover:bg-yellow-500/20 transition-colors" data-filter="text">Text Tools</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 text-xs font-semibold cursor-pointer hover:bg-emerald-400/20 transition-colors" data-filter="seo">SEO Tools</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-indigo-400/10 text-indigo-400 border border-indigo-400/20 text-xs font-semibold cursor-pointer hover:bg-indigo-400/20 transition-colors" data-filter="qr">QR Tools</button>
          <button class="filter-btn category-btn px-4 py-1.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20 text-xs font-semibold cursor-pointer hover:bg-amber-400/20 transition-colors" data-filter="calc">Calculators</button>
        </div>
      </section>

      <!-- Featured Modules Section (Bento Grid) -->
      <section class="mb-24">
        <div class="flex items-center justify-between mb-8">
          <h2 class="text-xl md:text-2xl font-bold text-white tracking-tight">Most Used Modules</h2>
          <a class="text-on-surface-variant hover:text-white transition-colors flex items-center gap-1 text-sm font-medium" href="/tools.html">
            View All <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
          </a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
          <!-- Featured Card 1 -->
          <a href="/tools/image-compressor" class="bento-card rounded-2xl p-8 md:col-span-6 flex flex-col justify-between h-72 relative overflow-hidden group border-indigo-500/10">
            <div class="absolute top-6 right-6 text-xs font-semibold text-electric-violet bg-electric-violet/10 px-3 py-1 rounded-full border border-electric-violet/20">Image</div>
            <div>
              <div class="w-14 h-14 rounded-xl bg-electric-violet/10 flex items-center justify-center mb-6 text-electric-violet border border-electric-violet/20 group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-[32px]">compress</span>
              </div>
              <h3 class="text-xl font-bold text-white mb-2">Image Compressor</h3>
              <p class="text-on-surface-variant text-sm max-w-sm">Lossless & lossy compression for PNG, JPEG, and WebP. Drastically reduce file size without losing quality.</p>
            </div>
          </a>
          <!-- Featured Card 2 -->
          <a href="/tools/json-formatter" class="bento-card rounded-2xl p-8 md:col-span-6 flex flex-col justify-between h-72 relative overflow-hidden group border-cyan-500/10">
            <div class="absolute top-6 right-6 text-xs font-semibold text-cyber-cyan bg-cyber-cyan/10 px-3 py-1 rounded-full border border-cyber-cyan/20">Developer</div>
            <div>
              <div class="w-14 h-14 rounded-xl bg-cyber-cyan/10 flex items-center justify-center mb-6 text-cyber-cyan border border-cyber-cyan/20 group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-[32px]">data_object</span>
              </div>
              <h3 class="text-xl font-bold text-white mb-2">JSON Formatter</h3>
              <p class="text-on-surface-variant text-sm max-w-sm">Validate, format, and beautify your JSON data. Instantly spot errors and copy formatted output.</p>
            </div>
          </a>
        </div>
      </section>

      <!-- Utility Grid -->
      <section class="mb-24">
        <div class="flex items-center justify-between mb-8">
          <h2 class="text-xl md:text-2xl font-bold text-white tracking-tight">Utility Grid</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="featured-tools">
          ${toolsData.map((t, i) => getToolHtml(t, i)).join('')}
        </div>
        <div id="search-no-results" style="display:none;" class="text-center py-12 text-on-surface-variant">
          No tools found matching your search.
        </div>
      </section>

      <!-- Trust Section -->
      <section class="py-20 border-t border-white/5">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div class="flex flex-col items-center">
            <span class="material-symbols-outlined text-[36px] text-electric-violet mb-4 font-light">money_off</span>
            <h5 class="text-white font-semibold mb-1">100% Free</h5>
            <p class="text-xs text-on-surface-variant">No hidden fees ever.</p>
          </div>
          <div class="flex flex-col items-center">
            <span class="material-symbols-outlined text-[36px] text-cyber-cyan mb-4 font-light">shield_lock</span>
            <h5 class="text-white font-semibold mb-1">Privacy First</h5>
            <p class="text-xs text-on-surface-variant">Files processed locally.</p>
          </div>
          <div class="flex flex-col items-center">
            <span class="material-symbols-outlined text-[36px] text-soft-rose mb-4 font-light">no_accounts</span>
            <h5 class="text-white font-semibold mb-1">No Registration</h5>
            <p class="text-xs text-on-surface-variant">Start using instantly.</p>
          </div>
          <div class="flex flex-col items-center">
            <span class="material-symbols-outlined text-[36px] text-yellow-500 mb-4 font-light">bolt</span>
            <h5 class="text-white font-semibold mb-1">Lightning Fast</h5>
            <p class="text-xs text-on-surface-variant">Client-side execution.</p>
          </div>
        </div>
      </section>
    </div>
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
<body class="min-h-screen flex flex-col bg-background text-on-background font-body-md">
  ${header}
  <main class="flex-grow pt-28 pb-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
    <div class="flex flex-col items-center text-center mb-12">
      <h1 class="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight">All Tools Directory</h1>
      <p class="text-on-surface-variant text-base max-w-xl">Browse our complete collection of 100+ browser-based tools categorized by functionality.</p>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="all-tools-grid">
      ${toolsData.map((t, i) => getToolHtml(t, i)).join('')}
    </div>
  </main>
  ${footer}
</body>
</html>`;
fs.writeFileSync(path.join(process.cwd(), 'tools.html'), toolsHtml);

process.stdout.write('Site generated successfully with complete Stitch Redesign!\n');
