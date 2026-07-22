import fs from 'fs';
import path from 'path';

const competitors = [
  { slug: 'smallseotools-alternative', name: 'SmallSEOTools', category: 'SEO & Text Tools', targetKeyword: 'SmallSEOTools alternative' },
  { slug: 'ilovepdf-alternative', name: 'iLovePDF', category: 'PDF Tools', targetKeyword: 'iLovePDF alternative free' },
  { slug: 'tinywow-alternative', name: 'TinyWow', category: 'All-in-one Tools', targetKeyword: 'TinyWow alternative' },
  { slug: '10015-io-alternative', name: '10015.io', category: 'Developer Tools', targetKeyword: '10015.io alternative' },
  { slug: 'duplichecker-alternative', name: 'DupliChecker', category: 'Text & SEO Tools', targetKeyword: 'DupliChecker alternative' }
];

const ASSET_VERSION = '2026-07-22-v32-blog-hub-back-fix';

const head = `
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/assets/favicon.png">
<link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_VERSION}">
<script src="/assets/js/theme.js?v=${ASSET_VERSION}"></script>
`;

const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
const header = indexHtml.includes('<nav class="site-nav">')
  ? '<nav class="site-nav">' + indexHtml.split('<nav class="site-nav">')[1].split('</nav>')[0] + '</nav>'
  : '';
const footer = indexHtml.includes('<footer class="site-footer">')
  ? '<footer class="site-footer">' + indexHtml.split('<footer class="site-footer">')[1].split('</footer>')[0] + '</footer>\n<script src="/assets/js/main.js?v=${ASSET_VERSION}" defer></script>'
  : '';

competitors.forEach(comp => {
  const seoTitle = `Best ${comp.name} Alternative (Free Browser Tools) - 100ToolCrate`;
  const seoDesc = `Looking for a free alternative to ${comp.name}? 100ToolCrate offers 100+ browser-based tools with local tool-content processing and no premium limits.`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  ${head}
  <title>${seoTitle}</title>
  <meta name="description" content="${seoDesc}">
  <meta property="og:title" content="${seoTitle}">
  <meta property="og:description" content="${seoDesc}">
  <meta property="og:type" content="website">
  <link rel="canonical" href="https://100toolcrate.com/alternatives/${comp.slug}">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "${seoTitle}",
    "description": "${seoDesc}"
  }
  </script>
</head>
<body>
  ${header}
  <main class="container py-4 content-box" style="margin-top: 1rem;">
    <div style="margin-bottom: 1rem;">
        <a href="/" class="back-btn">&larr; Back to Tools</a>
    </div>
    
    <article>
        <h1>100ToolCrate vs ${comp.name}: The Best Free Alternative</h1>
        <p class="tool-desc" style="font-size: 1.2rem; margin-bottom: 2rem;">If you want free utility tools with browser-side processing for files, text, code, and calculations, 100ToolCrate is a practical alternative to ${comp.name} for ${comp.category}.</p>
        
        <section style="margin-bottom: 3rem;">
            <h2>Why Choose 100ToolCrate over ${comp.name}?</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
                <div class="card" style="padding: 1.5rem; background: var(--card-bg); border-radius: 8px;">
                    <h3 style="color: var(--primary);">1. 100% Client-Side Processing</h3>
                    <p>100ToolCrate tools process selected files, pasted text, code, and calculator inputs in your browser. Tool content is not uploaded to our server.</p>
                </div>
                <div class="card" style="padding: 1.5rem; background: var(--card-bg); border-radius: 8px;">
                    <h3 style="color: var(--primary);">2. Absolutely No Limits</h3>
                    <p>Tired of "You have reached your free daily limit"? 100ToolCrate has absolutely zero paywalls, premium tiers, or arbitrary limits on how many files you can process.</p>
                </div>
                <div class="card" style="padding: 1.5rem; background: var(--card-bg); border-radius: 8px;">
                    <h3 style="color: var(--primary);">3. Lightning Fast Speed</h3>
                    <p>Because tool content is handled in the browser, many tools respond immediately after you select a file or enter text.</p>
                </div>
            </div>
        </section>

        <section style="margin-bottom: 3rem;">
            <h2>Feature Comparison: 100ToolCrate vs ${comp.name}</h2>
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse; text-align: left; background: var(--card-bg); border-radius: 8px; overflow: hidden;">
                    <thead>
                        <tr style="background: var(--header-bg, rgba(0,0,0,0.05)); border-bottom: 2px solid var(--card-border);">
                            <th style="padding: 1rem;">Feature</th>
                            <th style="padding: 1rem; color: var(--primary);">100ToolCrate</th>
                            <th style="padding: 1rem;">${comp.name}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom: 1px solid var(--card-border);">
                            <td style="padding: 1rem;"><strong>Price</strong></td>
                            <td style="padding: 1rem; font-weight: bold; color: #10b981;">100% Free Forever</td>
                            <td style="padding: 1rem;">Freemium / Paid Plans</td>
                        </tr>
                        <tr style="border-bottom: 1px solid var(--card-border);">
                            <td style="padding: 1rem;"><strong>Privacy</strong></td>
                            <td style="padding: 1rem; font-weight: bold; color: #10b981;">Tool content processed in browser</td>
                            <td style="padding: 1rem;">Varies by tool and plan</td>
                        </tr>
                        <tr style="border-bottom: 1px solid var(--card-border);">
                            <td style="padding: 1rem;"><strong>Account Required</strong></td>
                            <td style="padding: 1rem; font-weight: bold; color: #10b981;">No</td>
                            <td style="padding: 1rem;">Often required for pro tools</td>
                        </tr>
                        <tr style="border-bottom: 1px solid var(--card-border);">
                            <td style="padding: 1rem;"><strong>Daily Limits</strong></td>
                            <td style="padding: 1rem; font-weight: bold; color: #10b981;">Unlimited</td>
                            <td style="padding: 1rem;">Restricted for free users</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <section style="text-align: center; margin: 4rem 0;">
            <h2>Ready to switch?</h2>
            <p style="margin-bottom: 1.5rem; font-size: 1.1rem;">Explore over 100 free tools right now without paying a dime.</p>
            <a href="/tools" class="btn btn-primary" style="padding: 1rem 2rem; font-size: 1.2rem; background: var(--primary); color: white; border-radius: 8px; text-decoration: none;">Browse All Tools</a>
        </section>
    </article>
  </main>
  ${footer}
</body>
</html>`;

  const dir = path.join(process.cwd(), 'alternatives');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${comp.slug}.html`), html);
  console.log(`Generated alternatives/${comp.slug}.html`);
});
