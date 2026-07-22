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

function getCategoryChipClass(cat) {
  const c = (cat || '').toLowerCase();
  if (c.includes('dev') || c.includes('code') || c.includes('api')) return 'chip-cyan';
  if (c.includes('design') || c.includes('ui') || c.includes('pdf')) return 'chip-violet';
  if (c.includes('tutorial') || c.includes('guide') || c.includes('text')) return 'chip-rose';
  return 'chip-emerald'; // SEO, Performance, default
}

function getCategoryGradient(cat) {
  const c = (cat || '').toLowerCase();
  if (c.includes('dev') || c.includes('code')) return 'linear-gradient(135deg, #0f172a 0%, #06b6d4 100%)';
  if (c.includes('design') || c.includes('pdf')) return 'linear-gradient(135deg, #0f172a 0%, #8b5cf6 100%)';
  if (c.includes('tutorial') || c.includes('text')) return 'linear-gradient(135deg, #0f172a 0%, #fb7185 100%)';
  return 'linear-gradient(135deg, #0f172a 0%, #10b981 100%)';
}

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
    const category = parsed.attributes.category || 'SEO & Web';

    // Extract first image if present
    const imageMatch = content.match(/!\[.*?\]\((.*?)\)/);
    const image = parsed.attributes.image || (imageMatch ? imageMatch[1] : null);
    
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
      category: category,
      author: parsed.attributes.author || 'Max',
      image: image
    });
  }
});

// Sort posts by date descending
posts.sort((a, b) => new Date(b.date) - new Date(a.date));

// Build Featured Hero (Most Recent Post)
let featuredHeroHtml = '';
if (posts.length > 0) {
  const heroPost = posts[0];
  const chipClass = getCategoryChipClass(heroPost.category);
  const bgStyle = heroPost.image
    ? `background-image: url('${heroPost.image}');`
    : `background: ${getCategoryGradient(heroPost.category)};`;

  featuredHeroHtml = `
    <a href="/blog/${heroPost.slug}.html" class="blog-featured-hero">
      <div class="blog-hero-image-wrap">
        <div class="blog-hero-image" style="${bgStyle}"></div>
        <div class="blog-hero-overlay"></div>
      </div>
      <div class="blog-hero-content">
        <div class="blog-chip-row">
          <span class="blog-chip ${chipClass}">FEATURED</span>
          <span class="blog-date-text">${heroPost.date}</span>
        </div>
        <h1 class="blog-hero-title">${heroPost.title}</h1>
        <p class="blog-hero-excerpt">${heroPost.description}</p>
        <span class="blog-hero-link">
          Read Article <span class="material-symbols-outlined" style="font-size: 18px;">arrow_forward</span>
        </span>
      </div>
    </a>
  `;
}

// Build Unique Categories Filter Pills
const categoriesSet = new Set(['all']);
posts.forEach(p => categoriesSet.add(p.category));

let categoryPillsHtml = '';
categoriesSet.forEach(cat => {
  const label = cat === 'all' ? 'All Posts' : cat;
  const activeClass = cat === 'all' ? 'active' : '';
  categoryPillsHtml += `
    <button class="blog-filter-btn ${activeClass}" data-category="${cat}">${label}</button>
  `;
});

// Build 3-column Grid for Remaining Posts (or all posts)
let postsGridHtml = '';
const gridPosts = posts.length > 1 ? posts.slice(1) : posts;

gridPosts.forEach(post => {
  const chipClass = getCategoryChipClass(post.category);
  const bgStyle = post.image
    ? `background-image: url('${post.image}');`
    : `background: ${getCategoryGradient(post.category)};`;

  postsGridHtml += `
    <a href="/blog/${post.slug}.html" class="blog-card-item" data-category="${post.category}">
      <div class="blog-card-thumb-wrap">
        <div class="blog-card-thumb" style="${bgStyle}"></div>
      </div>
      <div class="blog-card-body">
        <div class="blog-card-top-row">
          <span class="blog-chip ${chipClass}">${post.category}</span>
          <span class="blog-date-text">${post.date}</span>
        </div>
        <h3 class="blog-card-item-title">${post.title}</h3>
        <p class="blog-card-item-excerpt">${post.description}</p>
        <span class="blog-card-read-link">
          Read More <span class="material-symbols-outlined" style="font-size: 16px; margin-left: 4px;">north_east</span>
        </span>
      </div>
    </a>
  `;
});

let finalIndexHtml = indexTemplate
  .replace(/{{FEATURED_POST_HERO}}/g, featuredHeroHtml)
  .replace(/{{CATEGORY_PILLS}}/g, categoryPillsHtml)
  .replace(/{{POSTS_LIST}}/g, postsGridHtml || '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No articles published yet.</p>');

fs.writeFileSync(path.join(outDir, 'index.html'), finalIndexHtml);
console.log('Generated: blog/index.html with modern Stitch design!');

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
