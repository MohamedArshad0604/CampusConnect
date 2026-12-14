import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    faculty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Faculty",
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["present", "absent", "late"],
        required: true
    }
}, { timestamps: true });

attendanceSchema.index(
    { student: 1, subject: 1, date: 1 },
    { unique: true }
);

export default mongoose.model("Attendance", attendanceSchema);
