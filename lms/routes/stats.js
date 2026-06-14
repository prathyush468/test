const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
    try {
        const [books] = await db.execute(`
            SELECT 
                SUM(total_copies) as totalBooks,
                SUM(available_copies) as availableBooks,
                SUM(total_copies - available_copies) as issuedBooks
            FROM books
        `);
        
        const [reservations] = await db.execute('SELECT COUNT(*) as count FROM reservations WHERE status = "pending"');
        const [users] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "student"');

        res.json({
            totalBooks: books[0].totalBooks || 0,
            availableBooks: books[0].availableBooks || 0,
            issuedBooks: books[0].issuedBooks || 0,
            reservedBooks: reservations[0].count || 0,
            totalStudents: users[0].count || 0
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
