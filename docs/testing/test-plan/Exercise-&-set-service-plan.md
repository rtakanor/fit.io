# Exercise & Set Services Unit Test Plan
## Overview

This document defines three backend unit tests for exercise and set-related functionality in the Flask backend using pytest.

These tests cover:

-exercise creation with valid input data
-validation handling when required fields are missing
-set creation logic with numeric validation and response structure verification

The selected tests validate request fields and returned objects/dictionaries, as required by the assignment.

## Test Files

Selected tests are implemented in:

```
backend/tests/test_exercise_service.py
backend/tests/test_set_service.py
```

---

## Selected Tests

## 1) test_create_exercise_success

**Feature:**
Create a new exercise for a workout

**Code under test:**
`create_exercise_service(email, workout_id, data)` in `backend/services/exercise_service.py`

**Fields used:**

email
workout_id
data: { name, tags }

**Return object checks:**

"message": "Exercise created successfully"
"exercise" object exists
exercise["name"] matches input value
exercise["tags"] matches input value

## 2) test_create_exercise_missing_name

**Feature:**
Exercise creation validation for required name field

**Code under test:**
`create_exercise_service(email, workout_id, data)` in `backend/services/exercise_service.py`

**Fields used:**

email
workout_id
data: { name: "" }

**Return object checks:**

"error": "Exercise name is required and cannot be empty"

## 3) test_create_set_valid_input

**Feature:**
Create a new set for an exercise

**Code under test:**
`create_set_service(email, exercise_id, data)` in `backend/services/set_service.py`

**Fields used:**

email
exercise_id
data: { reps, weight }

**Return object checks:**

"message": "Set created successfully"
"set" object exists
set["reps"] matches input value
set["weight"] matches input value

## Testing Strategy & Tools

**Framework:**
pytest

**Strategy:**
These tests validate service-layer logic directly by calling backend service functions.
They ensure correct handling of input validation, authorization checks, and returned response dictionaries.

Two tests focus on exercise creation behavior (success and validation failure), and one test validates set creation including numeric validation and response structure.

## Environment

Flask backend test environment (local development / CI)

## Repository Documentation Location
```
docs/testing/test-plan/exercise-set-unit-test-plan.md
```