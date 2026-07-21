"""
Module 7: ATS Score Checker

Scores a resume's "ATS-friendliness" (0-100): how well it would survive an
Applicant Tracking System's automated parsing, plus general quality signals.

This is deliberately RULE-BASED (no ML, no API):
- Every rule is transparent and individually justifiable in a viva
- Deterministic: same resume always gets the same score
- Zero cost, zero external dependencies

Scoring model (100 points across 6 checks):
  1. Contact info present (20)     - email + phone detectable
  2. Core sections present (25)    - education / experience / skills headers
  3. Skills detected (20)          - parser extracted a reasonable skill list
  4. Quantified achievements (15)  - numbers/percentages in bullets (e.g. "reduced X by 40%")
  5. Length appropriateness (10)   - 250-1200 words (1-2 pages of real content)
  6. Parse quality (10)            - text extracted cleanly (not a scanned image)

Each check returns passed/failed + a human-readable tip so the candidate
knows exactly HOW to improve — consistent with the project's core theme
of explainability.
"""

import re

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"(\+?\d[\d\s\-()]{8,}\d)")
NUMBER_RE = re.compile(r"\b\d+(\.\d+)?%?\b")

SECTION_KEYWORDS = {
    "education": ["education", "academic", "qualification", "degree"],
    "experience": ["experience", "employment", "work history", "career", "internship"],
    "skills": ["skills", "technologies", "tech stack", "competencies", "tools"],
}


def _check_contact_info(text):
    has_email = bool(EMAIL_RE.search(text))
    has_phone = bool(PHONE_RE.search(text))
    if has_email and has_phone:
        return 20, True, "Email and phone number found."
    if has_email or has_phone:
        found = "email" if has_email else "phone number"
        missing = "phone number" if has_email else "email"
        return 10, False, f"Only {found} found — add your {missing} so recruiters can reach you."
    return 0, False, "No email or phone number detected. Add clear contact info at the top."


def _check_sections(text):
    lowered = text.lower()
    found = [name for name, keywords in SECTION_KEYWORDS.items()
             if any(k in lowered for k in keywords)]
    score = round(len(found) / len(SECTION_KEYWORDS) * 25)
    if len(found) == len(SECTION_KEYWORDS):
        return score, True, "All core sections found (education, experience, skills)."
    missing = [s for s in SECTION_KEYWORDS if s not in found]
    return score, False, f"Missing or unlabeled sections: {', '.join(missing)}. Use clear standard headings — ATS systems look for them."


def _check_skills(parsed_skills):
    count = len(parsed_skills or [])
    if count >= 5:
        return 20, True, f"{count} skills detected — good coverage."
    if count >= 1:
        return 10, False, f"Only {count} skill(s) detected. List skills explicitly in a dedicated 'Skills' section."
    return 0, False, "No skills detected. Add a clearly-labeled Skills section with concrete technologies."


def _check_quantified_achievements(text):
    # Count lines that contain a number AND an action-ish context (rough heuristic:
    # any bullet/sentence with digits counts as a quantified statement).
    lines_with_numbers = [ln for ln in text.splitlines() if NUMBER_RE.search(ln) and len(ln.strip()) > 20]
    if len(lines_with_numbers) >= 3:
        return 15, True, "Multiple quantified statements found (numbers/percentages) — strong signal."
    if len(lines_with_numbers) >= 1:
        return 8, False, "Few quantified statements. Add metrics: 'improved load time by 40%', 'handled 200+ orders/day'."
    return 0, False, "No quantified achievements found. Recruiters trust numbers — add measurable results."


def _check_length(text):
    words = len(text.split())
    if 250 <= words <= 1200:
        return 10, True, f"Length is appropriate ({words} words)."
    if words < 250:
        return 4, False, f"Resume is thin ({words} words). Expand project/experience details."
    return 5, False, f"Resume is long ({words} words). Trim to the most relevant 1-2 pages."


def _check_parse_quality(text):
    # A scanned/image PDF yields almost no extractable text; garbled extraction
    # yields a high ratio of non-alphanumeric characters.
    if len(text.strip()) < 100:
        return 0, False, "Very little text could be extracted — your PDF may be a scanned image. Export a text-based PDF instead."
    alnum_ratio = sum(c.isalnum() or c.isspace() for c in text) / len(text)
    if alnum_ratio >= 0.85:
        return 10, True, "Text extracted cleanly — ATS systems can read this file."
    return 5, False, "Some text extracted with noise. Avoid tables/multi-column layouts and decorative fonts."


def compute_ats_score(resume_text, parsed_skills):
    """Run all checks and return a total score with a per-check breakdown."""
    checks = [
        ("Contact information", *_check_contact_info(resume_text)),
        ("Core sections", *_check_sections(resume_text)),
        ("Skills coverage", *_check_skills(parsed_skills)),
        ("Quantified achievements", *_check_quantified_achievements(resume_text)),
        ("Length", *_check_length(resume_text)),
        ("Parse quality", *_check_parse_quality(resume_text)),
    ]

    total = sum(c[1] for c in checks)
    breakdown = [
        {"check": name, "score": score, "passed": passed, "tip": tip}
        for (name, score, passed, tip) in checks
    ]

    if total >= 80:
        verdict = "Excellent — this resume should pass most ATS filters."
    elif total >= 60:
        verdict = "Good, with room to improve — fix the failed checks below."
    else:
        verdict = "Needs work — several ATS-critical issues found."

    return {"atsScore": total, "verdict": verdict, "breakdown": breakdown}
