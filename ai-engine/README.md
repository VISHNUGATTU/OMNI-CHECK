---
title: OMNI-CHECK AI Engine
emoji: 🛡️
colorFrom: indigo
colorTo: cyan
sdk: docker
app_port: 7860
pinned: false
---

# OMNI-CHECK AI Engine

Deterministic **3-Valued Kleene Symbolic Rule Engine**, **Policy-to-Rule Compiler**, and **Document Text Extraction** FastAPI microservice powering the OMNI-CHECK Enterprise Operating System.

## Endpoints

- `GET /` or `GET /health` — Service health check and configured LLM provider readiness
- `GET /docs` — Interactive OpenAPI / Swagger UI
- `POST /compile` — Compiles natural-language policies into validated structured rules
- `POST /evaluate` — Executes deterministic 3-valued Kleene compliance evaluation (`TRUE` / `FALSE` / `INDETERMINATE`)
- `POST /extract` — Extracts text from uploaded PDF, DOCX, XLSX, or TXT files

## Required Space Secrets

Add at least one LLM provider key in **Settings → Variables and secrets**:

- `GROQ_API_KEY` (recommended for low-latency compilation; default model `llama-3.3-70b-versatile`)
- `GEMINI_API_KEY` (fallback / primary Google Gemini key; default model `gemini-2.0-flash`)
