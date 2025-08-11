import { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        role: string;
        companyId?: number | null;
      } & JwtPayload;
    }
  }
}
