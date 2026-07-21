"""
Module 2: Smart Resume Parser (NLP-based)

Extracts raw text from an uploaded resume (PDF or DOCX), then identifies:
- Skills (matched against our skills taxonomy)
- Years of experience (regex-based heuristic on date ranges)
- Education entries (degree, institution, graduation year — simple pattern matching)

This uses rule-based NLP: text extraction + a curated skills taxonomy + regex pattern
matching for experience/education. Pure ML resume parsing needs large labeled datasets
to be reliable, so this rule-based approach is both realistic for a FYP scope and fully
explainable, which matters for the Explainable AI module downstream.
"""

import re
import io
import pdfplumber
from docx import Document

from .skills_taxonomy import SKILLS_TAXONOMY, normalize_skill_name


def extract_text_from_pdf(file_bytes):
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text


def extract_text_from_docx(file_bytes):
    doc = Document(io.BytesIO(file_bytes))
    return "\n".join([para.text for para in doc.paragraphs])


def extract_raw_text(file_bytes, filename):
    if filename.lower().endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)
    elif filename.lower().endswith(".docx"):
        return extract_text_from_docx(file_bytes)
    else:
        raise ValueError("Unsupported file type. Please upload a PDF or DOCX resume.")


def extract_skills(raw_text):
    """Scans resume text for any known skill (or its aliases) from the taxonomy."""
    text_lower = raw_text.lower()
    found_skills = set()

    for canonical, data in SKILLS_TAXONOMY.items():
        candidates = [canonical] + data["aliases"]
        for candidate in candidates:
            # word-boundary match so "java" doesn't match inside "javascript"
            pattern = r"(?<![a-zA-Z0-9+#.])" + re.escape(candidate) + r"(?![a-zA-Z0-9+#])"
            if re.search(pattern, text_lower):
                found_skills.add(canonical)
                break

    return sorted(found_skills)


def extract_experience_years(raw_text):
    """
    Heuristic: finds year ranges like '2021 - 2024' or '2021-present' in the text
    and sums up the durations. This is a reasonable estimate, not a precise HR-grade
    calculation — good enough to feed into the matching engine's scoring.
    """
    year_range_pattern = r"(19|20)\d{2}\s*[-–to]+\s*((19|20)\d{2}|present|current)"
    matches = re.findall(r"((?:19|20)\d{2})\s*[-–]{1,3}\s*((?:19|20)\d{2}|present|current)", raw_text.lower())

    total_years = 0
    current_year = 2026

    for start, end in matches:
        start_year = int(start)
        end_year = current_year if end in ("present", "current") else int(end)
        if end_year >= start_year:
            total_years += (end_year - start_year)

    return total_years


def extract_education(raw_text):
    """
    Simple pattern-based extraction of degree mentions and graduation years.
    Looks for common degree keywords near a 4-digit year.
    """
    degree_keywords = ["bachelor", "bs", "bsc", "b.sc", "master", "ms", "msc", "m.sc", "phd", "associate"]
    lines = raw_text.split("\n")
    education_entries = []

    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in degree_keywords):
            year_match = re.search(r"(19|20)\d{2}", line)
            education_entries.append({
                "degree": line.strip()[:120],
                "institution": None,  # left for manual candidate confirmation in the UI
                "cgpa": None,
                "graduationYear": int(year_match.group()) if year_match else None
            })

    return education_entries


def parse_resume(file_bytes, filename):
    """Main entry point: returns a structured profile dict ready to store in MongoDB."""
    raw_text = extract_raw_text(file_bytes, filename)

    return {
        "skills": extract_skills(raw_text),
        "experienceYears": extract_experience_years(raw_text),
        "education": extract_education(raw_text),
        "rawText": raw_text
    }
