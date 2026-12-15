import { Platform } from "react-native";

import { getApp, getApps, initializeApp } from "firebase/app";

import * as FirebaseAuth from "firebase/auth";

import { getFirestore } from "firebase/firestore";

import AsyncStorage from "@react-native-async-storage/async-storage";

// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyB_owIauiPuR3cmNLIwkBFFJ8r_j6mW6TI",
    authDomain: "cheempanadas.firebaseapp.com",
    projectId: "cheempanadas",
    storageBucket: "cheempanadas.firebasestorage.app",
    messagingSenderId: "563896524257",
    appId: "1:563896524257:web:07580be285a3b4c87e46a0",
};

// Inicializar Firebase
const app = getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApp();

// Inicializar Authentication
const initializeFirebaseAuth = () => {
    if (Platform.OS === "web") {
        return FirebaseAuth.getAuth(app);
    }

    try {
        const rnAuth = FirebaseAuth as typeof FirebaseAuth & {
            getReactNativePersistence: (storage: typeof AsyncStorage) => any;
        };

        return FirebaseAuth.initializeAuth(app, {
            persistence: rnAuth.getReactNativePersistence(AsyncStorage),
        });
    } catch {
        return FirebaseAuth.getAuth(app);
    }
};

export const auth = initializeFirebaseAuth();

// Inicializar Firestore
export const db = getFirestore(app);

export default app;