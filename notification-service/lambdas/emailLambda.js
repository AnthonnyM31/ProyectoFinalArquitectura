/**
 * Lambda: Email Handler
 * Se encarga de la lógica de envío de correos.
 */
exports.handler = async (event) => {
    console.log(`\n📧 [EMAIL LAMBDA] Procesando evento...`);
    console.log(`   Destinatario: ${event.userEmail}`);
    console.log(`   Asunto: ${event.subject}`);
    console.log(`   Cuerpo: ${event.message}`);

    // Simulación de delay
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log(`   ✅ Correo enviado exitosamente.`);
    return { status: 'sent', timestamp: new Date().toISOString() };
};
