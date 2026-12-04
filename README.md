# n8n-nodes-alertondown

Official [n8n](https://n8n.io/) community node for [AlertOnDown.com](https://alertondown.com) — global multi-ASN uptime monitoring, incident forensics, dead-man's-switch cron heartbeats, and free edge diagnostics.

## Supported Operations

- **Monitors**: List, Create, Pause, Resume, Trigger Instant Probe, Delete
- **Incidents**: List, Acknowledge, Resolve
- **Deploy Markers**: Record release annotations on your uptime charts
- **Edge Diagnostics (No API Key Required)**: 5-stage HTTP waterfall (`DNS / TCP / TLS / TTFB / Transfer`), SSL/TLS expiry check, DNS/SPF/DMARC lookup, 10-RBL spam blacklist scan
- **Heartbeat / Cron**: Send `/start`, success, and `/fail` dead-man's-switch signals from any n8n scheduled workflow

## Install in n8n

1. Open **Settings → Community Nodes** in your n8n instance.
2. Click **Install** and enter `n8n-nodes-alertondown`.
3. Create **AlertOnDown API** credentials using a free API key from [alertondown.com/integrations](https://alertondown.com/integrations) *(optional for Edge Diagnostics & Heartbeat nodes)*.

## Links

- Free Plan (25 Monitors): [alertondown.com](https://alertondown.com)
- REST API v1, OpenAPI 3.1 & OAuth 2.1 MCP Docs: [alertondown.com/docs/api](https://alertondown.com/docs/api)
- Terminal CLI (`@alertondown/cli`): [dubeychandan996/alertondown-cli](https://github.com/dubeychandan996/alertondown-cli)
- TypeScript SDK (`@alertondown/sdk`): [dubeychandan996/alertondown-sdk](https://github.com/dubeychandan996/alertondown-sdk)
- Terraform Provider: [dubeychandan996/terraform-provider-alertondown](https://github.com/dubeychandan996/terraform-provider-alertondown)
