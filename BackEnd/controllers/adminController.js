const Teacher = require("../models/teacherSchema");
const Student = require("../models/studentSchema")
const bcrypt = require("bcrypt");
const sendEmail = require("../utils/sendMail");

exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if email exists
    const existing = await Teacher.findOne({ email });
    if (existing) return res.status(400).json({ message: "Admin already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin
    await Teacher.create({
      name,
      email,
      password: hashedPassword,
      role: "Admin",
      approve: true
    });

    res.status(201).json({ message: "Admin created successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    // ✅ ADMIN QUERY (NO teacher filter)
    const query = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    };

    const students = await Student.find(query)
      .select("-password")
      .populate("teacher", "name email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalStudents = await Student.countDocuments(query);

    res.json({
      students,
      totalPages: Math.ceil(totalStudents / limit),
      currentPage: page,
      totalStudents,
    });
  } catch (err) {
    console.error("Fetch students error:", err);
    res.status(500).json({ message: "Failed to fetch students" });
  }
};
exports.scheduleStudentDelete = async (req, res) => {
  try {
    const { studentIds, delayMs } = req.body;

    if (!studentIds || studentIds.length === 0) {
      return res.status(400).json({ message: "No students selected" });
    }


    const delay = Number(delayMs);
    if (!delay || delay <= 0) {
      return res.status(400).json({ message: "Please set a valid delay time" });
    }

    const now = new Date();
    const deleteAfter = new Date(Date.now() + delay);

    await Student.updateMany(
      { _id: { $in: studentIds } },
      {
        pendingDelete: true,
        deleteRequestedAt: now,
        deleteAfter: deleteAfter,
      }
    );

    const totalSeconds = Math.round(delay / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    res.json({
      message: `Delete scheduled in ${hours} hours ${minutes} minutes ${seconds} seconds. The hourly cron job will remove the students after that time.`,
      deleteAfter,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to schedule delete" });
  }
};

exports.approveTeacher = async (req, res) => {
  const { email } = req.body;

  try {
    const teacher = await Teacher.findOne({ email });

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    if (teacher.approve === true) {
      return res.status(200).json({ message: "Teacher already approved" });
    }

    await Teacher.updateOne(
      { email: email },        //  filter
      { $set: { approve: true } } //  update
    );

    let emailSent = true;
    try {
      await sendEmail(
        email,
        "Welcome to LMS Portal",
        `Hello ${teacher.name},

  You have been successfully Approved as a Teacher.

  LOGIN with given email.
  Email: ${email},

  Regards,
  Learning Management System 
      (ZUHAIR HUSSAIN)`
      );
    } catch (emailError) {
      emailSent = false;
      console.error("Approval email could not be sent:", emailError.message);
    }
    return res.status(200).json({
      message: emailSent
        ? "Teacher approved successfully"
        : "Teacher approved successfully. Email could not be sent - check EMAIL_USER / EMAIL_PASS",
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Approved failed" });
  }
};
