# 100 in 1 Tool - Free Online Tools

100 Free Online Tools in One Place. Image edits, PDFs, Generators, Minifiers, and Calculators working locally in your browser.

## Deployment & Build Architecture
This project is built using a custom vanilla JavaScript static site generator. We avoided bloated frameworks per the requirements.

### How it works:
1. `tools.json` contains the metadata for all 100 tools.
2. `generator.js` builds the entire website statically by injecting components into `tool-template.html` and outputting it into `tools/`.
3. Auto-generates `sitemap.xml` and `robots.txt`.

### Build Instructions:
1. Ensure Node.js is installed.
2. Run `npm install`
3. Run `npm run build`
4. The site is now completely statically generated. You can serve the root directory on **Netlify**, **GitHub Pages**, **Vercel**, or **Hostinger**!

### Development Server:
Run `npm run dev` to start a local static server on `localhost:3000`.

## Features
- **100 Individual Tool Pages** generated automatically with SEO-friendly meta tags.
- **Vanilla JavaScript**: All processing runs securely in the browser. 
- **Dark Mode**: Persisted local state via `localStorage`.
- **Search Functionality**: Instant tool discovery.
- **Categories**: Image, PDF, Text, SEO, QR, Dev, Calc.
