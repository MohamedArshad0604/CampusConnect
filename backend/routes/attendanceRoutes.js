import express from "express";
import {
    markAttendance,
    getMyAttendance,
    getAllAttendance
} from "../controllers/attendanceController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/mark", authorizeRoles("faculty"), markAttendance);
router.get("/my", authorizeRoles("student"), getMyAttendance);
router.get("/all", authorizeRoles("admin", "faculty"), getAllAttendance);

export default router;
