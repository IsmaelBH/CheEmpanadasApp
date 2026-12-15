import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
    productId: string;
    name: string;
    quantity: number;
}

interface CartState {
    items: CartItem[];
}

const initialState: CartState = {
    items: [],
};

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addItem: (
            state,
            action: PayloadAction<{
                productId: string;
                name: string;
            }>
        ) => {
            const existingItem = state.items.find(
                (item) => item.productId === action.payload.productId
            );

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                state.items.push({
                    ...action.payload,
                    quantity: 1,
                });
            }
        },

        decrementItem: (
            state,
            action: PayloadAction<string>
        ) => {
            const existingItem = state.items.find(
                (item) => item.productId === action.payload
            );

            if (existingItem) {
                existingItem.quantity -= 1;

                if (existingItem.quantity <= 0) {
                    state.items = state.items.filter(
                        (item) => item.productId !== action.payload
                    );
                }
            }
        },

        removeItem: (
            state,
            action: PayloadAction<string>
        ) => {
            state.items = state.items.filter(
                (item) => item.productId !== action.payload
            );
        },

        clearCart: (state) => {
            state.items = [];
        },
    },
});

export const {
    addItem,
    decrementItem,
    removeItem,
    clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;