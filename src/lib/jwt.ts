import { SignJWT, createRemoteJWKSet, jwtVerify } from "jose";
import { prisma } from "./prisma";

export async function signJwt(userId: string) {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    const token = await new SignJWT({ sub: userId })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(secret);

    try {
        await prisma.session.create({
            data: {
                userId: userId,
                jwt: token,
                expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            },
        });
    } catch (err) {
        console.error(err);
    }

    return token;
}

export async function verifyJwt(token: string) {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    try {
        const { payload } = await jwtVerify(token, secret);
        return payload; // { sub, email, iat, exp }
    } catch {
        return null;
    }
}

const JWKS = createRemoteJWKSet(
    new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

interface GoogleJWT {
    iss: string;
    exp: number;
    email: string;
    sub: string;
    name: string;
    picture: string;
}

export async function verifyGoogleIdToken(
    idToken: string,
): Promise<GoogleJWT | null> {
    try {
        const { payload } = await jwtVerify<GoogleJWT>(idToken, JWKS, {
            issuer: "https://accounts.google.com",
            audience: process.env.GOOGLE_CLIENT_ID, // must match your OAuth client ID
        });

        return payload;
    } catch (err) {
        console.error("Invalid Google ID token:", err);
        return null;
    }
}
