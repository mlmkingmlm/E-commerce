import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/navigation";

import { Pagination, Autoplay } from "swiper/modules";

import { createWishlist, getWishlist } from "../Redux/ActionCreators/WishlistActionCreator";

import "../../public/assets/css/ProductsSlider.css"
import { toast } from "react-toastify";
import { isUserLoggedIn } from "../utils/auth";

function ProductsSlider({ data, setSelectedProduct }) {

    const { data: WishlistStateData, success, message, error } = useSelector(
        state => state.WishlistStateData
    )

    const navigate = useNavigate();

    const isWishlisted = (id) =>
        WishlistStateData?.some(item => item.product?._id === id);

    const dispatch = useDispatch();

    const [hovered, setHovered] = useState(null);

    const options = {
        modules: [Pagination, Autoplay],

        spaceBetween: 25,

        navigation: false,

        pagination: {
            clickable: true,
        },

        autoplay: {
            delay: 2500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },

        loop: true,

        breakpoints: {
            0: {
                slidesPerView: 1,
            },

            576: {
                slidesPerView: 2,
            },

            768: {
                slidesPerView: 3,
            },

            992: {
                slidesPerView: 4,
            },

            1200: {
                slidesPerView: 4,
            },
        },
    };

    function addToWishlist(id) {
        if(!isUserLoggedIn()){
            navigate("/login");
            return;
        }
        dispatch(createWishlist({ productId: id }));
    }

    useEffect(() => {
        dispatch(getWishlist())
    }, [])

    useEffect(() => {

        if (success) {
            console.log("Toast Called");
            toast.success("Product added successfully in wishlist", {
                toastId: "wishlist-success"
            });
            dispatch(getWishlist())

            dispatch({
                type: "RESET_WISHLIST_STATUS"
            });
        }

        if (error) {
            toast.warning("Product is already in wishlist", {
                toastId: "wishlist-error"
            });
            dispatch({
                type: "RESET_WISHLIST_STATUS"
            });
        }
    }, [success, error]);

    return (
        <>
            <Swiper {...options}>
                {
                    data.map(item => {
                        return <SwiperSlide key={item._id}>
                            <div
                                className="card border-0 shadow-sm rounded-4 overflow-hidden product-card h-100"
                                onMouseEnter={() => setHovered(item._id)}
                                onMouseLeave={() => setHovered(null)}
                            >

                                {/* Discount Badge */}

                                <span className="badge bg-danger position-absolute top-0 start-0 m-3 z-3">
                                    {item.discount}% OFF
                                </span>

                                {
                                    item.stockQuantity <= 5 &&
                                    <span
                                        className="badge bg-warning text-dark position-absolute start-0"
                                        style={{
                                            top: "15px",
                                            marginLeft: "5px",
                                            zIndex: 5
                                        }}
                                    >
                                        Only {item.stockQuantity} Left
                                    </span>
                                }

                                {/* New Badge */}

                                <span className="badge bg-success position-absolute top-0 end-0 m-3 z-3">
                                    NEW
                                </span>


                                {/* Product Image */}

                                <div className="position-relative overflow-hidden">

                                    <Link to={`/product/${item._id}`}>

                                        <img
                                            src={
                                                hovered === item._id &&
                                                    item.pic.length > 1
                                                    ? item.pic[1]
                                                    : item.pic[0]
                                            }
                                            alt={item.name}
                                            className="card-img-top product-image"
                                            loading="lazy"
                                            height="260"
                                        />

                                    </Link>


                                    {/* Overlay */}


                                    <div className="product-overlay position-absolute bottom-0 start-0 end-0 p-3">

                                        <div className="d-flex justify-content-center gap-2">

                                            <button
                                                className="btn btn-light rounded-circle shadow"
                                                onClick={() => addToWishlist(item._id)}
                                            >
                                                <i
                                                    className={`bi ${isWishlisted(item._id)
                                                        ? "bi-heart-fill text-danger"
                                                        : "bi-heart"
                                                        }`}
                                                ></i>                                            </button>

                                            <Link to={`/product/${item._id}`} className="btn btn-light rounded-circle shadow">
                                                <i className="bi bi-cart3"></i>
                                            </Link>

                                            <button
                                                type="button"
                                                className="btn btn-light rounded-circle shadow"
                                                onClick={() => setSelectedProduct(item)}
                                                aria-label={`Quick view ${item.name}`}
                                            >
                                                <i className="bi bi-eye"></i>
                                            </button>
                                        </div>

                                    </div>

                                </div>



                                {/* Card Body */}

                                <div className="card-body d-flex flex-column">

                                    <small className="text-muted text-uppercase">
                                        Fashion
                                    </small>

                                    <h6
                                        className="fw-bold mt-2"
                                        style={{
                                            height: "48px",
                                            overflow: "hidden"
                                        }}
                                    >
                                        {item.name}
                                    </h6>


                                    {/* Rating */}

                                    <div className="text-warning mb-2">

                                        <i className="bi bi-star-fill"></i>
                                        <i className="bi bi-star-fill"></i>
                                        <i className="bi bi-star-fill"></i>
                                        <i className="bi bi-star-fill"></i>
                                        <i className="bi bi-star-half"></i>

                                        <span className="text-dark ms-2 small">
                                            (4.5)
                                        </span>

                                    </div>


                                    {/* Price */}

                                    <div className="mb-3">

                                        <span className="text-muted text-decoration-line-through me-2">
                                            ₹{item.basePrice}
                                        </span>

                                        <span className="fw-bold fs-5 text-dark">
                                            ₹{item.finalPrice}
                                        </span>

                                    </div>


                                    {/* Add To Cart */}

                                    <Link to={`/product/${item._id}`} className="btn btn-dark rounded-pill mt-auto">

                                        <i className="bi bi-bag-plus me-2"></i>

                                        View Details

                                    </Link>

                                </div>

                            </div>
                        </SwiperSlide>
                    })
                }
            </Swiper>
        </>
    )
}

export default ProductsSlider
