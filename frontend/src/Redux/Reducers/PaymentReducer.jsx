import {
    CREATE_PAYMENT,
    CREATE_PAYMENT_RED,
    CREATE_PAYMENT_FAIL,

    VERIFY_PAYMENT,
    VERIFY_PAYMENT_RED,
    VERIFY_PAYMENT_FAIL

} from "../Constants";


const INITIAL_STATE = {

    loading: false,

    success: false,

    message: "",

    error: "",

    razorpayOrder: null,

    order: null

};


export function paymentReducer(
    state = INITIAL_STATE,
    action
) {

    switch (action.type) {


        // =========================
        // CREATE PAYMENT
        // =========================

        case CREATE_PAYMENT:

            return {
                ...state,
                loading: true,
                error: "",
                success: false
            };


        case CREATE_PAYMENT_RED:

            return {
                ...state,
                loading: false,
                success: true,
                razorpayOrder: action.payload,
                error: ""
            };


        case CREATE_PAYMENT_FAIL:

            return {
                ...state,
                loading: false,
                success: false,
                error: action.error
            };


        // =========================
        // VERIFY PAYMENT
        // =========================

        case VERIFY_PAYMENT:

            return {
                ...state,
                loading: true,
                error: ""
            };


        case VERIFY_PAYMENT_RED:

            return {
                ...state,
                loading: false,
                success: true,
                order: action.payload,
                error: ""
            };


        case VERIFY_PAYMENT_FAIL:

            return {
                ...state,
                loading: false,
                success: false,
                error: action.error
            };


        default:

            return state;

    }

}