
import Faculty from "../models/Faculty.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Faculty Registration
export const registerFaculty = async (req, res) => {
    try {
        const {
            name,
            employeeId,
            email,
            password,
            department,
            designation
        } = req.body;

        if (!name || !employeeId || !email || !password || !department || !designation) {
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

        const existingFaculty = await Faculty.findOne({
            $or: [
                { email: email.toLowerCase() },
                { employeeId }
            ]
        });

        if (existingFaculty) {
            return res.status(409).json({
                success: false,
                message: "Email or employee ID already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const faculty = await Faculty.create({
            name,
            employeeId,
            email,
            password: hashedPassword,
            department,
            designation
        });

        res.status(201).json({
            success: true,
            message: "Faculty registered successfully",
            faculty: {
                id: faculty._id,
                name: faculty.name,
                employeeId: faculty.employeeId,
                email: faculty.email,
                department: faculty.department,
                designation: faculty.designation
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Faculty registration failed"
        });
    }
};

// Faculty Login
export const loginFaculty = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const faculty = await Faculty.findOne({
            email: email.toLowerCase()
        });

        if (!faculty) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            faculty.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: faculty._id,
                role: "faculty"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            success: true,
            message: "Faculty login successful",
            token,
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                employeeId: faculty.employeeId,
                department: faculty.department,
                designation: faculty.designation
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Faculty login failed"
        });
    }
};
