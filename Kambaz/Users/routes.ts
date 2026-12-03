import UsersDao from "./dao";

// Never send the password back to the browser.
const withoutPassword = (user) => {
  if (!user) return user;
  const plain = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete plain.password;
  return plain;
};

export default function UserRoutes(app) {
  const dao = UsersDao();

  const signup = async (req, res) => {
    const existing = await dao.findUserByUsername(req.body.username);
    if (existing) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    const currentUser = withoutPassword(
      await dao.createUser({ role: "STUDENT", ...req.body }),
    );
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };
  const signin = async (req, res) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session["currentUser"] = withoutPassword(currentUser);
    res.json(req.session["currentUser"]);
  };
  const signout = async (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };
  const profile = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  const findAllUsers = async (req, res) => {
    const { role, name } = req.query;
    if (role) {
      res.json(await dao.findUsersByRole(role));
      return;
    }
    if (name) {
      res.json(await dao.findUsersByPartialName(name));
      return;
    }
    res.json(await dao.findAllUsers());
  };
  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    if (!user) {
      res.status(404).json({ message: `User ${req.params.userId} not found` });
      return;
    }
    res.json(user);
  };
  const createUser = async (req, res) => {
    try {
      res.json(withoutPassword(await dao.createUser(req.body)));
    } catch (e) {
      res.status(400).json({ message: (e as Error).message });
    }
  };
  const deleteUser = async (req, res) => {
    const status = await dao.deleteUser(req.params.userId);
    res.json(status);
  };
  const updateUser = async (req, res) => {
    const { userId } = req.params;
    const userUpdates = req.body;
    await dao.updateUser(userId, userUpdates);
    const updatedUser = await dao.findUserById(userId);
    // keep the session copy in sync when users edit themselves
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId && updatedUser) {
      req.session["currentUser"] = withoutPassword(updatedUser);
    }
    res.json(updatedUser);
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users/profile", profile);
  app.get("/api/users", findAllUsers);
  app.post("/api/users", createUser);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
