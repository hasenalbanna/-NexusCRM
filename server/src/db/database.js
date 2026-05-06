const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Helper: run a query
const query = (text, params) => pool.query(text, params);

// Helper: get a single row
const queryOne = async (text, params) => {
  const result = await pool.query(text, params);
  return result.rows[0] || null;
};

// Helper: get multiple rows
const queryAll = async (text, params) => {
  const result = await pool.query(text, params);
  return result.rows;
};

async function initializeDatabase() {
  console.log('🔌 Connecting to PostgreSQL...');

  // Create tables
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'sales' CHECK(role IN ('admin', 'sales', 'manager')),
      avatar_color TEXT DEFAULT '#6366f1',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      lead_name TEXT NOT NULL,
      company_name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      lead_source TEXT DEFAULT 'Website' CHECK(lead_source IN ('Website','LinkedIn','Referral','Cold Email','Event','Social Media','Other')),
      assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status TEXT DEFAULT 'New' CHECK(status IN ('New','Contacted','Qualified','Proposal Sent','Won','Lost')),
      deal_value NUMERIC DEFAULT 0,
      notes_count INTEGER DEFAULT 0,
      lead_score INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS notes (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      details TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS seeded (
      id INTEGER PRIMARY KEY,
      done BOOLEAN DEFAULT FALSE
    );
  `);

  // Check if already seeded
  const seeded = await queryOne('SELECT done FROM seeded WHERE id = 1');
  if (!seeded || !seeded.done) {
    await seedDatabase();
    await pool.query('INSERT INTO seeded (id, done) VALUES (1, TRUE) ON CONFLICT (id) DO UPDATE SET done = TRUE');
  }

  console.log('✅ PostgreSQL database ready');
}

async function seedDatabase() {
  const bcrypt = require('bcryptjs');
  console.log('🌱 Seeding database...');

  const adminHash = bcrypt.hashSync('password123', 10);
  const salesHash = bcrypt.hashSync('sales123', 10);

  const users = [
    { name: 'Admin User',      email: 'admin@example.com', hash: adminHash, role: 'admin',   color: '#4f46e5' },
    { name: 'Sarah Johnson',   email: 'sarah@example.com', hash: salesHash, role: 'sales',   color: '#059669' },
    { name: 'Mike Chen',       email: 'mike@example.com',  hash: salesHash, role: 'sales',   color: '#d97706' },
    { name: 'Emma Williams',   email: 'emma@example.com',  hash: salesHash, role: 'manager', color: '#db2777' },
    { name: 'James Rodriguez', email: 'james@example.com', hash: salesHash, role: 'sales',   color: '#0891b2' },
  ];

  const insertedUsers = [];
  for (const u of users) {
    const row = await queryOne(
      `INSERT INTO users (name, email, password_hash, role, avatar_color)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [u.name, u.email, u.hash, u.role, u.color]
    );
    insertedUsers.push(row.id);
  }

  const [adminId, sarahId, mikeId, emmaId, jamesId] = insertedUsers;

  const leads = [
    { name:'Alice Thompson',  company:'TechNova Solutions',    email:'alice@technova.com',   phone:'+1 555-0101', source:'LinkedIn',     assigned:sarahId, status:'Qualified',     value:45000,  score:82 },
    { name:'Bob Martinez',    company:'Global Retail Co',      email:'bob@globalretail.com', phone:'+1 555-0102', source:'Referral',     assigned:mikeId,  status:'Proposal Sent', value:128000, score:91 },
    { name:'Carol Singh',     company:'InnovateTech',          email:'carol@innovate.com',   phone:'+1 555-0103', source:'Website',      assigned:sarahId, status:'Won',           value:87500,  score:95 },
    { name:'David Kim',       company:'Peak Logistics',        email:'david@peaklog.com',    phone:'+1 555-0104', source:'Cold Email',   assigned:emmaId,  status:'New',           value:23000,  score:45 },
    { name:'Eva Patel',       company:'Sunrise Healthcare',    email:'eva@sunrise.com',      phone:'+1 555-0105', source:'Event',        assigned:jamesId, status:'Contacted',     value:62000,  score:67 },
    { name:'Frank Wilson',    company:'BuildRight Const.',     email:'frank@build.com',      phone:'+1 555-0106', source:'LinkedIn',     assigned:mikeId,  status:'Lost',          value:95000,  score:30 },
    { name:'Grace Liu',       company:'DataStream Analytics',  email:'grace@data.com',       phone:'+1 555-0107', source:'Website',      assigned:sarahId, status:'Won',           value:210000, score:98 },
    { name:'Henry Brown',     company:'NextGen Media',         email:'henry@nextgen.com',    phone:'+1 555-0108', source:'Social Media', assigned:emmaId,  status:'Qualified',     value:38500,  score:74 },
    { name:'Iris Chen',       company:'CloudFirst Systems',    email:'iris@cloud.com',       phone:'+1 555-0109', source:'Referral',     assigned:jamesId, status:'Proposal Sent', value:155000, score:88 },
    { name:"Jack O'Brien",    company:'AutoFleet Management',  email:'jack@autofleet.com',   phone:'+1 555-0110', source:'Cold Email',   assigned:sarahId, status:'Contacted',     value:41000,  score:58 },
    { name:'Karen White',     company:'FoodTech Innovations',  email:'karen@food.com',       phone:'+1 555-0111', source:'Event',        assigned:mikeId,  status:'New',           value:29000,  score:42 },
    { name:'Leo Garcia',      company:'EduPlatform Inc',       email:'leo@edu.com',          phone:'+1 555-0112', source:'LinkedIn',     assigned:emmaId,  status:'Qualified',     value:73500,  score:79 },
    { name:'Mia Johnson',     company:'GreenEnergy Corp',      email:'mia@green.com',        phone:'+1 555-0113', source:'Website',      assigned:jamesId, status:'Won',           value:320000, score:97 },
    { name:'Nathan Lee',      company:'SmartHome Tech',        email:'nathan@smart.com',     phone:'+1 555-0114', source:'Referral',     assigned:sarahId, status:'Contacted',     value:18500,  score:55 },
    { name:'Olivia Davis',    company:'FinServe Partners',     email:'olivia@fin.com',       phone:'+1 555-0115', source:'Cold Email',   assigned:mikeId,  status:'Proposal Sent', value:185000, score:86 },
    { name:'Paul Anderson',   company:'RetailMax',             email:'paul@retail.com',      phone:'+1 555-0116', source:'Social Media', assigned:emmaId,  status:'Lost',          value:55000,  score:22 },
    { name:'Quinn Taylor',    company:'TravelPlus Agency',     email:'quinn@travel.com',     phone:'+1 555-0117', source:'Event',        assigned:jamesId, status:'New',           value:33000,  score:48 },
    { name:'Rachel Moore',    company:'MedSupply Direct',      email:'rachel@med.com',       phone:'+1 555-0118', source:'LinkedIn',     assigned:sarahId, status:'Qualified',     value:92000,  score:83 },
  ];

  const insertedLeads = [];
  for (const l of leads) {
    const row = await queryOne(
      `INSERT INTO leads (lead_name, company_name, email, phone, lead_source, assigned_to, status, deal_value, lead_score)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [l.name, l.company, l.email, l.phone, l.source, l.assigned, l.status, l.value, l.score]
    );
    insertedLeads.push(row.id);
  }

  const sampleNotes = [
    'Initial call went well. Client is interested in our enterprise plan.',
    'Sent the product demo recording. Following up next week.',
    'Had a great meeting. Decision maker is on board, getting final sign-off.',
    'Client requested a custom proposal with adjusted pricing.',
    'Follow-up email sent. Waiting for response from procurement.',
    'Demo completed. Very positive feedback from their team.',
    'Budget approved internally. Moving to contract review.',
    'Needs to align with Q3 procurement cycle. Circling back in August.',
  ];

  for (let i = 0; i < Math.min(10, insertedLeads.length); i++) {
    const leadId = insertedLeads[i];
    const userId = insertedUsers[i % insertedUsers.length];
    await pool.query(
      'INSERT INTO notes (lead_id, content, created_by) VALUES ($1,$2,$3)',
      [leadId, sampleNotes[i % sampleNotes.length], userId]
    );
    await pool.query('UPDATE leads SET notes_count = notes_count + 1 WHERE id = $1', [leadId]);

    if (i % 2 === 0) {
      const userId2 = insertedUsers[(i + 1) % insertedUsers.length];
      await pool.query(
        'INSERT INTO notes (lead_id, content, created_by) VALUES ($1,$2,$3)',
        [leadId, sampleNotes[(i + 3) % sampleNotes.length], userId2]
      );
      await pool.query('UPDATE leads SET notes_count = notes_count + 1 WHERE id = $1', [leadId]);
    }
  }

  for (let i = 0; i < Math.min(8, insertedLeads.length); i++) {
    await pool.query(
      'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES ($1,$2,$3,$4)',
      [insertedLeads[i], insertedUsers[i % insertedUsers.length], 'Lead Created', 'Lead was added to the CRM']
    );
    await pool.query(
      'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES ($1,$2,$3,$4)',
      [insertedLeads[i], insertedUsers[(i+1) % insertedUsers.length], 'Status Changed', `Status set to ${leads[i].status}`]
    );
  }

  console.log(`✅ Seeded ${users.length} users, ${leads.length} leads, notes & activity`);
}

module.exports = { pool, query, queryOne, queryAll, initializeDatabase };
