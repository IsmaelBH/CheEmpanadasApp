import {
    addDoc,
    collection,
    serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";
import { calculateOrderPricing } from "./pricingService";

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
    // Organizamos los productos del pedido.
    const items: Record<string, number> = {};

    data.items.forEach((item) => {
        items[item.productId] = item.quantity;
    });

    // Calculamos la cantidad total.
    const totalQuantity = data.items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // Calculamos los precios con las promociones vigentes.
    const pricing = calculateOrderPricing(totalQuantity);

    // Construimos el documento del pedido.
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

        // Información económica del pedido.
        regularTotal: pricing.regularTotal,
        discount: pricing.discount,
        total: pricing.total,

        pricing: {
            promotion6: pricing.promotion6,
            promotion12: pricing.promotion12,
            individual: pricing.individual,
        },

        status: "pending",
        priceStatus: "calculated",

        createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(
        collection(db, "orders"),
        orderData
    );

    return docRef.id;
};