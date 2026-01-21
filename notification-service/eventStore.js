const fs = require('fs');
const path = require('path');

// Ruta al archivo que simula la Base de Datos (Event Log)
const DB_FILE = path.join(__dirname, 'events-db.json');

/**
 * Clase EventStore
 * Simula una base de datos de eventos usando un archivo JSON.
 * Responsabilidades: Guardar eventos y recuperar historial.
 */
class EventStore {
    constructor() {
        this.ensureDbExists();
    }

    // Verifica si el archivo DB existe, si no, lo crea con un array vacío
    ensureDbExists() {
        if (!fs.existsSync(DB_FILE)) {
            fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf8');
            console.log('📄 [EventStore] Archivo events-db.json creado.');
        }
    }

    // Lee todos los eventos del archivo
    getAllEvents() {
        try {
            const data = fs.readFileSync(DB_FILE, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('❌ [EventStore] Error leyendo eventos:', error);
            return [];
        }
    }

    // Guarda un nuevo evento en el archivo
    saveEvent(eventData) {
        const events = this.getAllEvents();
        
        // Agregar metadata de "persistencia"
        const record = {
            ...eventData,
            _id: Date.now().toString(), // Simular ID de Mongo
            persistedAt: new Date().toISOString()
        };

        events.push(record);

        try {
            fs.writeFileSync(DB_FILE, JSON.stringify(events, null, 2), 'utf8');
            console.log(`💾 [EventStore] Evento guardado: ${eventData.eventType}`);
            return record;
        } catch (error) {
            console.error('❌ [EventStore] Error guardando evento:', error);
            throw error;
        }
    }
}

module.exports = new EventStore();
