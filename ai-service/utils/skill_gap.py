"""
Module 5: Personalized Skill-Gap & Career Roadmap Generator

Given a candidate's current skills and a target job's requirements, this generates:
- the list of missing skills
- what percentage of the target role's requirements are currently met
- concrete learning resources for each missing skill (from our curated taxonomy)

This turns the platform from a pure filter/reject tool into something that gives
candidates actionable next steps — a differentiator most ATS/job-board systems don't offer.
"""

from .skills_taxonomy import LEARNING_RESOURCES


def generate_skill_gap_report(candidate_skills, target_job_title, job_required_skills):
    candidate_set = set(s.lower() for s in candidate_skills)
    required_set = set(s.lower() for s in job_required_skills)

    missing_skills = sorted(required_set - candidate_set)
    matched_count = len(required_set & candidate_set)
    readiness_percent = round((matched_count / len(required_set)) * 100, 1) if required_set else 100.0

    recommended_resources = []
    for skill in missing_skills:
        resources = LEARNING_RESOURCES.get(skill)
        if resources:
            recommended_resources.append({"skill": skill, "resources": resources})
        else:
            recommended_resources.append({
                "skill": skill,
                "resources": [f"Search for '{skill} for beginners' on freeCodeCamp or official docs"]
            })

    return {
        "targetRole": target_job_title,
        "readinessPercent": readiness_percent,
        "missingSkills": missing_skills,
        "recommendedResources": recommended_resources
    }
