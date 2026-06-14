const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'lms_super_secret_key_123';

// Setup default users if none exist
router.post('/setup', async (req, res) => {
    try {
        const [users] = await db.execute('SELECT id FROM users LIMIT 1');
        if (users.length > 0) return res.status(400).json({ error: 'System already setup' });
        
        const hashAdmin = await bcrypt.hash('admin123', 10);
        await db.execute('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', ['admin', hashAdmin, 'admin']);
        
        const hashStaff = await bcrypt.hash('staff123', 10);
        await db.execute('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', ['staff', hashStaff, 'staff']);
        
        const hashStudent = await bcrypt.hash('student123', 10);
        await db.execute('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', ['student', hashStudent, 'student']);

        res.json({ message: 'Default users created: admin/admin123, staff/staff123, student/student123' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
        
        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ 
            message: 'Login successful', 
            token, 
            user: { id: user.id, username: user.username, role: user.role } 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
