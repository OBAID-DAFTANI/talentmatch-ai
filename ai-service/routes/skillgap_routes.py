from fastapi import APIRouter, HTTPException
from models.schemas import SkillGapRequest
from utils.skill_gap import generate_skill_gap_report

router = APIRouter()


@router.post("/skill-gap")
async def skill_gap_endpoint(payload: SkillGapRequest):
    try:
        result = generate_skill_gap_report(
            candidate_skills=payload.candidateSkills,
            target_job_title=payload.targetJobTitle,
            job_required_skills=payload.jobRequiredSkills
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Skill-gap generation failed: {str(e)}")
