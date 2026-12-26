import { act } from "react";
import { CREATE_REVIEW_FAIL, CREATE_REVIEW_RED, DELETE_REVIEW_RED, GET_PRODUCT_REVIEWS_FAIL, GET_PRODUCT_REVIEWS_RED, RESET_REVIEW_STATUS, UPDATE_REVIEW_RED } from "../Constants";

const INITIAL_STATE = {
    loading: false,
    message: "",
    success: false,
    data: [],
    error: null
}
export function reviewReducer(state = INITIAL_STATE, action) {
    console.log(action.type)
    switch (action.type) {
        case CREATE_REVIEW_RED:
            return {
                ...state,
                loading: true,
                message: "Review Created SuccessFully",
                success: true,
                data: [...state.data, action.payload]
            }

        case CREATE_REVIEW_FAIL:
            console.log(action)
            return {
                ...state,
                loading: false,
                success: false,
                error: action.payload
            };

        case GET_PRODUCT_REVIEWS_RED:
            return {
                ...state,
                data: action.payload
            }

        case GET_PRODUCT_REVIEWS_FAIL:
            return {
                ...state,
                loading: false,
                success: false,
                error: action.error
            };

        case UPDATE_REVIEW_RED:
            let index = state.findIndex(x => x.id === action.payload.id);
            state[index].name = action.payload.name;
            state[index].pic = action.payload.pic;
            state[index].active = action.payload.active;
            return state;

        case DELETE_REVIEW_RED:
            return state.filter(x => x.id !== action.payload.id)

        case RESET_REVIEW_STATUS:
            return {
                ...state,
                success: false,
                error: null,
                message: "",
            };
        default:
            return state

    }
}