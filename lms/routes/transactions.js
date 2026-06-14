const express = require('express');
const router = express.Router();
const db = require('../db');

// Issue book
router.post('/issue', async (req, res) => {
    const { user_id, book_id } = req.body;
    try {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Check availability
            const [books] = await connection.execute('SELECT available_copies FROM books WHERE id = ? FOR UPDATE', [book_id]);
            if (books.length === 0 || books[0].available_copies <= 0) {
                 await connection.rollback();
                 return res.status(400).json({ error: 'Book not available' });
            }

            // Update book copies
            await connection.execute('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [book_id]);
            
            // Calculate due date (14 days)
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + 14);

            // Create transaction
            await connection.execute(
                'INSERT INTO transactions (user_id, book_id, action, due_date) VALUES (?, ?, ?, ?)',
                [user_id, book_id, 'issue', dueDate]
            );

            await connection.commit();
            res.json({ message: 'Book issued successfully', dueDate });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Return book
router.post('/return', async (req, res) => {
    const { transaction_id } = req.body;
    try {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            const [txs] = await connection.execute('SELECT * FROM transactions WHERE id = ? AND status = "active"', [transaction_id]);
            if (txs.length === 0) {
                 await connection.rollback();
                 return res.status(400).json({ error: 'Invalid or already returned transaction' });
            }
            const tx = txs[0];

            // Calculate fine if overdue (₹10 / day)
            const today = new Date();
            const dueDate = new Date(tx.due_date);
            let fine = 0;
            if (today > dueDate) {
                const diffTime = Math.abs(today - dueDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                fine = diffDays * 10.0;
            }

            // Update transaction
            await connection.execute(
                'UPDATE transactions SET status = "returned", return_date = NOW(), fine_amount = ? WHERE id = ?',
                [fine, transaction_id]
            );

            // Update availability
            await connection.execute('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [tx.book_id]);

            await connection.commit();
            res.json({ message: 'Book returned', fine });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Reserve book
router.post('/reserve', async (req, res) => {
    const { user_id, book_id } = req.body;
    try {
        await db.execute('INSERT INTO reservations (user_id, book_id) VALUES (?, ?)', [user_id, book_id]);
        res.json({ message: 'Book reserved successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get user history
router.get('/history/:userId', async (req, res) => {
    try {
        const [history] = await db.execute(`
            SELECT t.*, b.title, b.author 
            FROM transactions t
            JOIN books b ON t.book_id = b.id
            WHERE t.user_id = ?
            ORDER BY t.issue_date DESC
        `, [req.params.userId]);
        res.json(history);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get all active transactions (for staff)
router.get('/active', async (req, res) => {
    try {
        const [activeTxs] = await db.execute(`
            SELECT t.*, b.title, u.username as student_name
            FROM transactions t
            JOIN books b ON t.book_id = b.id
            JOIN users u ON t.user_id = u.id
            WHERE t.status = 'active'
            ORDER BY t.issue_date DESC
        `);
        res.json(activeTxs);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
