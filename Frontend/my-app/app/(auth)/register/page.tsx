"use client";

import Link from "next/link";
import Button from "@/components/Button";
import Input from "@/components/Input";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { RegisterInfo } from "@/types/auth";
import { toast } from 'react-toastify';

export default function Register() {

    const router = useRouter();

    const [form, setForm] = useState({
        fullName: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        terms: false,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});


    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };


    const validateForm = () => {

        const newErrors: typeof errors = {};

        if (!form.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        }

        if (!form.username.trim()) {
            newErrors.username = "Username is required";
        } else if (form.username.length < 3) {
            newErrors.username = "Username must be at least 3 characters";
        }

        if (!form.email.trim()) {
            newErrors.email = "Email is required";
        } else if (
            !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(form.email)
        ) {
            newErrors.email = "Invalid email address";
        }

        if (!form.password) {
            newErrors.password = "Password is required";
        } else if (form.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
        }

        if (!form.confirmPassword) {
            newErrors.confirmPassword = "Confirm password is required";
        } else if (form.password !== form.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const onRegisterHandle = async () => {

        if (!validateForm()) return;
        try {
            const user = await api.post<RegisterInfo>("auth/register", {
                fullName: form.fullName,
                username: form.username,
                email: form.email,
                password: form.password,
            });

            if (user.success) {
                toast.success("Registration successful");
                router.push("/login");
            }
        } catch (error: any) {
            toast.error("Registration failed Please try again.");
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
                            Create Your Account
                        </span>

                    </div>

                    {/* Heading */}
                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight">

                        Join the

                        <span className="block bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                            Future Chat
                        </span>

                    </h1>

                    {/* Description */}
                    <p className="text-slate-400 text-sm sm:text-base lg:text-lg max-w-lg leading-relaxed mx-auto lg:mx-0">

                        Register now and connect with the next generation
                        communication platform powered by modern technology.

                    </p>

                    {/* Stats */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-2 sm:pt-4 justify-center lg:justify-start">

                        {/* Card 1 */}
                        <div className="bg-white/10 border border-white/10 backdrop-blur-xl p-3 sm:p-4 rounded-2xl w-full sm:w-36 hover:scale-105 transition-all duration-300">

                            <div className="flex items-center justify-center sm:flex-col sm:items-center gap-2 text-center">

                                <h3 className="font-bold text-xl sm:text-2xl leading-none">
                                    Secure
                                </h3>

                                <p className="text-sm text-slate-400 leading-none">
                                    Authentication
                                </p>

                            </div>

                        </div>

                        {/* Card 2 */}
                        <div className="bg-white/10 border border-white/10 backdrop-blur-xl p-3 sm:p-4 rounded-2xl w-full sm:w-36 hover:scale-105 transition-all duration-300">

                            <div className="flex items-center justify-center sm:flex-col sm:items-center gap-2 text-center">

                                <h3 className="font-bold text-xl sm:text-2xl leading-none">
                                    Fast
                                </h3>

                                <p className="text-sm text-slate-400 leading-none">
                                    Messaging
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

                {/* RIGHT SIDE REGISTER CARD */}
                <div className="relative animate-in slide-in-from-right duration-700">

                    {/* Glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl sm:rounded-3xl blur-xl opacity-30"></div>

                    {/* Card */}
                    <div className="relative bg-white/10 backdrop-blur-2xl border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl">

                        {/* Header */}
                        <div className="space-y-1 sm:space-y-2 mb-6 sm:mb-8">

                            <h2 className="text-2xl sm:text-3xl font-bold text-white">
                                Create Account
                            </h2>

                            <p className="text-sm sm:text-base text-slate-400">
                                Start your journey with us
                            </p>

                        </div>

                        {/* Form */}
                        <div className="space-y-4 sm:space-y-5">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

                                <Input
                                    label="Full Name"
                                    name="fullName"
                                    type="text"
                                    placeholder="Enter your full name"
                                    onChange={onChange}
                                />

                                <Input
                                    label="User Name"
                                    name="username"
                                    type="text"
                                    placeholder="Choose username"
                                    onChange={onChange}
                                />

                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    onChange={onChange}
                                />

                                <Input
                                    label="Password"
                                    name="password"
                                    type="password"
                                    placeholder="Create password"
                                    onChange={onChange}
                                    className="focus:border-purple-400 focus:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                                />

                                <Input
                                    label="Confirm Password"
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Confirm password"
                                    onChange={onChange}
                                    className="focus:border-pink-400 focus:shadow-[0_0_20px_rgba(236,72,153,0.3)] md:col-span-2"
                                />

                            </div>

                            {/* Terms */}
                            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-400">
                                <input
                                    type="checkbox"
                                    name="terms"
                                    checked={form.terms}
                                    onChange={onChange}
                                    className="mt-1 h-4 w-4 accent-cyan-400 cursor-pointer"
                                />

                                <p>
                                    I agree to the{" "}
                                    <span className="cursor-pointer text-cyan-400 transition-colors hover:text-cyan-300">
                                        Terms & Conditions
                                    </span>
                                </p>
                            </div>

                            {/* Button */}

                            <Button
                                type="submit"
                                onClick={onRegisterHandle}
                                disabled={Object.values(form).some(
                                    (value) => typeof value === "string" && !value.trim()
                                )}
                                className={`w-full rounded-xl py-3 sm:py-4 text-sm sm:text-base transition-all duration-300 ${!form.fullName || !form.username || !form.email || !form.password || !form.confirmPassword || !form.terms
                                    ? "opacity-50 cursor-not-allowed"
                                    : "hover:scale-[1.02]"
                                    }`}
                            >
                                Create Account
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

                        {/* Footer */}
                        <p className="text-center text-slate-400 text-xs sm:text-sm mt-6 sm:mt-8">

                            Already have an account?

                            <Link
                                href="/login"
                                className="text-cyan-400 hover:text-cyan-300 ml-1"
                            >
                                Login
                            </Link>

                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
}