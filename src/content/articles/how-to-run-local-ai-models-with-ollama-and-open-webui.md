---
title: "How to Run Private Local AI With Ollama and Open WebUI"
description: "Step-by-step guide to running private local AI models using Ollama and Open WebUI with Docker, hardware RAM sizing, model picks, and LAN security tips."
pubDate: 2026-12-31
category: "workflows"
tags: ["ollama", "open-webui", "local-ai", "ai-privacy", "docker"]
hasAffiliateLinks: false
faqs:
  - question: "Do I need a dedicated GPU to run Ollama and Open WebUI?"
    answer: "No. You can run 3B to 8B quantized models on a modern CPU with 16 GB of RAM, though an Apple Silicon Mac (unified memory) or an NVIDIA/AMD GPU with 8–16 GB VRAM delivers much faster token speeds."
  - question: "Does Ollama or Open WebUI send my chat history to the cloud?"
    answer: "No. When you run Ollama locally with Open WebUI bound to localhost, all prompts, uploaded documents, and model inference stay completely on your machine without external API calls."
  - question: "Which local AI model should I pull first on a 16 GB RAM laptop?"
    answer: "Start with a 7B–8B quantized model such as Qwen 2.5 7B, Llama 3.1 8B, or Gemma 3 4B/12B (Q4_K_M). They fit comfortably in memory while leaving room for your browser and OS."
  - question: "Can Open WebUI also connect to Claude or OpenAI APIs alongside Ollama?"
    answer: "Yes. Open WebUI supports local Ollama models and external OpenAI-compatible or Anthropic API endpoints in the same interface, letting you keep sensitive drafts local while using cloud models only when needed."
  - question: "How do I update Ollama and Open WebUI without losing my chat history?"
    answer: "Store Open WebUI data in a named Docker volume (such as open-webui:/app/backend/data). When you pull a newer container image and recreate the container, your users, prompts, and chats remain intact."
---

> **Key takeaway:** Combining **Ollama** (the local model runner) with **Open WebUI** (a clean, ChatGPT-style browser interface) takes under **10 minutes** to set up with Docker. You get private offline chat, local PDF document uploads, custom system prompts, and zero desktop-app telemetry—all running on your own laptop or home server.

After repeated privacy controversies around proprietary desktop AI clients—including the [Claude Desktop Umber Finch fingerprinting backlash](/articles/claude-desktop-umber-finch-fingerprinting-backlash)—more developers, writers, and analysts are moving sensitive drafts, client notes, and code reviews to a local-first AI stack.

The most reliable open-source pairing today is **Ollama + Open WebUI**: Ollama manages downloading and running quantized LLMs over a clean local API, while Open WebUI gives you a polished multi-chat interface with markdown rendering, code highlighting, and built-in document RAG.

Here is the exact workflow to install, size, and harden your own private AI workstation.

## Step 1: Match Your Hardware to the Right Model Size

Before downloading gigabytes of weights, check how much **VRAM** (on NVIDIA/AMD GPUs) or **unified memory** (on Apple Silicon Macs) you have available. A 4-bit quantized (`Q4_K_M`) model needs roughly **0.65–0.75 GB of memory per billion parameters**, plus overhead for context length.

| Your Machine | Recommended Model Size | Example Starter Models | Expected Experience |
| --- | --- | --- | --- |
| **8 GB RAM (CPU only)** | 1.5B – 4B (`Q4_K_M`) | `qwen2.5:3b`, `gemma3:4b`, `llama3.2:3b` | Fast summaries, drafting, basic Q&A |
| **16 GB RAM / 8 GB VRAM** | 7B – 9B (`Q4_K_M`) | `qwen2.5:7b`, `llama3.1:8b`, `mistral:7b` | Strong daily driver for writing & code |
| **24–32 GB Unified / 16 GB VRAM** | 12B – 14B (`Q4_K_M`) | `qwen2.5-coder:14b`, `gemma3:12b` | Near-cloud quality for local reasoning |
| **64 GB+ Unified / 24 GB+ VRAM** | 27B – 32B (`Q4_K_M`) | `qwen2.5:32b`, `gemma3:27b` | Heavy coding, analysis, long-context work |

If you want to compare Ollama against GUI-first desktop runners before committing, read our comparison of [Ollama vs LM Studio vs Jan](/articles/ollama-vs-lm-studio-vs-jan).

## Step 2: Install Ollama and Pull Your First Model

Install Ollama natively on your host OS so it automatically uses Metal (macOS) or CUDA/ROCm (Linux/Windows) without extra GPU passthrough headaches:

```bash
# macOS / Linux quick install
curl -fsSL https://ollama.com/install.sh | sh
```

On Windows, download the official installer from `ollama.com` and run it normally.

Once installed, pull a fast general-purpose model and verify it responds from your terminal:

```bash
ollama pull llama3.1:8b
ollama run llama3.1:8b "Give me a 3-bullet checklist for backing up a Linux server."
```

By default, Ollama serves its local API at `http://127.0.0.1:11434`. Leave it bound to `127.0.0.1` unless you intentionally need LAN access.

## Step 3: Launch Open WebUI With Docker Compose

Using Docker Compose keeps Open WebUI isolated, easy to upgrade, and persistent across restarts. Create a folder named `local-ai` and save this `docker-compose.yml`:

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: open-webui
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:8080"
    extra_hosts:
      - "host.docker.internal:host-gateway"
    environment:
      - OLLAMA_BASE_URL=http://host.docker.internal:11434
      - WEBUI_AUTH=true
      - ENABLE_SIGNUP=false
      - SCARF_NO_ANALYTICS=true
      - DO_NOT_TRACK=true
      - ANONYMIZED_TELEMETRY=false
    volumes:
      - open-webui-data:/app/backend/data

volumes:
  open-webui-data:
```

Start the container:

```bash
docker compose up -d
```

Open `http://127.0.0.1:3000` in your browser, create your local admin account (the first user created becomes admin even when `ENABLE_SIGNUP=false` blocks additional signups), and select `llama3.1:8b` from the model dropdown.

> **Linux note:** If your container cannot reach Ollama on `host.docker.internal:11434`, configure Ollama to listen on your Docker bridge IP (not `0.0.0.0` on a public network) or run both Ollama and Open WebUI inside the same Compose network.

## Step 4: Add Private Document Search (Local RAG)

One of Open WebUI's biggest advantages over plain CLI chat is built-in document indexing. Pull a lightweight local embedding model first:

```bash
ollama pull nomic-embed-text
```

Then inside Open WebUI:

1. Go to **Admin Panel → Settings → Documents**.
2. Set the Embedding Model Engine to **Ollama** and select `nomic-embed-text`.
3. Create a **Knowledge** collection under **Workspace → Knowledge** and upload your PDFs, Markdown notes, or SOPs.
4. Type `#` inside any chat to ground answers strictly in your local files.

For a deeper architecture focused on chunking strategy and citation accuracy across large PDF archives, follow our walkthrough on [how to build a private local RAG knowledge base](/articles/how-to-build-a-private-local-rag-knowledge-base).

## Step 5: Harden Security Before Exposing Beyond Localhost

Running local AI safely is simple if you follow four rules:

1. **Bind to `127.0.0.1` by default:** Notice `"127.0.0.1:3000:8080"` in the Compose file above. Never publish port `3000` or `11434` directly to the public internet—unauthenticated Ollama instances are actively scanned and abused.
2. **Use Tailscale or a reverse proxy for phone/laptop access:** If you run this stack on a home desktop and want to chat from your phone, access it over Tailscale or WireGuard instead of opening router ports.
3. **Disable telemetry flags explicitly:** Keep `DO_NOT_TRACK=true` and `ANONYMIZED_TELEMETRY=false` in your Compose environment.
4. **Pin updates intentionally:** When upgrading, run `docker compose pull && docker compose up -d` only after checking release notes. Your named volume `open-webui-data` preserves all chats and knowledge bases.

## Where to Go Next

* Want to compare Open WebUI against lighter or multi-provider alternatives? See [Open WebUI vs AnythingLLM vs LibreChat](/articles/open-webui-vs-anythingllm-vs-librechat), or browse our full roundup of the [5 best free open-source alternatives to ChatGPT Team](/articles/best-open-source-alternatives-to-chatgpt-team) if you are rolling out AI for a whole company.
* Exploring other offline tools like local transcription or code completion? Browse our roundup of the [7 best free local AI tools for laptops](/articles/best-free-local-ai-tools-for-laptops).
* Curious whether you should stay on Ollama or switch engines for higher throughput? Read [vLLM vs Ollama vs llama.cpp](/articles/vllm-vs-ollama-vs-llama-cpp).
