const fs = require('fs');

let css = fs.readFileSync('assets/css/style.css', 'utf8');

if (!css.includes('.hero-banner')) {
css += `
.hero-banner {
  width: 100%;
  background: #0B1320;
  background-image: 
    radial-gradient(circle at top center, rgba(34, 211, 238, 0.15) 0%, transparent 60%),
    radial-gradient(at center bottom, rgba(193, 107, 247, 0.1) 0%, transparent 50%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding: 6rem 1rem 5rem 1rem;
  color: #f8fafc;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero-banner::before {
  content: '';
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: url('data:image/svg+xml;utf8,<svg width="40" height="40" xmlns="http://www.w3.org/2000/svg"><circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.05)"/></svg>');
  pointer-events: none;
}

.hero-title {
  color: #00C4D9;
  font-size: clamp(3.5rem, 8vw, 6rem) !important;
  font-weight: 900 !important;
  letter-spacing: -0.04em !important;
  margin-bottom: 1rem;
  text-shadow: 0 4px 20px rgba(0, 196, 217, 0.3);
  line-height: 1.1;
}

.hero-subtitle {
  font-size: clamp(1.125rem, 2.5vw, 1.35rem) !important;
  color: #94a3b8 !important;
  max-width: 48rem;
  margin: 0 auto;
  letter-spacing: 0.01em;
  font-weight: 400;
}

.hero-search-wrapper {
  position: relative;
  max-width: 36rem;
  margin: 3.5rem auto 3rem auto;
  z-index: 10;
}

.hero-search-wrapper svg {
  position: absolute;
  left: 1.25rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.5rem;
  height: 1.5rem;
  color: #64748b;
}

.hero-search-wrapper input {
  width: 100%;
  padding: 1.1rem 1rem 1.1rem 3.5rem;
  background-color: rgba(15, 23, 42, 0.7) !important;
  border: 1px solid rgba(255,255,255, 0.15) !important;
  border-radius: 9999px !important;
  font-size: 1.125rem !important;
  color: #f8fafc !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5) !important;
  backdrop-filter: blur(8px) !important;
  transition: all 0.3s !important;
  margin: 0 !important;
}

.hero-search-wrapper input:focus {
  border-color: #00C4D9 !important;
  outline: none !important;
  box-shadow: 0 0 0 3px rgba(0, 196, 217, 0.2), 0 10px 25px -5px rgba(0, 0, 0, 0.5) !important;
}

.hero-search-wrapper input::placeholder {
  color: #64748b !important;
}

.hero-category-filters {
  display: flex !important;
  justify-content: center !important;
  gap: 0.75rem !important;
  margin-bottom: 4rem !important;
  flex-wrap: wrap !important;
  z-index: 10 !important;
  position: relative !important;
  margin-top: 0 !important;
}

.hero-category-filters .filter-btn {
  background: rgba(30, 41, 59, 0.4) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  color: #cbd5e1 !important;
  padding: 0.5rem 1.25rem !important;
  border-radius: 9999px !important;
  backdrop-filter: blur(4px) !important;
  font-weight: 500 !important;
  cursor: pointer !important;
  transition: all 0.2s !important;
}

.hero-category-filters .filter-btn[data-filter="all"] {
  background: #00C4D9 !important;
  color: #000000 !important;
  border-color: #00C4D9 !important;
  font-weight: 700 !important;
}

.hero-category-filters .filter-btn:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #ffffff !important;
}

.hero-actions {
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 2.5rem !important;
  flex-wrap: wrap !important;
  margin-top: 1rem !important;
  position: relative !important;
  z-index: 10 !important;
  margin-bottom: 0 !important;
}

.explore-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  background: linear-gradient(90deg, #c16bf7 0%, #16d5fc 100%) !important;
  color: #000000 !important;
  padding: 1rem 2.75rem !important;
  border-radius: 9999px !important;
  font-weight: 800 !important;
  font-size: 1.15rem !important;
  text-decoration: none !important;
  box-shadow: 0 4px 25px 0 rgba(22, 213, 252, 0.4) !important;
  transition: transform 0.2s, box-shadow 0.2s !important;
  border: none !important;
  letter-spacing: 0.02em !important;
}

.explore-btn:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 8px 30px rgba(22, 213, 252, 0.6) !important;
}

.journal-link {
  color: #ffffff !important;
  font-weight: 700 !important;
  font-size: 0.95rem !important;
  letter-spacing: 0.2em !important;
  text-transform: uppercase !important;
  text-decoration: none !important;
  transition: opacity 0.2s, text-shadow 0.2s !important;
}

.journal-link:hover {
  opacity: 1 !important;
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.6) !important;
}
`;
fs.writeFileSync('assets/css/style.css', css);
console.log('CSS updated');
}

let gen = fs.readFileSync('generator.js', 'utf8');

// The original generator.js had a <section class="hero text-center container"...
let startIndex = gen.indexOf('<section class="hero');
let endIndex = gen.indexOf('</section>', gen.indexOf('<div class="hero-actions"')) + 10;
if (startIndex !== -1 && endIndex > 10) {
    const oldHero = gen.substring(startIndex, endIndex);
    const newHero = `
    <section class="hero-banner">
      <h1 class="hero-title">100ToolCrate</h1>
      <p class="hero-subtitle">Private, fast, and browser-based utility tools. No account required.</p>
      
      <div class="hero-search-wrapper">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        <input type="text" id="global-search" placeholder="Search 100+ tools (e.g. PDF, Image, CSS)..." class="search-bar">
      </div>
      
      <div class="hero-category-filters" id="home-categories">
          <button class="filter-btn category-btn" data-filter="all">All Categories</button>
          <button class="filter-btn category-btn" data-filter="image">Image Tools</button>
          <button class="filter-btn category-btn" data-filter="pdf">PDF Tools</button>
          <button class="filter-btn category-btn" data-filter="text">Text Tools</button>
          <button class="filter-btn category-btn" data-filter="seo">SEO Tools</button>
          <button class="filter-btn category-btn" data-filter="qr">QR Tools</button>
          <button class="filter-btn category-btn" data-filter="dev">Dev Tools</button>
          <button class="filter-btn category-btn" data-filter="calc">Calculators</button>
      </div>

      <div class="hero-actions">
        <a href="#featured-tools" class="explore-btn">
            Explore the archive <span style="font-size: 1.25em; line-height: 1; padding-left:0.5rem">&rarr;</span>
        </a>
        <a href="/about.html" class="journal-link">
            READ THE JOURNAL
        </a>
      </div>
    </section>`;

    gen = gen.replace(oldHero, newHero);
    fs.writeFileSync('generator.js', gen);
    console.log('HTML updated');
} else {
    console.log('Could not find old hero block. startIndex:', startIndex, 'endIndex:', endIndex);
}
