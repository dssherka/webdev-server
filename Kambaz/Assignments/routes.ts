import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app, db) {
  const dao = AssignmentsDao(db);

  const findAssignmentsForCourse = (req, res) => {
    res.json(dao.findAssignmentsForCourse(req.params.courseId));
  };
  const findAssignmentById = (req, res) => {
    const assignment = dao.findAssignmentById(req.params.assignmentId);
    if (!assignment) {
      res.status(404).json({ message: `Assignment ${req.params.assignmentId} not found` });
      return;
    }
    res.json(assignment);
  };
  const createAssignmentForCourse = (req, res) => {
    const { courseId } = req.params;
    res.json(dao.createAssignment({ ...req.body, course: courseId }));
  };
  const deleteAssignment = (req, res) => {
    dao.deleteAssignment(req.params.assignmentId);
    res.sendStatus(200);
  };
  const updateAssignment = (req, res) => {
    const assignment = dao.updateAssignment(req.params.assignmentId, req.body);
    if (!assignment) {
      res.status(404).json({ message: `Assignment ${req.params.assignmentId} not found` });
      return;
    }
    res.json(assignment);
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.get("/api/assignments/:assignmentId", findAssignmentById);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
  app.put("/api/assignments/:assignmentId", updateAssignment);
}
