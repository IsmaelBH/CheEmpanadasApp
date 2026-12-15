import { useState } from "react";
import { useRouter } from "expo-router";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PRODUCTS } from "../data/products";
import {
    selectCartItems,
    selectCartTotalQuantity,
} from "../features/cart/cartSelectors";
import {
    useAppDispatch,
    useAppSelector,
} from "../store/hooks";
import { clearCart } from "../features/cart/cartSlice";
import { createOrder } from "../services/orderService";
import { calculateOrderPricing } from "../services/pricingService";

type DeliveryMethod = "delivery" | "pickup";
type PaymentMethod = "cash" | "brou" | "prex";

const COLORS = {
    background: "#FFF8ED",
    orange: "#F36B21",
    yellow: "#FFC247",
    black: "#171717",
    white: "#FFFFFF",
    gray: "#777777",
    lightGray: "#F4F0E9",
};

export default function CheckoutScreen() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const cartItems = useAppSelector(selectCartItems);
    const totalQuantity = useAppSelector(
        selectCartTotalQuantity
    );
    const pricing = calculateOrderPricing(totalQuantity);
    const formatPrice = (amount: number) => `$${amount.toLocaleString("es-UY")}`;

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    const [deliveryMethod, setDeliveryMethod] =
        useState<DeliveryMethod>("delivery");

    const [address, setAddress] = useState("");
    const [references, setReferences] = useState("");

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("cash");

    const [isSubmitting, setIsSubmitting] = useState(false);

    const getProduct = (productId: string) =>
        PRODUCTS.find((product) => product.id === productId);

    const handleConfirmOrder = async () => {
        if (isSubmitting) return;

        if (cartItems.length === 0) {
            Alert.alert(
                "Pedido vacío",
                "No tenés productos en tu carrito."
            );
            router.replace("/");
            return;
        }

        if (totalQuantity < 3) {
            Alert.alert(
                "Pedido mínimo",
                "El pedido mínimo es de 3 empanadas."
            );
            router.back();
            return;
        }

        if (!name.trim()) {
            Alert.alert(
                "Falta tu nombre",
                "Ingresá tu nombre para continuar."
            );
            return;
        }

        if (!phone.trim()) {
            Alert.alert(
                "Falta tu teléfono",
                "Necesitamos tu teléfono para comunicarnos contigo."
            );
            return;
        }

        if (deliveryMethod === "delivery" && !address.trim()) {
            Alert.alert(
                "Falta la dirección",
                "Ingresá la dirección donde querés recibir tu pedido."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const orderId = await createOrder({
                customerName: name,
                customerPhone: phone,
                deliveryMethod,
                address,
                references,
                paymentMethod,
                items: cartItems,
            });

            dispatch(clearCart());

            Alert.alert(
                "¡Pedido recibido!",
                `Tu pedido fue registrado correctamente.
Número de pedido: ${orderId}`,
                [
                    {
                        text: "Entendido",
                        onPress: () => router.replace("/"),
                    },
                ]
            );
        } catch (error) {
            console.error("Error registrando pedido:", error);

            Alert.alert(
                "No pudimos registrar tu pedido",
                "Ocurrió un problema al enviar tu pedido. Revisá tu conexión e intentá nuevamente."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const paymentLabels: Record<PaymentMethod, string> = {
        cash: "Efectivo",
        brou: "Transferencia BROU",
        prex: "Prex",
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

                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>
                        FINALIZAR PEDIDO
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        CHE! EMPANADAS
                    </Text>
                </View>

                <Text style={styles.headerEmoji}>🥟</Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* DATOS DEL CLIENTE */}

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        01. TUS DATOS
                    </Text>

                    <Text style={styles.label}>
                        Nombre completo
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="¿Cómo te llamás?"
                        placeholderTextColor="#999999"
                        value={name}
                        onChangeText={setName}
                        autoCapitalize="words"
                    />

                    <Text style={styles.label}>
                        Teléfono
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Tu número de contacto"
                        placeholderTextColor="#999999"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                    />
                </View>

                {/* ENTREGA */}

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        02. ¿CÓMO RECIBÍS TU PEDIDO?
                    </Text>

                    <View style={styles.optionsRow}>
                        <Pressable
                            style={[
                                styles.optionCard,
                                deliveryMethod === "delivery" &&
                                styles.optionCardSelected,
                            ]}
                            onPress={() =>
                                setDeliveryMethod("delivery")
                            }
                        >
                            <Text style={styles.optionEmoji}>🛵</Text>

                            <Text style={styles.optionTitle}>
                                DELIVERY
                            </Text>

                            <Text style={styles.optionDescription}>
                                Te lo llevamos
                            </Text>

                            {deliveryMethod === "delivery" && (
                                <Text style={styles.selectedMark}>✓</Text>
                            )}
                        </Pressable>

                        <Pressable
                            style={[
                                styles.optionCard,
                                deliveryMethod === "pickup" &&
                                styles.optionCardSelected,
                            ]}
                            onPress={() =>
                                setDeliveryMethod("pickup")
                            }
                        >
                            <Text style={styles.optionEmoji}>🏠</Text>

                            <Text style={styles.optionTitle}>
                                RETIRAR
                            </Text>

                            <Text style={styles.optionDescription}>
                                Pasás a buscarlo
                            </Text>

                            {deliveryMethod === "pickup" && (
                                <Text style={styles.selectedMark}>✓</Text>
                            )}
                        </Pressable>
                    </View>

                    {deliveryMethod === "delivery" && (
                        <View style={styles.addressContainer}>
                            <Text style={styles.label}>
                                Dirección de entrega
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Calle y número"
                                placeholderTextColor="#999999"
                                value={address}
                                onChangeText={setAddress}
                            />

                            <Text style={styles.label}>
                                Referencias (opcional)
                            </Text>

                            <TextInput
                                style={[
                                    styles.input,
                                    styles.multilineInput,
                                ]}
                                placeholder="Barrio, esquina, color de puerta..."
                                placeholderTextColor="#999999"
                                value={references}
                                onChangeText={setReferences}
                                multiline
                                textAlignVertical="top"
                            />
                        </View>
                    )}

                    {deliveryMethod === "pickup" && (
                        <View style={styles.pickupInfo}>
                            <Text style={styles.pickupEmoji}>📍</Text>

                            <Text style={styles.pickupText}>
                                Te confirmaremos la dirección y el horario
                                para retirar tu pedido.
                            </Text>
                        </View>
                    )}
                </View>

                {/* PAGO */}

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        03. FORMA DE PAGO
                    </Text>

                    <Pressable
                        style={[
                            styles.paymentOption,
                            paymentMethod === "cash" &&
                            styles.paymentOptionSelected,
                        ]}
                        onPress={() => setPaymentMethod("cash")}
                    >
                        <Text style={styles.paymentEmoji}>💵</Text>

                        <View style={styles.paymentInfo}>
                            <Text style={styles.paymentTitle}>
                                Efectivo
                            </Text>

                            <Text style={styles.paymentDescription}>
                                Pagás al recibir o retirar
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.radio,
                                paymentMethod === "cash" &&
                                styles.radioSelected,
                            ]}
                        />
                    </Pressable>

                    <Pressable
                        style={[
                            styles.paymentOption,
                            paymentMethod === "brou" &&
                            styles.paymentOptionSelected,
                        ]}
                        onPress={() => setPaymentMethod("brou")}
                    >
                        <Text style={styles.paymentEmoji}>🏦</Text>

                        <View style={styles.paymentInfo}>
                            <Text style={styles.paymentTitle}>
                                Transferencia BROU
                            </Text>

                            <Text style={styles.paymentDescription}>
                                Transferencia bancaria
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.radio,
                                paymentMethod === "brou" &&
                                styles.radioSelected,
                            ]}
                        />
                    </Pressable>

                    <Pressable
                        style={[
                            styles.paymentOption,
                            paymentMethod === "prex" &&
                            styles.paymentOptionSelected,
                        ]}
                        onPress={() => setPaymentMethod("prex")}
                    >
                        <Text style={styles.paymentEmoji}>💳</Text>

                        <View style={styles.paymentInfo}>
                            <Text style={styles.paymentTitle}>
                                Prex
                            </Text>

                            <Text style={styles.paymentDescription}>
                                Pago mediante Prex
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.radio,
                                paymentMethod === "prex" &&
                                styles.radioSelected,
                            ]}
                        />
                    </Pressable>

                    {(paymentMethod === "brou" ||
                        paymentMethod === "prex") && (
                            <View style={styles.transferInfo}>
                                <Text style={styles.transferInfoTitle}>
                                    ℹ️ Importante
                                </Text>

                                <Text style={styles.transferInfoText}>
                                    Una vez confirmado el pedido, te
                                    proporcionaremos los datos para realizar
                                    la transferencia. El pago quedará
                                    pendiente de verificación.
                                </Text>
                            </View>
                        )}
                </View>

                {/* RESUMEN */}

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        04. RESUMEN
                    </Text>

                    <View style={styles.summaryCard}>
                        {cartItems.map((item) => {
                            const product = getProduct(item.productId);

                            return (
                                <View
                                    key={item.productId}
                                    style={styles.summaryRow}
                                >
                                    <Text style={styles.summaryProduct}>
                                        {item.quantity} × {item.name}
                                    </Text>

                                    <Text style={styles.summaryProductEmoji}>
                                        {product?.emoji ?? "🥟"}
                                    </Text>
                                </View>
                            );
                        })}

                        <View style={styles.divider} />

                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>
                                Total de empanadas
                            </Text>

                            <Text style={styles.totalValue}>
                                {totalQuantity}
                            </Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>
                                Forma de entrega
                            </Text>

                            <Text style={styles.totalValue}>
                                {deliveryMethod === "delivery"
                                    ? "Delivery"
                                    : "Retiro"}
                            </Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>
                                Forma de pago
                            </Text>

                            <Text style={styles.totalValue}>
                                {paymentLabels[paymentMethod]}
                            </Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>
                                Precio sin promociones
                            </Text>
                            <Text style={styles.totalValue}>
                                {formatPrice(pricing.regularTotal)}
                            </Text>
                        </View>

                        {pricing.promotion12 > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.promotionLabel}>
                                    Promo docena × {pricing.promotion12}
                                </Text>
                                <Text style={styles.promotionValue}>
                                    {formatPrice(pricing.promotion12 * 1150)}
                                </Text>
                            </View>
                        )}

                        {pricing.promotion6 > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.promotionLabel}>
                                    Promo 6 × {pricing.promotion6}
                                </Text>
                                <Text style={styles.promotionValue}>
                                    {formatPrice(pricing.promotion6 * 600)}
                                </Text>
                            </View>
                        )}

                        {pricing.individual > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.totalLabel}>
                                    Unidades individuales × {pricing.individual}
                                </Text>
                                <Text style={styles.totalValue}>
                                    {formatPrice(pricing.individual * 120)}
                                </Text>
                            </View>
                        )}

                        {pricing.discount > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.discountLabel}>
                                    ¡Ahorrás!
                                </Text>
                                <Text style={styles.discountValue}>
                                    -{formatPrice(pricing.discount)}
                                </Text>
                            </View>
                        )}

                        <View style={styles.divider} />

                        <View style={styles.finalTotalRow}>
                            <Text style={styles.finalTotalLabel}>
                                TOTAL DEL PEDIDO
                            </Text>
                            <Text style={styles.finalTotalValue}>
                                {formatPrice(pricing.total)}
                            </Text>
                        </View>

                        <Text style={styles.deliveryIncluded}>
                            🛵 Delivery sin costo adicional
                        </Text>
                    </View>
                </View>

                <View style={styles.bottomNote}>
                    <Text style={styles.bottomNoteText}>
                        ❤️ Gracias por elegir CHE! EMPANADAS
                    </Text>
                </View>
            </ScrollView>

            {/* CONFIRMAR */}

            <View style={styles.footer}>
                <Pressable
                    style={[
                        styles.confirmButton,
                        isSubmitting && styles.confirmButtonDisabled,
                    ]}
                    onPress={handleConfirmOrder}
                    disabled={isSubmitting}
                >
                    <Text style={styles.confirmButtonText}>
                        {isSubmitting ? "ENVIANDO PEDIDO..." : "CONFIRMAR PEDIDO →"}
                    </Text>
                </Pressable>
            </View>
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
        paddingVertical: 14,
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

    headerInfo: {
        flex: 1,
        marginLeft: 13,
    },

    headerTitle: {
        fontSize: 17,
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

    headerEmoji: {
        fontSize: 27,
    },

    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 25,
    },

    section: {
        marginTop: 17,
        marginBottom: 10,
    },

    sectionTitle: {
        fontSize: 15,
        fontWeight: "900",
        color: COLORS.black,
        marginBottom: 17,
    },

    label: {
        fontSize: 12,
        fontWeight: "800",
        color: COLORS.black,
        marginBottom: 8,
        marginTop: 10,
    },

    input: {
        backgroundColor: COLORS.white,
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 14,
        fontSize: 13,
        color: COLORS.black,
        borderWidth: 1,
        borderColor: "#EEE8DF",
    },

    multilineInput: {
        height: 85,
    },

    optionsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    optionCard: {
        width: "48%",
        backgroundColor: COLORS.white,
        borderRadius: 17,
        padding: 15,
        borderWidth: 2,
        borderColor: "transparent",
    },

    optionCardSelected: {
        borderColor: COLORS.orange,
        backgroundColor: "#FFF5EC",
    },

    optionEmoji: {
        fontSize: 29,
        marginBottom: 10,
    },

    optionTitle: {
        fontSize: 13,
        fontWeight: "900",
        color: COLORS.black,
    },

    optionDescription: {
        fontSize: 11,
        color: COLORS.gray,
        marginTop: 4,
    },

    selectedMark: {
        position: "absolute",
        right: 12,
        top: 12,
        color: COLORS.orange,
        fontWeight: "900",
        fontSize: 17,
    },

    addressContainer: {
        marginTop: 10,
    },

    pickupInfo: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF1DF",
        padding: 14,
        borderRadius: 13,
        marginTop: 13,
    },

    pickupEmoji: {
        fontSize: 23,
        marginRight: 10,
    },

    pickupText: {
        flex: 1,
        fontSize: 12,
        color: COLORS.black,
        lineHeight: 18,
    },

    paymentOption: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.white,
        borderRadius: 15,
        padding: 15,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: "transparent",
    },

    paymentOptionSelected: {
        borderColor: COLORS.orange,
        backgroundColor: "#FFF5EC",
    },

    paymentEmoji: {
        fontSize: 24,
        marginRight: 13,
    },

    paymentInfo: {
        flex: 1,
    },

    paymentTitle: {
        fontSize: 13,
        fontWeight: "900",
        color: COLORS.black,
    },

    paymentDescription: {
        fontSize: 11,
        color: COLORS.gray,
        marginTop: 4,
    },

    radio: {
        width: 19,
        height: 19,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: "#BBBBBB",
    },

    radioSelected: {
        borderColor: COLORS.orange,
        backgroundColor: COLORS.orange,
    },

    transferInfo: {
        backgroundColor: "#FFF1DF",
        borderRadius: 13,
        padding: 14,
        marginTop: 3,
    },

    transferInfoTitle: {
        fontSize: 12,
        fontWeight: "900",
        color: COLORS.black,
        marginBottom: 5,
    },

    transferInfoText: {
        fontSize: 11,
        lineHeight: 17,
        color: COLORS.gray,
    },

    summaryCard: {
        backgroundColor: COLORS.white,
        borderRadius: 18,
        padding: 17,
    },

    summaryRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 13,
    },

    summaryProduct: {
        fontSize: 12,
        fontWeight: "700",
        color: COLORS.black,
    },

    summaryProductEmoji: {
        fontSize: 18,
    },

    divider: {
        height: 1,
        backgroundColor: "#EEEEEE",
        marginVertical: 10,
    },

    totalLabel: {
        fontSize: 12,
        color: COLORS.gray,
    },

    totalValue: {
        fontSize: 12,
        fontWeight: "900",
        color: COLORS.black,
    },

    promotionLabel: {
        fontSize: 12,
        fontWeight: "800",
        color: COLORS.orange,
    },

    promotionValue: {
        fontSize: 12,
        fontWeight: "800",
        color: COLORS.orange,
    },

    discountLabel: {
        fontSize: 12,
        fontWeight: "800",
        color: "#24834A",
    },

    discountValue: {
        fontSize: 12,
        fontWeight: "900",
        color: "#24834A",
    },

    finalTotalRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 4,
    },

    finalTotalLabel: {
        fontSize: 13,
        fontWeight: "900",
        color: COLORS.black,
    },

    finalTotalValue: {
        fontSize: 23,
        fontWeight: "900",
        color: COLORS.orange,
    },

    deliveryIncluded: {
        fontSize: 11,
        fontWeight: "700",
        color: "#24834A",
        textAlign: "right",
        marginTop: 12,
    },

    pricePending: {
        fontSize: 14,
        fontWeight: "900",
        color: COLORS.orange,
        textAlign: "right",
        marginTop: 5,
    },

    bottomNote: {
        alignItems: "center",
        padding: 20,
    },

    bottomNoteText: {
        fontSize: 12,
        fontWeight: "700",
        color: COLORS.gray,
    },

    footer: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: "#EEEEEE",
    },

    confirmButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 17,
    },

    confirmButtonDisabled: {
        opacity: 0.6,
    },

    confirmButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: "900",
    },
});