import express from "express";
import {
    createAssignment, getAssignments, getAllAssignments,
    submitAssignment, getMySubmissions,
    getAssignmentSubmissions, gradeSubmission
} from "../controllers/assignmentController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("faculty"), createAssignment);
router.get("/", getAssignments);
router.get("/admin/all", authorizeRoles("admin"), getAllAssignments);
router.post("/:id/submit", authorizeRoles("student"), submitAssignment);
router.get("/my-submissions", authorizeRoles("student"), getMySubmissions);
router.get("/:id/submissions", authorizeRoles("faculty", "admin"), getAssignmentSubmissions);
router.patch("/submissions/:id/grade", authorizeRoles("faculty", "admin"), gradeSubmission);

export default router;
