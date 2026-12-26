import express from "express";

import {
    createRazorpayOrder,
    verifyRazorpayPayment
} from "../Controllers/paymentController.js";

import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/create", createRazorpayOrder);

router.post("/verify",verifyToken, verifyRazorpayPayment);

export default router;