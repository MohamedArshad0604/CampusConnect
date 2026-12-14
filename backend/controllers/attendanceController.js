import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";

export const markAttendance = async (req, res) => {
    try {
        const { studentId, subject, date, status } = req.body;

        if (!studentId || !subject || !date || !status) {
            return res.status(400).json({
                success: false,
                message: "All attendance fields are required"
            });
        }

        if (!mongoose.isValidObjectId(studentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        if (!["present", "absent", "late"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance status"
            });
        }

        if (Number.isNaN(Date.parse(date))) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance date"
            });
        }

        const student = await Student.findOne({
            _id: studentId,
            isActive: true
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Active student not found"
            });
        }

        const attendanceDate = new Date(date);
        attendanceDate.setUTCHours(0, 0, 0, 0);

        const attendance = await Attendance.create({
            student: studentId,
            faculty: req.user.id,
            subject: subject.trim(),
            date: attendanceDate,
            status
        });

        res.status(201).json({
            success: true,
            message: "Attendance marked successfully",
            attendance
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Attendance already marked for this student, subject and date"
            });
        }

        console.error(error);
        res.status(500).json({
            success: false,
            message: "Attendance marking failed"
        });
    }
};

export const getMyAttendance = async (req, res) => {
    try {
        const records = await Attendance.find({
            student: req.user.id
        })
        .populate("faculty", "name department")
        .sort({ date: -1 });

        const total = records.length;
        const attended = records.filter(
            item => ["present", "late"].includes(item.status)
        ).length;

        res.json({
            success: true,
            total,
            attended,
            percentage: total ? Number((attended / total * 100).toFixed(2)) : 0,
            attendance: records
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch attendance"
        });
    }
};

export const getAllAttendance = async (req, res) => {
    try {
        const filter = {};

        if (req.query.studentId) {
            if (!mongoose.isValidObjectId(req.query.studentId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid student ID"
                });
            }
            filter.student = req.query.studentId;
        }

        if (req.query.subject) {
            filter.subject = req.query.subject;
        }

        const records = await Attendance.find(filter)
            .populate("student", "name registerNumber department")
            .populate("faculty", "name")
            .sort({ date: -1 });

        res.json({
            success: true,
            count: records.length,
            attendance: records
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch attendance"
        });
    }
};
