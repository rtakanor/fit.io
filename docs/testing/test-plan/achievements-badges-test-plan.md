# Achievements & Badges Unit Test Plan

## Overview

This document defines **three backend unit/integration tests** for workout badge and achievement behavior in the Flask backend using **pytest**.

These tests cover:

- awarding the `FIRST_WORKOUT` badge when a user logs a first workout
- preventing duplicate awards of the same badge
- verifying the workout creation API returns the correct badge unlock response shape

The selected tests validate request fields and returned objects/dicts, as required by the assignment.

---

## Test Files

Selected tests are implemented in:

- `backend/tests/test_badges_service.py`
- `backend/tests/test_workout_badge_api.py`

---

## Selected Tests

### 1) test_check_and_award_workout_badges_first_workout

**Feature:**  
Workout badge awarding for a user’s first logged workout.

**Code under test:**  
`check_and_award_workout_badges()` in `backend/services/badges.py`

**Fields used:**  
- `user_id`
- seeded badge definition: `FIRST_WORKOUT`
- one persisted workout for the target user

**Return object checks:**  
- returned list contains one badge object
- `badge["code"] == "FIRST_WORKOUT"`
- `badge["name"] == "First Workout"`
- `badge["description"]` matches expected value

---

### 2) test_check_and_award_workout_badges_no_duplicate_award

**Feature:**  
Duplicate badge prevention for workout milestone badges.

**Code under test:**  
`check_and_award_workout_badges()` in `backend/services/badges.py`

**Fields used:**  
- `user_id`
- seeded badge definition: `FIRST_WORKOUT`
- one persisted workout for the target user
- same badge-award function called twice

**Return object checks:**  
- first call returns one badge object for `FIRST_WORKOUT`
- second call returns an empty list
- only one badge award record exists in the database for that user/badge pair

---

### 3) test_create_workout_returns_new_badges_first_workout

**Feature:**  
Workout creation API returns badge unlock data for frontend banner flow.

**Code under test:**  
`POST /api/workouts/` in `backend/routes/workouts.py` using Flask test client

**Fields used:**  
- `Authorization: Bearer <token>`
- workout request payload with valid notes/body
- seeded badge definition: `FIRST_WORKOUT`

**Return object checks:**  
- response returns `201`
- response contains `"message"`
- response contains `"workout"`
- response contains `"xp"`
- response contains `"new_badges"`
- first workout returns `new_badges[0]["code"] == "FIRST_WORKOUT"`

---

## Testing Strategy & Tools

**Framework:**  
`pytest`

**Strategy:**  
Two tests validate service-layer badge-award behavior directly, including first-time unlock logic and duplicate prevention.  
One test validates API-level request/response behavior for the workout creation flow that the frontend badge unlock banner depends on.

---

## Environment

Flask backend test environment (local development / CI).

---

## Repository Documentation Location

`docs/testing/test-plan/achievements-badges-unit-test-plan.md`