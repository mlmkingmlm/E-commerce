import express from "express";
import { createMainCategory, deleteMainCategory, getMainCategory, updateMainCategory } from "../controllers/mainCategory.controller.js";
import upload from "../middleware/upload.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/create", verifyToken, upload.single("pic"), createMainCategory);
router.get("/", verifyToken, getMainCategory);
router.patch("/:id", upload.single("pic"), updateMainCategory);
router.delete("/:id", deleteMainCategory);

export default router;