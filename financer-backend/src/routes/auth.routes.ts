
// // import { Router } from 'express';
// // import pool from '../db';
// // import bcrypt from 'bcrypt';
// // import jwt from 'jsonwebtoken';

// // const router = Router();
// // const JWT_SECRET = 'supersecret'; // Move to .env in production

// // // Login
// // router.post('/login', async (req, res) => {
// //   try {
// //     const { email, password } = req.body;
// //     const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
// //     if (rows.length === 0) {
// //       return res.status(400).json({ error: 'Invalid credentials' });
// //     }

// //     const user = rows[0];
// //     const match = await bcrypt.compare(password, user.password_hash);
// //     if (!match) {
// //       return res.status(400).json({ error: 'Invalid credentials' });
// //     }

// //     const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
// //     res.json({ token, user });
// //   } catch (err: any) {
// //     res.status(500).json({ error: err.message });
// //   }
// // });

// // export default router;


// // src/routes/auth.routes.ts
// import { Router } from 'express';
// import pool from '../db';
// import bcrypt from 'bcrypt';
// import jwt from 'jsonwebtoken';
// import dotenv from 'dotenv';
// dotenv.config();

// const router = Router();
// const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// router.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

//     if (rows.length === 0) return res.status(400).json({ error: 'Invalid credentials' });

//     const user = rows[0];
//     const match = await bcrypt.compare(password, user.password_hash);
//     if (!match) return res.status(400).json({ error: 'Invalid credentials' });

//     const token = jwt.sign({ id: user.id, role: user.role, company_id: user.company_id }, JWT_SECRET, { expiresIn: '1d' });
//     // don't send password_hash back
//     delete user.password_hash;
//     res.json({ token, user });
//   } catch (err) {
//     if (err instanceof Error) return res.status(500).json({ error: err.message });
//     return res.status(500).json({ error: String(err) });
//   }
// });

// export default router;
// src/routes/auth.routes.ts

import { Router } from 'express';
import * as validator from 'express-validator';
import { register, login, me, logout } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const { body, validationResult } = validator;

const router = Router();

const runValidation = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.post(
  '/register',
  [
    body('name').isString().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  runValidation,
  register
);

router.post(
  '/login',
  [body('email').isEmail(), body('password').isString().notEmpty()],
  runValidation,
  login
);

router.post('/logout', authenticateToken, logout);

router.get('/me', authenticateToken, me);

export default router;
