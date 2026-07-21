# 100ToolCrate Agent Authentication & Registration (auth.md)

Welcome to **100ToolCrate**! This document provides instructions for AI agents and automated software clients to register, obtain credentials, and authenticate with 100ToolCrate APIs and MCP servers.

---

## 1. Overview

100ToolCrate provides public utility APIs, WebMCP integration, and Model Context Protocol (MCP) servers for 100+ browser and developer tools.

- **Public Access**: Most tools and APIs are open access and do not require authentication for standard usage.
- **Rate-Limited Endpoints**: High-volume or agent API endpoints support Bearer Tokens and API Keys.
- **Identity Types Supported**: `agent`, `user`
- **Credential Types Supported**: `bearer`, `api_key`

---

## 2. Agent Registration

AI agents can register programmatically or request an API key via client credentials.

### OAuth 2.0 Authorization Server
- **Discovery Metadata**: `/.well-known/oauth-authorization-server`
- **OpenID Configuration**: `/.well-known/openid-configuration`
- **Protected Resource Metadata**: `/.well-known/oauth-protected-resource`

### Registration Request Example

To obtain a client ID and access token for automated workflows:

```http
POST /oauth/token HTTP/1.1
Host: 100toolcrate.com
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id=agent_client&client_secret=public_agent_secret&scope=tools:read%20tools:execute
```

### Response Example

```json
{
  "access_token": "tc_agent_demo_token",
  "token_type": "Bearer",
  "expires_in": 86400,
  "scope": "tools:read tools:execute"
}
```

---

## 3. Authenticating API Requests

Include the token in your HTTP requests using standard OAuth Bearer authentication:

```http
GET /api/status HTTP/1.1
Host: 100toolcrate.com
Authorization: Bearer tc_agent_demo_token
Accept: application/json
```

Or pass an API Key header:

```http
GET /api/status HTTP/1.1
Host: 100toolcrate.com
X-API-Key: tc_agent_demo_token
```

---

## 4. Supported Scopes

| Scope | Description |
|---|---|
| `openid` | OpenID Connect identity assertion |
| `profile` | Agent profile information |
| `tools:read` | Read tool metadata, catalogs, and schemas |
| `tools:execute` | Programmatically invoke tool endpoints |

---

## 5. Token Revocation & Claim Endpoints

- **Claim URL**: `https://100toolcrate.com/oauth/claim`
- **Revocation URL**: `https://100toolcrate.com/oauth/revoke`
- **API Catalog**: `https://100toolcrate.com/.well-known/api-catalog`
- **MCP Server Card**: `https://100toolcrate.com/.well-known/mcp/server-card.json`
- **Agent Skills Discovery Index**: `https://100toolcrate.com/.well-known/agent-skills/index.json`

---

## 6. Contact & Support

For developer inquiries or extended quota allocations, email `support@100toolcrate.com` or visit [https://100toolcrate.com/contact](https://100toolcrate.com/contact).
