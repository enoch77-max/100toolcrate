const fs = require('fs');

// 1. Update style.css
let css = fs.readFileSync('assets/css/style.css', 'utf8');

if (!css.includes('Plus Jakarta Sans')) {
  // Add font import at the top
  const importFont = "@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');\n";
  css = importFont + css;
  // Replace font-family
  css = css.replace(/font-family:[^;]+;/, "font-family: 'Plus Jakarta Sans', system-ui, sans-serif;");
  fs.writeFileSync('assets/css/style.css', css);
}


// 2. Update generator.js
let gen = fs.readFileSync('generator.js', 'utf8');

// Replace the current hero actions with the correctly styled one
const oldHeroActionsRegex = /<div class="hero-actions"[\s\S]*?<\/div>/;

const newHeroActions = `
      <div class="hero-actions" style="display: flex; justify-content: center; align-items: center; gap: 2rem; margin-top: 3.5rem; margin-bottom: 2rem; flex-wrap: wrap;">
        <a href="/tools.html" class="explore-btn" style="display: inline-flex; align-items: center; gap: 1rem; background: linear-gradient(90deg, #c16bf7 0%, #16d5fc 100%); color: #000000; padding: 1rem 2.5rem; border-radius: 9999px; font-weight: 700; font-size: 1.125rem; text-decoration: none; box-shadow: 0 4px 14px 0 rgba(34, 211, 238, 0.39); transition: transform 0.2s, box-shadow 0.2s; letter-spacing: -0.01em;">
            View All 100 Tools <span style="font-size: 1.25em; line-height: 1;">&rarr;</span>
        </a>
        <a href="/about.html" class="journal-link" style="color: var(--text-color); font-weight: 700; font-size: 0.95rem; letter-spacing: 0.15em; text-transform: uppercase; text-decoration: none; transition: opacity 0.2s;">
            About Us
        </a>
      </div>
`;
gen = gen.replace(oldHeroActionsRegex, newHeroActions);

// Hide or replace the old "View All 100 Tools" button at the bottom since we moved it up.
// Find the exact string in generator.js and remove it.
const bottomButtonSection = `<div class="text-center mt-8">
        <a href="/tools.html" class="btn primary-btn" style="padding: 0.75rem 2rem;">View All 100 Tools &rarr;</a>
      </div>`;
gen = gen.replace(bottomButtonSection, '');

fs.writeFileSync('generator.js', gen);
console.log('Fixed fonts and replaced hero actions with View All Tools');
