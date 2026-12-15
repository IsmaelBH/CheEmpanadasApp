import {
    collection,
    getDocs,
    orderBy,
    query,
    where,
} from "firebase/firestore";

import { db } from "./firebase";

export interface Product {
    id: string;
    name: string;
    description: string;
    emoji: string;
    price: number | null;
    available: boolean;
    sortOrder: number;
}

export const getProducts = async (): Promise<Product[]> => {
    const productsRef = collection(db, "products");

    const productsQuery = query(
        productsRef,
        where("available", "==", true),
        orderBy("sortOrder", "asc")
    );

    const snapshot = await getDocs(productsQuery);

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
    })) as Product[];
};