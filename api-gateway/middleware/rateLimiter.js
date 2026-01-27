const redisClient = require('../redisClient');

const RATE_LIMIT_WINDOW = 60; // 1 minuto
const MAX_REQUESTS = 10; // Máximo 10 peticiones por ventana

const rateLimiter = async (req, res, next) => {
    try {
        const ip = req.ip;
        const key = `rate_limit:${ip}`;

        const requests = await redisClient.incr(key);

        if (requests === 1) {
            await redisClient.expire(key, RATE_LIMIT_WINDOW);
        }

        if (requests > MAX_REQUESTS) {
            return res.status(429).json({
                error: 'Demasiadas peticiones. Intente nuevamente en un minuto.'
            });
        }

        next();
    } catch (error) {
        console.error("❌ Error en Rate Limiter:", error);
        next(); // Si falla Redis, permitimos el paso (fail-open)
    }
};

module.exports = rateLimiter;
