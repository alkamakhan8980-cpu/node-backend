import pool from './config/db.js';

const initDb = async () => {
  try {
    console.log('Initializing database tables...');

    // Users Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone_number VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'DOCTOR',
        last_login DATETIME,
        last_logout DATETIME
      )
    `);
    console.log('✔ Users table created or already exists.');

    // Tokens Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tokens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        token TEXT NOT NULL,
        is_logged_out BOOLEAN DEFAULT FALSE,
        user_id INT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✔ Tokens table created or already exists.');

    // Appointments Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        age INT,
        gender VARCHAR(50),
        contact VARCHAR(50),
        email VARCHAR(255),
        address TEXT,
        disease VARCHAR(255),
        appointment_date DATE,
        appointment_time TIME,
        scheduled_date DATE,
        scheduled_time TIME,
        status VARCHAR(50) DEFAULT 'PENDING',
        visit_status VARCHAR(50) DEFAULT 'PENDING'
      )
    `);
    console.log('✔ Appointments table created or already exists.');

    // IPD Records Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ipd_records (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_name VARCHAR(255) NOT NULL,
        age INT,
        gender VARCHAR(50),
        disease VARCHAR(255),
        ward_bed_no VARCHAR(50),
        address TEXT,
        email VARCHAR(255),
        contact VARCHAR(50),
        status VARCHAR(50) DEFAULT 'ADMITTED',
        admission_date DATETIME,
        discharge_date DATETIME,
        total_bill DECIMAL(10, 2)
      )
    `);
    console.log('✔ IPD Records table created or already exists.');

    // Lab Records Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS lab_records (
        id INT AUTO_INCREMENT PRIMARY KEY,
        test VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        address TEXT,
        contact VARCHAR(50),
        gender VARCHAR(50),
        age INT,
        date DATE,
        report_status VARCHAR(50) DEFAULT 'PENDING'
      )
    `);
    console.log('✔ Lab Records table created or already exists.');

    // Activity Logs Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        action VARCHAR(255),
        details TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✔ Activity Logs table created or already exists.');

    console.log('Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

initDb();
