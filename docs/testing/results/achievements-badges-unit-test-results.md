# Achievements & Badges Unit Test Results

## Overview

This document records the execution results for the 3 selected unit/integration tests for workout badge and achievement functionality.

## Executed Tests

- `test_check_and_award_workout_badges_first_workout`
- `test_check_and_award_workout_badges_no_duplicate_award`
- `test_create_workout_returns_new_badges_first_workout`

## Framework

`pytest`

## Execution Command

```bash
pytest tests/test_badges_service.py tests/test_workout_badge_api.py -v

Pytest Output
=================================== test session starts ===================================
platform darwin -- Python 3.13.7, pytest-9.0.3, pluggy-1.6.0 -- /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/.venv/bin/python
cachedir: .pytest_cache
rootdir: /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend
collected 3 items                                                                         

tests/test_badges_service.py::test_check_and_award_workout_badges_first_workout PASSED [ 33%]
tests/test_badges_service.py::test_check_and_award_workout_badges_no_duplicate_award PASSED [ 66%]
tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout PASSED [100%]

==================================== warnings summary =====================================
.venv/lib/python3.13/site-packages/flask_limiter/_extension.py:364
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/.venv/lib/python3.13/site-packages/flask_limiter/_extension.py:364: UserWarning: Using the in-memory storage for tracking rate limits as no storage was explicitly specified. This is not recommended for production use. See: https://flask-limiter.readthedocs.io#configuring-a-storage-backend for documentation about configuring the storage backend.
    warnings.warn(

tests/test_badges_service.py::test_check_and_award_workout_badges_first_workout
tests/test_badges_service.py::test_check_and_award_workout_badges_first_workout
tests/test_badges_service.py::test_check_and_award_workout_badges_no_duplicate_award
tests/test_badges_service.py::test_check_and_award_workout_badges_no_duplicate_award
tests/test_badges_service.py::test_check_and_award_workout_badges_no_duplicate_award
tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/.venv/lib/python3.13/site-packages/sqlalchemy/sql/schema.py:3624: DeprecationWarning: datetime.datetime.utcnow() is deprecated and scheduled for removal in a future version. Use timezone-aware objects to represent datetimes in UTC: datetime.datetime.now(datetime.UTC).
    return util.wrap_callable(lambda ctx: fn(), fn)  # type: ignore

tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/tests/test_workout_badge_api.py:40: DeprecationWarning: datetime.datetime.utcnow() is deprecated and scheduled for removal in a future version. Use timezone-aware objects to represent datetimes in UTC: datetime.datetime.now(datetime.UTC).
    "iat": datetime.utcnow(),

tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/tests/test_workout_badge_api.py:41: DeprecationWarning: datetime.datetime.utcnow() is deprecated and scheduled for removal in a future version. Use timezone-aware objects to represent datetimes in UTC: datetime.datetime.now(datetime.UTC).
    "exp": datetime.utcnow() + timedelta(minutes=60)

tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/.venv/lib/python3.13/site-packages/jwt/api_jwt.py:147: InsecureKeyLengthWarning: The HMAC key is 14 bytes long, which is below the minimum recommended length of 32 bytes for SHA256. See RFC 7518 Section 3.2.
    return self._jws.encode(

tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/.venv/lib/python3.13/site-packages/jwt/api_jwt.py:365: InsecureKeyLengthWarning: The HMAC key is 14 bytes long, which is below the minimum recommended length of 32 bytes for SHA256. See RFC 7518 Section 3.2.
    decoded = self.decode_complete(

tests/test_workout_badge_api.py::test_create_workout_returns_new_badges_first_workout
  /Users/juliangomez/Desktop/CS 3398 Project/fitness-pro/backend/services/workout_service.py:56: DeprecationWarning: datetime.datetime.utcnow() is deprecated and scheduled for removal in a future version. Use timezone-aware objects to represent datetimes in UTC: datetime.datetime.now(datetime.UTC).
    start_time=datetime.utcnow()

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
============================= 3 passed, 13 warnings in 0.41s ==============================

Result Summary
* Verified FIRST_WORKOUT is awarded when a user  logs the first workout
* Verified duplicate badge awards are prevented
* Verified POST /api/workouts/ returns new_badges in the response for the first workout
* All 3 selected tests passed successfully