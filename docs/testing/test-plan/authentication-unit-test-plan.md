# Authentication API Unit Test Plan

## Overview

This document defines **seventeen backend unit tests** for authentication-related API endpoints implemented in the Flask backend using **pytest**.

These tests validate:

- request input handling
- credential verification logic
- password strength enforcement
- duplicate account detection
- refresh token validation
- protected route authorization behavior
- expired token handling
- logout authentication requirements

Several tests were previously implemented for login and registration endpoints and were re-run as part of regression validation. Additional tests extend coverage across the full authentication workflow to ensure correct API responses for both valid and invalid authentication scenarios.

The tests verify both request field validation and returned JSON response structures from authentication endpoints.

---

## Test Files

Authentication unit tests are implemented in:

```
backend/tests/test_auth.py
backend/tests/test_protected.py
```

---

## Selected Tests

### test_register_ok

**Feature:**  
User registration flow

**Code under test:**  
`POST /api/register` in `backend/app.py`

**Fields used:**  
username, email, password

**Return object checks:**  
Response status **201** confirming successful user creation

---

### test_register_duplicate_email

**Feature:**  
Duplicate email validation during registration

**Code under test:**  
`POST /api/register`

**Fields used:**  
username, email, password

**Return object checks:**  
Response status **409** with JSON error message:

```
email already exists
```

---

### test_register_duplicate_username

**Feature:**  
Duplicate username validation during registration

**Code under test:**  
`POST /api/register`

**Fields used:**  
username, email, password

**Return object checks:**  
Response status **409** with JSON error message:

```
username already exists
```

---

### test_register_requires_uppercase_letter

**Feature:**  
Password strength validation (uppercase requirement)

**Code under test:**  
`POST /api/register`

**Fields used:**  
password missing uppercase letter

**Return object checks:**  
Response status **400** confirming password validation failure

---

### test_register_missing_fields

**Feature:**  
Missing required registration fields validation

**Code under test:**  
`POST /api/register`

**Fields used:**  
empty username, email, password

**Return object checks:**  
Response status **400** confirming required field validation

---

### test_login_ok

**Feature:**  
User login authentication

**Code under test:**  
`POST /api/login`

**Fields used:**  
email, password

**Return object checks:**  
Response status **200** with JSON containing:

```
access_token
```

---

### test_login_wrong_password

**Feature:**  
Login validation with incorrect password

**Code under test:**  
`POST /api/login`

**Fields used:**  
email, incorrect password

**Return object checks:**  
Response status **401** with error message:

```
invalid credentials
```

---

### test_login_missing_fields

**Feature:**  
Login validation with missing input fields

**Code under test:**  
`POST /api/login`

**Fields used:**  
empty email and password

**Return object checks:**  
Response status **400**

---

### test_login_non_existing_user

**Feature:**  
Login attempt with non-existing account

**Code under test:**  
`POST /api/login`

**Fields used:**  
non-existing email

**Return object checks:**  
Response status **401** with error message:

```
invalid credentials
```

---

### test_refresh_requires_token

**Feature:**  
Refresh token request validation

**Code under test:**  
`POST /api/refresh`

**Fields used:**  
missing refresh_token

**Return object checks:**  
Response status **400** with error message:

```
Refresh token required
```

---

### test_refresh_invalid_token

**Feature:**  
Invalid refresh token handling

**Code under test:**  
`POST /api/refresh`

**Fields used:**  
invalid refresh_token

**Return object checks:**  
Response status **401**

---

### test_protected_requires_auth_header

**Feature:**  
Protected route authorization validation

**Code under test:**  
`GET /api/protected`

**Fields used:**  
missing Authorization header

**Return object checks:**  
Response status **401** with error message:

```
missing or invalid auth header
```

---

### test_protected_no_token

**Feature:**  
Protected route access without token

**Code under test:**  
`GET /api/protected`

**Fields used:**  
no token provided

**Return object checks:**  
Response status **401**

---

### test_protected_valid_token

**Feature:**  
Protected route access with valid token

**Code under test:**  
`GET /api/protected`

**Fields used:**  
Authorization Bearer token

**Return object checks:**  
Response status **200**

---

### test_protected_invalid_token

**Feature:**  
Protected route validation with modified token

**Code under test:**  
`GET /api/protected`

**Fields used:**  
tampered JWT token

**Return object checks:**  
Response status **401**

---

### test_protected_expired_token

**Feature:**  
Expired token validation

**Code under test:**  
`GET /api/protected`

**Fields used:**  
expired JWT token

**Return object checks:**  
Response status **401**

---

### test_logout_requires_auth_header

**Feature:**  
Logout authorization validation

**Code under test:**  
`POST /api/logout`

**Fields used:**  
missing Authorization header

**Return object checks:**  
Response status **401** with error message:

```
missing or invalid auth header
```

---

## Testing Strategy & Tools

**Framework:**  
pytest

**Strategy:**  

Authentication API endpoints are tested through HTTP requests using the Flask test client. These tests validate credential verification logic, password strength enforcement, duplicate account detection, refresh token handling, protected route authorization behavior, expired token validation, and logout access requirements.

Previously implemented tests were re-run for regression validation, and additional tests extend coverage across the authentication workflow to ensure consistent API response behavior.

---

## Environment

Flask backend test environment (local development / CI)

---

## Repository Documentation Location

```
docs/testing/authentication-unit-test-plan.md
```