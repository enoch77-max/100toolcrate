const fs = require('fs');

let gen = fs.readFileSync('generator.js', 'utf8');

const newLogoHtml = `
<div class="logo-container">
  <div class="logo-animated-icon" style="background: transparent; box-shadow: none; padding: 0; width: 2.75rem; height: 2.75rem;">
    <svg class="logo-svg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Tools -->
      <path d="M 28 40 L 15 15 C 8 8 20 2 25 10 C 28 14 31 18 35 25 Z" fill="#0a2a5e"/>
      <circle cx="19" cy="13" r="4" fill="var(--card-bg, white)"/>
      <rect x="43" y="10" width="14" height="40" rx="2" fill="#06b6d4"/>
      <rect x="46" y="-2" width="8" height="15" fill="#0a2a5e"/>
      <path d="M 72 40 L 85 15 C 95 10 100 25 90 30 Z" fill="#0a2a5e"/>
      <circle cx="88" cy="20" r="5" fill="var(--card-bg, white)"/>
      
      <!-- Crate Left Side -->
      <polygon points="50,95 5,70 5,35 50,60" fill="#0a2a5e"/>
      <!-- Crate Right Side -->
      <polygon points="50,95 95,70 95,35 50,60" fill="#0a2a5e"/>
      
      <!-- Slats Cutouts Left -->
      <polygon points="12,68 43,85 43,80 12,63" fill="var(--card-bg, white)"/>
      <polygon points="12,55 43,72 43,67 12,50" fill="var(--card-bg, white)"/>
      
      <!-- Slats Cutouts Right -->
      <polygon points="88,68 57,85 57,80 88,63" fill="var(--card-bg, white)"/>
      <polygon points="88,55 57,72 57,67 88,50" fill="var(--card-bg, white)"/>
      <!-- The teal stripe -->
      <polygon points="57,72 88,55 88,63 57,80" fill="#06b6d4"/>
      <polygon points="49,95 49,60 51,60 51,95" fill="var(--card-bg, white)"/>
    </svg>
  </div>
  <span class="logo-text"><span class="logo-100">100</span><span class="logo-tc">ToolCrate</span></span>
</div>
`;

// Replace logoHtml definition
const startIndex = gen.indexOf('const logoHtml = `');
const endIndex = gen.indexOf('`;', startIndex) + 2;

if(startIndex !== -1 && endIndex !== -1) {
    gen = gen.substring(0, startIndex) + 'const logoHtml = `' + newLogoHtml.replace(/`/g, '\\`') + '`;' + gen.substring(endIndex);
}

// Find and change text replacements
gen = gen.replace(/100 in 1 Tool/g, "100ToolCrate");
// Ensure seo desc isn't strictly disrupted, but keep the brand updated
gen = gen.replace(/100 Free Online Tools in One Place/gi, "100 Free Online Tools in One Place - 100ToolCrate");
gen = gen.replace(/100in1tool\.com/g, "100toolcrate.com");
gen = gen.replace(/<span class="gradient-100">100<\/span> Free Online Tools/g, `<span class="gradient-100" style="color:#06b6d4; background:none;-webkit-text-fill-color:initial;">100ToolCrate</span>`);
gen = gen.replace(/<span style="color:var\(--primary\);">in One Place<\/span>/g, ""); // They don't need this tag
// Change title to be nice
gen = gen.replace(/<title>100ToolCrate - Free Online Tools<\/title>/, "<title>100ToolCrate - The Ultimate Free Online Tools App</title>");

fs.writeFileSync('generator.js', gen);
console.log('generator updated');
