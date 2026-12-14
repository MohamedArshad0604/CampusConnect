import mongoose from "mongoose";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";

export const createAssignment = async (req, res) => {
    try {
        const { title, description, subject, dueDate } = req.body;

        if (!title?.trim() || !description?.trim() || !subject?.trim() || !dueDate) {
            return res.status(400).json({
                success: false, message: "All assignment fields are required"
            });
        }

        if (Number.isNaN(Date.parse(dueDate))) {
            return res.status(400).json({
                success: false, message: "Invalid due date"
            });
        }

        const assignment = await Assignment.create({
            title, description, subject, dueDate,
            faculty: req.user.id
        });

        res.status(201).json({
            success: true, message: "Assignment created", assignment
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false, message: "Assignment creation failed"
        });
    }
};

export const getAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({
            dueDate: { $gte: new Date("2000-01-01") }
        })
        .populate("faculty", "name department")
        .sort({ dueDate: 1 });

        res.json({
            success: true, count: assignments.length, assignments
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch assignments"
        });
    }
};

export const getAllAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .populate("faculty", "name department")
            .sort({ createdAt: -1 });

        res.json({
            success: true, count: assignments.length, assignments
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch assignments"
        });
    }
};

export const submitAssignment = async (req, res) => {
    try {
        const { submissionText } = req.body;
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false, message: "Invalid assignment ID"
            });
        }

        if (!submissionText?.trim()) {
            return res.status(400).json({
                success: false, message: "Submission text is required"
            });
        }

        const assignment = await Assignment.findById(id);

        if (!assignment) {
            return res.status(404).json({
                success: false, message: "Assignment not found"
            });
        }

        if (new Date() > assignment.dueDate) {
            return res.status(400).json({
                success: false, message: "Assignment deadline has passed"
            });
        }

        const submission = await Submission.create({
            assignment: id,
            student: req.user.id,
            submissionText
        });

        res.status(201).json({
            success: true, message: "Assignment submitted", submission
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false, message: "Already submitted this assignment"
            });
        }

        res.status(500).json({
            success: false, message: "Submission failed"
        });
    }
};

export const getMySubmissions = async (req, res) => {
    try {
        const submissions = await Submission.find({
            student: req.user.id
        })
        .populate("assignment", "title subject dueDate")
        .sort({ submittedAt: -1 });

        res.json({
            success: true, count: submissions.length, submissions
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch submissions"
        });
    }
};

export const getAssignmentSubmissions = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false, message: "Invalid assignment ID"
            });
        }

        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false, message: "Assignment not found"
            });
        }

        if (req.user.role === "faculty" &&
            assignment.faculty.toString() !== req.user.id) {
            return res.status(403).json({
                success: false, message: "Not your assignment"
            });
        }

        const submissions = await Submission.find({
            assignment: req.params.id
        })
        .populate("student", "name registerNumber email")
        .sort({ submittedAt: -1 });

        res.json({
            success: true, count: submissions.length, submissions
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch submissions"
        });
    }
};

export const gradeSubmission = async (req, res) => {
    try {
        const { marks, feedback } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false, message: "Invalid submission ID"
            });
        }

        if (typeof marks !== "number" || marks < 0 || marks > 100) {
            return res.status(400).json({
                success: false, message: "Marks must be between 0 and 100"
            });
        }

        const submission = await Submission.findById(req.params.id)
            .populate("assignment");

        if (!submission) {
            return res.status(404).json({
                success: false, message: "Submission not found"
            });
        }

        if (req.user.role === "faculty" &&
            submission.assignment.faculty.toString() !== req.user.id) {
            return res.status(403).json({
                success: false, message: "Not authorized to grade this submission"
            });
        }

        submission.marks = marks;
        submission.feedback = feedback || "";
        await submission.save();

        res.json({
            success: true, message: "Submission graded", submission
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Grading failed"
        });
    }
};
