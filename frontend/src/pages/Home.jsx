import React, { useState } from 'react'
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, EffectFade } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

import FeaturedProduct from '../component/FeaturedProduct'
import LatestProduct from '../component/LatestProduct'
import Offer from '../component/Offer'
import SpecialProducts from '../component/SpecialProducts'
import Brands from '../component/Brands'
import { Link } from 'react-router-dom'
import { getProduct } from "../Redux/ActionCreators/ProductActionCreator"
import { getMaincategory } from "../Redux/ActionCreators/MaincategoryActionCreator"
import { getSubcategory } from "../Redux/ActionCreators/SubcategoryActionCreator"
import { useDispatch, useSelector } from 'react-redux'
import { useEffect } from 'react'
import CategorySlider from '../component/CategorySlider'
import QuickView from '../component/QuickView';
// import { BrowserRouter, Route, Router } from 'react-router-dom'


function Home() {
  let { data: MaincategoryStateData } = useSelector(state => state.MaincategoryStateData)
  let { data: SubcategoryStateData } = useSelector(state => state.SubcategoryStateData)
  let { data: ProductStateData } = useSelector(state => state.ProductStateData)
  const [selectedProduct, setSelectedProduct] = useState(null);


  let dispatch = useDispatch()
  useEffect(() => {
    (() => {
      dispatch(getMaincategory())
    })()
  }, [MaincategoryStateData.length])
  useEffect(() => {
    (() => {
      dispatch(getSubcategory())
    })()
  }, [dispatch])
  useEffect(() => {
    (() => {
      dispatch(getProduct())
    })()
  }, [dispatch])

  const slides = [
    {
      title: "Women's Fashion",
      subtitle: "NEW COLLECTION 2026",
      desc: "premium fashion with up to 60% OFF.",
      img: "assets/images/women-image.png",
      bg: "linear-gradient(135deg,#111827,#2563eb)",
      link: "/shop/subcategory/Female"
    },

    {
      title: "Men's Fashion",
      subtitle: "LATEST TRENDING",
      desc: "Exclusive styles for modern men.",
      img: "assets/images/men-hero-image.png",
      bg: "linear-gradient(135deg,#111827,#dc2626)",
      link: "/shop/subcategory/Male"
    },

    {
      title: "Kids Collection",
      subtitle: "NEW ARRIVALS",
      desc: "Premium fashion for kids.",
      img: "assets/images/sliders/s_3.webp",
      bg: "linear-gradient(135deg,#312e81,#7c3aed)",
      link: "/shop/subcategory/Kids"
    },

    {
      title: "Electronics",
      subtitle: "MEGA SALE",
      desc: "Latest gadgets at amazing prices.",
      img: "assets/images/sliders/s_4.webp",
      bg: "linear-gradient(135deg,#111827,#f59e0b)",
      link: "/shop/maincategory/Electronics"
    },

    {
      title: "Furniture",
      subtitle: "SUPER DEALS",
      desc: "Modern furniture for every home.",
      img: "assets/images/sliders/s_5.webp",
      bg: "linear-gradient(135deg,#14532d,#22c55e)",
      link: "/shop/maincategory/furniture"
    }
  ];
  return (
    <>
      {/*start page content*/}
      <div className="page-content">
        {/*start carousel*/}
        <section className="home-hero-section">

          <Swiper
            className="home-hero-swiper"
            modules={[Navigation, Pagination, Autoplay, EffectFade]}
            navigation
            pagination={{ clickable: true }}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
            }}
            effect="fade"
            loop
          >
            {slides.map((item, index) => (
              <SwiperSlide key={index}>
                <div
                  className="home-hero-slide"
                  style={{ background: item.bg }}
                >
                  <div className="container">

                    <div className="row align-items-center home-hero-row">

                      <div className="col-12 col-lg-6">
                        <div className="home-hero-content">

                          <span className="home-hero-badge">
                            {item.subtitle}
                          </span>

                          <h1 className="home-hero-title">
                            {item.title}
                          </h1>

                          <p className="home-hero-description">
                            {item.desc}
                          </p>

                          <Link
                            to={item.link}
                            className="home-hero-button"
                          >
                            Shop Now →
                          </Link>

                        </div>

                      </div>

                      <div className="col-12 col-lg-6 text-center">
                        <img
                          src={item.img}
                          alt={item.title}
                          className="home-hero-image"
                        />

                      </div>

                    </div>

                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

        </section>
        {/*end carousel*/}
        {
          (MaincategoryStateData || []).filter(x => x.active).map(item => {
            return <FeaturedProduct key={item.id} title={item.name} data={(ProductStateData || []).filter(x => x.maincategory === item.name & x.stockQuantity > 0)} setSelectedProduct={setSelectedProduct} />
          })
        }
        <LatestProduct category={(MaincategoryStateData || []).filter(x => x.active)} data={(ProductStateData || []).filter(x => x.active & x.stockQuantity > 0)} setSelectedProduct={setSelectedProduct} />

        <Offer />
        <QuickView product={selectedProduct} />

        {
          ProductStateData && ProductStateData.length > 0 ? (<SpecialProducts data={ProductStateData[ProductStateData.length - 1]} />) : (<p className="text-center">Loading...</p>)
        }
        <Brands />
        {SubcategoryStateData && SubcategoryStateData.length > 0 ? (
          <CategorySlider title="Subcategory" data={SubcategoryStateData.filter(x => x.active)} />
        ) : (
          <p className="text-center">Loading categories...</p>
        )}
      </div>
    </>
  )
}

export default Home
