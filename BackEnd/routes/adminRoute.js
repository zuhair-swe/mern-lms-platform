const express = require("express");
const router = express.Router();
const adminauth = require("../middlewares/adminauth");
const { login } = require("../controllers/loginController");
const {
  createAdmin,
  getAllStudents,
  scheduleStudentDelete,
  approveTeacher,
} = require("../controllers/adminController");

// The first admin is created by BackEnd/seed.js.
// After that, only a logged-in admin can create or approve accounts.
router.post("/create", adminauth, createAdmin);
router.post("/login", login);
router.get("/students", adminauth, getAllStudents);
router.post("/students/schedule-delete", adminauth, scheduleStudentDelete);
router.post("/approve", adminauth, approveTeacher);

// There is no cron-delete HTTP route. utils/delete.js runs inside
// the server and deletes due students directly from MongoDB.

module.exports = router;
