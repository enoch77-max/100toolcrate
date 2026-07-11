import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { marked } from 'marked';
import frontMatter from 'front-matter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const postsDir = path.resolve(__dirname, '../blog/posts');
const outDir = path.resolve(__dirname, '../blog');
const templatePath = path.resolve(__dirname, '../blog/template.html');
const indexTemplatePath = path.resolve(__dirname, '../blog/index_template.html');

// Ensure directories exist
if (!fs.existsSync(postsDir)) fs.mkdirSync(postsDir, { recursive: true });
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// Read templates
const postTemplate = fs.readFileSync(templatePath, 'utf8');
const indexTemplate = fs.readFileSync(indexTemplatePath, 'utf8');

const posts = [];

fs.readdirSync(postsDir).forEach(file => {
  if (file.endsWith('.md')) {
    const filePath = path.join(postsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Parse front matter
    const parsed = frontMatter(content);
    const htmlContent = marked.parse(parsed.body);
    
    const slug = file.replace('.md', '');
    const outPath = path.join(outDir, `${slug}.html`);
    const date = parsed.attributes.date || new Date().toISOString().split('T')[0];
    
    // Build the post HTML
    let finalHtml = postTemplate
      .replace(/{{TITLE}}/g, parsed.attributes.title)
      .replace(/{{DESCRIPTION}}/g, parsed.attributes.description)
      .replace(/{{AUTHOR}}/g, parsed.attributes.author || 'Max')
      .replace(/{{DATE}}/g, date)
      .replace(/{{CONTENT}}/g, htmlContent)
      .replace(/{{URL}}/g, `https://100toolcrate.com/blog/${slug}.html`);
      
    fs.writeFileSync(outPath, finalHtml);
    console.log(`Generated: blog/${slug}.html`);
    
    posts.push({
      title: parsed.attributes.title,
      description: parsed.attributes.description,
      slug: slug,
      date: date,
      category: parsed.attributes.category || 'SEO'
    });
  }
});

// Sort posts by date descending
posts.sort((a, b) => new Date(b.date) - new Date(a.date));

// Generate the Blog Home Page (index.html)
let postsHtml = '';
posts.forEach(post => {
  postsHtml += `
    <article class="blog-card">
      <div class="blog-card-content">
        <span class="blog-category">${post.category}</span>
        <h2 class="blog-title"><a href="/blog/${post.slug}.html">${post.title}</a></h2>
        <p class="blog-excerpt">${post.description}</p>
        <div class="blog-meta">
          <span class="blog-date">${post.date}</span>
          <a href="/blog/${post.slug}.html" class="read-more">Read Article &rarr;</a>
        </div>
      </div>
    </article>
  `;
});

const finalIndexHtml = indexTemplate.replace(/{{POSTS_LIST}}/g, postsHtml || '<p>No posts published yet.</p>');
fs.writeFileSync(path.join(outDir, 'index.html'), finalIndexHtml);
console.log('Generated: blog/index.html');

// Append to sitemap.xml
const sitemapPath = path.resolve(__dirname, '../sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  let sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
  sitemapContent = sitemapContent.replace(/\s*<url>\s*<loc>https:\/\/100toolcrate\.com\/blog(?:\/[^<]+)?<\/loc>[\s\S]*?<\/url>\s*/g, '\n');
  let blogSitemapEntries = `  <url>\n    <loc>https://100toolcrate.com/blog</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
  
  posts.forEach(post => {
    blogSitemapEntries += `  <url>\n    <loc>https://100toolcrate.com/blog/${post.slug}.html</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });
  
  // Insert before closing </urlset> tag
  sitemapContent = sitemapContent.replace('</urlset>', blogSitemapEntries + '</urlset>');
  fs.writeFileSync(sitemapPath, sitemapContent);
  console.log('Appended Blog URLs to sitemap.xml');
}
