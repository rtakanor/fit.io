"""
Maps raw OpenAI Chat Completions API JSON into the app's meal-log shape.

The model is instructed to return a single JSON object in its message content
(possibly wrapped in markdown fences). This module parses that payload and
normalizes types for the MealForm / POST /api/meals/ contract.
"""

from __future__ import annotations

import json
import re
from typing import Any, Dict, Optional, Tuple


def _strip_json_fence(text: str) -> str:
    text = (text or "").strip()
    if not text.startswith("```"):
        return text
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*```\s*$", "", text)
    return text.strip()


def parse_model_json_content(content: str) -> Dict[str, Any]:
    """Parse the assistant message string into a dict (raises ValueError/JSONDecodeError on failure)."""
    cleaned = _strip_json_fence(content)
    return json.loads(cleaned)


def _to_float(v: Any, default: float = 0.0) -> float:
    if v is None:
        return default
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


def to_bool(value: Any, default: bool = False) -> bool:
    """
    Coerce model / JSON-adjacent values to bool.

    Avoids ``bool("false") is True`` — non-empty strings are truthy in Python.
    """
    if isinstance(value, bool):
        return value
    if value is None:
        return default
    if isinstance(value, (int, float)):
        return value != 0
    if isinstance(value, str):
        v = value.strip().lower()
        if v in ("true", "1", "yes", "y"):
            return True
        if v in ("false", "0", "no", "n", ""):
            return False
        return default
    return default


def map_analysis_to_meal_log(parsed: Dict[str, Any]) -> Tuple[Dict[str, Any], Optional[str]]:
    """
    Transform parsed model JSON into API response shape.

    Returns:
        (body_dict, None) on success
        (error_body, error_message) when mapping fails
    """
    if not isinstance(parsed, dict):
        return (
            {
                "unrecognized": True,
                "meal": None,
                "portion_description": "",
                "confidence": "low",
                "error_code": "invalid_response",
            },
            "Model returned an invalid structure.",
        )

    unrecognized = to_bool(parsed.get("unrecognized"))
    food_name = str(parsed.get("food_name") or "").strip()

    if unrecognized or not food_name:
        return {
            "unrecognized": True,
            "meal": None,
            "portion_description": str(parsed.get("portion_description") or "").strip(),
            "confidence": str(parsed.get("confidence") or "low").strip().lower() or "low",
            "error_code": "unrecognized",
        }, None

    meal = {
        "food_name": food_name,
        "calories": _to_float(parsed.get("calories")),
        "protein": _to_float(parsed.get("protein")),
        "carbs": _to_float(parsed.get("carbs")),
        "fats": _to_float(parsed.get("fats")),
    }

    return {
        "unrecognized": False,
        "meal": meal,
        "portion_description": str(parsed.get("portion_description") or "").strip(),
        "confidence": str(parsed.get("confidence") or "medium").strip().lower() or "medium",
        "error_code": None,
    }, None


def map_openai_chat_response_to_meal_payload(openai_json: Dict[str, Any]) -> Tuple[Dict[str, Any], Optional[str]]:
    """
    Given the full JSON body from POST https://api.openai.com/v1/chat/completions,
    extract the assistant text and run map_analysis_to_meal_log.
    """
    try:
        choices = openai_json.get("choices") or []
        if not choices:
            return (
                {
                    "unrecognized": True,
                    "meal": None,
                    "portion_description": "",
                    "confidence": "low",
                    "error_code": "empty_choices",
                },
                "The vision API returned no choices.",
            )
        message = (choices[0] or {}).get("message") or {}
        content = message.get("content")
        if isinstance(content, list):
            parts = []
            for block in content:
                if isinstance(block, dict) and block.get("type") == "text":
                    parts.append(block.get("text") or "")
            content = "".join(parts)
        if not isinstance(content, str) or not content.strip():
            return (
                {
                    "unrecognized": True,
                    "meal": None,
                    "portion_description": "",
                    "confidence": "low",
                    "error_code": "empty_content",
                },
                "The model returned empty content.",
            )
        parsed = parse_model_json_content(content)
        return map_analysis_to_meal_log(parsed)
    except (json.JSONDecodeError, ValueError, KeyError, TypeError) as e:
        return (
            {
                "unrecognized": True,
                "meal": None,
                "portion_description": "",
                "confidence": "low",
                "error_code": "parse_error",
            },
            f"Could not parse model output: {e!s}",
        )
