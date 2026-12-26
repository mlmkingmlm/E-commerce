import { put, takeEvery, call } from "redux-saga/effects";
import { getRecord, updateRecord } from "./Services";
import { GET_ADMIN_ALLORDERS, GET_ADMIN_ALLORDERS_RED, UPDATE_ORDERS_STATUS, UPDATE_ORDERS_STATUS_RED } from "../Constants";

export function* getSaga() {
    try {
        let response = yield call(getRecord, "checkout/allorders");
        if (response) {
            yield put({ type: GET_ADMIN_ALLORDERS_RED, payload: response })
        }
    }
    catch (error) {
        console.log(error)
    }
}

export function* updateSaga(action) {
    try {
        let response = yield call(updateRecord, "checkout", action.payload, action.id);
        if (response) {
            yield put({ type: UPDATE_ORDERS_STATUS_RED, payload: response })
        }
    }
    catch (error) {
        console.log(error)
    }
}

export function* OrdersStatusSagas() {
    yield takeEvery(GET_ADMIN_ALLORDERS, getSaga);
    yield takeEvery(UPDATE_ORDERS_STATUS, updateSaga)
}