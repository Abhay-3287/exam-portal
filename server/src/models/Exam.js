import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOption: { type: Number, required: true, min: 0 },
    points: { type: Number, default: 1 }
  },
  { timestamps: true }
);

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    passPercentage: { type: Number, default: 60 },
    questions: [questionSchema],
    published: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Exam", examSchema);
