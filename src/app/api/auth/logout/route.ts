export async function GET() {
    return new Response(JSON.stringify({ message: "Successfully logged out" }), {
        status: 200,
        headers: {
            "Set-Cookie": "token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
        },
    });
}
