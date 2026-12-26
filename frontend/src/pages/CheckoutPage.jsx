import React, { useEffect, useState } from "react";
import Breadcrup from "../component/Breadcrup";


import { getCart, deleteCart } from "../Redux/ActionCreators/CartActionCreator";
import { getProduct } from "../Redux/ActionCreators/ProductActionCreator";
import { getAddress } from "../Redux/ActionCreators/AddressActionCreator";
import { createCheckout } from "../Redux/ActionCreators/CheckoutActionCreator";

import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { toast } from "react-toastify";

import { createRecord } from "../Redux/Sagas/Services";


export default function CheckoutPage() {

    const dispatch = useDispatch();
    const navigate = useNavigate();


    // =========================
    // REDUX DATA
    // =========================

    const { data: CartStateData } = useSelector(
        state => state.CartStateData
    );

    const { data: ProductStateData } = useSelector(
        state => state.ProductStateData
    );

    const { data: AddressStateData } = useSelector(
        state => state.AddressStateData
    );


    // =========================
    // STATE
    // =========================

    const [subtotal, setSubtotal] = useState(0);
    const [shipping, setShipping] = useState(0);
    const [total, setTotal] = useState(0);

    const [outofstock, setOutofstock] = useState(false);

    const [selectAddress, setSelectAddress] = useState({});

    const [mode, setMode] = useState("COD");

    const [paymentLoading, setPaymentLoading] = useState(false);


    // =========================
    // LOAD RAZORPAY SCRIPT
    // =========================

    useEffect(() => {

        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.async = true;

        document.body.appendChild(script);


        return () => {

            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }

        };

    }, []);


    // =========================
    // CALCULATE PRICE
    // =========================

    function calculation(cart) {

        let sum = 0;

        cart.forEach(item => {

            sum +=
                (item?.product?.finalPrice || 0) *
                (item?.quantity || 0);

        });


        setSubtotal(sum);


        if (sum > 0 && sum < 1000) {

            setShipping(150);

            setTotal(sum + 150);

        } else {

            setShipping(0);

            setTotal(sum);

        }

    }


    // =========================
    // CREATE ORDER DATA
    // =========================

    function getOrderData() {

        return {

            user: localStorage.getItem("userid"),

            address: selectAddress._id,

            subtotal,

            shipping,

            total,

            products: CartStateData.map(item => ({

                product: item.product._id,

                name: item.product.name,

                color: item.color,

                size: item.size,

                price: item.product.finalPrice,

                qty: item.quantity,

                total:
                    item.product.finalPrice *
                    item.quantity

            }))

        };

    }


    // =========================
    // COD ORDER
    // =========================

    async function placeCODOrder() {

        const orderData = getOrderData();


        dispatch(
            createCheckout({

                ...orderData,

                paymentMode: "COD"

            })
        );


        /*
            Keep your existing Redux checkout flow.

            We navigate here because COD order is created
            immediately by the backend.
        */

        navigate("/order-confirmation");

    }


    // =========================
    // ONLINE PAYMENT
    // =========================

    async function placeOnlineOrder() {

        try {

            setPaymentLoading(true);


            const orderData = getOrderData();


            // ---------------------------------
            // 1. CREATE RAZORPAY ORDER
            // ---------------------------------

            const paymentOrderResponse = await createRecord(
                "payment",
                {
                    amount: total
                }
            );


            if (
                !paymentOrderResponse ||
                !paymentOrderResponse.success
            ) {

                toast.error(
                    paymentOrderResponse?.message ||
                    "Unable to create payment"
                );

                setPaymentLoading(false);

                return;

            }


            const razorpayOrder =
                paymentOrderResponse.resultObj;


            // ---------------------------------
            // 2. CHECK RAZORPAY SCRIPT
            // ---------------------------------

            if (!window.Razorpay) {

                toast.error(
                    "Razorpay is not loaded. Please refresh the page."
                );

                setPaymentLoading(false);

                return;

            }


            // ---------------------------------
            // 3. RAZORPAY CHECKOUT OPTIONS
            // ---------------------------------

            const options = {

                key: import.meta.env.VITE_RAZORPAY_KEY_ID,

                amount: razorpayOrder.amount,

                currency: razorpayOrder.currency,

                name: "Your E-commerce",

                description: "Order Payment",

                order_id: razorpayOrder.id,


                prefill: {

                    name: "",

                    email: "",

                    contact: ""

                },


                theme: {

                    color: "#000000"

                },


                handler: async function (response) {

                    try {

                        // ---------------------------------
                        // 4. VERIFY PAYMENT
                        // ---------------------------------

                        const verifyResponse =
                            await createRecord(
                                "payment/verify",
                                {

                                    razorpay_order_id:
                                        response.razorpay_order_id,

                                    razorpay_payment_id:
                                        response.razorpay_payment_id,

                                    razorpay_signature:
                                        response.razorpay_signature,

                                    ...orderData

                                }
                            );


                        if (
                            verifyResponse &&
                            verifyResponse.success
                        ) {

                            toast.success(
                                "Payment successful! Order placed."
                            );


                            // ---------------------------------
                            // 5. CLEAR CART
                            // ---------------------------------

                            /*
                                We will enable cart deletion after
                                confirming your Cart schema/id field.

                                For now don't delete automatically.
                            */


                            // ---------------------------------
                            // 6. ORDER CONFIRMATION
                            // ---------------------------------

                            navigate(
                                "/order-confirmation"
                            );

                        } else {

                            toast.error(
                                verifyResponse?.message ||
                                "Payment verification failed"
                            );

                        }

                    } catch (error) {

                        console.error(
                            "Payment Verification Error:",
                            error
                        );

                        toast.error(
                            "Payment verification failed"
                        );

                    } finally {

                        setPaymentLoading(false);

                    }

                },


                modal: {

                    ondismiss: function () {

                        setPaymentLoading(false);

                        toast.info(
                            "Payment cancelled"
                        );

                    }

                }

            };


            // ---------------------------------
            // 7. OPEN RAZORPAY
            // ---------------------------------

            const razorpay =
                new window.Razorpay(options);


            razorpay.on(
                "payment.failed",
                function (response) {

                    console.log(
                        "Payment Failed:",
                        response.error
                    );

                    toast.error(
                        response.error?.description ||
                        "Payment failed"
                    );

                    setPaymentLoading(false);

                }
            );


            razorpay.open();


        } catch (error) {

            console.error(
                "Online Payment Error:",
                error
            );

            toast.error(
                error.message ||
                "Something went wrong with payment"
            );

            setPaymentLoading(false);

        }

    }


    // =========================
    // MAIN PLACE ORDER
    // =========================

    function placeOrder() {

        if (!selectAddress._id) {

            toast.error(
                "Please select an address"
            );

            return;

        }


        if (!CartStateData.length) {

            toast.error(
                "Your cart is empty"
            );

            return;

        }


        if (outofstock) {

            toast.error(
                "One or more products are out of stock"
            );

            return;

        }


        if (mode === "COD") {

            placeCODOrder();

        }
        else if (mode === "ONLINE") {

            placeOnlineOrder();

        }

    }


    // =========================
    // CHECK STOCK
    // =========================

    useEffect(() => {

        const hasOutOfStock =
            CartStateData.some(item => {

                const product =
                    ProductStateData.find(
                        x =>
                            x._id ===
                            item.product?._id
                    );


                return (
                    product &&
                    !product.stock
                );

            });


        setOutofstock(hasOutOfStock);

    }, [
        CartStateData,
        ProductStateData
    ]);


    // =========================
    // INITIAL DATA
    // =========================

    useEffect(() => {

        dispatch(getAddress());

        dispatch(getCart());

        dispatch(getProduct());

    }, [dispatch]);


    // =========================
    // CALCULATE TOTAL
    // =========================

    useEffect(() => {

        calculation(
            CartStateData
        );

    }, [CartStateData]);


    return (

        <>

            <div className="page-content">

                <section className="section-padding">

                    <div className="container">


                        {/* ========================= */}
                        {/* ADDRESS */}
                        {/* ========================= */}

                        <div className="d-flex align-items-center px-3 py-2 border mb-4">

                            <div className="text-start">

                                <h4 className="mb-0 h4 fw-bold">
                                    Select Delivery Address & Payment Method
                                </h4>

                            </div>

                        </div>


                        <div className="row g-4">


                            {/* ========================= */}
                            {/* LEFT SIDE */}
                            {/* ========================= */}

                            <div className="col-12 col-lg-6 col-xl-6">


                                <h6 className="fw-bold mb-3 py-2 px-3 bg-light">

                                    Please Carefully Select Address

                                </h6>


                                {
                                    AddressStateData.length
                                        ?
                                        AddressStateData.map(add => (

                                            <div
                                                className="card rounded-0 mb-3"
                                                key={add._id}
                                                onClick={() =>
                                                    setSelectAddress(add)
                                                }
                                                style={{
                                                    cursor: "pointer"
                                                }}
                                            >

                                                <div className="card-body">

                                                    <div className="d-flex flex-column flex-xl-row gap-3">

                                                        <div className="address-info form-check flex-grow-1">


                                                            <input
                                                                className="form-check-input"
                                                                type="radio"
                                                                name="address"
                                                                id={add._id}
                                                                checked={
                                                                    selectAddress._id ===
                                                                    add._id
                                                                }
                                                                onChange={() =>
                                                                    setSelectAddress(add)
                                                                }
                                                            />


                                                            <label
                                                                className="form-check-label"
                                                                htmlFor={add._id}
                                                            >

                                                                <span className="fw-bold mb-0 h5">

                                                                    {add.name}

                                                                </span>

                                                                <br />

                                                                {add.address},
                                                                {" "}
                                                                {add.city}

                                                                <br />

                                                                {add.state}
                                                                {" - "}
                                                                {add.pincode}

                                                                <br />

                                                                Mobile:

                                                                <span className="fw-bold text-black">

                                                                    {" "}
                                                                    {add.mobile}

                                                                </span>

                                                            </label>


                                                        </div>

                                                    </div>

                                                </div>

                                            </div>

                                        ))
                                        :
                                        <div className="card rounded-0 text-center p-4">
                                            <div className="card-body">
                                                <i className="bi bi-geo-alt fs-1 text-secondary"></i>

                                                <h5 className="fw-bold mt-3">
                                                    No Address Added
                                                </h5>

                                                <p className="text-muted mb-3">
                                                    You haven't added any delivery address yet.
                                                    Please add an address to continue.
                                                </p>

                                                <Link
                                                    to="/address"
                                                    className="btn btn-dark btn-ecomm"
                                                >
                                                    <i className="bi bi-plus-lg me-2"></i>
                                                    Create Address
                                                </Link>
                                            </div>
                                        </div>
                                }


                                {/* ========================= */}
                                {/* PAYMENT METHODS */}
                                {/* ========================= */}

                                <div className="col-12">

                                    <div className="card rounded-0 payment-method">

                                        <div className="card-body">

                                            <h5 className="fw-bold mb-3">

                                                Payment Method

                                            </h5>


                                            {/* COD */}

                                            <button
                                                type="button"
                                                className={`btn w-100 text-start rounded-0 mb-2 ${mode === "COD"
                                                    ? "btn-dark"
                                                    : "btn-outline-dark"
                                                    }`}
                                                onClick={() =>
                                                    setMode("COD")
                                                }
                                            >

                                                <i className="bi bi-cash-stack me-2" />

                                                Cash On Delivery

                                                {
                                                    mode === "COD"
                                                        ?
                                                        <i className="bi bi-check float-end" />
                                                        :
                                                        null
                                                }

                                            </button>


                                            {/* ONLINE */}

                                            <button
                                                type="button"
                                                className={`btn w-100 text-start rounded-0 ${mode === "ONLINE"
                                                    ? "btn-dark"
                                                    : "btn-outline-dark"
                                                    }`}
                                                onClick={() =>
                                                    setMode("ONLINE")
                                                }
                                            >

                                                <i className="bi bi-credit-card me-2" />

                                                Online Payment

                                                {
                                                    mode === "ONLINE"
                                                        ?
                                                        <i className="bi bi-check float-end" />
                                                        :
                                                        null
                                                }

                                            </button>


                                            {
                                                mode === "ONLINE"
                                                    ?
                                                    <small className="text-muted d-block mt-2">

                                                        Pay securely using UPI,
                                                        Card or Net Banking
                                                        through Razorpay.

                                                    </small>
                                                    :
                                                    null
                                            }


                                        </div>

                                    </div>

                                </div>


                            </div>


                            {/* ========================= */}
                            {/* RIGHT SIDE */}
                            {/* ========================= */}

                            <div className="col-12 col-lg-6 col-xl-6">

                                <div className="card rounded-0 mb-3">

                                    <div className="card-body">


                                        <h5 className="fw-bold mb-4">

                                            Order Summary

                                        </h5>


                                        {
                                            CartStateData.length
                                                ?
                                                <table className="border table-bordered table-striped w-100">

                                                    <thead>

                                                        <tr>

                                                            <th>
                                                                Product
                                                            </th>

                                                            <th>
                                                                Price
                                                            </th>

                                                            <th>
                                                                Qty
                                                            </th>

                                                            <th>
                                                                Total
                                                            </th>

                                                        </tr>

                                                    </thead>


                                                    <tbody>

                                                        {
                                                            CartStateData.map(item => (

                                                                <tr
                                                                    key={item._id}
                                                                >

                                                                    <td>

                                                                        {item.product.name}

                                                                    </td>

                                                                    <td>

                                                                        ₹
                                                                        {
                                                                            item.product.finalPrice
                                                                        }

                                                                    </td>

                                                                    <td>

                                                                        {
                                                                            item.quantity
                                                                        }

                                                                    </td>

                                                                    <td>

                                                                        ₹
                                                                        {
                                                                            item.product.finalPrice *
                                                                            item.quantity
                                                                        }

                                                                    </td>

                                                                </tr>

                                                            ))

                                                        }

                                                    </tbody>

                                                </table>
                                                :
                                                null
                                        }


                                        <div className="hstack align-items-center justify-content-between">

                                            <p className="mb-0">
                                                Bag Total
                                            </p>

                                            <p className="mb-0">
                                                ₹{subtotal}
                                            </p>

                                        </div>


                                        <hr />


                                        <div className="hstack align-items-center justify-content-between">

                                            <p className="mb-0">
                                                Delivery Charges
                                            </p>

                                            <p className="mb-0">
                                                ₹{shipping}
                                            </p>

                                        </div>


                                        <hr />


                                        <div className="hstack align-items-center justify-content-between fw-bold text-content">

                                            <p className="mb-0">
                                                Total Amount
                                            </p>

                                            <p className="mb-0">
                                                ₹{total}
                                            </p>

                                        </div>


                                        {
                                            CartStateData.length &&
                                                outofstock === false
                                                ?

                                                <div className="d-grid mt-4">

                                                    <button
                                                        type="button"
                                                        className="btn btn-dark btn-ecomm py-3 px-5"
                                                        onClick={placeOrder}
                                                        disabled={paymentLoading}
                                                    >

                                                        {
                                                            paymentLoading
                                                                ?
                                                                <>
                                                                    <span
                                                                        className="spinner-border spinner-border-sm me-2"
                                                                        role="status"
                                                                    />

                                                                    Processing...

                                                                </>
                                                                :
                                                                mode === "COD"
                                                                    ?
                                                                    "Place Order"
                                                                    :
                                                                    `Pay ₹${total}`

                                                        }

                                                    </button>

                                                </div>

                                                :

                                                <p className="mt-3 text-danger text-center">

                                                    One of Cart Item is Out of Stock.
                                                    Please Remove from Cart

                                                    <br />

                                                    <Link to="/cart">
                                                        Goto Cart to Remove
                                                    </Link>

                                                </p>

                                        }


                                    </div>

                                </div>

                            </div>


                        </div>

                    </div>

                </section>

            </div>

        </>

    );

}