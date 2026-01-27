const amqp = require('amqplib');
const emailLambda = require('./lambdas/emailLambda');
const smsLambda = require('./lambdas/smsLambda');
const pushLambda = require('./lambdas/pushLambda');
const eventStore = require('./eventStore');

const QUEUE_NAME = 'notification_events';

async function startConsumer() {
    try {
        const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
        const channel = await connection.createChannel();

        await channel.assertQueue(QUEUE_NAME, { durable: true });

        console.log(`🐰 [Consumer] Esperando eventos en la cola '${QUEUE_NAME}'...`);

        channel.consume(QUEUE_NAME, async (msg) => {
            if (msg !== null) {
                const content = JSON.parse(msg.content.toString());
                console.log(`\n📥 [Evento Recibido de Cola] Tipo: ${content.eventType}`);

                // 1. Persistencia
                eventStore.saveEvent(content);

                // 2. Enrutamiento a Lambda (Simulando "Serverless")
                // En un caso real, esto podría ser un router más complejo
                try {
                    switch (content.eventType) {
                        case 'UserRegistered':
                            await emailLambda.handler({
                                userEmail: content.payload.email,
                                subject: '¡Bienvenido a la Plataforma!',
                                message: `Hola ${content.payload.name}, gracias por registrarte.`
                            });
                            break;

                        case 'RuleUpdated':
                            await pushLambda.handler({
                                deviceId: 'admin-device-xxx',
                                data: { alert: 'Regla Actualizada', ruleId: content.payload.ruleId }
                            });
                            break;

                        case 'ActionApproved':
                            await smsLambda.handler({
                                phoneNumber: content.payload.operatorPhone,
                                message: `La acción ${content.payload.actionId} ha sido aprobada.`
                            });
                            break;

                        default:
                            console.log("⚠️ Evento desconocido o sin handler asignado.");
                    }

                    channel.ack(msg); // Confirmar procesamiento
                } catch (err) {
                    console.error("❌ Error procesando evento:", err);
                    // channel.nack(msg); // Podríamos reencolar
                }
            }
        });

    } catch (error) {
        console.error("❌ Error conectando a RabbitMQ:", error);
        console.log("Reintentando en 5 segundos...");
        setTimeout(startConsumer, 5000);
    }
}

module.exports = { startConsumer };
