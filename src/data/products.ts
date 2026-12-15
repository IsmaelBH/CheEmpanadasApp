export interface Product {
    id: string;
    name: string;
    description: string;
    emoji: string;
    price: number | null;
}

export const PRODUCTS: Product[] = [
    {
        id: "carne",
        name: "Carne",
        description: "Un clásico que nunca falla",
        emoji: "🥟",
        price: null,
    },
    {
        id: "jamon-queso",
        name: "Jamón y queso",
        description: "La combinación perfecta",
        emoji: "🧀",
        price: null,
    },
    {
        id: "pollo",
        name: "Pollo",
        description: "Suave y sabrosa",
        emoji: "🍗",
        price: null,
    },
    {
        id: "criolla",
        name: "Criolla",
        description: "Con todo el sabor criollo",
        emoji: "🌶️",
        price: null,
    },
    {
        id: "queso-cebolla",
        name: "Queso y cebolla",
        description: "Cremosa y deliciosa",
        emoji: "🧅",
        price: null,
    },
    {
        id: "queso-longaniza",
        name: "Queso y longaniza",
        description: "Una combinación potente",
        emoji: "🔥",
        price: null,
    },
];