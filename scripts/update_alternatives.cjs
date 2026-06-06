const fs = require('fs');
const path = require('path');

// 1. Read generator.js to get current ASSET_VERSION
const generatorPath = path.join(__dirname, '..', 'generator.js');
const generatorContent = fs.readFileSync(generatorPath, 'utf8');
const assetVersionMatch = generatorContent.match(/const ASSET_VERSION = '([^']+)';/);
if (!assetVersionMatch) {
    console.error("Error: Could not find ASSET_VERSION in generator.js");
    process.exit(1);
}
const assetVersion = assetVersionMatch[1];
console.log(`Found ASSET_VERSION: ${assetVersion}`);

// 2. Define regexes for updating assets and logo in alternatives
const styleRegex = /href="\/assets\/css\/style\.css\?v=[^"]*"/g;
const themeRegex = /src="\/assets\/js\/theme\.js\?v=[^"]*"/g;
const mainRegex = /src="\/assets\/js\/main\.js\?v=[^"]*"/g;
const searchRegex = /src="\/assets\/js\/search\.js\?v=[^"]*"/g;
const logoRegex = /<img\s+src="\/assets\/logo\.png(?:\?v=[^"]*)?"/g;

const altDir = path.join(__dirname, '..', 'alternatives');
if (!fs.existsSync(altDir)) {
    console.error("Error: alternatives directory not found.");
    process.exit(1);
}

const altFiles = fs.readdirSync(altDir).filter(f => f.endsWith('.html'));

altFiles.forEach(file => {
    const filePath = path.join(altDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace styles and scripts version
    content = content.replace(styleRegex, `href="/assets/css/style.css?v=${assetVersion}"`);
    content = content.replace(themeRegex, `src="/assets/js/theme.js?v=${assetVersion}"`);
    content = content.replace(mainRegex, `src="/assets/js/main.js?v=${assetVersion}"`);
    content = content.replace(searchRegex, `src="/assets/js/search.js?v=${assetVersion}"`);
    
    // Replace logo.png with versioned logo.png
    content = content.replace(logoRegex, `<img src="/assets/logo.png?v=${assetVersion}"`);
    
    fs.writeFileSync(filePath, content);
    console.log(`Updated assets version in alternatives/${file}`);
});

console.log("All alternative pages updated successfully!");
