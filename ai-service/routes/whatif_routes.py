"""
Module 9: "What-If" Skill Simulator

For each skill the candidate is MISSING for a job, this recomputes the match
score as if the candidate had learned that skill — showing the exact score
impact of every possible upskilling choice, plus the combined ceiling if all
missing skills were learned.

Why this is defensible:
- No new AI, no external calls: it reuses the SAME deterministic matching
  engine (Module 6) with hypothetical inputs — so every simulated number is
  exactly as explainable as the real score.
- Extends the project's explainability theme from "why this score?" to
  "how do I improve it?" — closing the loop with the Skill Gap module.
"""

from typing import List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from models.schemas import EducationEntry, GithubVerifiedSkill
from utils.matching_engine import compute_match

router = APIRouter()


class WhatIfRequest(BaseModel):
    candidateSkills: List[str]
    candidateExperienceYears: float = 0
    candidateEducation: List[EducationEntry] = []
    githubVerifiedSkills: Optional[List[GithubVerifiedSkill]] = []
    jobRequiredSkills: List[str]
    jobMinExperienceYears: float = 0
    resumeText: Optional[str] = None
    jobDescription: Optional[str] = None


@router.post("/what-if")
async def what_if_endpoint(payload: WhatIfRequest):
    try:
        education_dicts = [e.dict() for e in payload.candidateEducation]
        github_dicts = [g.dict() for g in (payload.githubVerifiedSkills or [])]

        base_kwargs = dict(
            candidate_experience_years=payload.candidateExperienceYears,
            candidate_education=education_dicts,
            github_verified_skills=github_dicts,
            job_required_skills=payload.jobRequiredSkills,
            job_min_experience_years=payload.jobMinExperienceYears,
            resume_text=payload.resumeText,
            job_description=payload.jobDescription,
        )

        # 1. Current (baseline) score with the candidate's real skills
        baseline = compute_match(candidate_skills=payload.candidateSkills, **base_kwargs)
        missing = baseline["missingSkills"]

        # 2. One simulation per missing skill: same engine, skills + that one skill
        simulations = []
        for skill in missing:
            simulated = compute_match(
                candidate_skills=payload.candidateSkills + [skill], **base_kwargs
            )
            simulations.append({
                "skill": skill,
                "newOverall": simulated["overall"],
                "delta": round(simulated["overall"] - baseline["overall"], 1),
            })

        # Highest-impact skills first — this ordering IS the recommendation
        simulations.sort(key=lambda s: s["delta"], reverse=True)

        # 3. Ceiling: all missing skills learned
        ceiling = compute_match(
            candidate_skills=payload.candidateSkills + list(missing), **base_kwargs
        )["overall"] if missing else baseline["overall"]

        return {
            "currentOverall": baseline["overall"],
            "simulations": simulations,
            "allSkillsCeiling": ceiling,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"What-if simulation failed: {str(e)}")
