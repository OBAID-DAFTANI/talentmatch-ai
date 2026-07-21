"""
Module 4: GitHub Skill Verification

Fetches a candidate's public GitHub repositories and derives which skills are
genuinely backed by code, not just claimed on a resume. This directly feeds the
Explainable AI Matching Engine (Module 3) via the githubVerificationBoost field.

Uses the public, unauthenticated GitHub REST API (rate-limited to 60 req/hour per IP,
which is sufficient for a FYP demo). For production use, a personal access token
would raise that limit significantly.
"""

import requests
from .skills_taxonomy import normalize_skill_name

GITHUB_API_BASE = "https://api.github.com"


def fetch_public_repos(username):
    response = requests.get(f"{GITHUB_API_BASE}/users/{username}/repos", params={"per_page": 100})
    if response.status_code != 200:
        raise ValueError(f"Could not fetch GitHub repos for '{username}' (status {response.status_code})")
    return response.json()


def fetch_repo_languages(username, repo_name):
    response = requests.get(f"{GITHUB_API_BASE}/repos/{username}/{repo_name}/languages")
    if response.status_code != 200:
        return {}
    return response.json()


def verify_github_skills(username):
    """
    Returns a list of {skill, confidence, evidenceRepoCount} entries.
    Confidence is derived from: how many repos use the language/tech, and
    (as a proxy for depth) how large that language's byte count is relative to the repo.
    """
    repos = fetch_public_repos(username)
    if not repos:
        return []

    skill_repo_count = {}
    skill_byte_totals = {}

    # Cap to the 15 most recently updated repos to stay within rate limits and keep this fast
    recent_repos = sorted(repos, key=lambda r: r.get("updated_at", ""), reverse=True)[:15]

    for repo in recent_repos:
        repo_name = repo.get("name")
        if repo.get("fork"):
            continue  # forked repos aren't strong evidence of the candidate's own skill

        languages = fetch_repo_languages(username, repo_name)
        for lang, byte_count in languages.items():
            canonical = normalize_skill_name(lang) or normalize_skill_name(lang.lower())
            key = canonical if canonical else lang.lower()

            skill_repo_count[key] = skill_repo_count.get(key, 0) + 1
            skill_byte_totals[key] = skill_byte_totals.get(key, 0) + byte_count

    if not skill_repo_count:
        return []

    max_repo_count = max(skill_repo_count.values())
    verified_skills = []

    for skill, repo_count in skill_repo_count.items():
        # Confidence scales with how many repos use this skill relative to the candidate's most-used skill
        confidence = round((repo_count / max_repo_count) * 100, 1)
        verified_skills.append({
            "skill": skill,
            "confidence": confidence,
            "evidenceRepoCount": repo_count
        })

    return sorted(verified_skills, key=lambda s: s["confidence"], reverse=True)
