import mongoose from "mongoose";

const checkoutSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        address: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Address",
            required: true
        },

        products: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },

                name: {
                    type: String,
                    required: true
                },

                price: {
                    type: Number,
                    required: true
                },

                qty: {
                    type: Number,
                    required: true
                },
                color: {
                    type: String
                },
                size: {
                    type: String
                },

                total: {
                    type: Number,
                    required: true
                }
            }
        ],

        subtotal: {
            type: Number,
            required: true
        },

        shipping: {
            type: Number,
            default: 0
        },

        total: {
            type: Number,
            required: true
        },

        paymentMode: {
            type: String,
            enum: ["COD", "ONLINE"],
            default: "COD"
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed", "Refunded"],
            default: "Pending"
        },

        paymentMethod: {
            type: String,
            default: ""
        },

        razorpayOrderId: {
            type: String,
            default: ""
        },

        razorpayPaymentId: {
            type: String,
            default: ""
        },

        razorpaySignature: {
            type: String,
            default: ""
        },

        orderStatus: {
            type: String,
            enum: [
                "Order Placed",
                "Confirmed",
                "Packed",
                "Shipped",
                "Out For Delivery",
                "Delivered",
                "Cancelled"
            ],
            default: "Order Placed"
        },

        tracking: [
            {
                status: {
                    type: String,
                    required: true
                },

                message: {
                    type: String,
                    default: ""
                },

                time: {
                    type: Date,
                    default: Date.now
                }
            }
        ],

        estimatedDelivery: {
            type: Date
        },

        deliveryPartner: {
            type: String,
            default: ""
        },

        trackingNumber: {
            type: String,
            default: ""
        },

        cancelReason: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Checkout", checkoutSchema);