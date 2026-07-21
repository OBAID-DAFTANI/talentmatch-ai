from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.resume_routes import router as resume_router
from routes.match_routes import router as match_router
from routes.github_routes import router as github_router
from routes.skillgap_routes import router as skillgap_router
from routes.bias_routes import router as bias_router
from routes.quality_routes import router as quality_router
from routes.whatif_routes import router as whatif_router

app = FastAPI(
    title="TalentMatch AI - AI Microservice",
    description="Handles resume parsing, semantic explainable matching, GitHub skill verification, skill-gap generation, bias auditing, ATS scoring, and LLM-assisted resume feedback.",
    version="3.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to the Node backend's URL in production
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_router, prefix="/api", tags=["Resume Parsing"])
app.include_router(match_router, prefix="/api", tags=["Explainable Matching"])
app.include_router(github_router, prefix="/api", tags=["GitHub Verification"])
app.include_router(skillgap_router, prefix="/api", tags=["Skill Gap"])
app.include_router(bias_router, prefix="/api", tags=["Bias Audit"])
app.include_router(quality_router, prefix="/api", tags=["ATS Score & LLM Feedback"])
app.include_router(whatif_router, prefix="/api", tags=["What-If Simulator"])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "talentmatch-ai-service"}
