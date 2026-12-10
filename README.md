# MERN LMS Platform

A full-stack Learning Management System built with React, Node.js, Express and MongoDB. It has separate Admin, Teacher and Student logins, JWT authentication, teacher approval at the API level, student management, search and pagination, profile photo uploads, email notifications and scheduled student deletion.

> Honest project status: the account and student-management flows are working. A Courses module with lessons and enrolment is the next planned feature; it is not built yet. The admin dashboard currently lists students, while teacher approval is available through a protected API route and still needs its dashboard screen.

## Features

### Authentication

- Role-based login for Admin, Teacher and Student
- JWT authentication using `Authorization: Bearer <token>`
- Separate frontend routes and backend middleware for each role
- Teachers must be approved before they can log in

### Admin

- View, search and paginate all students
- Schedule selected students for deletion after a chosen delay
- An hourly cron job removes students whose deletion time has passed
- Create another admin or approve a teacher through protected API routes

### Teacher

- Sign up with any valid email address
- Add students; the backend generates a password and emails it when Gmail is configured
- View, search and paginate only their own students
- View and update only their own students

### Student

- Log in and view their profile and teacher
- Upload a JPG or PNG profile photo with Multer

### Demo data

- One seed command creates an admin, an approved teacher and four students
- The login page has Admin, Teacher and Student demo buttons
- Running the seed again skips existing demo emails instead of duplicating them

## Tech stack

- **Frontend:** React, Vite, React Router, plain custom CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT and bcrypt
- **Other:** Browser Fetch API, Nodemailer for email, Multer for photos and node-cron for scheduled deletion

## Folder structure

```text
mern-lms-platform/
  BackEnd/
    app.js
    seed.js
    config/
    controllers/
    middlewares/
    models/
    routes/
    uploads/
    utils/
  FrontEnd/
    public/
    src/
      api.js
      components/
      PrivateRoute.jsx
      PublicRoute.jsx
      style.css
    vercel.json
  README.md
```

The capitalisation of `BackEnd` and `FrontEnd` matters on Linux hosting.

## Run locally

You need Node.js and a MongoDB database, such as a free MongoDB Atlas cluster.

### 1. Backend

```bash
cd BackEnd
npm install
```

Copy `.env.example` to `.env`, then fill in your own values:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/lms?retryWrites=true&w=majority
JWT_SECRET=replace-this-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
PORT=5000
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
```

`EMAIL_USER` and `EMAIL_PASS` are optional for running the app. Without them, students and approvals still save successfully, but notification emails are skipped and a warning is logged. `EMAIL_PASS` must be a Gmail App Password, not the normal Gmail password.

Create the demo accounts once:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

For production-style local running, use `npm start`. The backend health route is `http://localhost:5000/api/health`.

### 2. Frontend

Open a second terminal:

```bash
cd FrontEnd
npm install
npm run dev
```

The frontend normally opens at `http://localhost:5173`. It uses `http://localhost:5000` for the backend automatically. If your backend uses another address, copy `FrontEnd/.env.example` to `FrontEnd/.env` and change `VITE_API_URL`.

## Demo logins

Run `npm run seed` first. All seeded accounts use the same demo password unless `DEMO_PASSWORD` was changed before seeding.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@demo.com` | `Demo1234!` |
| Teacher | `teacher@demo.com` | `Demo1234!` |
| Student | `student@demo.com` | `Demo1234!` |

The seed also creates Ayesha, Ali and Fatima as extra sample students for the demo teacher.

These are public demo credentials, not personal passwords. For a private or real deployment, set `DEMO_ADMIN_EMAIL`, `DEMO_TEACHER_EMAIL`, `DEMO_STUDENT_EMAIL` and `DEMO_PASSWORD` before the first seed, and do not publish the password.

## Deploy

Deploy the backend first, because the frontend needs its URL.

### Backend on Render

1. Create a **Web Service** from this GitHub repository.
2. Set **Root Directory** to `BackEnd`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add these environment variables:
   - `MONGO_URI` — Atlas connection string ending with the `lms` database name
   - `JWT_SECRET` — a long random secret
   - `FRONTEND_URL` — the exact Vercel URL, without a trailing slash
   - `EMAIL_USER` — optional Gmail address
   - `EMAIL_PASS` — optional Gmail App Password
6. Do not set `PORT` manually on Render; Render provides it.
7. In MongoDB Atlas Network Access, allow the backend to connect. For a simple Render demo this is often `0.0.0.0/0`, protected by a strong database user password.
8. Open `https://YOUR-BACKEND.onrender.com/api/health`. It should return `{"status":"ok"}`.

Profile photos are stored on the backend filesystem. On Render's free service that filesystem is temporary, so uploaded photos can disappear after a restart or redeploy. Cloudinary or similar storage is a future improvement.

### Seed the live database

The safest simple method is to run the seed from your own computer while `BackEnd/.env` temporarily contains the same Atlas `MONGO_URI` used by Render:

```bash
cd BackEnd
npm run seed
```

Check that the URI database name is `lms` before running it. The seed skips existing demo emails, so it will not duplicate the accounts if run again.

### Frontend on Vercel

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `FrontEnd`.
3. Keep the Vite defaults: build command `npm run build`, output directory `dist`.
4. Add `VITE_API_URL` with the Render backend URL, without a trailing slash.
5. Deploy.
6. Copy the final Vercel URL into Render's `FRONTEND_URL`, then redeploy or restart the Render service so CORS allows that exact site.
7. Test all three demo logins, student search, adding a student, photo upload and scheduled deletion.

`FrontEnd/vercel.json` contains the single-page-app rewrite, so refreshing a React route such as `/admin-dashboard` does not return a Vercel 404.

## Future improvements

- Courses, lessons and student enrolment
- Teacher list and approve/reject buttons in the admin dashboard
- Dashboard statistic cards
- Change-password and student profile editing
- Cancel a scheduled deletion
- Permanent cloud storage for profile photos
- Loading and empty states on every screen

## Author

Zuhair Hussain — BS Software Engineering, University of Lahore.
