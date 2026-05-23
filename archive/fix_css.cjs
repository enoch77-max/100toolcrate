const fs = require('fs');

let css = fs.readFileSync('assets/css/style.css', 'utf8');

css = css.replace(/\.logo-animated-icon\s*{[^}]*}/, `.logo-animated-icon {
  width: 2.75rem;
  height: 2.75rem;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}`);

css = css.replace(/\.logo-animated-icon:hover\s*{[^}]*}/, `.logo-animated-icon:hover {
  transform: translateY(-2px) scale(1.05);
}`);

css = css.replace(/\.logo-text\s*{[^}]*}/, `.logo-text {
  font-weight: 800;
  font-size: 1.35rem;
  letter-spacing: -0.015em;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  margin: 0;
}`);

// remove .logo-text span rule
css = css.replace(/\.logo-text\s*span\s*{[^}]*}/, `.logo-100 { color: #06b6d4; }
.logo-tc { color: var(--text-color); }`);

fs.writeFileSync('assets/css/style.css', css);
console.log('css updated');
