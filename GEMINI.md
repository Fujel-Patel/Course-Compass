# GEMINI.md - Course Compass Context

This document provides foundational context and instructions for AI interactions within the Course Compass project.

## Project Overview

**Course Compass** is a full-stack Next.js 15 application designed for discovering courses and universities.

### Main Technologies
- **Frontend:** Next.js 15 (App Router), React 18, Tailwind CSS, shadcn/ui.
- **Backend:** Next.js API Routes, JWT Auth.
- **Database:** MongoDB with Mongoose ODM.
- **AI:** Genkit + Google Gemini (grounded in course catalog).
- **Caching:** Redis (Server-side) + LocalStorage (Client-side).
- **State Management:** React Context API (`UserProvider`).
- **Validation:** Zod.

## Architecture & Structure

- `src/app/`: Next.js App Router.
    - `api/auth/signup`: Admin signup endpoint.
    - `api/auth/login`: Admin login endpoint.
    - `api/recommendations`: AI recommendation endpoint (cached).
- `src/lib/`: Core utilities.
    - `models/user.ts`: User model for admin authentication.
    - `redis.ts`: Redis connection and helper functions.
    - `providers/user-context.tsx`: Global user state provider.

## Key Features & Assessment Compliance

- **Admin Auth:** Signup and login are implemented using MongoDB. Passwords are hashed with bcrypt. Sessions are managed via JWT in HTTP-only cookies.
- **AI Recommendation:** The `/api/recommendations` endpoint uses Gemini to suggest courses based on user description, grounded in the current catalog.
- **Caching:** 
    - **Server:** Redis is used to cache course queries and AI recommendations.
    - **Client:** LocalStorage is used to cache AI recommendations for the user.
- **Dockerization:** `Dockerfile` is provided for containerized deployment.
- **CI/CD:** Pipeline sketch is available in `CICD.md`.

## Building and Running

- `npm run dev`: Development server (Port 9002).
- `docker build -t course-compass .`: Build Docker image.

## Development Conventions

- Use `UserContext` for accessing authentication state on the frontend.
- Ensure any new data-heavy API endpoints implement Redis caching via `src/lib/redis.ts`.
- Adhere to the design guidelines in `docs/blueprint.md`.
