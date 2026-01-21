const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = 3000;
const SECRET_KEY = "mi_secreto_super_seguro"; // En prod usar variable de entorno

app.use(cors());

// Servir Dashboard Frontend
app.use(express.static('public'));

console.log("🛡️ Iniciando API Gateway...");

// --- Middleware de Seguridad ---
const verifyToken = (req, res, next) => {
    const bearerHeader = req.headers['authorization'];

    if (typeof bearerHeader !== 'undefined') {
        const bearer = bearerHeader.split(' ');
        const bearerToken = bearer[1];

        jwt.verify(bearerToken, SECRET_KEY, (err, authData) => {
            if (err) {
                return res.status(403).json({ error: "Token inválido o expirado" });
            }
            req.authData = authData;
            next();
        });
    } else {
        res.status(401).json({ error: "Acceso denegado. Token requerido." });
    }
};

// --- Enrutamiento y Proxy hacia Notification Service ---
// IMPORTANTE: El proxy debe ir ANTES del body-parser global para evitar problemas con streams
app.use('/events', verifyToken, createProxyMiddleware({
    target: 'http://127.0.0.1:3001', // URL del Notification Service
    changeOrigin: true,
    pathRewrite: {
        // Mantiene la ruta /events tal cual
    },
    onProxyReq: (proxyReq, req, res) => {
        // Log
        console.log(`🔀 [Gateway] Proxying request from ${req.authData.app}`);
    }
}));

// --- Body Parser (para el resto de rutas como auth) ---
app.use(express.json());

// --- Servicio de Autenticación (Simulado) ---
app.post('/auth/login', (req, res) => {
    const { appName, secret } = req.body;

    // Validación simple
    if (appName && secret === '123456') {
        const token = jwt.sign({ app: appName, role: 'producer' }, SECRET_KEY, { expiresIn: '1h' });
        return res.json({ token });
    }

    res.status(401).json({ error: 'Credenciales inválidas' });
});

app.listen(PORT, () => {
    console.log(`✅ API Gateway corriendo en http://127.0.0.1:${PORT}`);
});
