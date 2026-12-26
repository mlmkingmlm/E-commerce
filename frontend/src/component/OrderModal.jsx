import React, { useEffect } from "react";

const ORDER_STATUS = [
    "Order Placed",
    "Packed",
    "Shipped",
    "Out For Delivery",
    "Delivered"
];

const STATUS_MESSAGES = {
    Packed: "Your order has been packed successfully.",
    Shipped: "Your order has been shipped successfully.",
    "Out For Delivery": "Your order is out for delivery.",
    Delivered: "Your order has been delivered successfully."
};

const DELIVERY_PARTNERS = [
    "Delhivery",
    "Blue Dart",
    "DTDC",
    "XpressBees",
    "Ekart",
    "India Post",
    "Shadowfax",
    "Amazon Shipping",
    "Ecom Express",
    "Other"
];

function OrderModal({
    show,
    type,
    order,
    onClose,

    statusData,
    setStatusData,

    cancelReason,
    setCancelReason,

    onSubmit,
}) {
    if (!show || !order) return null;

    const currentIndex = ORDER_STATUS.indexOf(order?.orderStatus);

    const availableStatus = ORDER_STATUS.slice(currentIndex + 1);

    useEffect(() => {
        document.body.style.overflow = show ? "hidden" : "auto";

        return () => {
            document.body.style.overflow = "auto";
        };
    }, [show]);
    return (
        <>
            <div
                className="modal fade show"
                style={{
                    display: "block",
                    background: "rgba(0,0,0,.5)"
                }}
            >
                <div
                    className={`modal-dialog ${type === "view"
                        ? "modal-xl"
                        : type === "update"
                            ? "modal-md"
                            : ""
                        }`}
                >
                    <div className="modal-content">

                        {/* Header */}

                        <div className="modal-header">

                            <h5 className="modal-title">

                                {
                                    type === "view"
                                        ? "Order Details"
                                        : type === "update"
                                            ? "Update Order Status"
                                            : "Cancel Order"
                                }

                            </h5>

                            <button
                                className="btn-close"
                                onClick={onClose}
                            ></button>

                        </div>

                        {/* Body */}

                        <div className="modal-body">

                            {/* ================= VIEW ================= */}

                            {
                                type === "view" &&

                                <>
                                    <div className="row">

                                        <div className="col-md-6">

                                            <table className="table table-bordered">

                                                <tbody>

                                                    <tr>
                                                        <th>Order ID</th>
                                                        <td>{order._id}</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Order Date</th>
                                                        <td>
                                                            {
                                                                new Date(order.createdAt).toLocaleString()
                                                            }
                                                        </td>
                                                    </tr>

                                                    <tr>
                                                        <th>Payment Mode</th>
                                                        <td>{order.paymentMode}</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Payment Status</th>
                                                        <td>{order.paymentStatus}</td>
                                                    </tr>

                                                </tbody>

                                            </table>

                                        </div>

                                        <div className="col-md-6">

                                            <table className="table table-bordered">

                                                <tbody>

                                                    <tr>
                                                        <th>Order Status</th>
                                                        <td>{order.orderStatus}</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Total</th>
                                                        <td>₹{order.total}</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Delivery Partner</th>
                                                        <td>{order.deliveryPartner || "-"}</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Tracking Number</th>
                                                        <td>{order.trackingNumber || "-"}</td>
                                                    </tr>

                                                </tbody>

                                            </table>

                                        </div>

                                    </div>

                                    <hr />

                                    <h5>Products</h5>

                                    <table className="table table-bordered table-striped">

                                        <thead>

                                            <tr>

                                                <th>Name</th>
                                                <th>Color</th>
                                                <th>Size</th>
                                                <th>Qty</th>
                                                <th>Price</th>
                                                <th>Total</th>

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {
                                                order.products.map((item) => (

                                                    <tr key={item._id}>

                                                        <td>{item.name}</td>

                                                        <td>{item.color}</td>

                                                        <td>{item.size.toUpperCase()}</td>

                                                        <td>{item.qty}</td>

                                                        <td>₹{item.price}</td>

                                                        <td>₹{item.total}</td>

                                                    </tr>

                                                ))
                                            }

                                        </tbody>

                                    </table>

                                    <hr />

                                    <h5>Tracking History</h5>

                                    <table className="table table-bordered">

                                        <thead>

                                            <tr>

                                                <th>Status</th>
                                                <th>Message</th>
                                                <th>Time</th>

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {
                                                order.tracking.map((item) => (

                                                    <tr key={item._id}>

                                                        <td>{item.status}</td>

                                                        <td>{item.message}</td>

                                                        <td>
                                                            {
                                                                new Date(item.time).toLocaleString()
                                                            }
                                                        </td>

                                                    </tr>

                                                ))
                                            }

                                        </tbody>

                                    </table>

                                </>
                            }

                            {/* ================= UPDATE ================= */}

                            {
                                type === "update" &&

                                <>

                                    <div className="mb-3">

                                        <label>Order Status</label>

                                        <select
                                            className="form-select"
                                            value={statusData.orderStatus}
                                            onChange={(e) => {

                                                const status = e.target.value;

                                                setStatusData({
                                                    ...statusData,
                                                    orderStatus: status,
                                                    message: STATUS_MESSAGES[status] || ""
                                                });

                                            }}
                                        >
                                            {availableStatus.length > 0 ? (
                                                availableStatus.map((status) => (
                                                    <option key={status} value={status}>
                                                        {status}
                                                    </option>
                                                ))
                                            ) : (
                                                <option value="">No More Status Available</option>
                                            )}
                                        </select>

                                    </div>

                                    {["Shipped", "Out For Delivery"].includes(statusData.orderStatus) && (
                                        <>

                                            <div className="mb-3">
                                                <label className="form-label">Delivery Partner</label>

                                                <select
                                                    className="form-select"
                                                    value={statusData.deliveryPartner}
                                                    onChange={(e) =>
                                                        setStatusData({
                                                            ...statusData,
                                                            deliveryPartner: e.target.value
                                                        })
                                                    }
                                                >
                                                    <option value="">Select Delivery Partner</option>

                                                    {DELIVERY_PARTNERS.map((partner) => (
                                                        <option key={partner} value={partner}>
                                                            {partner}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="mb-3">

                                                <label>Tracking Number</label>

                                                <input
                                                    className="form-control"
                                                    value={statusData.trackingNumber}
                                                    onChange={(e) =>
                                                        setStatusData({
                                                            ...statusData,
                                                            trackingNumber: e.target.value
                                                        })
                                                    }
                                                />

                                            </div>
                                        </>
                                    )
                                    }

                                    <div>

                                        <label>Message</label>

                                        <textarea
                                            rows={4}
                                            className="form-control"
                                            value={statusData.message}
                                            onChange={(e) =>
                                                setStatusData({
                                                    ...statusData,
                                                    message: e.target.value
                                                })
                                            }
                                        />

                                    </div>

                                </>
                            }

                            {/* ================= CANCEL ================= */}

                            {
                                type === "cancel" &&

                                <>

                                    <div className="alert alert-danger">

                                        <b>Order :</b>

                                        {order._id}

                                    </div>

                                    <label>Cancel Reason</label>

                                    <textarea
                                        rows={5}
                                        className="form-control"
                                        value={cancelReason}
                                        onChange={(e) =>
                                            setCancelReason(e.target.value)
                                        }
                                    />

                                </>
                            }

                        </div>

                        {/* Footer */}

                        <div className="modal-footer">

                            <button
                                className="btn btn-secondary"
                                onClick={onClose}
                            >
                                Close
                            </button>

                            {
                                type !== "view" &&

                                <button
                                    className={`btn ${type === "update"
                                        ? "btn-success"
                                        : "btn-danger"
                                        }`}
                                    onClick={onSubmit}
                                >
                                    {
                                        type === "update"
                                            ? "Update Status"
                                            : "Cancel Order"
                                    }
                                </button>
                            }

                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}

export default OrderModal;