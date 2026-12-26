import express from "express";
import { cancelOrder, createOrder, getAllOrders, getOrderTracking, getUserOrders, updateOrderStatus } from "../controllers/checkout.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
const router = express();


router.post("/create", verifyToken, createOrder);
router.get("/", verifyToken, getUserOrders);
router.delete("/:id", verifyToken, cancelOrder)
router.get("/tracking/:id", verifyToken, getOrderTracking)
router.get("/allorders", verifyToken, getAllOrders);
router.patch("/:id", verifyToken, updateOrderStatus)

export default router