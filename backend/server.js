const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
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