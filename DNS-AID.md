# DNS for AI Discovery (DNS-AID) Specification for 100ToolCrate

This document outlines the **DNS for AI Discovery (DNS-AID)** configuration and records for `100toolcrate.com` per the draft-mozleywilliams-dnsop-dnsaid specification and RFC 9460.

---

## 1. Overview

DNS-AID uses standard DNS Service Mode (`SVCB` / `HTTPS`) resource records under specialized `_agents` labels to enable secure, decentralized, and protocol-agnostic discovery of AI agent capabilities and endpoints directly from DNS.

---

## 2. DNS Zone Records (DNS-AID)

Publish the following records in your public authoritative DNS zone for `100toolcrate.com`:

```dns
;; DNS-AID Agent Discovery Index Record
_index._agents.100toolcrate.com. 3600 IN HTTPS 1 . (
    alpn="h2,h3"
    port="443"
    uri="https://100toolcrate.com/.well-known/agent-skills/index.json"
)

;; DNS-AID Agent-to-Agent (A2A) / MCP Discovery Record
_a2a._agents.100toolcrate.com. 3600 IN HTTPS 1 . (
    alpn="h2,h3"
    port="443"
    uri="https://100toolcrate.com/.well-known/mcp/server-card.json"
)

;; DNS-AID API Catalog Record
_api._agents.100toolcrate.com. 3600 IN HTTPS 1 . (
    alpn="h2,h3"
    port="443"
    uri="https://100toolcrate.com/.well-known/api-catalog"
)
```

---

## 3. DNSSEC Requirement

The zone containing `_agents.100toolcrate.com` **must be signed with DNSSEC** (RRSIG records generated) so validating resolvers can verify the authenticity of the discovery parameters and protect agents from DNS spoofing or man-in-the-middle attacks.

---

## 4. Well-Known HTTP Discovery Endpoint

For clients querying via HTTP fallback, 100ToolCrate serves:

`GET /.well-known/dns-aid.json`

```json
{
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
}
```
