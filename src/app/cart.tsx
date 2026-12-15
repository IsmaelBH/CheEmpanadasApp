import { useRouter } from "expo-router";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PRODUCTS } from "../data/products";
import {
    addItem,
    clearCart,
    decrementItem,
    removeItem,
} from "../features/cart/cartSlice";
import {
    selectCartItems,
    selectCartTotalQuantity,
} from "../features/cart/cartSelectors";
import {
    useAppDispatch,
    useAppSelector,
} from "../store/hooks";
import { calculateOrderPricing } from "../services/pricingService";

const COLORS = {
    background: "#FFF8ED",
    orange: "#F36B21",
    yellow: "#FFC247",
    black: "#171717",
    white: "#FFFFFF",
    gray: "#777777",
    lightGray: "#F4F0E9",
};

export default function CartScreen() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const cartItems = useAppSelector(selectCartItems);

    const totalQuantity = useAppSelector(
        selectCartTotalQuantity
    );

    const isMinimumReached = totalQuantity >= 3;
    const pricing = calculateOrderPricing(totalQuantity);
    const formatPrice = (amount: number) => `$${amount.toLocaleString("es-UY")}`;
    const discountPercentage =
        pricing.regularTotal > 0
            ? Math.round((pricing.discount / pricing.regularTotal) * 100)
            : 0;

    const nextPromotionMessage =
        totalQuantity < 6
            ? `¡Agregá ${6 - totalQuantity} más y conseguí la promo de 6!`
            : totalQuantity < 12
                ? `¡Agregá ${12 - totalQuantity} más y aprovechá la promo de 12!`
                : totalQuantity % 12 === 0
                    ? "¡Excelente! Estás aprovechando la promo de docena."
                    : "¡Tu promoción ya está aplicada!";

    const getProduct = (productId: string) =>
        PRODUCTS.find((product) => product.id === productId);

    const handleContinue = () => {
        router.push("/checkout");
    };

    return (
        <SafeAreaView
            style={styles.container}
            edges={["top", "bottom"]}
        >
            {/* ENCABEZADO */}

            <View style={styles.header}>
                <Pressable
                    onPress={() => router.back()}
                    style={styles.backButton}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </Pressable>

                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>
                        TU PEDIDO
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        CHE! EMPANADAS
                    </Text>
                </View>

                <View style={styles.headerIcon}>
                    <Text style={styles.headerIconText}>🛒</Text>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {cartItems.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>🥟</Text>

                        <Text style={styles.emptyTitle}>
                            ¡Tu carrito está vacío!
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Todavía no agregaste empanadas a tu pedido.
                        </Text>

                        <Pressable
                            style={styles.emptyButton}
                            onPress={() => router.back()}
                        >
                            <Text style={styles.emptyButtonText}>
                                VER EMPANADAS
                            </Text>
                        </Pressable>
                    </View>
                ) : (
                    <>
                        {/* PRODUCTOS */}

                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>
                                TUS EMPANADAS
                            </Text>

                            <Text style={styles.itemCount}>
                                {cartItems.length} variedades
                            </Text>
                        </View>

                        {cartItems.map((item) => {
                            const product = getProduct(item.productId);

                            return (
                                <View
                                    key={item.productId}
                                    style={styles.productCard}
                                >
                                    <View style={styles.productEmojiContainer}>
                                        <Text style={styles.productEmoji}>
                                            {product?.emoji ?? "🥟"}
                                        </Text>
                                    </View>

                                    <View style={styles.productInfo}>
                                        <Text style={styles.productName}>
                                            {item.name}
                                        </Text>

                                        <Text style={styles.productPrice}>
                                            {product?.price == null
                                                ? "Precio a definir"
                                                : `$${product.price.toFixed(2)} c/u`}
                                        </Text>

                                        <View style={styles.quantityControls}>
                                            <Pressable
                                                style={styles.quantityButton}
                                                onPress={() =>
                                                    dispatch(
                                                        decrementItem(item.productId)
                                                    )
                                                }
                                            >
                                                <Text style={styles.quantityButtonText}>
                                                    −
                                                </Text>
                                            </Pressable>

                                            <Text style={styles.quantity}>
                                                {item.quantity}
                                            </Text>

                                            <Pressable
                                                style={[
                                                    styles.quantityButton,
                                                    styles.quantityButtonAdd,
                                                ]}
                                                onPress={() =>
                                                    dispatch(
                                                        addItem({
                                                            productId: item.productId,
                                                            name: item.name,
                                                        })
                                                    )
                                                }
                                            >
                                                <Text
                                                    style={[
                                                        styles.quantityButtonText,
                                                        styles.quantityButtonTextAdd,
                                                    ]}
                                                >
                                                    +
                                                </Text>
                                            </Pressable>
                                        </View>
                                    </View>

                                    <Pressable
                                        style={styles.removeButton}
                                        onPress={() =>
                                            dispatch(removeItem(item.productId))
                                        }
                                    >
                                        <Text style={styles.removeButtonText}>
                                            ×
                                        </Text>
                                    </Pressable>
                                </View>
                            );
                        })}

                        {/* RESUMEN */}

                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryTitle}>
                                RESUMEN DEL PEDIDO
                            </Text>

                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>
                                    Variedades
                                </Text>

                                <Text style={styles.summaryValue}>
                                    {cartItems.length}
                                </Text>
                            </View>

                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>
                                    Total de empanadas
                                </Text>

                                <Text style={styles.summaryValue}>
                                    {totalQuantity}
                                </Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>
                                    Precio sin promociones
                                </Text>
                                <Text style={styles.summaryValue}>
                                    {formatPrice(pricing.regularTotal)}
                                </Text>
                            </View>

                            {pricing.discount > 0 && (
                                <>
                                    <View style={styles.discountRow}>
                                        <View style={styles.discountBadge}>
                                            <Text style={styles.discountBadgeText}>
                                                {discountPercentage}% OFF
                                            </Text>
                                        </View>
                                        <Text style={styles.discountAmount}>
                                            -{formatPrice(pricing.discount)}
                                        </Text>
                                    </View>
                                    <Text style={styles.savingsMessage}>
                                        🎉 ¡Estás ahorrando {formatPrice(pricing.discount)}!
                                    </Text>
                                </>
                            )}

                            <View style={styles.divider} />

                            <View style={styles.summaryRow}>
                                <Text style={styles.totalLabel}>
                                    TOTAL
                                </Text>
                                <Text style={styles.totalValue}>
                                    {formatPrice(pricing.total)}
                                </Text>
                            </View>

                            <Text style={styles.deliveryIncluded}>
                                🛵 Delivery sin costo adicional
                            </Text>

                            <Text style={styles.nextPromotionText}>
                                {nextPromotionMessage}
                            </Text>
                        </View>

                        {/* MÍNIMO DE COMPRA */}

                        <View
                            style={[
                                styles.minimumCard,
                                isMinimumReached && styles.minimumCardSuccess,
                            ]}
                        >
                            <Text style={styles.minimumEmoji}>
                                {isMinimumReached ? "🎉" : "🥟"}
                            </Text>

                            <View style={styles.minimumInfo}>
                                <Text style={styles.minimumTitle}>
                                    {isMinimumReached
                                        ? "¡Mínimo alcanzado!"
                                        : "Pedido mínimo: 3 empanadas"}
                                </Text>

                                <Text style={styles.minimumDescription}>
                                    {isMinimumReached
                                        ? "Ya podés continuar con tu pedido."
                                        : `Te faltan ${3 - totalQuantity
                                        } empanadas para completar el mínimo.`}
                                </Text>
                            </View>
                        </View>

                        {/* VACIAR CARRITO */}

                        <Pressable
                            style={styles.clearButton}
                            onPress={() => dispatch(clearCart())}
                        >
                            <Text style={styles.clearButtonText}>
                                VACIAR CARRITO
                            </Text>
                        </Pressable>
                    </>
                )}
            </ScrollView>

            {/* BOTÓN INFERIOR */}

            {cartItems.length > 0 && (
                <View style={styles.bottomContainer}>
                    <View>
                        <Text style={styles.bottomLabel}>
                            {totalQuantity} empanadas
                        </Text>

                        <Text style={styles.bottomTotal}>
                            {formatPrice(pricing.total)}
                        </Text>
                    </View>

                    <Pressable
                        style={[
                            styles.continueButton,
                            !isMinimumReached &&
                            styles.continueButtonDisabled,
                        ]}
                        disabled={!isMinimumReached}
                        onPress={handleContinue}
                    >
                        <Text style={styles.continueButtonText}>
                            CONTINUAR →
                        </Text>
                    </Pressable>
                </View>
            )}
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
        paddingHorizontal: 20,
        paddingVertical: 15,
    },

    backButton: {
        width: 43,
        height: 43,
        borderRadius: 14,
        backgroundColor: COLORS.white,
        alignItems: "center",
        justifyContent: "center",
    },

    backButtonText: {
        fontSize: 27,
        color: COLORS.black,
    },

    headerTitleContainer: {
        flex: 1,
        marginLeft: 13,
    },

    headerTitle: {
        fontSize: 19,
        fontWeight: "900",
        color: COLORS.black,
    },

    headerSubtitle: {
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 2,
        color: COLORS.orange,
        marginTop: 3,
    },

    headerIcon: {
        width: 43,
        height: 43,
        borderRadius: 14,
        backgroundColor: COLORS.yellow,
        alignItems: "center",
        justifyContent: "center",
    },

    headerIconText: {
        fontSize: 21,
    },

    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 25,
    },

    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 90,
    },

    emptyEmoji: {
        fontSize: 70,
        marginBottom: 20,
    },

    emptyTitle: {
        fontSize: 21,
        fontWeight: "900",
        color: COLORS.black,
    },

    emptyDescription: {
        fontSize: 13,
        color: COLORS.gray,
        textAlign: "center",
        marginTop: 9,
        marginBottom: 25,
    },

    emptyButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 14,
        paddingHorizontal: 25,
        paddingVertical: 15,
    },

    emptyButtonText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: "900",
    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 15,
        marginBottom: 15,
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: "900",
        color: COLORS.black,
    },

    itemCount: {
        fontSize: 12,
        color: COLORS.gray,
    },

    productCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.white,
        borderRadius: 18,
        padding: 13,
        marginBottom: 12,
    },

    productEmojiContainer: {
        width: 55,
        height: 55,
        borderRadius: 16,
        backgroundColor: "#FFF1DF",
        alignItems: "center",
        justifyContent: "center",
    },

    productEmoji: {
        fontSize: 29,
    },

    productInfo: {
        flex: 1,
        marginLeft: 13,
    },

    productName: {
        fontSize: 14,
        fontWeight: "900",
        color: COLORS.black,
    },

    productPrice: {
        fontSize: 11,
        color: COLORS.orange,
        fontWeight: "700",
        marginTop: 4,
        marginBottom: 9,
    },

    quantityControls: {
        flexDirection: "row",
        alignItems: "center",
    },

    quantityButton: {
        width: 27,
        height: 27,
        borderRadius: 9,
        backgroundColor: COLORS.lightGray,
        alignItems: "center",
        justifyContent: "center",
    },

    quantityButtonAdd: {
        backgroundColor: COLORS.orange,
    },

    quantityButtonText: {
        fontSize: 19,
        fontWeight: "700",
        color: COLORS.black,
        lineHeight: 23,
    },

    quantityButtonTextAdd: {
        color: COLORS.white,
    },

    quantity: {
        fontSize: 14,
        fontWeight: "900",
        color: COLORS.black,
        marginHorizontal: 13,
    },

    removeButton: {
        width: 30,
        height: 30,
        borderRadius: 10,
        backgroundColor: "#FFF0EB",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 8,
    },

    removeButtonText: {
        fontSize: 22,
        color: COLORS.orange,
        fontWeight: "700",
        lineHeight: 25,
    },

    summaryCard: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 18,
        marginTop: 12,
    },

    summaryTitle: {
        fontSize: 14,
        fontWeight: "900",
        color: COLORS.black,
        marginBottom: 17,
    },

    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    summaryLabel: {
        fontSize: 13,
        color: COLORS.gray,
    },

    summaryValue: {
        fontSize: 13,
        fontWeight: "800",
        color: COLORS.black,
    },

    divider: {
        height: 1,
        backgroundColor: "#EEEEEE",
        marginVertical: 8,
    },

    totalLabel: {
        fontSize: 15,
        fontWeight: "900",
        color: COLORS.black,
    },

    totalValue: {
        fontSize: 17,
        fontWeight: "900",
        color: COLORS.orange,
    },

    discountRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },

    discountBadge: {
        backgroundColor: COLORS.orange,
        paddingHorizontal: 11,
        paddingVertical: 6,
        borderRadius: 9,
    },

    discountBadgeText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: "900",
        letterSpacing: 0.4,
    },

    discountAmount: {
        color: "#24834A",
        fontSize: 14,
        fontWeight: "900",
    },

    savingsMessage: {
        backgroundColor: "#E7F7E9",
        color: "#247A43",
        padding: 10,
        borderRadius: 10,
        fontSize: 12,
        fontWeight: "900",
        textAlign: "center",
        marginBottom: 10,
    },

    deliveryIncluded: {
        color: "#24834A",
        fontSize: 11,
        fontWeight: "800",
        textAlign: "right",
        marginTop: 8,
    },

    nextPromotionText: {
        color: COLORS.orange,
        fontSize: 11,
        fontWeight: "800",
        textAlign: "center",
        marginTop: 12,
    },

    minimumCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF1DF",
        padding: 15,
        borderRadius: 17,
        marginTop: 15,
    },

    minimumCardSuccess: {
        backgroundColor: "#E7F7E9",
    },

    minimumEmoji: {
        fontSize: 26,
        marginRight: 12,
    },

    minimumInfo: {
        flex: 1,
    },

    minimumTitle: {
        fontSize: 13,
        fontWeight: "900",
        color: COLORS.black,
    },

    minimumDescription: {
        fontSize: 11,
        color: COLORS.gray,
        marginTop: 4,
    },

    clearButton: {
        alignSelf: "center",
        padding: 14,
        marginTop: 8,
    },

    clearButtonText: {
        fontSize: 11,
        fontWeight: "900",
        color: COLORS.gray,
        letterSpacing: 1,
    },

    bottomContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: "#EEEEEE",
    },

    bottomLabel: {
        fontSize: 11,
        color: COLORS.gray,
    },

    bottomTotal: {
        fontSize: 15,
        fontWeight: "900",
        color: COLORS.black,
        marginTop: 3,
    },

    continueButton: {
        backgroundColor: COLORS.orange,
        paddingHorizontal: 22,
        paddingVertical: 16,
        borderRadius: 14,
    },

    continueButtonDisabled: {
        backgroundColor: "#BDBDBD",
    },

    continueButtonText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: "900",
    },
});