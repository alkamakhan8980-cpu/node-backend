import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/db.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import labRecordRoutes from './routes/labRecordRoutes.js';
import ipdRoutes from './routes/ipdRoutes.js';
import activityLogRoutes from './routes/activityLogRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Test Database Connection
try {
  const connection = await pool.getConnection();
  console.log('Successfully connected to the database.');
  connection.release();
} catch (error) {
  console.error('Error connecting to the database:', error);
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lab-records', labRecordRoutes);
app.use('/api/ipd', ipdRoutes);
app.use('/api/activity-logs', activityLogRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.send('Sai Hospital Backend (Node.js) is running!');
});

// Start Server
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

export default app;
