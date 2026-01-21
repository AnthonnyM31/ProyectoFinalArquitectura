const express = require('express');
const axios = require('axios');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors());
const PORT = 4003;
const GATEWAY_URL = 'http://127.0.0.1:3000';
const APP_SECRET = '123456';

app.use(express.json());

let authToken = null;

async function authenticate() {
    try {
        const response = await axios.post(`${GATEWAY_URL}/auth/login`, {
            appName: 'operator-app',
            secret: APP_SECRET
        });
        authToken = response.data.token;
        console.log('🔑 [Operator] Autenticado con Gateway.');
    } catch (error) {
        console.error('❌ [Operator] Error de autenticación:', error.message);
    }
}

// Endpoint: Aprobar Acción Operativa
app.post('/approve-action', (req, res) => {
    const { actionType, operatorId } = req.body;

    const sql = `INSERT INTO actions (action_type, operator_id, approval_status) VALUES (?, ?, 'APPROVED')`;
    db.run(sql, [actionType, operatorId], async function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const actionId = this.lastID;
        console.log(`✅ Acción aprobada localmente: ${actionType} por ${operatorId}`);

        if (!authToken) await authenticate();

        try {
            const eventPayload = {
                eventType: 'ActionApproved', // Dispara SMS
                source: 'operator-app',
                timestamp: new Date().toISOString(),
                payload: {
                    actionId: actionId,
                    actionType: actionType,
                    operatorPhone: '555-1234-567' // Número traído de DB en caso real
                }
            };

            await axios.post(`${GATEWAY_URL}/events`, eventPayload, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log(`🚀 Evento ActionApproved enviado al Gateway.`);

            res.status(201).json({ success: true, message: 'Acción aprobada', actionId });
        } catch (error) {
            console.error('⚠️ Acción guardada, pero falló el evento:', error.message);
            res.status(201).json({ success: true, warning: 'Sin notificación', actionId });
        }
    });
});

app.listen(PORT, async () => {
    console.log(`👷 Operator App corriendo en http://127.0.0.1:${PORT}`);
    await authenticate();
});
