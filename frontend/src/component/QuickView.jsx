import React, { useState, useEffect } from "react";
import { Offcanvas } from "bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { createWishlist } from "../Redux/ActionCreators/WishlistActionCreator";
import { createCart } from "../Redux/ActionCreators/CartActionCreator";

import { toast } from "react-toastify";
import { isUserLoggedIn } from "../utils/auth";


function QuickView({ product }) {
    console.log(product)
    const { data: WishlistStateData, success, message, error } = useSelector(
        state => state.WishlistStateData
    )

    const dispatch = useDispatch();
    let [input, setInput] = useState({
        qty: 1,
        color: "",
        size: ""
    });
    let navigate = useNavigate()
    useEffect(() => {
        if (!product) return;

        const element = document.getElementById("QuickViewModal");

        if (!element) return;

        const offcanvas = Offcanvas.getOrCreateInstance(element);
        offcanvas.show();
    }, [product]);
    if (!product) return null;



    function quantity(value) {
        if (value === "min" && input.qty > 1)
            return input.qty - 1
        else if (value === "plus" && input.qty < product.stockQuantity)
            return input.qty + 1
        else
            return input.qty
    }

    function getInputData(option, value) {
        setInput((old) => {
            return {
                ...old,
                [option]: option === 'qty' ? quantity(value) : value
            }
        })
    }

    function addtocart() {

        if(!isUserLoggedIn()){
            navigate("/login");
            return;
        }

        // Multiple colors hone par color select karna mandatory
        if (product?.color?.length > 1 && !input.color) {
            toast.error("Please Selecr a color")
            return;
        }

        // Agar sirf ek color hai to auto select
        const selectedColor =
            product?.color?.length === 1
                ? product.color[0]
                : input.color;

        // Multiple sizes hone par size select karna mandatory
        if (product?.size?.length > 1 && !input.size) {
            toast.error("Please Select a Size")
            return;
        }

        // Agar sirf ek size hai to auto select
        const selectedSize =
            product?.size?.length === 1
                ? product.size[0]
                : input.size;

        dispatch(
            createCart({
                productId: product._id,
                color: selectedColor,
                size: selectedSize,
                quantity: input.qty
            })
        );

        const offcanvasEl = document.getElementById("QuickViewModal");

        offcanvasEl.addEventListener("hidden.bs.offcanvas", () => {
            navigate("/cart");
        }, { once: true });

        const bsOffcanvas =
            bootstrap.Offcanvas.getInstance(offcanvasEl);

        bsOffcanvas.hide();
    }

    function addToWishlist(id) {
        if(!isUserLoggedIn()){
            navigate("/login");
            return;
        }
        dispatch(createWishlist({ productId: id }));
    }
    return (
        <>
            <div
                className="offcanvas offcanvas-end"
                tabIndex="-1"
                id="QuickViewModal"
            >
                <div className="offcanvas-header">

                    <h5 className="offcanvas-title">
                        Quick View
                    </h5>

                    <button
                        type="button"
                        className="btn-close"
                        data-bs-dismiss="offcanvas"
                    ></button>

                </div>

                <div className="offcanvas-body">

                    <div className="text-center mb-4">

                        <img
                            src={product.pic[0]}
                            className="img-fluid rounded-4 shadow"
                            style={{
                                maxHeight: 300,
                                objectFit: "contain"
                            }}
                        />

                    </div>

                    <h4 className="fw-bold">{product.name}</h4>
                    <div className="mb-2">

                        <i className="bi bi-star-fill text-warning"></i>
                        <i className="bi bi-star-fill text-warning"></i>
                        <i className="bi bi-star-fill text-warning"></i>
                        <i className="bi bi-star-fill text-warning"></i>
                        <i className="bi bi-star-half text-warning"></i>

                        <small className="ms-2 text-muted">
                            (245 Reviews)
                        </small>

                    </div>

                    <div className="mb-3">

                        <span className="fs-3 fw-bold text-danger">

                            ₹{product.finalPrice}

                        </span>

                        <span className="text-muted text-decoration-line-through ms-2">

                            ₹{product.basePrice}

                        </span>

                        <span className="badge bg-success ms-2">

                            {product.discount}% OFF

                        </span>

                    </div>
                    <p className="text-muted">

                        {product.description}

                    </p>
                    <h6 className="fw-bold">

                        Size

                    </h6>

                    <div className="d-flex gap-2 mb-4">
                        {product.size.map((item) => {
                            return <button className="btn btn-outline-dark" onClick={() => getInputData("size", item)}>
                                {item.toUpperCase()}
                            </button>
                        })}

                    </div>

                    <h6 className="fw-bold">

                        Color

                    </h6>

                    <div className="d-flex gap-3 mb-4">
                        {product?.color.map((color) => {
                            return <div className="rounded-circle border"
                                style={{ width: 30, height: 30, background: `${color}` }} onClick={() => getInputData("color", color)}></div>
                        })}
                    </div>
                    <h6 className="fw-bold">

                        Quantity

                    </h6>

                    <div className="input-group mb-4">

                        <button className="btn btn-dark" onClick={() => getInputData("qty", "min")}>

                            -

                        </button>

                        <input
                            className="form-control text-center"
                            value={input.qty}
                        />

                        <button className="btn btn-dark" onClick={() => getInputData("qty", "plus")}>

                            +

                        </button>

                    </div>
                    <div className="d-grid gap-2">

                        <button className="btn btn-dark" onClick={addtocart}>

                            <i className="bi bi-cart-plus me-2"></i>

                            Add To Cart

                        </button>

                        <button className="btn btn-outline-danger" onClick={() => addToWishlist(product._id)}>

                            <i className="bi bi-heart me-2"></i>

                            Wishlist

                        </button>

                    </div>
                    <button
                        className="btn btn-link mt-3 text-center border w-100"
                        data-bs-dismiss="offcanvas"
                        onClick={() => {
                            navigate(`/product/${product._id}`)
                        }}
                    >

                        View Full Details →

                    </button>
                </div>

            </div>
        </>
    );
}

export default QuickView;