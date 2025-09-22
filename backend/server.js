const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
<<<<<<< HEAD
=======
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
>>>>>>> 64e20ec65076fac0ec464706246524f3eb9126eb
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
<<<<<<< HEAD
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
=======
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose
  .connect("mongodb://localhost:27017/portfolio", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// Schemas
const bioSchema = new mongoose.Schema({
  name: String,
  title: String,
  description: String,
});

const skillSchema = new mongoose.Schema({
  name: String,
});

const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  github: String,
});

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  email: { type: String, unique: true, required: true },
  password: String,
});

// Models
const Bio = mongoose.model("Bio", bioSchema, "bio");
const Skill = mongoose.model("Skill", skillSchema, "skills");
const Project = mongoose.model("Project", projectSchema, "projects");
const User = mongoose.model("User", userSchema, "users");

// JWT secret (use env var in production)
const JWT_SECRET = "your_jwt_secret_key";

// ====== AUTH ROUTES ======

// Signup Route
app.post("/api/signup", async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res.status(400).json({ error: "Username, email and password required" });

  const existingUser = await User.findOne({ $or: [{ username }, { email }] });
  if (existingUser)
    return res.status(400).json({ error: "Username or email already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, email, password: hashedPassword });
  await user.save();
  res.json({ message: "Signup successful" });
});

// Login Route
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "Username and password required" });

  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ token, message: "Login successful" });
});

// Auth Middleware
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// Example protected route
app.get("/api/dashboard", authMiddleware, (req, res) => {
  res.json({ message: "Welcome to your dashboard!" });
});

// ====== BIO ROUTES ======
app.get("/api/bio", async (req, res) => {
  const bio = await Bio.find();
  res.json(bio);
});

app.post("/api/bio", async (req, res) => {
  const newBio = new Bio(req.body);
  await newBio.save();
  res.json(newBio);
});

app.put("/api/bio/:id", async (req, res) => {
  const updated = await Bio.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated);
});

app.delete("/api/bio/:id", async (req, res) => {
  await Bio.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

// ====== SKILLS ROUTES ======
app.get("/api/skills", async (req, res) => {
  const skills = await Skill.find();
  res.json(skills);
});

app.post("/api/skills", async (req, res) => {
  const newSkill = new Skill(req.body);
  await newSkill.save();
  res.json(newSkill);
});

app.put("/api/skills/:id", async (req, res) => {
  const updated = await Skill.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated);
});

app.delete("/api/skills/:id", async (req, res) => {
  await Skill.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

// ====== PROJECTS ROUTES ======
app.get("/api/projects", async (req, res) => {
  const projects = await Project.find();
  res.json(projects);
});

app.post("/api/projects", async (req, res) => {
  const newProject = new Project(req.body);
  await newProject.save();
  res.json(newProject);
});

app.put("/api/projects/:id", async (req, res) => {
  const updated = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated);
});

app.delete("/api/projects/:id", async (req, res) => {
  await Project.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

// ====== CONTACT ROUTE WITH NODEMAILER ======
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;

  if (
    !name ||
    !name.trim() ||
    !email ||
    !email.trim() ||
    !message ||
    !message.trim()
  ) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  // Configure Nodemailer transporter (use environment variables in production)
  let transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "yourgmail@gmail.com", // replace with your email
      pass: "yourapppassword",     // replace with your app password
    },
  });

  const mailOptions = {
    from: email,
    to: "yourgmail@gmail.com", // replace with your email
    subject: `Portfolio Contact from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: "Message sent successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to send email", details: error.message });
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
>>>>>>> 64e20ec65076fac0ec464706246524f3eb9126eb
