# Ecosistema EDA – Proyecto de Arquitectura de Software

Este proyecto implementa un **ecosistema de aplicaciones desacopladas** basado en una **Arquitectura Orientada a Eventos (EDA)**.  
Cada aplicación emite eventos que son centralizados por un servicio de notificaciones.

El sistema es **demostrativo y académico**.

---

## Arquitectura General

- **API Gateway** (3000): panel central y proxy
- **Notification Service** (3001): historial central de eventos
- **Mobile App** (4001): registro de usuarios
- **Web App (Admin)** (4002): gestión de reglas
- **Operator App** (4003): aprobación de acciones

Los servicios se comunican mediante **eventos HTTP simulados**.

---

## Tecnologías

- Node.js + Express  
- HTML / CSS  
- Arquitectura Event-Driven (EDA)  
- Sin base de datos (in-memory)

---

## Requisitos

- Node.js v16+
- npm

---

## Estructura

ProyectoFinalArquitectura/
├─ api-gateway/
├─ notification-service/
├─ mobile-app/
├─ web-app/
├─ operator-app/
└─ start-ecosystem.ps1

---

## Ejecución Manual (recomendada)

### 1. Notification Service
cd notification-service
npm install
npm start

### 2. API Gateway
cd api-gateway
npm install
npm start
Abrir:  
`http://127.0.0.1:3000`

### 3. Apps
cd web-app → npm install && npm start (4002)
cd operator-app → npm install && npm start (4003)
cd mobile-app → npm install && npm start (4001)


---

## Verificación

1. Abrir `http://127.0.0.1:3000`
2. Ejecutar acciones desde las apps
3. Ver eventos en el **Historial Central**

Si los eventos aparecen, el sistema funciona correctamente.

---

## Notas

- No hay base de datos
- No hay autenticación real
- El gateway es solo un **panel de simulación**
- Proyecto académico de demostración EDA

---

**Entrega final – Arquitectura de Software**
