# Sistema de Notificaciones EDA (Event-Driven Architecture)

Este proyecto implementa una solución completa de notificaciones centralizadas bajo una Arquitectura Orientada a Eventos (EDA). Ha evolucionado para incluir tecnologías robustas como **RabbitMQ** para mensajería, **Redis** para caché y rate limiting, y un patrón tipo **Serverless/Lambda** para el procesamiento de notificaciones.

## 🚀 Arquitectura del Sistema

El sistema utiliza un diseño distribuido y desacoplado:

### 1. API Gateway (Node.js + Express)
*   **Punto de Entrada Unificado**: Recibe todas las peticiones externas.
*   **Seguridad**: Validación de JWT.
*   **Documentación**: Swagger UI disponible en `/api-docs`.
*   **Productor de Eventos**: En lugar de procesar, publica eventos en una cola de **RabbitMQ**.
*   **Rate Limiting**: Utiliza **Redis** para limitar el número de peticiones por IP y proteger el sistema.

### 2. Message Broker (RabbitMQ)
*   Desacopla el Gateway del Servicio de Notificaciones.
*   Garantiza la entrega de mensajes y permite manejar picos de carga.

### 3. Notification Service (Consumer & Lambdas)
*   **Consumidor**: Escucha la cola `notification_events` de RabbitMQ.
*   **Patrón Lambda**: Despacha los eventos a funciones handler específicas (simulando AWS Lambda):
    *   `emailLambda.js`: Envía correos.
    *   `smsLambda.js`: Envía SMS.
    *   `pushLambda.js`: Envía notificaciones Push.

### 4. Aplicaciones Cliente (Simuladores)
*   **Mobile App**: Emite eventos `UserRegistered`.
*   **Operator App**: Emite eventos `ActionApproved`.
*   **Web App**: Emite eventos `RuleUpdated`.

---

## 🛠️ Tecnologías

*   **Lenguaje**: Node.js
*   **Contenedores**: Docker & Docker Compose
*   **Mensajería**: RabbitMQ (Imagen: `3-management`)
*   **Caché**: Redis (Imagen: `alpine`)
*   **Documentación**: Swagger / OpenAPI 3.0
*   **Base de Datos**: SQLite (Simulada en clientes), JSON (Event Store).

---

## 📋 Requisitos Previos

*   **Node.js** (v14 o superior)
*   **Docker Desktop** (Debe estar corriendo para RabbitMQ y Redis)

---

## ⚙️ Instalación y Ejecución

### 1. Iniciar Infraestructura (Docker)
Ejecuta el siguiente comando en la raíz del proyecto para levantar RabbitMQ y Redis:

```bash
docker-compose up -d
```

Validar que los contenedores estén activos:
*   RabbitMQ Management: [http://localhost:15672](http://localhost:15672) (Usuario/Pass: `guest` / `guest`)
*   Redis: Puerto 6379

### 2. Instalar Dependencias
Instala las librerías necesarias en todos los microservicios. Puedes usar este comando en Powershell en la raíz:

```powershell
cd api-gateway; npm install; cd ../notification-service; npm install; cd ../mobile-app; npm install; cd ../web-app; npm install; cd ../operator-app; npm install; cd ..
```

### 3. Iniciar Servicios (Node.js)
Puedes iniciar todo el ecosistema con el script automatizado (Windows PowerShell):

```powershell
.\start-ecosystem.ps1
```

O iniciar manualmente cada servicio en terminales separadas:
*   **Gateway**: `cd api-gateway && node index.js`
*   **Notificaciones**: `cd notification-service && node index.js`
*   **Clientes**: `cd mobile-app && node index.js` (etc...)

---

## 📖 Documentación de la API (Swagger)

Una vez iniciado el API Gateway, visita:

👉 **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

Podrás probar los endpoints directamente desde la interfaz web.

---

## 🧪 Pruebas

### Flujo de Prueba Manual
1.  Abre Swagger UI.
2.  Usa el endpoint `/auth/login` para obtener un Token (App: `mobile-app`, Secret: `123456`).
3.  Copia el token y autorízate en Swagger (botón **Authorize**).
4.  Usa el endpoint `/events` para enviar una notificación de prueba.
5.  Verifica en la consola del `notification-service` que la Lambda correspondiente se ejecutó.
6.  Verifica en RabbitMQ Management que el mensaje pasó por la cola.

### Rate Limiting (Redis)
Si envías más de 10 peticiones en 1 minuto desde la misma IP, recibirás un error `429 Too Many Requests`.

---

Desarrollado como Proyecto Final de Arquitectura de Software.
