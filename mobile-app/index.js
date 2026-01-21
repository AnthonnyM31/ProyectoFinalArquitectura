const express = require('express');
const axios = require('axios');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors());
const PORT = 4001; // Puerto diferente para cada app
const GATEWAY_URL = 'http://127.0.0.1:3000';
const APP_SECRET = '123456'; // Secreto compartido

app.use(express.json());

let authToken = null;

// Función auxiliar para autenticarse con el Gateway
async function authenticate() {
    try {
        const response = await axios.post(`${GATEWAY_URL}/auth/login`, {
            appName: 'mobile-app',
            secret: APP_SECRET
        });
        authToken = response.data.token;
        console.log('🔑 [Mobile] Autenticado con Gateway.');
    } catch (error) {
        console.error('❌ [Mobile] Error de autenticación:', error.message);
    }
}

// Endpoint: Registrar Usuario
app.post('/register', (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Faltan datos' });
    }

    // 1. Persistencia Local (Database per Service)
    const sql = `INSERT INTO users (name, email) VALUES (?, ?)`;
    db.run(sql, [name, email], async function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const userId = this.lastID;
        console.log(`👤 Usuario registrado localmente: ${name} (${email})`);

        // 2. Emisión de Evento al Gateway
        if (!authToken) await authenticate();

        try {
            const eventPayload = {
                eventType: 'UserRegistered',
                source: 'mobile-app',
                timestamp: new Date().toISOString(),
                payload: {
                    userId: userId,
                    name: name,
                    email: email
                }
            };

            await axios.post(`${GATEWAY_URL}/events`, eventPayload, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log(`🚀 Evento UserRegistered enviado al Gateway.`);

            res.status(201).json({
                success: true,
                message: 'Usuario registrado y evento enviado',
                userId
            });

        } catch (error) {
            console.error('⚠️ Usuario guardado, pero falló el evento:', error.message);
            res.status(201).json({
                success: true,
                warning: 'Usuario registrado localmente, pero error notificando.',
                userId
            });
        }
    });
});

app.listen(PORT, async () => {
    console.log(`📱 Mobile App corriendo en http://127.0.0.1:${PORT}`);
    await authenticate();
});
