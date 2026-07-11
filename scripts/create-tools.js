import fs from 'fs';
import path from 'path';

// Tool metadata only. The current UI template is owned by generator.js,
// assets/css/style.css, and assets/js/tools-logic.js. Future tools added here
// should rely on that shared template instead of adding per-tool page markup.

const tools = [
  // Image Tools
  { id: 'image-compressor', title: 'Image Compressor', cat: 'Image', desc: 'Compress JPG, PNG, and WebP images locally in your browser.' },
  { id: 'image-resizer', title: 'Image Resizer', cat: 'Image', desc: 'Resize dimensions of your images quickly online.' },
  { id: 'jpg-to-png', title: 'JPG to PNG Converter', cat: 'Image', desc: 'Convert JPG files to PNG format with transparency support.' },
  { id: 'png-to-jpg', title: 'PNG to JPG Converter', cat: 'Image', desc: 'Convert PNG images to JPG for smaller file sizes.' },
  { id: 'image-to-webp', title: 'JPG/PNG to WebP', cat: 'Image', desc: 'Convert images to WebP format for fast web delivery.' },
  { id: 'webp-to-jpg', title: 'WebP to JPG', cat: 'Image', desc: 'Convert WebP images back to compatible JPG format.' },
  { id: 'image-cropper', title: 'Image Cropper', cat: 'Image', desc: 'Crop your images easily in the browser.' },
  { id: 'profile-picture-maker', title: 'Profile Picture Cropper', cat: 'Image', desc: 'Create perfect circular profile pictures for social media.' },
  { id: 'passport-photo-maker', title: 'Passport Photo Size Maker', cat: 'Image', desc: 'Resize images to standard passport photo sizes.' },
  { id: 'gradient-generator-img', title: 'Gradient Generator', cat: 'Image', desc: 'Create beautiful gradient backgrounds and save them.' },
  { id: 'image-flip', title: 'Image Flip/Mirror', cat: 'Image', desc: 'Flip or mirror your images horizontally and vertically.' },
  { id: 'image-watermark', title: 'Image Watermark Tool', cat: 'Image', desc: 'Add text watermarks to your images locally.' },
  { id: 'remove-image-metadata', title: 'Remove Image Metadata', cat: 'Image', desc: 'Strip EXIF data from images for privacy.' },
  { id: 'image-metadata-viewer', title: 'Image Metadata Viewer', cat: 'Image', desc: 'View EXIF and metadata information of an image.' },
  { id: 'blur-face', title: 'Blur Face / Blur Area', cat: 'Image', desc: 'Blur parts of an image to hide sensitive information.' },
  { id: 'pixelate-image', title: 'Pixelate Image', cat: 'Image', desc: 'Apply a pixelation effect to any image.' },
  { id: 'color-picker-image', title: 'Color Picker from Image', cat: 'Image', desc: 'Extract exact colors from any part of an uploaded image.' },
  { id: 'image-palette', title: 'Image Palette Generator', cat: 'Image', desc: 'Generate a color palette automatically from a photo.' },
  { id: 'grayscale-image', title: 'Grayscale Image', cat: 'Image', desc: 'Convert colored images into black and white.' },
  { id: 'bg-color-changer', title: 'Image BG Color Changer', cat: 'Image', desc: 'Change the background color of images.' },
  { id: 'image-to-url', title: 'Image to URL', cat: 'Image', desc: 'Create temporary browser image URLs and data URLs with automatic 2 MB compression.' },

  // PDF Tools
  { id: 'pdf-merger', title: 'PDF Merger', cat: 'PDF', desc: 'Combine multiple PDF files into one A4-sized PDF.' },
  { id: 'pdf-splitter', title: 'PDF Splitter', cat: 'PDF', desc: 'Extract pages from a PDF to create a new one.' },
  { id: 'pdf-compressor', title: 'PDF Compressor', cat: 'PDF', desc: 'Reduce the file size of your PDF documents.' },
  { id: 'images-to-pdf', title: 'Images to PDF', cat: 'PDF', desc: 'Convert multiple images into a single PDF document.' },
  { id: 'text-to-pdf', title: 'Text to PDF Converter', cat: 'PDF', desc: 'Convert raw text into a downloadable PDF document.' },
  { id: 'jpg-to-pdf', title: 'JPG to PDF', cat: 'PDF', desc: 'Convert a JPG image to a PDF file.' },
  { id: 'pdf-to-images', title: 'PDF to Images', cat: 'PDF', desc: 'Extract all pages of a PDF into separate images.' },
  { id: 'pdf-rotator', title: 'PDF Page Rotator', cat: 'PDF', desc: 'Rotate PDF pages permanently.' },
  { id: 'pdf-reorder', title: 'PDF Page Reorder', cat: 'PDF', desc: 'Change the order of pages within a PDF.' },
  { id: 'pdf-extractor', title: 'PDF Page Extractor', cat: 'PDF', desc: 'Extract specific pages from your PDF.' },
  { id: 'pdf-counter', title: 'PDF Page Counter', cat: 'PDF', desc: 'Count the total number of pages in a PDF file.' },
  { id: 'pdf-metadata-viewer', title: 'PDF Metadata Viewer', cat: 'PDF', desc: 'View author, title, and creation data of a PDF.' },
  { id: 'pdf-metadata-remover', title: 'PDF Metadata Remover', cat: 'PDF', desc: 'Remove sensitive metadata from PDF files.' },
  { id: 'add-page-numbers', title: 'Add Page Numbers to PDF', cat: 'PDF', desc: 'Automatically insert page numbers into your PDF.' },
  { id: 'pdf-lock', title: 'PDF Lock Tool', cat: 'PDF', desc: 'Secure your PDF with a password.' },
  { id: 'pdf-unlock', title: 'PDF Unlock Tool', cat: 'PDF', desc: 'Remove password from a PDF (if you know the password).' },
  { id: 'pdf-text-extractor', title: 'PDF Text Extractor', cat: 'PDF', desc: 'Extract plain text content from a PDF document.' },
  { id: 'pdf-form-filler', title: 'PDF Form Filler', cat: 'PDF', desc: 'Fill out interactive PDF forms directly in the browser.' },
  { id: 'pdf-signature', title: 'PDF Signature Tool', cat: 'PDF', desc: 'Add your digital signature or drawing to a PDF.' },
  { id: 'pdf-watermark', title: 'PDF Watermark Tool', cat: 'PDF', desc: 'Add a text watermark across your PDF pages.' },
  { id: 'pdf-to-zip', title: 'PDF to ZIP Image Pack', cat: 'PDF', desc: 'Convert PDF to images and pack them in a ZIP archive.' },

  // Text Tools
  { id: 'word-counter', title: 'Word Counter', cat: 'Text', desc: 'Count words, characters, and spaces in your text.' },
  { id: 'character-counter', title: 'Character Counter', cat: 'Text', desc: 'Count the exact number of characters in a string.' },
  { id: 'sentence-counter', title: 'Sentence Counter', cat: 'Text', desc: 'Count the number of sentences in your text.' },
  { id: 'paragraph-counter', title: 'Paragraph Counter', cat: 'Text', desc: 'Count paragraphs and line breaks.' },
  { id: 'case-converter', title: 'Case Converter', cat: 'Text', desc: 'Convert text to UPPERCASE, lowercase, Title Case, etc.' },
  { id: 'remove-extra-spaces', title: 'Remove Extra Spaces', cat: 'Text', desc: 'Clear out multi-spaces and trailing whitespaces.' },
  { id: 'remove-duplicate-lines', title: 'Remove Duplicate Lines', cat: 'Text', desc: 'Filter out duplicate lines from your text lists.' },
  { id: 'sort-lines', title: 'Sort Lines Alphabetically', cat: 'Text', desc: 'Sort lines A-Z or Z-A easily.' },
  { id: 'reverse-text', title: 'Reverse Text Tool', cat: 'Text', desc: 'Reverse the exact character order of your text.' },
  { id: 'find-replace-text', title: 'Find and Replace Text', cat: 'Text', desc: 'Quickly find and replace strings in large texts.' },
  { id: 'text-diff', title: 'Text Difference Checker', cat: 'Text', desc: 'Compare two text blocks to see the differences.' },
  { id: 'markdown-previewer', title: 'Markdown Previewer', cat: 'Text', desc: 'Write and preview Markdown syntax in real-time.' },
  { id: 'html-entity-encoder', title: 'HTML Entity Encoder/Decoder', cat: 'Text', desc: 'Encode and decode HTML safe entities.' },
  { id: 'url-encoder', title: 'URL Encoder/Decoder', cat: 'Text', desc: 'Safely encode and decode URL strings.' },
  { id: 'base64-encoder', title: 'Base64 Encoder/Decoder', cat: 'Text', desc: 'Convert text or data to and from Base64.' },
  { id: 'slug-generator', title: 'Slug Generator', cat: 'Text', desc: 'Convert any title into a URL-friendly slug.' },
  { id: 'meta-title-checker', title: 'Meta Title Length Checker', cat: 'SEO', desc: 'Check if your SEO title is within optimal length limits.' },
  { id: 'meta-desc-checker', title: 'Meta Description Length Checker', cat: 'SEO', desc: 'Ensure your meta descriptions are perfectly sized.' },
  { id: 'keyword-density', title: 'Keyword Density Checker', cat: 'SEO', desc: 'Analyze text for keyword usage and density.' },
  { id: 'read-time-calculator', title: 'Read Time Calculator', cat: 'Text', desc: 'Estimate how long it will take to read an article.' },

  // QR Tools
  { id: 'qr-generator', title: 'QR Code Generator', cat: 'QR', desc: 'Create a custom QR code from text or URL.' },
  { id: 'qr-scanner', title: 'QR Code Scanner', cat: 'QR', desc: 'Scan QR codes using your device camera or uploaded image.' },
  { id: 'wifi-qr', title: 'Wi-Fi QR Code Generator', cat: 'QR', desc: 'Generate a QR code to easily share your Wi-Fi.' },
  { id: 'vcard-qr', title: 'vCard QR Code Generator', cat: 'QR', desc: 'Create a digital business card QR code.' },
  { id: 'whatsapp-link', title: 'WhatsApp Chat Link Generator', cat: 'QR', desc: 'Create direct click-to-chat WhatsApp links.' },
  { id: 'mailto-link', title: 'Mailto Link Generator', cat: 'QR', desc: 'Generate HTML mailto links with subject and body.' },
  { id: 'tel-link', title: 'Tel Link Generator', cat: 'QR', desc: 'Create clickable telephone links for websites.' },
  { id: 'utm-builder', title: 'UTM Link Builder', cat: 'SEO', desc: 'Build tracking URLs for Google Analytics campaigns.' },
  { id: 'short-link', title: 'Short Clean Link Display Tool', cat: 'QR', desc: 'Format and display long links cleanly.' },
  { id: 'qr-label-maker', title: 'QR Code Label Maker', cat: 'QR', desc: 'Design printable labels featuring QR codes.' },

  // Dev Tools
  { id: 'json-formatter', title: 'JSON Formatter', cat: 'Dev', desc: 'Format and beautify ugly JSON strings.' },
  { id: 'json-validator', title: 'JSON Validator', cat: 'Dev', desc: 'Validate your JSON syntax and highlight errors.' },
  { id: 'json-minifier', title: 'JSON Minifier', cat: 'Dev', desc: 'Compress JSON strings by removing spaces.' },
  { id: 'css-beautifier', title: 'CSS Beautifier', cat: 'Dev', desc: 'Format and indent CSS code for readability.' },
  { id: 'css-minifier', title: 'CSS Minifier', cat: 'Dev', desc: 'Minify CSS files to speed up page load times.' },
  { id: 'js-beautifier', title: 'JavaScript Beautifier', cat: 'Dev', desc: 'Format minified JavaScript code cleanly.' },
  { id: 'js-minifier', title: 'JavaScript Minifier', cat: 'Dev', desc: 'Compress JavaScript code to save bandwidth.' },
  { id: 'html-beautifier', title: 'HTML Beautifier', cat: 'Dev', desc: 'Format unstructured HTML code.' },
  { id: 'html-minifier', title: 'HTML Minifier', cat: 'Dev', desc: 'Minify HTML to save space and load faster.' },
  { id: 'regex-tester', title: 'Regex Tester', cat: 'Dev', desc: 'Test regular expressions against text data.' },
  { id: 'uuid-generator', title: 'UUID Generator', cat: 'Dev', desc: 'Generate secure Version 4 UUIDs instantly.' },
  { id: 'hash-generator', title: 'Hash Generator', cat: 'Dev', desc: 'Generate MD5, SHA-1, SHA-256, and SHA-512 hashes.' },
  { id: 'password-generator', title: 'Password Generator', cat: 'Dev', desc: 'Create secure, highly randomized passwords.' },
  { id: 'color-converter', title: 'Color Converter', cat: 'Dev', desc: 'Convert colors between HEX, RGB, HSL, and CMYK.' },
  { id: 'css-gradient', title: 'CSS Gradient Generator', cat: 'Dev', desc: 'Build and export CSS gradient code visually.' },
  { id: 'box-shadow', title: 'Box Shadow Generator', cat: 'Dev', desc: 'Create CSS drop shadows with visual controls.' },
  { id: 'border-radius', title: 'Border Radius Generator', cat: 'Dev', desc: 'Generate complex CSS border-radius shapes.' },
  { id: 'css-clamp', title: 'CSS Clamp Generator', cat: 'Dev', desc: 'Calculate fluid typography clamp() functions.' },
  { id: 'flexbox-play', title: 'Flexbox Playground', cat: 'Dev', desc: 'Learn and test CSS Flexbox layouts.' },
  { id: 'css-grid', title: 'CSS Grid Generator', cat: 'Dev', desc: 'Design CSS grid layouts and export code.' },

  // Calculators
  { id: 'percentage-calculator', title: 'Percentage Calculator', cat: 'Calc', desc: 'Calculate percentages easily and accurately.' },
  { id: 'discount-calculator', title: 'Discount Calculator', cat: 'Calc', desc: 'Find out the final price after discount.' },
  { id: 'profit-margin', title: 'Profit Margin Calculator', cat: 'Calc', desc: 'Calculate gross profit and margin percentages.' },
  { id: 'vat-tax', title: 'VAT/Tax Calculator', cat: 'Calc', desc: 'Add or remove VAT/Tax amounts from a price.' },
  { id: 'loan-emi', title: 'Loan EMI Calculator', cat: 'Calc', desc: 'Calculate your monthly loan payments.' },
  { id: 'date-diff', title: 'Date Difference Calculator', cat: 'Calc', desc: 'Calculate the total days between two dates.' },
  { id: 'age-calculator', title: 'Age Calculator', cat: 'Calc', desc: 'Calculate your exact age in years, months, and days.' },
  { id: 'time-duration', title: 'Time Duration Calculator', cat: 'Calc', desc: 'Find the duration between two times.' },
  { id: 'unit-converter', title: 'Unit Converter', cat: 'Calc', desc: 'Convert length, weight, area, and temperature values.' },
  { id: 'invoice-generator', title: 'Invoice Generator', cat: 'Calc', desc: 'Create and generate fully functional invoice PDFs.' }
];

// Add extra required fields
const fullyPopulatedTools = tools.map((t, index) => {
  return {
    ...t,
    slug: t.id,
    url: `/tools/${t.id}.html`,
    seoTitle: `${t.title} - Free Online Tool | 100ToolCrate`,
    seoDesc: `Free browser-based ${t.title}. ${t.desc} Fast, secure, and easy to use without uploading tool content to our server.`,
    content: `
      <h3>What is the ${t.title}?</h3>
      <p>The ${t.title} is a free, fast, and secure local tool designed to help you with your daily tasks. Simply open it in your browser and it works instantly.</p>
      <h3>How to use ${t.title}</h3>
      <p>Using this tool is extremely simple. Follow the on-screen inputs to get your result immediately. Tool input is processed in your browser and is not uploaded to our server.</p>
      <h3>Why use this tool?</h3>
      <p>Our ${t.title} offers excellent performance and accurate results directly in the browser. You don't need any technical skills to use it.</p>
    `,
    faqs: [
      { q: `Is the ${t.title} safe to use?`, a: 'Yes. Tool input is processed in your browser and is not uploaded to our server.' },
      { q: `Do I need to pay to use it?`, a: 'No, all tools on 100ToolCrate are 100% free with no hidden fees.' },
      { q: `Does it work on mobile devices?`, a: 'Yes, our platform is fully responsive and works perfectly on smartphones and tablets.' }
    ]
  };
});

fs.writeFileSync(path.join(process.cwd(), 'tools.json'), JSON.stringify(fullyPopulatedTools, null, 2));
console.log('Generated tools.json with 100 tools');
