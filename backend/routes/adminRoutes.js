
import express from "express";

import {
    loginAdmin,
    getAdminProfile
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);

router.get(
    "/profile",
    protect,
    authorizeRoles("admin"),
    getAdminProfile
);

export default router;
