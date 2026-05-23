const fs = require('fs');
let css = fs.readFileSync('assets/css/style.css', 'utf8');

if (!css.includes('.explore-btn:hover')) {
    css += `
.explore-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(34, 211, 238, 0.5) !important;
  color: #000000 !important;
}
.journal-link:hover {
  opacity: 0.7;
}
`;
    fs.writeFileSync('assets/css/style.css', css);
    console.log('Added hover states for hero actions to style.css');
}
