# Sistema de Notificaciones EDA (Event-Driven Architecture)

Este proyecto implementa una solución completa de notificaciones centralizadas bajo una Arquitectura Orientada a Eventos (EDA). Ha evolucionado para incluir tecnologías robustas como **RabbitMQ** para mensajería, **Redis** para caché y rate limiting, y un patrón tipo **Serverless/Lambda** para el procesamiento de notificaciones.

## 🚀 Arquitectura del Sistema

El sistema utiliza un diseño distribuido y desacoplado:

### 1. API Gateway (Node.js + Express)
*   **Punto de Entrada Unificado**: Recibe todas las peticiones externas.
*   **Seguridad**: Validación de JWT.
*   **Documentación**: Swagger UI disponible en `/api-docs`.
*   **Productor de Eventos**: En lugar de procesar, publica eventos en una cola de **RabbitMQ**.
*   **Rate Limiting**: Utiliza **Redis** para limitar a 10 peticiones/minuto por IP.

### 2. Message Broker (RabbitMQ)
*   Desacopla el Gateway del Servicio de Notificaciones.
*   Garantiza la entrega de mensajes y permite manejar picos de carga.
*   Cola principal: `notification_events`.

### 3. Notification Service (Consumer & Lambdas)
*   **Consumidor**: Escucha activamente la cola de RabbitMQ.
*   **Patrón Lambda**: Despacha los eventos a funciones handler específicas (simulando AWS Lambda):
    *   `emailLambda.js`: Envía correos (simulado).
    *   `smsLambda.js`: Envía SMS (simulado).
    *   `pushLambda.js`: Envía notificaciones Push (simulado).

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

1.  **Node.js** (v14 o superior).
2.  **Docker Desktop**: **IMPORTANTE**: Debe estar instalado y **CORRIENDO** antes de iniciar el proyecto. RabbitMQ y Redis dependen de esto.

---

## ⚙️ Instalación y Ejecución Rápida

Hemos automatizado todo el proceso. Sigue estos pasos:

1.  **Clonar el repositorio**:
    ```bash
    git clone https://github.com/AnthonnyM31/ProyectoFinalArquitectura.git
    cd ProyectoFinalArquitectura
    ```

2.  **Iniciar Docker**: Abre Docker Desktop en tu sistema.

3.  **Iniciar el Ecosistema**:
    Ejecuta el script maestro en PowerShell. Este script levantará los contenedores de Docker e iniciará todos los microservicios en ventanas separadas.
    ```powershell
    .\start-ecosystem.ps1
    ```

---

## 🧪 Guía de Pruebas (Swagger)

Una vez iniciado el sistema, visita: **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

### 🔑 Paso 1: Autenticación (¡CRÍTICO!)
Para probar los endpoints, necesitas un token.

1.  En Swagger, ve a `POST /auth/login`.
2.  Usa estas credenciales y ejecuta:
    ```json
    { "appName": "mobile-app", "secret": "123456" }
    ```
3.  Copia el **token** que devuelve la respuesta (el texto largo `eyJ...`).
    *   *Nota: Copia SOLO el código, sin comillas.*
4.  Sube al botón verde **Authorize** (arriba a la derecha).
5.  Pega el token en el campo `Value`.
6.  Haz clic en **Authorize** y luego **Close**.

### 📤 Paso 2: Enviar Eventos
Ve al endpoint `POST /events` y prueba enviar diferentes tipos de notificaciones:

**A. Registro de Usuario (Email)**
```json
{
  "eventType": "UserRegistered",
  "payload": { "email": "usuario@test.com", "name": "Usuario Demo" }
}
```

**B. Actualización de Regla (Push)**
```json
{
  "eventType": "RuleUpdated",
  "payload": { "ruleId": "RULE-101", "admin": "AdminSys" }
}
```

### 🛡️ Paso 3: Probar Rate Limiting
Intenta ejecutar el endpoint `/events` más de 10 veces seguidas rápidamente. Recibirás un error `429 Too Many Requests` gracias a Redis.

---

## 📂 Estructura del Proyecto

```text
/
├── api-gateway/          # Puerta de enlace, Swagger y Auth
│   ├── producer.js       # Publicador de RabbitMQ
│   └── middleware/       # Rate Limiter (Redis)
├── notification-service/ # Lógica central
│   ├── consumer.js       # Consumidor de RabbitMQ
│   └── lambdas/          # Funciones Serverless (Email, SMS, Push)
├── mobile-app/           # Cliente Móvil (Simulador)
├── web-app/              # Cliente Web Admin (Simulador)
├── operator-app/         # Cliente Operador (Simulador)
├── docker-compose.yml    # Definición de RabbitMQ y Redis
└── start-ecosystem.ps1   # Script de inicio automatizado
```

---

## 🐛 Solución de Problemas

*   **Error `ECONNREFUSED`**:
    *   Significa que **Docker no está corriendo**. Abre Docker Desktop y espera a que los contenedores `mvc_rabbitmq` y `mvc_redis` estén en verde.
*   **Error 403 en Swagger**:
    *   El token JWT es incorrecto. Asegúrate de copiarlo sin comillas y no agregues la palabra "Bearer" manualmente en la ventana de Authorize.
