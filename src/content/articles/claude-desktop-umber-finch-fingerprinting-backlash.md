---
title: "Claude Desktop Fingerprinting: What Umber Finch Actually Did"
description: "Anthropic pulled its Umber Finch fingerprinting test from Claude Desktop after backlash. See what it checked, who was affected, and private alternatives."
pubDate: 2026-12-30
category: "ai-tools"
tags: ["claude-desktop", "anthropic", "ai-privacy", "device-fingerprinting", "local-ai"]
hasAffiliateLinks: false
faqs:
  - question: "What was Umber Finch in the Claude Desktop app?"
    answer: "Umber Finch (shipped as an encrypted file named umber-finch.bin) was a hidden device-fingerprinting module bundled inside Anthropic's Claude Desktop app and tested on mobile apps between December 15 and December 27, 2026 to detect account farms and resold accounts."
  - question: "Did Claude Desktop read my chats, files, or keystrokes during the test?"
    answer: "Anthropic stated that the fraud prevention test never read user conversations, local documents, or typed text. Reverse-engineering found short-duration keyboard and mouse activity counters designed to spot automated bots, alongside hardware and network checks, rather than a keylogger."
  - question: "Which Claude accounts were affected by the December 2026 fingerprinting test?"
    answer: "Anthropic confirmed the test targeted fewer than 10% of personal accounts on the Free, Pro, Max, and Ultra plans using the Claude apps between December 15 and December 27, 2026. Team, Enterprise, API, and Claude Code terminal users were excluded."
  - question: "What data could the Umber Finch module query on Windows and mobile devices?"
    answer: "Independent analysis showed the module could run up to 153 system queries covering 136 fields, including hardware serial numbers, machine IDs, TPM security chip public keys, VPN or proxy usage, disk encryption status, antivirus status, OS details, and regional settings."
  - question: "How do I remove Umber Finch from Claude Desktop?"
    answer: "Anthropic disabled the remote feature flag, committed to deleting all collected test data, and released Claude Desktop stable version 20.3155.2 (along with mobile app updates) to strip the inactive binary from user devices. Update your app immediately or switch to claude.ai in a standard web browser."
  - question: "What is the safest way to use Claude or local AI without desktop fingerprinting?"
    answer: "Use claude.ai inside a hardened web browser so the app stays within browser sandbox limits, connect to the Claude API through an open-source front end like Open WebUI or LibreChat, or run local models privately with Ollama or Jan."
---

> **Key takeaway:** Between **December 15 and December 27, 2026**, Anthropic quietly ran a device-fingerprinting experiment—code-named **Umber Finch** (`umber-finch.bin`)—inside the **Claude Desktop** and mobile apps. Independent reverse-engineering showed the module could run up to **153 system queries** covering hardware IDs, TPM keys, and VPN usage. Anthropic confirmed the test affected **fewer than 10% of personal accounts** (excluding Team, Enterprise, API, and Claude Code), denied reading chats or typed text, disabled the module, pledged to delete the collected data, and shipped **Claude Desktop `20.3155.2`** to remove the code.

Over the last weekend of December 2026, a routine binary inspection turned into one of the loudest AI privacy controversies of the year. A developer going by *WildVariable*, alongside contributors around the *LiteLoaderCC* project, unpacked the Windows build of **Claude Desktop** and found an encrypted binary named `umber-finch.bin`.

When activated by a server-side feature flag, that module could probe far deeper into a user's operating system than anyone expects from an AI chat client. Within 48 hours, threads across Hacker News, Reddit, and X were calling it spyware, and Anthropic was issuing public apologies and pushing a cleanup release.

Strip away the outrage and the PR phrasing, and the incident is actually straightforward—and worth understanding closely if you run proprietary AI desktop apps on a personal or work machine.

## How Umber Finch Worked Under the Hood

Most users treat **Claude Desktop** like a tidy window around `claude.ai`. Technically, it is an Electron-based native application with far broader access to the host operating system than a browser tab ever gets.

Inside the desktop package, researchers uncovered `umber-finch.bin`, an encrypted payload controlled remotely via feature flags from Anthropic's servers. Because the file was obfuscated and undocumented, security researchers immediately analyzed what system calls it could invoke offline.

Their findings were uncomfortable: the module contained logic capable of running **up to 153 system queries** and collecting **up to 136 distinct data fields**. Similar fingerprinting logic also appeared in Claude's iOS and Android builds.

| Dimension | What Reverse-Engineering Found | What Anthropic Officially Confirmed |
| --- | --- | --- |
| **Module Name** | `umber-finch.bin` (encrypted binary, remote feature flag) | Internal fraud prevention test ("Umber Finch") |
| **Active Window** | Discovered publicly around December 26–27, 2026 | Ran from **December 15 to December 27, 2026** |
| **Who Was Targeted** | Desktop (Windows/macOS) and mobile app builds | **Under 10%** of personal accounts (Free, Pro, Max, Ultra) |
| **Excluded Accounts** | Not triggered on CLI or enterprise endpoints | **Team, Enterprise, API, and Claude Code** were excluded |
| **System Signals** | Up to 153 queries / 136 fields (hardware serials, machine IDs, TPM keys, VPN/proxy, AV, disk encryption, OS specs) | Admitted the code was "broader than the test required" and could access fields Anthropic says it did not actually collect |
| **Content & Input** | Short-duration mouse and keyboard activity counters (bot detection) | Maintained that **no chats, documents, or typed text** were read |
| **Current Status** | Removed in updated desktop build | Test ended, collected data marked for deletion, code purged in **`20.3155.2`** |

That distinction between *what the binary was technically capable of querying* and *what Anthropic says its servers actually retained* is where most of the public argument landed.

## Why Developers Pushed Back So Hard

Anthropic's stated reason for building Umber Finch is not hard to believe. Throughout 2026, frontier AI labs have been hammered by organized account farms—groups that bulk-register consumer accounts, automate usage, and resell pooled access to banned users or buyers in restricted regions trying to bypass geographic controls and model-distillation limits.

Fighting account resellers with device signals is standard practice in banking, gaming anti-cheat, and ad networks. So why did this specific rollout trigger such an intense backlash?

Three reasons stood out:

1. **Zero disclosure before shipping.** Installing an encrypted fingerprinting binary on users' machines without updating release notes, asking for consent, or documenting what signals are inspected breaks the basic contract of desktop software—especially for a company whose brand leans heavily on safety and trust.
2. **An unnecessarily wide collection surface.** Checking hardware serial numbers, Trusted Platform Module (TPM) public keys, antivirus status, disk encryption, and VPN or proxy usage looks far more like endpoint surveillance than lightweight bot checks. Even Anthropic's own engineering staff did not try to defend the scope. As Anthropic's Addy Osmani wrote publicly: *"This system fingerprinting check in the Claude apps is something we should have been way more transparent about and the code was broader than it needed to be. That wasn't okay at all, whatever our reasons were."*
3. **Consumer users absorbed the risk while enterprise accounts were spared.** Excluding Team, Enterprise, API, and Claude Code users made sense from a legal-compliance standpoint, since enterprise contracts forbid unannounced telemetry changes. To paying Pro, Max, and Ultra subscribers, though, it sent an awkward message: individual users were treated as the testbed.

This also fits a wider late-2026 pattern across major AI platforms. Just days earlier, Google drew a hard line against unauthorized browser automation in its ad ecosystem—a shift we broke down in our report on [Google's January 2027 AI agent ban on Ad Manager platforms](/articles/google-bans-ai-agents-ad-manager-platforms-january-2027). Big AI vendors are locking down abuse aggressively, and desktop clients are becoming enforcement surfaces.

## What You Should Do Right Now If You Use Claude

If Claude Desktop or the Claude mobile app is installed on your devices, you do not need to panic—but you should take ten minutes to tighten your setup.

### 1. Update Claude Desktop to `20.3155.2` (or Newer)

Anthropic disabled the remote flag first, then shipped **Claude Desktop stable version `20.3155.2`** (plus corresponding mobile updates) to strip the inactive binary completely. Open the app's version check, install the latest update, and restart. If you rarely use desktop-only features like local MCP bridges, uninstalling the native app altogether is even cleaner.

### 2. Prefer `claude.ai` in a Hardened Browser for Everyday Chat

There is a structural difference between a web app and an Electron desktop wrapper. Inside Firefox, Brave, or a hardened Chromium profile, `claude.ai` is boxed in by the browser's permission model. A web page cannot read your TPM public key, enumerate your disk model, or inspect your local antivirus status. Unless you specifically need native desktop integrations, the browser version gives you the same models with a much smaller attack and telemetry surface.

### 3. Keep Sensitive Work on API-Backed or Local Clients

Notice that **API accounts** and **Claude Code** were excluded from the Umber Finch test. If you rely on Claude models for client code or proprietary research, calling the API through an auditable open-source front end removes the closed-source desktop wrapper from your machine entirely.

## Private, Open-Source Alternatives to Closed AI Desktop Apps

If the Umber Finch episode made you rethink installing proprietary AI binaries on your primary laptop, you have strong open-source options today—whether you want to keep using frontier APIs or run models completely offline.

### Keep Using Frontier APIs Through an Open-Source Front End

Instead of installing a separate closed desktop app for every AI provider, you can self-host or run a local open-source interface and plug in your own API keys (Anthropic, OpenAI, Gemini, or local Ollama endpoints):

* **Open WebUI** and **LibreChat** both let you chat with Claude via API while keeping conversation history on your own hardware and letting you inspect every line of client code. We compared their memory usage, auth models, and setup trade-offs in [Open WebUI vs AnythingLLM vs LibreChat](/articles/open-webui-vs-anythingllm-vs-librechat).
* **AnythingLLM** adds built-in document workspaces if your main reason for using Claude Desktop was uploading PDFs and project folders.

### Run Local Models Completely Offline on Your Laptop

For drafting, summarizing internal notes, or searching private PDFs where zero external network traffic is the goal, modern open-weight models handle daily tasks comfortably on a 16 GB or 32 GB laptop:

* **Ollama + Jan:** If you want a clean desktop chat experience that stays open-source and offline by default, **Jan** pairs nicely with local GGUF models or an **Ollama** backend. See our hands-on breakdown in [Ollama vs LM Studio vs Jan](/articles/ollama-vs-lm-studio-vs-jan).
* **Full local toolkit:** If you are moving beyond chat into transcription, document Q&A, and coding, start with our curated list of the [best free local AI tools for laptops](/articles/best-free-local-ai-tools-for-laptops) and our step-by-step guide on [how to build a private local RAG knowledge base](/articles/how-to-build-a-private-local-rag-knowledge-base).
* **Local-friendly IDE coding:** Developers who want open-source control inside VS Code can pair local models or API keys using the tools tested in our guide to [free AI coding assistants for VS Code](/articles/best-free-ai-coding-assistants-for-vs-code).

Anthropic deserves credit for killing the test quickly, owning the mistake in plain language, and pushing a build that removes the binary instead of quietly leaving it dormant behind a flag. Even so, the technical lesson stays the same: any closed-source desktop app running outside a browser sandbox can gain new OS-level inspection powers in a single silent update. If privacy boundaries matter on your machine, default to the browser for proprietary chatbots—and use open-source or local clients for everything else.
