import React, { useEffect, useState } from 'react'
import Sidebar from '../../../component/Sidebar'
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component'
import { useDispatch, useSelector } from 'react-redux';

import { getOrders, updateOrderStatus } from '../../../Redux/ActionCreators/OrdersActionCreator';
import OrderModal from '../../../component/OrderModal';


function TotalOrders() {
    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState("");

    const [selectedOrder, setSelectedOrder] = useState(null);

    const [statusData, setStatusData] = useState({
        orderStatus: "",
        trackingNumber: "",
        deliveryPartner: "",
        message: ""
    });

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

    const [cancelReason, setCancelReason] = useState(null);

    const { data: OrderStatusStateData } = useSelector((state) => state.OrderStatusStateData);

    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getOrders());
    }, [])

    const columns = [
        {
            name: "Order ID",
            selector: row => `#${row._id.slice(-6).toUpperCase()}`,
            sortable: true,
            width: "120px"
        },
        {
            name: "Order Date",
            selector: row =>
                new Date(row.createdAt).toLocaleDateString("en-IN"),
            sortable: true,
            width: "120px"
        },
        {
            name: "UserName",
            selector: row =>
                row.user?.name,
            width: "120px"
        },
        {
            name: "Items",
            selector: row => row.products.length,
            center: true,
            width: "90px"
        },
        {
            name: "Qty",
            selector: row =>
                row.products.reduce((sum, item) => sum + item.qty, 0),
            center: true,
            width: "80px"
        },
        {
            name: "Total",
            selector: row => `₹${row.total}`,
            sortable: true,
            width: "120px"
        },
        {
            name: "Payment",
            selector: row => row.paymentMode,
            center: true,
            width: "100px"
        },
        {
            name: "Payment Status",
            cell: row => (
                <span
                    className={`badge ${row.paymentStatus === "Paid"
                        ? "bg-success"
                        : row.paymentStatus === "Failed"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                        }`}
                >
                    {row.paymentStatus}
                </span>
            ),
            center: true,
            width: "150px"
        },
        {
            name: "Order Status",
            cell: row => (
                <span
                    className={`badge ${row.orderStatus === "Delivered"
                        ? "bg-success"
                        : row.orderStatus === "Cancelled"
                            ? "bg-danger"
                            : row.orderStatus === "Shipped"
                                ? "bg-info"
                                : "bg-primary"
                        }`}
                >
                    {row.orderStatus}
                </span>
            ),
            center: true,
            width: "150px"
        },
        {
            name: "Delivery",
            selector: row =>
                new Date(row.estimatedDelivery).toLocaleDateString("en-IN"),
            sortable: true,
            width: "120px"
        },
        {
            name: "Actions",
            cell: row => (
                <div className="d-flex gap-2 justify-content-center" style={{ width: 120 }}>
                    <button
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                            setSelectedOrder(row);
                            setModalType("view");
                            setShowModal(true);
                        }}
                    >
                        <i className="fa fa-eye"></i>
                    </button>

                    {row.orderStatus === "Cancelled" || row.orderStatus === "Delivered" ? null : <button
                        className="btn btn-sm btn-success"
                        title="Update Status"
                        onClick={() => {
                            const currentIndex = ORDER_STATUS.indexOf(row.orderStatus);
                            const nextStatus = ORDER_STATUS[currentIndex + 1] || "";

                            setSelectedOrder(row);

                            setStatusData({
                                orderStatus: nextStatus,
                                trackingNumber: row.trackingNumber,
                                deliveryPartner: row.deliveryPartner,
                                message: STATUS_MESSAGES[nextStatus] || ""
                            });

                            setModalType("update");
                            setShowModal(true);
                        }}
                    >
                        <i className="fa fa-edit"></i>
                    </button>}

                    {row.orderStatus === "Cancelled" || row.orderStatus === "Delivered" ? null :


                        <button
                            className="btn btn-sm btn-danger"
                            title="Cancel Order"
                            onClick={() => {
                                setSelectedOrder(row);

                                setCancelReason("");

                                setModalType("cancel");
                                setShowModal(true);
                            }}
                        >
                            <i className="fa fa-times"></i>
                        </button>
                    }
                </div>
            ),
            width: "180px"
        }
    ];

    // cancel order function

    function cancelOrder() {
        dispatch(
            updateOrderStatus({
                id: selectedOrder._id,
                data: {
                    orderStatus: "Cancelled",
                    cancelReason: cancelReason
                }
            })
        );
    }

    // update order track record

    function updateTrackRecord() {
        dispatch(
            updateOrderStatus({
                id: selectedOrder._id,
                data: statusData
            })
        )
    }

    return (
        <>
            <div className="page-content">

                <div className="container-fluid my-3">
                    <div className="row">
                        <Sidebar />

                        <div className="col-md-10">

                            <h5 className='text-center text-light bg-dark p-2 fw-bold'>
                                Orders
                            </h5>

                            {/* 🔍 Search */}
                            <input
                                type="text"
                                placeholder="Search product..."
                                className="form-control mb-3"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            {/* 📊 Table */}
                            <DataTable
                                columns={columns}
                                data={OrderStatusStateData}
                                highlightOnHover
                                responsive
                                striped
                                fixedHeader
                                fixedHeaderScrollHeight="500px"
                                noDataComponent="No Products Found"
                            />

                        </div>
                    </div>

                    <OrderModal
                        order={selectedOrder}
                        show={showModal}
                        type={modalType}
                        onClose={() => setShowModal(false)}
                        statusData={statusData}
                        setStatusData={setStatusData}
                        cancelReason={cancelReason}
                        setCancelReason={setCancelReason}
                        onSubmit={() => {

                            if (modalType === "update") {
                                updateTrackRecord();
                            } else {
                                cancelOrder();
                            }

                            setShowModal(false);
                        }}
                    />

                </div>
            </div>
        </>
    )
}

export default TotalOrders
