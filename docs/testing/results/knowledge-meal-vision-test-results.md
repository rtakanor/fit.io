# Meal Vision Test Execution Results

## Overview

This document records execution evidence for the three selected meal-vision tests defined in:

`docs/testing/test-plan/knowledge-meal-vision-unit-test-plan.md`

Execution was performed with `pytest` and includes a machine-readable JUnit XML report.

---

## Test Execution Command

```powershell
$env:JWT_SECRET="change-this-in-production"; py -m pytest -v `
  backend/tests/test_meal_vision_mapper.py::test_map_openai_chat_response_full `
  backend/tests/test_meal_vision_mapper.py::test_map_openai_missing_nutrition_fields_default_to_zero `
  backend/tests/test_meal_photo_flow_integration.py::test_meal_photo_flow_analyze_then_create `
  --junitxml="docs/testing/results/knowledge-meal-vision-pytest-report.xml"
```

---

## Execution Timestamp

`2026-04-23 14:48:08 -05:00`

---

## Results Summary

Selected test results:

```
3 passed, 7 warnings in 0.94s
```

Status by test:

- `backend/tests/test_meal_vision_mapper.py::test_map_openai_chat_response_full` -> PASSED
- `backend/tests/test_meal_vision_mapper.py::test_map_openai_missing_nutrition_fields_default_to_zero` -> PASSED
- `backend/tests/test_meal_photo_flow_integration.py::test_meal_photo_flow_analyze_then_create` -> PASSED

---

## Report Artifact

JUnit XML report generated at:

`docs/testing/results/knowledge-meal-vision-pytest-report.xml`

This file can be used as objective execution evidence in Bitbucket/CI tooling.

---

## Execution Environment

- Framework: `pytest 9.0.3`
- Platform: `win32`, Python `3.14.3`
- Backend: Flask app test client with isolated test DB fixture

---

## Notes

- Warnings observed include:
  - Flask-Limiter in-memory store warning (expected in local tests)
  - `datetime.utcnow()` deprecation warnings
  - JWT key-length warning for short local test secret
- Warnings did not cause test failures.

