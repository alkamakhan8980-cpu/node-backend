# Sai Hospital Backend (Node.js)

This is a Node.js port of the Spring Boot Java backend for Sai Hospital.

## Features
- Express.js framework
- MySQL database with `mysql2/promise`
- JWT Authentication
- OTP verification via Nodemailer
- Protected routes matching the original security config

## Setup

1. **Install Dependencies**:
   ```bash
   cd node-backend
   npm install
   ```

2. **Environment Variables**:
   Check the `.env` file in the root of the project and update the database credentials and email settings if necessary.

3. **Database**:
   Ensure your MySQL database is running and has the schema created as per `database_setup.sql`.

4. **Run the Server**:
   - For production: `npm start`
   - For development (with reload): `npm run dev`

## API Endpoints
- `/api/auth` - Authentication (Login, Signup, OTP, etc.)
- `/api/appointments` - Appointments (Protected except for creation)
- `/api/users` - Users/Staff (Protected)
- `/api/lab-records` - Lab Records (Protected)
- `/api/ipd` - IPD Records (Protected)
- `/api/activity-logs` - Activity Logs (Protected)
