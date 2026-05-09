import pool from '../config/db.js';
import * as otpService from '../services/otpService.js';

const mapAppointment = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    age: row.age,
    gender: row.gender,
    contact: row.contact,
    email: row.email,
    address: row.address,
    disease: row.disease,
    appointmentDate: row.appointment_date,
    appointmentTime: row.appointment_time,
    scheduledDate: row.scheduled_date,
    scheduledTime: row.scheduled_time,
    status: row.status,
    visitStatus: row.visit_status
  };
};

export const getAllAppointments = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM appointments');
    res.json(rows.map(mapAppointment));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAppointment = async (req, res) => {
  const {
    fullName, age, gender, contact, email, address, disease,
    appointmentDate, appointmentTime, status, visitStatus
  } = req.body;

  const finalStatus = status || 'PENDING';
  const finalVisitStatus = visitStatus || 'PENDING';

  try {
    const [result] = await pool.query(
      `INSERT INTO appointments 
      (full_name, age, gender, contact, email, address, disease, appointment_date, appointment_time, status, visit_status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [fullName, age, gender, contact, email, address, disease, appointmentDate, appointmentTime, finalStatus, finalVisitStatus]
    );

    const savedId = result.insertId;

    // Send "Appointment Request Received" email
    const subject = "Appointment Request Received";
    const message = `Your appointment request has been successfully received and is currently under review by the hospital.\n` +
                     `You will be notified once your appointment is approved or rejected. Please wait for confirmation.`;
    
    await otpService.sendNotification(email, subject, message);

    const [newAppointment] = await pool.query('SELECT * FROM appointments WHERE id = ?', [savedId]);
    res.status(201).json(mapAppointment(newAppointment[0]));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAppointment = async (req, res) => {
  const { id } = req.params;
  const details = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const existing = rows[0];

    // Prepare update fields
    const updates = [];
    const values = [];

    if (details.fullName !== undefined) { updates.push('full_name = ?'); values.push(details.fullName); }
    if (details.age !== undefined) { updates.push('age = ?'); values.push(details.age); }
    if (details.gender !== undefined) { updates.push('gender = ?'); values.push(details.gender); }
    if (details.contact !== undefined) { updates.push('contact = ?'); values.push(details.contact); }
    if (details.email !== undefined) { updates.push('email = ?'); values.push(details.email); }
    if (details.address !== undefined) { updates.push('address = ?'); values.push(details.address); }
    if (details.disease !== undefined) { updates.push('disease = ?'); values.push(details.disease); }
    if (details.appointmentDate !== undefined) { updates.push('appointment_date = ?'); values.push(details.appointmentDate); }
    if (details.appointmentTime !== undefined) { updates.push('appointment_time = ?'); values.push(details.appointmentTime); }
    if (details.scheduledDate !== undefined) { updates.push('scheduled_date = ?'); values.push(details.scheduledDate); }
    if (details.scheduledTime !== undefined) { updates.push('scheduled_time = ?'); values.push(details.scheduledTime); }
    if (details.status !== undefined) { updates.push('status = ?'); values.push(details.status); }
    if (details.visitStatus !== undefined) { updates.push('visit_status = ?'); values.push(details.visitStatus); }

    if (updates.length === 0) {
      return res.json(existing);
    }

    values.push(id);
    await pool.query(`UPDATE appointments SET ${updates.join(', ')} WHERE id = ?`, values);

    const oldStatus = existing.status;
    const newStatus = details.status;

    // Trigger Notifications if status changed to APPROVED or REJECTED
    if (newStatus && newStatus.toUpperCase() !== oldStatus.toUpperCase()) {
      let subject;
      let message;

      if (newStatus.toUpperCase() === 'APPROVED') {
        subject = "Appointment Confirmation - Sai Hospital";
        const schedDate = details.scheduledDate || existing.scheduled_date || "TBD";
        const schedTime = details.scheduledTime || existing.scheduled_time || "TBD";
        
        message = `Dear ${details.fullName || existing.full_name},\n\n` +
                  `We are pleased to inform you that your appointment request has been APPROVED.\n\n` +
                  `Scheduled Details:\n` +
                  `Date: ${schedDate}\n` +
                  `Time: ${schedTime}\n\n` +
                  `Please visit the hospital on the scheduled date and time mentioned above.\n` +
                  `If you have any questions or need to reschedule, please contact us at your earliest convenience.\n\n` +
                  `Thank you for choosing Sai Hospital.`;
        
        await otpService.sendNotification(details.email || existing.email, subject, message);
      } else if (newStatus.toUpperCase() === 'REJECTED') {
        subject = "Appointment Update";
        message = `We regret to inform you that your appointment request has been rejected. This may be due to schedule unavailability or other reasons.\n` +
                  `Please try booking another appointment or contact the hospital for assistance.\n` +
                  `Thank you for your understanding.`;
        
        await otpService.sendNotification(details.email || existing.email, subject, message);
        
        // Also update visitStatus to REJECTED
        await pool.query('UPDATE appointments SET visit_status = ? WHERE id = ?', ['REJECTED', id]);
      }
    }

    const [updatedRows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    res.json(mapAppointment(updatedRows[0]));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAppointment = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    await pool.query('DELETE FROM appointments WHERE id = ?', [id]);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
