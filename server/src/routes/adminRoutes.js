import express from "express";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Exam from "../models/Exam.js";
import Submission from "../models/Submission.js";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(protect, requireRole("admin"));

router.get("/summary", async (req, res, next) => {
  try {
    const [users, courses, exams, enrollments, submissions] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Exam.countDocuments(),
      Enrollment.countDocuments(),
      Submission.countDocuments()
    ]);
    res.json({ users, courses, exams, enrollments, submissions });
  } catch (error) {
    next(error);
  }
});

router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort("-createdAt");
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.patch("/users/:id/status", async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { active: Boolean(req.body.active) },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
