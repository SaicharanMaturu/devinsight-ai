# 🚀 DevInsight AI — Secure Multi-Agent Code Intelligence Platform

> **Final Year Project** | An AI-powered platform that analyzes student code using a 5-agent pipeline to predict skill level, detect behavior patterns, and generate personalized feedback.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![Python](https://img.shields.io/badge/Python-3.12-blue?style=flat-square&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green?style=flat-square&logo=fastapi)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)
![Hugging Face](https://img.shields.io/badge/HuggingFace-Mistral--7B-yellow?style=flat-square&logo=huggingface)

---

## 📸 Features

- 🖥️ **Monaco Code Editor** (VS Code in the browser) with Python, JavaScript, Java, C++, C support
- ▶️ **Free Code Execution** via Wandbox API (no API key required)
- 🤖 **5-Agent AI Analysis Pipeline**:
  - ⚡ **Behavior Agent** — Tracks coding patterns and error rates
  - ✨ **Quality Agent** — Analyzes code complexity, readability, and modularity
  - 🧠 **ML Skill Agent** — Predicts Beginner / Intermediate / Advanced skill level
  - 📚 **RAG Feedback Agent** — Generates personalized improvement tips via Mistral-7B
- 🛡️ **Secure Authentication** — Supabase Auth with 4-attempt lockout and 30-min lock
- 🗄️ **Persistent Database** — All code runs and agent analysis stored in PostgreSQL (Supabase)

---

## 🏗️ Architecture

```
devinsight-ai/
├── app/                        # Next.js 15 App Router
│   ├── auth/                   # Login + Signup pages
│   ├── dashboard/              # Protected user dashboard
│   ├── editor/                 # Monaco editor + terminal UI
│   └── api/execute/            # Proxy route → Wandbox + Python AI
│
├── backend/                    # Python FastAPI Microservice
│   ├── main.py                 # FastAPI server + all 4 AI agents
│   ├── services/
│   │   └── hf_service.py       # Hugging Face Mistral-7B integration
│   └── requirements.txt
│
├── lib/
│   └── supabase.ts             # Supabase client + auth helpers
│
├── components/
│   └── CircularGauge.tsx       # Animated SVG gauge component
│
└── DAY3_SUPABASE_SCHEMA.sql    # Database schema for Supabase
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS |
| **Code Editor** | `@monaco-editor/react` |
| **Code Execution** | Wandbox API (free, no key needed) |
| **AI Agents** | Python FastAPI + Hugging Face Mistral-7B |
| **Auth & Database** | Supabase (PostgreSQL + Auth) |
| **Deployment** | Vercel (frontend) + Railway (Python backend) |

---

## ⚡ Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/devinsight-ai.git
cd devinsight-ai
```

### 2. Install Next.js dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env.local
```
Fill in your Supabase credentials in `.env.local`.

### 4. Set up the Supabase database
- Open your [Supabase Dashboard](https://supabase.com/dashboard)
- Go to **SQL Editor** → paste and run `DAY3_SUPABASE_SCHEMA.sql`

### 5. Start the Next.js frontend
```bash
npm run dev
# → http://localhost:3000
```

### 6. Start the Python AI backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
# → http://localhost:8000
```

---

## 🤖 AI Agents Explained

### ⚡ Behavior Agent
Starts at 100 points and deducts based on execution errors:
- `-40` for syntax errors, `-25` for runtime errors
- `+10` bonus for using functions/classes

### ✨ Quality Agent
Analyzes the code structure:
- Penalizes deep nesting (O(n²) risk), magic numbers, and long lines
- Rewards comments and modular code design

### 🧠 ML Skill Agent
Weighted average formula:
```
Skill Score = (Behavior × 0.4) + (Quality × 0.6)
≥ 80 → Advanced | ≥ 55 → Intermediate | < 55 → Beginner
```

### 📚 RAG Feedback Agent
Sends the code + skill context to **Mistral-7B** on Hugging Face to generate a single, actionable improvement tip.

---

## 🗄️ Database Schema

```sql
code_submissions       -- Every code run by a student
  id, user_id, code, language, status, execution_output, created_at

agent_analysis         -- AI agent results per submission
  id, submission_id, behavior_score, quality_score, predicted_skill, rag_feedback
```

---

## 🔐 Security Features

- ✅ 4-attempt login lockout (30-minute auto-unlock)
- ✅ Supabase Row Level Security (RLS) on all tables
- ✅ Environment variables never committed to Git
- ✅ Password strength validation on signup
- ✅ Server-side code execution (never runs user code client-side)

---

## 🗺️ Roadmap

| Day | Feature | Status |
|-----|---------|--------|
| Day 1 | Auth system, UI, Supabase setup | ✅ Complete |
| Day 2 | Monaco Editor, Code Execution | ✅ Complete |
| Day 3 | Multi-Agent AI Pipeline, DB logging | ✅ Complete |
| Day 4 | Analytics Dashboard, Skill Graphs | 🔄 Next |
| Day 5 | Vercel Deploy, PostHog, Resend | ⏳ Upcoming |

---

## 📄 License

MIT License — Built with ❤️ as a Final Year Project.
