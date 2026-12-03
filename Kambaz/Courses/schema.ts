import mongoose from "mongoose";

// Modules live in their own collection with a `course` foreign key (§6.4.2),
// so the course schema does not embed them.
const courseSchema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    number: String,
    credits: Number,
    description: String,
    image: String,
    startDate: Date,
    endDate: Date,
    department: String,
    term: String,
  },
  { collection: "courses" },
);

export default courseSchema;
