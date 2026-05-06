const express = require('express');
const { pool, queryOne } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.delete('/:id', async (req, res) => {
  try {
    const note = await queryOne('SELECT * FROM notes WHERE id = $1', [req.params.id]);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    await pool.query('DELETE FROM notes WHERE id = $1', [req.params.id]);
    await pool.query('UPDATE leads SET notes_count = GREATEST(0, notes_count - 1) WHERE id = $1', [note.lead_id]);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

module.exports = router;
