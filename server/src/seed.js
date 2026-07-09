import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Course from "./models/Course.js";
import Enrollment from "./models/Enrollment.js";
import Exam from "./models/Exam.js";
import Submission from "./models/Submission.js";
import User from "./models/User.js";

dotenv.config();

async function seed() {
  await connectDB(process.env.MONGO_URI);
  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Enrollment.deleteMany({}),
    Exam.deleteMany({}),
    Submission.deleteMany({})
  ]);

  const [admin, instructor, student] = await User.create([
    { name: "Asha Admin", email: "admin@learnexam.test", password: "password123", role: "admin" },
    { name: "Irfan Instructor", email: "instructor@learnexam.test", password: "password123", role: "instructor" },
    { name: "Sara Student", email: "student@learnexam.test", password: "password123", role: "student" }
  ]);

  const course = await Course.create({
    title: "MERN Full Stack Foundations",
    description: "Build modern applications with MongoDB, Express, React, and Node.js.",
    category: "Web Development",
    level: "Beginner",
    instructor: instructor._id,
    published: true,
    lessons: [
      {
        title: "React Components and State",
        content: "Understand reusable components, props, state, and event handling.",
        durationMinutes: 25
      },
      {
        title: "Express API Design",
        content: "Create REST endpoints, middleware, validation, and route modules.",
        durationMinutes: 30
      },
      {
        title: "MongoDB Modeling",
        content: "Model users, courses, enrollments, exams, and submissions using Mongoose.",
        durationMinutes: 35
      }
    ]
  });

  await Enrollment.create({
    student: student._id,
    course: course._id,
    completedLessons: [course.lessons[0]._id]
  });

  await Exam.create({
    title: "MERN Basics Quiz",
    course: course._id,
    instructor: instructor._id,
    durationMinutes: 10,
    passPercentage: 60,
    published: true,
    questions: [
      {
        prompt: "Which database is commonly used in the MERN stack?",
        options: ["PostgreSQL", "MongoDB", "SQLite", "Oracle"],
        correctOption: 1,
        points: 1
      },
      {
        prompt: "Which library is used for building the frontend UI in MERN?",
        options: ["React", "Django", "Laravel", "Flask"],
        correctOption: 0,
        points: 1
      },
      {
        prompt: "What does Express mainly provide?",
        options: ["CSS utilities", "Server routing and middleware", "Database hosting", "Browser rendering"],
        correctOption: 1,
        points: 1
      }
    ]
  });

  console.log("Seed complete");
  console.log("Demo password for all accounts: password123");
  console.log(`Admin: ${admin.email}`);
  console.log(`Instructor: ${instructor.email}`);
  console.log(`Student: ${student.email}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
