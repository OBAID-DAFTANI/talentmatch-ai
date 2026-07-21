# VIVA NOTES — New AI Features (v2.0)

> Ye file sirf tumhare liye hai (repo mein push karna optional). Har naya feature
> simple language mein explained hai — viva se pehle 2-3 baar parho aur khud
> code ke sath match karke dekho.

---

## Overview: v1 vs v2

| | v1 (pehle) | v2 (ab) |
|---|---|---|
| Skill matching | Exact string match ("react" != "reactjs") | **Semantic matching** (embeddings + cosine similarity) |
| Match signals | Skills + experience + education + GitHub | + **Semantic fit** (whole resume vs whole JD) |
| Resume quality | — | **ATS Score Checker** (rule-based, 6 checks) |
| LLM | — | **AI Resume Feedback** (isolated, optional module) |

Ek line mein (viva opening ke liye):
> "The system is a hybrid of three AI approaches: rule-based scoring for transparency, classical ML embeddings for semantic understanding, and an isolated LLM layer for qualitative feedback — with explainability as the unifying design principle."

---

## Module 6: Semantic Matching — `utils/semantic_matcher.py`

### Problem
Keyword matching fail hota hai synonyms pe: "reactjs" vs "react", "frontend development" vs "UI engineering".

### Solution
1. Har skill ko **embedding** mein convert karo — 384 numbers ka vector jo us text ka MEANING capture karta hai (model: `all-MiniLM-L6-v2`, sentence-transformers library, ~80MB, local chalta hai, FREE)
2. Do vectors ka **cosine similarity** nikalo (unke beech ka angle):
   - similarity("react", "reactjs") ≈ 0.9 → MATCH
   - similarity("node.js", "photoshop") ≈ 0.1 → NO MATCH
3. **Threshold 0.72** se upar = match

### Viva Q&A
**Q: Embedding kya hai?**
A: "A numerical vector representation of text that captures its semantic meaning — texts with similar meanings have vectors close together, measured with cosine similarity."

**Q: Threshold 0.72 kyun?**
A: "Empirically chosen — high enough to reject false pairs like 'java' vs 'javascript' (~0.65), low enough to catch real variations like 'reactjs' vs 'react' (~0.9)."

**Q: Model down/na ho to?**
A: "Graceful degradation — the module falls back to fuzzy string matching (difflib SequenceMatcher + containment checks), and the API response reports which method was used (`matchingMethod` field). The system never crashes."

**Q: Cosine similarity ka formula?**
A: dot(A,B) / (|A| × |B|) — kyunki humne vectors normalize kiye hain (length=1), sirf dot product reh jata hai. Value -1 se 1; text embeddings mein practically 0 se 1.

---

## Module 6b: Semantic Fit (resume ↔ JD) — same file, `resume_jd_similarity()`

Poore resume text vs poori job description ka similarity (0-100). Ye ek **naya component** hai overall score mein.

### Naya weighted scoring model:
```
overall = skills×0.45 + experience×0.20 + education×0.10 + semanticFit×0.25 + githubBoost (max +10)
```

**Q: Weights kaise decide kiye?**
A: "Skills remain the dominant signal (45%) since they're the most direct job-fit indicator; semantic fit (25%) captures context the skill list misses; experience (20%) and education (10%) follow standard recruitment priority. The weights are constants at the top of the file — deliberately transparent and tunable."

**Q: Agar resume text na ho?**
A: "The semantic weight is redistributed proportionally across the remaining components — old API calls keep working unchanged (backward compatible)."

---

## Module 7: ATS Score Checker — `utils/ats_checker.py`

Rule-based (NO ML, NO API) — resume ki ATS-friendliness 0-100.

### 6 checks (points):
1. Contact info — email+phone regex se detect (20)
2. Core sections — education/experience/skills headings (25)
3. Skills coverage — parser ne kitni skills nikali (20)
4. Quantified achievements — numbers/percentages wali lines (15)
5. Length — 250-1200 words ideal (10)
6. Parse quality — text cleanly extract hua ya scanned image thi (10)

Har check pass/fail + improvement tip return karta hai — **explainability theme** yahan bhi.

**Q: Rule-based kyun, ML kyun nahi?**
A: "Deterministic and auditable — the same resume always gets the same score, and every point can be justified. For a quality-checklist problem, rules are the right tool; ML would add opacity without accuracy benefit."

---

## Module 8: LLM Resume Feedback — `utils/llm_feedback.py`

Claude API ko resume bhejte hain, structured JSON feedback wapas: overall impression, strengths, improvements (issue+fix), suggested headline.

### 3 design decisions (viva mein zaroor bolna):
1. **Isolated:** API key na ho to sirf ye feature "not configured" bolta hai — baaki system 100% chalta hai. LLM pe koi dependency nahi.
2. **Prompt engineering for structured output:** prompt strictly JSON demand karta hai (no markdown), aur code defensively parse karta hai (markdown fences strip karke).
3. **LLM kabhi SCORE ko touch nahi karta** — score deterministic/explainable rehta hai; LLM sirf qualitative text deta hai.

**Q: LLM hallucinate kare to?**
A: "That's exactly why it's kept out of the scoring pipeline — hallucination in qualitative feedback is low-stakes; in a score it would break explainability. Plus the JSON is schema-validated on parse."

Setup: `ai-service/.env` mein `ANTHROPIC_API_KEY=sk-ant-...` (console.anthropic.com se, ~$5 credit kaafi hai).

---

## Files changed/added (v2)

**New:**
- `ai-service/utils/semantic_matcher.py` (Module 6)
- `ai-service/utils/ats_checker.py` (Module 7)
- `ai-service/utils/llm_feedback.py` (Module 8)
- `ai-service/routes/quality_routes.py` (ATS + feedback endpoints)

**Modified:**
- `ai-service/utils/matching_engine.py` — semantic matching + new weights + semanticFit component
- `ai-service/models/schemas.py` — optional resumeText/jobDescription fields
- `ai-service/routes/match_routes.py` — pass-through of new fields
- `ai-service/main.py` — new router registered, v2.0.0
- `ai-service/requirements.txt` — + sentence-transformers
- `backend/controllers/resumeController.js` — /ats-score, /ai-feedback proxies
- `backend/routes/resumeRoutes.js` — new routes
- `backend/controllers/applicationController.js` — sends resumeText+jobDescription for semantic fit
- `frontend/src/pages/CandidateProfile.jsx` — ATS + AI Feedback UI cards
- `frontend/src/pages/CandidateApplications.jsx` — semanticFit tile in breakdown

## Setup on your machine
```
cd ai-service
venv\Scripts\activate
pip install sentence-transformers
uvicorn main:app --port 8000
```
Pehli baar model (~80MB) download hoga — internet chahiye. Uske baad offline chalta hai.
LLM feature ke liye: `ai-service` folder mein `.env` bana ke `ANTHROPIC_API_KEY=...` daalo (optional).


---

# v3.0 FEATURES (What-If, Comparison, Timeline)

## Module 9: What-If Skill Simulator — `ai-service/routes/whatif_routes.py`

**Kya:** Har missing skill ke liye matching engine DOBARA chalta hai us skill ko
hypothetically add karke — exact score impact dikhta hai ("+ typescript → 61% → 78%").

**Viva Q: Ye AI hai ya nahi?**
A: "It reuses the same deterministic matching engine with hypothetical inputs —
no new model, no external calls. Every simulated number is exactly as
explainable as the real score. It extends explainability from 'why this score'
to 'how to improve it'."

**Q: Complexity?** O(n) engine calls for n missing skills — fine because the
engine is milliseconds; and results are sorted by delta so the ordering itself
is the recommendation.

## Module 10: Application Status Timeline — frontend only
Visual journey (applied → shortlisted → interview → hired; rejected branches
early). Pure UI over existing status field — data transparency for candidates.

## Module 11: Candidate Comparison View — frontend only
Recruiter selects 2-3 applicants → side-by-side table of all score components +
matched/missing skills. No new backend: uses data already returned by
GET /api/applications/job/:jobId. Capped at 3 columns for readability.

**Q: Bias concern in comparison?** "The table shows only job-relevant,
verifiable signals (scores, skills) — not photos, age, or university names —
consistent with the bias-audit philosophy."

## v3 files changed
- NEW: ai-service/routes/whatif_routes.py (Module 9)
- ai-service/main.py — whatif router registered, v3.0.0
- backend/controllers/applicationController.js — getWhatIf proxy
- backend/routes/applicationRoutes.js — GET /:id/what-if (candidate)
- frontend/src/pages/CandidateApplications.jsx — StatusTimeline + WhatIfPanel
- frontend/src/pages/JobApplicants.jsx — comparison selection + table
