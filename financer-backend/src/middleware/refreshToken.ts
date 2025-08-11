import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const REFRESH_THRESHOLD_SECONDS = 15 * 60; // 15 minutes

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing in environment variables');
}

interface CustomJwtPayload extends JwtPayload {
  userId: number;
  role: string;
  companyId?: number | null;
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 60 * 60 * 1000 // 1 hour
};

export const refreshToken = (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies?.token;
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { ignoreExpiration: true }) as CustomJwtPayload & { exp?: number };

    // If token has exp and is close to expiry, refresh it
    if (decoded.exp) {
      const now = Math.floor(Date.now() / 1000);
      const timeLeft = decoded.exp - now;

      if (timeLeft < REFRESH_THRESHOLD_SECONDS) {
        const newToken = jwt.sign(
          {
            userId: decoded.userId,
            role: decoded.role,
            companyId: decoded.companyId
          },
          JWT_SECRET,
          { expiresIn: JWT_EXPIRES_IN } as SignOptions
        );
        res.cookie('token', newToken, cookieOptions);
      }
    }
  } catch (err) {
    // If token is invalid, do nothing — authentication middleware will handle it
  }

  next();
};
