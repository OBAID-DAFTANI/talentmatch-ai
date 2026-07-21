# TalentMatch AI

**Hiring that explains itself.**

TalentMatch AI is an explainable AI-powered recruitment platform. Instead of a black-box "match score," every decision — matching, skill verification, bias auditing, resume quality — comes with a transparent, human-readable explanation.

Built as a Final Year Project (Software Engineering) — a working, end-to-end system spanning classical ML, semantic embeddings, rule-based scoring, and an isolated LLM layer.

---

## Why explainability?

Most AI hiring tools give you a number and nothing else. TalentMatch AI is built around one principle: **a score without a reason is not useful — to either the candidate or the recruiter.** Every module in this system follows that rule, from the matching engine down to the fairness audit.

---

## Architecture

Three independent services, communicating over REST:

```
frontend (React + Vite)  →  backend (Node.js + Express)  →  ai-service (Python + FastAPI)
                                    ↓
                              MongoDB Atlas
```

| Service | Stack | Responsibility |
|---|---|---|
| **frontend** | React (Vite), React Router, Tailwind CSS, Recharts, Socket.io-client | UI for candidates and recruiters |
| **backend** | Node.js, Express, Mongoose, JWT auth, Socket.io | Auth, jobs, applications, chat, proxies AI calls |
| **ai-service** | Python, FastAPI, scikit-learn, sentence-transformers | Resume parsing, matching, verification, auditing |

---

## Features

### For candidates
- **Resume parsing** — upload a PDF/DOCX, skills/experience/education extracted automatically
- **Explainable match scoring** — every application shows a full breakdown (skills, experience, education, semantic fit, GitHub boost) with a plain-English explanation, not just a percentage
- **Semantic skill matching** — skills are matched by *meaning* using sentence embeddings, so "reactjs" correctly matches "react" and "frontend development" matches "UI engineering" (keyword search would miss both)
- **GitHub skill verification** — claimed skills are checked against real repository activity for a confidence score
- **ATS Score Checker** — a transparent, rule-by-rule check of how well a resume would survive automated tracking systems, with specific fix-it tips
- **AI Resume Feedback** — optional LLM-assisted qualitative feedback (strengths, weaknesses, suggested headline); the feature is fully isolated, so the rest of the platform works normally even if it's unavailable
- **"What-If" Skill Simulator** — for any application, see the exact score impact of learning each missing skill, and the ceiling score if all of them were learned
- **Skill gap roadmap** — a learning path from current skills to a target role
- **Application status timeline** — a visual journey from applied to hired
- **Real-time chat** with recruiters

### For recruiters
- **Job posting** with required skills and experience thresholds
- **Ranked, explainable applicant list** — sorted by match score, each with its full reasoning
- **Side-by-side candidate comparison** — select 2–3 applicants and compare every score component and skill in one table
- **Analytics dashboard** — hiring funnel, top applicant skills, average match scores
- **Fairness / bias audit** — statistical shortlisting patterns across candidate groups, flagged as a signal for review rather than an accusation

---

## The matching engine

Every application is scored on a weighted, fully transparent formula:

```
overall = skills (45%) + semantic fit (25%) + experience (20%) + education (10%) + GitHub boost (up to +10)
```

- **Skills** — semantic similarity (embeddings + cosine similarity) between required and candidate skills, with a graceful fallback to fuzzy string matching if the embedding model isn't available
- **Semantic fit** — whole-resume vs whole-job-description similarity, catching context a skills list alone would miss
- **Experience / Education** — straightforward threshold-based scoring
- **GitHub boost** — a bonus for skills backed by real repository evidence

If a component can't be computed (e.g. no resume text supplied), its weight is redistributed proportionally — the system degrades gracefully rather than failing.

---

## Tech stack

**Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Socket.io-client
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT (httpOnly cookies), Multer, Socket.io
**AI service:** Python, FastAPI, scikit-learn, sentence-transformers, pdfplumber, python-docx
**LLM integration:** Provider-agnostic (Gemini free tier or Anthropic), isolated behind a feature flag

---

## Getting started

### Prerequisites
- Node.js 18+
- Python 3.11+
- A MongoDB Atlas cluster (free tier works)

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-random-secret
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:3000
```
```bash
npm run dev
```

### 2. AI service
```bash
cd ai-service
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
```
Optional — enable AI Resume Feedback, create `ai-service/.env`:
```env
GEMINI_API_KEY=your-free-gemini-key
```
```bash
python -m uvicorn main:app --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`.

---

## Project structure

```
talentmatch-ai/
├── ai-service/       # FastAPI microservice — parsing, matching, verification, auditing
│   ├── routes/
│   ├── utils/
│   └── main.py
├── backend/          # Express API — auth, jobs, applications, chat
│   ├── controllers/
│   ├── models/
│   └── routes/
└── frontend/         # React app
    ├── src/pages/
    └── src/components/
```

---

## Author

**Obaid Ur Rehman** — Full-Stack Developer (MERN / Next.js), Karachi, Pakistan

- GitHub: [OBAID-DAFTANI](https://github.com/OBAID-DAFTANI)
- LinkedIn: [hafiz-obaid-ur-rehman](https://linkedin.com/in/hafiz-obaid-ur-rehman)