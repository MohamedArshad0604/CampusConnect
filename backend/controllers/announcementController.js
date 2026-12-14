import mongoose from "mongoose";
import Announcement from "../models/Announcement.js";

export const createAnnouncement = async (req, res) => {
    try {
        const { title, message, audience } = req.body;

        if (!title?.trim() || !message?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title and message are required"
            });
        }

        const announcement = await Announcement.create({
            title, message, audience: audience || "all",
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true, message: "Announcement created",
            announcement
        });
    } catch (error) {
        console.error(error);
        res.status(400).json({
            success: false, message: "Announcement creation failed"
        });
    }
};

export const getAnnouncements = async (req, res) => {
    try {
        const role = req.user.role;
        const audience = role === "student" ? "students" : "faculty";

        const announcements = await Announcement.find({
            isPublished: true,
            audience: { $in: ["all", audience] }
        }).sort({ createdAt: -1 }).populate("createdBy", "name");

        res.json({
            success: true, count: announcements.length, announcements
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false, message: "Unable to fetch announcements"
        });
    }
};

export const getAllAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .sort({ createdAt: -1 })
            .populate("createdBy", "name");

        res.json({
            success: true, count: announcements.length, announcements
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch announcements"
        });
    }
};

export const updateAnnouncement = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false, message: "Invalid announcement ID"
            });
        }

        const allowed = ["title", "message", "audience", "isPublished"];
        const updates = {};

        for (const field of allowed) {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        }

        const announcement = await Announcement.findByIdAndUpdate(
            req.params.id, updates, { new: true, runValidators: true }
        );

        if (!announcement) {
            return res.status(404).json({
                success: false, message: "Announcement not found"
            });
        }

        res.json({
            success: true, message: "Announcement updated", announcement
        });
    } catch (error) {
        res.status(400).json({
            success: false, message: "Announcement update failed"
        });
    }
};

export const deleteAnnouncement = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false, message: "Invalid announcement ID"
            });
        }

        const announcement = await Announcement.findByIdAndDelete(req.params.id);

        if (!announcement) {
            return res.status(404).json({
                success: false, message: "Announcement not found"
            });
        }

        res.json({
            success: true, message: "Announcement deleted"
        });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Announcement deletion failed"
        });
    }
};
