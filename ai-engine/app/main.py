"""
OMNI-CHECK AI Engine — Core FastAPI Routes
Exposes the Research-Grade Policy Compiler, Deterministic 3-Valued Kleene Rule Engine,
and Document Text Extraction Kernel.
Shared by both standalone FastAPI (local/Docker) and Hugging Face Gradio + ZeroGPU (space_app.py).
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


class CompileRequest(BaseModel):
    policy_text: str


class EvaluateRequest(BaseModel):
    rules: List[Dict[str, Any]]
    facts: Dict[str, Any]
    evidence: Optional[List[Dict[str, Any]]] = None
    evaluation_date: Optional[str] = None
    strict_units: bool = False


def has_any_env(*names: str) -> bool:
    return any(bool(os.getenv(n, "").strip()) for n in names)


def get_health_payload() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": "OMNI-CHECK Python AI Engine",
        "engine": "3-Valued Kleene Symbolic Kernel",
        "runtime": "huggingface-gradio-zerogpu" if os.getenv("SPACE_ID") else "fastapi-standalone",
        "version": "2.0.0",
        "docs": "/docs",
        "providers_configured": {
            "groq": has_any_env("GROQ_API_KEY", "GROQ_API_KEY_1"),
            "gemini": has_any_env("GEMINI_API_KEY", "GEMINI_API_KEY_1"),
            "ollama": has_any_env("OLLAMA_BASE_URL"),
        },
    }


def register_api_routes(target_app: FastAPI, include_root: bool = False) -> FastAPI:
    """Registers all REST API endpoints on a FastAPI instance."""
    target_app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    if include_root:
        @target_app.get("/")
        def root_health():
            return get_health_payload()

    @target_app.get("/health")
    @target_app.get("/api/health")
    def health_check():
        return get_health_payload()

    @target_app.post("/compile")
    def compile_endpoint(req: CompileRequest):
        try:
            result = compile_policy(req.policy_text)
            return result.model_dump()
        except (CompilationError, ValueError) as e:
            raise HTTPException(status_code=422, detail=str(e))
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @target_app.post("/evaluate")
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

    @target_app.post("/extract")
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

    return target_app


app = FastAPI(
    title="OMNI-CHECK AI Engine",
    description="Deterministic 3-Valued Kleene Logic & Policy Compilation Microservice",
    version="2.0.0",
)
register_api_routes(app, include_root=True)


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 7860))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=False)
