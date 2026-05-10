import pool from './config/db.js';
import bcrypt from 'bcryptjs';

const createUser = async () => {
  const name = "khan alqama";
  const email = "alkamakhan8980@gmail.com";
  const password = "aalq1432";
  const phoneNumber = "8999811585";
  const role = "DOCTOR";

  try {
    console.log('Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('Inserting user into database...');
    const [result] = await pool.query(
      'INSERT INTO users (name, email, phone_number, password, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, phoneNumber, hashedPassword, role]
    );

    console.log(`✔ User created successfully with ID: ${result.insertId}`);
    process.exit(0);
  } catch (error) {
    console.error('Error creating user:', error);
    process.exit(1);
  }
};

createUser();
