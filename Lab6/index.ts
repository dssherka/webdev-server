import mongoose from "mongoose";
import TodosDao from "./dao";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app) {
  const dao = TodosDao();

  // Reports whether Mongoose is connected and whether the env var is set (§6.2.2).
  const status = (req, res) => {
    const configured = !!process.env.DATABASE_CONNECTION_STRING;
    const readyState = mongoose.connection.readyState;
    res.json({
      mongo: readyState === 1,
      configured,
      state: STATES[readyState] ?? "unknown",
      database: mongoose.connection.name ?? null,
      note: configured
        ? undefined
        : "DATABASE_CONNECTION_STRING not set; using the local fallback",
    });
  };

  const findTodos = async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      res.json(await dao.findTodosByCompleted(completed === "true"));
      return;
    }
    res.json(await dao.findAllTodos());
  };
  const findTodoById = async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.todoId} not found` });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req, res) => {
    try {
      res.json(await dao.createTodo(req.body));
    } catch (e) {
      res.status(400).json({ message: (e as Error).message });
    }
  };
  const updateTodo = async (req, res) => {
    const { todoId } = req.params;
    const status = await dao.updateTodo(todoId, req.body);
    if (status.matchedCount === 0) {
      res.status(404).json({ message: `Unable to update Todo ${todoId}` });
      return;
    }
    res.json(await dao.findTodoById(todoId));
  };
  const deleteTodo = async (req, res) => {
    const status = await dao.deleteTodo(req.params.todoId);
    if (status.deletedCount === 0) {
      res.status(404).json({ message: `Unable to delete Todo ${req.params.todoId}` });
      return;
    }
    res.json(status);
  };

  app.get("/lab6/status", status);
  app.get("/lab6/todos", findTodos);
  app.post("/lab6/todos", createTodo);
  app.get("/lab6/todos/:todoId", findTodoById);
  app.put("/lab6/todos/:todoId", updateTodo);
  app.delete("/lab6/todos/:todoId", deleteTodo);
}
