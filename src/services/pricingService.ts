export interface OrderPricing {
    totalQuantity: number;
    regularTotal: number;
    promotion12: number;
    promotion6: number;
    individual: number;
    discount: number;
    total: number;
}

const PRICES = {
    individual: 120,
    promotion6: 600,
};

export const calculateOrderPricing = (
    quantity: number
): OrderPricing => {
    if (!Number.isInteger(quantity) || quantity < 0) {
        throw new Error("La cantidad debe ser un número entero positivo.");
    }

    const regularTotal = quantity * PRICES.individual;

    const promotion6 = Math.floor(quantity / 6);
    const promotion12 = Math.floor(quantity / 12);

    const individual = quantity % 6;

    const total =
        promotion6 * PRICES.promotion6 +
        individual * PRICES.individual;

    return {
        totalQuantity: quantity,
        regularTotal,
        promotion12,
        promotion6,
        individual,
        discount: regularTotal - total,
        total,
    };
};