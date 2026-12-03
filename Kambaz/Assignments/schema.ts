import mongoose from "mongoose";

// One course has many assignments; each assignment stores its course id (§6.4.4).
const assignmentSchema = new mongoose.Schema(
  {
    _id: String,
    title: String,
    course: String,
    description: String,
    points: Number,
    due: String,
    available: String,
    availableUntil: String,
  },
  { collection: "assignments" },
);

export default assignmentSchema;
