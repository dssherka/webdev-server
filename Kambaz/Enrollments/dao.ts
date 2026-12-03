import model from "./model";
// Register the referenced models so populate() can find them.
import "../Courses/model";
import "../Users/model";

export default function EnrollmentsDao() {
  async function findCoursesForUser(userId) {
    const enrollments = await model.find({ user: userId }).populate("course");
    // drop enrollments whose course no longer exists
    return enrollments.map((enrollment) => enrollment.course).filter(Boolean);
  }
  async function findUsersForCourse(courseId) {
    const enrollments = await model.find({ course: courseId }).populate("user");
    return enrollments.map((enrollment) => enrollment.user).filter(Boolean);
  }
  async function enrollUserInCourse(userId, courseId) {
    // _id userId-courseId keeps each pair unique; enrolling twice is a no-op
    return model.updateOne(
      { user: userId, course: courseId },
      {
        $setOnInsert: {
          _id: `${userId}-${courseId}`,
          enrollmentDate: new Date(),
          status: "ENROLLED",
        },
      },
      { upsert: true },
    );
  }
  function unenrollUserFromCourse(user, course) {
    return model.deleteOne({ user, course });
  }
  function unenrollAllUsersFromCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }
  return {
    findCoursesForUser,
    findUsersForCourse,
    enrollUserInCourse,
    unenrollUserFromCourse,
    unenrollAllUsersFromCourse,
  };
}
