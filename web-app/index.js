const express = require('express');
const axios = require('axios');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors());
const PORT = 4002;
const GATEWAY_URL = 'http://127.0.0.1:3000';
const APP_SECRET = '123456';

app.use(express.json());

let authToken = null;

async function authenticate() {
    try {
        const response = await axios.post(`${GATEWAY_URL}/auth/login`, {
            appName: 'web-app',
            secret: APP_SECRET
        });
        authToken = response.data.token;
        console.log('🔑 [Web Admin] Autenticado con Gateway.');
    } catch (error) {
        console.error('❌ [Web Admin] Error de autenticación:', error.message);
    }
}

// Endpoint: Actualizar Regla de Negocio
app.post('/rules', (req, res) => {
    const { ruleName, description } = req.body;

    const sql = `INSERT INTO rules (rule_name, description) VALUES (?, ?)`;
    db.run(sql, [ruleName, description], async function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const ruleId = this.lastID;
        console.log(`⚖️ Regla creada/actualizada localmente: ${ruleName}`);

        if (!authToken) await authenticate();

        try {
            const eventPayload = {
                eventType: 'RuleUpdated', // Dispara Notificación Push
                source: 'web-app',
                timestamp: new Date().toISOString(),
                payload: {
                    ruleId: ruleId,
                    ruleName: ruleName,
                    adminUser: 'AdminSuperUser'
                }
            };

            await axios.post(`${GATEWAY_URL}/events`, eventPayload, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log(`🚀 Evento RuleUpdated enviado al Gateway.`);

            res.status(201).json({ success: true, message: 'Regla actualizada', ruleId });
        } catch (error) {
            console.error('⚠️ Regla guardada, pero falló el evento:', error.message);
            res.status(201).json({ success: true, warning: 'Sin notificación', ruleId });
        }
    });
});

app.listen(PORT, async () => {
    console.log(`💻 Web App corriendo en http://127.0.0.1:${PORT}`);
    await authenticate();
});
