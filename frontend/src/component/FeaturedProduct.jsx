import React, { useState } from "react";
import ProductsSlider from "./ProductsSlider";
import QuickView from "./QuickView";

import { createWishlist, getWishlist } from "../Redux/ActionCreators/WishlistActionCreator";


function FeaturedProduct({ title, data }) {

  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <>
      <section className="section-padding">
        <div className="container">

          <div className="text-center pb-3">
            <h3 className="mb-0 h3 fw-bold">
              {title} Products
            </h3>

            <p className="mb-0">
              Check New Arrivals
            </p>
          </div>

          <QuickView product={selectedProduct} />

          <div className="product-thumbs">

            <ProductsSlider
              data={data}
              setSelectedProduct={setSelectedProduct}
            />

          </div>

        </div>
      </section>
    </>
  );
}

export default FeaturedProduct;