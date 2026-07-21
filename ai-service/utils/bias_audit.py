"""
Module 6: Bias & Fairness Audit Dashboard (backend logic)

Analyzes a recruiter's shortlisting decisions in aggregate to surface potential
hidden bias patterns — e.g. does a particular university tier get shortlisted at a
much higher rate regardless of match score? This doesn't accuse anyone of bias; it
surfaces statistical patterns for the recruiter to review, which is the honest and
defensible framing for a student project (real fairness auditing is a deep field —
this is a reasonable, explainable first pass, not a claim of solved bias detection).

Input: a list of application dicts, each with matchScore.overall, status, and
fairnessMeta.candidateUniversityTier (this field is filled in by the backend from
each candidate's declared education institution, grouped into tiers).
"""

import pandas as pd


def audit_shortlisting_bias(applications):
    """
    applications: list of dicts like:
      { "matchScore": {"overall": 82}, "status": "shortlisted", 
        "fairnessMeta": {"candidateUniversityTier": "tier_1"} }

    Returns a report showing, per university tier: average match score of shortlisted
    vs rejected candidates, and a flag if a tier is shortlisted well above its average
    match score would predict — a signal worth a human review.
    """
    if not applications:
        return {"message": "No applications yet to audit.", "tierBreakdown": []}

    df = pd.DataFrame([
        {
            "score": a.get("matchScore", {}).get("overall", 0),
            "status": a.get("status", "applied"),
            "tier": a.get("fairnessMeta", {}).get("candidateUniversityTier") or "unspecified"
        }
        for a in applications
    ])

    df["is_shortlisted"] = df["status"].isin(["shortlisted", "interview", "hired"])

    tier_breakdown = []
    overall_shortlist_rate = df["is_shortlisted"].mean()

    for tier, group in df.groupby("tier"):
        avg_score = round(float(group["score"].mean()), 1)
        shortlist_rate = round(float(group["is_shortlisted"].mean()) * 100, 1)
        expected_rate_from_score = round(avg_score, 1)  # simple proxy: score ~ expected shortlist likelihood

        # Flag if a tier's shortlist rate is notably higher than its average match score would suggest
        flagged = shortlist_rate - expected_rate_from_score > 20

        tier_breakdown.append({
            "tier": tier,
            "applicantCount": int(len(group)),
            "averageMatchScore": avg_score,
            "shortlistRatePercent": shortlist_rate,
            "flaggedForReview": bool(flagged)
        })

    return {
        "overallShortlistRatePercent": round(float(overall_shortlist_rate) * 100, 1),
        "tierBreakdown": sorted(tier_breakdown, key=lambda t: t["shortlistRatePercent"], reverse=True)
    }
