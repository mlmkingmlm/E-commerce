import { call, put, takeEvery } from "redux-saga/effects";
import { createRecord, deleteRecord, getRecord, updateRecord } from "./Services";
import { CREATE_REVIEW, CREATE_REVIEW_FAIL, DELETE_REVIEW, DELETE_REVIEW_RED, GET_PRODUCT_REVIEWS, GET_PRODUCT_REVIEWS_FAIL, GET_PRODUCT_REVIEWS_RED, UPDATE_REVIEW, UPDATE_REVIEW_RED, CREATE_REVIEW_RED } from "../Constants";


export function* createSaga(action) {
    try {
        let response = yield call(createRecord, "review", action.payload);
        if (response.success) {
            yield put({ type: CREATE_REVIEW_RED, payload: response.resultObj });
        }
        else {
            yield put({ type: CREATE_REVIEW_FAIL, payload: response.message })
        }
    }
    catch (error) {
        yield put({ type: CREATE_REVIEW_FAIL, payload: error.message })
    }
}

export function* getSaga(action) {
    try {
        let response = yield call(getRecord, `review`, action.payload);
        yield put({ type: GET_PRODUCT_REVIEWS_RED, payload: response });
    }
    catch (error) {
        yield put({ type: GET_PRODUCT_REVIEWS_FAIL, payload: error.message })
    }
}

export function* updateSaga(action) {
    let response = yield updateRecord("review", action.payload);
    yield put({ type: UPDATE_REVIEW_RED, payload: response });
}

export function* deleteSaga(action) {
    let response = yield deleteRecord("review", action.payload);
    yield put({ type: DELETE_REVIEW_RED, payload: response });
}

export function* ReviewSagas() {
    yield takeEvery(CREATE_REVIEW, createSaga)
    yield takeEvery(GET_PRODUCT_REVIEWS, getSaga)
    yield takeEvery(UPDATE_REVIEW, updateSaga)
    yield takeEvery(DELETE_REVIEW, deleteSaga)
}