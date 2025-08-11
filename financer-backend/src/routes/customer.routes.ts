import { Router } from 'express';
import pool from '../db';
import { authenticateToken } from '../middleware/authenticateToken';

const router = Router();

// Get customers for logged-in user's company
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.user!;
    const { rows } = await pool.query(
      'SELECT * FROM customers WHERE company_id = $1 ORDER BY id ASC',
      [companyId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create customer
router.post('/', authenticateToken, async (req, res) => {
  const { name, email, phone, address, guarantor_name, guarantor_phone, guarantor_address } = req.body;

  if (!name) return res.status(400).json({ message: 'Name is required' });

  try {
    const { companyId, userId } = req.user!;
    const { rows } = await pool.query(
      `INSERT INTO customers (user_id, company_id, name, email, phone, address, guarantor_name, guarantor_phone, guarantor_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [userId, companyId, name, email, phone, address, guarantor_name, guarantor_phone, guarantor_address]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
