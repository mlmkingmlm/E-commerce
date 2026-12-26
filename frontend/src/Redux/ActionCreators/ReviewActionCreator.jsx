import { CREATE_REVIEW, DELETE_REVIEW, GET_PRODUCT_REVIEWS, UPDATE_REVIEW } from "../Constants"

export function createReview(data) {
    return {
        type: CREATE_REVIEW,
        payload: data
    }
};

export function getReview(productId) {
    return {
        type: GET_PRODUCT_REVIEWS,
        payload : productId
    }
};

export function updateReview(data) {
    return {
        type: UPDATE_REVIEW,
        payload: data
    }
}

export function deleteReview(data) {
    return {
        type: DELETE_REVIEW,
        payload: data
    }
}