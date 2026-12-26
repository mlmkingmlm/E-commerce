import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getFeature } from "../Redux/ActionCreators/FeatureActionCreator"

import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/pagination';

// import required modules
import { Autoplay, FreeMode, Pagination } from 'swiper/modules';
import { Link } from 'react-router-dom';

import "../../public/assets/css/Offer.css"

function Offer() {
  let [slidesPerView, setSlidesPerView] = useState()

  const options = {
    slidesPerView,
    spaceBetween: 25,
    loop: true,

    autoplay: {
      delay: 2500,
      disableOnInteraction: false
    },

    speed: 900,

    breakpoints: {
      0: {
        slidesPerView: 1
      },
      576: {
        slidesPerView: 2
      },
      768: {
        slidesPerView: 3
      },
      992: {
        slidesPerView: 4
      }
    },

    modules: [Autoplay]
  }


  let { data: FeatureStateData } = useSelector(state => state.FeatureStateData);
  let dispatch = useDispatch();

  useEffect(() => {
    (() => {
      dispatch(getFeature());
    })()
  }, [dispatch])
  return (
    <section className="product-thumb-slider section-padding">
      <div className="container">
        <div className="text-center pb-3">
          <h3 className="mb-0 h3 fw-bold">What We Offer!</h3>
          <p className="mb-0 text-capitalize">Our System Can Provide Multiple Services For User Comfirt</p>
        </div>
        <Swiper {...options}>
          {(FeatureStateData || []).filter(x => x.active).map(item => {
            return <SwiperSlide key={item.id}>
              <div className="offer-card">
                {
                  item.name === "Free Delivery" ? (
                    <div className="delivery-animation">

                      <div className="cloud cloud1"></div>
                      <div className="cloud cloud2"></div>

                      <div className="truck-wrapper">

                        <i className="fa-regular fa-truck truck"></i>

                        <div className="smoke smoke1"></div>
                        <div className="smoke smoke2"></div>

                      </div>

                      <div className="road">

                        <span></span>
                        <span></span>
                        <span></span>

                      </div>

                    </div>
                  ) :
                    item.name === "Easy Return" ? (

                      <div className="return-animation">

                        <div className="return-arrow">
                          <i className="fa-solid fa-rotate-left"></i>
                        </div>

                        <div className="return-box">

                          <i className="fa-solid fa-box"></i>

                        </div>

                      </div>

                    ) :
                      item.name === "Secure Payment" ? (

                        <div className="payment-animation">

                          <div className="credit-card">
                            <i className="fa-regular fa-credit-card"></i>
                          </div>

                          <div className="shield">
                            <i className="fa-solid fa-shield-halved"></i>
                          </div>

                          <div className="success-circle">
                            <i className="fa-solid fa-check"></i>
                          </div>

                        </div>

                      ) :
                        item.name === "Support" ? (

                          <div className="support-animation">

                            <div className="support-headset">
                              <i className="fa-solid fa-headset"></i>
                            </div>

                            <div className="chat-bubble">

                              <span></span>
                              <span></span>
                              <span></span>

                            </div>

                          </div>

                        ) : (
                          <div className="offer-icon">
                            <i className={item.icon}></i>
                          </div>
                        )

                }

                < h4 > {item.name}</h4>

                <p>{item.description}</p>
              </div>
            </SwiperSlide>

          })}
        </Swiper>
      </div>
      {/*end row*/}
    </section >

  )
}

export default Offer
