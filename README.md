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

### Opción A: Modo Automático (Recomendado)

He incluido un script de PowerShell que inicia todos los servicios en ventanas separadas:

```powershell
.\start-ecosystem.ps1
```

### Opción B: Modo Manual

Iniciar cada servicio en una terminal distinta:

```bash
# Terminal 1
cd notification-service && node index.js

# Terminal 2
cd api-gateway && node index.js

# Terminal 3
cd mobile-app && node index.js

# Terminal 4
cd web-app && node index.js

# Terminal 5
cd operator-app && node index.js
```

### 🧪 Script de Pruebas de Integración

Para verificar que todo el sistema funciona correctamente, ejecuta el script de pruebas automatizado:

```powershell
node test-integration.js
```

Este script realizará las siguientes acciones:
1.  Registrará un usuario en la **Mobile App** -> Verificará envío de **Email**.
2.  Creará una regla en la **Web App** -> Verificará envío de **Push**.
3.  Aprobará una acción en la **Operator App** -> Verificará envío de **SMS**.
4.  Consultará el **Log Central de Eventos**.

## 📂 Estructura del Proyecto

```text
/
├── api-gateway/          # Puerta de enlace y seguridad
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
