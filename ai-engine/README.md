---
title: OMNI-CHECK AI Engine
emoji: 🛡️
colorFrom: indigo
colorTo: blue
sdk: gradio
sdk_version: "5.23.0"
app_file: space_app.py
pinned: false
---

# OMNI-CHECK AI Engine (Private Gradio + ZeroGPU Space)

Deterministic **3-Valued Kleene Symbolic Rule Engine**, **Policy-to-Rule Compiler**, and **Document Text Extraction** microservice powering the OMNI-CHECK Enterprise Operating System.

## REST API Endpoints (Private Space Auth)

Include `Authorization: Bearer <HF_TOKEN>` on all requests when Space visibility is **Private**:

- `GET /health` — Service readiness and configured LLM providers
- `POST /compile` — Compiles natural-language policies into validated Kleene structured rules
- `POST /evaluate` — Executes deterministic 3-valued Kleene compliance evaluation (`COMPLIANT` / `NON_COMPLIANT` / `INDETERMINATE`)
- `POST /extract` — Extracts text from uploaded PDF, DOCX, XLSX, or TXT files

## Required Space Secrets

Add at least one LLM provider key in **Settings → Variables and secrets**:

- `GROQ_API_KEY` (recommended; default model `llama-3.3-70b-versatile`)
- `GEMINI_API_KEY` (fallback / primary Google Gemini key; default model `gemini-2.0-flash`)
