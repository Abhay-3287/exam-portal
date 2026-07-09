import express from "express";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res, next) => {
  try {
    const filter = req.user.role === "instructor" ? { instructor: req.user._id } : { published: true };
    const courses = await Course.find(filter).populate("instructor", "name email").sort("-createdAt");
    res.json(courses);
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, requireRole("admin", "instructor"), async (req, res, next) => {
  try {
    const course = await Course.create({ ...req.body, instructor: req.user._id });
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

router.get("/student/progress", protect, requireRole("student"), async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate("course")
      .sort("-updatedAt");
    const progress = enrollments.map((item) => {
      const lessonCount = item.course?.lessons?.length || 0;
      const completed = item.completedLessons.length;
      return {
        id: item._id,
        course: item.course,
        completedLessons: completed,
        totalLessons: lessonCount,
        percentage: lessonCount ? Math.round((completed / lessonCount) * 100) : 0,
        status: item.status
      };
    });
    res.json(progress);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", protect, async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate("instructor", "name email");
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", protect, requireRole("admin", "instructor"), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (req.user.role === "instructor" && !course.instructor.equals(req.user._id)) {
      return res.status(403).json({ message: "You can edit only your courses" });
    }
    Object.assign(course, req.body);
    await course.save();
    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/enroll", protect, requireRole("student"), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.published) return res.status(404).json({ message: "Course not available" });
    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user._id, course: course._id },
      { student: req.user._id, course: course._id },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(enrollment);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/lessons/:lessonId/complete", protect, requireRole("student"), async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user._id, course: req.params.id },
      { $addToSet: { completedLessons: req.params.lessonId } },
      { new: true }
    );
    if (!enrollment) return res.status(404).json({ message: "Enroll before tracking progress" });
    res.json(enrollment);
  } catch (error) {
    next(error);
  }
});

export default router;
