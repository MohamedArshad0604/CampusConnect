
import mongoose from "mongoose";
import Faculty from "../models/Faculty.js";

// Get all faculty
export const getAllFaculty = async (req, res) => {
    try {
        const faculty = await Faculty.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: faculty.length,
            faculty
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch faculty"
        });
    }
};

// Get faculty by ID
export const getFacultyById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid faculty ID"
            });
        }

        const faculty = await Faculty.findById(req.params.id)
            .select("-password");

        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: "Faculty not found"
            });
        }

        res.status(200).json({
            success: true,
            faculty
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch faculty"
        });
    }
};

// Update faculty
export const updateFaculty = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid faculty ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "department",
            "designation",
            "employeeId"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.email) {
            updates.email = updates.email.toLowerCase().trim();
        }

        const faculty = await Faculty.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        ).select("-password");

        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: "Faculty not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Faculty updated successfully",
            faculty
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Faculty update failed. Check duplicate email or employee ID."
        });
    }
};

// Activate or deactivate faculty
export const updateFacultyStatus = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid faculty ID"
            });
        }

        if (typeof req.body.isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        const faculty = await Faculty.findByIdAndUpdate(
            req.params.id,
            { isActive: req.body.isActive },
            { new: true, runValidators: true }
        ).select("-password");

        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: "Faculty not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Faculty status updated",
            faculty
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update faculty status"
        });
    }
};
