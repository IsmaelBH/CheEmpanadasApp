import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    logoutAdmin,
    observeAdminAuth,
    subscribeToOrders,
    updateOrderStatus,
    type Order,
    type OrderStatus,
} from "../../services/adminService";

const COLORS = {
    background: "#171717",
    card: "#242424",
    orange: "#F36B21",
    yellow: "#FFC247",
    white: "#FFFFFF",
    gray: "#AAAAAA",
    green: "#39B76B",
    red: "#E65A5A",
};

const STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "Pendiente",
    confirmed: "Confirmado",
    preparing: "Preparando",
    ready: "Listo",
    delivered: "Entregado",
    cancelled: "Cancelado",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
    pending: COLORS.yellow,
    confirmed: "#65A9FF",
    preparing: COLORS.orange,
    ready: COLORS.green,
    delivered: COLORS.gray,
    cancelled: COLORS.red,
};

const PRODUCT_NAMES: Record<string, string> = {
    carne: "Carne",
    "jamon-queso": "Jamón y queso",
    pollo: "Pollo",
    criolla: "Criolla",
    "queso-cebolla": "Queso y cebolla",
    "queso-longaniza": "Queso y longaniza",
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: "confirmed",
    confirmed: "preparing",
    preparing: "ready",
    ready: "delivered",
};

export default function AdminDashboardScreen() {
    const router = useRouter();

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const formatPrice = (amount: number) => `$${amount.toLocaleString("es-UY")}`;

    useEffect(() => {
        let unsubscribeOrders: (() => void) | undefined;

        const unsubscribeAuth = observeAdminAuth((user) => {
            if (!user) {
                unsubscribeOrders?.();
                router.replace("/admin/login");
                return;
            }

            unsubscribeOrders?.();

            unsubscribeOrders = subscribeToOrders(
                (data) => {
                    setOrders(data);
                    setLoading(false);
                    setError("");
                },
                (err) => {
                    console.error("Error cargando pedidos:", err);
                    setError("No pudimos cargar los pedidos.");
                    setLoading(false);
                }
            );
        });

        return () => {
            unsubscribeAuth();
            unsubscribeOrders?.();
        };
    }, [router]);

    const handleLogout = async () => {
        try {
            await logoutAdmin();
            router.replace("/");
        } catch {
            Alert.alert(
                "Error",
                "No pudimos cerrar la sesión."
            );
        }
    };

    const handleUpdateStatus = async (
        orderId: string,
        status: OrderStatus
    ) => {
        try {
            await updateOrderStatus(orderId, status);
        } catch (err) {
            console.error("Error actualizando pedido:", err);

            Alert.alert(
                "Error",
                "No pudimos actualizar el estado del pedido."
            );
        }
    };

    const getDate = (order: Order) => {
        if (!order.createdAt) return "Fecha pendiente";

        return order.createdAt.toDate().toLocaleString("es-UY", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const pendingCount = orders.filter(
        (order) => order.status === "pending"
    ).length;

    const activeCount = orders.filter(
        (order) =>
            ["confirmed", "preparing", "ready"].includes(order.status)
    ).length;

    const deliveredCount = orders.filter(
        (order) => order.status === "delivered"
    ).length;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.logo}>
                        CHE<Text style={styles.logoAccent}>!</Text>
                    </Text>

                    <Text style={styles.subtitle}>
                        PANEL DE ADMINISTRACIÓN
                    </Text>
                </View>

                <Pressable
                    style={styles.logoutButton}
                    onPress={handleLogout}
                >
                    <Text style={styles.logoutText}>SALIR ↗</Text>
                </Pressable>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.welcome}>
                    <Text style={styles.welcomeTitle}>
                        ¡Hola, administrador!
                    </Text>

                    <Text style={styles.welcomeDescription}>
                        Acá tenés el movimiento de CHE.
                    </Text>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {pendingCount}
                        </Text>
                        <Text style={styles.statLabel}>NUEVOS</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {activeCount}
                        </Text>
                        <Text style={styles.statLabel}>ACTIVOS</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {deliveredCount}
                        </Text>
                        <Text style={styles.statLabel}>ENTREGADOS</Text>
                    </View>
                </View>

                <View style={styles.ordersHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            PEDIDOS
                        </Text>

                        <Text style={styles.sectionSubtitle}>
                            Actualización en tiempo real
                        </Text>
                    </View>

                    <View style={styles.totalBadge}>
                        <Text style={styles.totalBadgeText}>
                            {orders.length}
                        </Text>
                    </View>
                </View>

                {loading && (
                    <View style={styles.centerMessage}>
                        <ActivityIndicator
                            size="large"
                            color={COLORS.orange}
                        />

                        <Text style={styles.messageText}>
                            Cargando pedidos...
                        </Text>
                    </View>
                )}

                {!loading && error !== "" && (
                    <View style={styles.centerMessage}>
                        <Text style={styles.messageText}>
                            {error}
                        </Text>
                    </View>
                )}

                {!loading && !error && orders.length === 0 && (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyEmoji}>🥟</Text>

                        <Text style={styles.emptyTitle}>
                            Todavía no hay pedidos
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Cuando llegue una compra aparecerá acá.
                        </Text>
                    </View>
                )}

                {!loading &&
                    !error &&
                    orders.map((order) => {
                        const nextStatus = NEXT_STATUS[order.status];

                        return (
                            <View key={order.id} style={styles.orderCard}>
                                <View style={styles.orderTop}>
                                    <View>
                                        <Text style={styles.orderNumber}>
                                            PEDIDO #{order.id.slice(0, 7).toUpperCase()}
                                        </Text>

                                        <Text style={styles.orderDate}>
                                            {getDate(order)}
                                        </Text>
                                    </View>

                                    <View
                                        style={[
                                            styles.statusBadge,
                                            {
                                                backgroundColor:
                                                    STATUS_COLORS[order.status] ?? COLORS.gray,
                                            },
                                        ]}
                                    >
                                        <Text style={styles.statusText}>
                                            {STATUS_LABELS[order.status] ?? order.status}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <Text style={styles.customerName}>
                                    {order.customerName}
                                </Text>

                                <Text style={styles.customerPhone}>
                                    📞 {order.customerPhone}
                                </Text>

                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Entrega
                                    </Text>

                                    <Text style={styles.infoValue}>
                                        {order.deliveryMethod === "delivery"
                                            ? "🛵 Delivery"
                                            : "🏠 Retiro"}
                                    </Text>
                                </View>

                                {order.deliveryMethod === "delivery" && (
                                    <>
                                        <View style={styles.infoRow}>
                                            <Text style={styles.infoLabel}>
                                                Dirección
                                            </Text>

                                            <Text style={styles.infoValue}>
                                                {order.address}
                                            </Text>
                                        </View>

                                        {order.references ? (
                                            <View style={styles.infoRow}>
                                                <Text style={styles.infoLabel}>
                                                    Referencias
                                                </Text>

                                                <Text style={styles.infoValue}>
                                                    {order.references}
                                                </Text>
                                            </View>
                                        ) : null}
                                    </>
                                )}

                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Pago
                                    </Text>

                                    <Text style={styles.infoValue}>
                                        {order.paymentMethod === "cash"
                                            ? "Efectivo"
                                            : order.paymentMethod === "brou"
                                                ? "Transferencia BROU"
                                                : "Prex"}
                                    </Text>
                                </View>

                                <View style={styles.divider} />

                                <Text style={styles.productsTitle}>
                                    PRODUCTOS
                                </Text>

                                {Object.entries(order.items).map(
                                    ([productId, quantity]) => (
                                        <View
                                            key={productId}
                                            style={styles.productRow}
                                        >
                                            <Text style={styles.productName}>
                                                {PRODUCT_NAMES[productId] ?? productId}
                                            </Text>

                                            <Text style={styles.productQuantity}>
                                                × {quantity}
                                            </Text>
                                        </View>
                                    )
                                )}

                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>
                                        TOTAL DE EMPANADAS
                                    </Text>

                                    <Text style={styles.totalQuantity}>
                                        {order.totalQuantity}
                                    </Text>
                                </View>

                                {typeof order.total === "number" ? (
                                    <View style={{ marginTop: 12 }}>
                                        {typeof order.regularTotal === "number" && (
                                            <View style={styles.infoRow}>
                                                <Text style={styles.infoLabel}>
                                                    Precio sin promociones
                                                </Text>
                                                <Text style={styles.infoValue}>
                                                    {formatPrice(order.regularTotal)}
                                                </Text>
                                            </View>
                                        )}

                                        {typeof order.discount === "number" && order.discount > 0 && (
                                            <View style={styles.infoRow}>
                                                <Text style={styles.infoLabel}>
                                                    Descuento aplicado
                                                </Text>
                                                <Text style={styles.discountValue}>
                                                    -{formatPrice(order.discount)}
                                                </Text>
                                            </View>
                                        )}

                                        <View style={styles.totalRow}>
                                            <Text style={styles.totalLabel}>
                                                TOTAL DEL PEDIDO
                                            </Text>
                                            <Text style={styles.orderPrice}>
                                                {formatPrice(order.total)}
                                            </Text>
                                        </View>
                                    </View>
                                ) : (
                                    <Text style={styles.pricePending}>
                                        Precio pendiente de confirmar
                                    </Text>
                                )}

                                {nextStatus && (
                                    <Pressable
                                        style={styles.statusButton}
                                        onPress={() =>
                                            handleUpdateStatus(order.id, nextStatus)
                                        }
                                    >
                                        <Text style={styles.statusButtonText}>
                                            {nextStatus === "confirmed"
                                                ? "CONFIRMAR PEDIDO"
                                                : nextStatus === "preparing"
                                                    ? "COMENZAR PREPARACIÓN"
                                                    : nextStatus === "ready"
                                                        ? "MARCAR COMO LISTO"
                                                        : "MARCAR ENTREGADO"}
                                            {" →"}
                                        </Text>
                                    </Pressable>
                                )}

                                {order.status === "pending" && (
                                    <Pressable
                                        style={styles.cancelButton}
                                        onPress={() =>
                                            Alert.alert(
                                                "Cancelar pedido",
                                                "¿Seguro que querés cancelar este pedido?",
                                                [
                                                    { text: "Volver", style: "cancel" },
                                                    {
                                                        text: "Cancelar pedido",
                                                        style: "destructive",
                                                        onPress: () =>
                                                            handleUpdateStatus(
                                                                order.id,
                                                                "cancelled"
                                                            ),
                                                    },
                                                ]
                                            )
                                        }
                                    >
                                        <Text style={styles.cancelButtonText}>
                                            CANCELAR PEDIDO
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        );
                    })}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#333333",
    },

    logo: {
        fontSize: 35,
        fontWeight: "900",
        color: COLORS.white,
        letterSpacing: -2,
    },

    logoAccent: {
        color: COLORS.orange,
    },

    subtitle: {
        color: COLORS.yellow,
        fontSize: 9,
        fontWeight: "900",
        letterSpacing: 2,
    },

    logoutButton: {
        backgroundColor: "#333333",
        borderRadius: 11,
        paddingHorizontal: 15,
        paddingVertical: 11,
    },

    logoutText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: "900",
    },

    scrollContent: {
        padding: 20,
        paddingBottom: 45,
    },

    welcome: {
        marginBottom: 22,
    },

    welcomeTitle: {
        color: COLORS.white,
        fontSize: 23,
        fontWeight: "900",
    },

    welcomeDescription: {
        color: COLORS.gray,
        fontSize: 12,
        marginTop: 6,
    },

    statsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 30,
    },

    statCard: {
        width: "31%",
        backgroundColor: COLORS.card,
        borderRadius: 17,
        paddingVertical: 18,
        alignItems: "center",
    },

    statNumber: {
        color: COLORS.yellow,
        fontSize: 28,
        fontWeight: "900",
    },

    statLabel: {
        color: COLORS.gray,
        fontSize: 9,
        fontWeight: "900",
        marginTop: 5,
    },

    ordersHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 17,
    },

    sectionTitle: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: "900",
    },

    sectionSubtitle: {
        color: COLORS.gray,
        fontSize: 11,
        marginTop: 4,
    },

    totalBadge: {
        backgroundColor: COLORS.orange,
        width: 35,
        height: 35,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },

    totalBadgeText: {
        color: COLORS.white,
        fontWeight: "900",
    },

    centerMessage: {
        alignItems: "center",
        padding: 35,
    },

    messageText: {
        color: COLORS.gray,
        marginTop: 12,
        fontSize: 12,
    },

    emptyCard: {
        backgroundColor: COLORS.card,
        borderRadius: 20,
        alignItems: "center",
        padding: 35,
    },

    emptyEmoji: {
        fontSize: 42,
    },

    emptyTitle: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: "900",
        marginTop: 15,
    },

    emptyDescription: {
        color: COLORS.gray,
        fontSize: 12,
        marginTop: 7,
        textAlign: "center",
    },

    orderCard: {
        backgroundColor: COLORS.card,
        borderRadius: 19,
        padding: 17,
        marginBottom: 16,
    },

    orderTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },

    orderNumber: {
        color: COLORS.yellow,
        fontSize: 12,
        fontWeight: "900",
    },

    orderDate: {
        color: COLORS.gray,
        fontSize: 10,
        marginTop: 6,
    },

    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 9,
    },

    statusText: {
        color: COLORS.background,
        fontSize: 9,
        fontWeight: "900",
    },

    divider: {
        height: 1,
        backgroundColor: "#414141",
        marginVertical: 15,
    },

    customerName: {
        color: COLORS.white,
        fontSize: 17,
        fontWeight: "900",
    },

    customerPhone: {
        color: COLORS.gray,
        fontSize: 12,
        marginTop: 6,
        marginBottom: 13,
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
        gap: 12,
    },

    infoLabel: {
        color: COLORS.gray,
        fontSize: 11,
    },

    infoValue: {
        color: COLORS.white,
        fontSize: 11,
        fontWeight: "700",
        flexShrink: 1,
        textAlign: "right",
    },

    productsTitle: {
        color: COLORS.yellow,
        fontSize: 10,
        fontWeight: "900",
        marginBottom: 12,
        letterSpacing: 1,
    },

    productRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },

    productName: {
        color: COLORS.white,
        fontSize: 12,
    },

    productQuantity: {
        color: COLORS.yellow,
        fontSize: 12,
        fontWeight: "900",
    },

    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 12,
    },

    totalLabel: {
        color: COLORS.gray,
        fontSize: 10,
        fontWeight: "900",
    },

    totalQuantity: {
        color: COLORS.white,
        fontSize: 22,
        fontWeight: "900",
    },

    pricePending: {
        color: COLORS.orange,
        fontSize: 11,
        fontWeight: "800",
        textAlign: "right",
        marginTop: 7,
    },

    discountValue: {
        color: COLORS.green,
        fontSize: 11,
        fontWeight: "800",
    },

    orderPrice: {
        color: COLORS.yellow,
        fontSize: 22,
        fontWeight: "900",
    },

    statusButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 12,
        padding: 15,
        alignItems: "center",
        marginTop: 18,
    },

    statusButtonText: {
        color: COLORS.white,
        fontSize: 11,
        fontWeight: "900",
    },

    cancelButton: {
        borderWidth: 1,
        borderColor: COLORS.red,
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
        marginTop: 10,
    },

    cancelButtonText: {
        color: COLORS.red,
        fontSize: 10,
        fontWeight: "900",
    },
});