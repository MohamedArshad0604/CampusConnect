
import express from "express";

import {
    getAllStudents,
    getStudentById,
    updateStudent,
    updateStudentStatus
} from "../controllers/adminStudentController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/", getAllStudents);
router.get("/:id", getStudentById);
router.put("/:id", updateStudent);
router.patch("/:id/status", updateStudentStatus);

export default router;
