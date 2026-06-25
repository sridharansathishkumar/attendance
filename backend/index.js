import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ================= STUDENT SCHEMA =================

const studentSchema = new mongoose.Schema({
  rollNo: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
});

const Student = mongoose.model("Student", studentSchema);

// ================= ATTENDANCE SCHEMA =================

const attendanceSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["P", "A"],
    required: true,
  },
});

const Attendance = mongoose.model("Attendance", attendanceSchema);

// ================= ROUTES =================

app.get("/", (req, res) => {
  res.send("Server Running Successfully");
});

// Get Students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ rollNo: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Add Student
app.post("/students", async (req, res) => {
  try {
    const student = await Student.create({
      rollNo: req.body.rollNo,
      name: req.body.name,
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Save Attendance
app.post("/attendance", async (req, res) => {
  try {
    const { studentId, date, status } = req.body;

    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date },
      { studentId, date, status },
      {
        new: true,
        upsert: true,
      }
    );

    res.json(attendance);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Get Attendance
app.get("/attendance", async (req, res) => {
  try {
    const attendance = await Attendance.find().populate("studentId");

    res.json(attendance);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Reset Attendance
app.delete("/attendance/today", async (req, res) => {
  try {
    await Attendance.deleteMany({});

    res.json({
      message: "Attendance reset successfully",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// ================= DATABASE + SERVER =================

const PORT = process.env.PORT || 3000;

console.log("MONGO_URI:", process.env.MONGO_URI);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:");
    console.error(error);
  });