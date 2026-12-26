import checkoutModule from "../Models/checkout.module.js";
import CheckoutModel from "../Models/checkout.module.js";
import {
    createOrderAndCompletePurchase
} from "../Services/orderService.js";

export const createOrder = async (req, res) => {

    try {

        const {
            address,
            products,
            subtotal,
            shipping,
            total,
            paymentMode
        } = req.body;


        if (paymentMode !== "COD") {

            return res.status(400).json({
                success: false,
                message: "Invalid payment mode for this endpoint"
            });

        }


        const order = await createOrderAndCompletePurchase({

            userId: req.user._id,

            address,

            products,

            subtotal,

            shipping,

            total,

            paymentMode: "COD",

            paymentStatus: "Pending"

        });


        return res.status(201).json({

            success: true,

            message: "Order Placed Successfully",

            resultObj: order

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

export const getUserOrders = async (req, res) => {
    try {
        const orders = await CheckoutModel
            .find({ user: req.user._id })
            .populate("address")
            .populate("products.product")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            resultObj: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const order = await CheckoutModel.findByIdAndUpdate(
            id,
            { orderStatus: "Cancelled" },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: "Order Cancelled Successfully",
            resultObj: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getOrderTracking = async (req, res) => {
    try {
        const { id } = req.params;

        const order = await CheckoutModel.findById(id)
            .populate("address")
            .populate("products.product");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // Security Check
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized Access"
            });
        }

        res.status(200).json({
            success: true,
            resultObj: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllOrders = async (req, res) => {
    try {
        if (req.user.role === "admin") {
            let orders = await checkoutModule.find().populate("user").populate("address");
            res.status(200).send({
                success: true,
                message: "Orders fetched successfully",
                resultObj: orders
            })
        }
        else {
            res.status(402).send({
                success: false,
                message: "UnAuthorised access"
            })
        }

    }
    catch (error) {
        res.status(500).send({
            success: false,
            message: error
        })
    }
}

export const updateOrderStatus = async (req, res) => {
    try {

        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Unauthorized Access"
            });
        }

        const order = await CheckoutModel.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const {
            orderStatus,
            deliveryPartner,
            trackingNumber,
            message,
            cancelReason
        } = req.body;

        // Status Flow
        const STATUS_FLOW = {
            "Order Placed": ["Packed"],
            "Packed": ["Shipped"],
            "Shipped": ["Out For Delivery"],
            "Out For Delivery": ["Delivered"],
            "Delivered": [],
            "Cancelled": []
        };

        // Final Status Check
        if (
            order.orderStatus === "Delivered" ||
            order.orderStatus === "Cancelled"
        ) {
            return res.status(400).json({
                success: false,
                message: `Order is already ${order.orderStatus}`
            });
        }

        // Cancel Order
        if (orderStatus === "Cancelled") {

            order.orderStatus = "Cancelled";
            order.cancelReason = cancelReason;

            order.tracking.push({
                status: "Cancelled",
                message: cancelReason,
                time: new Date()
            });

            await order.save();

            return res.status(200).json({
                success: true,
                message: "Order cancelled successfully",
                resultObj: order
            });
        }

        // Validate Status Flow
        const allowedStatus = STATUS_FLOW[order.orderStatus];

        if (!allowedStatus.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status transition. You can only update to ${allowedStatus.join(", ")}`
            });
        }

        // Delivery Details
        if (
            orderStatus === "Shipped" ||
            orderStatus === "Out For Delivery"
        ) {

            if (!deliveryPartner || !trackingNumber) {
                return res.status(400).json({
                    success: false,
                    message: "Delivery Partner and Tracking Number are required."
                });
            }

            order.deliveryPartner = deliveryPartner;
            order.trackingNumber = trackingNumber;
        }

        // Update Status
        order.orderStatus = orderStatus;

        // Tracking History
        order.tracking.push({
            status: orderStatus,
            message,
            time: new Date()
        });

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order updated successfully",
            resultObj: order
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};