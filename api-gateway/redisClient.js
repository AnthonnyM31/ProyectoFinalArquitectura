const redis = require('redis');

const client = redis.createClient({
    url: 'redis://localhost:6379'
});

client.on('error', (err) => console.log('❌ Redis Error:', err));
client.on('connect', () => console.log('💾 [Redis] Conectado exitosamente'));

(async () => {
    await client.connect();
})();

module.exports = client;
