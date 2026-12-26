import { GET_ADMIN_ALLORDERS, UPDATE_ORDERS_STATUS } from "../Constants";

export function getOrders(){
    return{
        type:GET_ADMIN_ALLORDERS
    }
}

export function updateOrderStatus({data,id}){
    return{
        type:UPDATE_ORDERS_STATUS,
        payload:data,
        id:id
    }
}