import {
    addDoc,
    collection,
    serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

import type { CartItem } from "../features/cart/cartSlice";

export type OrderDeliveryMethod = "delivery" | "pickup";

export type OrderPaymentMethod = "cash" | "brou" | "prex";

interface CreateOrderData {
    customerName: string;
    customerPhone: string;
    deliveryMethod: OrderDeliveryMethod;
    address: string;
    references: string;
    paymentMethod: OrderPaymentMethod;
    items: CartItem[];
}

export const createOrder = async (data: CreateOrderData) => {
    const items: Record<string, number> = {};

    data.items.forEach((item) => {
        items[item.productId] = item.quantity;
    });

    const totalQuantity = data.items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const orderData = {
        customerName: data.customerName.trim(),
        customerPhone: data.customerPhone.trim(),

        deliveryMethod: data.deliveryMethod,

        address:
            data.deliveryMethod === "delivery"
                ? data.address.trim()
                : "",

        references:
            data.deliveryMethod === "delivery"
                ? data.references.trim()
                : "",

        paymentMethod: data.paymentMethod,

        items,
        totalQuantity,

        status: "pending",

        priceStatus: "pending",
        createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(
        collection(db, "orders"),
        orderData
    );

    return docRef.id;
};