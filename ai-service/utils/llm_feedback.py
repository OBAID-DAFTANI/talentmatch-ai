"""
Module 8: LLM-Assisted Resume Feedback

Sends the parsed resume text to a Large Language Model and returns structured,
actionable feedback: strengths, weaknesses, and specific improvement suggestions.

Design decisions (viva-defensible):
- ISOLATED: completely separate from the core matching engine. If no API key is
  configured or the API is down, every other module keeps working — this
  endpoint just reports "not configured". The system does not DEPEND on the LLM.
- STRUCTURED OUTPUT via prompt engineering: the prompt demands strict JSON so
  the frontend can render cards, not a text blob.
- The LLM never affects the match SCORE — scores stay deterministic and
  explainable. The LLM only produces qualitative feedback text.
- PROVIDER-AGNOSTIC: auto-detects Gemini (free tier) or Anthropic (paid) from
  whichever key is present in the environment.

Setup (either provider works — the module auto-detects which key is present):
- FREE:  set GEMINI_API_KEY in ai-service/.env  (https://aistudio.google.com/apikey — no card needed)
- PAID:  set ANTHROPIC_API_KEY in ai-service/.env (console.anthropic.com)
"""

import json
import os
import re

import requests

ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"
ANTHROPIC_MODEL = "claude-sonnet-4-6"

# Tried in order until one responds; the working one is cached for the session.
# flash-lite first: it has the largest free-tier daily quota.
GEMINI_MODELS = [
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.5-flash",
    "gemini-flash-latest",
]
_working_gemini_model = None

FEEDBACK_PROMPT = """You are an expert technical recruiter reviewing a resume.
Analyze the resume text below and respond with ONLY a JSON object (no markdown, no backticks, no preamble) in exactly this shape:

{{
  "overallImpression": "<2-3 sentence honest summary>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": [
    {{"issue": "<what is weak>", "fix": "<specific actionable fix>"}},
    {{"issue": "...", "fix": "..."}},
    {{"issue": "...", "fix": "..."}}
  ],
  "suggestedHeadline": "<a strong one-line professional headline for this candidate>"
}}

Resume text:
---
{resume_text}
---"""


def is_configured():
    return bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("ANTHROPIC_API_KEY"))


def _call_gemini(prompt, api_key):
    # SECURITY: the key goes in the x-goog-api-key HEADER, never in the URL —
    # URLs end up in logs and error messages; headers don't.
    # Model names/quotas vary by key and region, so we walk a fallback chain on
    # 404 (model unavailable) AND 429 (that model's free quota exhausted —
    # lighter models have separate, larger quotas), caching whichever works.
    global _working_gemini_model
    models_to_try = ([_working_gemini_model] if _working_gemini_model else []) + \
        [m for m in GEMINI_MODELS if m != _working_gemini_model]

    last_error = None
    response = None
    for model in models_to_try:
        url = (f"https://generativelanguage.googleapis.com/v1beta/models/"
               f"{model}:generateContent")
        response = requests.post(
            url,
            headers={"content-type": "application/json", "x-goog-api-key": api_key},
            json={"contents": [{"parts": [{"text": prompt}]}]},
            timeout=60,
        )
        if response.status_code in (404, 429, 503):
            # 404: model unavailable on this key/region
            # 429: that model's free quota exhausted
            # 503: that model's servers overloaded right now (temporary)
            last_error = f"model {model} returned HTTP {response.status_code}"
            continue  # try the next model in the chain
        response.raise_for_status()
        data = response.json()
        _working_gemini_model = model
        return data["candidates"][0]["content"]["parts"][0]["text"]

    raise requests.exceptions.HTTPError(
        f"No available Gemini model found ({last_error})", response=response
    )


def _call_anthropic(prompt, api_key):
    response = requests.post(
        ANTHROPIC_API_URL,
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        },
        json={
            "model": ANTHROPIC_MODEL,
            "max_tokens": 1200,
            "messages": [{"role": "user", "content": prompt}],
        },
        timeout=60,
    )
    response.raise_for_status()
    data = response.json()
    return "".join(block.get("text", "") for block in data.get("content", []))


def get_resume_feedback(resume_text):
    """
    Returns (result_dict, error_string). Exactly one of them is None.
    Auto-selects the provider: Gemini (free tier) if GEMINI_API_KEY is set,
    otherwise Anthropic if ANTHROPIC_API_KEY is set.
    """
    gemini_key = os.environ.get("GEMINI_API_KEY")
    anthropic_key = os.environ.get("ANTHROPIC_API_KEY")

    if not gemini_key and not anthropic_key:
        return None, ("LLM feedback is not configured. Set GEMINI_API_KEY (free at "
                      "aistudio.google.com/apikey) or ANTHROPIC_API_KEY in the "
                      "ai-service environment to enable this feature.")

    prompt = FEEDBACK_PROMPT.format(resume_text=resume_text[:8000])

    try:
        if gemini_key:
            text = _call_gemini(prompt, gemini_key)
        else:
            text = _call_anthropic(prompt, anthropic_key)

        # Defensive parse: strip accidental markdown fences before json.loads
        cleaned = re.sub(r"^```(json)?|```$", "", text.strip(), flags=re.MULTILINE).strip()
        feedback = json.loads(cleaned)
        return feedback, None

    except json.JSONDecodeError:
        return None, "The LLM returned an unparseable response. Try again."
    except requests.exceptions.HTTPError as exc:
        status = exc.response.status_code if exc.response is not None else "?"
        if status == 429:
            return None, ("LLM rate limit reached (free tier). The daily quota may be "
                          "used up — try again in a few minutes, or tomorrow.")
        if status == 503:
            return None, ("The LLM servers are overloaded right now (free tier). "
                          "Wait a minute and try again.")
        return None, f"LLM request failed with HTTP {status}. Check the API key and try again."
    except requests.exceptions.RequestException:
        return None, "Could not reach the LLM service. Check your internet connection."
