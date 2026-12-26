import mongoose from "mongoose";
import CheckoutModel from "../Models/checkout.module.js";
import ProductModel from "../Models/product.model.js";
import Cart from "../models/cart.module.js";


export const createOrderAndCompletePurchase = async ({
    userId,
    address,
    products,
    subtotal,
    shipping,
    total,
    paymentMode,
    paymentStatus,
    razorpayOrderId = "",
    razorpayPaymentId = "",
    razorpaySignature = ""
}) => {

    const session = await mongoose.startSession();

    try {

        let createdOrder;


        await session.withTransaction(async () => {

            // =====================================
            // 1. VALIDATE AND UPDATE STOCK
            // =====================================

            for (const item of products) {

                const product = await ProductModel.findById(
                    item.product
                ).session(session);


                if (!product) {
                    throw new Error(
                        `Product not found: ${item.product}`
                    );
                }


                if (
                    !product.stock ||
                    product.stockQuantity < item.qty
                ) {
                    throw new Error(
                        `${product.name} is out of stock`
                    );
                }


                // Reduce stock
                product.stockQuantity -= item.qty;


                // If stock becomes zero
                if (product.stockQuantity <= 0) {

                    product.stockQuantity = 0;
                    product.stock = false;

                }


                await product.save({ session });

            }


            // =====================================
            // 2. ESTIMATED DELIVERY
            // =====================================

            const estimatedDelivery = new Date();

            estimatedDelivery.setDate(
                estimatedDelivery.getDate() + 5
            );


            // =====================================
            // 3. CREATE ORDER
            // =====================================

            const orderArray = await CheckoutModel.create(
                [
                    {
                        user: userId,

                        address,

                        products,

                        subtotal,

                        shipping,

                        total,

                        paymentMode,

                        paymentStatus,

                        orderStatus: "Order Placed",

                        razorpayOrderId,

                        razorpayPaymentId,

                        razorpaySignature,

                        estimatedDelivery,

                        tracking: [
                            {
                                status: "Order Placed",
                                message:
                                    "Your order has been placed successfully.",
                                time: new Date()
                            }
                        ]
                    }
                ],
                { session }
            );


            createdOrder = orderArray[0];


            // =====================================
            // 4. REMOVE PURCHASED ITEMS FROM CART
            // =====================================

            const cartConditions = products.map(item => ({
                user: userId,
                product: item.product,
                size: item.size || "",
                color: item.color || ""
            }));


            if (cartConditions.length) {

                await Cart.deleteMany({
                    $or: cartConditions
                }).session(session);

            }

        });


        return createdOrder;


    } finally {

        await session.endSession();

    }

};