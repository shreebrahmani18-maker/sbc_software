import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type SessionClaims = {
  userId: number;
  companyId: number;
  yearId: number;
  yearFromDate: string;
  yearToDate: string;
  financialYear: string;
};

declare global {
  namespace Express {
    interface Request {
      session?: SessionClaims;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  try {
    const token = header.slice("Bearer ".length);
    req.session = jwt.verify(token, process.env.JWT_SECRET!) as SessionClaims;
    next();
  } catch {
    res.status(401).json({ message: "Session expired, please login again" });
  }
}
