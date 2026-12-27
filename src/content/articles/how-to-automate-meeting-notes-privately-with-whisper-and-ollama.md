---
title: "How to Automate Private Meeting Notes Using Whisper and Ollama"
description: "Turn recorded meetings into clean summaries and action items 100% offline using Whisper.cpp and Ollama—zero cloud bots or monthly fees."
pubDate: 2026-12-26
category: "workflows"
tags: ["ai-workflow", "local-ai", "privacy", "automation", "ollama"]
hasAffiliateLinks: false
faqs:
  - question: "Does this meeting-notes workflow upload audio to the cloud?"
    answer: "No. Both Whisper.cpp (audio transcription) and Ollama (summarization) run 100% locally on your own laptop, making this workflow safe for confidential client calls and internal meetings."
  - question: "How fast does Whisper transcribe a 30-minute meeting locally?"
    answer: "Using the Whisper base.en or small.en model on a modern Apple Silicon Mac or mid-range laptop CPU, a 30-minute meeting typically transcribes in 1 to 3 minutes."
  - question: "What audio formats work with this workflow?"
    answer: "FFmpeg converts almost any recording format—including MP3, M4A, MP4 video, WAV, and WebM—into the 16 kHz WAV format that Whisper.cpp processes cleanly."
  - question: "Can I trigger this workflow automatically whenever a new recording is saved?"
    answer: "Yes. You can wrap the shell script in a simple folder watcher or connect it to a local n8n workflow so dropping a recording into a folder automatically generates a Markdown summary."
---

> **Key Takeaway:** Skip intrusive cloud "meeting bots" that join your Zoom calls and cost $15–$30/month. By chaining **FFmpeg + Whisper.cpp + Ollama** in a 20-line local script, you can convert any audio recording into structured Markdown meeting notes and action items **100% offline for $0**.

Cloud AI note-takers (like Otter, Fireflies, or Fathom) are convenient, but they come with two real drawbacks: **monthly per-seat subscriptions** and **privacy concerns** whenever you discuss client contracts, salaries, or unreleased product plans.

With modern open-source tools, your laptop can transcribe and summarize an hour-long meeting privately in a few minutes. Below is the exact step-by-step workflow.

## How the Offline Pipeline Works

| Step | Tool | What It Does | Cost |
| --- | --- | --- | --- |
| **1. Audio Prep** | **FFmpeg** | Converts MP3/M4A/MP4 into 16 kHz mono WAV | Free (Open-Source) |
| **2. Transcription** | **Whisper.cpp** | Turns speech into accurate plain-text transcript | Free (MIT) |
| **3. Summarization** | **Ollama** | Extracts key decisions, owners & action items | Free (MIT) |
| **4. Archive** | **Markdown** | Saves clean `.md` notes into Logseq/Obsidian/AppFlowy | Free (Local files) |

## Prerequisites (5-Minute One-Time Setup)

You need three free tools installed on macOS, Linux, or Windows (WSL):

1. **FFmpeg:** Handles audio/video conversion (`brew install ffmpeg` on macOS or `sudo apt install ffmpeg` on Ubuntu/Debian).
2. **Whisper.cpp:** Fast C++ transcription engine (install via `brew install whisper-cpp` or compile from GitHub, then download the `ggml-small.en.bin` or `ggml-base.en.bin` model).
3. **Ollama:** Local LLM runner (see our [Local AI Tools Guide](/articles/best-free-local-ai-tools-for-laptops)). Pull a fast summarization model:

```bash
ollama pull llama3.2
# Or for longer 60-minute transcripts on 16 GB+ laptops:
ollama pull qwen2.5:7b
```

## Step 1: Convert Your Recording to Clean 16 kHz WAV

Whisper performs fastest and most accurately on 16 kHz mono WAV audio. Whether your recording came from OBS, Voice Memos (`.m4a`), or a Zoom `.mp4` file, convert it with one command:

```bash
ffmpeg -i meeting-recording.m4a -ar 16000 -ac 1 -c:a pcm_s16le meeting.wav
```

## Step 2: Transcribe Locally with Whisper.cpp

Run Whisper locally to generate a clean `.txt` transcript without timestamps (which saves context tokens when sending the text to Ollama):

```bash
whisper-cli -m ./models/ggml-small.en.bin -f meeting.wav --no-timestamps -otxt -of transcript
```

This creates `transcript.txt` on your drive in 1–3 minutes.

## Step 3: Summarize into Structured Markdown with Ollama

Now pipe `transcript.txt` directly into your local Ollama model with a strict editorial prompt that forces concise decisions and action items instead of vague paragraphs:

```bash
cat <<'EOF' | cat - transcript.txt | ollama run qwen2.5:7b > meeting-notes.md
You are an executive assistant. Read the meeting transcript below and output ONLY clean Markdown with these exact sections:

## Executive Summary
(3 concise bullet points covering the core outcome)

## Key Decisions Made
(Bulleted list of confirmed decisions; write "None explicitly confirmed" if none)

## Action Items
| Owner | Task | Deadline (if mentioned) |
| --- | --- | --- |

## Open Questions / Follow-Ups
(Bulleted list of unresolved topics)

Transcript:
EOF
```

## Step 4: Combine Everything into One Reusable Script

Save the script below as `summarize-meeting.sh` and make it executable (`chmod +x summarize-meeting.sh`). From then on, summarizing any meeting takes a single command: `./summarize-meeting.sh client-call.m4a`.

```bash
#!/usr/bin/env bash
set -euo pipefail

INPUT="${1:?Usage: ./summarize-meeting.sh <audio-or-video-file>}"
BASENAME="${INPUT%.*}"
MODEL="${WHISPER_MODEL:-$HOME/models/ggml-small.en.bin}"
LLM="${OLLAMA_MODEL:-qwen2.5:7b}"

echo "[1/3] Converting audio..."
ffmpeg -y -loglevel error -i "$INPUT" -ar 16000 -ac 1 -c:a pcm_s16le "${BASENAME}.wav"

echo "[2/3] Transcribing offline with Whisper..."
whisper-cli -m "$MODEL" -f "${BASENAME}.wav" --no-timestamps -otxt -of "$BASENAME"

echo "[3/3] Generating Markdown notes with Ollama ($LLM)..."
{
  cat <<'PROMPT'
Summarize the meeting transcript below into clean Markdown with:
## Executive Summary
## Key Decisions
## Action Items (Markdown table: Owner | Task | Deadline)
## Open Questions

Transcript:
PROMPT
  cat "${BASENAME}.txt"
} | ollama run "$LLM" > "${BASENAME}-notes.md"

rm -f "${BASENAME}.wav"
echo "Done! Notes saved to ${BASENAME}-notes.md"
```

## Tips for Even Better Results

* **Choose the right Whisper model:** Use `base.en` for lightning speed on 8 GB laptops, `small.en` for the best balance of speed and accuracy, or `medium` (multilingual) if your meetings mix English with other languages.
* **Keep long calls within context limits:** For meetings longer than 60 minutes, use a model with a larger context window (such as `qwen2.5:7b` or `llama3.2`) so the beginning of the call isn't truncated.
* **Store notes directly in your Markdown vault:** Point the output folder directly to your [Logseq or Obsidian vault](/articles/obsidian-vs-logseq-vs-joplin) so every meeting note becomes instantly searchable alongside your projects.

## Final Verdict

If you value client confidentiality and want to stop paying $20/month for cloud meeting bots, this **FFmpeg + Whisper.cpp + Ollama** workflow gives you fast, repeatable, 100% private meeting notes with zero ongoing costs.
