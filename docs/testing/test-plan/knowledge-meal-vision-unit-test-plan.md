# Meal Vision Unit Test Plan

## Overview

This document defines **three backend unit/integration tests** for meal-photo analysis behavior in the Flask backend using **pytest**.

These tests cover:

- mapping OpenAI chat completion payloads into app meal objects
- fallback/default behavior when nutrition fields are omitted
- end-to-end API flow for analyze -> confirm -> persisted meal list

The selected tests validate request fields and returned objects/dicts, as required by the assignment.

---

## Test Files

Selected tests are implemented in:

```
backend/tests/test_meal_vision_mapper.py
backend/tests/test_meal_photo_flow_integration.py
```

---

## Selected Tests

### 1) test_map_openai_chat_response_full

**Feature:**  
Meal vision response mapping for a valid full model payload.

**Code under test:**  
`map_openai_chat_response_to_meal_payload()` in `backend/services/meal_vision_mapper.py`

**Fields used:**  
`choices[].message.content` JSON containing:
`food_name`, `calories`, `protein`, `carbs`, `fats`, `portion_description`, `confidence`, `unrecognized`

**Return object checks:**  
- `err is None`
- mapped body contains `meal`
- `meal["food_name"]` matches expected value (example: `"Oatmeal"`)

---

### 2) test_map_openai_missing_nutrition_fields_default_to_zero

**Feature:**  
Meal vision mapping behavior when nutrition fields are omitted.

**Code under test:**  
`map_openai_chat_response_to_meal_payload()` -> `map_analysis_to_meal_log()` in `backend/services/meal_vision_mapper.py`

**Fields used:**  
Partial model JSON containing:
`food_name`, `portion_description`, `confidence`, `unrecognized` (macros/calories omitted)

**Return object checks:**  
- `err is None`
- `unrecognized` is `False`
- `meal["calories"]`, `meal["protein"]`, `meal["carbs"]`, `meal["fats"]` are all `0.0`

---

### 3) test_meal_photo_flow_analyze_then_create

**Feature:**  
Meal photo API flow: analyze -> confirm/save -> list persisted meal.

**Code under test:**  
- `POST /api/meals/analyze-image`
- `POST /api/meals/`
- `GET /api/meals/`

(in `backend/routes/meals.py`, with OpenAI analyze mocked via `monkeypatch`)

**Fields used:**  
- `Authorization: Bearer <token>`
- analyze payload: `image_base64`, `mime_type`
- create payload: meal JSON returned from analyze

**Return object checks:**  
- analyze returns `200`, `unrecognized == False`, and populated `meal.food_name`
- create returns `201` with saved meal payload
- list returns exactly one meal with matching `food_name` and `calories`

---

## Testing Strategy & Tools

**Framework:**  
`pytest`

**Strategy:**  
Two tests validate service-layer transformation and defaults on return dict/tuple structures.  
One test validates API-level request/response behavior across multiple endpoints in a realistic flow.

---

## Environment

Flask backend test environment (local development / CI).

---

## Repository Documentation Location

```
docs/testing/test-plan/knowledge-meal-vision-unit-test-plan.md
```

