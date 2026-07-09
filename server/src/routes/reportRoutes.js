import express from "express";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Exam from "../models/Exam.js";
import Submission from "../models/Submission.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/overview", protect, requireRole("admin", "instructor"), async (req, res, next) => {
  try {
    const courseFilter = req.user.role === "instructor" ? { instructor: req.user._id } : {};
    const courses = await Course.find(courseFilter).select("title lessons instructor");
    const courseIds = courses.map((course) => course._id);
    const [enrollments, exams, submissions] = await Promise.all([
      Enrollment.find({ course: { $in: courseIds } }).populate("student", "name email").populate("course", "title lessons"),
      Exam.find({ course: { $in: courseIds } }).select("title course passPercentage"),
      Submission.find({ course: { $in: courseIds } }).populate("exam", "title").populate("student", "name")
    ]);

    const courseProgress = enrollments.map((item) => {
      const totalLessons = item.course.lessons.length;
      return {
        student: item.student,
        course: item.course.title,
        completedLessons: item.completedLessons.length,
        totalLessons,
        percentage: totalLessons ? Math.round((item.completedLessons.length / totalLessons) * 100) : 0
      };
    });

    const examAnalytics = exams.map((exam) => {
      const related = submissions.filter((submission) => String(submission.exam?._id) === String(exam._id));
      const average = related.length
        ? Math.round(related.reduce((sum, submission) => sum + submission.percentage, 0) / related.length)
        : 0;
      const passed = related.filter((submission) => submission.passed).length;
      return {
        examId: exam._id,
        title: exam.title,
        attempts: related.length,
        average,
        passRate: related.length ? Math.round((passed / related.length) * 100) : 0
      };
    });

    res.json({ courseProgress, examAnalytics });
  } catch (error) {
    next(error);
  }
});

router.get("/student", protect, requireRole("student"), async (req, res, next) => {
  try {
    const [enrollments, submissions] = await Promise.all([
      Enrollment.find({ student: req.user._id }).populate("course", "title lessons"),
      Submission.find({ student: req.user._id }).populate("exam", "title").populate("course", "title")
    ]);
    res.json({ enrollments, submissions });
  } catch (error) {
    next(error);
  }
});

export default router;
