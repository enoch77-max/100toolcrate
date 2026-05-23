const fs = require('fs');
let gen = fs.readFileSync('generator.js', 'utf8');

// We will remove the current hero completely up to the tools grid, and replace it.

const startIdx = gen.indexOf('<section class="hero text-center container">');
const endIdx = gen.indexOf('<section class="tools-grid container"');

const newHero = `
    <section class="hero text-center container" style="padding-top: 4rem; padding-bottom: 3rem;">
      <h1 class="hero-title" style="color:#06b6d4; font-size: clamp(3rem, 7vw, 5rem); font-weight: 900; letter-spacing: -0.02em; margin-bottom: 1rem;">
        100ToolCrate
      </h1>
      <p class="hero-subtitle" style="font-size: clamp(1.125rem, 2vw, 1.25rem); color: var(--text-muted); max-width: 48rem; margin: 0 auto; letter-spacing: 0.01em;">Private, fast, and browser-based utility tools. No account required.</p>
      
      <div class="search-container relative max-w-xl mx-auto mt-8" style="position:relative; margin-top: 2rem; margin-bottom: 1.5rem;">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 1.5rem; height: 1.5rem; color: var(--text-muted); position: absolute; left: 1rem; top: 1.15rem;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        <input type="text" id="global-search" class="search-bar" placeholder="Search 100+ tools (e.g. PDF, Image, CSS)..." style="padding-left: 3rem; margin: 0; width: 100%; border-radius: 0.75rem; padding-top: 1rem; padding-bottom: 1rem; font-size: 1.1rem; background-color: var(--card-bg); border: 1px solid var(--border); box-shadow: var(--shadow-sm); color: var(--text-color);">
      </div>
      
      <section class="w-full flex justify-center gap-3 mb-8 flex-wrap" id="home-categories">
          <button class="btn category-btn filter-btn" data-filter="all" style="background:var(--primary);color:white;border-color:var(--primary);">All Categories</button>
          <button class="btn category-btn filter-btn" data-filter="image">Image Tools</button>
          <button class="btn category-btn filter-btn" data-filter="pdf">PDF Tools</button>
          <button class="btn category-btn filter-btn" data-filter="text">Text Tools</button>
          <button class="btn category-btn filter-btn" data-filter="seo">SEO Tools</button>
          <button class="btn category-btn filter-btn" data-filter="qr">QR Tools</button>
          <button class="btn category-btn filter-btn" data-filter="dev">Dev Tools</button>
          <button class="btn category-btn filter-btn" data-filter="calc">Calculators</button>
      </section>

      <div class="hero-actions" style="display: flex; justify-content: center; align-items: center; gap: 2rem; margin-top: 3.5rem; margin-bottom: 2rem; flex-wrap: wrap;">
        <a href="#home-categories" class="explore-btn" style="display: inline-flex; align-items: center; gap: 1rem; background: linear-gradient(90deg, #c16bf7 0%, #16d5fc 100%); color: #000000; padding: 0.875rem 2.5rem; border-radius: 9999px; font-weight: 600; font-size: 1.125rem; text-decoration: none; box-shadow: 0 4px 14px 0 rgba(34, 211, 238, 0.39); transition: transform 0.2s, box-shadow 0.2s;">
            Explore the archive <span style="font-size: 1.25em;">&rarr;</span>
        </a>
        <a href="/about.html" class="journal-link" style="color: var(--text-color); font-weight: 600; font-size: 0.95rem; letter-spacing: 0.25em; text-transform: uppercase; text-decoration: none; transition: opacity 0.2s;">
            READ THE JOURNAL
        </a>
      </div>
    </section>

    `;

gen = gen.substring(0, startIdx) + newHero + gen.substring(endIdx);
fs.writeFileSync('generator.js', gen);
