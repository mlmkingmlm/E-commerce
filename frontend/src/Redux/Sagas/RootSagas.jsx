import { all } from "redux-saga/effects";
import { MaincategorySagas } from "./MainCategorySagas";
import { SubcategorySagas } from "./SubCategorySagas";
import { FeatureSagas } from "./FeatureSagas";
import { BrandSagas } from "./BrandSagas";
import { FaqSagas } from "./FaqSagas";
import { ProductSagas } from "./ProductSagas";
import { SettingSagas } from "./SettingSagas";
import { CartSagas } from "./CartSagas";
import { CheckoutSagas } from "./CheckoutSagas";
import { TestimonialSagas } from "./TestimonialSagas";
import { UsersSagas } from "./UsersSagas";
import { WishlistSagas } from "./WishlistSagas";
import { AddressSagas } from "./AddressSagas";
import { OrdersStatusSagas } from "./OrdersStatusSagas";
import { PaymentSagas } from "./PaymentSagas";
import { ReviewSagas } from "./ReviewSagas";

export default function* RootSagas() {
    yield all([
        MaincategorySagas(),
        SubcategorySagas(),
        BrandSagas(),
        FeatureSagas(),
        FaqSagas(),
        ProductSagas(),
        UsersSagas(),
        SettingSagas(),
        WishlistSagas(),
        CartSagas(),
        AddressSagas(),
        CheckoutSagas(),
        OrdersStatusSagas(),
        PaymentSagas(),
        ReviewSagas(),
        TestimonialSagas()
    ])
}