const fs = require('fs');
const path = require('path');

const newFooterHtml = `<footer class="footer">
  <div class="container footer-content">
    <div class="footer-brand">
       <h3>100ToolCrate</h3>
       <p>100 Free Online Tools in One Place - 100ToolCrate</p>
    </div>
    <div class="footer-column">
       <h4>Alternatives</h4>
       <a href="/alternatives/smallseotools-alternative">SmallSEOTools Alternative</a>
       <a href="/alternatives/ilovepdf-alternative">iLovePDF Alternative</a>
       <a href="/alternatives/10015-io-alternative">10015.io Alternative</a>
       <a href="/alternatives/tinywow-alternative">TinyWow Alternative</a>
       <a href="/alternatives/duplichecker-alternative">DupliChecker Alternative</a>
    </div>
    <div class="footer-column">
       <h4>Legal & Info</h4>
       <a href="/about">About</a>
       <a href="/contact">Contact</a>
       <a href="/privacy-policy">Privacy Policy</a>
       <a href="/terms">Terms of Service</a>
       <a href="/disclaimer">Disclaimer</a>
    </div>
  </div>
</footer>`;

// Regex to match existing footer
const footerRegex = /<footer class="footer">[\s\S]*?<\/footer>/;

const staticFiles = [
    'index.html', 'about.html', 'contact.html', 'privacy-policy.html', 'terms.html', 'disclaimer.html', 'tools.html'
];

staticFiles.forEach(file => {
    const filePath = path.join(path.join(__dirname, '..'), file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        content = content.replace(footerRegex, newFooterHtml);
        fs.writeFileSync(filePath, content);
        console.log(`Updated ${file}`);
    }
});

// Update alternatives as well
const altDir = path.join(path.join(__dirname, '..'), 'alternatives');
if (fs.existsSync(altDir)) {
    const altFiles = fs.readdirSync(altDir);
    altFiles.forEach(file => {
        const filePath = path.join(altDir, file);
        let content = fs.readFileSync(filePath, 'utf8');
        content = content.replace(footerRegex, newFooterHtml);
        fs.writeFileSync(filePath, content);
        console.log(`Updated alternatives/${file}`);
    });
}

// Update generator.js
const genPath = path.join(path.join(__dirname, '..'), 'generator.js');
let genContent = fs.readFileSync(genPath, 'utf8');
genContent = genContent.replace(footerRegex, newFooterHtml);
fs.writeFileSync(genPath, genContent);
console.log('Updated generator.js');

// Update CSS
const cssPath = path.join(path.join(__dirname, '..'), 'assets', 'css', 'style.css');
let cssContent = fs.readFileSync(cssPath, 'utf8');

// Replace .footer-content styling
cssContent = cssContent.replace(
    /\.footer-content\s*\{[\s\S]*?\}/,
    `.footer-content { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 2rem; align-items: start; }`
);

cssContent = cssContent.replace(
    /\.footer-links\s*\{[\s\S]*?\}/,
    `.footer-column { display: flex; flex-direction: column; gap: 0.75rem; }`
);

cssContent = cssContent.replace(
    /\.footer-links\s*a\s*\{[\s\S]*?\}/,
    `.footer-column h4 { font-size: 0.875rem; color: var(--text-color); font-weight: 700; margin-bottom: 0.25rem; }\n.footer-column a { font-size: 0.75rem; color: var(--text-muted); text-decoration: none; transition: color 0.2s; }`
);

cssContent = cssContent.replace(
    /\.footer-links\s*a:hover\s*\{[\s\S]*?\}/,
    `.footer-column a:hover { color: var(--primary); }`
);

// Mobile updates
cssContent = cssContent.replace(
    /\.footer-content\s*\{[\s\S]*?flex-direction:\s*column[\s\S]*?\}/,
    `.footer-content { grid-template-columns: 1fr; text-align: center; gap: 1.5rem; }`
);
cssContent = cssContent.replace(
    /\.footer-links\s*\{[\s\S]*?flex-wrap:\s*wrap[\s\S]*?\}/,
    `.footer-column { align-items: center; }`
);

fs.writeFileSync(cssPath, cssContent);
console.log('Updated style.css');
