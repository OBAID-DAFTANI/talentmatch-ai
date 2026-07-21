from fastapi import APIRouter, HTTPException
from models.schemas import MatchRequest
from utils.matching_engine import compute_match

router = APIRouter()


@router.post("/match")
async def match_endpoint(payload: MatchRequest):
    try:
        education_dicts = [e.dict() for e in payload.candidateEducation]
        github_dicts = [g.dict() for g in payload.githubVerifiedSkills] if payload.githubVerifiedSkills else []

        result = compute_match(
            candidate_skills=payload.candidateSkills,
            candidate_experience_years=payload.candidateExperienceYears,
            candidate_education=education_dicts,
            github_verified_skills=github_dicts,
            job_required_skills=payload.jobRequiredSkills,
            job_min_experience_years=payload.jobMinExperienceYears,
            resume_text=payload.resumeText,
            job_description=payload.jobDescription
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching failed: {str(e)}")
