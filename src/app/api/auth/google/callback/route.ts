import { signJwt, verifyGoogleIdToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest): Promise<NextResponse> {
    const code = req.nextUrl.searchParams.get("code");

    if (!code) {
        return new NextResponse(
            JSON.stringify({ message: "Missing authorization code" }),
            {
                status: 400,
            },
        );
    }

    try {
        // 1. Exchange code for tokens
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                code,
                grant_type: "authorization_code",
                redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/google/callback`,
            }),
        });

        const tokenJson = await tokenRes.json();
        const { id_token, access_token, refresh_token } = tokenJson;

        if (!id_token) {
            return new NextResponse(JSON.stringify({ message: "Missing ID token" }), {
                status: 400,
            });
        }

        // 2. Decode the ID token (it's a JWT signed by Google)
        const decoded = await verifyGoogleIdToken(id_token);

        if (!decoded) {
            return new NextResponse(JSON.stringify({ message: "Invalid ID token" }), {
                status: 400,
            });
        }

        // alt: fetch profile using access token if you prefer
        // const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        //   headers: { Authorization: `Bearer ${access_token}` },
        // });
        // const profile = await profileRes.json();

        const googleId = decoded.sub;
        const email = decoded.email;
        // const name = decoded.name || "";
        // const picture = decoded.picture || "";

        // 3. Find or create user in DB
        let account = await prisma.account.findUnique({
            where: {
                provider_providerUserId: {
                    provider: "google",
                    providerUserId: googleId,
                },
            },
            include: { user: true },
        });

        if (!account) {
            // Upsert user by email (so Google signup works if they already registered with email)
            const user = await prisma.user.upsert({
                where: {
                    email,
                },
                update: {},
                create: {
                    email: "l",
                },
            });

            account = await prisma.account.create({
                data: {
                    provider: "google",
                    providerUserId: googleId,
                    accessToken: access_token,
                    refreshToken: refresh_token,
                    userId: user.id,
                },
                include: { user: true },
            });
        }

        const user = account.user;

        // 4. Issue your own app JWT
        const appJwt = signJwt(user.id);

        // 5. Set JWT as HttpOnly cookie
        const res = NextResponse.redirect(new URL("/", req.url), {
            headers: {
                "Set-Cookie": `token=${appJwt}; Path=/; HttpOnly; SameSite=Strict; ${process.env.NODE_ENV === "production" ? "Secure" : ""
                    }`,
            },
        });
        return res;
    } catch (err) {
        console.error("Google OAuth callback error:", err);
        return new NextResponse(
            JSON.stringify({ message: "Google OAuth callback error" }),
            { status: 500 },
        );
    }
}
