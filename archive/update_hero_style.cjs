const fs = require('fs');
let gen = fs.readFileSync('generator.js', 'utf8');

const oldHeroRegex = /<section class="hero text-center container">([\s\S]*?)<div class="search-container relative max-w-xl mx-auto mt-8"/;

const newHeroStyled = `<section class="hero text-center container">
      <h1 style="color:#06b6d4; font-size: clamp(2.5rem, 6vw, 4.5rem); font-weight: 900; letter-spacing: -0.03em; margin-bottom: 0.25rem;">
        100ToolCrate
      </h1>
      <p style="font-size: clamp(1rem, 2vw, 1.25rem); color: var(--text-muted); max-width: 48rem; margin: 0 auto;">Private, fast, and browser-based utility tools. No account required.</p>
      
      <div class="search-container relative max-w-xl mx-auto mt-8"`;

gen = gen.replace(oldHeroRegex, newHeroStyled);

// append actions after category filters
const actionsHTML = `
      <div class="hero-actions" style="margin-top: 3rem; margin-bottom: 2rem;">
        <a href="#home-categories" class="explore-btn">Explore the archive &rarr;</a>
        <a href="/about.html" class="journal-link">READ THE JOURNAL</a>
      </div>
    </section>
`;

gen = gen.replace(/<\/section>([\s]*<section class="w-full flex justify-center gap-3 mt-4 mb-4 flex-wrap" id="home-categories">)/, actionsHTML + '$1');

fs.writeFileSync('generator.js', gen);
