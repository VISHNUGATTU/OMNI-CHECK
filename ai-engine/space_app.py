"""
OMNI-CHECK AI Engine — Hugging Face Spaces Entrypoint (Gradio Blank + ZeroGPU)

Mounts the interactive Gradio console at `/` while exposing direct FastAPI REST endpoints:
  - GET  /health
  - GET  /api/health
  - POST /compile
  - POST /evaluate
  - POST /extract

For Private Spaces, external clients (such as the OMNI-CHECK Vercel backend) authenticate
with header: `Authorization: Bearer <HF_TOKEN>`.
"""
import json
import os

# Keep runtime caches inside writable /tmp and disable Gradio 5 Node SSR mode
# so CSR assets load cleanly through FastAPI + mount_gradio_app on HF Spaces
os.environ.setdefault("HF_HOME", "/tmp/hf_home")
os.environ.setdefault("TORCH_HOME", "/tmp/torch_home")
os.environ["GRADIO_SSR_MODE"] = "false"

try:
    import spaces  # Must be imported first on Hugging Face ZeroGPU Spaces
    gpu_task = spaces.GPU(duration=30)
except Exception:
    def gpu_task(fn):
        return fn

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
import gradio as gr
import uvicorn

from app.main import register_api_routes, get_health_payload
from app.compliance.policy_compiler import compile_policy
from app.compliance.rule_engine import evaluate_policy
from app.compliance.policy_schema import CompiledRule


def ui_compile_policy(policy_text: str) -> str:
    if not policy_text or not policy_text.strip():
        return json.dumps({"error": "Please enter natural-language policy text."}, indent=2)
    try:
        result = compile_policy(policy_text)
        return json.dumps(result.model_dump(), indent=2)
    except Exception as exc:
        return json.dumps({"error": str(exc)}, indent=2)


def ui_evaluate_kleene(rules_json: str, facts_json: str, evidence_json: str) -> str:
    try:
        raw_rules = json.loads(rules_json or "[]")
        if isinstance(raw_rules, dict) and "rules" in raw_rules:
            raw_rules = raw_rules["rules"]
        facts = json.loads(facts_json or "{}")
        evidence = json.loads(evidence_json) if (evidence_json or "").strip() else None
        compiled_rules = [CompiledRule.model_validate(r) for r in raw_rules]
        verdict = evaluate_policy(compiled_rules, facts, evidence)
        return json.dumps(verdict, indent=2)
    except Exception as exc:
        return json.dumps({"error": str(exc)}, indent=2)


@gpu_task
def ui_zerogpu_diagnostic() -> str:
    """Registered with @spaces.GPU so Hugging Face ZeroGPU initializes cleanly on Gradio SDK."""
    info = {
        "health": get_health_payload(),
        "zerogpu_decorator": "active",
    }
    try:
        import torch
        info["cuda_available"] = bool(torch.cuda.is_available())
        if torch.cuda.is_available():
            info["gpu_name"] = torch.cuda.get_device_name(0)
    except Exception:
        info["cuda_available"] = False
    return json.dumps(info, indent=2)


SAMPLE_POLICY = (
    "1. All transaction expenses above 10,000 USD require written manager approval.\n"
    "2. Invoices must have an attached official tax receipt (severity: high)."
)

SAMPLE_FACTS = json.dumps(
    {"transaction": {"amount": 15000, "currency": "USD"}, "invoice": {"receipt_attached": True}},
    indent=2,
)

SAMPLE_EVIDENCE = json.dumps(
    [{"type": "written_manager_approval", "source_document": "approval_email.pdf"}],
    indent=2,
)

with gr.Blocks(title="OMNI-CHECK AI Engine", theme=gr.themes.Soft()) as demo:
    gr.Markdown(
        "# OMNI-CHECK AI Engine\n"
        "Private **3-Valued Kleene Symbolic Rule Engine** & **Policy-to-Rule Compiler**.\n\n"
        "REST API endpoints live at `/health`, `/compile`, `/evaluate`, and `/extract`."
    )

    with gr.Tab("1. Policy Compiler"):
        policy_in = gr.Textbox(
            label="Natural-Language Policy / Rulebook",
            value=SAMPLE_POLICY,
            lines=6,
        )
        compile_btn = gr.Button("Compile Policy to Kleene Rules", variant="primary")
        compile_out = gr.Code(label="Compiled Structured Rules (JSON)", language="json")
        compile_btn.click(fn=ui_compile_policy, inputs=[policy_in], outputs=[compile_out])

    with gr.Tab("2. Kleene 3-Valued Evaluator"):
        rules_in = gr.Code(label="Compiled Rules JSON (paste output from Tab 1)", language="json", value="[]")
        facts_in = gr.Code(label="Facts JSON", language="json", value=SAMPLE_FACTS)
        evidence_in = gr.Code(label="Evidence JSON (optional)", language="json", value=SAMPLE_EVIDENCE)
        eval_btn = gr.Button("Execute Deterministic Evaluation", variant="primary")
        eval_out = gr.Code(label="Kleene Verdict (JSON)", language="json")
        eval_btn.click(fn=ui_evaluate_kleene, inputs=[rules_in, facts_in, evidence_in], outputs=[eval_out])

    with gr.Tab("3. Kernel & ZeroGPU Diagnostics"):
        diag_btn = gr.Button("Run Kernel & ZeroGPU Check")
        diag_out = gr.Code(label="System Telemetry", language="json")
        diag_btn.click(fn=ui_zerogpu_diagnostic, inputs=[], outputs=[diag_out])


# Register FastAPI REST routes BEFORE mounting Gradio at `/` so `/health`, `/compile`, `/evaluate`, `/extract` take precedence
fastapi_app = FastAPI(
    title="OMNI-CHECK AI Engine",
    description="Deterministic 3-Valued Kleene Logic & Policy Compilation Microservice",
    version="2.0.0",
)
register_api_routes(fastapi_app, include_root=False)

app = gr.mount_gradio_app(fastapi_app, demo, path="/", ssr_mode=False)

if __name__ == "__main__":
    # Hugging Face Gradio/ZeroGPU reserves PORT=7861 internally; always bind GRADIO_SERVER_PORT (7860)
    port = int(os.getenv("GRADIO_SERVER_PORT", 7860))
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=port,
        proxy_headers=True,
        forwarded_allow_ips="*",
    )
