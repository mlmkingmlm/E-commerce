import express from "express";

import {
    createReview,
    getProductReviews,
    updateReview,
    deleteReview
} from "../Controllers/review.controller.js";

import { verifyToken } from "../middleware/verifyToken.js"


const router = express.Router();


// Create Review
router.post(
    "/create",
    verifyToken,
    createReview
);


// Get Product Reviews
router.get(
    "/product/:productId",
    getProductReviews
);


// Update Review
router.patch(
    "/:id",
    verifyToken,
    updateReview
);


// Delete Review
router.delete(
    "/:id",
    verifyToken,
    deleteReview
);


export default router;