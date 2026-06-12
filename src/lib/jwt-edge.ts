import { jwtVerify } from "jose";
import type { JwtPayload } from "@/lib/jwt";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export type { JwtPayload };

export async function verifyTokenEdge(
  token: string
): Promise<JwtPayload | null> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}
