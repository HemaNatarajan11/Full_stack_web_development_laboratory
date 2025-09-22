const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = "mysecret"; // use .env in production

// MongoDB connection (all lowercase)
mongoose
  .connect("mongodb://127.0.0.1:27017/todoapp", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// User schema and model
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});
const User = mongoose.model("User", UserSchema);

// Task schema and model
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});
const Task = mongoose.model("Task", TaskSchema);

// ---------------- REGISTER ----------------
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: "Username & password required" });

    const existingUser = await User.findOne({ username });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Register ERROR:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
});

// ---------------- LOGIN ----------------
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: "Username & password required" });

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (err) {
    console.error("Login ERROR:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
});

// ---------------- AUTH MIDDLEWARE ----------------
const auth = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded; // { id: user._id }
    next();
  } catch (err) {
    console.error("Auth ERROR:", err);
    res.status(401).json({ message: "Invalid token" });
  }
};

// ---------------- TASKS ----------------

// Get tasks for logged-in user
app.get("/api/tasks", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id });
    res.json(tasks);
  } catch (err) {
    console.error("Get tasks ERROR:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
});

// Add a new task
app.post("/api/tasks", auth, async (req, res) => {
  try {
    if (!req.body.title)
      return res.status(400).json({ message: "Title required" });
    const task = new Task({ title: req.body.title, userId: req.user.id });
    await task.save();
    res.json(task);
  } catch (err) {
    console.error("Add task ERROR:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
});

// Update task (edit title or completed)
app.put("/api/tasks/:id", auth, async (req, res) => {
  try {
    const updated = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Task not found" });
    res.json(updated);
  } catch (err) {
    console.error("Update task ERROR:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
});

// Delete task
app.delete("/api/tasks/:id", auth, async (req, res) => {
  try {
    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error("Delete task ERROR:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
});

// ---------------- START SERVER ----------------
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
