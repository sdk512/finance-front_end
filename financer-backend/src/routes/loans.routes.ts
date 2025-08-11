import { Router } from 'express';
import pool from '../db';
import { authenticateToken } from '../middleware/authenticateToken';

const router = Router();

// Get loans for a company
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.user!;
    const { rows } = await pool.query(
      `SELECT loans.* FROM loans
       JOIN customers ON loans.customer_id = customers.id
       WHERE customers.company_id = $1
       ORDER BY loans.id ASC`,
      [companyId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create loan
router.post('/', authenticateToken, async (req, res) => {
  const { customer_id, loan_amount, interest_amount, daily_repayment_amount, number_of_days, start_date, end_date } = req.body;

  if (!customer_id || !loan_amount) return res.status(400).json({ message: 'customer_id and loan_amount required' });

  try {
    const { rows } = await pool.query(
      `INSERT INTO loans (customer_id, loan_amount, interest_amount, daily_repayment_amount, number_of_days, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [customer_id, loan_amount, interest_amount, daily_repayment_amount, number_of_days, start_date, end_date]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
