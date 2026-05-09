import pool from '../config/db.js';

export const logActivity = async (user, action, details) => {
  try {
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, details, timestamp) VALUES (?, ?, ?, NOW())',
      [user.id, action, details]
    );
    console.log(`Activity logged: ${action} for user ${user.id}`);
  } catch (error) {
    console.error('Failed to log activity:', error.message);
  }
};
