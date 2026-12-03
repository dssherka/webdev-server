// Loads the Kambaz JSON files into MongoDB — the scripted version of the
// Compass "Import JSON" step in §6.1.4 / §6.3.1.1.
// Usage: npm run seed   (uses DATABASE_CONNECTION_STRING from .env)
// Existing documents with the same _id are replaced; nothing else is deleted.
import "dotenv/config";
import mongoose from "mongoose";
import courses from "../Kambaz/Database/courses.json";
import modules from "../Kambaz/Database/modules.json";
import assignments from "../Kambaz/Database/assignments.json";
import users from "../Kambaz/Database/users.json";
import enrollments from "../Kambaz/Database/enrollments.json";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";

const todos = [
  { _id: "T1", title: "Learn Mongoose", description: "Schemas and models", completed: false },
  { _id: "T2", title: "Connect to Atlas", description: "Use the mongodb+srv URI", completed: true },
];

const collections: Record<string, any[]> = {
  courses,
  modules,
  assignments,
  users,
  enrollments,
  todos,
};

await mongoose.connect(CONNECTION_STRING);
const db = mongoose.connection.db;
console.log(`Connected to database "${mongoose.connection.name}"`);

for (const [name, docs] of Object.entries(collections)) {
  const operations = docs.map((doc) => ({
    replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true },
  }));
  const result = await db.collection(name).bulkWrite(operations);
  const total = await db.collection(name).countDocuments();
  console.log(
    `${name}: ${result.upsertedCount} inserted, ${result.modifiedCount} updated, ${total} total`,
  );
}

// signup / users rely on a unique username
await db.collection("users").createIndex({ username: 1 }, { unique: true });
await mongoose.disconnect();
console.log("Done.");
