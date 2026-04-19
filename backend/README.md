# 🤖 DevInsight AI — Python Backend (Multi-Agent System)

This is the Python FastAPI microservice that powers the 5 AI Agents of DevInsight AI. It runs on **Port 8000** alongside the Next.js frontend on Port 3000.

---

## 🚀 Quick Start

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Visit `http://localhost:8000` to confirm the server is running.

---

## 📁 File Structure

```
backend/
├── main.py              # FastAPI server + all AI agent logic
├── requirements.txt     # Python dependencies
├── .env.example         # Environment variable template
└── services/
    └── hf_service.py    # Hugging Face Mistral-7B wrapper
```

---

## 🌍 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/`       | Health check |
| `POST` | `/analyze` | Run all 4 agents on a code submission |

### POST `/analyze` — Request Body

```json
{
  "submission_id": "uuid-or-anonymous",
  "code": "print('hello')",
  "language": "cpython-3.14.0",
  "status": "success",
  "execution_output": "hello"
}
```

### POST `/analyze` — Response

```json
{
  "submission_id": "...",
  "agents": {
    "behavior_score": 90,
    "quality_score": 85,
    "predicted_skill": "Intermediate",
    "rag_feedback": "Consider using list comprehensions for better performance."
  }
}
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
HUGGINGFACE_API_KEY=your_hf_token   # Optional — works in mock mode without it
```

### Getting a FREE Hugging Face Token
1. Sign up at [huggingface.co](https://huggingface.co)
2. Go to Settings → Access Tokens
3. Create a `READ` token
4. Paste it in `backend/.env`

---

## 🤖 Agent Algorithms

### Behavior Agent
- Starts at **100**
- `-40` for syntax errors
- `-25` for runtime errors  
- `+10` for using functions/classes

### Quality Agent
- Starts at **100**
- Penalizes deep nesting, long lines, magic numbers
- Rewards comments and modular design

### ML Skill Agent
```
Score = (Behavior × 0.4) + (Quality × 0.6)
≥ 80 → Advanced | ≥ 55 → Intermediate | < 55 → Beginner
```

### RAG Feedback Agent
- Sends a personalized prompt to **Mistral-7B** via Hugging Face Inference API
- Falls back to a helpful mock message if no API key is set
