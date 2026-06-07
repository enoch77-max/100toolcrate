import fs from 'fs';
const files = ['about.html', 'contact.html', 'disclaimer.html', 'privacy-policy.html', 'terms.html', 'tools.html'];
for (const file of files) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    if (!content.includes('<a href="/blog">Blog</a>')) {
      content = content.replace('<a href="/about">About</a>', '<a href="/blog">Blog</a>\n      <a href="/about">About</a>');
      fs.writeFileSync(file, content);
      console.log('Updated ' + file);
    }
  }
}
