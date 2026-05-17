const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'game.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    role TEXT,
    start_time DATETIME,
    config TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS game_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT,
    week INTEGER,
    step_data TEXT,
    FOREIGN KEY(game_id) REFERENCES games(id)
  )`);
});

module.exports = db;