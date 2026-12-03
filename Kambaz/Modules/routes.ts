import ModulesDao from "./dao";

export default function ModuleRoutes(app) {
  const dao = ModulesDao();

  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;
    res.json(await dao.findModulesForCourse(courseId));
  };
  const createModuleForCourse = async (req, res) => {
    const { courseId } = req.params;
    const created = await dao.createModule({ ...req.body, course: courseId });
    res.json(created);
  };
  const deleteModule = async (req, res) => {
    res.send(await dao.deleteModule(req.params.moduleId));
  };
  const updateModule = async (req, res) => {
    const { moduleId } = req.params;
    await dao.updateModule(moduleId, req.body);
    res.json(await dao.findModuleById(moduleId));
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.delete("/api/modules/:moduleId", deleteModule);
  app.put("/api/modules/:moduleId", updateModule);
}
