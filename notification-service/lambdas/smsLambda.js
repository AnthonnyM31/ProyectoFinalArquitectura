/**
 * Lambda: SMS Handler
 * Se encarga de la lógica de envío de mensajes de texto.
 */
exports.handler = async (event) => {
    console.log(`\n📱 [SMS LAMBDA] Procesando evento...`);
    console.log(`   Número: ${event.phoneNumber}`);
    console.log(`   Mensaje: ${event.message}`);

    // Simulación de delay
    await new Promise(resolve => setTimeout(resolve, 300));

    console.log(`   ✅ SMS enviado exitosamente.`);
    return { status: 'sent', timestamp: new Date().toISOString() };
};
