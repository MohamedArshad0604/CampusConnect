import jwt from "jsonwebtoken";
import Student from "../models/Student.js";
import bcrypt from "bcryptjs";


export const registerStudent = async (req, res) => {
    try {
        const {
            name,
            registerNumber,
            email,
            password,
            department,
            year
        } = req.body;

        if (!name || !registerNumber || !email || !password || !department || !year) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const existingStudent = await Student.findOne({
            $or: [
                { email: email.toLowerCase() },
                { registerNumber }
            ]
        });

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "Email or register number already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const student = await Student.create({
            name,
            registerNumber,
            email,
            password: hashedPassword,
            department,
            year
        });

        res.status(201).json({
            success: true,
            message: "Student registered successfully",
            student: {
                id: student._id,
                name: student.name,
                registerNumber: student.registerNumber,
                email: student.email,
                department: student.department,
                year: student.year
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};


export const loginStudent = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const student = await Student.findOne({
            email: email.toLowerCase()
        });

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: student._id,
                role: "student"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                registerNumber: student.registerNumber,
                department: student.department,
                year: student.year
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};


export const getStudentProfile = async (req, res) => {
    try {
        const student = await Student.findById(req.user.id)
            .select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};

