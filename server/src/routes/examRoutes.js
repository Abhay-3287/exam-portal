import express from "express";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Exam from "../models/Exam.js";
import Submission from "../models/Submission.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

function publicExam(exam) {
  return {
    ...exam.toObject(),
    questions: exam.questions.map((q) => ({
      _id: q._id,
      prompt: q.prompt,
      options: q.options,
      points: q.points
    }))
  };
}

router.get("/", protect, async (req, res, next) => {
  try {
    const filter = req.user.role === "instructor" ? { instructor: req.user._id } : { published: true };
    const exams = await Exam.find(filter).populate("course", "title category").sort("-createdAt");
    res.json(req.user.role === "student" ? exams.map(publicExam) : exams);
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, requireRole("admin", "instructor"), async (req, res, next) => {
  try {
    const course = await Course.findById(req.body.course);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (req.user.role === "instructor" && !course.instructor.equals(req.user._id)) {
      return res.status(403).json({ message: "You can create exams only for your courses" });
    }
    const exam = await Exam.create({ ...req.body, instructor: req.user._id });
    res.status(201).json(exam);
  } catch (error) {
    next(error);
  }
});

router.get("/student/submissions", protect, requireRole("student"), async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate("exam", "title durationMinutes passPercentage")
      .populate("course", "title")
      .sort("-submittedAt");
    res.json(submissions);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", protect, async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id).populate("course", "title");
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    res.json(req.user.role === "student" ? publicExam(exam) : exam);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/start", protect, requireRole("student"), async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam || !exam.published) return res.status(404).json({ message: "Exam not available" });
    const enrollment = await Enrollment.findOne({ student: req.user._id, course: exam.course });
    if (!enrollment) return res.status(403).json({ message: "Enroll in the course before starting exam" });
    const existing = await Submission.findOne({ exam: exam._id, student: req.user._id });
    if (existing) return res.status(409).json({ message: "Exam already submitted", submission: existing });

    res.json({
      exam: publicExam(exam),
      startedAt: new Date(),
      endsAt: new Date(Date.now() + exam.durationMinutes * 60 * 1000)
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/submit", protect, requireRole("student"), async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    const existing = await Submission.findOne({ exam: exam._id, student: req.user._id });
    if (existing) return res.status(409).json({ message: "Exam already submitted", submission: existing });

    const startedAt = req.body.startedAt ? new Date(req.body.startedAt) : new Date();
    const submittedAt = new Date();
    const allowedMs = exam.durationMinutes * 60 * 1000 + 15000;
    const timedOut = submittedAt.getTime() - startedAt.getTime() > allowedMs;
    const incoming = new Map((req.body.answers || []).map((a) => [String(a.question), a.selectedOption]));

    let score = 0;
    const totalPoints = exam.questions.reduce((sum, q) => sum + q.points, 0);
    const answers = exam.questions.map((q) => {
      const selectedOption = incoming.has(String(q._id)) ? Number(incoming.get(String(q._id))) : null;
      const correct = selectedOption === q.correctOption;
      const pointsAwarded = correct ? q.points : 0;
      score += pointsAwarded;
      return { question: q._id, selectedOption, correct, pointsAwarded };
    });
    const percentage = totalPoints ? Math.round((score / totalPoints) * 100) : 0;

    const submission = await Submission.create({
      exam: exam._id,
      course: exam.course,
      student: req.user._id,
      startedAt,
      submittedAt,
      answers,
      score,
      totalPoints,
      percentage,
      passed: percentage >= exam.passPercentage && !timedOut,
      timedOut
    });

    res.status(201).json(submission);
  } catch (error) {
    next(error);
  }
});

export default router;
