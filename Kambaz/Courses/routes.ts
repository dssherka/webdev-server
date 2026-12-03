import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

// Resolves "current" to the signed-in user's id; sends 401 and returns null if nobody is signed in.
export const resolveUserId = (req, res, userId) => {
  if (userId !== "current") return userId;
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    res.sendStatus(401);
    return null;
  }
  return currentUser._id;
};

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (req, res) => {
    res.send(await dao.findAllCourses());
  };
  const findCourseById = async (req, res) => {
    const course = await dao.findCourseById(req.params.courseId);
    if (!course) {
      res.status(404).json({ message: `Course ${req.params.courseId} not found` });
      return;
    }
    res.json(course);
  };
  const findCoursesForEnrolledUser = async (req, res) => {
    const userId = resolveUserId(req, res, req.params.userId);
    if (!userId) return;
    res.json(await enrollmentsDao.findCoursesForUser(userId));
  };
  const createCourse = async (req, res) => {
    const newCourse = await dao.createCourse(req.body);
    // enroll the creator so the course shows on their Dashboard
    const currentUser = req.session["currentUser"];
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    }
    res.json(newCourse);
  };
  const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    res.send(await dao.deleteCourse(courseId));
  };
  const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    await dao.updateCourse(courseId, req.body);
    res.json(await dao.findCourseById(courseId));
  };
  const findUsersForCourse = async (req, res) => {
    res.json(await enrollmentsDao.findUsersForCourse(req.params.cid));
  };
  const enrollUserInCourse = async (req, res) => {
    const uid = resolveUserId(req, res, req.params.uid);
    if (!uid) return;
    res.send(await enrollmentsDao.enrollUserInCourse(uid, req.params.cid));
  };
  const unenrollUserFromCourse = async (req, res) => {
    const uid = resolveUserId(req, res, req.params.uid);
    if (!uid) return;
    res.send(await enrollmentsDao.unenrollUserFromCourse(uid, req.params.cid));
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourse);
  app.get("/api/courses/:courseId", findCourseById);
  app.put("/api/courses/:courseId", updateCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.get("/api/courses/:cid/users", findUsersForCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
  app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
  app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);
}
