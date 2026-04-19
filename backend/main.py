from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.hf_service import query_huggingface

app = FastAPI(title="DevInsight AI Backend", description="Multi-Agent AI Engine")

# Allow Next.js to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeSubmission(BaseModel):
    submission_id: str
    code: str
    language: str
    status: str
    execution_output: str


def run_behavior_agent(status: str, code: str) -> int:
    """
    Behavior Agent: Analyzes HOW the user wrote code.
    Checks if the code ran successfully and penalizes for bad practices.
    """
    score = 100

    # Did it run?
    if status == 'syntax_error':
        score -= 40
    elif status == 'runtime_error':
        score -= 25

    # Penalize empty code
    lines = [l for l in code.strip().splitlines() if l.strip()]
    if len(lines) < 2:
        score -= 20

    # Reward structured code (functions, classes)
    if 'def ' in code or 'function ' in code or 'class ' in code or 'void ' in code:
        score += 10

    return max(0, min(score, 100))


def run_quality_agent(code: str) -> int:
    """
    Quality Agent: Analyzes the CODE ITSELF for quality.
    Checks complexity, naming conventions, and bad patterns.
    """
    score = 100
    lines = code.strip().splitlines()

    # Penalize very short code (not meaningful)
    if len(lines) < 3:
        score -= 20

    # Penalize nested loops (O(n^2) complexity risk)
    indent_levels = [len(l) - len(l.lstrip()) for l in lines if l.strip()]
    if any(level >= 8 for level in indent_levels):
        score -= 15

    # Penalize overly long lines (readability)
    long_lines = [l for l in lines if len(l) > 100]
    score -= len(long_lines) * 5

    # Reward comments (documentation awareness)
    comment_lines = [l for l in lines if l.strip().startswith('#') or l.strip().startswith('//')]
    if len(comment_lines) > 0:
        score += 10

    # Reward use of functions or classes (modularity)
    if 'def ' in code or 'function ' in code or 'class ' in code:
        score += 10

    # Penalize magic numbers (hardcoded values with no context)
    import re
    magic_numbers = re.findall(r'(?<!\w)\d{2,}(?!\w)', code)
    if len(magic_numbers) > 3:
        score -= 10

    return max(0, min(score, 100))


def run_ml_skill_agent(behavior_score: int, quality_score: int, code: str, status: str) -> str:
    """
    ML Skill Agent: Predicts the student's skill level.
    Uses a weighted scoring algorithm based on behavior + quality metrics.
    """
    avg = (behavior_score * 0.4) + (quality_score * 0.6)

    uses_advanced = any(kw in code for kw in [
        'lambda', 'yield', 'generator', 'async', 'await',
        'decorator', '@', 'comprehension', 'recursion',
        'template', 'namespace', 'struct', 'pointer'
    ])

    if avg >= 80 or uses_advanced:
        return "Advanced"
    elif avg >= 55:
        return "Intermediate"
    else:
        return "Beginner"


@app.get("/")
def read_root():
    return {"status": "DevInsight AI Multi-Agent Engine is running 🚀"}


@app.post("/analyze")
def analyze_code(submission: CodeSubmission):
    try:
        # Run all 3 rule-based agents
        behavior_score = run_behavior_agent(submission.status, submission.code)
        quality_score  = run_quality_agent(submission.code)
        predicted_skill = run_ml_skill_agent(
            behavior_score, quality_score,
            submission.code, submission.status
        )

        # RAG Agent uses Hugging Face for personalized feedback
        prompt = (
            f"A student wrote the following {submission.language} code:\n\n"
            f"```\n{submission.code[:500]}\n```\n\n"
            f"Execution status: {submission.status}. "
            f"Output: {submission.execution_output[:200]}. "
            f"Their predicted skill level is {predicted_skill}. "
            f"Give them one specific, concise improvement tip in one sentence."
        )
        rag_feedback = query_huggingface(prompt, max_tokens=80)

        return {
            "submission_id": submission.submission_id,
            "agents": {
                "rag_feedback": rag_feedback,
                "behavior_score": behavior_score,
                "quality_score": quality_score,
                "predicted_skill": predicted_skill
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
