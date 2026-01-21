const axios = require('axios');

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
    console.log("🧪 Iniciando pruebas de integración...");

    try {
        // 1. Mobile App -> Register
        console.log("\n📲 [TEST 1] Mobile App: Registrando usuario...");
        const res1 = await axios.post('http://127.0.0.1:4001/register', {
            name: "Carlos Test",
            email: "carlos@test.com"
        });
        console.log("   Status:", res1.status);
        console.log("   Body:", res1.data);

        // 2. Web App -> Update Rule
        console.log("\n💻 [TEST 2] Web App: Actualizando regla...");
        const res2 = await axios.post('http://127.0.0.1:4002/rules', {
            ruleName: "PromoVerano",
            description: "Descuento 50%"
        });
        console.log("   Status:", res2.status);
        console.log("   Body:", res2.data);

        // 3. Operator App -> Approve Action
        console.log("\n👷 [TEST 3] Operator App: Aprobando acción...");
        const res3 = await axios.post('http://127.0.0.1:4003/approve-action', {
            actionType: "Reembolso",
            operatorId: "OP-TEST-01"
        });
        console.log("   Status:", res3.status);
        console.log("   Body:", res3.data);

        // 4. Check Logs
        console.log("\n📜 [VERIFICACIÓN] Consultando log de eventos central...");
        await delay(1000); // Esperar persistencia asíncrona si la hubiera
        const resLog = await axios.get('http://127.0.0.1:3001/events-log');
        console.log("   Total Eventos:", resLog.data.length);
        console.log("   Eventos:", JSON.stringify(resLog.data, null, 2));

    } catch (error) {
        console.error("❌ Error en las pruebas:");
        if (error.response) {
            console.error("   Status:", error.response.status);
            console.error("   Data:", error.response.data);
        } else {
            console.error("   Message:", error.message);
        }
    }
}

runTests();
