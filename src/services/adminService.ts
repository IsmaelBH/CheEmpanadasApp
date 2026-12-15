import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    type User,
} from "firebase/auth";

import {
    collection,
    doc,
    onSnapshot,
    orderBy,
    query,
    updateDoc,
    type Timestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

// UID autorizado como administrador
const ADMIN_UID = "M4EnsVhvuBWvK8HCH45qwQq3eg43";

// Estados posibles de un pedido
export type OrderStatus =
    | "pending"
    | "confirmed"
    | "preparing"
    | "ready"
    | "delivered"
    | "cancelled";

// Estructura de un pedido
export interface Order {
    id: string;
    customerName: string;
    customerPhone: string;
    deliveryMethod: "delivery" | "pickup";
    address: string;
    references: string;
    paymentMethod: "cash" | "brou" | "prex";

    items: Record<string, number>;
    totalQuantity: number;

    // Información económica
    regularTotal?: number;
    discount?: number;
    total?: number;

    pricing?: {
        promotion6: number;
        promotion12: number;
        individual: number;
    };

    status: OrderStatus;
    priceStatus: string;
    createdAt: Timestamp | null;
}

// Comprobar si el usuario es administrador
export const isAdmin = (user: User | null): boolean => {
    return user !== null && user.uid === ADMIN_UID;
};

// Iniciar sesión
export const loginAdmin = async (
    email: string,
    password: string
): Promise<User> => {
    const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    if (!isAdmin(credential.user)) {
        await signOut(auth);

        throw new Error(
            "Esta cuenta no tiene permisos de administrador."
        );
    }

    return credential.user;
};

// Cerrar sesión
export const logoutAdmin = async (): Promise<void> => {
    await signOut(auth);
};

// Escuchar cambios de autenticación
export const observeAdminAuth = (
    callback: (user: User | null) => void
) => {
    return onAuthStateChanged(auth, (user) => {
        callback(isAdmin(user) ? user : null);
    });
};

// Escuchar pedidos en tiempo real
export const subscribeToOrders = (
    callback: (orders: Order[]) => void,
    onError: (error: Error) => void
) => {
    const ordersQuery = query(
        collection(db, "orders"),
        orderBy("createdAt", "desc")
    );

    return onSnapshot(
        ordersQuery,
        (snapshot) => {
            const orders: Order[] = snapshot.docs.map((item) => ({
                id: item.id,
                ...(item.data() as Omit<Order, "id">),
            }));

            callback(orders);
        },
        (error) => {
            onError(error);
        }
    );
};

// Cambiar estado de un pedido
export const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus
): Promise<void> => {
    const orderRef = doc(db, "orders", orderId);

    await updateDoc(orderRef, {
        status,
    });
};
