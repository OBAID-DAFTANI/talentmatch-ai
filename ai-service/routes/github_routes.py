from fastapi import APIRouter, HTTPException
from models.schemas import GithubVerifyRequest
from utils.github_verifier import verify_github_skills

router = APIRouter()


@router.post("/github-verify")
async def github_verify_endpoint(payload: GithubVerifyRequest):
    try:
        result = verify_github_skills(payload.githubUsername)
        return {"githubUsername": payload.githubUsername, "verifiedSkills": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GitHub verification failed: {str(e)}")
