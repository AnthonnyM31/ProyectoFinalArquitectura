/**
 * PATRÓN STRATEGY
 * Define una familia de algoritmos (canales de envío), los encapsula
 * y los hace intercambiables.
 */

// Interfaz "Abstracta" Strategy (en JS es conceptual)
class NotificationStrategy {
    send(payload) {
        throw new Error("El método send() debe ser implementado");
    }
}

// Estrategia Concreta: Email
class EmailStrategy extends NotificationStrategy {
    send(payload) {
        console.log(`\n📧 [EMAIL SERVICE] Enviando correo a ${payload.userEmail}...`);
        console.log(`   Asunto: ${payload.subject}`);
        console.log(`   Cuerpo: ${payload.message}`);
        console.log(`   ✅ Correo enviado exitosamente.\n`);
        return Promise.resolve({ channel: 'email', status: 'sent' });
    }
}

// Estrategia Concreta: SMS
class SMSStrategy extends NotificationStrategy {
    send(payload) {
        console.log(`\n📱 [SMS SERVICE] Enviando SMS a ${payload.phoneNumber}...`);
        console.log(`   Mensaje: ${payload.message}`);
        console.log(`   ✅ SMS enviado exitosamente.\n`);
        return Promise.resolve({ channel: 'sms', status: 'sent' });
    }
}

// Estrategia Concreta: Push Notification
class PushStrategy extends NotificationStrategy {
    send(payload) {
        console.log(`\n🔔 [PUSH SERVICE] Enviando notificación a dispositivo ${payload.deviceId}...`);
        console.log(`   Payload: ${JSON.stringify(payload.data)}`);
        console.log(`   ✅ Push enviado exitosamente.\n`);
        return Promise.resolve({ channel: 'push', status: 'sent' });
    }
}

// Contexto que utiliza la estrategia
class NotificationContext {
    constructor() {
        this.strategies = {
            email: new EmailStrategy(),
            sms: new SMSStrategy(),
            push: new PushStrategy()
        };
    }

    // Obtiene la estrategia adecuada basada en reglas
    getStrategy(channel) {
        const strategy = this.strategies[channel];
        if (!strategy) {
            throw new Error(`Canal no soportado: ${channel}`);
        }
        return strategy;
    }

    // Método principal para ejecutar el envío
    async executeStrategy(channel, payload) {
        const strategy = this.getStrategy(channel);
        return await strategy.send(payload);
    }
}

module.exports = new NotificationContext();
