// Create demo accounts for a fresh LMS database.
//
// Run from the BackEnd folder:
//   npm run seed
//
// It is safe to run again. Existing demo emails are skipped, so a second
// run does not create duplicates or change anyone's password.

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Teacher = require("./models/teacherSchema");
const Student = require("./models/studentSchema");

// These can be changed with environment variables before seeding.
// The defaults match the demo buttons on the login page and README.md.
const demoPassword = process.env.DEMO_PASSWORD || "Demo1234!";
const adminEmail = process.env.DEMO_ADMIN_EMAIL || "admin@demo.com";
const teacherEmail = process.env.DEMO_TEACHER_EMAIL || "teacher@demo.com";
const studentEmail = process.env.DEMO_STUDENT_EMAIL || "student@demo.com";

async function findOrCreateTeacher(account) {
  let teacher = await Teacher.findOne({ email: account.email });

  if (teacher) {
    if (teacher.role !== account.role) {
      throw new Error(
        `${account.email} already exists as ${teacher.role}, not ${account.role}`
      );
    }

    console.log(`Skipped existing account: ${account.email}`);

    // The demo teacher must be approved, otherwise the demo cannot log in.
    if (account.role === "Teacher" && teacher.approve !== true) {
      teacher.approve = true;
      await teacher.save();
      console.log("Approved the existing demo teacher");
    }

    return teacher;
  }

  const hashedPassword = await bcrypt.hash(demoPassword, 10);
  teacher = await Teacher.create({
    name: account.name,
    email: account.email,
    password: hashedPassword,
    role: account.role,
    approve: true,
  });

  console.log(`Created ${account.role}: ${account.email}`);
  return teacher;
}

async function findOrCreateStudent(account, teacherId) {
  const existing = await Student.findOne({ email: account.email });

  if (existing) {
    console.log(`Skipped existing student: ${account.email}`);
    return existing;
  }

  const hashedPassword = await bcrypt.hash(demoPassword, 10);
  const student = await Student.create({
    name: account.name,
    email: account.email,
    password: hashedPassword,
    age: account.age,
    class: account.class,
    teacher: teacherId,
    role: "Student",
  });

  console.log(`Created Student: ${account.email}`);
  return student;
}

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Add BackEnd/.env first.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connected..");

    await findOrCreateTeacher({
      name: "Demo Admin",
      email: adminEmail,
      role: "Admin",
    });

    const teacher = await findOrCreateTeacher({
      name: "Demo Teacher",
      email: teacherEmail,
      role: "Teacher",
    });

    const students = [
      { name: "Demo Student", email: studentEmail, age: 21, class: "BSSE" },
      { name: "Ayesha Khan", email: "ayesha@demo.com", age: 20, class: "BSCS" },
      { name: "Ali Ahmed", email: "ali@demo.com", age: 22, class: "BSIT" },
      { name: "Fatima Noor", email: "fatima@demo.com", age: 21, class: "BSAI" },
    ];

    for (const student of students) {
      await findOrCreateStudent(student, teacher._id);
    }

    console.log("Seed finished. Demo accounts are ready.");
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
