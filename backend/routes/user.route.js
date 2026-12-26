import express from "express"
import { getAllUsers, getUserInfo, login, resetPassword, signup, updateUserInfo } from "../controllers/authentication.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { sendForgetOTP, sendOTP, verifyForgetOTP, verifyOTP } from "../controllers/EmailVerification.controller.js";
const router = express.Router();



router.post("/create", signup);
router.post("/login", login)
router.get("/", getAllUsers);
router.get("/profile", verifyToken, getUserInfo)
router.patch("/profile/update", verifyToken, updateUserInfo)
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.post("/forgot-password", sendForgetOTP)
router.post("/verify-forgot-otp", verifyForgetOTP);
router.post("/reset-password", resetPassword)

export default router;