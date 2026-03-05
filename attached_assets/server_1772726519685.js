const express = require('express');
const db = require('./db');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// GET all tasks
app.get('/tasks', (req, res) => {
  db.all('SELECT * FROM tasks', [], (err, rows) => {
    res.json(rows);
  });
});

// POST new task
app.post('/tasks', (req, res) => {
  const { title, description } = req.body;
  db.run('INSERT INTO tasks (title, description) VALUES (?, ?)', [title, description], function(err) {
    res.json({ id: this.lastID, title, description, status: 'Pending' });
  });
});

// Updated PUT to handle both status AND text updates
app.put('/tasks/:id', (req, res) => {
  const { title, description, status } = req.body;
  
  // This query updates whatever fields are sent in the request
  db.run(
    'UPDATE tasks SET title = COALESCE(?, title), description = COALESCE(?, description), status = COALESCE(?, status) WHERE id = ?',
    [title, description, status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// DELETE task
app.delete('/tasks/:id', (req, res) => {
  db.run('DELETE FROM tasks WHERE id = ?', req.params.id, (err) => {
    res.json({ success: true });
  });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));