const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'operator_app.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('❌ Error conectando a SQLite (Operator):', err.message);
    } else {
        console.log('💾 Conectado a SQLite (Operator App).');
    }
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS actions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action_type TEXT,
        operator_id TEXT,
        approval_status TEXT,
        approved_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

module.exports = db;
