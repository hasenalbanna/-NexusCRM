const express = require('express');
const { pool, queryOne, queryAll } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/leads
router.get('/', async (req, res) => {
  try {
    const { status, lead_source, assigned_to, search, sort_by = 'created_at', sort_dir = 'desc', page = 1, limit = 50 } = req.query;

    const validSorts = { lead_name: 'l.lead_name', company_name: 'l.company_name', status: 'l.status', deal_value: 'l.deal_value', created_at: 'l.created_at', updated_at: 'l.updated_at', lead_score: 'l.lead_score' };
    const sortField = validSorts[sort_by] || 'l.created_at';
    const sortDir = sort_dir.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const conditions = ['1=1'];
    const params = [];
    let pi = 1;

    if (status)      { conditions.push(`l.status = $${pi++}`);       params.push(status); }
    if (lead_source) { conditions.push(`l.lead_source = $${pi++}`);  params.push(lead_source); }
    if (assigned_to) { conditions.push(`l.assigned_to = $${pi++}`);  params.push(parseInt(assigned_to)); }
    if (search) {
      conditions.push(`(l.lead_name ILIKE $${pi} OR l.company_name ILIKE $${pi} OR l.email ILIKE $${pi})`);
      params.push(`%${search}%`); pi++;
    }

    const where = conditions.join(' AND ');
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [leadsResult, countResult] = await Promise.all([
      pool.query(
        `SELECT l.*, u.name AS assigned_name, u.avatar_color AS assigned_color
         FROM leads l LEFT JOIN users u ON l.assigned_to = u.id
         WHERE ${where} ORDER BY ${sortField} ${sortDir}
         LIMIT $${pi} OFFSET $${pi + 1}`,
        [...params, parseInt(limit), offset]
      ),
      pool.query(`SELECT COUNT(*) FROM leads l WHERE ${where}`, params),
    ]);

    const total = parseInt(countResult.rows[0].count);
    res.json({
      leads: leadsResult.rows,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    console.error('GET /leads:', err);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// GET /api/leads/:id
router.get('/:id', async (req, res) => {
  try {
    const lead = await queryOne(
      `SELECT l.*, u.name AS assigned_name, u.avatar_color AS assigned_color
       FROM leads l LEFT JOIN users u ON l.assigned_to = u.id WHERE l.id = $1`,
      [req.params.id]
    );
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const [notes, activity] = await Promise.all([
      queryAll(
        `SELECT n.*, u.name AS author_name, u.avatar_color AS author_color
         FROM notes n LEFT JOIN users u ON n.created_by = u.id
         WHERE n.lead_id = $1 ORDER BY n.created_at DESC`,
        [req.params.id]
      ),
      queryAll(
        `SELECT a.*, u.name AS user_name, u.avatar_color AS user_color
         FROM activity_log a LEFT JOIN users u ON a.user_id = u.id
         WHERE a.lead_id = $1 ORDER BY a.created_at DESC LIMIT 20`,
        [req.params.id]
      ),
    ]);

    res.json({ lead, notes, activity });
  } catch (err) {
    console.error('GET /leads/:id:', err);
    res.status(500).json({ error: 'Failed to fetch lead' });
  }
});

// POST /api/leads
router.post('/', async (req, res) => {
  try {
    const { lead_name, company_name, email, phone, lead_source, assigned_to, status, deal_value } = req.body;
    if (!lead_name || !company_name) return res.status(400).json({ error: 'Lead name and company are required' });

    let score = 10;
    if (email) score += 15;
    if (phone) score += 10;
    if (deal_value > 0) score += Math.min(30, Math.floor(deal_value / 10000));
    if (lead_source === 'Referral') score += 20;
    else if (lead_source === 'LinkedIn') score += 15;
    score = Math.min(100, score);

    const lead = await queryOne(
      `INSERT INTO leads (lead_name, company_name, email, phone, lead_source, assigned_to, status, deal_value, lead_score)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [lead_name, company_name, email || null, phone || null, lead_source || 'Website',
       assigned_to || null, status || 'New', deal_value || 0, score]
    );

    await pool.query(
      'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES ($1,$2,$3,$4)',
      [lead.id, req.user.id, 'Lead Created', `"${lead_name}" added by ${req.user.name}`]
    );

    const fullLead = await queryOne(
      `SELECT l.*, u.name AS assigned_name, u.avatar_color AS assigned_color
       FROM leads l LEFT JOIN users u ON l.assigned_to = u.id WHERE l.id = $1`,
      [lead.id]
    );

    res.status(201).json({ lead: fullLead });
  } catch (err) {
    console.error('POST /leads:', err);
    res.status(500).json({ error: 'Failed to create lead' });
  }
});

// PUT /api/leads/:id
router.put('/:id', async (req, res) => {
  try {
    const existing = await queryOne('SELECT * FROM leads WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Lead not found' });

    const { lead_name, company_name, email, phone, lead_source, assigned_to, status, deal_value } = req.body;

    const newName    = lead_name    !== undefined ? lead_name    : existing.lead_name;
    const newCompany = company_name !== undefined ? company_name : existing.company_name;
    const newEmail   = email        !== undefined ? email        : existing.email;
    const newPhone   = phone        !== undefined ? phone        : existing.phone;
    const newSource  = lead_source  !== undefined ? lead_source  : existing.lead_source;
    const newAssigned = assigned_to !== undefined ? assigned_to  : existing.assigned_to;
    const newStatus  = status       !== undefined ? status       : existing.status;
    const newValue   = deal_value   !== undefined ? deal_value   : existing.deal_value;

    let score = 10;
    if (newEmail) score += 15;
    if (newPhone) score += 10;
    if (newValue > 0) score += Math.min(30, Math.floor(newValue / 10000));
    if (newSource === 'Referral') score += 20;
    else if (newSource === 'LinkedIn') score += 15;
    if (newStatus === 'Qualified' || newStatus === 'Proposal Sent') score += 10;
    score = Math.min(100, score);

    await pool.query(
      `UPDATE leads SET lead_name=$1, company_name=$2, email=$3, phone=$4,
       lead_source=$5, assigned_to=$6, status=$7, deal_value=$8, lead_score=$9, updated_at=NOW()
       WHERE id=$10`,
      [newName, newCompany, newEmail, newPhone, newSource, newAssigned, newStatus, newValue, score, req.params.id]
    );

    if (status && status !== existing.status) {
      await pool.query(
        'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES ($1,$2,$3,$4)',
        [req.params.id, req.user.id, 'Status Changed', `"${existing.status}" → "${status}" by ${req.user.name}`]
      );
    }

    const updated = await queryOne(
      `SELECT l.*, u.name AS assigned_name, u.avatar_color AS assigned_color
       FROM leads l LEFT JOIN users u ON l.assigned_to = u.id WHERE l.id = $1`,
      [req.params.id]
    );

    res.json({ lead: updated });
  } catch (err) {
    console.error('PUT /leads/:id:', err);
    res.status(500).json({ error: 'Failed to update lead' });
  }
});

// DELETE /api/leads/:id
router.delete('/:id', async (req, res) => {
  try {
    const lead = await queryOne('SELECT id FROM leads WHERE id = $1', [req.params.id]);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    await pool.query('DELETE FROM leads WHERE id = $1', [req.params.id]);
    res.json({ message: 'Lead deleted successfully' });
  } catch (err) {
    console.error('DELETE /leads/:id:', err);
    res.status(500).json({ error: 'Failed to delete lead' });
  }
});

// GET /api/leads/:id/notes
router.get('/:id/notes', async (req, res) => {
  try {
    const notes = await queryAll(
      `SELECT n.*, u.name AS author_name, u.avatar_color AS author_color
       FROM notes n LEFT JOIN users u ON n.created_by = u.id
       WHERE n.lead_id = $1 ORDER BY n.created_at DESC`,
      [req.params.id]
    );
    res.json({ notes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// POST /api/leads/:id/notes
router.post('/:id/notes', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Note content is required' });

    const lead = await queryOne('SELECT id FROM leads WHERE id = $1', [req.params.id]);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const result = await queryOne(
      'INSERT INTO notes (lead_id, content, created_by) VALUES ($1,$2,$3) RETURNING id',
      [req.params.id, content.trim(), req.user.id]
    );

    await Promise.all([
      pool.query('UPDATE leads SET notes_count = notes_count + 1, updated_at = NOW() WHERE id = $1', [req.params.id]),
      pool.query(
        'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES ($1,$2,$3,$4)',
        [req.params.id, req.user.id, 'Note Added', `Note added by ${req.user.name}`]
      ),
    ]);

    const note = await queryOne(
      `SELECT n.*, u.name AS author_name, u.avatar_color AS author_color
       FROM notes n LEFT JOIN users u ON n.created_by = u.id WHERE n.id = $1`,
      [result.id]
    );

    res.status(201).json({ note });
  } catch (err) {
    console.error('POST notes:', err);
    res.status(500).json({ error: 'Failed to add note' });
  }
});

module.exports = router;
