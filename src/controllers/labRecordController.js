import pool from '../config/db.js';

export const getAllLabRecords = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM lab_records');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createLabRecord = async (req, res) => {
  const { test, name, address, contact, gender, age, date, reportStatus } = req.body;
  const finalReportStatus = reportStatus || 'PENDING';

  try {
    const [result] = await pool.query(
      'INSERT INTO lab_records (test, name, address, contact, gender, age, date, report_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [test, name, address, contact, gender, age, date, finalReportStatus]
    );

    const [newRecord] = await pool.query('SELECT * FROM lab_records WHERE id = ?', [result.insertId]);
    res.status(201).json(newRecord[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateLabRecord = async (req, res) => {
  const { id } = req.params;
  const { test, name, address, contact, gender, age, date, reportStatus } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM lab_records WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Lab record not found' });
    }

    await pool.query(
      'UPDATE lab_records SET test = ?, name = ?, address = ?, contact = ?, gender = ?, age = ?, date = ?, report_status = ? WHERE id = ?',
      [test, name, address, contact, gender, age, date, reportStatus, id]
    );

    const [updatedRecord] = await pool.query('SELECT * FROM lab_records WHERE id = ?', [id]);
    res.json(updatedRecord[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteLabRecord = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query('SELECT * FROM lab_records WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Lab record not found' });
    }

    await pool.query('DELETE FROM lab_records WHERE id = ?', [id]);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
