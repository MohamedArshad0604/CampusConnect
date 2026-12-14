import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    eventDate: { type: Date, required: true },
    registrationDeadline: { type: Date },
    audience: {
        type: String,
        enum: ["all", "students", "faculty"],
        default: "all"
    },
    isPublished: { type: Boolean, default: true },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        required: true
    }
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
