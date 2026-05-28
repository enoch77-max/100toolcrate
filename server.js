import express from 'express';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const requestedPort = Number.parseInt(process.env.PORT, 10);
const port = Number.isInteger(requestedPort) && requestedPort >= 1 && requestedPort <= 65535 ? requestedPort : 3000;
if (process.env.PORT && port === 3000 && process.env.PORT !== '3000') {
    console.error(`Invalid PORT: ${process.env.PORT}. Using default 3000.`);
}

app.use(compression());
app.use(express.json());

app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' cdnjs.cloudflare.com cdn.jsdelivr.net unpkg.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src 'self' fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https:; frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com;");
    next();
});

app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '1y', immutable: true }));
app.use('/tools', express.static(path.join(__dirname, 'tools')));
app.use('/app', express.static(path.join(__dirname, 'app')));

// Serve root-level static files
const rootFiles = ['robots.txt', 'sitemap.xml', 'manifest.json', 'sw.js', 'ads.txt'];
rootFiles.forEach(f => {
    app.get(`/${f}`, (req, res) => {
        res.sendFile(path.join(__dirname, f));
    });
});

// Serve root-level HTML pages
const pages = ['index.html', 'tools.html', 'about.html', 'contact.html', 'disclaimer.html', 'privacy-policy.html', 'terms.html'];
pages.forEach(p => {
    const route = p === 'index.html' ? '/' : `/${p}`;
    app.get(route, (req, res) => {
        res.sendFile(path.join(__dirname, p));
    });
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
    fs.writeFileSync(statsFile, JSON.stringify(stats));
};

app.post('/api/track', (req, res) => {
    const { id } = req.body;
    if (id && typeof id === 'string' && id.length > 0 && id.length < 200 && /^[a-z0-9-]+$/.test(id)) {
        stats[id] = (stats[id] || 0) + 1;
        saveStats();
        return res.json({ success: true, count: stats[id] });
    }
    res.status(400).json({ success: false });
});

app.get('/api/top-tools', (req, res) => {
    const sorted = Object.entries(stats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(entry => entry[0]);
    res.json({ topTools: sorted });
});

app.get('*', (req, res) => {
    if (req.accepts('html')) {
        res.status(404).send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>404 - Page Not Found | 100ToolCrate</title>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5986395187107423" crossorigin="anonymous"></script>
<link rel="stylesheet" href="/assets/css/style.css?v=2026-05-28-ui18">
<script src="/assets/js/theme.js?v=2026-05-28-ui18"></script>
</head><body>
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:80vh;text-align:center;padding:2rem;">
<h1 style="font-size:4rem;font-weight:900;color:var(--primary);margin-bottom:0.5rem;">404</h1>
<p style="font-size:1.25rem;color:var(--text-muted);margin-bottom:2rem;">Page not found.</p>
<a href="/" style="color:var(--primary);font-weight:600;">&larr; Back to Home</a>
</div></body></html>`);
        return;
    }
    res.status(404).json({ error: 'Not found' });
});

const server = app.listen(port, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${port}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is in use.`);
        const altPort = port + 1;
        console.log(`Trying port ${altPort}...`);
        server.listen(altPort, "0.0.0.0", () => {
            console.log(`Server running at http://localhost:${altPort}`);
        });
    } else {
        throw err;
    }
});
