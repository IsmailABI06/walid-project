const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors()); 
app.use(bodyParser.json());

const PORT = 5000;

// API 1: Start a new game
app.post('/api/games', (req, res) => {
  const { role, config } = req.body;
  const gameId = uuidv4();
  const startTime = new Date().toISOString();

  const insertGameQuery = `INSERT INTO games (id, role, start_time, config) VALUES (?, ?, ?, ?)`;

  db.run(insertGameQuery, [
    gameId,
    role,
    startTime,
    JSON.stringify(config)
  ], function(err) {
    if (err) {
      console.error("DB Insert Error (games):", err.message);
      return res.status(500).json({ error: err.message });
    }

    const startingOrder = config.initialOrder ?? 4;
    const initialInventory = config.initialInventory ?? 12;

    const weekZeroData = {
      week: 0,
      Retailer: initialInventory,
      Wholesaler: initialInventory,
      Distributor: initialInventory,
      Factory: initialInventory,
      
      RetailerBacklog: 0,
      WholesalerBacklog: 0,
      DistributorBacklog: 0,
      FactoryBacklog: 0,

      RetailerOrder: startingOrder,
      WholesalerOrder: startingOrder,
      DistributorOrder: startingOrder,
      FactoryOrder: startingOrder,

      RetailerTotalCost: 0,
      WholesalerTotalCost: 0,
      DistributorTotalCost: 0,
      FactoryTotalCost: 0
    };

    const insertStepQuery = `INSERT INTO game_steps (game_id, week, step_data) VALUES (?, 0, ?)`;

    db.run(insertStepQuery, [gameId, JSON.stringify(weekZeroData)], function(stepErr) {
      if (stepErr) {
        console.error("DB Insert Error (initial game_step):", stepErr.message);
        return res.status(500).json({ error: "Failed to initialize game history baseline step." });
      }

      res.json({ gameId });
    });
  });
});

// API 2: Save a specific week's data
app.post('/api/games/:id/steps', (req, res) => {
  const gameId = req.params.id;
  const { week, data } = req.body;

  const query = `INSERT INTO game_steps (game_id, week, step_data) VALUES (?, ?, ?)`;
  db.run(query, [gameId, week, JSON.stringify(data)], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// API 3: Get all games (for the Dashboard table)
app.get('/api/games', (req, res) => {
  db.all(`SELECT * FROM games ORDER BY start_time DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const games = rows.map(row => ({ 
      ...row, 
      config: JSON.parse(row.config) 
    }));
    res.json(games);
  });
});

// API 4: Get full history of one game (for the Dashboard graphs)
app.get('/api/games/:id', (req, res) => {
  const gameId = req.params.id;
  db.get(`SELECT * FROM games WHERE id = ?`, [gameId], (err, game) => {
    if (err || !game) return res.status(404).json({ error: "Game not found" });
    
    db.all(`SELECT * FROM game_steps WHERE game_id = ? ORDER BY week ASC`, [gameId], (err, steps) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        ...game,
        config: JSON.parse(game.config),
        history: steps.map(s => JSON.parse(s.step_data))
      });
    });
  });
});

// API 5: Delete a game and all its connected steps
app.delete('/api/games/:id', (req, res) => {
  const gameId = req.params.id;

  console.log(`Requested deletion for game ID: ${gameId}`);

  db.run(`DELETE FROM game_steps WHERE game_id = ?`, [gameId], function(err) {
    if (err) {
      console.error("Error deleting game steps:", err.message);
      return res.status(500).json({ error: err.message });
    }

    db.run(`DELETE FROM games WHERE id = ?`, [gameId], function(err) {
      if (err) {
        console.error("Error deleting main game record:", err.message);
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Game session not found." });
      }

      res.json({ success: true, message: "Game and steps deleted successfully." });
    });
  });
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));