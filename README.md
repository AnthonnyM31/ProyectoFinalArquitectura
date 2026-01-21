# Sistema de Notificaciones Basado en Arquitectura Orientada a Eventos (EDA)

Este proyecto implementa una solución completa de notificaciones centralizadas bajo una Arquitectura Orientada a Eventos (EDA), desacoplando totalmente las aplicaciones productoras de la lógica de envío de mensajes.

## 🚀 Descripción del Proyecto

El sistema está compuesto por un ecosistema de microservicios independientes que se comunican asíncronamente a través de eventos.

### Componentes del Sistema

1.  **API Gateway (Node.js + Express + JWT)**
    *   Punto único de entrada.
    *   Maneja la autenticación y seguridad.
    *   Actúa como proxy reverso hacia el servicio de notificaciones.

2.  **Notification Service (Core)**
    *   Servicio centralizado que orquesta las notificaciones.
    *   **Event Store**: Persistencia de eventos (Simulación de MongoDB con Archivos JSON para portabilidad).
    *   **Patrón Strategy**: Selección dinámica del canal de envío (Email, SMS, Push) según el tipo de evento.

3.  **Aplicaciones Cliente (Productoras)**
    *   **Mobile App**: Simula registro de usuarios. Base de datos SQLite propia. Emite eventos `UserRegistered`.
    *   **Web App (Admin)**: Simula gestión de reglas de negocio. Base de datos SQLite propia. Emite eventos `RuleUpdated`.
    *   **Operator App**: Simula aprobación de acciones operativas. Base de datos SQLite propia. Emite eventos `ActionApproved`.

## 🛠️ Tecnologías Utilizadas

*   **Backend**: Node.js, Express.
*   **Frontend**: HTML5/TailwindCSS (Dashboard de Pruebas).
*   **Bases de Datos**: SQLite (para microservicios), JSON File (para Event Log centralizado).
*   **Comunicación**: REST (HTTP/1.1) simulando mensajería de eventos.
*   **Seguridad**: JSON Web Tokens (JWT).
*   **Patrones de Diseño**: Strategy, Database per Service, Event Sourcing (Lite).

## 📋 Requisitos Previos

*   Node.js (v14 o superior).
*   Windows (Powershell) para usar el script de automatización (opcional, se puede correr manual en Linux/Mac).

## ⚙️ Instalación

1.  Clonar el repositorio:
    ```bash
    git clone https://github.com/AnthonnyM31/ProyectoFinalArquitectura.git
    cd ProyectoFinalArquitectura
    ```

2.  Instalar dependencias automáticamente (Ejecutar en la raíz):
    ```powershell
    cd api-gateway; npm install; cd ../notification-service; npm install; cd ../mobile-app; npm install; cd ../web-app; npm install; cd ../operator-app; npm install
    ```
    *O entrar a cada carpeta y ejecutar `npm install` manualmente.*

## ▶️ Ejecución y Pruebas

### 1. Iniciar el Ecosistema

He incluido un script de PowerShell que inicia todos los servicios en ventanas separadas:

```powershell
.\start-ecosystem.ps1
```

Esto abrirá 5 ventanas CLI, una por servidor.

### 2. Prueba Visual (DASHBOARD) 🖥️

Una vez iniciado el sistema, abre tu navegador y visita:

👉 **http://127.0.0.1:3000**

Aquí encontrarás un Panel de Control Visual donde podrás:
*   Simular ser un usuario móvil registrándose.
*   Simular ser un administrador web cambiando reglas.
*   Simular ser un operador aprobando acciones.
*   **Ver en tiempo real** cómo los eventos llegan al servidor central.

### 3. Pruebas Automáticas

Si prefieres la línea de comandos:

```powershell
node test-integration.js
```

## 📂 Estructura del Proyecto

```text
/
├── api-gateway/          # Puerta de enlace y seguridad
│   └── public/           # Dashboard Frontend
├── notification-service/ # Lógica central y estrategias de envío
├── mobile-app/           # Cliente Móvil (SQLite)
├── web-app/              # Cliente Web Admin (SQLite)
├── operator-app/         # Cliente Operador (SQLite)
├── start-ecosystem.ps1   # Script de inicio rápido
├── test-integration.js   # Script de pruebas E2E
└── README.md             # Documentación
```

---
Desarrollado como Proyecto Final de Arquitectura de Software.
