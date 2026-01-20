require('dotenv').config();
const express = require('express');
const app = express();

app.use(express.json());

const db = require('./db');
const authMiddleware = require('./middleware/auth');
const roleMiddleware = require('./middleware/role');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

app.post('/register', async (req, res) => {
  try {
    const { username, password, role, department } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (username, password, role, department)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [username, hashedPassword, role || 'user', department || null], (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ message: 'Username already exists' });
        }
        return res.status(500).json({ message: 'Database error' });
      }
      res.status(201).json({ message: 'User registered successfully' });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (results.length === 0) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const user = results[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        {
          id: user.id,
          username: user.username,
          role: user.role,
          department: user.department
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.json({ token });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Protected route - requires authentication
app.get('/profile', authMiddleware, (req, res) => {
  res.json({ message: 'Profile accessed', user: req.user });
});

// Admin only route - requires admin role
app.get('/admin', authMiddleware, roleMiddleware('admin'), (req, res) => {
  res.json({ message: 'Admin panel accessed', user: req.user });
});

// Department manager route - requires manager or admin role
app.get('/manager', authMiddleware, roleMiddleware('manager', 'admin'), (req, res) => {
  res.json({ message: 'Manager panel accessed', user: req.user });
});

// GET all users (admin only)
app.get('/users', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const sql = 'SELECT id, username, role, department, created_at FROM users';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json({ users: results });
  });
});

// GET user by ID (admin only)
app.get('/users/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT id, username, role, department, created_at FROM users WHERE id = ?';
  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user: results[0] });
  });
});

// PUT - Update user (admin only)
app.put('/users/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  try {
    const { id } = req.params;
    const { role, department } = req.body;

    if (!role || !department) {
      return res.status(400).json({ message: 'Role and department are required' });
    }

    const sql = 'UPDATE users SET role = ?, department = ? WHERE id = ?';
    db.query(sql, [role, department, id], (err) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      res.json({ message: 'User updated successfully' });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH - Partially update user (admin only)
app.patch('/users/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  try {
    const { id } = req.params;
    const { role, department } = req.body;

    if (!role && !department) {
      return res.status(400).json({ message: 'At least one field (role or department) is required' });
    }

    let sql = 'UPDATE users SET ';
    const values = [];

    if (role) {
      sql += 'role = ?';
      values.push(role);
    }

    if (department) {
      if (role) sql += ', ';
      sql += 'department = ?';
      values.push(department);
    }

    sql += ' WHERE id = ?';
    values.push(id);

    db.query(sql, values, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      res.json({ message: 'User partially updated successfully' });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE - Delete user (admin only)
app.delete('/users/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  try {
    const { id } = req.params;

    if (id == 1) {
      return res.status(403).json({ message: 'Cannot delete the first admin user' });
    }

    const sql = 'DELETE FROM users WHERE id = ?';
    db.query(sql, [id], (err) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      res.json({ message: 'User deleted successfully' });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
