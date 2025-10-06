const express = require('express');
const mysql = require('mysql2/promise');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Rate limiting middleware (max 10 requests per minute per IP)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests per windowMs
  message: 'Too many requests, please try again later.'
});
app.use('/api/save-score', limiter);

// MySQL database configuration (replace with your credentials)
const dbConfig = {
  host: 'localhost',
  user: 'root123',
  password: 'Password123',
  database: 'ReactGames',
  port: 3306
};

// Connect to MySQL and create table
async function initializeDatabase() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('Database connected successfully');

    // Create scores table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(20) NOT NULL,
        game VARCHAR(50) NOT NULL,
        score INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CHECK (username REGEXP '^[a-zA-Z0-9]{3,20}$')
      )
    `);
    console.log('Scores table created or already exists');
    await connection.end();
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

initializeDatabase();

// Add this endpoint to your existing backend code
app.get('/api/get-scores', async (req, res) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const [scores] = await connection.execute(
      'SELECT * FROM scores ORDER BY game, score DESC, created_at DESC'
    );
    await connection.end();
    res.status(200).json(scores);
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST endpoint to save score
app.post('/api/save-score', async (req, res) => {
  const { username, game, score } = req.body;

  // Input sanitization and validation
  if (!username || !game || typeof score !== 'number') {
    return res.status(400).json({ error: 'Invalid input data' });
  }

  const usernameRegex = /^[a-zA-Z0-9]{3,20}$/;
  if (!usernameRegex.test(username)) {
    return res.status(400).json({ error: 'Username must be 3-20 alphanumeric characters' });
  }

  try {
    const connection = await mysql.createConnection(dbConfig);
    const [result] = await connection.execute(
      'INSERT INTO scores (username, game, score) VALUES (?, ?, ?)',
      [username, game, score] // Parameterized query to prevent SQL injection
    );
    console.log(`Score saved: ${username} - ${game} - ${score}`);
    await connection.end();
    res.status(200).json({ message: 'Score saved successfully' });
  } catch (error) {
    console.error('Error saving score:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});