import { NextRequest, NextResponse } from "next/server";
import {
    seedAdminIfNeeded,
    findUserByUserId,
    verifyPassword,
    signAuthToken,
    getCookieOptions,
    getAuthCookieName,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        await seedAdminIfNeeded();

        const body = (await req.json()) as { userId?: string; password?: string };
        const userId = (body.userId || "").trim();
        const password = body.password || "";
        if (!userId || !password) {
            return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
        }

        const dbUser = await findUserByUserId(userId);
        if (!dbUser) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }
        const ok = await verifyPassword(password, dbUser.passwordHash);
        if (!ok) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        const token = await signAuthToken({ userId: dbUser.userId, role: dbUser.role });
        const res = NextResponse.json({ user: { userId: dbUser.userId, role: dbUser.role } }, { status: 200 });
        res.cookies.set(getAuthCookieName(), token, getCookieOptions());
        return res;
    } catch (error) {
        const err = error as Error;
        return NextResponse.json({ error: err.message || "Login failed" }, { status: 500 });
    }
}


