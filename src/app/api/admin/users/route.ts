import { NextRequest, NextResponse } from "next/server";
import { createUser, getAuthUserFromRequest, getUsersCollection } from "@/lib/auth";

export async function GET(req: NextRequest) {
    const authUser = await getAuthUserFromRequest(req);
    if (!authUser || authUser.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const users = await getUsersCollection();
    const list = await users
        .find({}, { projection: { _id: 0, userId: 1, role: 1, createdAt: 1 } })
        .toArray();
    return NextResponse.json({ users: list });
}

export async function POST(req: NextRequest) {
    const authUser = await getAuthUserFromRequest(req);
    if (!authUser || authUser.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    try {
        const body = (await req.json()) as { userId?: string; password?: string; role?: "admin" | "user" };
        const userId = (body.userId || "").trim();
        const password = (body.password || "").trim();
        const role = body.role === "admin" ? "admin" : "user";
        if (!userId || !password) {
            return NextResponse.json({ error: "userId and password are required" }, { status: 400 });
        }
        const user = await createUser({ userId, password, role });
        return NextResponse.json({ user });
    } catch (error) {
        const err = error as Error;
        return NextResponse.json({ error: err.message || "Failed to create user" }, { status: 400 });
    }
}


