import courses from "./courses.json";
import modules from "./modules.json";
import assignments from "./assignments.json";
import users from "./users.json";
import enrollments from "./enrollments.json";

// Typed loosely so the DAOs can add fields (e.g. a new user's dob) at runtime.
export type Db = {
  courses: any[];
  modules: any[];
  assignments: any[];
  users: any[];
  enrollments: any[];
};

const db: Db = { courses, modules, assignments, users, enrollments };
export default db;
