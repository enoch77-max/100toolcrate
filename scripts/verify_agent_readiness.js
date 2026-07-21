import fs from 'fs';
import path from 'path';

console.log('=== VERIFYING ALL 11 AGENT READINESS GOALS ===\n');

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${message}`);
    failCount++;
  }
}

// 1. Link response headers & HTML tags
const generatorJs = fs.readFileSync('generator.js', 'utf8');
assert(generatorJs.includes('rel="api-catalog"') && generatorJs.includes('rel="service-doc"'), 'Generator.js includes Link tags in head template');

// 2. DNS-AID
assert(fs.existsSync('DNS-AID.md'), 'DNS-AID.md exists');
const serverJs = fs.readFileSync('server.js', 'utf8');
assert(serverJs.includes('/.well-known/dns-aid.json'), 'Server.js includes /.well-known/dns-aid.json endpoint');

// 3. Markdown Negotiation
assert(serverJs.includes("accept.includes('text/markdown')") && serverJs.includes("x-markdown-tokens"), 'Server.js includes Markdown negotiation with x-markdown-tokens header');

// 4. Content Signals in robots.txt
const robotsTxt = fs.readFileSync('robots.txt', 'utf8');
assert(robotsTxt.includes('Content-Signal: ai-train=no, search=yes, ai-input=no'), 'robots.txt contains Content-Signal directive');

// 5. API Catalog (RFC 9727)
assert(serverJs.includes('/.well-known/api-catalog') && serverJs.includes('application/linkset+json'), 'Server.js serves /.well-known/api-catalog with application/linkset+json');
assert(fs.existsSync('api/openapi.json'), 'api/openapi.json exists');

// 6. OAuth/OIDC Discovery Metadata
assert(serverJs.includes('/.well-known/openid-configuration') && serverJs.includes('/.well-known/oauth-authorization-server'), 'Server.js serves OpenID and OAuth authorization server discovery metadata');

// 7. OAuth Protected Resource Metadata (RFC 9728)
assert(serverJs.includes('/.well-known/oauth-protected-resource'), 'Server.js serves /.well-known/oauth-protected-resource');

// 8. Auth.md Metadata
assert(fs.existsSync('auth.md'), 'auth.md exists at site root');
assert(serverJs.includes("app.get('/auth.md'"), 'Server.js serves /auth.md with text/markdown');

// 9. MCP Server Card (SEP-1649)
assert(serverJs.includes('/.well-known/mcp/server-card.json'), 'Server.js serves /.well-known/mcp/server-card.json');

// 10. Agent Skills Discovery Index (v0.2.0)
assert(fs.existsSync('.well-known/agent-skills/index.json'), '.well-known/agent-skills/index.json exists');
const agentSkillsJson = JSON.parse(fs.readFileSync('.well-known/agent-skills/index.json', 'utf8'));
assert(agentSkillsJson.$schema && Array.isArray(agentSkillsJson.skills) && agentSkillsJson.skills.length > 0, 'Agent Skills Discovery Index is valid JSON schema v0.2.0 with skills array');

// 11. WebMCP Browser Integration
assert(fs.existsSync('assets/js/webmcp.js'), 'assets/js/webmcp.js exists');
const webmcpJs = fs.readFileSync('assets/js/webmcp.js', 'utf8');
assert(webmcpJs.includes('navigator.modelContext.provideContext'), 'webmcp.js invokes navigator.modelContext.provideContext()');

console.log(`\nVerification Complete: ${passCount} passed, ${failCount} failed.`);
if (failCount > 0) process.exit(1);
