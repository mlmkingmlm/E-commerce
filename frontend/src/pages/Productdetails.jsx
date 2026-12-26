import React, { useEffect, useState } from 'react'
import Breadcrup from '../component/Breadcrup'
import { getProduct } from "../Redux/ActionCreators/ProductActionCreator";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams, useNavigate } from 'react-router-dom';
import ProductsSlider from '../component/ProductsSlider';
import { getCart, createCart } from "../Redux/ActionCreators/CartActionCreator"
import { getWishlist, createWishlist } from "../Redux/ActionCreators/WishlistActionCreator"
import { getReview } from "../Redux/ActionCreators/ReviewActionCreator";

import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-cards';

import "../../public/swiper/style.css"

// import required modules
import { EffectCards } from 'swiper/modules';
import { color } from 'framer-motion';
import { toast } from 'react-toastify';

function Productdetails() {
  let { data: ProductStateData } = useSelector(state => state.ProductStateData);
  let { data: ReviewStateData } = useSelector(state => state.ReviewStateData);

  let CartStateData = useSelector(state => state.CartStateData)
  let { data: WishlistStateData } = useSelector(
    state => state.WishlistStateData
  )
  let navigate = useNavigate()
  let dispatch = useDispatch()
  let { id } = useParams();
  let [data, setData] = useState([]);
  let [relateddata, setRelateddata] = useState([]);
  let [input, setInput] = useState({
    qty: 1,
    color: "",
    size: ""
  });

  function quantity(value) {
    if (value === "min" && input.qty > 1)
      return input.qty - 1
    else if (value === "plus" && input.qty < data.stockQuantity)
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

    // Multiple colors hone par color select karna mandatory
    if (data?.color?.length > 1 && !input.color) {
      toast.error("Please Selecr a color")
      return;
    }

    // Agar sirf ek color hai to auto select
    const selectedColor =
      data?.color?.length === 1
        ? data.color[0]
        : input.color;

    // Multiple sizes hone par size select karna mandatory
    if (data?.size?.length > 1 && !input.size) {
      toast.error("Please Select a Size")
      return;
    }

    // Agar sirf ek size hai to auto select
    const selectedSize =
      data?.size?.length === 1
        ? data.size[0]
        : input.size;

    dispatch(
      createCart({
        productId: id,
        color: selectedColor,
        size: selectedSize,
        quantity: input.qty
      })
    );

    navigate("/cart");
  }

  function addtowishlist() {
    dispatch(createWishlist({ productId: id }))
    navigate("/wishlist")
  }

  // calculate review average 

  const reviews = ReviewStateData?.reviews || [];

  const totalReviews =
    ReviewStateData?.totalReviews || reviews.length || 0;

  const averageRating =
    Number(ReviewStateData?.averageRating || 0);

  const getRatingCount = (rating) => {

    return reviews.filter(
      item => Number(item.rating) === rating
    ).length;

  };

  const getRatingPercentage = (rating) => {

    if (!totalReviews) {
      return 0;
    }

    return Math.round(
      (getRatingCount(rating) / totalReviews) * 100
    );

  };

  useEffect(() => {
    dispatch(getProduct());
    dispatch(getCart());
    dispatch(getWishlist());

    if (id) {
      dispatch(getReview(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (ProductStateData.length && id) {
      let item = ProductStateData.filter(x => x.active).find(x => x._id === id);
      setData(item || null);

      if (item) {
        let relatedproducts = ProductStateData.filter(
          x => x.active && x.brand === item.brand && x._id !== item.id
        );
        setRelateddata(relatedproducts);
      }
    }
  }, [ProductStateData, id]);
  return (
    <>
      {/*start page content*/}
      <div className="page-content">
        {/*start product details*/}
        <section className="py-4 mt-3">
          <div className="container">
            <div className="row g-4">
              <div className="col-12 col-xl-7">
                <div className="col-10 mt-5">
                  {data?.pic?.length ? (
                    <Swiper
                      effect="cards"
                      grabCursor={true}
                      modules={[EffectCards]}
                      className="mySwiper myswiper-product w-100"
                      style={{ height: 400 }}
                    >
                      {data.pic.map((item, index) => (
                        <SwiperSlide key={index} className='product-swiper-slide'>
                          <img className='productswiper-img'
                            src={item}
                            alt={data?.name || "Product image"}
                          />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  ) : (
                    <p>Loading images...</p>
                  )}
                </div>
              </div>
              <div className="col-12 col-xl-5">
                <div className="product-info">
                  <h4 className="product-title fw-bold mb-1">{data.name}</h4>
                  <p className="mb-0">
                    {data.description}
                  </p>
                  <div className="product-rating">

                    <div className="hstack gap-2 border p-1 mt-3 width-content">

                      <div>

                        <span className="rating-number">
                          {averageRating.toFixed(1)}
                        </span>

                        <i className="bi bi-star-fill ms-1 text-warning" />

                      </div>

                      <div className="vr" />

                      <div>
                        {totalReviews} Ratings
                      </div>

                    </div>

                  </div>
                  <hr />
                  <div className="product-price d-flex align-items-center gap-3">
                    <div className="h4 fw-bold">₹{data.finalPrice}</div>
                    <div className="h5 fw-light text-muted text-decoration-line-through">
                      {data.basePrice}
                    </div>
                    <div className="h4 fw-bold text-danger">{data.discount}% Off</div>
                  </div>
                  <p className="fw-bold mb-0 mt-1 text-success">
                    inclusive of all taxes
                  </p>
                  <div className="more-colors mt-4">
                    <h6 className="fw-bold mb-3">More Colors</h6>
                    <div className="d-flex align-items-center gap-3">
                      {
                        data?.color?.length ? (data.color.map((item, index) => {
                          return <button key={index} className="me-2" style={{ display: "inline-block", width: "20px", height: "20px", backgroundColor: item, borderRadius: "50%", border: input.color == item ? "2px solid blue" : "1px solid black" }} title={item} onClick={() => getInputData("color", item)}></button>
                        })) : null
                      }
                    </div>
                  </div>
                  <div className="size-chart mt-4">
                    <h6 className="fw-bold mb-3">Select Size</h6>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      {
                        data?.size?.length ? (
                          data.size.map((item, index) => {
                            return <div className="">
                              <button type="button" style={{ border: input.size == item ? "2px solid red" : "1px solid black" }} onClick={() => getInputData("size", item)}>{item}</button>
                            </div>
                          })
                        ) : (null)
                      }
                    </div>
                  </div>
                  <div className="mt-3 btn-group">
                    <h6 className='fw-bold mt-3 me-1'>Select Quantity:</h6>
                    <button className='btn btn-dark' onClick={() => getInputData("qty", "min")}><i className='bi bi-dash text-light'></i></button>
                    <h3 className='w-50 m-auto text-center'>{input.qty}</h3>
                    <button className='btn btn-dark' onClick={() => getInputData("qty", "plus")}><i className='bi bi-plus text-light'></i></button>
                  </div>
                  <div className="cart-buttons mt-3">
                    <div className="buttons d-flex flex-column flex-lg-row gap-3 mt-4">
                      <button
                        className="btn btn-lg btn-dark btn-ecomm px-5 py-3 col-lg-6"
                        onClick={addtocart}
                      >
                        <i className="bi bi-basket2 me-2" />
                        Add to Bag
                      </button>
                      <button
                        className="btn btn-lg btn-outline-dark btn-ecomm px-5 py-3"
                        onClick={addtowishlist}
                      >
                        <i className="bi bi-suit-heart me-2" />
                        Wishlist
                      </button>
                    </div>
                  </div>
                  <hr className="my-3" />
                  <div className="product-info">
                    <h6 className="fw-bold mb-3">Product Details</h6>
                    <p className="mb-1">
                      There are many variations of passages of Lorem Ipsum
                    </p>
                    <p className="mb-1">
                      All the Lorem Ipsum generators on the Internet tend to repeat
                    </p>
                    <p className="mb-1">
                      Contrary to popular belief, Lorem Ipsum is not simply random
                      text. It has roots in a piece
                    </p>
                    <p className="mb-1">
                      The standard chunk of Lorem Ipsum used since the 1500s is
                      reproduced below for those interested.
                    </p>
                  </div>
                  <hr className="my-3" />
                  <div className="customer-ratings">

                    <h6 className="fw-bold mb-3">
                      Customer Ratings
                    </h6>

                    <div className="d-flex align-items-center gap-4 gap-lg-5 flex-wrap flex-lg-nowrap">

                      {/* Average Rating */}

                      <div>

                        <h1 className="mb-2 fw-bold">

                          {averageRating.toFixed(1)}

                          <span className="fs-5 ms-2 text-warning">
                            <i className="bi bi-star-fill" />
                          </span>

                        </h1>

                        <p className="mb-0">
                          {totalReviews} Verified Reviews
                        </p>

                      </div>


                      <div className="vr d-none d-lg-block" />


                      {/* Rating Distribution */}

                      <div className="w-100">

                        {[5, 4, 3, 2, 1].map((rating) => (

                          <div
                            key={rating}
                            className="rating-wrrap hstack gap-2 align-items-center"
                          >

                            <p className="mb-0">
                              {rating}
                            </p>

                            <div>
                              <i className="bi bi-star-fill text-warning" />
                            </div>

                            <div
                              className="progress flex-grow-1 mb-0 rounded-0"
                              style={{ height: 4 }}
                            >

                              <div
                                className="progress-bar"
                                role="progressbar"
                                style={{
                                  width: `${getRatingPercentage(rating)}%`
                                }}
                              />

                            </div>

                            <p className="mb-0">
                              {getRatingCount(rating)}
                            </p>

                          </div>

                        ))}

                      </div>

                    </div>

                  </div>
                  <hr className="my-3" />
                  <div className="customer-reviews">

                    <h6 className="fw-bold mb-3">
                      Customer Reviews ({totalReviews})
                    </h6>


                    {reviews.length === 0 ? (

                      <div className="text-center py-4 border">

                        <i
                          className="bi bi-chat-square-text fs-1 text-muted"
                        />

                        <h6 className="mt-3">
                          No reviews yet
                        </h6>

                        <p className="text-muted mb-0">
                          Be the first customer to review this product.
                        </p>

                      </div>

                    ) : (

                      <div className="reviews-wrapper">

                        {reviews.map((item) => (

                          <React.Fragment key={item._id}>

                            <div className="d-flex flex-column flex-lg-row gap-3">

                              {/* Rating */}

                              <div>

                                <span
                                  className={`badge rounded-0 ${item.rating >= 4
                                    ? "bg-green"
                                    : item.rating === 3
                                      ? "bg-warning text-dark"
                                      : "bg-danger"
                                    }`}
                                >

                                  {item.rating}

                                  <i className="bi bi-star-fill ms-1" />

                                </span>

                              </div>


                              {/* Review */}

                              <div className="flex-grow-1">

                                <p className="mb-2">
                                  {item.review}
                                </p>


                                <div className="d-flex flex-column flex-sm-row gap-3 mt-3">

                                  <div className="hstack flex-grow-1 gap-3">

                                    <p className="mb-0">

                                      {item.user?.name ||
                                        "Verified Customer"}

                                    </p>

                                    <div className="vr" />

                                    <div className="date-posted">

                                      {new Date(
                                        item.createdAt
                                      ).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric"
                                      })}

                                    </div>

                                  </div>

                                </div>

                              </div>

                            </div>

                            <hr />

                          </React.Fragment>

                        ))}


                        {reviews.length >= 5 && (

                          <div className="text-center">

                            <button
                              type="button"
                              className="btn btn-ecomm btn-outline-dark"
                            >

                              View All Reviews

                              <i className="bi bi-arrow-right ms-2" />

                            </button>

                          </div>

                        )}

                      </div>

                    )}

                  </div>
                </div>
              </div>
            </div>
            {/*end row*/}
          </div>
        </section>
        {/*start product details*/}
        {/*start product details*/}
        <section className="section-padding">
          <div className="container">
            <div className="separator pb-3">
              <div className="line" />
              <h3 className="mb-0 h3 fw-bold">Similar Products</h3>
              <div className="line" />
            </div>
            <ProductsSlider data={relateddata} />
          </div>
        </section>
        {/*end product details*/}
      </div>
      {/*end page content*/}
    </>

  )
}

export default Productdetails
