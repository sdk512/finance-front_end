import { Router } from 'express';
import pool from '../db';
import { authenticateToken } from '../middleware/authenticateToken';

const router = Router();

// Get payments for a company
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.user!;
    const { rows } = await pool.query(
      `SELECT payments.* FROM payments
       JOIN loans ON payments.loan_id = loans.id
       JOIN customers ON loans.customer_id = customers.id
       WHERE customers.company_id = $1
       ORDER BY payments.id ASC`,
      [companyId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create payment
router.post('/', authenticateToken, async (req, res) => {
  const { loan_id, payment_date, amount_paid, payment_status, is_full_payment } = req.body;

  if (!loan_id || !amount_paid) return res.status(400).json({ message: 'loan_id and amount_paid required' });

  try {
    const { userId } = req.user!;
    const { rows } = await pool.query(
      `INSERT INTO payments (loan_id, payment_date, amount_paid, paid_by_user_id, payment_status, is_full_payment)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [loan_id, payment_date, amount_paid, userId, payment_status || 'paid', is_full_payment || false]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
