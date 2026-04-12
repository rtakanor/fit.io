"""
OpenAI vision (chat completions) client for meal photo analysis.

Requires OPENAI_API_KEY in the environment. Optional OPENAI_VISION_MODEL (default gpt-4o-mini).
"""

from __future__ import annotations

import base64
import os
import time
from typing import Any, Dict, Tuple

import requests

OPENAI_CHAT_COMPLETIONS_URL = "https://api.openai.com/v1/chat/completions"
DEFAULT_MODEL = "gpt-4o-mini"
REQUEST_TIMEOUT_SEC = 90
MAX_IMAGE_BYTES = 10 * 1024 * 1024

ALLOWED_MIME_TYPES = frozenset(
    {
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
    }
)

VISION_SYSTEM_PROMPT = """You analyze meal photos for a fitness app. Estimate values for what is \
clearly visible as edible food in the image — use one reasonable combined serving if multiple items \
appear. Respond with ONLY a single JSON object, no other text, with these keys:
- food_name (string, short description of the main meal)
- calories (number, kcal for your estimated portion)
- protein, carbs, fats (numbers, grams)
- portion_description (string, brief, e.g. "one medium plate")
- confidence (string: "low", "medium", or "high")
- unrecognized (boolean, true if there is no identifiable food/meal in the image)

Use realistic approximate nutrition. If the image is blank, non-food, or too unclear, set \
unrecognized to true and use empty string for food_name."""


def get_api_key() -> str:
    return (os.environ.get("OPENAI_API_KEY") or "").strip()


def get_model_name() -> str:
    return (os.environ.get("OPENAI_VISION_MODEL") or DEFAULT_MODEL).strip() or DEFAULT_MODEL


def _openai_error_meta(resp: requests.Response) -> Tuple[str, str]:
    try:
        body = resp.json()
        err = body.get("error") if isinstance(body, dict) else None
        if isinstance(err, dict):
            typ = (err.get("type") or err.get("code") or "").strip().lower()
            msg = (err.get("message") or "").strip()
            return typ, msg
    except (ValueError, TypeError, AttributeError):
        pass
    return "", ""


def _is_insufficient_quota(error_type: str, message: str) -> bool:
    if error_type == "insufficient_quota":
        return True
    m = message.lower()
    return "insufficient_quota" in m or ("billing" in m and "hard limit" in m)


def _retry_after_seconds(resp: requests.Response) -> float:
    ra = resp.headers.get("Retry-After")
    if ra:
        try:
            return float(min(max(float(ra), 1.0), 25.0))
        except ValueError:
            pass
    return 3.0


def decode_base64_image(image_base64: str) -> Tuple[bytes, str]:
    """
    Decode base64 image. Accepts raw base64 or a data URL.
    Returns (bytes, mime_type) with normalized mime_type.
    """
    raw = (image_base64 or "").strip()
    mime = "image/jpeg"

    if raw.startswith("data:"):
        header, _, b64 = raw.partition(",")
        if ";" in header:
            mime_part = header[5:].split(";")[0].strip().lower()
            if mime_part:
                mime = mime_part
        raw = b64
    else:
        mime = "image/jpeg"

    try:
        image_bytes = base64.b64decode(raw, validate=True)
    except Exception as e:
        raise ValueError("Invalid base64 image data.") from e

    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise ValueError(f"Image too large (max {MAX_IMAGE_BYTES // (1024 * 1024)}MB).")

    if mime not in ALLOWED_MIME_TYPES and mime != "image/jpg":
        raise ValueError("Unsupported image type.")

    if mime == "image/jpg":
        mime = "image/jpeg"

    return image_bytes, mime


def analyze_meal_image(image_base64: str, mime_type: str | None = None) -> Dict[str, Any]:
    """
    Call OpenAI vision API. Returns the raw JSON dict from the completions endpoint.

    Raises:
        RuntimeError: missing API key
        ValueError: bad input
        requests.Timeout
        requests.HTTPError: for non-2xx after response.raise_for_status()
    """
    key = get_api_key()
    if not key:
        raise RuntimeError("OPENAI_API_KEY is not configured.")

    raw_b64 = (image_base64 or "").strip()
    if raw_b64.startswith("data:"):
        image_bytes, detected_mime = decode_base64_image(raw_b64)
    else:
        mt = (mime_type or "image/jpeg").strip().lower()
        if mt == "image/jpg":
            mt = "image/jpeg"
        if mt not in ALLOWED_MIME_TYPES:
            raise ValueError("Unsupported image type.")
        try:
            image_bytes = base64.b64decode(raw_b64, validate=True)
        except Exception as e:
            raise ValueError("Invalid base64 image data.") from e
        if len(image_bytes) > MAX_IMAGE_BYTES:
            raise ValueError(f"Image too large (max {MAX_IMAGE_BYTES // (1024 * 1024)}MB).")
        detected_mime = mt

    b64_for_api = base64.b64encode(image_bytes).decode("ascii")
    data_url = f"data:{detected_mime};base64,{b64_for_api}"

    model = get_model_name()
    payload = {
        "model": model,
        "temperature": 0.2,
        "max_tokens": 600,
        "messages": [
            {"role": "system", "content": VISION_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "Analyze this meal photo and return the JSON object as specified.",
                    },
                    {"type": "image_url", "image_url": {"url": data_url}},
                ],
            },
        ],
    }

    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }

    def _post() -> requests.Response:
        return requests.post(
            OPENAI_CHAT_COMPLETIONS_URL,
            headers=headers,
            json=payload,
            timeout=REQUEST_TIMEOUT_SEC,
        )

    resp = _post()
    if resp.status_code == 429:
        typ, msg = _openai_error_meta(resp)
        if _is_insufficient_quota(typ, msg):
            resp.raise_for_status()
        time.sleep(_retry_after_seconds(resp))
        resp = _post()

    if not resp.ok:
        resp.raise_for_status()

    return resp.json()
