import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();

  const findAssignmentsForCourse = async (req, res) => {
    res.json(await dao.findAssignmentsForCourse(req.params.courseId));
  };
  const findAssignmentById = async (req, res) => {
    const assignment = await dao.findAssignmentById(req.params.assignmentId);
    if (!assignment) {
      res.status(404).json({ message: `Assignment ${req.params.assignmentId} not found` });
      return;
    }
    res.json(assignment);
  };
  const createAssignmentForCourse = async (req, res) => {
    const { courseId } = req.params;
    res.json(await dao.createAssignment({ ...req.body, course: courseId }));
  };
  const deleteAssignment = async (req, res) => {
    res.send(await dao.deleteAssignment(req.params.assignmentId));
  };
  const updateAssignment = async (req, res) => {
    const { assignmentId } = req.params;
    await dao.updateAssignment(assignmentId, req.body);
    res.json(await dao.findAssignmentById(assignmentId));
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.get("/api/assignments/:assignmentId", findAssignmentById);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
