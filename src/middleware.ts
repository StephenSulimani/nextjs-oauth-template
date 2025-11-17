import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "./lib/jwt";

export async function middleware(req: NextRequest) {
    const token = req.cookies.get("token");
    let loggedIn = false;

    if (token) {
        try {
            await verifyJwt(token.value);
            loggedIn = true;
        } catch { }
    }

    const PUBLIC_PAGES = ["/"];

    // Case 1: User is not logged in and attempts to access a public page
    if (!loggedIn && PUBLIC_PAGES.includes(req.nextUrl.pathname)) {
        return NextResponse.next();
    }

    // Case 2: user is not logged in and attempts to access a protected page
    if (
        !loggedIn &&
        req.nextUrl.pathname !== "/auth" &&
        !PUBLIC_PAGES.includes(req.nextUrl.pathname)
    ) {
        return NextResponse.redirect(new URL("/auth", req.url));
    }

    // Case 3: User is logged in and attempts to access an auth page
    if (loggedIn && req.nextUrl.pathname === "/auth") {
        return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/auth"],
};

export const runtime = "nodejs"; // 'nodejs' (default) | 'edge'
