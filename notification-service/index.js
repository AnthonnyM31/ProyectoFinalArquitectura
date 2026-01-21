const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const eventStore = require('./eventStore');
const notificationContext = require('./strategies/notificationStrategies');

const app = express();
const PORT = 3001; // Puerto del Servicio de Notificaciones

app.use(cors()); // CORS abierto para demo
app.use(bodyParser.json());

console.log("🚀 Iniciando Notification Service...");

/**
 * ENDPOINT PRINCIPAL: Recepción de Eventos
 * Este endpoint actúa como el consumidor webhook de los eventos.
 */
app.post('/events', async (req, res) => {
    const eventData = req.body;

    console.log(`\n📥 [Evento Recibido] Tipo: ${eventData.eventType} | Source: ${eventData.source}`);

    try {
        // 1. Persistencia del Evento (Event Sourcing)
        eventStore.saveEvent(eventData);

        // 2. Procesamiento de Reglas de Notificación (Lógica de Negocio)
        // Aquí decidimos qué canal usar basándonos en el tipo de evento.
        // En un sistema real, esto podría venir de una configuración de usuario.

        let notificationPromise;

        switch (eventData.eventType) {
            case 'UserRegistered':
                // Regla: Enviar Email de Bienvenida
                notificationPromise = notificationContext.executeStrategy('email', {
                    userEmail: eventData.payload.email,
                    subject: '¡Bienvenido a la Plataforma!',
                    message: `Hola ${eventData.payload.name}, gracias por registrarte.`
                });
                break;

            case 'RuleUpdated':
                // Regla: Notificar a Admins vía Push
                notificationPromise = notificationContext.executeStrategy('push', {
                    deviceId: 'admin-device-xxx', // Simulado
                    data: { alert: 'Regla Actualizada', ruleId: eventData.payload.ruleId }
                });
                break;

            case 'ActionApproved':
                // Regla: Enviar SMS al Operador
                notificationPromise = notificationContext.executeStrategy('sms', {
                    phoneNumber: eventData.payload.operatorPhone, // Simulado
                    message: `La acción ${eventData.payload.actionId} ha sido aprobada.`
                });
                break;

            default:
                console.log("⚠️ No hay regla de notificación configurada para este evento.");
                notificationPromise = Promise.resolve({ status: 'ignored' });
        }

        const result = await notificationPromise;

        res.status(200).json({
            success: true,
            message: 'Evento procesado correctamente',
            notificationResult: result
        });

    } catch (error) {
        console.error("❌ Error procesando evento:", error);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

/**
 * Endpoint para consultar el historial de eventos (Auditoría)
 */
app.get('/events-log', (req, res) => {
    const logs = eventStore.getAllEvents();
    res.json(logs);
});

app.listen(PORT, () => {
    console.log(`✅ Notification Service corriendo en http://127.0.0.1:${PORT}`);
});
