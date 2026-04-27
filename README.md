# Course Compass

Course Compass is a full-stack Next.js application for discovering courses and universities, with admin CSV upload and AI-powered course recommendation.

## What Is Implemented

- Public course search with filters (keyword, university, level, tuition)
- Course details page with university information
- Admin login and protected admin dashboard
- CSV upload APIs for universities and courses
- MongoDB + Mongoose persistence with automatic fallback and seed
- AI Course Match flow grounded to available catalog data

## Tech Stack

- Next.js 15 (App Router)
- React + Tailwind CSS + shadcn/ui
- MongoDB + Mongoose
- Genkit + Gemini for AI recommendations
- JWT-based admin session (httpOnly cookie)

## Environment Variables

Create a .env.local file in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=course_compass

JWT_SECRET=replace-with-strong-secret

ADMIN_EMAIL=test@email.com
ADMIN_PASSWORD=Admin@123
# Optional: use hash instead of plain password
# ADMIN_PASSWORD_HASH=$2b$10$....

GOOGLE_API_KEY=your_google_ai_key
```

## Install And Run

```bash
npm install
npm run dev
```

App runs at http://localhost:9002

## Admin Credentials

- Email: test@email.com
- Password: Admin@123

These can be changed via ADMIN_EMAIL and ADMIN_PASSWORD.

## API Endpoints

- POST /api/auth/login
- POST /api/auth/logout
- GET /api/universities
- GET /api/courses
- GET /api/courses/[id]
- POST /api/admin/upload/universities (multipart form-data with field file)
- POST /api/admin/upload/courses (multipart form-data with field file)

## Notes

- If MongoDB is unavailable, the app falls back to static seed data so UI remains functional.
- Upload endpoints require valid admin session cookie.
- Middleware protects admin dashboard and admin upload APIs.
