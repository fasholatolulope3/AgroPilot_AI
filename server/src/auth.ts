import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

const jwtSecretValue = process.env.JWT_SECRET;
if (!jwtSecretValue || jwtSecretValue.length < 16) throw new Error("Set JWT_SECRET (16+ characters) in server/.env");
const jwtSecret: string = jwtSecretValue;

export type AuthUser = { id: string; role: string };
export type AuthedRequest = Request & { user: AuthUser };

export const signToken = (u: AuthUser) => jwt.sign({ id: u.id, role: u.role }, jwtSecret, { expiresIn: "7d" });

function isAuthPayload(value: string | jwt.JwtPayload): value is jwt.JwtPayload & AuthUser {
  return typeof value !== "string"
    && typeof value.id === "string"
    && typeof value.role === "string";
}

// Same check as requireAuth but returns null instead of replying, for routes that also accept signed links.
export function readUser(req: Request): AuthUser | null {
  try {
    const payload = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), jwtSecret);
    return isAuthPayload(payload) ? { id: payload.id, role: payload.role } : null;
  } catch { return null; }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    const payload = jwt.verify(token, jwtSecret);
    if (!isAuthPayload(payload)) throw new Error("Invalid authentication payload");
    (req as AuthedRequest).user = { id: payload.id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: "Please log in again." });
  }
}
