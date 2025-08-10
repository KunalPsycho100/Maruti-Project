import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAuthToken, getAuthCookieName } from "@/lib/token";

const PUBLIC_PATHS = [
    "/login",
    "/favicon.ico",
];

function isAssetPath(pathname: string): boolean {
    return (
        pathname.startsWith("/_next/") ||
        pathname.startsWith("/public/") ||
        pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|css|js|txt|woff2?)$/) !== null
    );
}

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Allow API routes to handle their own auth
    if (pathname.startsWith("/api/")) {
        return NextResponse.next();
    }

    // Public paths and static assets
    if (PUBLIC_PATHS.includes(pathname) || isAssetPath(pathname)) {
        return NextResponse.next();
    }

    const token = req.cookies.get(getAuthCookieName())?.value;
    const isLoggedIn = !!token;
    let role: "admin" | "user" | null = null;
    if (token) {
        try {
            const user = await verifyAuthToken(token);
            role = user.role;
        } catch {
            // invalid token -> treat as logged out
        }
    }

    // Require auth for all other pages
    if (!isLoggedIn || !role) {
        const url = req.nextUrl.clone();
        url.pathname = "/login";
        url.searchParams.set("next", pathname);
        return NextResponse.redirect(url);
    }

    // Admin-only paths
    if (pathname.startsWith("/kunal-maruti") && role !== "admin") {
        const url = req.nextUrl.clone();
        url.pathname = "/";
        return NextResponse.redirect(url);
    }

    // Logged-in users visiting /login -> redirect home
    if (pathname === "/login") {
        const url = req.nextUrl.clone();
        url.pathname = "/";
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!_next|.*\\..*).*)", // run on all paths except _next and files with extensions, API handled above
    ],
};


