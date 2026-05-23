const fs = require('fs');
let gen = fs.readFileSync('generator.js', 'utf8');

const privacyContent = `<p>At 100ToolCrate, we take your privacy extremely seriously. Because we process files like PDFs, CSVs, and Images, it is important to clarify that <strong>all processing occurs strictly locally within your web browser</strong>.</p>
<p>No documents, files, or sensitive information are ever uploaded to our servers, stored in any database, or shared with third-party tracking networks. As soon as you close the tab or refresh the page, your loaded data is entirely purged from your active memory. You can use our tools securely without worrying about your corporate or personal data leaking, as we do not collect, retain, or transmit your processed files.</p>`;

const termsContent = `<p>Welcome to 100ToolCrate.</p>
<p>By relying on or using this service, you agree to these Terms. All software consists of local utilities provided strictly for lawful uses. We do not take ownership of any of the output generated, processed, or formatted by our site.</p>
<p><strong>Handling of Files:</strong> All files are processed locally in your web browser. Any files you open using our tools are not stored by us. They are maintained solely in your browser's temporary memory state and are deleted immediately after download or navigating away from the page.</p>`;

const contactContent = `<p>If you have any questions, wish to report an error, or are interested in partnership opportunities, please email us directly.</p>
<p><strong>Contact us at:</strong> contact@100toolcrate.com</p>
<p>Due to the decentralized "offline" nature of this tool suite, please note that we cannot retrieve files you have processed if you lost them, as they were never uploaded to our servers to begin with.</p>`;

const aboutContent = `<p>Welcome to 100ToolCrate!</p>
<p>We built this platform with a single mission: to create a completely free, lightning-fast, and secure suite of browser utilities that you can rely on every single day.</p>
<p>With 100 unique tools ranging from Image and PDF manipulators to Developer string formatters, our platform stands out by performing tasks client-side. This ensures your workflow is private, instantaneous, and uninterrupted. No installation, no registration, no hidden fees.</p>`;

gen = gen.replace(/writePage\('about\.html'[^;]+;/g, "writePage('about.html', 'About Us', `" + aboutContent + "`);");
gen = gen.replace(/writePage\('contact\.html'[^;]+;/g, "writePage('contact.html', 'Contact Us', `" + contactContent + "`);");
gen = gen.replace(/writePage\('privacy-policy\.html'[^;]+;/g, "writePage('privacy-policy.html', 'Privacy Policy', `" + privacyContent + "`);");
gen = gen.replace(/writePage\('terms\.html'[^;]+;/g, "writePage('terms.html', 'Terms of Service', `" + termsContent + "`);");

fs.writeFileSync('generator.js', gen);
console.log('generator rules updated for policy pages');
