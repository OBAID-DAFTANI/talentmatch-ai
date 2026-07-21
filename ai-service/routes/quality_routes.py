"""
Routes for Module 7 (ATS Score Checker) and Module 8 (LLM Resume Feedback).

Both take raw resume text (already extracted by the resume parser) so they
can be called independently of file upload — e.g. re-scored after edits.
"""

from typing import List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from utils.ats_checker import compute_ats_score
from utils.llm_feedback import get_resume_feedback, is_configured

router = APIRouter()


class AtsRequest(BaseModel):
    resumeText: str
    parsedSkills: Optional[List[str]] = []


class FeedbackRequest(BaseModel):
    resumeText: str


@router.post("/ats-score")
async def ats_score_endpoint(payload: AtsRequest):
    if not payload.resumeText or len(payload.resumeText.strip()) == 0:
        raise HTTPException(status_code=400, detail="resumeText is required")
    return compute_ats_score(payload.resumeText, payload.parsedSkills or [])


@router.get("/resume-feedback/status")
async def feedback_status():
    """Lets the frontend know whether the LLM feature is available."""
    return {"configured": is_configured()}


@router.post("/resume-feedback")
async def resume_feedback_endpoint(payload: FeedbackRequest):
    if not payload.resumeText or len(payload.resumeText.strip()) < 100:
        raise HTTPException(status_code=400, detail="resumeText is too short to analyze")

    feedback, error = get_resume_feedback(payload.resumeText)
    if error:
        # 503 = service unavailable (not configured / upstream down) — the
        # frontend shows this message instead of crashing.
        raise HTTPException(status_code=503, detail=error)
    return feedback
