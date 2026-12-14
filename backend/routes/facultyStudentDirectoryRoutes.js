import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import { getFacultyStudents } from "../controllers/facultyStudentController.js";

const router = express.Router();

router.get("/students", protect, authorizeRoles("faculty"), getFacultyStudents);

export default router;
