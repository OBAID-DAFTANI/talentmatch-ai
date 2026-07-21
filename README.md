# TalentMatch AI

An AI-powered recruitment platform built with the MERN stack (MongoDB, Express, React,
Node.js) plus a Python AI microservice for resume parsing, explainable candidate-job
matching, GitHub-based skill verification, personalized skill-gap reports, and hiring
bias auditing.

## Project structure

```
talentmatch-ai/
├── backend/        Node.js + Express REST API (auth, jobs, applications, chat)
├── ai-service/      Python FastAPI microservice (resume parsing, matching, GitHub verification, skill-gap, bias audit)
└── frontend/        React (Vite) single-page app
```

## Modules implemented

1. Role-based authentication (JWT) — candidate / recruiter
2. Smart resume parser (skills, experience, education extraction)
3. Explainable AI matching engine (transparent score breakdown, not a black box)
4. GitHub skill verification (claimed skills checked against real repo activity)
5. Personalized skill-gap & career roadmap generator
6. Bias & fairness audit dashboard (recruiter side)
7. Real-time chat (Socket.io)
8. Recruiter analytics dashboard (charts, hiring funnel)

---

## 1. Prerequisites — install these first

| Tool | Version | Download |
|---|---|---|
| Node.js | 18 or later | https://nodejs.org |
| Python | 3.10 or later | https://www.python.org/downloads |
| MongoDB | Community Edition, or use a free MongoDB Atlas cloud cluster | https://www.mongodb.com/try/download/community or https://www.mongodb.com/cloud/atlas |
| Git | any recent version | https://git-scm.com |

Verify installs by running in a terminal:
```
node -v
python3 --version
```

---

## 2. Backend setup (Node.js API)

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set:
- `MONGO_URI` — your local MongoDB URL (default `mongodb://localhost:27017/talentmatch-ai`) or your MongoDB Atlas connection string
- `JWT_SECRET` — replace with any long random string
- `AI_SERVICE_URL` — leave as `http://localhost:8000` if running locally

Start the backend:
```bash
npm run dev
```
It should print `TalentMatch AI backend running on port 5000`.

---

## 3. AI microservice setup (Python FastAPI)

Open a **new terminal**:

```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate        # on Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Start the AI service:
```bash
uvicorn main:app --reload --port 8000
```
Visit `http://localhost:8000/docs` in your browser — you should see the interactive
FastAPI documentation listing every AI endpoint (parse-resume, match, github-verify,
skill-gap, bias-audit). This page is also useful for demoing the AI layer on its own
during your presentation.

---

## 4. Frontend setup (React)

Open a **third terminal**:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 5. Running the whole system

You need all three terminals running at once:
1. `backend` → `npm run dev` (port 5000)
2. `ai-service` → `uvicorn main:app --reload --port 8000` (port 8000)
3. `frontend` → `npm run dev` (port 3000)

Then open `http://localhost:3000`, register as a recruiter to post a job, register a
second account as a candidate, upload a resume, and apply — the match score breakdown
will appear under "My applications".

---

## 6. Common issues

- **"MongoDB connection error"** — make sure MongoDB is running locally (`mongod` in a
  terminal), or that your Atlas connection string in `.env` is correct and your IP is
  whitelisted in Atlas's network access settings.
- **"AI matching service unavailable"** — this means the backend couldn't reach the
  Python service. Confirm the `ai-service` terminal is running and `AI_SERVICE_URL` in
  `backend/.env` matches its port.
- **GitHub verification fails for a username** — the public GitHub API is rate-limited
  to 60 requests/hour without a token. If you hit this while testing repeatedly, wait an
  hour or add a personal access token to `ai-service/utils/github_verifier.py` requests.
- **CORS errors in the browser console** — check `CLIENT_URL` in `backend/.env` matches
  the URL the frontend is actually running on.

---

## 7. Deployment (for your final submission / live demo)

- **Frontend** → deploy the `frontend` folder to Vercel or Netlify
- **Backend + AI service** → deploy each to Render or Railway as separate services
- **Database** → use a free MongoDB Atlas cluster
- Update the `.env` files on each deployed service to point to each other's live URLs
  instead of `localhost`

---

## Notes for your presentation

- The Explainable AI Matching Engine (`ai-service/utils/matching_engine.py`) is the
  core innovation — its scoring weights and logic are intentionally simple and fully
  readable, so you can walk examiners through exactly how a score of, say, 72% was
  calculated, instead of hand-waving at a machine learning black box.
- The Bias Audit module (`ai-service/utils/bias_audit.py`) is framed carefully as
  surfacing statistical patterns for human review — not as an accusation or a claim of
  "solved" fairness. This is the honest and defensible way to present it in a viva.
