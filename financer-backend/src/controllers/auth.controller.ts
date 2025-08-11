import { Request, Response } from 'express';
import pool from '../db';
import { hashPassword, comparePasswords } from '../utils/hash';
import jwt, { SignOptions } from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing in environment variables');
}

interface JwtPayload {
  userId: number;
  role: string;
  companyId?: number | null;
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // secure cookies in production
  sameSite: 'strict' as const,
  maxAge: 60 * 60 * 1000 // 1 hour in ms
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, company_id, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const password_hash = await hashPassword(password);
    const userRole = role || 'user';

    const { rows } = await pool.query(
      `INSERT INTO users (company_id, name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, company_id, name, email, role, created_at`,
      [company_id || null, name, email, password_hash, userRole]
    );

    const user = rows[0];
    const payload: JwtPayload = { userId: user.id, role: user.role, companyId: user.company_id };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as SignOptions);

    // set cookie
    res.cookie('token', token, cookieOptions);

    return res.status(201).json({ user, message: 'Registration successful' });
  } catch (err: any) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Database constraint error', detail: err.detail });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const { rows } = await pool.query(
      'SELECT id, company_id, name, email, password_hash, role FROM users WHERE email = $1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    const match = await comparePasswords(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const payload: JwtPayload = { userId: user.id, role: user.role, companyId: user.company_id };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as SignOptions);

    // remove password before sending
    delete (user as any).password_hash;

    // set cookie
    res.cookie('token', token, cookieOptions);

    return res.json({ user, message: 'Login successful' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const me = (req: Request, res: Response) => {
  return res.json({ user: req.user });
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });
  return res.json({ message: 'Logged out successfully' });
};

