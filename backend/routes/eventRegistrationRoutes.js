import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
    registerForEvent,
    getMyEventRegistrations,
    cancelEventRegistration,
    getAllEventRegistrations
} from "../controllers/eventRegistrationController.js";

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("student"), registerForEvent);
router.get("/my", authorizeRoles("student"), getMyEventRegistrations);
router.delete("/:id", authorizeRoles("student"), cancelEventRegistration);
router.get("/all", authorizeRoles("admin"), getAllEventRegistrations);

export default router;
