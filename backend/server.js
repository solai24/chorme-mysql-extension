const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

// Test database connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
    connection.release();
});

// API Routes

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await promisePool.query('SELECT * FROM users');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const [rows] = await promisePool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new user
app.post('/api/users', async (req, res) => {
    const { name, email } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ success: false, error: 'Name and email are required' });
    }
    
    try {
        const [result] = await promisePool.query(
            'INSERT INTO users (name, email) VALUES (?, ?)',
            [name, email]
        );
        res.json({ 
            success: true, 
            data: { id: result.insertId, name, email }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all notes with user info
app.get('/api/notes', async (req, res) => {
    try {
        const [rows] = await promisePool.query(`
            SELECT n.*, u.name as user_name 
            FROM notes n 
            JOIN users u ON n.user_id = u.id 
            ORDER BY n.created_at DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get notes by user
app.get('/api/users/:userId/notes', async (req, res) => {
    try {
        const [rows] = await promisePool.query(
            'SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC',
            [req.params.userId]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new note
app.post('/api/notes', async (req, res) => {
    const { user_id, title, content } = req.body;
    
    if (!user_id || !title) {
        return res.status(400).json({ success: false, error: 'User ID and title are required' });
    }
    
    try {
        const [result] = await promisePool.query(
            'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
            [user_id, title, content || '']
        );
        res.json({ 
            success: true, 
            data: { id: result.insertId, user_id, title, content }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update note
app.put('/api/notes/:id', async (req, res) => {
    const { title, content } = req.body;
    
    try {
        const [result] = await promisePool.query(
            'UPDATE notes SET title = ?, content = ? WHERE id = ?',
            [title, content, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Note not found' });
        }
        
        res.json({ success: true, message: 'Note updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete note
app.delete('/api/notes/:id', async (req, res) => {
    try {
        const [result] = await promisePool.query('DELETE FROM notes WHERE id = ?', [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Note not found' });
        }
        
        res.json({ success: true, message: 'Note deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get summary statistics
app.get('/api/stats', async (req, res) => {
    try {
        const [userCount] = await promisePool.query('SELECT COUNT(*) as count FROM users');
        const [noteCount] = await promisePool.query('SELECT COUNT(*) as count FROM notes');
        
        res.json({ 
            success: true, 
            data: {
                totalUsers: userCount[0].count,
                totalNotes: noteCount[0].count
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});