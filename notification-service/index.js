const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const eventStore = require('./eventStore');
const { startConsumer } = require('./consumer');

const app = express();
const PORT = 3001; // Puerto del Servicio de Notificaciones

app.use(cors());
app.use(bodyParser.json());

console.log("🚀 Iniciando Notification Service...");

// Iniciar Consumidor de RabbitMQ
startConsumer();

/**
 * Endpoint para consultar el historial de eventos (Auditoría)
 * (Mantenemos este endpoint HTTP para consulta)
 */
app.get('/events-log', (req, res) => {
    const logs = eventStore.getAllEvents();
    res.json(logs);
});

// Endpoint de salud
app.get('/health', (req, res) => {
    res.json({ status: 'OK', service: 'Notification Service' });
});

app.listen(PORT, () => {
    console.log(`✅ Notification Service corriendo en http://127.0.0.1:${PORT}`);
});
