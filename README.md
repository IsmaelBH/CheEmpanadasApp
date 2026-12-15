# 🥟 CHE! EMPANADAS

### Aplicación móvil de pedidos y administración de empanadas

Che Empanadas es una aplicación desarrollada con React Native y Expo que permite consultar productos, armar pedidos, aplicar promociones y gestionar las compras desde un panel administrativo conectado a Firebase.

El proyecto busca resolver el flujo completo de compra de un pequeño emprendimiento gastronómico, desde la selección de productos hasta la administración de pedidos.

---

## 🚀 Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| React Native | Desarrollo de la aplicación móvil |
| Expo SDK 58 | Entorno de desarrollo |
| TypeScript | Tipado estático |
| Expo Router | Navegación |
| Redux Toolkit | Gestión del estado global |
| React Redux | Integración de Redux |
| Firebase Authentication | Autenticación administrativa |
| Cloud Firestore | Base de datos |
| AsyncStorage | Persistencia de autenticación |
| React Native Safe Area Context | Adaptación a distintas pantallas |

---

## ✨ Funcionalidades implementadas

### 🛒 Catálogo y carrito
- Visualización de productos desde Firestore.
- Selección de diferentes sabores.
- Administración de cantidades.
- Carrito global gestionado con Redux Toolkit.

### 💰 Sistema de precios y promociones
- Precio individual: $120 UYU.
- Promoción acumulable: cada grupo de 6 empanadas cuesta $600 UYU.
- Combinación libre de sabores.
- Cálculo automático de descuentos.
- Cálculo centralizado mediante un servicio de precios.

Ejemplos:

| Cantidad | Total |
|---:|---:|
| 3 | $360 |
| 5 | $600 |
| 6 | $600 |
| 7 | $720 |
| 12 | $1.200 |
| 13 | $1.320 |
| 18 | $1.800 |

### 📦 Checkout
- Registro de datos del cliente.
- Selección de delivery o retiro.
- Dirección y referencias de entrega.
- Selección de medios de pago.
- Resumen detallado de la compra.
- Validación de pedido mínimo de 3 empanadas.

### 🔥 Firebase
- Integración con Firebase Authentication.
- Persistencia de sesión administrativa.
- Almacenamiento de pedidos en Cloud Firestore.
- Actualización de pedidos en tiempo real.
- Reglas de seguridad para las operaciones sobre Firestore.

### 🔐 Panel administrativo
- Acceso restringido a un administrador autorizado.
- Visualización de pedidos en tiempo real.
- Información del cliente y productos solicitados.
- Visualización de cantidades, descuentos y totales.
- Gestión de estados:
  - Pendiente.
  - Confirmado.
  - Preparando.
  - Listo.
  - Entregado.
  - Cancelado.

---

## 🏗️ Arquitectura del proyecto

La aplicación utiliza una organización modular para separar navegación, funcionalidades, estado global y servicios externos.

```text
src/
├── app/
│   ├── admin/
│   │   ├── dashboard.tsx
│   │   ├── index.tsx
│   │   └── login.tsx
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── cart.tsx
│   └── checkout.tsx
│
├── data/
│   └── products.ts
│
├── features/
│   └── cart/
│       ├── cartSlice.ts
│       └── cartSelectors.ts
│
├── services/
│   ├── adminService.ts
│   ├── firebase.ts
│   ├── orderService.ts
│   ├── pricingService.ts
│   └── productService.ts
│
└── store/
    ├── hooks.ts
    └── index.ts
```

---

## ⚙️ Instalación y ejecución

### Requisitos

- Node.js.
- npm.
- Expo Go o un emulador Android.
- Cuenta de Firebase.

### 1. Clonar el repositorio

```bash
git clone https://github.com/IsmaelBH/CheEmpanadasApp.git
```

### 2. Ingresar al proyecto

```bash
cd CheEmpanadasApp
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar Firebase

Crear un proyecto en Firebase Console y habilitar:

- Firebase Authentication con Email/Password.
- Cloud Firestore.

Configurar los datos del proyecto en:

```text
src/services/firebase.ts
```

Crear la colección `products` con los productos disponibles y configurar las reglas de seguridad de Firestore.

Crear el usuario administrador en Firebase Authentication y autorizar su UID en los servicios y reglas correspondientes.

### 5. Iniciar la aplicación

```bash
npx expo start
```

Para ejecutar directamente en web:

```bash
npm run web
```

---

## 🧪 Validaciones técnicas

Comandos utilizados durante el desarrollo:

```bash
npx tsc --noEmit
```

```bash
npm audit
```

```bash
npx expo-doctor
```

---

## 🗺️ Roadmap

Funcionalidades previstas para futuras versiones:

- [ ] Asistente conversacional integrado con Inteligencia Artificial.
- [ ] Notificaciones de nuevos pedidos.
- [ ] Historial detallado de compras.
- [ ] Estadísticas y reportes de ventas.
- [ ] Integración con una plataforma de pagos.
- [ ] Pruebas automatizadas.

---

## 👨‍💻 Autor

Proyecto desarrollado como parte de un proceso de formación y desarrollo profesional en aplicaciones móviles.

**Tecnologías principales:** React Native · Expo · TypeScript · Redux Toolkit · Firebase.

---

*Che Empanadas — Una experiencia digital para simplificar los pedidos.*