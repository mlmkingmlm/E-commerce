import {
    CREATE_PAYMENT,
    VERIFY_PAYMENT
} from "../Constants";


export function createPayment(data) {

    return {
        type: CREATE_PAYMENT,
        payload: data
    };

}


export function verifyPayment(data) {

    return {
        type: VERIFY_PAYMENT,
        payload: data
    };

}