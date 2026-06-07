import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const ADSENSE_CLIENT_ID = /^[a-z0-9-]+$/i.test(process.env.ADSENSE_CLIENT_ID || '') ? process.env.ADSENSE_CLIENT_ID : '';

const requestedPort = Number.parseInt(process.env.PORT, 10);
const port = Number.isInteger(requestedPort) && requestedPort >= 1 && requestedPort <= 65535 ? requestedPort : 3000;
const logger = {
    info: (...args) => { if (!isProduction) process.stdout.write(`${args.join(' ')}\n`); },
    error: (...args) => process.stderr.write(`${args.join(' ')}\n`)
};

if (process.env.PORT && port === 3000 && process.env.PORT !== '3000') {
    logger.error(`Invalid PORT: ${process.env.PORT}. Using default 3000.`);
}

app.use(compression());
app.use(express.json({ limit: '32kb' }));

const apiRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests' }
});
const topToolsRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests' }
});

app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));
app.use((req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (/multipart\/form-data|application\/octet-stream/i.test(contentType)) {
        return res.status(415).json({ success: false, error: 'File uploads are not accepted by this server' });
    }
    next();
});

function scriptHashesForHtml(html) {
    const hashes = [];
    const scriptPattern = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = scriptPattern.exec(html)) !== null) {
        const body = match[1];
        if (body.trim()) {
            hashes.push(`'sha256-${crypto.createHash('sha256').update(body).digest('base64')}'`);
        }
    }
    return [...new Set(hashes)];
}

function setCsp(res, html = '') {
    const scriptSources = [
        "'self'",
        ...scriptHashesForHtml(html),
        'cdnjs.cloudflare.com',
        'cdn.jsdelivr.net',
        'unpkg.com',
        'https://pagead2.googlesyndication.com',
        'https://googleads.g.doubleclick.net'
    ];
    res.setHeader('Content-Security-Policy', [
        "default-src 'self'",
        `script-src ${scriptSources.join(' ')}`,
        "script-src-attr 'none'",
        "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
        "font-src 'self' fonts.gstatic.com",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' https:",
        "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com"
    ].join('; '));
}

function sendHtmlContent(res, html, status = 200) {
    setCsp(res, html);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    res.status(status).type('html').send(html);
}

const htmlCache = new Map();
const HTML_CACHE_TTL = 60 * 1000;

function sendHtmlFile(res, filePath, status = 200) {
    const cached = htmlCache.get(filePath);
    if (cached && Date.now() - cached.time < HTML_CACHE_TTL) {
        sendHtmlContent(res, cached.html, status);
        return;
    }
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        htmlCache.set(filePath, { html, time: Date.now() });
        sendHtmlContent(res, html, status);
    });
}

app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '1y', immutable: true, etag: true }));
app.get('/tools/:page', (req, res, next) => {
    const page = req.params.page;
    if (!/^[a-z0-9-]+$/.test(page)) return next();
    const filePath = path.join(__dirname, 'tools', `${page}.html`);
    if (!filePath.startsWith(path.join(__dirname, 'tools')) || !fs.existsSync(filePath)) return next();
    sendHtmlFile(res, filePath);
});
app.get('/tools/:page.html', (req, res, next) => {
    const page = req.params.page;
    if (!/^[a-z0-9-]+$/.test(page)) return next();
    res.redirect(301, `/tools/${page}`);
});
app.use('/tools', express.static(path.join(__dirname, 'tools')));

app.get('/alternatives/:page', (req, res, next) => {
    const page = req.params.page;
    if (!/^[a-z0-9-]+$/.test(page)) return next();
    const filePath = path.join(__dirname, 'alternatives', `${page}.html`);
    if (!filePath.startsWith(path.join(__dirname, 'alternatives')) || !fs.existsSync(filePath)) return next();
    sendHtmlFile(res, filePath);
});
app.get('/alternatives/:page.html', (req, res, next) => {
    const page = req.params.page;
    if (!/^[a-z0-9-]+$/.test(page)) return next();
    res.redirect(301, `/alternatives/${page}`);
});
app.use('/alternatives', express.static(path.join(__dirname, 'alternatives')));

app.get('/blog/:slug', (req, res, next) => {
    const slug = req.params.slug;
    if (!/^[a-z0-9-]+$/.test(slug)) return next();
    if (slug === 'index') return next();
    const filePath = path.join(__dirname, 'blog', `${slug}.html`);
    if (!filePath.startsWith(path.join(__dirname, 'blog')) || !fs.existsSync(filePath)) return next();
    sendHtmlFile(res, filePath);
});
app.get('/blog/:slug.html', (req, res, next) => {
    const slug = req.params.slug;
    if (!/^[a-z0-9-]+$/.test(slug)) return next();
    if (slug === 'index') {
        res.redirect(301, `/blog`);
    } else {
        res.redirect(301, `/blog/${slug}`);
    }
});
app.use('/blog', express.static(path.join(__dirname, 'blog')));

app.use('/app', express.static(path.join(__dirname, 'app')));

// Serve root-level static files
const rootFiles = ['robots.txt', 'sitemap.xml', 'manifest.json', 'sw.js', 'ads.txt', 'llms.txt'];
rootFiles.forEach(f => {
    app.get(`/${f}`, (req, res) => {
        res.sendFile(path.join(__dirname, f));
    });
});

// Serve root-level HTML pages with clean URLs and 301 redirects
const pagesMap = {
    '/': 'index.html',
    '/tools': 'tools.html',
    '/about': 'about.html',
    '/contact': 'contact.html',
    '/disclaimer': 'disclaimer.html',
    '/privacy-policy': 'privacy-policy.html',
    '/terms': 'terms.html',
    '/blog': 'blog/index.html'
};

Object.entries(pagesMap).forEach(([route, file]) => {
    app.get(route, (req, res) => {
        sendHtmlFile(res, path.join(__dirname, file));
    });
    if (route !== '/') {
        app.get(`${route}.html`, (req, res) => {
            res.redirect(301, route);
        });
    }
});

// Track tool usage stats (anonymous, client-side only — no user data tracked)
const statsFile = path.join(__dirname, 'tool-stats.json');
let stats = {};
if (fs.existsSync(statsFile)) {
    try {
        stats = JSON.parse(fs.readFileSync(statsFile, 'utf8'));
    } catch(e) {}
}

const saveStats = () => {
    const tempFile = `${statsFile}.${process.pid}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(stats));
    fs.renameSync(tempFile, statsFile);
};

app.post('/api/track', apiRateLimit, (req, res) => {
    const { id } = req.body;
    if (id && typeof id === 'string' && id.length > 0 && id.length < 200 && /^[a-z0-9-]+$/.test(id)) {
        stats[id] = (stats[id] || 0) + 1;
        saveStats();
        return res.json({ success: true, count: stats[id] });
    }
    res.status(400).json({ success: false });
});

app.get('/api/top-tools', topToolsRateLimit, (req, res) => {
    const sorted = Object.entries(stats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(entry => entry[0]);
    res.json({ topTools: sorted });
});

app.get('*', (req, res) => {
    if (req.accepts('html')) {
        const adsenseScript = ADSENSE_CLIENT_ID
            ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}" crossorigin="anonymous"></script>`
            : '';
        sendHtmlContent(res, `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>404 - Page Not Found | 100ToolCrate</title>
${adsenseScript}
<link rel="stylesheet" href="/assets/css/style.css?v=2026-05-29-ui32">
<script src="/assets/js/theme.js?v=2026-05-29-ui32"></script>
</head><body>
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:80vh;text-align:center;padding:2rem;">
<h1 style="font-size:4rem;font-weight:900;color:var(--primary);margin-bottom:0.5rem;">404</h1>
<p style="font-size:1.25rem;color:var(--text-muted);margin-bottom:2rem;">Page not found.</p>
<a href="/" style="color:var(--primary);font-weight:600;">&larr; Back to Home</a>
</div></body></html>`, 404);
        return;
    }
    res.status(404).json({ error: 'Not found' });
});

const server = app.listen(port, "0.0.0.0", () => {
    logger.info(`Server running at http://localhost:${port}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        logger.error(`Port ${port} is in use.`);
        const altPort = port + 1;
        logger.info(`Trying port ${altPort}...`);
        server.listen(altPort, "0.0.0.0", () => {
            logger.info(`Server running at http://localhost:${altPort}`);
        });
    } else {
        throw err;
    }
});
