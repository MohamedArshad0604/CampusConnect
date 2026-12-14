
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "./models/Admin.js";

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "admin@campusconnect.com";

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const password = process.env.ADMIN_INITIAL_PASSWORD;

        if (!password || password.length < 12) {
            throw new Error("Set a strong ADMIN_INITIAL_PASSWORD in .env");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.create({
            name: "CampusConnect Administrator",
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation error:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
