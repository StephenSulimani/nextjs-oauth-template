"use client";
import { useState } from "react";
import { FaGithub, FaGoogle, FaLinkedin } from "react-icons/fa6";

export default function AuthPage() {
    const [mode, setMode] = useState<"login" | "register">("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(`/api/auth/${mode}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                window.location.href = "/"; // redirect after success
            } else {
                const data = await res.json();
                setError(data.error || "Something went wrong");
            }
        } catch {
            setError("Request failed");
        } finally {
            setLoading(false);
        }
    }

    function handleOAuth(provider: string) {
        window.location.href = `/api/auth/${provider}/start`;
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-6">
                <h2 className="text-2xl font-bold mb-4 text-center">
                    {mode === "login" ? "Login" : "Register"}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Email"
                        className="w-full border rounded-md px-3 py-2"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full border rounded-md px-3 py-2"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
                    >
                        {loading ? "Loading..." : mode === "login" ? "Login" : "Register"}
                    </button>
                </form>

                <div className="mt-4 text-center">
                    {mode === "login" ? (
                        <p>
                            Don’t have an account?{" "}
                            <button
                                onClick={() => setMode("register")}
                                className="text-blue-600 hover:underline"
                            >
                                Register
                            </button>
                        </p>
                    ) : (
                        <p>
                            Already have an account?{" "}
                            <button
                                onClick={() => setMode("login")}
                                className="text-blue-600 hover:underline"
                            >
                                Login
                            </button>
                        </p>
                    )}
                </div>

                <hr className="my-6" />

                <div className="space-y-2">
                    <button
                        onClick={() => handleOAuth("google")}
                        className="w-full border py-2 rounded-md hover:bg-gray-50 flex items-center justify-center space-x-2"
                    >
                        <FaGoogle size={17} />
                        <span>Continue with Google</span>
                    </button>
                    <button
                        onClick={() => handleOAuth("github")}
                        className="w-full border py-2 rounded-md hover:bg-gray-50 flex items-center justify-center space-x-2"
                    >
                        <FaGithub size={17} />
                        <span>Continue with GitHub</span>
                    </button>
                    <button
                        onClick={() => handleOAuth("linkedin")}
                        className="w-full border py-2 rounded-md hover:bg-gray-50 flex items-center justify-center space-x-2"
                    >
                        <FaLinkedin size={17} />
                        <span>Continue with LinkedIn</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
