---
title: "How to Self-Host n8n on a $5 VPS with Docker and HTTPS"
description: "Step-by-step guide to deploying self-hosted n8n on a $5 Linux VPS using Docker Compose and Caddy for free automatic HTTPS and zero task fees."
pubDate: 2026-12-28
category: "workflows"
tags: ["n8n", "self-hosted", "docker", "automation", "workflows"]
hasAffiliateLinks: false
faqs:
  - question: "What minimum VPS specs do I need to run n8n smoothly?"
    answer: "A standard $4–$6/month Linux VPS (Ubuntu 24.04) with 2 vCPUs and 2 GB of RAM easily runs dozens of scheduled workflows, webhooks, and AI agent pipelines."
  - question: "Why use Caddy instead of Nginx for self-hosting n8n?"
    answer: "Caddy automatically provisions and renews Let's Encrypt SSL certificates with just three lines of configuration, avoiding manual Certbot cron jobs."
  - question: "How do I update self-hosted n8n without losing my workflows?"
    answer: "Because your workflows and credentials are stored in a persistent Docker volume (n8n_data), you can safely update by running docker compose pull followed by docker compose up -d."
  - question: "Can self-hosted n8n connect to local AI models or external APIs?"
    answer: "Yes. Self-hosted n8n supports OpenAI, Anthropic, Gemini, and custom HTTP/Ollama endpoints with zero per-execution surcharges."
---

> **Key Takeaway:** You can deploy a production-ready **n8n** server with automatic HTTPS on a **$5/month Linux VPS** in under 10 minutes using **Docker Compose** and **Caddy**—eliminating $70+/month Zapier or Make bills permanently.

If you already compared [n8n vs Zapier vs Make](/articles/n8n-vs-zapier-vs-make) and decided to self-host, the biggest hurdle is usually setting up **HTTPS webhooks** cleanly. Many third-party APIs (Stripe, Slack, Telegram, GitHub) refuse to send webhooks to plain `http://` IP addresses.

This guide walks through the cleanest, lowest-maintenance production setup: **Docker Compose + Caddy** (which handles free Let's Encrypt SSL certificates automatically).

## Prerequisites (5 Minutes)

1. **A Linux VPS (Ubuntu 24.04 LTS):** 2 GB RAM / 1–2 vCPU ($4–$6/month on Hetzner, DigitalOcean, Vultr, or similar).
2. **A subdomain pointed to your VPS IP:** Create an `A` record in your DNS panel (e.g., `n8n.yourdomain.com` → `YOUR_VPS_IP`).
3. **Docker installed:** If you are unsure whether to use Docker or Podman on your server, check our [Docker vs Podman comparison](/articles/docker-vs-podman-for-self-hosting).

## Step 1: Install Docker & Open Firewall Ports

SSH into your VPS and install Docker plus the Compose plugin:

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

Allow SSH, HTTP (port 80 for SSL verification), and HTTPS (port 443) through UFW:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

## Step 2: Create the n8n + Caddy Project Folder

Create a clean folder for your configuration files:

```bash
mkdir -p ~/n8n-server && cd ~/n8n-server
```

Create a `.env` file (replace the domain and generate a random encryption key with `openssl rand -hex 24`):

```dotenv
DOMAIN_NAME=n8n.yourdomain.com
GENERIC_TIMEZONE=UTC
N8N_ENCRYPTION_KEY=replace_with_your_long_random_hex_key
```

*(Keep `N8N_ENCRYPTION_KEY` backed up safely—n8n uses it to encrypt your saved API credentials inside the database.)*

## Step 3: Add `Caddyfile` for Automatic HTTPS

Create a `Caddyfile` in `~/n8n-server/Caddyfile`:

```text
{$DOMAIN_NAME} {
    reverse_proxy n8n:5678 {
        flush_interval -1
    }
}
```

Setting `flush_interval -1` ensures Server-Sent Events (SSE) and live execution logs stream smoothly in the n8n editor.

## Step 4: Add `docker-compose.yml`

Create `~/n8n-server/docker-compose.yml`:

```yaml
services:
  caddy:
    image: caddy:2-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    env_file:
      - .env
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config

  n8n:
    image: docker.n8n.io/n8nio/n8n:latest
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - N8N_HOST=${DOMAIN_NAME}
      - N8N_PORT=5678
      - N8N_PROTOCOL=https
      - WEBHOOK_URL=https://${DOMAIN_NAME}/
      - GENERIC_TIMEZONE=${GENERIC_TIMEZONE}
      - N8N_ENCRYPTION_KEY=${N8N_ENCRYPTION_KEY}
      - EXECUTIONS_DATA_PRUNE=true
      - EXECUTIONS_DATA_MAX_AGE=168
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  caddy_data:
  caddy_config:
  n8n_data:
```

Notice `EXECUTIONS_DATA_PRUNE=true` and `EXECUTIONS_DATA_MAX_AGE=168` (7 days). This prevents old execution logs from silently filling up your $5 VPS disk over time.

## Step 5: Launch & Verify HTTPS

Start both containers in the background:

```bash
docker compose up -d
docker compose logs -f caddy
```

Within 15–30 seconds, Caddy automatically obtains a valid Let's Encrypt TLS certificate. Visit `https://n8n.yourdomain.com` in your browser, create your owner account, and you are live.

## Ongoing Maintenance (2 Commands)

Whenever a new n8n release ships, update safely in 20 seconds without losing data:

```bash
cd ~/n8n-server
docker compose pull && docker compose up -d
```

### Great First Automations to Build
* Connect RSS feeds into a [zero-cost daily AI content research workflow](/articles/zero-cost-daily-ai-research-workflow).
* Trigger webhooks from [open-source Airtable alternatives](/articles/best-open-source-alternatives-to-airtable) like NocoDB or Baserow into your team chat.
* Test your new n8n webhook endpoints locally with [open-source Postman alternatives](/articles/best-open-source-alternatives-to-postman) like Bruno or HTTPie.
