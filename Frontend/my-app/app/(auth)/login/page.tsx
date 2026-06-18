"use client";

import Button from "@/components/Button";
import Input from "@/components/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";;
import { api } from "@/lib/api";
import { useDispatch } from "react-redux";
import { LoginData } from "@/types/auth";
import { toast } from 'react-toastify';
import Cookies from "js-cookie";
import { saveToken } from "@/redux/slice/authSlice";

export default function LogIn() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const router = useRouter();
    const dispatch = useDispatch();

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        if (name === "email") setEmail(value);
        if (name === "password") setPassword(value);

        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const validate = () => {
        const newErrors: typeof errors = {};

        if (!email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^\S+@\S+\.\S+$/.test(email)) {
            newErrors.email = "Enter a valid email address";
        }

        if (!password.trim()) {
            newErrors.password = "Password is required";
        } else if (password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const onLogInHandle = async () => {

        if (!validate()) return;
        try {

            setLoading(true);
            setErrors({});

            const user = await api.post<LoginData>("auth/login", {
                email,
                password,
            });

            if (user?.success) {
                toast.success("Login successful");
                dispatch(saveToken(user.token));
                Cookies.set("token", user.token, {
                    expires: rememberMe ? 7 : undefined,
                    secure: true,
                    sameSite: "strict",
                });

                router.push("/chat");
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex items-center justify-center p-3 sm:p-5 lg:p-6 overflow-hidden relative">

            {/* Background Glow */}
            <div className="absolute top-0 left-0 w-52 sm:w-72 h-52 sm:h-72 bg-cyan-500/20 blur-3xl rounded-full animate-pulse"></div>

            <div className="absolute bottom-0 right-0 w-56 sm:w-80 h-56 sm:h-80 bg-purple-500/20 blur-3xl rounded-full animate-pulse"></div>

            <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center max-w-6xl w-full z-10">

                {/* LEFT SIDE */}
                <div className="text-white space-y-5 sm:space-y-6 animate-in slide-in-from-left duration-700 text-center lg:text-left">

                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 sm:px-4 py-2 rounded-full border border-white/10 mx-auto lg:mx-0">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-ping"></div>

                        <span className="text-xs sm:text-sm text-slate-200">
                            Chat Platform
                        </span>
                    </div>

                    {/* Heading */}
                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight">
                        Welcome to the
                        <span className="block bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                            Future Chat
                        </span>
                    </h1>

                    {/* Description */}
                    <p className="text-slate-400 text-sm sm:text-base lg:text-lg max-w-lg leading-relaxed mx-auto lg:mx-0">
                        Experience modern communication with stunning UI,
                        smooth animations, and secure authentication.
                    </p>

                    {/* Stats */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-2 sm:pt-4 justify-center lg:justify-start">

                        <div className="bg-white/10 border border-white/10 backdrop-blur-xl p-3 sm:p-4 rounded-2xl w-full sm:w-36 hover:scale-105 transition-all duration-300">

                            <div className="flex items-center justify-center sm:flex-col sm:items-center gap-2 text-center">

                                <h3 className="font-bold text-xl sm:text-2xl leading-none">
                                    24/7
                                </h3>

                                <p className="text-sm text-slate-400 leading-none">
                                    Support
                                </p>

                            </div>

                        </div>

                        <div className="bg-white/10 border border-white/10 backdrop-blur-xl p-3 sm:p-4 rounded-2xl w-full sm:w-36 hover:scale-105 transition-all duration-300">

                            <div className="flex items-center justify-center sm:flex-col sm:items-center gap-2 text-center">

                                <h3 className="font-bold text-xl sm:text-2xl leading-none">
                                    100K+
                                </h3>

                                <p className="text-sm text-slate-400 leading-none">
                                    Users
                                </p>

                            </div>

                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE LOGIN CARD */}
                <div className="relative animate-in slide-in-from-right duration-700">

                    {/* Glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl sm:rounded-3xl blur-xl opacity-30"></div>

                    {/* Card */}
                    <div className="relative bg-white/10 backdrop-blur-2xl border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl">

                        {/* Header */}
                        <div className="space-y-1 sm:space-y-2 mb-6 sm:mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold text-white">
                                Login
                            </h2>

                            <p className="text-sm sm:text-base text-slate-400">
                                Access your account instantly
                            </p>
                        </div>

                        {/* Form */}
                        <div className="space-y-4 sm:space-y-5">

                            {/* Email */}
                            <div className="space-y-2">
                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    onChange={onChange}
                                />
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <Input
                                    label="Password"
                                    name="password"
                                    type="password"
                                    onChange={onChange}
                                    placeholder="Enter your password"
                                    className="w-full bg-white/5 border border-white/10 focus:border-purple-400 outline-none rounded-xl px-4 py-3 text-white placeholder:text-slate-500 transition-all duration-300 focus:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                                />
                            </div>

                            {/* Remember + Forgot */}
                            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm flex-wrap">

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="accent-cyan-400"
                                />

                                <button
                                    type="button"
                                    className="text-cyan-400 hover:text-cyan-300 transition-colors"
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            {/* Button */}
                            <Button
                                type="submit"
                                onClick={onLogInHandle}
                                disabled={!email || !password || loading || !rememberMe}
                                className={`w-full rounded-xl py-3 sm:py-4 text-sm sm:text-base transition-all duration-300 ${!email || !password || loading || !rememberMe
                                    ? "opacity-50 cursor-not-allowed"
                                    : "hover:scale-[1.02]"
                                    }`}
                            >
                                Sign In
                            </Button>
                        </div>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-5 sm:my-6">
                            <div className="flex-1 h-px bg-white/10"></div>

                            <span className="text-slate-500 text-xs sm:text-sm">
                                OR
                            </span>

                            <div className="flex-1 h-px bg-white/10"></div>
                        </div>

                        {/* Social Login */}
                        {/*
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <button className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-3 text-white font-medium transition-all duration-300 hover:scale-105">
                        Google
                    </button>

                    <button className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-3 text-white font-medium transition-all duration-300 hover:scale-105">
                        GitHub
                    </button>
                </div>
                */}

                        {/* Footer */}
                        <p className="text-center text-slate-400 text-xs sm:text-sm mt-6 sm:mt-8">
                            Don’t have an account?

                            <Link
                                href="/register"
                                className="text-cyan-400 hover:text-cyan-300 ml-1"
                            >
                                <span className="cursor-pointer">
                                    Sign Up
                                </span>
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
