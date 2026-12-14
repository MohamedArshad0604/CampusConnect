import Student from "../models/Student.js";

export const getFacultyStudents = async (req, res) => {
    try {
        const students = await Student.find({ isActive: true })
            .select("-password")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch students"
        });
    }
};
