"use client";
import { useRouter } from "next/navigation";
import React from "react";
import { FaGithub, FaGoogle, FaLinkedin } from "react-icons/fa6";

async function loginUser(email: string, password: string): Promise<Response> {
    const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
    });
    return response;
}

export default function Login() {
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [message, setMessage] = React.useState("");
    const router = useRouter();
    return (
        <div>
            <center>
                <h1>Login</h1>
            </center>
            <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    const response = await loginUser(email, password);
                    if (response.status === 200) {
                        // Redirect to ?redirect=...
                        const url = new URL(window.location.href);
                        const redirect = url.searchParams.get("redirect");
                        if (redirect) {
                            router.push(redirect);
                        } else {
                            router.push("/");
                        }
                    }
                    const data = await response.json();
                    setMessage(JSON.stringify(data));
                }}
            >
                <div className="grid grid-cols-2 justify-center gap-1 p-5">
                    <label>Email</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        className="border border-green-800"
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                    />
                    <label>Password</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        className="border border-green-800"
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                    />
                </div>
                <div className="grid grid-cols-3 my-5 gap-0">
                    <div className="flex justify-center mx-0.5">
                        <FaGithub size={30} className="hover:text-gray-500" />
                    </div>
                    <div className="flex justify-center mx-0.5">
                        <FaGoogle size={30} className="hover:text-gray-500" />
                    </div>
                    <div className="flex justify-center mx-0.5">
                        <FaLinkedin size={30} className="hover:text-gray-500" />
                    </div>
                </div>
                <center>
                    <input
                        type="submit"
                        className="border bg-gray-800 my-3 p-2 text-white rounded-2xl hover:bg-gray-600"
                        value="Login"
                    />
                    <p className="my-3 text-red-500">{message}</p>
                </center>
            </form>
        </div>
    );
}
