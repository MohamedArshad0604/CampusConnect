import express from "express";
import {
    createEvent, getEvents, getAllEvents, updateEvent, deleteEvent
} from "../controllers/eventController.js";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getEvents);
router.get("/admin/all", authorizeRoles("admin"), getAllEvents);
router.post("/", authorizeRoles("admin"), createEvent);
router.put("/:id", authorizeRoles("admin"), updateEvent);
router.delete("/:id", authorizeRoles("admin"), deleteEvent);

export default router;
