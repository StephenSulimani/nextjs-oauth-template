import { verifyJwt } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
    const token = req.cookies.get("token");

    if (!token) {
        return new Response(JSON.stringify({ message: "Unauthorized" }), {
            status: 401,
        });
    }

    const payload = await verifyJwt(token.value);

    if (!payload || !payload.sub) {
        return new Response(JSON.stringify({ message: "Unauthorized" }), {
            status: 401,
        });
    }

    const user = await prisma.user.findFirst({
        where: {
            id: payload.sub,
        },
    });

    if (!user) {
        return new Response(JSON.stringify({ message: "Unauthorized" }), {
            status: 401,
        });
    }

    return new Response(
        JSON.stringify({
            id: user.id,
            email: user.email,
        }),
        { status: 200 },
    );
}
