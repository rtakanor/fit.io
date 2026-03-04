# Fit.io

A fitness tracking platform that uses **Computer Vision** to make meal logging effortless. Snap a photo of your meal and get instant macronutrient results. Track workouts, receive personalized AI-generated fitness plans, and stay motivated with gamification mechanics.

## Table of Contents

- [General Information](#general-information)
- [Technologies Used](#technologies-used)
- [Features](#features)
- [Project Status](#project-status)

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

**Sprint 1 (Current) - Foundation Features:**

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

**Sprint 2 - Enhanced Gamification & Templates:**

### 5. XP & Leveling System

- Users gain experience points for completed activities
- Level progression system with milestones
- Visual level indicators and progress bars
- Used by: All users seeking progression-based motivation

### 6. Achievement/Badge System

- Users unlock badges for reaching milestones
- Achievement categories (consistency, strength, nutrition)
- Badge collection display in user profile
- Used by: Users motivated by collecting achievements

### 7. Workout Template Library

- Pre-built workout routines for different goals
- Users can save custom workout templates
- Quick-start workouts from saved templates
- Used by: Users wanting structured workout plans

**Sprint 3 - AI & Advanced Features:**

### 8. Food/Meal Database

- Searchable database of common foods with nutritional info
- Quick meal logging from database instead of manual entry
- Barcode scanning for packaged foods (stretch goal)
- Used by: Users wanting faster meal logging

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
  - [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-15-task-2.4a-build-workout-history)

- `Jira Task 2.4b: Add filtering functionality to workout history`
  - [SCRUM-27](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-27),
  - [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-27-task-2.4b-add-filtering-functio)

- `Jira Task 2.5: Add edit/delete workout functionality`
  - [SCRUM-16](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-16),
  - [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-16-task-2.5-add-edit-delete-workout-functionality)

- `Jira Task 3.4: Calculate daily totals endpoint (macros, calories)`
  - [SCRUM-21](https://cs3398-wookies-s26.atlassian.net/browse/SCRUM-21),
  - [Bitbucket](https://bitbucket.org/cs3398-wookies-s26/fitness-pro/commits/branch/SCRUM-21-task-3.4-calculate-daily-totals)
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

For the upcoming sprint, Team Wookies will focus on transitioning from the "Foundation" phase to "Enhanced Gamification and AI Integration." Our primary goals include:

* **Computer Vision Implementation (Story 9):** Developing the photo meal logging system to allow users to log diet data via images ([SCRUM-30](https://cs3398-wookies-s26.atlassian.net/jira/software/projects/SCRUM/boards/1/timeline?selectedIssue=SCRUM-30)).
* **XP & Leveling System (Story 5):** Implementing logic for users to gain experience points and progress through fitness levels ([SCRUM-32](https://cs3398-wookies-s26.atlassian.net/jira/software/projects/SCRUM/boards/1/timeline?selectedIssue=SCRUM-32)).
* **Food/Meal Database (Story 8):** Integrating a searchable database to supplement manual entry and CV logging ([SCRUM-29](https://cs3398-wookies-s26.atlassian.net/jira/software/projects/SCRUM/boards/1/timeline?selectedIssue=SCRUM-29)).
* **Achievement System (Story 6):** Building the badge system to reward users for consistency and reaching milestones ([SCRUM-33](https://cs3398-wookies-s26.atlassian.net/jira/software/projects/SCRUM/boards/1/timeline?selectedIssue=SCRUM-33)).

## Project Status

**Project is:** in progress

**Current Sprint:** Foundation (Feb 16-27, 2026)