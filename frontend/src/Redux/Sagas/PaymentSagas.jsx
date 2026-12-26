import { call, put, takeEvery } from "redux-saga/effects";

import {
    CREATE_PAYMENT,
    CREATE_PAYMENT_RED,
    CREATE_PAYMENT_FAIL,

    VERIFY_PAYMENT,
    VERIFY_PAYMENT_RED,
    VERIFY_PAYMENT_FAIL

} from "../Constants";

import {
    createRecord
} from "./Services";


// =============================
// CREATE RAZORPAY ORDER
// =============================

export function* createPaymentSaga(action) {

    try {

        const response = yield call(
            createRecord,
            "payment",
            action.payload
        );

        if (response.success) {

            yield put({
                type: CREATE_PAYMENT_RED,
                payload: response.resultObj
            });

        } else {

            yield put({
                type: CREATE_PAYMENT_FAIL,
                error: response.message
            });

        }

    } catch (error) {

        yield put({
            type: CREATE_PAYMENT_FAIL,
            error: error.message
        });

    }

}


// =============================
// VERIFY PAYMENT
// =============================

export function* verifyPaymentSaga(action) {

    try {

        const response = yield call(
            createRecord,
            "payment/verify",
            action.payload
        );

        if (response.success) {

            yield put({
                type: VERIFY_PAYMENT_RED,
                payload: response.resultObj
            });

        } else {

            yield put({
                type: VERIFY_PAYMENT_FAIL,
                error: response.message
            });

        }

    } catch (error) {

        yield put({
            type: VERIFY_PAYMENT_FAIL,
            error: error.message
        });

    }

}


// =============================
// PAYMENT SAGAS
// =============================

export function* PaymentSagas() {

    yield takeEvery(
        CREATE_PAYMENT,
        createPaymentSaga
    );

    yield takeEvery(
        VERIFY_PAYMENT,
        verifyPaymentSaga
    );

}