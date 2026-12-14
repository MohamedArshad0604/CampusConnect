import express from "express";
import {
    createAnnouncement, getAnnouncements, getAllAnnouncements,
    updateAnnouncement, deleteAnnouncement
} from "../controllers/announcementController.js";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getAnnouncements);
router.get("/admin/all", authorizeRoles("admin"), getAllAnnouncements);
router.post("/", authorizeRoles("admin"), createAnnouncement);
router.put("/:id", authorizeRoles("admin"), updateAnnouncement);
router.delete("/:id", authorizeRoles("admin"), deleteAnnouncement);

export default router;
