import pool from '../config/db.js';

export const getAllLogs = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        al.id,
        u.name AS userName,
        u.role AS userRole,
        u.email AS userEmail,
        al.action,
        al.details,
        al.timestamp
      FROM activity_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.timestamp DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
