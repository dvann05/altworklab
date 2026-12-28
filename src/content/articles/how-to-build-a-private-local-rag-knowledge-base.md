---
title: "How to Build a Private Local RAG Knowledge Base for Your PDFs and Notes"
description: "Set up a 100% offline local RAG system using Ollama and AnythingLLM or Open WebUI to search and summarize your PDFs and Markdown notes."
pubDate: 2026-12-26
category: "workflows"
tags: ["rag", "local-ai", "ollama", "privacy", "productivity"]
hasAffiliateLinks: false
faqs:
  - question: "What does RAG actually mean in plain English?"
    answer: "Retrieval-Augmented Generation (RAG) searches your local files first, pulls the most relevant paragraphs, and hands only those snippets to the AI model so it answers from your documents instead of guessing."
  - question: "How much RAM do I need for a local RAG setup?"
    answer: "A laptop with 16 GB of RAM runs a fast embedding model like nomic-embed-text alongside a 7B–8B chat model smoothly. On 8 GB RAM machines, stick to compact 3B–4B quantized models."
  - question: "Does my data ever leave my computer?"
    answer: "No. When both the embedding model and the chat model run locally through Ollama, every document index and query stays strictly on your hard drive."
  - question: "Why did my local RAG miss an answer that is clearly in my PDF?"
    answer: "Usually the PDF is a scanned image without selectable text (needs OCR first), or the chunk size is too small/large so the relevant table or paragraph was split awkwardly."
---

> **Short answer:** Install **Ollama**, pull one small embedding model (`nomic-embed-text`) plus one chat model (`qwen2.5:7b` or `llama3.2`), then connect **AnythingLLM** or **Open WebUI** to index your local PDFs and Markdown folders completely offline.

Uploading contracts, financial records, medical PDFs, or private company notes to cloud chatbots is a privacy risk many people overlook. A **local RAG (Retrieval-Augmented Generation)** setup gives you the same instant Q&A over hundreds of documents without a single byte leaving your laptop.

## How Local RAG Works (In 3 Steps)

1. **Chunk & Embed:** Your PDFs and notes are split into short paragraphs and converted into searchable vectors using a tiny local embedding model.
2. **Retrieve:** When you ask a question, the app finds the top 4–6 matching paragraphs from your files.
3. **Answer With Citations:** Your local chat model reads only those retrieved snippets and writes a grounded answer pointing back to the exact source file.

## Step 1: Install Ollama and Pull Two Lightweight Models

First, install Ollama from its official site, then download a dedicated **embedding model** (tiny, ~275 MB) and a capable **chat model**:

```bash
# Fast, high-accuracy local embedding model
ollama pull nomic-embed-text

# Solid general-purpose chat model for 16 GB RAM laptops
ollama pull qwen2.5:7b
```

*(If your laptop has 8 GB of RAM, use `ollama pull qwen2.5:3b` or `llama3.2:3b` instead for snappy responses.)*

## Step 2: Connect Your Document Workspace

You have two clean options depending on how you prefer to work (for a full side-by-side breakdown including LibreChat, read [Open WebUI vs AnythingLLM vs LibreChat](/articles/open-webui-vs-anythingllm-vs-librechat)):

### Option A: AnythingLLM Desktop (Easiest, Zero Docker)
1. Download and open **AnythingLLM Desktop**.
2. Under **Settings → LLM Preference**, choose **Ollama** and select `qwen2.5:7b`.
3. Under **Settings → Embedder Preference**, choose **Ollama** and select `nomic-embed-text`.
4. Create a new **Workspace** (for example, `Client Contracts` or `Research Papers`), upload your PDFs or `.md` files, and click **Move to Workspace → Save and Embed**.

### Option B: Open WebUI (Best if You Already Run Docker)
1. Open **Workspace → Knowledge** inside Open WebUI and create a new collection.
2. Upload your PDFs, text files, or Markdown notes.
3. In any chat window, type `#` followed by your collection name to ground that specific answer in your private files.

## Step 3: Tune Retrieval So Answers Stay Accurate

Most disappointing local RAG experiences come from default settings rather than weak models. Three quick adjustments make a huge difference:

* **Keep workspaces focused:** Separate tax documents, coding notes, and book highlights into distinct workspaces so unrelated snippets do not pollute search results.
* **Clean scanned PDFs first:** If you cannot highlight text in a PDF viewer, run it through an offline OCR tool (like `ocrmypdf`) before indexing.
* **Ask grounded prompts:** Add a short instruction to your workspace system prompt: *"Answer only using the provided document context. If the answer is not in the context, state that clearly and cite file names when quoting figures."*

## Hardware Reality Check

| Laptop Spec | Recommended Chat Model | Indexing 100 PDFs | Response Speed |
| --- | --- | --- | --- |
| **8 GB RAM (CPU)** | `qwen2.5:3b` | ~1–2 minutes | Moderate (readable) |
| **16 GB RAM (Apple Silicon / GPU)** | `qwen2.5:7b` | ~20–40 seconds | Fast |
| **32 GB+ RAM (GPU)** | `qwen2.5:14b` | ~15–25 seconds | Very Fast |

Once indexed, re-querying your personal library takes seconds—offline on a flight, at a café, or inside a strict corporate environment—with **$0 monthly subscription cost**. If you keep your research in plain Markdown vaults, pair this setup with [Obsidian, Logseq, or Joplin](/articles/obsidian-vs-logseq-vs-joplin), or browse our full list of [free local AI tools for laptops](/articles/best-free-local-ai-tools-for-laptops).
