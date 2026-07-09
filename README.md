# Online Course and Exam Platform - MERN

A complete MERN implementation for online teaching, timed MCQ exams, progress tracking, admin controls, instructor course management, student dashboards, and reports.

## Tech Stack

- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- JWT authentication
- Role-based access: `admin`, `instructor`, `student`

## Modules

- Admin: users, courses, enrollments, platform reports
- Instructor: course creation, lessons, exams, question bank, submissions
- Student: course catalog, lesson progress, exam attempts, scores
- Exam Engine: MCQ exams, timer, autosave-style local state, one-time submission
- Reports: student progress, exam analytics, pass rates, average scores

## Quick Start

1. Install dependencies:

```bash
npm run install:all
```

2. Create `server/.env` from `server/.env.example`.

3. Create a MongoDB Atlas cluster and set `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/learnexam?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

In Atlas, also add your current IP address under **Network Access** and create a database user under **Database Access**.

4. Seed demo data:

```bash
npm run seed
```

5. Run both apps:

```bash
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000

## Demo Accounts

Password for all accounts: `password123`

- Admin: `admin@learnexam.test`
- Instructor: `instructor@learnexam.test`
- Student: `student@learnexam.test`

## Project Structure

```text
client/
  src/
    api/          API client and auth helpers
    components/   Shared layout and UI
    pages/        Role dashboards and exam flow
server/
  src/
    config/       Mongo connection
    middleware/   Auth, roles, errors
    models/       Mongoose schemas
    routes/       Express route modules
    seed.js       Demo data
```

## Evaluation Coverage

- MCQ engine: question rendering, option selection, score calculation, submission persistence
- Timer exams: frontend countdown plus backend duration validation
- UI/UX: responsive dashboards, role navigation, course cards, exam workspace
- Backend design: role middleware, normalized models, reporting aggregation endpoints
