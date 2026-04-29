# Fit.io

A fitness tracking platform that uses **Computer Vision** to make meal logging effortless. Snap a photo of your meal and get instant macronutrient results. Track workouts, receive personalized AI-generated fitness plans, and stay motivated with gamification mechanics.

## Table of Contents

- [General Information](#general-information)
- [Technologies Used](#technologies-used)
- [Deployment (live demo)](#deployment-live-demo)
- [API documentation (CV meal photo)](#api-documentation-cv-meal-photo)
- [Features](#features)
- [Project Status](#project-status)

## Deployment (live demo)

The backend is deployed on **Render**. A **frontend** host (e.g. Vercel) can be added later; until then, run the UI locally and point it at the live API (see `frontend/.env.example`).

### Live URLs (backend)

- **Backend (Render):** https://fitness-pro-zypc.onrender.com  
  - Health check: https://fitness-pro-zypc.onrender.com/api/status  

### Deploy branch (Render)

The live backend on Render is built from the **Git branch configured in the Render service settings**. Right now that branch is **`SCRUM-103-configure-backend-deployment-o`** (the name in Bitbucket and in Render must match exactly).

Until **Sprint 3 ends**, we are using this branch to create and stabilize the hosted backend without tying production deploys to `main` while teammates are still landing changes there.

**After Sprint 3:** we plan to switch Render (and the frontend host, when added) to deploy from **`main`** for a single stable release line.

### Environment variables (Render backend)

**Never commit real secrets.** Set values in the Render dashboard (or use local `.env` files that stay untracked).

| Where | Variable | Purpose |
|--------|-----------|--------|
| Render (backend web service) | `DATABASE_URL` | PostgreSQL connection string (Render Postgres external URL) |
| Render (backend) | `OPENAI_API_KEY` | Meal photo analysis (`/api/meals/analyze-image`) |
| Render (backend) | `OPENAI_VISION_MODEL` | Optional; defaults in code if unset |
| Render (backend) | `USDA_FDC_API_KEY` | Food search / USDA FoodData Central |
| Render (backend) | `GOOGLE_CLIENT_ID` | Google OAuth login |

When you deploy the frontend later, set **`VITE_API_URL`** to this backend base URL (no trailing slash). See `frontend/.env.example`.

Local examples: `frontend/.env.example`, `backend/.env.example`.

### Render Blueprint (optional)

This repo includes [`render.yaml`](render.yaml) at the repository root so Render can apply a consistent **root directory** (`backend`), **build command**, and **start command** (`gunicorn` bound to `0.0.0.0:$PORT`).  
Secrets like `DATABASE_URL` should still be set in the Render dashboard (`sync: false` in the blueprint).

## API documentation (CV meal photo)

Task 9.3 contract: request/response JSON shapes, error codes, confidence fallback rules, and UI behavior are documented in [docs/cv-meal-photo-api.md](docs/cv-meal-photo-api.md) (with JSON schemas under [docs/schemas/](docs/schemas/)).

## General Information

![Fit.io Logo](images/fitio-logo.png)

### Project Vision

#### Who are we?

**Team Wookies** - a collaborative team working on our semester-long project for Texas State University's Software Engineering course (CS 3398). Our team consists of:

- Pace DeLeon
- Julian Gomez
- Knowledge Neupane
- Johana Rivera Joachin
- Rodrigo Takano Romero

#### What are we creating?

**Fit.io** is a comprehensive fitness platform that serves as your one-stop shop for health and wellness. We're building:

- **CV-powered meal tracking** - Snap a photo, get instant macros (no manual entry)
- **AI-generated workout and meal plans** - Personalized to your goals
- **Gamified progress tracking** - Streaks, XP, levels, and achievements to keep you motivated
- **Social features** - Friends, leaderboards, and fitness content discovery

#### Who is this for?

We're targeting three key audiences:

- **Busy individuals** who don't have time for manual calorie counting
- **Fitness beginners** overwhelmed by where to start their journey
- **Anyone seeking a fresh approach** to habit tracking and nutrition management

#### Why are we doing this?

Our goal is to **lower the barrier to entry for health and wellness**. Traditional fitness tracking is tedious (manual logging) and overwhelming (decision fatigue around workouts and meals). By combining computer vision automation, AI personalization, and game mechanics, we aim to make fitness tracking feel effortless and engaging, ultimately helping users build lasting healthy habits.

## Technologies Used

- **Python**
- **Python Flask**
- **React**
- **Firebase**
- **CSS3**
- **Clarifai Food Model API**
- **Bitbucket**
- **Jira**

## Features

**Sprint 1 - Foundation Features:**

### 1. User Authentication

- Users can register and log in
- Secure JWT-based session management
- Used by: All users to access personalized data

### 2. Workout Tracker

- Users can log workouts with exercises, sets, reps, and weight
- View workout history with date filters
- Edit and delete previous workout entries
- Used by: Anyone tracking strength training or exercise routines

### 3. Calorie Tracker (Manual Entry)

- Users can log meals with food name, calories, and macronutrients (protein, carbs, fat)
- View daily nutrition totals and macro breakdown
- Track meal history over time
- Used by: Users monitoring their nutrition and calorie intake

### 4. Streak System

- Users earn points for logging workouts and meals
- Consecutive day streaks are tracked automatically
- Visual streak counter displayed on dashboard
- Used by: All users for motivation and habit building

**Sprint 2  - Enhanced Gamification & Polish:**

### 5. XP & Leveling System

- Users gain experience points for logging workouts and meals
- Level progression system with configurable XP thresholds (e.g., Level 1 = 0 XP, Level 2 = 100 XP)
- Visual progress bar and level-up notifications on dashboard
- XP history log showing what activities earned points
- Used by: All users seeking progression-based motivation

### 6. Achievement/Badge System

- Badge definitions table created with 5 initial badges across workout and streak categories (e.g., "First Workout,"
  "7-Day Streak," "25 Workouts")
- Badge awarding logic built per category — badges auto-awarded when milestone conditions are met on workout log or
  streak update
- Each badge awarded only once per user, enforced by a unique database constraint
- API endpoint (`GET /api/badges/`) returns all earned badges with name, description, and timestamp
- Used by: Users motivated by collecting achievements

### 7. Workout Template Library

- Pre-built workout routines filtered by body part (Push, Pull, Legs) with difficulty and duration details
- Users can customize a template without modifying the original library
- Quick-start workouts directly from saved or library templates
- Used by: Users wanting structured workout plans

### 8. Food/Meal Database

- Searchable food database integrated with a free nutrition API
- Serving size selector with adjusted macro calculations
- Food categories and filters for quick lookup
- Error handling with manual entry fallback if the API is down
- Recent/frequent foods tracking for quick re-logging
- Used by: Users wanting faster, more accurate meal logging

### 11. UI/UX Polish & Visual Redesign

- Consistent color scheme, typography, and CSS variables applied across all pages
- Restyled dashboard cards, stat layouts, and navigation
- Polished forms (login, meal logging, workout tracking) with validation feedback
- Responsive layout fixes for mobile and desktop with loading states and transitions
- Used by: All users for an improved, professional experience

**Sprint 3 - AI & Advanced Features:**

### 9. Computer Vision - Photo Meal Logging

- Users upload photos of meals for automatic calorie estimation
- AI analyzes food items and portions in images
- Saves meal photos alongside nutrition data
- Used by: Users preferring visual meal tracking

### 10. AI Meal Plan Generator

- Personalized meal plans based on calorie and macro goals
- Weekly meal suggestions with variety
- Shopping list generation from meal plans
- Used by: Users wanting structured nutrition guidance

### 12. Database Migration (SQLite → PostgreSQL)
- Set up and configure PostgreSQL 
- Update SQLAlchemy connection and environment variables 
- Run migrations and migrate existing data 
- Test all API endpoints with PostgreSQL 

### 13. Achievement / Badge System (Frontend)
- Create badge notification UI (toast/popup) 
- Build “Achievements” page (earned + locked badges) 
- Display badge details (icon, name, description, requirements) 
- Ensure real-time updates when badges are earned 

### 14. Testing & Bug Fixes
- Add tests for key features 
- Fix bugs and improve UI/UX and performance

## Sprint 1 Review

### Contributions - Sprint 1

**Johana**: "Added features that let users create their own meals, track their streaks and points, and navigate the site more easily." 

  - `Jira Task 3.3: Build Meal Entry Form UI` 
    - [SCRUM-20](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-20), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-20-task-3.3-build-meal-entry-form-) 
  - `Jira Task 3.5b: Add visual indicators and meal list to dashboard` 
    - [SCRUM-28](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-28), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-28-task-3.5b-add-visual-indicators) 
  - `Jira Task 4.1: Design streak/points data model` 
    - [SCRUM-24](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-24), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-24-task-4.1-design-streak-points-data-model) 
  - `Jira Task 4.2: Implement streak calculation logic (consecutive days)` 
    - [SCRUM-25](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-25), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-25-task-4.2-implement-streak-calculation) 
  - `Jira Task 4.3: Display current streak and total points on dashboard` 
    - [SCRUM-26](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-26),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-26-task-4.3-display-current-streak) 
<br />

**Pace**: "Worked in the backend creating the data base with SQLite. This involved creating the workout data models, API endpoints, and the meal logging API endpoints. I also worked in front end to create a workout react form." 

  - `Jira Task 2.1: Design workout data model (exercise, sets, reps, weight, date)` 
    - [SCRUM-12](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-12), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-12-task-2.1-design-workout-data-mo) 
  - `Jira Task 2.2: Create workout logging API endpoints` 
    - [SCRUM-13](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-13), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-13-task-2.2-create-workout-logging) 
  - `Jira Task 2.3: Build workout entry form UI` 
    - [SCRUM-14](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-14), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-14-task-2.3-build-workout-entry-form) 
  - `Jira Task 3.2: Create meal logging API endpoints (POST, GET)` 
    - [SCRUM-19](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-19), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-19-task-3.2-create-meal-logging-ap) 
<br />

**Knowledge**: "Set up the project foundation with Flask and React, built the post-login dashboard shell with sidebar navigation, designed the meal data model, and created the nutrition dashboard UI."

  - `Jira Task 1.1: Initialize Flask+React Project Structure` 
    - [SCRUM-6](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-6), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/76bc261c815e2cd9e6277636b4214cbf34e4b018) 
  - `Jira Task 1.6: Develop Post-Login Dashboard Shell and Sidebar Navigation` 
    - [SCRUM-35](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-35), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-35-task-1.6-develop-post-login-das) 
  - `Jira Task 3.5a: Build Nutrition Dashboard (UI)` 
    - [SCRUM-22](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-22), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-22-task-3.5a-build-nutrition-dashb) 
  - `Jira Task 3.1: Design Meal Data Model (food, calories, protein, carbs, fat, date)` 
    - [SCRUM-18](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-18), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-18-task-3.1-design-meal-data-model) 
<br />

**Julian**: "Implemented workout history features (view + filters + edit/delete) and added a daily nutrition totals endpoint."

  - `Jira Task 2.4a: Build workout history view`
    - [SCRUM-15](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-15),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-15-task-2.4a-build-workout-history)

  - `Jira Task 2.4b: Add filtering functionality to workout history`
    - [SCRUM-27](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-27),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-27-task-2.4b-add-filtering-functio)

  - `Jira Task 2.5: Add edit/delete workout functionality`
    - [SCRUM-16](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-16),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-16-task-2.5-add-edit-delete-workout-functionality)

  - `Jira Task 3.4: Calculate daily totals endpoint (macros, calories)`
    - [SCRUM-21](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-21),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-21-task-3.4-calculate-daily-totals)
<br />

**Rodrigo**: "Built the user authentication system including registration, login with JWT, the login/register UI, authentication testing, and persistent database implementation."

  - `Jira Task 1.2: Implement User Registration` 
    - [SCRUM-7](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-7), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-7-task-1.2-implement-user-registra) 
  - `Jira Task 1.3: Implement Login with JWT` 
    - [SCRUM-8](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-8), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-8-task-1.3-implement-login-with-jw) 
  - `Jira Task 1.4: Create Login/Register UI` 
    - [SCRUM-9](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-9), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-9-task-1.4-create-login-register-UI) 
  - `Jira Task 1.5: Implement Authentication Testing` 
    - [SCRUM-10](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-10), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-10-task-1.5-implement-authentication-testings) 
  - `Jira Task 1.5.1: Implement Authentication` 
    - [SCRUM-37](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-37), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-37-task-1.5.1-implement-authentica) 
  - `Jira Task 1.5.2: Implement Persistent Database` 
    - [SCRUM-38](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-38), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-38-1.5.2-implement-persistent-dataBase) 
<br />

### Burn-Up

![Sprint 1 Burn-Up Chart](images/Sprint1-BurnUp-Chart.png)

### Next Steps - Sprint 2

**Knowledge:**

- Integrate the free nutrition API and build the food search endpoint
- Build serving size selector with adjusted macro calculations
- Add food categories/filters and recent/frequent foods tracking

**Johana:**

- Create the XP database model and build the endpoint to award XP on workout/meal logs
- Implement level thresholds config and level-up detection logic
- Build the API endpoint to fetch user's current XP, level, and progress

**Rodrigo:**

- Define and apply a global color scheme, fonts, and CSS variables across all pages
- Restyle dashboard cards, stat layouts, and navigation
- Style all forms with validation feedback and fix responsive layout issues

**Pace:**

- Create the workout templates table and seed with initial template data
- Build API endpoints for browsing, filtering, and customizing templates
- Build the endpoint to start a workout directly from a template

**Julian:**

- Create badge definitions and badge awards tables with initial badge data
- Build backend logic to check and award badges on user action triggers
- Build badge unlock notification logic and the endpoint to fetch earned badges

## Sprint 2 Review

### Contributions - Sprint 2

**Johana**: "Added an XP and leveling system that rewards user activities with real-time progress updates and level-up feedback, and moved meal state management out of App.jsx to a persistent layer for improved data reliability and cleaner architecture." 

  - `Jira Task 3.6: Refactor meal state management and connect meal CRUD to backend API` 
    - [SCRUM-62](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-62), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-62-task-3.6-refactor-meal-state-ma) 
  - `Jira Task 5.1: Create XP database model (user_xp table, xp_history table)` 
    - [SCRUM-53](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-53), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-53-task-5.1-create-xp-database-model) 
  - `Jira Task 5.2: Build backend API endpoint to award XP on workout/meal log` 
    - [SCRUM-54](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-54), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-54-task-5.2-build-backend-api-endp) 
  - `Jira Task 5.3: Create API endpoint to fetch user's current XP, level, and progress` 
    - [SCRUM-55](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-55), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-55-task-5.3-create-api-endpoint-to) 
  - `Jira Task 5.4: Build level thresholds config and level-up detection logic` 
    - [SCRUM-56](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-56),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-56-task-5.4-build-level-thresholds) 
<br />

**Pace**: "Added workout templates page that is seeded with 6 workout templates we created. I added the API endpoints to be able to start a workout, copy,customize a template, and browse/filter the templates. I then also created a frontend react form so the user can click the workout templates tab, see the templates and their own templates. Also added a landing page when pressing start a workout." 

  - `Jira Task 7.1: Create workout templates table and seed with initial template data` 
    - [SCRUM-45](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-45), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-45-task-7.1-create-workout-template) 
  - `Jira Task 7.2: Build API endpoints for browsing and filtering templates` 
    - [SCRUM-46](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-46), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-46-task-7.2-build-api-endpoints-for-browsing-and-filtering-templates) 
  - `Jira Task 7.3: build API Endpoints to copy/customize a Template for a User` 
    - [SCRUM-47](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-47), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-47-task-7.3-build-api-endpoints-to) 
  - `Jira Task 7.4: Build API Endpoints to Start a workout from a Template` 
    - [SCRUM-48](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-48), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-48-task-7.4-build-api-endpoints-to) 
  - `Jira Task 7.5: Create a react form for the workout templates` 
    - [SCRUM-63](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-63), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-63-task-7.5-create-a-react-form-form-for-the-workout-templates) 
<br />

**Knowledge**: "Built the end-to-end Food Search + Meal Tracking enhancements for Sprint 2: integrated a free nutrition search API (later upgraded to USDA FoodData Central), added robust downtime fallback to manual entry, implemented food categories/filters, added serving size scaling for macros, and built recent/frequent foods tracking + UI for one-click re-logging."

  - `Jira Task 8.1: Integrate free nutrition API and build search endpoint` 
    - [SCRUM-39](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-39),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-39-task-8.1-integrate-free-nutriti)
  - `Jira Task 8.2: Build error handling for API downtime with manual entry fallback` 
    - [SCRUM-41](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-41),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-41-task-8.2-build-error-handling-for-API-downtime-with-manual-entry-fallback)
  - `Jira Task 8.3: Create food categories/filters backend logic` 
    - [SCRUM-42](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-42),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-42-task-8.3-create-food-categories)
  - `Jira Task 8.4: Build serving size selector and macro display logic` 
    - [SCRUM-43](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-43),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-43-task-8.4-build-serving-size-sel)
  - `Jira Task 8.5: Build recent/frequent foods tracking and endpoint` 
    - [SCRUM-44](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-44),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-44-task-8.5-build-recent--frequent)
<br />

**Julian**: "Implemented the backend achievement badge system (tables + auto-awarding triggers), added an endpoint to fetch earned badges, and standardized new_badges as the notification payload for badge unlocks."

  - `Jira Task 6.1: Create Badge Definitions and Badge Awards Tables`
    - [SCRUM-57](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-57),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-57-task-6.1-create-badge-definitio)

  - `Jira Task 6.2: Build Backend Logic to Check and Award badges on Triggers`
    - [SCRUM-58](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-58),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-58-task-6.2-build-backend-logic-to)

  - `Jira Task 6.3: Create API endpoints to fetch User's earned badges`
    - [SCRUM-59](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-59),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-59-task-6.3-create-api-endpoints-t)

  - `Jira Task 6.4: Build Badge Unlock Notification Logic in Backend`
    - [SCRUM-60](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-60),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-60-task-6.4-build-badge-unlock-not)
<br />

**Rodrigo**: "Worked on UI/UX improvements across the app during Sprint 2. Applied a global color scheme, fonts, and CSS variables to make the design consistent, restyled dashboard cards and navigation, improved validation feedback on login, meal logging, and workout forms, fixed responsive layout issues, added loading states/transitions, and implemented a Delete Account option that removes user data from the database"

  - `Jira Task 11.1: Define and apply global color scheme, fonts, and CSS variables` 
    - [SCRUM-49](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-49), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/branch/SCRUM-49-task-11.1-define-and-apply-CSSDesign) 
  - `Jira Task 11.2: Restyle dashboard cards, stat layouts, and navigation ` 
    - [SCRUM-50](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-50), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/branch/SCRUM-50-task-11.2-restyle-dashboard-and-components) 
  - `Jira Task 11.3: Style all forms (login, meal logging, workout tracking) with validation feedback ` 
    - [SCRUM-51](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-51), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/branch/SCRUM-51-task-11.3-style-all-forms-login) 
  - `Jira Task 11.4: Fix responsive layout issues and add loading states/transitions ` 
    - [SCRUM-52](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-52), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/branch/SCRUM-52-task-11.4-fix-responsive-layout) 
  - `Jira Task 11.5: Add "Delete Account" option in Dashboard settings and deleting actual info in DB` 
    - [SCRUM-61](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-61), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/branch/SCRUM-61-task-11.5-add-delete-account) 
<br />

### Burn-Up

![Sprint 2 Burn-Up Chart](images/Sprint2-BurnUp-Chart.png)

### Next Steps - Sprint 3

**Johana:** 

- Integrate the AI API and build the backend endpoint to generate personalized meal plans from user macro goals
- Design the meal plan data model and build the shopping list generation logic                                        
- Build the React UI to request, display, and browse AI-generated weekly meal plans with a shopping list view 

**Rodrigo:** 

- Integrate the API for user login and registration for higher security and better user experience.
- Improve UI design to create a more polished, professional interface and enhance overall user experience and reliability.                                     
- Add login and registration UI enhancements, including email authentication and automatic redirection to the login page after successful registration.




**Knowledge:**

- Support computer-vision meal logging on the frontend (upload flow, tie results into existing meal logging APIs, and align fields with what the CV service returns).
- Document an API contract and demo checklist for food search and meal logging (endpoints, auth headers, example payloads, and nutrition API fallback behavior) so the team can test and integrate consistently.
- Group reusable frontend styles under a clear folder layout (e.g. shared `styles` or components pattern) to match course repo expectations and reduce duplicate UI code before Sprint 3 UI work lands.

**Pace:**

- Validate and adjust workout-template and workout-start/copy APIs for the SQLite → PostgreSQL migration (connection string, migrations, smoke tests on browse/filter/customize flows).
- Expand or refine the template library and landing flow as new Sprint 3 features land (e.g. tie-ins to planned activity/workout UX) so quick-start workouts stay consistent with the rest of the app.
- Add targeted backend tests or manual test notes for template CRUD and “start from template” paths to cut regressions during cross-team merges.

**Julian:**

- Ship the Achievements frontend: dedicated page for earned vs locked badges using existing `/api/badges/` data, with clear labels for requirements where the API exposes them.
- Wire badge unlock feedback in the UI (toast or inline banner) using the backend `new_badges` payload after workouts and meals so users see awards immediately.
- Cover badge awarding and badge API responses with automated or documented manual tests, and close any Sprint 2 edge cases found during demos.

## Sprint 3 Review

### Contributions - Sprint 3

**Johana**: "Built out a complete meal planning experience by adding customizable macro settings, generating AI-powered weekly meal plans, and turning those plans into easy-to-use shopping lists with a clean React interface. Also improved overall code quality through SOLID refactoring and supported the work with unit tests and documented results."

  - `Jira Task 3.7: Build user macro boundary settings (calories, protein, carbs,fats)` 
    - [SCRUM-76](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-76), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-76-task-3.7-build-user-macro-boundary-setting) 
  - `Jira Task 10.1: Build shopping list generation logic from meal plan data` 
    - [SCRUM-77](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-77), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-77-task-10.1-build-shopping-list-generation-logic) 
  - `Jira Task 10.2: Integrate AI API and build backend endpoint for meal plan generation` 
    - [SCRUM-78](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-78), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-78-task-10.2-integrate-ai-api-meal-plan-generation) 
  - `Jira Task 10.3: Build React UI for weekly meal plans and shopping list view` 
    - [SCRUM-79](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-79), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-79-task-10.3-build-react-ui-for-weekly) 
  - `Jira Task 15.1: Refactor personal existing code to follow SOLID principles` 
    - [SCRUM-75](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-75),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-75-task-15.1-refactor-personal-code)
  - `Jira Task Testing Plan (3 unit tests): Johana Rivera Joachin` 
    - [SCRUM-108](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-108), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-108-testing-plan-3-unit-tests-jrj)
  - `Jira Task Test Execution and Results: Johana Rivera Joachin` 
    - [SCRUM-109](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-109), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-109-test-execution-and-results-jrj)
<br />

**Pace**: "Installed PostgreSQL Database and migrated schema from SQLite. I also refactored some routing code to better fit route and busness logic suggested by management and guest speakers. I built upon our workout system by implimenting a Workout Session and Workout History page. This added a landing page when starting a workout and features like edit workouts, start a workout, or switch to a template workout. I then developed the Workout History page which displays all of your completed workouts, time stamps of when it was completed, and how long it took to do that workout."

- `Jira Task 12.1: Set up PostgreSQL environment and database instance` 
    - [SCRUM-82](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-82), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-82-task-12.1-set-up-postgresql-environment-and-database-instance) 
  - `Jira Task 12.2: Configure and initialize database migration tool (e.g., Alembic)` 
    - [SCRUM-84](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-84), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-84-task-12.2-configure-and-initialize-database-migration-tool) 
  - `Jira Task 12.3: Migrate existing schema from SQLite to PostgreSQL` 
    - [SCRUM-85](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-85), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-85-task-12.3-migrate-existing-schema-from-SQLite-to-PostgreSQL) 
  - `Jira Task 15.2: Refactor existing code to follow SOLID principles - Pace` 
    - [SCRUM-91](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-91), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-91-task-15.2-refactor-existing-code-to-follow-SOLID-principles-Pace) 
  - `Jira Task 16.1: Design and implement workout landing page UI` 
    - [SCRUM-87](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-87),
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-87-task-16.1-design-and-implement-workout-landing-page-UI)
    - `Jira Task 16.2: Integrate existing personal workout logging` 
    - [SCRUM-88](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-88), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-88-task-16.2-integrate-existing-personal-workout-logging) 
  - `Jira Task 16.3:  Implement workout session tracking` 
    - [SCRUM-89](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-89), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-89-task-16.3-implement-workout-session-tracking) 
  - `Jira Task 16.4: Display past workouts and session details` 
    - [SCRUM-90](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-90), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-90-task-16.4-display-past-workouts-and-session-details)
  - `Jira Task Unit Testing Plan Pace Deleon` 
    - [SCRUM-110](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-110), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-110-unit-testing-plan-pace-deleon)
  - `Jira Task Unit Testing Execution and Results Pace Deleon` 
    - [SCRUM-111](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-111), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-111-unit-testing-execution-and-results-Pace-Deleon)
<br />

**Knowledge**: "Implemented end-to-end computer vision meal logging by integrating OpenAI's Vision API to automatically detect and identify food items from photos, built and deployed the complete backend on Render and frontend on Netlify with proper environment configuration, and established comprehensive unit testing and test execution documentation to ensure code quality across the platform."

  - `Jira Task 9.1: Build frontend image upload component for meal photos` 
    - [SCRUM-64](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-64), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-64-task-9.1-frontend-image-upload-) 
  - `Jira Task 9.2: Integrate OpenAI Vision API for food detection and meal photo analysis` 
    - [SCRUM-65](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-65), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-65-task-9.2-cv-api-integration-res) 
  - `Jira Task 9.3: Document API contract for meal photo endpoint and fallback behavior` 
    - [SCRUM-66](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-66), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-66-task-9.3-api-contract-fallback-) 
  - `Jira Task 9.4: Build reusable component styling for meal photo flow` 
    - [SCRUM-67](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-67), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-67-task-9.4-reusable-component-style) 
  - `Jira Task 9.5: End-to-end integration testing for CV meal photo flow` 
    - [SCRUM-68](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-68), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-68-task-9.5-end-to-end-integration) 
  - `Jira Task 14.1: Configure backend deployment on Render with environment variables` 
    - [SCRUM-103](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-103), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-103-configure-backend-deployment-o) 
  - `Jira Task 14.2: Configure frontend deployment on Netlify with build and environment setup` 
    - [SCRUM-104](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-104), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-104-configure-frontend-deployment-) 
  - `Jira Task Testing Plan — Knowledge Neupane` 
    - [SCRUM-99](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-99), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-99-testing-plan--knowledge-neupane) 
  - `Jira Task Test Execution and Results — Knowledge Neupane` 
    - [SCRUM-101](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-101), 
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-101-test-execution-and-results%E2%80%94kno)
<br />

**Julian**: "Designed and implemented the Achievements and badge unlock experience across the app by building a dedicated Achievements page, adding locked and earned badge sections, wiring sidebar navigation, and integrating success/XP/badge unlock feedback into workout and meal logging flows. Fixed PostgreSQL seeding and backend response-shape issues so badge awarding worked correctly end to end, and added unit testing coverage for first-workout badge awarding, duplicate prevention, and workout badge response behavior."

- `Jira Task 13.1: Build Achievements Page UI`
    - [SCRUM-93](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-93)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-93-task-13.1-build-achievements-pa)

- `Jira Task 13.2: Add Locked Badges Section and Sidebar Navigation`
    - [SCRUM-94](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-94)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-94-task-13.2-add-locked-badges-sec)

- `Jira Task 13.3: Integrate Badge Unlock Banner After Workout Logging`
    - [SCRUM-95](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-95)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-95-task-13.3-integrate-badge-unloc)

- `Jira Task 13.4: Integrate Badge Unlock Banner After Meal Logging`
    - [SCRUM-96](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-96)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-96-task-13.4-integrate-badge-unloc)

- `Jira Task Testing Plan — Achievements & Badges Tests`
    - [SCRUM-97](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-97)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-97-unit-testing-plan-julian-gomez) 

- `Jira Task Test Execution and Results — Achievements & Badges`
    - [SCRUM-112](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-112)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-112-unit-testing-execution-and-res) 
<br />

**Rodrigo**: "Enhanced the authentication system by improving security, fixing duplicate email validation issues, stabilizing session initialization and auto-login behavior, and refining account deletion constraints. Added modern UI navigation transitions across the app for a smoother user experience. Designed and executed unit testing plans for authentication and registration workflows to validate reliability and edge-case handling and included external APIs for better user experience (Google Auth)."

- `Jira Task 14.1: Enhanced Authentication Security`
    - [SCRUM-69](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-69)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-69-task-14.1-secure-api-integration)

- `Jira Task 14.2: Fix Duplicate Email Registration and Improve Input Validation`
    - [SCRUM-71](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-71)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-71-task-14.2-fix-duplicate-email)

- `Jira Task 14.3: Fix Auto-Login Session Initialization, Dashboard Data Loading, and Account Deletion Constraint Issue`
    - [SCRUM-72](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-72)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-72-task-14.3-fix-auto-login-sessio)

- `Jira Task 14.4: Add Modern UI Transitions, Navigation Animations, and Loading Indicators Across the App`
    - [SCRUM-73](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-73)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-73-task-14.4-add-modern-ui)

- `Jira Task Testing Plan — Auth & Registration Tests`
    - [SCRUM-106](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-106)
    [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-106-unit-testing-plan---auth-regis)

- `Jira Task Test Execution and Results — Auth & Registration`
    - [SCRUM-107](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-107)

<br />

### Burn-Up

![Sprint 3 Burn-Up Chart](images/Sprint3-BurnUp-Chart.png)

## Project Status

**Project is:** Paused

**Current Sprint:** TBD
