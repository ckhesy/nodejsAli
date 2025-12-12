const express = require('express');
const { pool } = require('../db');

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').toLowerCase());
}

router.get('/', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize || '10', 10)));
    const offset = (page - 1) * pageSize;

    let where = '';
    let params = [];
    if (q) {
      where = 'WHERE user_name LIKE ? OR email LIKE ?';
      params.push(`%${q}%`, `%${q}%`);
    }

    const [rows] = await pool.query(
      `SELECT id, user_name, age, email, create_time, update_time
       FROM user_info
       ${where}
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM user_info ${where}`,
      params
    );

    res.json({ data: rows, total, page, pageSize });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'ServerError' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT id, user_name, age, email, create_time, update_time
       FROM user_info WHERE id = ?`,
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'NotFound' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'ServerError' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { user_name, age, email } = req.body || {};
    if (!user_name || typeof user_name !== 'string') return res.status(400).json({ error: 'Invalid user_name' });
    const ageNum = Number(age);
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 255) return res.status(400).json({ error: 'Invalid age' });
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });

    const [result] = await pool.query(
      `INSERT INTO user_info (user_name, age, email) VALUES (?, ?, ?)`,
      [user_name.trim(), ageNum, email.trim()]
    );
    res.status(201).json({ id: result.insertId, user_name, age: ageNum, email });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'EmailAlreadyExists' });
    }
    console.error(err);
    res.status(500).json({ error: 'ServerError' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { user_name, age, email } = req.body || {};

    const fields = [];
    const params = [];
    if (user_name !== undefined) {
      if (!user_name || typeof user_name !== 'string') return res.status(400).json({ error: 'Invalid user_name' });
      fields.push('user_name = ?');
      params.push(user_name.trim());
    }
    if (age !== undefined) {
      const ageNum = Number(age);
      if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 255) return res.status(400).json({ error: 'Invalid age' });
      fields.push('age = ?');
      params.push(ageNum);
    }
    if (email !== undefined) {
      if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });
      fields.push('email = ?');
      params.push(String(email).trim());
    }
    if (!fields.length) return res.status(400).json({ error: 'NoFieldsToUpdate' });

    params.push(id);
    const [result] = await pool.query(
      `UPDATE user_info SET ${fields.join(', ')} WHERE id = ?`,
      params
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'NotFound' });
    res.json({ ok: true });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'EmailAlreadyExists' });
    }
    console.error(err);
    res.status(500).json({ error: 'ServerError' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query(`DELETE FROM user_info WHERE id = ?`, [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'NotFound' });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'ServerError' });
  }
});

module.exports = router;


