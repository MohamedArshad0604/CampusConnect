import mongoose from "mongoose";
import Event from "../models/Event.js";

export const createEvent = async (req, res) => {
    try {
        const { title, description, venue, eventDate, registrationDeadline, audience } = req.body;

        if (!title?.trim() || !description?.trim() || !venue?.trim() || !eventDate) {
            return res.status(400).json({
                success: false,
                message: "Title, description, venue and event date are required"
            });
        }

        if (Number.isNaN(Date.parse(eventDate))) {
            return res.status(400).json({
                success: false, message: "Invalid event date"
            });
        }

        const event = await Event.create({
            title, description, venue, eventDate,
            registrationDeadline, audience: audience || "all",
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true, message: "Event created successfully", event
        });
    } catch (error) {
        console.error(error);
        res.status(400).json({
            success: false, message: "Event creation failed"
        });
    }
};

export const getEvents = async (req, res) => {
    try {
        const audience = req.user.role === "student" ? "students" : "faculty";

        const events = await Event.find({
            isPublished: true,
            audience: { $in: ["all", audience] }
        }).sort({ eventDate: 1 });

        res.json({ success: true, count: events.length, events });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch events"
        });
    }
};

export const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ eventDate: 1 });
        res.json({ success: true, count: events.length, events });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Unable to fetch events"
        });
    }
};

export const updateEvent = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false, message: "Invalid event ID"
            });
        }

        const allowed = [
            "title", "description", "venue", "eventDate",
            "registrationDeadline", "audience", "isPublished"
        ];
        const updates = {};

        for (const field of allowed) {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id, updates, { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({
                success: false, message: "Event not found"
            });
        }

        res.json({ success: true, message: "Event updated", event });
    } catch (error) {
        res.status(400).json({
            success: false, message: "Event update failed"
        });
    }
};

export const deleteEvent = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false, message: "Invalid event ID"
            });
        }

        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false, message: "Event not found"
            });
        }

        res.json({ success: true, message: "Event deleted" });
    } catch (error) {
        res.status(500).json({
            success: false, message: "Event deletion failed"
        });
    }
};
