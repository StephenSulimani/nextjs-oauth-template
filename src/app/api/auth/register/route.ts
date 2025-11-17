"use server";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signJwt } from "@/lib/jwt";

export async function GET() {
    return new Response(JSON.stringify({ message: "Hello" }), { status: 200 });
}

export async function POST(req: Request) {
    const { email, password } = await req.json();

    if (!email || !password) {
        return new Response(
            JSON.stringify({ error: "Email and password are required" }),
            { status: 400 },
        );
    }

    const existing = await prisma.user.findFirst({
        where: {
            email: {
                equals: email,
                mode: "insensitive",
            },
        },
    });

    if (existing) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            email,
            passwordHash,
        },
    });

    const token = await signJwt(user.id);

    return new Response(
        JSON.stringify({ message: "User registered successfully" }),
        {
            status: 201,
            headers: {
                "Set-Cookie": `token=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=3600${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
            },
        },
    );
}
