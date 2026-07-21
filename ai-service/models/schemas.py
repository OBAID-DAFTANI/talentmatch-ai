from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class EducationEntry(BaseModel):
    degree: Optional[str] = None
    institution: Optional[str] = None
    cgpa: Optional[float] = None
    graduationYear: Optional[int] = None


class GithubVerifiedSkill(BaseModel):
    skill: str
    confidence: float
    evidenceRepoCount: int


class MatchRequest(BaseModel):
    candidateSkills: List[str]
    candidateExperienceYears: float = 0
    candidateEducation: List[EducationEntry] = []
    githubVerifiedSkills: Optional[List[GithubVerifiedSkill]] = []
    jobRequiredSkills: List[str]
    jobMinExperienceYears: float = 0
    # Module 6 (semantic fit): optional full texts; when provided, the engine
    # adds a whole-resume vs whole-JD semantic similarity component.
    resumeText: Optional[str] = None
    jobDescription: Optional[str] = None


class GithubVerifyRequest(BaseModel):
    githubUsername: str


class SkillGapRequest(BaseModel):
    candidateSkills: List[str]
    targetJobTitle: str
    jobRequiredSkills: List[str]


class BiasAuditRequest(BaseModel):
    applications: List[Dict[str, Any]]
