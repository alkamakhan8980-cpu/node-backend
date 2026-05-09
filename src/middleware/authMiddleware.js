import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if token is logged out in DB
      const [tokenRows] = await pool.query('SELECT * FROM tokens WHERE token = ? AND is_logged_out = FALSE', [token]);
      
      if (tokenRows.length === 0) {
        return res.status(401).json({ message: 'Not authorized, token invalidated' });
      }

      // Get user from token
      const [userRows] = await pool.query('SELECT id, name, email, role FROM users WHERE email = ?', [decoded.email]);
      
      if (userRows.length === 0) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      req.user = userRows[0];
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};
