import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { Product } from "../services/productService";
import { getProducts } from "../services/productService";

import {
  selectCartItems,
  selectCartTotalQuantity,
} from "../features/cart/cartSelectors";

import { addItem } from "../features/cart/cartSlice";

import {
  useAppDispatch,
  useAppSelector,
} from "../store/hooks";

const COLORS = {
  background: "#FFF8ED",
  orange: "#F36B21",
  yellow: "#FFC247",
  black: "#171717",
  white: "#FFFFFF",
  gray: "#777777",
  card: "#FFFFFF",
};

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const cartItems = useAppSelector(selectCartItems);

  const cartTotalQuantity = useAppSelector(
    selectCartTotalQuantity
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await getProducts();

        if (isMounted) {
          setProducts(
            data.filter((product) => product.available)
          );
        }
      } catch (err) {
        console.error("Error cargando productos:", err);

        if (isMounted) {
          setError(
            "No pudimos cargar nuestras empanadas. Intentá nuevamente."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddProduct = (
    productId: string,
    name: string
  ) => {
    dispatch(addItem({ productId, name }));
  };

  const handleOpenCart = () => {
    router.push("/cart");
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);

    getProducts()
      .then((data) => {
        setProducts(
          data.filter((product) => product.available)
        );
      })
      .catch((err) => {
        console.error("Error cargando productos:", err);

        setError(
          "No pudimos cargar nuestras empanadas. Intentá nuevamente."
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO */}

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              CHE<Text style={styles.logoAccent}>!</Text>
            </Text>

            <Text style={styles.logoSubtitle}>
              EMPANADAS
            </Text>
          </View>

          <Pressable
            style={styles.cartButton}
            onPress={handleOpenCart}
          >
            <Text style={styles.cartIcon}>🛒</Text>

            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>
                {cartTotalQuantity}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* HERO */}

        <View style={styles.hero}>
          <View style={styles.heroTag}>
            <Text style={styles.heroTagText}>
              DELIVERY EN LIBERTAD
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            HOY SE{"\n"}COME RICO.
          </Text>

          <Text style={styles.heroDescription}>
            Empanadas deliciosas, recién horneadas
            y listas para disfrutar.
          </Text>

          <View style={styles.heroDecoration}>
            <Text style={styles.heroEmoji}>🥟</Text>
          </View>
        </View>

        {/* CATÁLOGO */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              NUESTRAS EMPANADAS
            </Text>

            <Text style={styles.sectionSubtitle}>
              Elegí tus favoritas
            </Text>
          </View>

          <View style={styles.minimumTag}>
            <Text style={styles.minimumTagText}>
              MÍNIMO 3
            </Text>
          </View>
        </View>

        {/* CARGANDO */}

        {isLoading && (
          <View style={styles.messageContainer}>
            <ActivityIndicator
              size="large"
              color={COLORS.orange}
            />

            <Text style={styles.messageText}>
              Preparando nuestras empanadas...
            </Text>
          </View>
        )}

        {/* ERROR */}

        {!isLoading && error && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageEmoji}>😕</Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={handleRetry}
            >
              <Text style={styles.retryButtonText}>
                REINTENTAR
              </Text>
            </Pressable>
          </View>
        )}

        {/* PRODUCTOS DE FIREBASE */}

        {!isLoading && !error && (
          <View style={styles.productsGrid}>
            {products.map((product) => {
              const cartItem = cartItems.find(
                (item) => item.productId === product.id
              );

              const quantity = cartItem?.quantity ?? 0;

              return (
                <View
                  key={product.id}
                  style={styles.productCard}
                >
                  <View style={styles.productEmojiContainer}>
                    <Text style={styles.productEmoji}>
                      {product.emoji}
                    </Text>
                  </View>

                  <Text style={styles.productName}>
                    {product.name}
                  </Text>

                  <Text style={styles.productDescription}>
                    {product.description}
                  </Text>

                  <Text style={styles.productPrice}>
                    {product.price === null
                      ? "Precio a definir"
                      : `$${product.price.toFixed(2)}`}
                  </Text>

                  <Pressable
                    style={[
                      styles.addButton,
                      quantity > 0 && styles.addButtonActive,
                    ]}
                    onPress={() =>
                      handleAddProduct(
                        product.id,
                        product.name
                      )
                    }
                  >
                    <Text style={styles.addButtonText}>
                      {quantity > 0
                        ? `AGREGAR + (${quantity})`
                        : "ELEGIR +"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {!isLoading &&
          !error &&
          products.length === 0 && (
            <View style={styles.messageContainer}>
              <Text style={styles.messageText}>
                Próximamente tendremos empanadas disponibles.
              </Text>
            </View>
          )}

        {/* INFORMACIÓN */}

        <View style={styles.footerInfo}>
          <Text style={styles.footerEmoji}>🔥</Text>

          <Text style={styles.footerText}>
            Las preparamos especialmente para vos.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
  },

  logo: {
    fontSize: 38,
    fontWeight: "900",
    color: COLORS.black,
    letterSpacing: -2,
  },

  logoAccent: {
    color: COLORS.orange,
  },

  logoSubtitle: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 4,
    color: COLORS.black,
  },

  cartButton: {
    width: 52,
    height: 52,
    backgroundColor: COLORS.yellow,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  cartIcon: {
    fontSize: 24,
  },

  cartBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: COLORS.orange,
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },

  cartBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "900",
  },

  hero: {
    backgroundColor: COLORS.black,
    borderRadius: 25,
    padding: 24,
    marginTop: 12,
    marginBottom: 30,
    overflow: "hidden",
    minHeight: 230,
  },

  heroTag: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },

  heroTagText: {
    color: COLORS.black,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },

  heroTitle: {
    color: COLORS.white,
    fontSize: 36,
    fontWeight: "900",
    lineHeight: 39,
    marginTop: 20,
  },

  heroDescription: {
    color: "#D6D6D6",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
    maxWidth: "75%",
  },

  heroDecoration: {
    position: "absolute",
    right: 12,
    bottom: 20,
  },

  heroEmoji: {
    fontSize: 75,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.black,
  },

  sectionSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 4,
  },

  minimumTag: {
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  minimumTagText: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.black,
  },

  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  productCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 14,
    marginBottom: 15,
    elevation: 2,
  },

  productEmojiContainer: {
    width: 55,
    height: 55,
    backgroundColor: "#FFF1DF",
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  productEmoji: {
    fontSize: 29,
  },

  productName: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.black,
    minHeight: 36,
  },

  productDescription: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 4,
    minHeight: 30,
  },

  productPrice: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.orange,
    marginTop: 9,
    marginBottom: 10,
  },

  addButton: {
    backgroundColor: COLORS.orange,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center",
  },

  addButtonActive: {
    backgroundColor: COLORS.black,
  },

  addButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "900",
  },

  messageContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 35,
  },

  messageText: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 12,
    textAlign: "center",
  },

  messageEmoji: {
    fontSize: 35,
    marginBottom: 12,
  },

  errorText: {
    fontSize: 13,
    color: COLORS.black,
    textAlign: "center",
    lineHeight: 20,
  },

  retryButton: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 18,
  },

  retryButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "900",
  },

  footerInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    padding: 15,
  },

  footerEmoji: {
    fontSize: 20,
    marginRight: 8,
  },

  footerText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.black,
  },
});