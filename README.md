# Leave Management Backend

Node.js + Express + MongoDB backend for the leave management frontend.

## Features

- JWT-based login for Student, Faculty, HOD, and Principal
- MongoDB models for users and leave requests
- Student leave submission with optional on-duty document upload
- Faculty, HOD, and Principal review workflows
- Dashboard stats for each role
- Profile update API
- Fully database-driven users and leave records

## Setup

1. Copy `.env.example` to `.env`
2. Update `MONGODB_URI` and `JWT_SECRET`
3. Create your users in MongoDB Atlas
4. Student users can sign up from the frontend
5. Install packages with `npm install`
6. Run the server with `npm run dev`

## Main routes

- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/users/profile`
- `POST /api/leaves`
- `GET /api/leaves/student`
- `GET /api/leaves/review?status=Pending`
- `GET /api/leaves/:id`
- `PATCH /api/leaves/:id/decision`
- `GET /api/dashboard/student`
- `GET /api/dashboard/faculty`
- `GET /api/dashboard/hod`
- `GET /api/dashboard/principal`
