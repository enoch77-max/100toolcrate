import fs from 'fs';
import path from 'path';

const stylePath = path.join(process.cwd(), 'assets', 'css', 'style.css');
let styleContent = fs.readFileSync(stylePath, 'utf8');

// Update Root Variables
styleContent = styleContent.replace(
  /:root\s*{[\s\S]*?}/,
  `:root {
  --bg-color: #f8fafc;
  --text-color: #0f172a;
  --text-muted: #64748b;
  --card-bg: #ffffff;
  --primary: #00E5FF;
  --secondary: #D066FF;
  --tertiary: #FF3D81;
  --neutral: #0F172A;
  --accent: var(--secondary);
  --border: #e2e8f0;
  --border-light: #f1f5f9;
  --header-bg: #ffffff;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  --glow-shadow: 0 8px 25px -5px rgba(0, 229, 255, 0.4);
}`
);

// Update Dark Mode Variables
styleContent = styleContent.replace(
  /\[data-theme="dark"\]\s*{[\s\S]*?}/,
  `[data-theme="dark"] {
  --bg-color: #0F172A;
  --text-color: #f8fafc;
  --text-muted: #94a3b8;
  --card-bg: #1e293b;
  --primary: #00E5FF;
  --secondary: #D066FF;
  --tertiary: #FF3D81;
  --neutral: #0F172A;
  --accent: var(--secondary);
  --border: #334155;
  --border-light: #1e293b;
  --header-bg: #0F172A;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.3);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.4);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.5);
  --glow-shadow: 0 8px 25px -5px rgba(0, 229, 255, 0.3);
}`
);

// Update .tool-card:hover to use --glow-shadow
styleContent = styleContent.replace(
  /\.tool-card:hover\s*{[^}]*box-shadow:[^;]+;/m,
  `.tool-card:hover {\n  transform: translateY(-4px);\n  box-shadow: var(--glow-shadow);\n  border-color: var(--primary);`
);

// Remove existing .logo-image and replace with .logo-image-mask
if (!styleContent.includes('.logo-image-mask')) {
  styleContent = styleContent.replace(
    /\.logo-image\s*{[\s\S]*?}/g,
    `.logo-image-mask {
  display: block;
  height: 2.85rem;
  width: 220px;
  -webkit-mask-image: url('/assets/logo.png');
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: left center;
  mask-image: url('/assets/logo.png');
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: left center;
  background: linear-gradient(to right, #00E5FF, #CBD5E1);
  transition: transform 0.2s ease;
}
.logo-image-mask:hover {
  transform: scale(1.02);
}`
  );
}

fs.writeFileSync(stylePath, styleContent);
console.log('Updated style.css');

const newLogoHtml = `<div class="logo-image-mask" role="img" aria-label="100ToolCrate"></div>`;

// Update generator.js
const genPath = path.join(process.cwd(), 'generator.js');
let genContent = fs.readFileSync(genPath, 'utf8');
genContent = genContent.replace(/<img src="\/assets\/logo\.png\?v=\$\{ASSET_VERSION\}" alt="100ToolCrate" class="logo-image" \/>/g, newLogoHtml);
fs.writeFileSync(genPath, genContent);
console.log('Updated generator.js');

// Update blog templates
const blogTemplates = ['blog/index_template.html', 'blog/template.html'];
for (const file of blogTemplates) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/<img src="\/assets\/logo\.png[^>]+>/g, newLogoHtml);
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
}

// Update static HTML files
const staticFiles = ['about.html', 'contact.html', 'disclaimer.html', 'privacy-policy.html', 'terms.html', 'tools.html'];
for (const file of staticFiles) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/<img src="\/assets\/logo\.png[^>]+>/g, newLogoHtml);
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
}
