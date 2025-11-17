"use server";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signJwt } from "@/lib/jwt";

export async function POST(req: Request) {
    const { email, password } = await req.json();

    if (!email || !password) {
        return new Response(
            JSON.stringify({ error: "Email and password are required" }),
            { status: 400 },
        );
    }

    const user = await prisma.user.findFirst({
        where: {
            email: {
                equals: email,
                mode: "insensitive",
            },
        },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 400 });
    }

    const matchingPassword = await bcrypt.compare(password, user.passwordHash);

    if (!matchingPassword) {
        return NextResponse.json({ error: "Invalid password" }, { status: 400 });
    }

    const token = await signJwt(user.id);

    return new Response(
        JSON.stringify({ message: "User signed in successfully" }),
        {
            status: 200,
            headers: {
                "Set-Cookie": `token=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=3600${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
            },
        },
    );
}
