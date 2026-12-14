import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";

export const registerForEvent = async (req, res) => {
    try {
        const { eventId } = req.body;

        if (!eventId) {
            return res.status(400).json({
                success: false,
                message: "Event ID is required"
            });
        }

        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const registration = await EventRegistration.create({
            event: eventId,
            student: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Successfully registered for event",
            registration
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You are already registered for this event"
            });
        }

        res.status(500).json({
            success: false,
            message: "Event registration failed"
        });
    }
};

export const getMyEventRegistrations = async (req, res) => {
    try {
        const registrations = await EventRegistration.find({
            student: req.user.id
        }).populate("event");

        res.status(200).json({
            success: true,
            count: registrations.length,
            registrations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch registrations"
        });
    }
};

export const cancelEventRegistration = async (req, res) => {
    try {
        const registration = await EventRegistration.findOneAndDelete({
            _id: req.params.id,
            student: req.user.id
        });

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: "Registration not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Event registration cancelled"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to cancel registration"
        });
    }
};

export const getAllEventRegistrations = async (req, res) => {
    try {
        const filter = {};

        if (req.query.eventId) {
            filter.event = req.query.eventId;
        }

        const registrations = await EventRegistration.find(filter)
            .populate("event")
            .populate("student", "name registerNumber email department");

        res.status(200).json({
            success: true,
            count: registrations.length,
            registrations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch event registrations"
        });
    }
};
