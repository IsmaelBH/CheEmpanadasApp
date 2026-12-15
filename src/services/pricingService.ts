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
    promotion6: 650,
    promotion12: 1150,
};

export const calculateOrderPricing = (
    quantity: number
): OrderPricing => {
    if (!Number.isInteger(quantity) || quantity < 0) {
        throw new Error("La cantidad debe ser un número entero positivo.");
    }

    const regularTotal = quantity * PRICES.individual;

    const promotion6 = quantity === 6 ? 1 : 0;
    const promotion12 = quantity === 12 ? 1 : 0;

    const total =
        promotion6 === 1
            ? PRICES.promotion6
            : promotion12 === 1
                ? PRICES.promotion12
                : regularTotal;

    return {
        totalQuantity: quantity,
        regularTotal,
        promotion12,
        promotion6,
        individual:
            promotion6 || promotion12 ? 0 : quantity,
        discount: regularTotal - total,
        total,
    };
};