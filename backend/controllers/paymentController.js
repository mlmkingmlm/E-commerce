import Razorpay from "razorpay";
import { createHmac } from "node:crypto";
import CheckoutModel from "../Models/checkout.module.js";
import ProductModel from "../Models/product.model.js";

import {
    createOrderAndCompletePurchase
} from "../services/orderService.js";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});


// ==========================================
// CREATE RAZORPAY ORDER
// ==========================================

export const createRazorpayOrder = async (req, res) => {
    try {

        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid amount"
            });
        }

        const options = {
            amount: Math.round(amount * 100),
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);

        return res.status(200).json({
            success: true,
            message: "Razorpay order created successfully",
            resultObj: order
        });

    } catch (error) {

        console.error(
            "Razorpay Create Order Error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// ==========================================
// VERIFY PAYMENT + VALIDATE AMOUNT + CREATE ORDER
// ==========================================

export const verifyRazorpayPayment = async (req, res) => {

    try {

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            address,
            products
        } = req.body;


        // ==========================================
        // 1. REQUIRED PAYMENT DATA
        // ==========================================

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {

            return res.status(400).json({
                success: false,
                message: "Payment details are missing"
            });

        }


        // ==========================================
        // 2. REQUIRED ORDER DATA
        // ==========================================

        if (
            !address ||
            !products ||
            !Array.isArray(products) ||
            products.length === 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Order details are missing"
            });

        }


        // ==========================================
        // 3. VERIFY RAZORPAY SIGNATURE
        // ==========================================

        const body =
            razorpay_order_id +
            "|" +
            razorpay_payment_id;


        const expectedSignature = createHmac(
            "sha256",
            process.env.RAZORPAY_KEY_SECRET
        )
            .update(body)
            .digest("hex");


        if (
            expectedSignature !==
            razorpay_signature
        ) {

            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            });

        }


        // ==========================================
        // 4. CHECK DUPLICATE PAYMENT
        // ==========================================

        const existingOrder =
            await CheckoutModel.findOne({
                razorpayPaymentId:
                    razorpay_payment_id
            });


        if (existingOrder) {

            return res.status(400).json({
                success: false,
                message: "This payment has already been processed",
                resultObj: existingOrder
            });

        }


        // ==========================================
        // 5. FETCH PRODUCTS FROM DATABASE
        // ==========================================

        let calculatedProducts = [];

        let subtotal = 0;


        for (const item of products) {

            if (
                !item.product ||
                !item.qty ||
                item.qty <= 0
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity"
                });

            }


            const product =
                await ProductModel.findById(
                    item.product
                );


            if (!product) {

                return res.status(404).json({
                    success: false,
                    message:
                        "One of the products no longer exists"
                });

            }


            // ==========================================
            // CHECK PRODUCT STOCK
            // ==========================================

            if (
                !product.stock ||
                product.stockQuantity < item.qty
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        `${product.name} is out of stock`
                });

            }


            // ==========================================
            // REAL PRICE FROM DATABASE
            // ==========================================

            const price =
                Number(product.finalPrice);


            const productTotal =
                price * Number(item.qty);


            subtotal += productTotal;


            // ==========================================
            // CREATE SECURE PRODUCT SNAPSHOT
            // ==========================================

            calculatedProducts.push({

                product: product._id,

                name: product.name,

                price: price,

                qty: Number(item.qty),

                color: item.color || "",

                size: item.size || "",

                total: productTotal

            });

        }


        // ==========================================
        // 6. CALCULATE SHIPPING ON BACKEND
        // ==========================================

        const shipping =
            subtotal > 0 && subtotal < 1000
                ? 150
                : 0;


        // ==========================================
        // 7. CALCULATE FINAL TOTAL
        // ==========================================

        const total =
            subtotal + shipping;


        // ==========================================
        // 8. FETCH RAZORPAY ORDER
        // ==========================================

        const razorpayOrder =
            await razorpay.orders.fetch(
                razorpay_order_id
            );


        if (!razorpayOrder) {

            return res.status(400).json({
                success: false,
                message: "Razorpay order not found"
            });

        }


        // Razorpay amount is in paise

        const razorpayAmount =
            Number(razorpayOrder.amount);


        const backendAmount =
            Math.round(total * 100);


        // ==========================================
        // 9. COMPARE PAYMENT AMOUNT
        // ==========================================

        if (
            razorpayAmount !==
            backendAmount
        ) {

            console.error(
                "Amount mismatch:",
                {
                    razorpayAmount,
                    backendAmount
                }
            );


            return res.status(400).json({
                success: false,
                message:
                    "Payment amount does not match order amount"
            });

        }


        // ==========================================
        // 10. CREATE ORDER
        // ==========================================

        const estimatedDelivery =
            new Date();


        estimatedDelivery.setDate(
            estimatedDelivery.getDate() + 5
        );


        const order = await createOrderAndCompletePurchase({

            userId: req.user._id,

            address,

            products: calculatedProducts,

            subtotal,

            shipping,

            total,

            paymentMode: "ONLINE",

            paymentStatus: "Paid",

            razorpayOrderId: razorpay_order_id,

            razorpayPaymentId: razorpay_payment_id,

            razorpaySignature: razorpay_signature

        });


        // ==========================================
        // 11. SUCCESS RESPONSE
        // ==========================================

        return res.status(201).json({

            success: true,

            message:
                "Payment verified and order created successfully",

            resultObj: order

        });


    } catch (error) {

        console.error(
            "Razorpay Verification Error:",
            error
        );


        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};