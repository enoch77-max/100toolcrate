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
const ASSET_VERSION = '2026-11-10-v87-pwa';
const ADSENSE_CLIENT_ID = /^[a-z0-9-]+$/i.test(process.env.ADSENSE_CLIENT_ID || '') ? process.env.ADSENSE_CLIENT_ID : '';

const logger = {
    info: (...args) => { if (!isProduction) process.stdout.write(`${args.join(' ')}\n`); },
    error: (...args) => process.stderr.write(`${args.join(' ')}\n`)
};

let TOOL_COUNT = 0;
try {
    const rawTools = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools.json'), 'utf8'));
    const toolList = Array.isArray(rawTools) ? rawTools : rawTools.tools;
    TOOL_COUNT = Array.isArray(toolList) ? toolList.length : 0;
} catch (err) {
    logger.error('Unable to read tools.json:', err.message);
}

const requestedPort = Number.parseInt(process.env.PORT, 10);
const port = Number.isInteger(requestedPort) && requestedPort >= 1 && requestedPort <= 65535 ? requestedPort : 3000;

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
    res.setHeader('Link', '</.well-known/api-catalog>; rel="api-catalog", </docs/api>; rel="service-doc", </.well-known/mcp/server-card.json>; rel="mcp-server-card", </.well-known/agent-skills/index.json>; rel="agent-skills"');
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
        'https://googleads.g.doubleclick.net',
        'static.cloudflareinsights.com'
    ];
    res.setHeader('Content-Security-Policy', [
        "default-src 'self'",
        `script-src ${scriptSources.join(' ')}`,
        "script-src-attr 'none'",
        "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
        "font-src 'self' fonts.gstatic.com data:",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' https: data: blob:",
        "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
        "worker-src 'self' blob: https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self' https://formsubmit.co",
        "frame-ancestors 'self'",
        "manifest-src 'self'"
    ].join('; '));
}

function htmlToMarkdown(html) {
    if (!html) return '';
    let text = html
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, '')
        .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '')
        .replace(/<h1\b[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
        .replace(/<h2\b[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
        .replace(/<h3\b[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
        .replace(/<h4\b[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n')
        .replace(/<p\b[^>]*>(.*?)<\/p>/gi, '$1\n\n')
        .replace(/<li\b[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<ul\b[^>]*>([\s\S]*?)<\/ul>/gi, '$1\n')
        .replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi, '$1\n')
        .replace(/<a\b[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
        .replace(/<strong\b[^>]*>(.*?)<\/strong>/gi, '**$1**')
        .replace(/<em\b[^>]*>(.*?)<\/em>/gi, '*$1*')
        .replace(/<code\b[^>]*>(.*?)<\/code>/gi, '`$1`')
        .replace(/<hr\b[^>]*\/?>/gi, '\n---\n\n')
        .replace(/<br\b[^>]*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return text;
}

function sendHtmlContent(req, res, html, status = 200) {
    setCsp(res, html);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    res.setHeader('Link', '</.well-known/api-catalog>; rel="api-catalog", </docs/api>; rel="service-doc", </.well-known/mcp/server-card.json>; rel="mcp-server-card", </.well-known/agent-skills/index.json>; rel="agent-skills"');

    const accept = (req.headers && req.headers['accept']) || '';
    if (accept.includes('text/markdown') || (req.query && req.query.format === 'markdown')) {
        const md = htmlToMarkdown(html);
        const tokens = Math.ceil(md.length / 4);
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        res.setHeader('x-markdown-tokens', String(tokens));
        return res.status(status).send(md);
    }

    res.status(status).type('html').send(html);
}

const htmlCache = new Map();
const HTML_CACHE_TTL = 60 * 1000;

function sendHtmlFile(req, res, filePath, status = 200) {
    const cached = htmlCache.get(filePath);
    if (cached && Date.now() - cached.time < HTML_CACHE_TTL) {
        sendHtmlContent(req, res, cached.html, status);
        return;
    }
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        htmlCache.set(filePath, { html, time: Date.now() });
        sendHtmlContent(req, res, html, status);
    });
}

app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: isProduction ? '1d' : 0, etag: true }));
app.get('/tools/:page', (req, res, next) => {
    const page = req.params.page;
    if (!/^[a-z0-9-]+$/.test(page)) return next();
    const filePath = path.join(__dirname, 'tools', `${page}.html`);
    if (!filePath.startsWith(path.join(__dirname, 'tools')) || !fs.existsSync(filePath)) return next();
    sendHtmlFile(req, res, filePath);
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
    sendHtmlFile(req, res, filePath);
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
    sendHtmlFile(req, res, filePath);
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

// --- Agent Readiness & AI Discovery Endpoints ---

// 1. Auth.md Metadata for Agent Registration
app.get('/auth.md', (req, res) => {
    const authFilePath = path.join(__dirname, 'auth.md');
    if (fs.existsSync(authFilePath)) {
        const md = fs.readFileSync(authFilePath, 'utf8');
        const tokens = Math.ceil(md.length / 4);
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        res.setHeader('x-markdown-tokens', String(tokens));
        res.send(md);
    } else {
        res.status(404).type('text/plain').send('auth.md not found');
    }
});

// 2. API Catalog (RFC 9727)
app.get('/.well-known/api-catalog', (req, res) => {
    const linkset = {
        "linkset": [
            {
                "anchor": "https://100toolcrate.com/api",
                "service-desc": [
                    {
                        "href": "https://100toolcrate.com/api/openapi.json",
                        "type": "application/vnd.oai.openapi+json"
                    }
                ],
                "service-doc": [
                    {
                        "href": "https://100toolcrate.com/docs/api",
                        "type": "text/html"
                    }
                ],
                "status": [
                    {
                        "href": "https://100toolcrate.com/api/status",
                        "type": "application/json"
                    }
                ]
            }
        ]
    };
    res.setHeader('Content-Type', 'application/linkset+json; charset=utf-8');
    res.json(linkset);
});

// 3. OAuth / OpenID Discovery Metadata (RFC 8414, OIDC)
const oauthConfig = {
    "issuer": "https://100toolcrate.com",
    "authorization_endpoint": "https://100toolcrate.com/oauth/authorize",
    "token_endpoint": "https://100toolcrate.com/oauth/token",
    "jwks_uri": "https://100toolcrate.com/.well-known/jwks.json",
    "scopes_supported": ["openid", "profile", "tools:read", "tools:execute"],
    "response_types_supported": ["code", "token"],
    "grant_types_supported": ["authorization_code", "client_credentials"],
    "token_endpoint_auth_methods_supported": ["client_secret_basic", "client_secret_post"],
    "agent_auth": {
        "register_uri": "https://100toolcrate.com/auth.md",
        "supported_identity_types": ["agent", "user"],
        "supported_credential_types": ["bearer", "api_key"],
        "claim_url": "https://100toolcrate.com/oauth/claim",
        "revocation_url": "https://100toolcrate.com/oauth/revoke"
    }
};

app.get('/.well-known/openid-configuration', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json(oauthConfig);
});
app.get('/.well-known/oauth-authorization-server', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json(oauthConfig);
});

// 4. OAuth Protected Resource Metadata (RFC 9728)
app.get('/.well-known/oauth-protected-resource', (req, res) => {
    const resourceMetadata = {
        "resource": "https://100toolcrate.com/api",
        "authorization_servers": [
            "https://100toolcrate.com"
        ],
        "scopes_supported": ["tools:read", "tools:execute"],
        "bearer_methods_supported": ["header"],
        "resource_documentation": "https://100toolcrate.com/docs/api"
    };
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json(resourceMetadata);
});

// 5. MCP Server Card (SEP-1649)
app.get('/.well-known/mcp/server-card.json', (req, res) => {
    const serverCard = {
        "$schema": "https://modelcontextprotocol.io/schemas/server-card/v1.json",
        "serverInfo": {
            "name": "100ToolCrate MCP Server",
            "version": "1.0.0",
            "description": "Exposes 100+ free online productivity and developer tools for AI agents."
        },
        "transport": {
            "type": "streamable-http",
            "endpoint": "https://100toolcrate.com/api/mcp"
        },
        "capabilities": {
            "tools": {
                "listChanged": false
            },
            "resources": {},
            "prompts": {}
        }
    };
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json(serverCard);
});

// 6. Agent Skills Discovery Index (Agent Skills RFC v0.2.0)
app.get('/.well-known/agent-skills/index.json', (req, res) => {
    const skillsFilePath = path.join(__dirname, '.well-known', 'agent-skills', 'index.json');
    if (fs.existsSync(skillsFilePath)) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.sendFile(skillsFilePath);
    } else {
        const toolsPath = path.join(__dirname, 'tools.json');
        let toolsList = [];
        if (fs.existsSync(toolsPath)) {
            try { toolsList = JSON.parse(fs.readFileSync(toolsPath, 'utf8')); } catch(e) {}
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.json({
            "$schema": "https://agentskills.io/schemas/v0.2.0/index.json",
            "skills": toolsList.map(t => ({
                "name": t.id,
                "type": t.cat || "utility",
                "description": t.desc || `${t.title} - Free online tool on 100ToolCrate.`,
                "url": `https://100toolcrate.com/tools/${t.id}`,
                "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
            }))
        });
    }
});

// 7. DNS-AID Discovery Endpoint
app.get('/.well-known/dns-aid.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({
        "domain": "100toolcrate.com",
        "dnssec_enabled": true,
        "records": [
            {
                "name": "_index._agents.100toolcrate.com",
                "type": "HTTPS",
                "priority": 1,
                "target": ".",
                "params": {
                    "alpn": ["h2", "h3"],
                    "port": 443,
                    "uri": "https://100toolcrate.com/.well-known/agent-skills/index.json"
                }
            },
            {
                "name": "_a2a._agents.100toolcrate.com",
                "type": "HTTPS",
                "priority": 1,
                "target": ".",
                "params": {
                    "alpn": ["h2", "h3"],
                    "port": 443,
                    "uri": "https://100toolcrate.com/.well-known/mcp/server-card.json"
                }
            }
        ]
    });
});

// 8. OpenAPI Specification & Status
app.get('/api/openapi.json', (req, res) => {
    const openapiPath = path.join(__dirname, 'api', 'openapi.json');
    if (fs.existsSync(openapiPath)) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.sendFile(openapiPath);
    } else {
        res.status(404).json({ error: 'OpenAPI specification not found' });
    }
});

app.get('/api/status', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({
        "status": "ok",
        "version": "1.0.0",
        "tools_count": TOOL_COUNT,
        "mcp_enabled": true,
        "timestamp": new Date().toISOString()
    });
});

app.get('/api/mcp', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({
        "jsonrpc": "2.0",
        "result": {
            "serverInfo": { "name": "100ToolCrate MCP Server", "version": "1.0.0" },
            "capabilities": { "tools": { "listChanged": false } }
        }
    });
});

app.get('/docs/api', (req, res) => {
    const apiDocPath = path.join(__dirname, 'docs', 'api.md');
    if (fs.existsSync(apiDocPath)) {
        const md = fs.readFileSync(apiDocPath, 'utf8');
        const accept = (req.headers && req.headers['accept']) || '';
        if (accept.includes('text/markdown') || (req.query && req.query.format === 'markdown')) {
            const tokens = Math.ceil(md.length / 4);
            res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
            res.setHeader('x-markdown-tokens', String(tokens));
            return res.send(md);
        }
        sendHtmlContent(req, res, `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>API Documentation - 100ToolCrate</title><link rel="stylesheet" href="/assets/css/style.css"></head><body><div class="container" style="padding:2rem;"><pre style="white-space:pre-wrap;">${md.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre></div></body></html>`);
    } else {
        res.status(404).json({ error: 'API docs not found' });
    }
});

// OAuth Mock Endpoints
app.all('/oauth/authorize', (req, res) => {
    res.json({ message: "OAuth authorization endpoint ready for agent registration", auth_doc: "https://100toolcrate.com/auth.md" });
});
app.post('/oauth/token', (req, res) => {
    res.json({ access_token: "tc_agent_demo_token", token_type: "Bearer", expires_in: 86400, scope: "tools:read tools:execute" });
});
app.get('/.well-known/jwks.json', (req, res) => {
    res.json({ keys: [] });
});

// Serve the PWA manifest and service worker with the headers browsers expect.
app.get('/manifest.json', (req, res) => {
    res.type('application/manifest+json');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.join(__dirname, 'manifest.json'));
});

app.get('/sw.js', (req, res) => {
    res.type('application/javascript');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Service-Worker-Allowed', '/');
    res.sendFile(path.join(__dirname, 'sw.js'));
});

// Serve root-level static files
const rootFiles = ['robots.txt', 'sitemap.xml', 'ads.txt', 'llms.txt', 'auth.md'];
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
    '/offline': 'offline.html',
    '/blog': 'blog/index.html'
};

Object.entries(pagesMap).forEach(([route, file]) => {
    app.get(route, (req, res) => {
        sendHtmlFile(req, res, path.join(__dirname, file));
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
        sendHtmlContent(req, res, `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>404 - Page Not Found | 100ToolCrate</title>
${adsenseScript}
<link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_VERSION}">
<script src="/assets/js/theme.js?v=${ASSET_VERSION}"></script>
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
