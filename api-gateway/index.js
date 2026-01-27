const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const PORT = 3000;
const SECRET_KEY = "mi_secreto_super_seguro"; // En prod usar variable de entorno

app.use(cors());

// --- Configuración de Swagger ---
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Gateway - Sistema de Notificaciones EDA',
            version: '1.0.0',
            description: 'Documentación de la API para el sistema de notificaciones basado en eventos.',
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor Local',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./index.js'], // Archivos donde buscar anotaciones
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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

// --- Enrutamiento y Publish hacia RabbitMQ ---
const { publishEvent } = require('./producer');
const rateLimiter = require('./middleware/rateLimiter');

/**
 * @swagger
 * /events:
 *   post:
 *     summary: Enviar un evento de notificación
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               eventType:
 *                 type: string
 *                 description: Tipo de evento (ej. UserRegistered)
 *               payload:
 *                 type: object
 *                 description: Datos del evento
 *     responses:
 *       200:
 *         description: Evento recibido y encolado correctamente
 *       403:
 *         description: Token inválido
 *       429:
 *         description: Demasiadas peticiones (Rate Limit activado)
 *       500:
 *         description: Error al procesar el evento
 */
app.post('/events', verifyToken, rateLimiter, express.json(), async (req, res) => {
    const eventData = req.body;

    // Agregar metadatos de origen
    eventData.source = req.authData.app;
    eventData.timestamp = new Date().toISOString();

    console.log(`🔀 [Gateway] Recibiendo evento de ${req.authData.app}`);

    try {
        await publishEvent(eventData);
        res.status(200).json({ success: true, message: 'Evento encolado para procesamiento' });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error interno al encolar evento' });
    }
});

// --- Body Parser (para el resto de rutas como auth) ---
app.use(express.json());

// --- Servicio de Autenticación (Simulado) ---

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Autenticar una aplicación cliente
 *     tags: [Autenticación]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               appName:
 *                 type: string
 *               secret:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login exitoso, retorna token JWT
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       401:
 *         description: Credenciales inválidas
 */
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
    console.log(`📄 Documentación Swagger en http://127.0.0.1:${PORT}/api-docs`);
});
