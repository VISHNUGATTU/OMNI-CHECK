"""
OMNI-CHECK AI Engine
FastAPI Microservice exposing the Research-Grade Policy Compiler,
Deterministic 3-Valued Kleene Rule Engine, and Document Extraction Kernel.
Configured for Hugging Face Spaces (Docker SDK, port 7860) and local Docker.
"""
import io
import os
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from app.compliance.policy_compiler import compile_policy, CompilationError
from app.compliance.rule_engine import evaluate_policy
from app.compliance.policy_schema import CompiledRule

app = FastAPI(
    title="OMNI-CHECK AI Engine",
    description="Deterministic 3-Valued Kleene Logic & Policy Compilation Microservice",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CompileRequest(BaseModel):
    policy_text: str


class EvaluateRequest(BaseModel):
    rules: List[Dict[str, Any]]
    facts: Dict[str, Any]
    evidence: Optional[List[Dict[str, Any]]] = None
    evaluation_date: Optional[str] = None
    strict_units: bool = False


def _has_any_env(*names: str) -> bool:
    return any(bool(os.getenv(n, "").strip()) for n in names)


@app.get("/")
@app.get("/health")
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "OMNI-CHECK Python AI Engine",
        "engine": "3-Valued Kleene Symbolic Kernel",
        "version": "2.0.0",
        "docs": "/docs",
        "providers_configured": {
            "groq": _has_any_env("GROQ_API_KEY", "GROQ_API_KEY_1"),
            "gemini": _has_any_env("GEMINI_API_KEY", "GEMINI_API_KEY_1"),
            "ollama": _has_any_env("OLLAMA_BASE_URL"),
        },
    }


@app.post("/compile")
def compile_endpoint(req: CompileRequest):
    try:
        result = compile_policy(req.policy_text)
        return result.model_dump()
    except (CompilationError, ValueError) as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/evaluate")
def evaluate_endpoint(req: EvaluateRequest):
    try:
        compiled_rules = [CompiledRule.model_validate(r) for r in req.rules]
        decision = evaluate_policy(
            compiled_rules,
            req.facts,
            req.evidence,
            evaluation_date=req.evaluation_date,
            strict_units=req.strict_units,
        )
        return decision
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/extract")
async def extract_document(file: UploadFile = File(...)):
    """Extracts plain text from uploaded PDF, DOCX, XLSX, or TXT documents."""
    filename = file.filename or "document.txt"
    ext = os.path.splitext(filename)[1].lower()
    raw = await file.read()

    try:
        text = ""
        if ext == ".pdf":
            import fitz
            with fitz.open(stream=raw, filetype="pdf") as doc:
                text = "\n".join(page.get_text("text") for page in doc)
        elif ext in (".docx", ".doc"):
            import docx
            document = docx.Document(io.BytesIO(raw))
            text = "\n".join(p.text for p in document.paragraphs if p.text)
        elif ext in (".xlsx", ".xls"):
            import openpyxl
            wb = openpyxl.load_workbook(io.BytesIO(raw), data_only=True)
            lines = []
            for sheet in wb.sheetnames:
                ws = wb[sheet]
                lines.append(f"--- Sheet: {sheet} ---")
                for row in ws.iter_rows(values_only=True):
                    vals = [str(v) for v in row if v is not None]
                    if vals:
                        lines.append(", ".join(vals))
            text = "\n".join(lines)
        else:
            text = raw.decode("utf-8", errors="ignore")

        return {
            "filename": filename,
            "file_type": ext.lstrip(".").upper() or "TXT",
            "extracted_chars": len(text),
            "text": text.strip(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Document extraction failed: {e}")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 7860))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=False)
