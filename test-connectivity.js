const amqp = require('amqplib');
const redis = require('redis');

async function checkRabbit() {
    console.log("🐰 [TEST] Intentando conectar a RabbitMQ (localhost:5672)...");
    try {
        const conn = await amqp.connect('amqp://guest:guest@localhost:5672');
        console.log("   ✅ Conexión RabbitMQ EXITOSA");
        await conn.close();
    } catch (err) {
        console.error("   ❌ ERROR RabbitMQ:", err.message);
    }
}

async function checkRedis() {
    console.log("💾 [TEST] Intentando conectar a Redis (localhost:6379)...");
    const client = redis.createClient({ url: 'redis://localhost:6379' });
    client.on('error', (err) => console.log('   ❌ ERROR Redis Client:', err.message));
    try {
        await client.connect();
        console.log("   ✅ Conexión Redis EXITOSA");
        await client.disconnect();
    } catch (err) {
        console.error("   ❌ ERROR Redis Connect:", err.message);
    }
}

(async () => {
    await checkRabbit();
    await checkRedis();
})();
