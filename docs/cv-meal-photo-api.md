# Computer vision meal photo API — contract & fallbacks (Task 9.3)

This document defines the **technical agreement** between the **React** client and the **Flask** backend for meal photo analysis (`POST /api/meals/analyze-image`). It matches the **implemented** behavior in the repo (single `meal` object and categorical `confidence`, not multiple `food_items`).

---

## Overview

1. The client sends a **base64-encoded** image (plus optional MIME type) with **JWT auth**.
2. The backend calls the **OpenAI vision** pipeline, maps the model JSON to our meal shape, and returns either a **recognized meal**, an **unrecognized** result (no clear food — still HTTP 200), or an **error** with `error_code`.
3. The frontend applies **confidence rules** (see below) and always lets the user **edit or override** before saving via the existing manual meal form.

**Related code:**

- Backend route: `backend/routes/meals.py` — `analyze_meal_image_route`
- Mapper: `backend/services/meal_vision_mapper.py`
- Frontend upload/analysis: `frontend/src/components/MealPhotoPickerCard.jsx`
- Confidence helper: `frontend/src/utils/cvMealConfidence.js`

**JSON Schema files (machine-readable):** `docs/schemas/`

---

## Authentication

| Header | Value |
|--------|--------|
| `Authorization` | `Bearer <JWT>` (same token as other `/api/meals/*` routes) |

Unauthenticated requests are rejected by existing auth middleware (401).

---

## Request

**`POST /api/meals/analyze-image`**  
**Content-Type:** `application/json`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `image_base64` | string | **Yes** | Raw base64 payload (no `data:image/...;base64,` prefix required; client strips the prefix if present). |
| `mime_type` | string | No | e.g. `image/jpeg`, `image/png`, `image/webp`. Defaults inferred server-side if omitted. |

**Note:** The Jira example used the name `image_data`; the **implemented** contract uses **`image_base64`** to match `MealPhotoPickerCard.jsx`.

---

## Success responses

### A) Meal recognized (`200 OK`)

The model returned identifiable food and macros. Body shape:

| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Human-readable success hint. |
| `unrecognized` | boolean | `false`. |
| `meal` | object | Single meal estimate (not an array of `food_items`). |
| `meal.food_name` | string | |
| `meal.calories` | number | |
| `meal.protein` | number | Grams. |
| `meal.carbs` | number | Grams. |
| `meal.fats` | number | Grams. |
| `portion_description` | string | Best-effort text (may be empty). |
| `confidence` | string | **`low`**, **`medium`**, or **`high`** (model-normalized; not a 0–1 float in v1). |

See `docs/schemas/analyze-image-response-recognized.json`.

### B) No clear meal / non-food (`200 OK`)

The pipeline could not treat the image as a clear meal (model sets `unrecognized`). This is **not** an HTTP error — the client should show a message and steer the user to **manual entry**.

| Field | Type | Description |
|-------|------|-------------|
| `message` | string | e.g. “No clear meal detected…” |
| `error_code` | string | Often `unrecognized`. |
| `unrecognized` | boolean | `true`. |
| `meal` | null | |
| `portion_description` | string | May be empty. |
| `confidence` | string | Typically `low`. |

See `docs/schemas/analyze-image-response-unrecognized.json`.

---

## Confidence threshold logic (frontend)

The product rule references **~70%** confidence. The API currently exposes **categorical** confidence (`low` | `medium` | `high`), not a numeric score.

**Agreed mapping (Task 9.3):**

- **`low`** → treated as **below the effective threshold** → client **does not** pre-fill the manual form from AI values; user is **scrolled to manual entry** with a short notice to type macros themselves.
- **`medium`** and **`high`** → pre-fill the manual form so the user can review/edit before logging.

If we later add a numeric `confidence_score` from the model, the same UI can switch to `confidence_score < 0.70` without changing the overall flow.

Implementation: `isManualEntryOnlyConfidence()` in `frontend/src/utils/cvMealConfidence.js`.

---

## Error response mapping

Errors return JSON with at least `error` (string) and usually `error_code` (string). The frontend maps these to user-visible strings in `MealPhotoPickerCard.jsx` (`handleProcess`).

| HTTP | `error_code` (typical) | Situation | User-facing intent |
|------|-------------------------|-----------|---------------------|
| `400` | `missing_image`, `invalid_image` | Missing/invalid `image_base64` or bad image bytes | Fix image / retake |
| `422` | `parse_error`, etc. | Could not parse model JSON | Retry or manual entry |
| `429` | `rate_limit` | Upstream rate limit | Wait, smaller image |
| `429` | `insufficient_quota` | Billing/quota | Add credits / billing |
| `502` | `upstream_error` | Upstream vision API error | Retry later |
| `503` | `not_configured` | Missing `OPENAI_API_KEY` on server | Contact admin / `.env` |
| `504` | `timeout` | Request timeout | Smaller image |

**Non-food / unrecognized** is usually **`200`** + `unrecognized: true` (see above), not a separate `NON_FOOD_IMAGE` error code.

**Payload too large:** The client validates **~10MB** before upload (`MealPhotoPickerCard`); the backend may still enforce limits separately. There is no dedicated `413` path documented in the current Flask handler — large bodies are avoided client-side first.

---

## Fallback UI design

1. **Low confidence** → no AI prefill; scroll to **Log a Meal** manual section with notice.
2. **“Not what you’re eating?”** → visible when the form was pre-filled from a **medium/high** AI result; clears suggestion and resets the manual form so the user can type from scratch.
3. **Unrecognized / errors** → message on the photo card; user can still scroll to manual entry or food search.

---

## Changelog

- **Task 9.3** — Added this contract, JSON schemas under `docs/schemas/`, confidence helper, and fallback UI on the Food page.
