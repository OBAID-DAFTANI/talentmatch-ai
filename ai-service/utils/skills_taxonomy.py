"""
Reference skills taxonomy for TalentMatch AI.
Used by: resume_parser (to detect skills in text), matching_engine (for scoring),
and skill_gap (to recommend learning resources).

Keeping this as a simple, editable Python dict makes it easy for the team to extend
without touching the parsing/matching logic itself.
"""

SKILLS_TAXONOMY = {
    "react": {"aliases": ["react.js", "reactjs", "react js"], "category": "frontend"},
    "javascript": {"aliases": ["js", "es6", "ecmascript"], "category": "language"},
    "typescript": {"aliases": ["ts"], "category": "language"},
    "node.js": {"aliases": ["node", "nodejs", "node js"], "category": "backend"},
    "express.js": {"aliases": ["express", "expressjs"], "category": "backend"},
    "mongodb": {"aliases": ["mongo"], "category": "database"},
    "mysql": {"aliases": [], "category": "database"},
    "postgresql": {"aliases": ["postgres"], "category": "database"},
    "python": {"aliases": [], "category": "language"},
    "java": {"aliases": [], "category": "language"},
    "html": {"aliases": ["html5"], "category": "frontend"},
    "css": {"aliases": ["css3"], "category": "frontend"},
    "tailwind css": {"aliases": ["tailwind"], "category": "frontend"},
    "git": {"aliases": ["github", "version control"], "category": "tool"},
    "docker": {"aliases": [], "category": "devops"},
    "kubernetes": {"aliases": ["k8s"], "category": "devops"},
    "aws": {"aliases": ["amazon web services"], "category": "cloud"},
    "rest api": {"aliases": ["restful api", "rest apis"], "category": "backend"},
    "graphql": {"aliases": [], "category": "backend"},
    "socket.io": {"aliases": ["socketio", "websockets"], "category": "backend"},
    "redux": {"aliases": [], "category": "frontend"},
    "next.js": {"aliases": ["nextjs"], "category": "frontend"},
    "django": {"aliases": [], "category": "backend"},
    "flask": {"aliases": [], "category": "backend"},
    "fastapi": {"aliases": [], "category": "backend"},
    "machine learning": {"aliases": ["ml"], "category": "ai"},
    "tensorflow": {"aliases": [], "category": "ai"},
    "pytorch": {"aliases": [], "category": "ai"},
    "pandas": {"aliases": [], "category": "ai"},
    "numpy": {"aliases": [], "category": "ai"},
    "c++": {"aliases": ["cpp"], "category": "language"},
    "c#": {"aliases": ["csharp"], "category": "language"},
}

# Suggested free/low-cost learning resources per skill for the Skill-Gap Roadmap module.
# Kept Pakistan-accessible: free platforms and well-known local/regional bootcamps.
LEARNING_RESOURCES = {
    "react": ["freeCodeCamp: React course", "Official React docs (react.dev)"],
    "node.js": ["freeCodeCamp: Back End Development", "Node.js official guides"],
    "mongodb": ["MongoDB University (free courses)"],
    "docker": ["Docker official 'Get Started' guide", "freeCodeCamp Docker course"],
    "aws": ["AWS Cloud Practitioner Essentials (free)"],
    "typescript": ["TypeScript official handbook"],
    "graphql": ["howtographql.com (free)"],
    "machine learning": ["Andrew Ng's Machine Learning Specialization (Coursera)"],
}


def normalize_skill_name(raw_text):
    """Maps a raw detected string to its canonical taxonomy key, if it matches an alias."""
    raw_lower = raw_text.strip().lower()
    for canonical, data in SKILLS_TAXONOMY.items():
        if raw_lower == canonical or raw_lower in data["aliases"]:
            return canonical
    return None
