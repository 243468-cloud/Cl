# Plan de Implementación - API REST Tienda de Suplementos (UPChiapas)

Este documento detalla el plan para diseñar e implementar los recursos de la API solicitados para el proyecto `mi-proyecto-awos` en Next.js (App Router).

---

## Estrategia de Arquitectura y Persistencia

1. **Base de Datos Basada en Archivo JSON**:
   Dado que no hay un sistema de base de datos relacional (como PostgreSQL/MySQL con Prisma) ni NoSQL (como MongoDB) configurado en el proyecto base, implementaremos una base de datos local ligera usando un archivo JSON (`mi-proyecto-awos/data/db.json`).
   - Se creará un módulo de base de datos (`lib/db.ts`) con funciones de lectura/escritura seguras (sincronización y manejo de bloqueos básicos) para persistir datos entre recargas de Next.js.
   - Si el archivo no existe, se inicializará con datos semilla (suplementos por defecto).

2. **Mapeo de Rutas (Next.js App Router)**:
   Implementaremos los endpoints mediante "Route Handlers" de Next.js 13+ estructurados en `app/api/v1/`.

3. **Mecanismo de Autenticación y Autorización**:
   Para cumplir con los códigos `401 (Unauthorized)` y `403 (Forbidden)` sin agregar dependencias complejas (como JWT o NextAuth), implementaremos un middleware simulado en `lib/auth.ts` que leerá el encabezado `Authorization`:
   - Formato: `Bearer <rol>-<userId>` (por ejemplo, `Bearer admin-1` o `Bearer customer-123`).
   - Si no se provee el header -> `401 Unauthorized` en rutas que lo requieran.
   - Si el rol no coincide con el requerido (ej. `customer` intentando acceder a una ruta de `admin`) -> `403 Forbidden`.

---

## Estructura de Datos (Modelos)

### Supplement
```typescript
export interface Supplement {
  id: string; // UUID autogenerado
  name: string;
  brand: string;
  category: string;
  presentation: string;
  dosage: string;
  price: number;
  stock: number;
  requiresPrescription: boolean;
  description?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Order
```typescript
export interface OrderItem {
  id: string; // UUID autogenerado
  supplementId: string;
  quantity: number;
  priceAtOrder: number; // Precio unitario al momento del pedido (histórico)
}

export interface Order {
  id: string; // UUID autogenerado
  customerId: string; // Extraído de la autenticación
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  items: OrderItem[];
  total: number;
  createdAt: string;
  updatedAt: string;
}
```

---

## Cambios Propuestos

### Componente: Backend API & Utilities

---

#### [NEW] [db.ts](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/lib/db.ts)
Manejador de lectura y escritura del archivo de persistencia `data/db.json` con soporte para transacciones simuladas, datos semilla y tipos estructurados.

#### [NEW] [auth.ts](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/lib/auth.ts)
Helper de autenticación que valida el token `Bearer` recibido en los headers y retorna la sesión del usuario (`userId`, `role`).

---

### Componente: Endpoints de Suplementos

---

#### [NEW] [route.ts (Supplements Listar/Crear)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/supplements/route.ts)
- `GET /api/v1/supplements`: Retorna la lista paginada de suplementos. Filtros de query soportados: `page`, `limit`, `search` (búsqueda parcial en name/brand), `category`, `inStock` (si es `true`, filtra `stock > 0`).
- `POST /api/v1/supplements`: Crea un nuevo suplemento. Valida campos obligatorios y formato. Retorna `201`, o `409` si el nombre ya existe, o `422` si fallan las validaciones.

#### [NEW] [route.ts (Supplements Detalle/Actualizar/Eliminar)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/supplements/[id]/route.ts)
- `GET /api/v1/supplements/{id}`: Retorna el detalle del suplemento o `404` si no se encuentra.
- `PATCH /api/v1/supplements/{id}`: Actualiza parcialmente campos del suplemento (`price`, `stock`, `description`, etc.). Valida datos y retorna `200`, `404` o `422`.
- `DELETE /api/v1/supplements/{id}`: Elimina el suplemento. Si el suplemento ya está asociado a un pedido activo, retorna `409` (Conflicto), de lo contrario retorna `204`.

---

### Componente: Endpoints de Pedidos (Orders)

---

#### [NEW] [route.ts (Orders Listar Admin/Crear)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/orders/route.ts)
- `GET /api/v1/orders`: Ruta protegida para administrador (`admin`). Permite paginar y filtrar por `status` y `customerId`.
- `POST /api/v1/orders`: Crea un nuevo pedido. Requiere autenticación de cliente o admin. Recibe `notes?` e `items[]` (con `supplementId` y `quantity`). Verifica la disponibilidad de stock, resta las cantidades de los suplementos correspondientes, calcula los subtotales usando el precio actual del suplemento, guarda el pedido con estado `pending` y retorna `201`.

#### [NEW] [route.ts (Orders Mis Pedidos)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/orders/me/route.ts)
- `GET /api/v1/orders/me`: Retorna la lista de pedidos del usuario autenticado actual, filtrando opcionalmente por `status`.

#### [NEW] [route.ts (Orders Detalle)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/orders/[id]/route.ts)
- `GET /api/v1/orders/{id}`: Obtiene el detalle de un pedido. Un cliente solo puede ver sus propios pedidos, mientras que un administrador puede ver cualquiera.

#### [NEW] [route.ts (Orders Cancelar)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/orders/[id]/cancel/route.ts)
- `POST /api/v1/orders/{id}/cancel`: Cambia el estado del pedido a `cancelled`. Restaura el stock de todos los ítems que conformaban el pedido. Solo se puede cancelar si el estado actual es `pending`.

---

### Componente: Endpoints de Ítems de Pedidos (OrderItems)

---

#### [NEW] [route.ts (OrderItems Listar/Agregar)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/orders/[id]/items/route.ts)
- `GET /api/v1/orders/{id}/items`: Retorna la lista de ítems de un pedido específico. Valida propiedad del pedido o rol de administrador.
- `POST /api/v1/orders/{id}/items`: Agrega un nuevo suplemento al pedido. Valida que el pedido esté en estado `pending`, valida disponibilidad de stock del suplemento, descuenta el stock, añade/actualiza el ítem y actualiza el total acumulado del pedido.

#### [NEW] [route.ts (OrderItems Eliminar)](file:///c:/Users/24346/OneDrive/Escritorio/practica%20SOA/mi-proyecto-awos/app/api/v1/orders/[id]/items/[itemId]/route.ts)
- `DELETE /api/v1/orders/{id}/items/{itemId}`: Elimina un ítem específico del pedido. Valida que el pedido esté `pending`, restaura el stock correspondiente al suplemento, elimina el ítem del pedido, recalcula el total acumulado y retorna `204`.

---

## Plan de Verificación

Dado que se trata de una API REST completa, la verificación se puede realizar de forma interactiva usando cualquier cliente HTTP (como Postman o Thunder Client) o a través de comandos `curl` detallados.

### Pruebas Automatizadas/Manuales de Flujo Completo
Crearemos un script de pruebas simple en `scripts/test-api.ts` o un archivo de pruebas HTTP (`test-endpoints.http`) que se pueda ejecutar para verificar automáticamente:
1. **Flujo de Suplementos**:
   - Crear un suplemento.
   - Listar suplementos (con filtros de búsqueda y paginación).
   - Obtener detalle.
   - Actualizar parcialmente.
2. **Flujo de Autenticación**:
   - Acceso sin header -> `401`.
   - Acceso a listado de órdenes sin rol admin -> `403`.
3. **Flujo de Pedidos**:
   - Crear pedido con stock suficiente -> `201` (comprobar decremento de stock).
   - Crear pedido con stock insuficiente -> `422`.
   - Cancelar pedido -> `200` (comprobar restauración de stock).
4. **Flujo de Ítems**:
   - Agregar ítem a pedido existente -> `201`.
   - Eliminar ítem del pedido -> `204` (comprobar restauración de stock).
