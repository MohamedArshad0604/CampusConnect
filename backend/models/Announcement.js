import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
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

export default mongoose.model("Announcement", announcementSchema);
