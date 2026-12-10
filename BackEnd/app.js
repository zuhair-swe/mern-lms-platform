const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
require("./utils/delete");
// Cron jobs run inside the server, not through HTTP.

const connectDB = require("./config/mongoDb");

const teacherRoutes = require("./routes/teacherRoute");
const studentRoutes = require("./routes/studentRoute");
const adminRoute = require("./routes/adminRoute");
const app = express();

// Locally this is the Vite address. On Render, set FRONTEND_URL
// to the exact Vercel address, without a trailing slash.
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({ origin: frontendUrl }));
app.use(express.json());

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Login will not work until it is added.");
}

app.get("/", (req, res) => {
  res.json({ message: "LMS backend is running" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/admin", adminRoute);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
