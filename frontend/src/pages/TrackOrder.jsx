import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Breadcrup from "../component/Breadcrup";
import UserSidebar from "../component/UserSidebar";

function TrackOrder() {

    const { id } = useParams();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const getTrackedProduct = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `http://localhost:8000/api/checkout/tracking/${id}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            const result = await response.json();

            console.log("API Response :", result);

            if (result.success) {
                setData(result.resultObj);
            } else {
                console.log(result.message);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            getTrackedProduct();
        }
    }, [id]);

    const steps = [
        "Order Placed",
        "Packed",
        "Shipped",
        "Out For Delivery",
        "Delivered"
    ];

    const currentStep = steps.indexOf(data?.orderStatus);

    if (loading) {
        return (
            <div className="page-content text-center mt-5">
                <div className="spinner-border text-dark"></div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className=" page-content text-center mt-5">
                <h3>No Order Found</h3>
            </div>
        );
    }
    return (
        <>
            <div className="page-content">
                <Breadcrup title="Track Order" />

                <section className="section-padding">
                    <div className="container">

                        <div className="d-flex align-items-center px-3 py-2 border mb-4">
                            <h4 className="mb-0 fw-bold">
                                <i className="bi bi-truck me-2"></i>
                                Track Order
                            </h4>
                        </div>

                        <div className="row">
                            {/* Main Content */}
                            <div className="col-xl-12">

                                {/* Order Summary */}
                                <div className="card shadow-sm border-0 mb-4">
                                    <div className="card-body">

                                        <div className="row align-items-center">

                                            <div className="col-md-6">

                                                <h5 className="fw-bold">
                                                    Order #{data?._id.slice(-8).toUpperCase()}
                                                </h5>

                                                <p className="text-muted mb-0">
                                                    Ordered on {new Date(data.createdAt).toLocaleDateString()}
                                                </p>

                                            </div>

                                            <div className="col-md-6 text-md-end mt-3 mt-md-0">

                                                <span className="badge bg-warning text-dark px-3 py-2">
                                                    {data.orderStatus}
                                                </span>

                                                {data.orderStatus === "Delivered" ? (

                                                    <p className="mt-3 mb-0">
                                                        <i className="bi bi-check-circle-fill me-2 text-success"></i>

                                                        Delivered On

                                                        <strong className="ms-2">
                                                            {new Date(data.deliveredAt || data.updatedAt).toDateString()}
                                                        </strong>
                                                    </p>

                                                ) : data.orderStatus !== "Cancelled" ? (

                                                    <p className="mt-3 mb-0">
                                                        <i className="bi bi-calendar-check me-2 text-success"></i>

                                                        Estimated Delivery

                                                        <strong className="ms-2">
                                                            {new Date(data.estimatedDelivery).toDateString()}
                                                        </strong>
                                                    </p>

                                                ) : null}

                                            </div>

                                        </div>

                                    </div>
                                </div>

                                {/* Timeline */}
                                <div className="card shadow-sm border-0 mb-4">

                                    <div className="card-header bg-white">

                                        <h5 className="mb-0 fw-bold">

                                            <i className="bi bi-geo-alt-fill me-2 text-success"></i>

                                            Tracking Timeline

                                        </h5>

                                    </div>

                                    {data.orderStatus === "Cancelled" ? (
                                        <div className="text-center py-4">

                                            <div className="mb-3">
                                                <i
                                                    className="bi bi-x-circle-fill text-danger"
                                                    style={{ fontSize: "55px" }}
                                                ></i>
                                            </div>

                                            <h4 className="fw-bold text-danger mb-2">
                                                Order Cancelled
                                            </h4>

                                            <p className="text-muted mb-2">
                                                This order has been cancelled.
                                            </p>

                                            {data.cancelReason && (
                                                <div className="alert alert-danger d-inline-block px-4 py-3 mb-0">
                                                    <strong>Reason:</strong>{" "}
                                                    {data.cancelReason}
                                                </div>
                                            )}

                                        </div>
                                    ) : (
                                        <div className="timeline d-flex flex-column flex-lg-row justify-content-around py-5">

                                            {steps.map((step, index) => (

                                                <div
                                                    className={`timeline-step d-flex justify-content-center align-items-center gap-1 gap-lg-3 flex-column-reverse flex-lg-column pb-5 pb-lg-0 ${index < currentStep ? "completed" : ""
                                                        }`}
                                                    key={step}
                                                >

                                                    <div className="timeline-icon">

                                                        {index <= currentStep ? (
                                                            <i className="bi bi-check-circle-fill text-success fs-4"></i>
                                                        ) : (
                                                            <i className="bi bi-circle text-secondary fs-4"></i>
                                                        )}

                                                    </div>

                                                    <div>
                                                        <h6 className="fw-bold mb-1">
                                                            {step}
                                                        </h6>
                                                    </div>

                                                </div>

                                            ))}

                                        </div>
                                    )}

                                </div>

                                {/* Products */}

                                {/* Address */}

                                {/* Payment */}

                            </div>

                        </div>

                    </div>
                </section>
            </div>
        </>
    );
}

export default TrackOrder;