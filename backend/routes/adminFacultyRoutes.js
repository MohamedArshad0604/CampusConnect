
import express from "express";

import {
    getAllFaculty,
    getFacultyById,
    updateFaculty,
    updateFacultyStatus
} from "../controllers/adminFacultyController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/", getAllFaculty);
router.get("/:id", getFacultyById);
router.put("/:id", updateFaculty);
router.patch("/:id/status", updateFacultyStatus);

export default router;
