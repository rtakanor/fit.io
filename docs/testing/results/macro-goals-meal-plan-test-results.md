# Macro Goals, Meal Plan, and Shopping List Test Execution Results

## Overview

Unit tests were run for three backend features I built: the macro goals PUT endpoint, shopping list aggregation logic, and the AI meal plan generation endpoint. All 13 tests passed.

OpenAI calls in the meal plan tests are mocked so no real API key is needed to run them.

---

## Test Execution Command

```bash
JWT_SECRET="change-this-in-production" python -m pytest -v \
  tests/test_macro_goals.py \
  tests/test_shopping_list.py \
  tests/test_meal_plan_endpoint.py \
  --junitxml="../docs/testing/results/johana-macro-mealplan-shoppinglist-pytest-report.xml"
```

---

## Execution Timestamp

`2026-04-24`

---

## Results Summary

```
13 passed, 32 warnings in 4.61s
```

Status by test:

**test_macro_goals.py**

- `tests/test_macro_goals.py::test_save_goals_valid_input` -> PASSED
- `tests/test_macro_goals.py::test_save_goals_returns_all_four_fields` -> PASSED
- `tests/test_macro_goals.py::test_save_goals_requires_auth` -> PASSED
- `tests/test_macro_goals.py::test_save_goals_partial_update_keeps_existing` -> PASSED

**test_shopping_list.py**

- `tests/test_shopping_list.py::test_empty_plan_returns_empty_list` -> PASSED
- `tests/test_shopping_list.py::test_result_items_have_correct_structure` -> PASSED
- `tests/test_shopping_list.py::test_sums_duplicate_ingredients_same_unit` -> PASSED
- `tests/test_shopping_list.py::test_different_units_kept_as_separate_entries` -> PASSED
- `tests/test_shopping_list.py::test_proteins_converted_to_lbs` -> PASSED
- `tests/test_shopping_list.py::test_gram_measured_tomatoes_not_treated_as_whole` -> PASSED

**test_meal_plan_endpoint.py**

- `tests/test_meal_plan_endpoint.py::test_generate_requires_auth` -> PASSED
- `tests/test_meal_plan_endpoint.py::test_generate_returns_201_with_valid_structure` -> PASSED
- `tests/test_meal_plan_endpoint.py::test_generate_returns_500_on_ai_failure` -> PASSED

---

## Report Artifact

JUnit XML report generated at:

```
docs/testing/results/johana-macro-mealplan-shoppinglist-pytest-report.xml
```

---

## Execution Environment

- Framework: `pytest 9.0.3`
- Platform: `macOS-26.3.1-arm64`, Python `3.13.12`
- Backend: Flask app test client with isolated SQLite test DB fixture

---

## Notes

- Warnings observed include:
  - Flask-Limiter in-memory store warning (expected in local tests)
  - `datetime.utcnow()` deprecation warnings
  - JWT key-length warning for short local test secret
- Warnings did not cause any test failures.
