const amqp = require('amqplib');

const QUEUE_NAME = 'notification_events';
let channel = null;

async function connectQueue() {
    try {
        const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
        channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        console.log("🐰 [Producer] Conectado a RabbitMQ");
    } catch (error) {
        console.error("❌ Error conectando a RabbitMQ (Producer):", error);
        // Reintentar conexión en 5s
        setTimeout(connectQueue, 5000);
    }
}

async function publishEvent(eventData) {
    if (!channel) {
        console.error("⚠️ Canal de RabbitMQ no disponible. Intentando reconectar...");
        await connectQueue();
        if (!channel) {
            throw new Error("RabbitMQ no disponible");
        }
    }

    try {
        channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(eventData)), {
            persistent: true
        });
        console.log(`📤 [Evento Publicado] Tipo: ${eventData.eventType}`);
        return true;
    } catch (error) {
        console.error("❌ Error publicando evento:", error);
        return false;
    }
}

// Iniciar conexión al cargar el módulo
connectQueue();

module.exports = { publishEvent };
