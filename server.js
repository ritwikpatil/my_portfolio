const express = require('express');
const cors = require('cors');
const path = require('path');
const { db, initDatabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Database
initDatabase();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ----------------------------------------------------
// REST API ENDPOINTS
// ----------------------------------------------------

// 1. Get Profile Information
app.get('/api/profile', (req, res) => {
  db.get('SELECT * FROM profile ORDER BY id DESC LIMIT 1', (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row || {});
  });
});

// 2. Get All Projects (with optional category & search filter)
app.get('/api/projects', (req, res) => {
  const { category, search } = req.query;
  let sql = 'SELECT * FROM projects';
  const params = [];
  const conditions = [];

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }

  if (search) {
    conditions.push('(title LIKE ? OR tags LIKE ? OR description LIKE ?)');
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY featured DESC, id DESC';

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    // Parse JSON bullets
    const parsedRows = rows.map(r => {
      let bullets = [];
      try {
        bullets = JSON.parse(r.bullets);
      } catch (e) {
        bullets = r.bullets ? [r.bullets] : [];
      }
      return { ...r, bullets };
    });
    res.json(parsedRows);
  });
});

// 3. Get Single Project by ID
app.get('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM projects WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Project not found' });
    }
    let bullets = [];
    try {
      bullets = JSON.parse(row.bullets);
    } catch (e) {
      bullets = row.bullets ? [row.bullets] : [];
    }
    res.json({ ...row, bullets });
  });
});

// 4. Create New Project
app.post('/api/projects', (req, res) => {
  const { title, category, tags, description, bullets, github, demo, featured, icon } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  let formattedBullets = '[]';
  if (Array.isArray(bullets)) {
    formattedBullets = JSON.stringify(bullets);
  } else if (typeof bullets === 'string') {
    formattedBullets = JSON.stringify(bullets.split('\n').map(b => b.trim()).filter(Boolean));
  }

  const sql = `
    INSERT INTO projects (title, category, tags, description, bullets, github, demo, featured, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const params = [
    title,
    category || 'General',
    tags || '',
    description,
    formattedBullets,
    github || '',
    demo || '',
    featured ? 1 : 0,
    icon || '🚀'
  ];

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({
      message: 'Project created successfully',
      projectId: this.lastID
    });
  });
});

// 5. Get Skills (categorized)
app.get('/api/skills', (req, res) => {
  db.all('SELECT * FROM skills ORDER BY category, level DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    // Group by category
    const grouped = rows.reduce((acc, item) => {
      acc[item.category] = acc[item.category] || [];
      acc[item.category].push(item);
      return acc;
    }, {});
    res.json({ all: rows, categorized: grouped });
  });
});

// 6. Get Education History
app.get('/api/education', (req, res) => {
  db.all('SELECT * FROM education ORDER BY sort_order ASC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// 7. Get Certifications & Achievements
app.get('/api/certifications', (req, res) => {
  db.all('SELECT * FROM certifications ORDER BY id ASC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// 8. Submit Contact Message
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Please fill in all required fields (Name, Email, Message).'
    });
  }

  // Basic email regex validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid email address.'
    });
  }

  const sql = 'INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)';
  db.run(sql, [name.trim(), email.trim(), (subject || 'General Inquiry').trim(), message.trim()], function (err) {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.status(201).json({
      success: true,
      message: `Thank you, ${name}! Your message has been saved to the database. Ritwik will get back to you soon.`,
      messageId: this.lastID
    });
  });
});

// 9. View Contact Messages (for verification & admin)
app.get('/api/messages', (req, res) => {
  db.all('SELECT * FROM messages ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// 10. Summary Stats
app.get('/api/stats', (req, res) => {
  const stats = {};
  db.get('SELECT COUNT(*) as count FROM projects', (err, row) => {
    stats.projectsCount = row ? row.count : 0;
    db.get('SELECT COUNT(*) as count FROM skills', (err2, row2) => {
      stats.skillsCount = row2 ? row2.count : 0;
      db.get('SELECT COUNT(*) as count FROM certifications', (err3, row3) => {
        stats.certificationsCount = row3 ? row3.count : 0;
        db.get('SELECT COUNT(*) as count FROM messages', (err4, row4) => {
          stats.messagesCount = row4 ? row4.count : 0;
          stats.cgpa = '7.8 / 10.0';
          stats.gradYear = '2027';
          res.json(stats);
        });
      });
    });
  });
});

// Serve frontend for all unmatched routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Ritwik Patil Portfolio Server is running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🛠️  API Endpoints active at /api/*`);
  console.log(`====================================================`);
});
