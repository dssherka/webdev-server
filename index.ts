import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import Lab6 from "./Lab6/index";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";

// §6.2.2: read the connection string from the environment, falling back to localhost.
const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
try {
  await mongoose.connect(CONNECTION_STRING);
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
} catch (e) {
  // Keep serving so /lab6/status can report the problem instead of crashing.
  console.error("MongoDB connection failed:", (e as Error).message);
}

const app = express();

// CLIENT_URL may list several origins separated by commas,
// e.g. the Vercel production URL and the ch6 branch URL.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""));

app.use(
  cors({
    credentials: true,
    origin: allowedOrigins,
  }),
);

const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
    domain: process.env.SERVER_URL,
  };
}
app.use(session(sessionOptions));
app.use(express.json());

UserRoutes(app);
CourseRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
Lab5(app);
Lab6(app);
Hello(app);

// Turn unexpected async errors (e.g. database down) into a JSON 500 instead of a hang.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ message: err.message ?? "Server error" });
});

app.listen(process.env.PORT || 4000);
