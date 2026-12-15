import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { loginAdmin } from "../../services/adminService";

const COLORS = {
    background: "#171717",
    orange: "#F36B21",
    yellow: "#FFC247",
    white: "#FFFFFF",
    gray: "#AAAAAA",
};

export default function AdminLoginScreen() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert(
                "Datos incompletos",
                "Ingresá tu email y contraseña."
            );
            return;
        }

        try {
            setLoading(true);

            await loginAdmin(email, password);

            router.replace("/admin/dashboard");
        } catch (error: any) {
            console.error("Error de acceso:", error);

            Alert.alert(
                "No pudimos iniciar sesión",
                error.message ===
                    "Esta cuenta no tiene permisos de administrador."
                    ? error.message
                    : "Verificá tu email y contraseña e intentá nuevamente."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.content}>
                <Text style={styles.logo}>
                    CHE<Text style={styles.logoAccent}>!</Text>
                </Text>

                <Text style={styles.subtitle}>
                    PANEL DE ADMINISTRACIÓN
                </Text>

                <View style={styles.card}>
                    <Text style={styles.title}>
                        Bienvenido
                    </Text>

                    <Text style={styles.description}>
                        Ingresá con tu cuenta privada para gestionar CHE.
                    </Text>

                    <Text style={styles.label}>EMAIL</Text>

                    <TextInput
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Tu email"
                        placeholderTextColor="#888888"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={styles.label}>CONTRASEÑA</Text>

                    <TextInput
                        style={styles.input}
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Tu contraseña"
                        placeholderTextColor="#888888"
                        secureTextEntry
                        autoCapitalize="none"
                    />

                    <Pressable
                        style={[
                            styles.button,
                            loading && styles.buttonDisabled,
                        ]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>
                                INGRESAR →
                            </Text>
                        )}
                    </Pressable>
                </View>

                <Text style={styles.footer}>
                    CHE! EMPANADAS · ACCESO PRIVADO
                </Text>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: "center",
        padding: 24,
    },

    content: {
        width: "100%",
        maxWidth: 420,
        alignSelf: "center",
    },

    logo: {
        color: COLORS.white,
        fontSize: 54,
        fontWeight: "900",
        textAlign: "center",
        letterSpacing: -3,
    },

    logoAccent: {
        color: COLORS.orange,
    },

    subtitle: {
        color: COLORS.yellow,
        fontSize: 11,
        fontWeight: "900",
        letterSpacing: 3,
        textAlign: "center",
        marginTop: 4,
        marginBottom: 35,
    },

    card: {
        backgroundColor: "#242424",
        borderRadius: 24,
        padding: 25,
    },

    title: {
        color: COLORS.white,
        fontSize: 25,
        fontWeight: "900",
    },

    description: {
        color: COLORS.gray,
        fontSize: 13,
        lineHeight: 20,
        marginTop: 8,
        marginBottom: 25,
    },

    label: {
        color: COLORS.yellow,
        fontSize: 10,
        fontWeight: "900",
        letterSpacing: 1,
        marginBottom: 9,
        marginTop: 15,
    },

    input: {
        backgroundColor: "#333333",
        borderRadius: 12,
        padding: 15,
        color: COLORS.white,
        fontSize: 14,
        borderWidth: 1,
        borderColor: "#444444",
    },

    button: {
        backgroundColor: COLORS.orange,
        borderRadius: 13,
        padding: 17,
        alignItems: "center",
        marginTop: 28,
    },

    buttonDisabled: {
        opacity: 0.6,
    },

    buttonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: "900",
    },

    footer: {
        color: "#777777",
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 2,
        textAlign: "center",
        marginTop: 30,
    },
});
