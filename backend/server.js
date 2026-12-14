import adminStudentRoutes from "./routes/adminStudentRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import adminRoutes from "./routes/adminRoutes.js";
import connectDB from "./config/db.js";
import studentRoutes from "./routes/studentRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import adminFacultyRoutes from "./routes/adminFacultyRoutes.js";


import announcementRoutes from "./routes/announcementRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";

import attendanceRoutes from "./routes/attendanceRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import eventRegistrationRoutes from "./routes/eventRegistrationRoutes.js";

import facultyStudentDirectoryRoutes from "./routes/facultyStudentDirectoryRoutes.js";
dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());
app.use("/api/faculty-directory", facultyStudentDirectoryRoutes);
app.use("/api/event-registrations", eventRegistrationRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/attendance", attendanceRoutes);

app.use("/api/announcements", announcementRoutes);
app.use("/api/events", eventRoutes);

app.use("/api/students", studentRoutes);
app.use("/api/faculty", facultyRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to CampusConnect API");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CampusConnect Backend is Running!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`CampusConnect server running on port ${PORT}`);
    });
};

startServer();
app.use("/api/admin", adminRoutes);
app.use("/api/admin/students", adminStudentRoutes);
app.use("/api/admin/faculty", adminFacultyRoutes);




