import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as otpService from '../services/otpService.js';
import * as activityLogService from '../services/activityLogService.js';
import dotenv from 'dotenv';

dotenv.config();

const saveTokenForUser = async (userId, token) => {
  await pool.query('INSERT INTO tokens (token, is_logged_out, user_id) VALUES (?, FALSE, ?)', [token, userId]);
};

export const login = async (req, res) => {
  const { identifier, password } = req.body;

  try {
    let user;
    if (identifier && identifier.includes('@')) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [identifier]);
      user = rows[0];
    } else {
      const [rows] = await pool.query('SELECT * FROM users WHERE phone_number = ?', [identifier]);
      user = rows[0];
    }

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (isMatch) {
        // Update last login
        await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

        // Generate JWT Token
        const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });

        // Save to database
        await saveTokenForUser(user.id, token);

        // Log Activity
        await activityLogService.logActivity(user, "LOGIN", "Staff logged in from Dashboard");

        return res.json({
          success: true,
          message: "Login successful",
          user: user.name,
          email: user.email,
          role: user.role,
          token: token
        });
      }
    }

    res.json({ success: false, message: "Invalid credentials" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const generateSignupOtp = async (req, res) => {
  const { phoneNumber, email } = req.body;

  try {
    const [emailRows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (emailRows.length > 0) {
      return res.json({ success: false, message: "Email is already registered!" });
    }

    const [phoneRows] = await pool.query('SELECT * FROM users WHERE phone_number = ?', [phoneNumber]);
    if (phoneRows.length > 0) {
      return res.json({ success: false, message: "Phone number is already registered!" });
    }

    // Send OTP to email
    await otpService.generateAndSendOtp(email);

    res.json({ success: true, message: "OTP sent to your email successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const signup = async (req, res) => {
  const { name, email, phoneNumber, password, role } = req.body;

  try {
    const [emailRows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const [phoneRows] = await pool.query('SELECT * FROM users WHERE phone_number = ?', [phoneNumber]);

    if (emailRows.length > 0 || phoneRows.length > 0) {
      return res.json({ success: false, message: "Email or Phone number is already registered!" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const finalRole = role || "DOCTOR";

    const [result] = await pool.query(
      'INSERT INTO users (name, email, phone_number, password, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, phoneNumber, hashedPassword, finalRole]
    );

    const userId = result.insertId;
    const user = { id: userId, email, role: finalRole };

    // Log Registration
    await activityLogService.logActivity(user, "REGISTRATION", "New staff registered with role: " + finalRole);

    // Generate JWT Token
    const token = jwt.sign({ email: email }, process.env.JWT_SECRET, { expiresIn: '1d' });

    // Save to database
    await saveTokenForUser(userId, token);

    res.json({
      success: true,
      message: "User registered successfully",
      token: token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];

    try {
      const [rows] = await pool.query('SELECT * FROM tokens WHERE token = ?', [token]);
      if (rows.length > 0) {
        await pool.query('UPDATE tokens SET is_logged_out = TRUE WHERE token = ?', [token]);

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [userRows] = await pool.query('SELECT * FROM users WHERE email = ?', [decoded.email]);
        
        if (userRows.length > 0) {
          const user = userRows[0];
          await pool.query('UPDATE users SET last_logout = NOW() WHERE id = ?', [user.id]);
          await activityLogService.logActivity(user, "LOGOUT", "Staff logged out");
        }

        return res.json({ success: true, message: "Logged out successfully" });
      }
    } catch (error) {
      console.error(error);
    }
  }

  res.status(400).json({ success: false, message: "Invalid or missing token" });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.json({ success: false, message: "Please provide a valid Gmail address." });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length > 0) {
      await otpService.sendPasswordResetOtp(email);
      res.json({ success: true, message: "An OTP has been sent to your registered Gmail: " + maskEmail(email) });
    } else {
      res.json({ success: false, message: "No account found with that Gmail address." });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const maskEmail = (email) => {
  const atIndex = email.indexOf("@");
  if (atIndex <= 1) return email;
  return email.substring(0, 1) + "****" + email.substring(atIndex);
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.json({ success: false, message: "Missing required fields." });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length > 0) {
      const user = rows[0];

      if (otpService.verifyOtp(email, otp)) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, user.id]);
        await otpService.sendPasswordResetSuccessEmail(email);

        return res.json({ success: true, message: "Password reset successfully! You can now log in." });
      }
    }

    res.json({ success: false, message: "Invalid or expired OTP" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteStaff = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (rows.length > 0) {
      await pool.query('DELETE FROM users WHERE id = ?', [id]);
      res.json({ success: true, message: "Staff member deleted successfully" });
    } else {
      res.status(404).json({ success: false, message: "Staff member not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
