import { GET_ADMIN_ALLORDERS, GET_ADMIN_ALLORDERS_RED, RESET_ORDER_STATUS, UPDATE_ORDERS_STATUS_FAIL, UPDATE_ORDERS_STATUS_RED } from "../Constants";


const initialState = {
    data: [],
    loading: false,
    error: null,
    actionStatus: null,
    message: null
}

export function orderStatusReducer(state = initialState, action) {
    switch (action.type) {
        case GET_ADMIN_ALLORDERS_RED:
            return {
                ...state,
                data: action.payload
            }
        case UPDATE_ORDERS_STATUS_RED:
            return {
                ...state,
                loading: false,
                success: true,
                data: state.data.map(item =>
                    item._id === action.payload._id ? action.payload : item
                ),
                message: action.message
            }

        case UPDATE_ORDERS_STATUS_FAIL:
            return {
                ...state,
                loading: false,
                success: false,
                error: action.error
            };

        case RESET_ORDER_STATUS:
            return {
                ...state,
                success: false,
                error: null,
                message: ""
            };

        default:
            return state

    }
}