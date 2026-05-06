const express = require('express');
const { pool, queryOne, queryAll } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const [statusCounts, sourceCounts, totals, salesperformance, leadsOverTime, recentActivity] = await Promise.all([
      queryAll(`SELECT status, COUNT(*) AS count, SUM(deal_value) AS total_value FROM leads GROUP BY status`),
      queryAll(`SELECT lead_source, COUNT(*) AS count FROM leads GROUP BY lead_source ORDER BY count DESC`),
      queryOne(`
        SELECT
          COUNT(*) AS total_leads,
          SUM(deal_value) AS total_pipeline_value,
          SUM(CASE WHEN status='Won' THEN deal_value ELSE 0 END) AS won_value,
          AVG(deal_value) AS avg_deal_value,
          ROUND(SUM(CASE WHEN status='Won' THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*),0)) AS win_rate
        FROM leads
      `),
      queryAll(`
        SELECT u.name, u.avatar_color,
          COUNT(l.id) AS total_leads,
          SUM(CASE WHEN l.status='Won' THEN 1 ELSE 0 END) AS won_leads,
          SUM(CASE WHEN l.status='Won' THEN l.deal_value ELSE 0 END) AS won_value,
          SUM(l.deal_value) AS pipeline_value
        FROM users u LEFT JOIN leads l ON l.assigned_to = u.id
        GROUP BY u.id ORDER BY won_value DESC NULLS LAST
      `),
      queryAll(`
        SELECT DATE(created_at) AS date, COUNT(*) AS count
        FROM leads WHERE created_at >= NOW() - INTERVAL '30 days'
        GROUP BY DATE(created_at) ORDER BY date ASC
      `),
      queryAll(`
        SELECT a.*, u.name AS user_name, u.avatar_color AS user_color,
          l.lead_name, l.company_name
        FROM activity_log a
        LEFT JOIN users u ON a.user_id = u.id
        LEFT JOIN leads l ON a.lead_id = l.id
        ORDER BY a.created_at DESC LIMIT 10
      `),
    ]);

    const statusMap = {};
    statusCounts.forEach(s => { statusMap[s.status] = { count: parseInt(s.count), total_value: parseFloat(s.total_value) || 0 }; });

    res.json({
      totals: {
        total:               parseInt(totals.total_leads) || 0,
        new:                 statusMap['New']?.count || 0,
        contacted:           statusMap['Contacted']?.count || 0,
        qualified:           statusMap['Qualified']?.count || 0,
        proposal_sent:       statusMap['Proposal Sent']?.count || 0,
        won:                 statusMap['Won']?.count || 0,
        lost:                statusMap['Lost']?.count || 0,
        total_pipeline_value: parseFloat(totals.total_pipeline_value) || 0,
        won_value:           parseFloat(totals.won_value) || 0,
        avg_deal_value:      Math.round(parseFloat(totals.avg_deal_value) || 0),
        win_rate:            parseInt(totals.win_rate) || 0,
      },
      statusCounts: statusCounts.map(s => ({ ...s, count: parseInt(s.count) })),
      sourceCounts:  sourceCounts.map(s => ({ ...s, count: parseInt(s.count) })),
      salesperformance,
      leadsOverTime: leadsOverTime.map(r => ({ ...r, count: parseInt(r.count) })),
      recentActivity,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

module.exports = router;
