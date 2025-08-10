import { getDb } from "./mongodb";
import type { ObjectId } from "mongodb";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";

export type UserRole = "admin" | "user";

export type AuthUser = {
    userId: string;
    role: UserRole;
};

type DbUser = {
    _id?: ObjectId;
    userId: string;
    passwordHash: string;
    role: UserRole;
    createdAt: Date;
};

const USERS_COLLECTION = "users" as const;
const AUTH_COOKIE_NAME = "auth-token" as const;

function getJwtSecret(): Uint8Array {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("Missing JWT_SECRET. Add it to your environment (e.g., .env.local).");
    }
    return new TextEncoder().encode(secret);
}

export async function getUsersCollection() {
    const db = await getDb();
    return db.collection<DbUser>(USERS_COLLECTION);
}

export async function hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

export async function createUser(params: { userId: string; password: string; role?: UserRole }): Promise<AuthUser> {
    const { userId, password } = params;
    const role: UserRole = params.role ?? "user";
    const users = await getUsersCollection();

    const existing = await users.findOne({ userId });
    if (existing) {
        throw new Error("User already exists");
    }

    const passwordHash = await hashPassword(password);
    const doc: DbUser = { userId, passwordHash, role, createdAt: new Date() };
    await users.insertOne(doc);
    return { userId, role };
}

export async function findUserByUserId(userId: string): Promise<DbUser | null> {
    const users = await getUsersCollection();
    return users.findOne({ userId });
}

export async function signAuthToken(user: AuthUser): Promise<string> {
    const token = await new SignJWT(user as Record<string, unknown>)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getJwtSecret());
    return token;
}

export async function verifyAuthToken(token: string): Promise<AuthUser> {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.userId as string | undefined;
    const role = payload.role as UserRole | undefined;
    if (!userId || (role !== "admin" && role !== "user")) {
        throw new Error("Invalid token payload");
    }
    return { userId, role };
}

export function getAuthCookieName(): string {
    return AUTH_COOKIE_NAME;
}

export async function getAuthUserFromRequest(req: NextRequest): Promise<AuthUser | null> {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    try {
        return await verifyAuthToken(token);
    } catch {
        return null;
    }
}

export async function seedAdminIfNeeded(): Promise<void> {
    const users = await getUsersCollection();
    const count = await users.countDocuments();
    if (count > 0) return;

    const adminUserId = process.env.ADMIN_USER_ID;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminUserId || !adminPassword) return;

    const passwordHash = await hashPassword(adminPassword);
    await users.insertOne({
        userId: adminUserId,
        passwordHash,
        role: "admin",
        createdAt: new Date(),
    });
}

export function getCookieOptions() {
    const isProd = process.env.NODE_ENV === "production";
    return {
        httpOnly: true as const,
        secure: isProd,
        sameSite: "lax" as const,
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
    };
}


