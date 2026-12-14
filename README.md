# EduResult — Student Result Management Portal (MERN Stack)

A complete, responsive **Student Result Management Portal** built with **MongoDB, Express.js, React.js, and Node.js**, featuring JWT-protected administrator authentication, full CRUD operations for students, subjects, and examinations, marks entry with automated grade/pass-fail calculation, result search, printable official marksheets, and interactive Recharts performance analytics.

---

## Key Features

- **Admin Authentication & Security**: JWT-based login, `bcryptjs` password hashing, protected admin routes, profile management, and password updates.
- **Dashboard**: Live MongoDB statistics (total students, subjects, examinations, passed/failed counts, average percentage), recent student records, latest results, and overview charts.
- **Student Management**: Add, view, edit, delete, search (by name/roll number/email), filter (by class/division), and paginate student records.
- **Subject Management**: Add, view, update, and delete subjects with unique subject codes, maximum marks, and passing marks validation.
- **Examination Management**: Schedule, track, update, and publish examinations (`Scheduled`, `Ongoing`, `Completed`, `Published`).
- **Marks Entry & Automatic Result Calculation**:
  - Live and server-side validation against maximum marks.
  - Duplicate prevention (`student + examination` unique index).
  - Automatic computation of Total Obtained, Total Maximum, Percentage, Subject-wise Grades, Overall Grade, and Pass/Fail status.
  - Grading scale: `90–100%: A+`, `80–89%: A`, `70–79%: B+`, `60–69%: B`, `50–59%: C`, `35–49%: D`, `<35% or any subject below passing marks: F (Fail)`.
- **Result Search & Printable Marksheet**: Filter results by roll number, name, class, division, or examination; generate and print an official transcript (`@media print` layout with college emblem and authorized signature blocks).
- **Performance Analytics (Recharts)**: Subject-wise average marks, class-wise performance, Pass vs Fail ratio, Top 10 students leaderboard & bar chart, and overall grade distribution.

---

## Project Structure

```text
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/          # CollegeLogo.jsx, gradeUtils.js
│       ├── components/      # Layout, ProtectedRoute, DataTable, StatCard, StudentForm, SubjectForm, ConfirmModal, GradeBadge, LoadingSpinner
│       ├── context/         # AuthContext.jsx
│       ├── pages/           # All 14 portal pages
│       ├── services/        # api.js, portalService.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── config/              # db.js
    ├── controllers/         # auth, student, subject, exam, result, analytics controllers
    ├── middleware/          # authMiddleware.js, errorMiddleware.js
    ├── models/              # Admin, Student, Subject, Examination, Result
    ├── routes/              # REST API routes
    ├── tests/               # Backend unit & HTTP API tests
    ├── utils/               # gradeCalculator.js
    ├── seed.js              # Sample academic dataset seeder
    ├── server.js
    ├── .env.example
    └── package.json
```

---

## Installation & Execution Instructions

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local `mongod` instance or a MongoDB Atlas connection string)

### 2. Backend Setup (`server/`)

```bash
cd server
npm install
```

Configure environment variables in `server/.env` (see `server/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student_result_portal
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

#### Seed Sample Data
```bash
npm run seed
```

#### Start the Backend Server
```bash
npm run dev
```

### 3. Frontend Setup (`client/`)

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Default Demo Admin Credentials

- **Email:** `admin@eduresult.edu`
- **Password:** `Admin@123`

*(A convenient **Auto-Fill** button is also available on the Admin Login page.)*

---

## Running Backend Tests

```bash
cd server
npm test
```
