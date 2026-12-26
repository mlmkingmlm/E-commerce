import ReviewModel from "../Models/review.module.js";
import CheckoutModel from "../Models/checkout.module.js";


// ==========================================
// CREATE REVIEW
// ==========================================

export const createReview = async (req, res) => {

    try {

        const {
            product,
            order,
            rating,
            review
        } = req.body;


        // -----------------------------
        // Required fields
        // -----------------------------

        if (
            !product ||
            !order ||
            !rating ||
            !review
        ) {

            return res.status(400).json({
                success: false,
                message: "All review fields are required"
            });

        }


        // -----------------------------
        // Rating validation
        // -----------------------------

        if (
            Number(rating) < 1 ||
            Number(rating) > 5
        ) {

            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5"
            });

        }


        // -----------------------------
        // Find user's order
        // -----------------------------

        const orderData =
            await CheckoutModel.findOne({
                _id: order,
                user: req.user._id
            });

            console.log(orderData)

        if (!orderData) {

            return res.status(404).json({
                success: false,
                message: "Order not found"
            });

        }


        // -----------------------------
        // Order must be Delivered
        // -----------------------------

        if (
            orderData.orderStatus !== "Delivered"
        ) {

            return res.status(400).json({
                success: false,
                message:
                    "You can review a product only after delivery"
            });

        }


        // -----------------------------
        // Check product exists
        // in this order
        // -----------------------------

        const purchasedProduct =
            orderData.products.find(
                item =>
                    item.product.toString() ===
                    product.toString()
            );


        if (!purchasedProduct) {

            return res.status(403).json({
                success: false,
                message:
                    "You cannot review a product you did not purchase"
            });

        }


        // -----------------------------
        // Check duplicate review
        // -----------------------------

        const existingReview =
            await ReviewModel.findOne({
                user: req.user._id,
                product,
                order
            });


        if (existingReview) {

            return res.status(400).json({
                success: false,
                message:
                    "You have already reviewed this product for this order"
            });

        }


        // -----------------------------
        // Create review
        // -----------------------------

        const newReview =
            await ReviewModel.create({

                user: req.user._id,

                product,

                order,

                rating: Number(rating),

                review: review.trim()

            });


        // -----------------------------
        // Populate response
        // -----------------------------

        const populatedReview =
            await ReviewModel.findById(
                newReview._id
            )
                .populate(
                    "user",
                    "name email"
                )
                .populate(
                    "product",
                    "name pic finalPrice"
                );


        return res.status(201).json({

            success: true,

            message:
                "Review submitted successfully",

            resultObj: populatedReview

        });


    } catch (error) {

        console.error(
            "Create Review Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

export const getProductReviews = async (req, res) => {

    try {

        const { productId } = req.params;
        console.log(productId)


        const reviews =
            await ReviewModel.find({
                product: productId
            })
                .populate(
                    "user",
                    "name"
                )
                .sort({
                    createdAt: -1
                });

                console.log(reviews)


        // -----------------------------
        // Average rating
        // -----------------------------

        const totalReviews =
            reviews.length;


        const averageRating =
            totalReviews > 0
                ? (
                    reviews.reduce(
                        (sum, item) =>
                            sum + item.rating,
                        0
                    ) / totalReviews
                ).toFixed(1)
                : 0;


        return res.status(200).json({

            success: true,

            resultObj: {

                reviews,

                totalReviews,

                averageRating

            }

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


export const updateReview = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            rating,
            review
        } = req.body;


        if (
            !rating ||
            rating < 1 ||
            rating > 5
        ) {

            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5"
            });

        }


        const existingReview =
            await ReviewModel.findOne({
                _id: id,
                user: req.user._id
            });


        if (!existingReview) {

            return res.status(404).json({
                success: false,
                message: "Review not found"
            });

        }


        existingReview.rating =
            Number(rating);

        existingReview.review =
            review.trim();


        await existingReview.save();


        return res.status(200).json({

            success: true,

            message:
                "Review updated successfully",

            resultObj: existingReview

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

export const deleteReview = async (req, res) => {

    try {

        const { id } = req.params;


        const review =
            await ReviewModel.findOneAndDelete({

                _id: id,

                user: req.user._id

            });


        if (!review) {

            return res.status(404).json({

                success: false,

                message: "Review not found"

            });

        }


        return res.status(200).json({

            success: true,

            message:
                "Review deleted successfully"

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};