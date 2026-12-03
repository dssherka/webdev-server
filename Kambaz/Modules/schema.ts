import mongoose from "mongoose";

// Collection-plus-foreign-key design (§6.4.2): each module stores its course id.
// Lessons are a trivial child, so their schema is declared inline.
const schema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    description: String,
    course: String,
    lessons: [{ _id: String, name: String, description: String, module: String }],
  },
  { collection: "modules" },
);

export default schema;
