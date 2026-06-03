"use client";
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react";
import { useAuth } from "@/hooks/useContext";
interface FormData {
    password: string;
    email: string;
}
export default function Login() {
    const { userDetails, setUserDetails } = useAuth();
    const [LoginUser, setLoginUser] = useState<FormData>({
        password: "",
        email: "",

    });

    function handleOnChange(target: HTMLInputElement) {
        console.log(target.value);
        setLoginUser(
            (prev) => ({
                ...prev,
                [target.id]: target.value,
            })
        )
    }
    async function handleOnSubmit() {
        console.log(LoginUser);
        const response = await fetch("/login",
            {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(LoginUser),
            })
        const responsefromDb = await response.json();
        if (responsefromDb.success) {
            setUserDetails(responsefromDb.checkedUser);
            console.log(responsefromDb.checkedUser);
        }
        setLoginUser({
            password: "",
            email: "",
        })
    }
    return (
        <section className="min-h-screen flex items-center justify-center px-6 py-20">
            {/* Unified split card */}
            <div className="flex flex-col md:flex-row w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl shadow-blue-500/20 border border-white/10">

                {/* Left panel - illustration */}
                <div className="flex-1 relative bg-linear-to-br from-blue-600 via-blue-700 to-indigo-900 flex flex-col items-center justify-center p-10 min-h-72">
                    <Image
                        src="/login.png"
                        alt="login illustration"
                        height={320}
                        width={320}
                        className="object-contain z-10"
                    />
                    <div className="absolute bottom-6 text-white/40 text-xs tracking-widest z-10">
                        COMFY
                    </div>
                </div>

                {/* Right panel - form */}
                <div className="flex-1 bg-[#0f0f14] flex flex-col justify-center px-10 py-12">
                    <p className="text-gray-400 text-sm mb-1">Hello!</p>
                    <h2 className="text-2xl font-bold text-white mb-1">
                        <span className="text-blue-400">Login</span> Your Account
                    </h2>
                    <p className="text-gray-500 text-sm mb-8">Enter your email below to get started</p>

                    <div className="flex flex-col gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="text-gray-400 text-sm">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                onChange={(e) => { handleOnChange(e.target) }}
                                placeholder="m@example.com"
                                required
                                className="bg-white/5 border-0 border-b border-blue-500/50 rounded-none focus:border-blue-400 text-white placeholder:text-gray-600 px-0"
                            />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password" className="text-gray-400 text-sm">Password</Label>
                                <a href="#" className="text-xs text-blue-400 hover:underline underline-offset-4">
                                    Forgot Password?
                                </a>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                onChange={(e) => { handleOnChange(e.target) }}
                                required
                                className="bg-white/5 border-0 border-b border-blue-500/50 rounded-none focus:border-blue-400 text-white px-0"
                            />
                        </div>

                        <Button
                            type="button"
                            onClick={handleOnSubmit}
                            className="w-full mt-2 bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-5 rounded-xl border-0"
                        >
                            Login
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            className="w-full border-white/10 text-gray-300 hover:bg-white/5 rounded-xl py-5"
                        >
                            Login with Google
                        </Button>
                        <p className="text-center text-sm text-gray-500">
                            Don&apos;t have an account?{" "}
                            <a href="/signup" className="text-blue-400 hover:underline underline-offset-4">
                                Create Account
                            </a>
                        </p>
                    </div>
                </div>

            </div>
        </section>
    );
}