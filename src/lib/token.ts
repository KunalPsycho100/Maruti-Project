import { jwtVerify } from "jose";

export type UserRole = "admin" | "user";
export type AuthUser = { userId: string; role: UserRole };

const AUTH_COOKIE_NAME = "auth-token" as const;

function getJwtSecret(): Uint8Array {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("Missing JWT_SECRET. Add it to your environment (e.g., .env.local).");
    return new TextEncoder().encode(secret);
}

export async function verifyAuthToken(token: string): Promise<AuthUser> {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.userId as string | undefined;
    const role = payload.role as UserRole | undefined;
    if (!userId || (role !== "admin" && role !== "user")) throw new Error("Invalid token payload");
    return { userId, role };
}

export function getAuthCookieName(): string {
    return AUTH_COOKIE_NAME;
}


