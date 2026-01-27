/**
 * Lambda: Push Notification Handler
 * Se encarga de la lógica de envío de notificaciones push.
 */
exports.handler = async (event) => {
    console.log(`\n🔔 [PUSH LAMBDA] Procesando evento...`);
    console.log(`   Dispositivo: ${event.deviceId}`);
    console.log(`   Data: ${JSON.stringify(event.data)}`);

    // Simulación de delay
    await new Promise(resolve => setTimeout(resolve, 200));

    console.log(`   ✅ Push enviado exitosamente.`);
    return { status: 'sent', timestamp: new Date().toISOString() };
};
