import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import { resolveUserId } from "../Enrollments/routes";

export default function CourseRoutes(app, db) {
  const dao = CoursesDao(db);
  const enrollmentsDao = EnrollmentsDao(db);

  const findAllCourses = (req, res) => {
    res.json(dao.findAllCourses());
  };
  const findCourseById = (req, res) => {
    const course = dao.findCourseById(req.params.courseId);
    if (!course) {
      res.status(404).json({ message: `Course ${req.params.courseId} not found` });
      return;
    }
    res.json(course);
  };
  const findCoursesForEnrolledUser = (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    res.json(dao.findCoursesForEnrolledUser(userId));
  };
  const createCourse = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const newCourse = dao.createCourse(req.body);
    enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    res.json(newCourse);
  };
  const deleteCourse = (req, res) => {
    dao.deleteCourse(req.params.courseId);
    res.sendStatus(200);
  };
  const updateCourse = (req, res) => {
    const course = dao.updateCourse(req.params.courseId, req.body);
    if (!course) {
      res.status(404).json({ message: `Course ${req.params.courseId} not found` });
      return;
    }
    res.json(course);
  };

  app.get("/api/courses", findAllCourses);
  app.get("/api/courses/:courseId", findCourseById);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
}
