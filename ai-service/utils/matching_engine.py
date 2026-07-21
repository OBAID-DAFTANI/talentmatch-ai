"""
Module 3: Explainable AI Matching Engine

This is the core innovation module. Instead of returning a single opaque score
(like most commercial ATS tools), this engine returns a full breakdown:
- skillMatch: how many required skills the candidate has
- experienceMatch: candidate's experience vs job's minimum requirement
- educationMatch: whether candidate has a relevant degree on file
- githubVerificationBoost: bonus for skills that are independently verified via GitHub activity
- explanationText: a human-readable sentence explaining the score

The weights (skills 45%, experience 20%, education 10%, semantic fit 25%, github as a bonus on top)
are intentionally simple and transparent — a defensible design choice for a viva,
versus a black-box ML model that would be harder to justify to examiners.
"""

from utils.semantic_matcher import semantic_skill_match, resume_jd_similarity

SKILL_WEIGHT = 0.45
EXPERIENCE_WEIGHT = 0.20
EDUCATION_WEIGHT = 0.10
SEMANTIC_WEIGHT = 0.25
MAX_GITHUB_BOOST = 10  # added on top of the 100-point base score, capped later


def compute_skill_match(candidate_skills, job_required_skills):
    """
    Semantic skill matching (Module 6 upgrade): each required skill is matched
    against the candidate's skills by MEANING (embeddings + cosine similarity),
    not exact string equality — so "reactjs" matches "react" and
    "frontend development" matches "UI engineering".
    Falls back to fuzzy string matching if the embedding model is unavailable.
    """
    if not job_required_skills:
        return 100, [], [], "none"

    matched_pairs, missing, method = semantic_skill_match(candidate_skills, job_required_skills)
    matched = sorted({m["matchedWith"].lower() for m in matched_pairs})
    missing = sorted(s.lower() for s in missing)

    score = (len(matched_pairs) / len(job_required_skills)) * 100
    return round(score, 1), matched, missing, method


def compute_experience_match(candidate_years, min_required_years):
    if min_required_years <= 0:
        return 100.0
    if candidate_years >= min_required_years:
        return 100.0
    # partial credit if candidate is close to the requirement
    ratio = candidate_years / min_required_years
    return round(max(ratio, 0) * 100, 1)


def compute_education_match(candidate_education):
    # Simple heuristic: having at least one recognized degree entry counts as a full match.
    # A more advanced version could weight degree relevance to the job's field.
    return 100.0 if candidate_education and len(candidate_education) > 0 else 40.0


def compute_github_boost(matched_skills, github_verified_skills):
    """
    Rewards candidates whose claimed skills are backed by real GitHub activity.
    This directly supports Module 4 (GitHub Skill Verification) by feeding its
    output into the score, rather than having it sit as a disconnected feature.
    """
    if not github_verified_skills:
        return 0

    verified_skill_names = {v["skill"].lower() for v in github_verified_skills if v.get("confidence", 0) >= 50}
    overlap = set(matched_skills) & verified_skill_names

    if not matched_skills:
        return 0

    boost_ratio = len(overlap) / len(matched_skills)
    return round(boost_ratio * MAX_GITHUB_BOOST, 1)


def generate_explanation(skill_score, exp_score, edu_score, matched, missing, github_boost):
    parts = []

    if skill_score >= 80:
        parts.append(f"strong skill match ({len(matched)} required skills found)")
    elif skill_score >= 40:
        parts.append(f"partial skill match ({len(matched)} of the required skills found)")
    else:
        parts.append("low skill overlap with the job requirements")

    if exp_score >= 100:
        parts.append("experience meets or exceeds the requirement")
    elif exp_score >= 50:
        parts.append("experience is somewhat below the requirement")
    else:
        parts.append("experience is significantly below the requirement")

    if github_boost > 0:
        parts.append(f"GitHub activity verified {round(github_boost / MAX_GITHUB_BOOST * 100)}% of matched skills, adding confidence")

    explanation = "Candidate shows " + "; ".join(parts) + "."
    if missing:
        explanation += f" Missing skills: {', '.join(missing[:5])}."

    return explanation


def compute_match(candidate_skills, candidate_experience_years, candidate_education,
                   github_verified_skills, job_required_skills, job_min_experience_years,
                   resume_text=None, job_description=None):

    skill_score, matched, missing, match_method = compute_skill_match(candidate_skills, job_required_skills)
    experience_score = compute_experience_match(candidate_experience_years, job_min_experience_years)
    education_score = compute_education_match(candidate_education)
    github_boost = compute_github_boost(matched, github_verified_skills or [])

    # Semantic fit: whole-resume vs whole-JD meaning similarity (Module 6).
    # If either text is missing, this component is excluded and its weight is
    # redistributed proportionally so older API calls keep working unchanged.
    semantic_score, semantic_method = (0.0, "none")
    if resume_text and job_description:
        semantic_score, semantic_method = resume_jd_similarity(resume_text, job_description)

    if semantic_method != "none":
        weighted_base = (
            skill_score * SKILL_WEIGHT +
            experience_score * EXPERIENCE_WEIGHT +
            education_score * EDUCATION_WEIGHT +
            semantic_score * SEMANTIC_WEIGHT
        )
    else:
        # Redistribute the semantic weight across the remaining components
        total = SKILL_WEIGHT + EXPERIENCE_WEIGHT + EDUCATION_WEIGHT
        weighted_base = (
            skill_score * (SKILL_WEIGHT / total) +
            experience_score * (EXPERIENCE_WEIGHT / total) +
            education_score * (EDUCATION_WEIGHT / total)
        )

    overall = min(round(weighted_base + github_boost, 1), 100)

    explanation = generate_explanation(skill_score, experience_score, education_score, matched, missing, github_boost)

    breakdown = {
        "skillMatch": skill_score,
        "experienceMatch": experience_score,
        "educationMatch": education_score,
        "githubVerificationBoost": github_boost,
    }
    if semantic_method != "none":
        breakdown["semanticFit"] = semantic_score

    return {
        "overall": overall,
        "breakdown": breakdown,
        "matchedSkills": matched,
        "missingSkills": missing,
        "explanationText": explanation,
        "matchingMethod": match_method,
    }
