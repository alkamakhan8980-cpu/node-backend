import pool from '../config/db.js';

const mapIpdRecord = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    patientName: row.patient_name,
    age: row.age,
    gender: row.gender,
    disease: row.disease,
    wardBedNo: row.ward_bed_no,
    address: row.address,
    email: row.email,
    contact: row.contact,
    status: row.status,
    admissionDate: row.admission_date,
    dischargeDate: row.discharge_date,
    totalBill: row.total_bill
  };
};

export const getAllIpdRecords = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM ipd_records');
    res.json(rows.map(mapIpdRecord));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const admitPatient = async (req, res) => {
  const { patientName, age, gender, disease, wardBedNo, address, email, contact } = req.body;

  try {
    const [result] = await pool.query(
      'INSERT INTO ipd_records (patient_name, age, gender, disease, ward_bed_no, address, email, contact, status, admission_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [patientName, age, gender, disease, wardBedNo, address, email, contact, 'ADMITTED']
    );

    const [newRecord] = await pool.query('SELECT * FROM ipd_records WHERE id = ?', [result.insertId]);
    res.status(201).json(mapIpdRecord(newRecord[0]));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const dischargePatient = async (req, res) => {
  const { id } = req.params;
  const { totalBill } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM ipd_records WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'IPD record not found' });
    }

    await pool.query(
      'UPDATE ipd_records SET status = ?, discharge_date = NOW(), total_bill = ? WHERE id = ?',
      ['DISCHARGED', totalBill, id]
    );

    const [updatedRecord] = await pool.query('SELECT * FROM ipd_records WHERE id = ?', [id]);
    res.json(updatedRecord[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateIpdRecord = async (req, res) => {
  const { id } = req.params;
  const { patientName, age, gender, disease, wardBedNo, address, email, contact, totalBill } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM ipd_records WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'IPD record not found' });
    }

    await pool.query(
      'UPDATE ipd_records SET patient_name = ?, age = ?, gender = ?, disease = ?, ward_bed_no = ?, address = ?, email = ?, contact = ?, total_bill = ? WHERE id = ?',
      [patientName, age, gender, disease, wardBedNo, address, email, contact, totalBill, id]
    );

    const [updatedRecord] = await pool.query('SELECT * FROM ipd_records WHERE id = ?', [id]);
    res.json(mapIpdRecord(updatedRecord[0]));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteIpdRecord = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query('SELECT * FROM ipd_records WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'IPD record not found' });
    }

    await pool.query('DELETE FROM ipd_records WHERE id = ?', [id]);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
