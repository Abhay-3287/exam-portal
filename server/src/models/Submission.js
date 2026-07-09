import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, required: true },
    selectedOption: { type: Number, default: null },
    correct: { type: Boolean, default: false },
    pointsAwarded: { type: Number, default: 0 }
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    exam: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    startedAt: { type: Date, required: true },
    submittedAt: { type: Date, default: Date.now },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    timedOut: { type: Boolean, default: false }
  },
  { timestamps: true }
);

submissionSchema.index({ exam: 1, student: 1 }, { unique: true });

export default mongoose.model("Submission", submissionSchema);
