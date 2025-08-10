import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_DATA, Data, getAppData, setAppData } from "@/lib/data";
import { getAuthUserFromRequest } from "@/lib/auth";

let memoryStorage: Data | null = null;

export async function GET(req: NextRequest) {
    const user = await getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const data = await getAppData();
        memoryStorage = data;
        return NextResponse.json(data);
    } catch {
        // If DB is unavailable, serve last known in-memory state or default
        const fallback = memoryStorage ?? DEFAULT_DATA;
        return NextResponse.json(fallback);
    }
}

export async function PUT(req: NextRequest) {
    const user = await getAuthUserFromRequest(req);
    if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    try {
        const body = (await req.json()) as Data;
        if (typeof body !== "object" || body === null || !("mainPage" in body)) {
            return NextResponse.json({ error: "Invalid data shape" }, { status: 400 });
        }

        try {
            await setAppData(body);
            memoryStorage = body;
            return NextResponse.json({ ok: true, message: "Data saved to MongoDB successfully." });
        } catch {
            // Fallback to memory cache if DB write fails so the admin can continue in-session
            memoryStorage = body;
            return NextResponse.json({
                ok: true,
                message: "Database not reachable. Changes are stored in memory for this session only.",
            });
        }
    } catch (error) {
        const err = error as Error;
        return NextResponse.json({ error: `Failed to save data: ${err.message}` }, { status: 500 });
    }
}
