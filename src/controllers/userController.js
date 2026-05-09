import pool from '../config/db.js';

export const getAllUsers = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, phone_number, role, last_login, last_logout FROM users');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
