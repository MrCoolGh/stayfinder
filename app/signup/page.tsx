"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Phone,
    Search,
} from "lucide-react";
import Toast, { type ToastType } from "../components/toast";
import collage from "../image/stayfinder_signup_collage.svg";
import logo from "../image/stayfinder_icon.svg";

function GoogleIcon() {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                fill="#4285F4"
                d="M21.35 12.27c0-.74-.07-1.45-.2-2.13H12v4.03h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.29Z"
            />
            <path
                fill="#34A853"
                d="M12 21.75c2.63 0 4.84-.87 6.45-2.35l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.28v2.53A9.74 9.74 0 0 0 12 21.75Z"
            />
            <path
                fill="#FBBC05"
                d="M6.53 13.84A5.86 5.86 0 0 1 6.22 12c0-.64.11-1.26.31-1.84V7.63H3.28A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.06 1.03 4.37l3.25-2.53Z"
            />
            <path
                fill="#EA4335"
                d="M12 6.13c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.23 14.63 2.25 12 2.25a9.74 9.74 0 0 0-8.72 5.38l3.25 2.53c.77-2.31 2.93-4.03 5.47-4.03Z"
            />
        </svg>
    );
}

function AppleIcon() {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.09.8 1.19-.24 2.33-.93 3.6-.84 1.53.12 2.68.72 3.43 1.8-3.17 1.9-2.42 6.07.49 7.23-.58 1.52-1.33 3.01-2.61 3.98ZM12.03 7.25C11.88 4.99 13.71 3.13 15.87 3c.3 2.62-2.38 4.56-3.84 4.25Z" />
        </svg>
    );
}

export default function SignupPage() {
    const [accountType, setAccountType] = useState("seeker");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    function handleSignup(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setToast(null);

        if (isSubmitting) return;

        const formData = new FormData(event.currentTarget);
        const fullName = String(formData.get("fullName") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();
        const password = String(formData.get("password") ?? "");
        const confirmPassword = String(
            formData.get("confirmPassword") ?? "",
        );
        const termsAccepted = formData.get("terms") === "on";

        if (!fullName || !email || !phone || !password || !confirmPassword) {
            setToast({
                type: "error",
                message: "Please complete all required fields.",
            });
            return;
        }

        if (fullName.length < 2) {
            setToast({
                type: "error",
                message: "Please enter your full name.",
            });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setToast({
                type: "error",
                message: "Please enter a valid email address.",
            });
            return;
        }

        if (phone.replace(/\D/g, "").length < 10) {
            setToast({
                type: "error",
                message: "Please enter a valid phone number.",
            });
            return;
        }

        if (password.length < 8) {
            setToast({
                type: "error",
                message: "Your password must be at least 8 characters.",
            });
            return;
        }

        if (password !== confirmPassword) {
            setToast({
                type: "error",
                message: "Your passwords do not match.",
            });
            return;
        }

        if (!termsAccepted) {
            setToast({
                type: "error",
                message: "Please accept the Terms of Service and Privacy Policy.",
            });
            return;
        }

        setIsSubmitting(true);
        setToast({
            type: "success",
            message: "Your account has been created successfully.",
        });

        window.setTimeout(() => {
            setIsSubmitting(false);
        }, 1200);
    }

    function handleGoogleSignup() {
        setToast({
            type: "error",
            message: "Google sign up is not connected yet.",
        });
    }

    function handleAppleSignup() {
        setToast({
            type: "error",
            message: "Apple sign up is not connected yet.",
        });
    }

    return (
        <main className="grid min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100 lg:h-screen lg:min-h-0 lg:grid-cols-2 lg:overflow-hidden">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <section className="hidden items-center justify-center bg-white px-8 py-8 dark:bg-gray-950 lg:flex lg:h-screen lg:min-h-0 lg:flex-col lg:items-stretch lg:justify-between lg:overflow-hidden lg:border-r lg:border-gray-200 dark:lg:border-gray-800 xl:px-12">
                <Link
                    href="/"
                    aria-label="StayFinder home"
                    className="inline-flex w-fit"
                >
                    <Image
                        src={logo}
                        alt="StayFinder"
                        width={56}
                        height={56}
                        priority
                        className="h-14 w-14 object-contain"
                    />
                </Link>

                <div className="grid flex-1 grid-rows-[auto_1fr] items-center gap-4 xl:grid-cols-[0.9fr_1.1fr] xl:grid-rows-1 xl:gap-2">
                    <div className="relative z-10">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400 xl:mb-4 xl:text-sm">
                            Welcome to StayFinder
                        </p>
                        <h1 className="text-4xl font-bold leading-[1.08] text-gray-950 dark:text-white xl:text-5xl 2xl:text-6xl">
                            Find a place that feels like{" "}
                            <span className="text-amber-500">home.</span>
                        </h1>
                        <p className="mt-3 max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-300 xl:mt-5 xl:text-base xl:leading-7">
                            Discover comfortable places to stay and make your
                            next move with confidence.
                        </p>
                    </div>

                    <Image
                        src={collage}
                        alt="StayFinder accommodation collage"
                        priority
                        className="mx-auto h-auto max-h-[34vh] w-auto max-w-full object-contain xl:max-h-[58vh] xl:w-full"
                    />
                </div>
            </section>

            <section className="flex min-h-screen items-center justify-center bg-white px-5 py-5 dark:bg-gray-950 sm:px-8 lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:py-2 xl:px-12">
                <div className="my-auto w-full max-w-md lg:my-auto lg:max-w-lg">
                    <Link
                        href="/"
                        aria-label="StayFinder home"
                        className="mb-2 flex justify-center lg:hidden"
                    >
                        <Image
                            src={logo}
                            alt="StayFinder"
                            width={104}
                            height={104}
                            priority
                            className="h-24 w-24 object-contain"
                        />
                    </Link>

                    <div className="mb-5 text-center lg:mb-3">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-3xl xl:text-4xl">
                            Create your account
                        </h2>
                        <p className="mt-1.5 text-sm leading-6 text-gray-500 dark:text-gray-300">
                            Join us and find the right accommodation
                        </p>
                    </div>

                    <form
                        onSubmit={handleSignup}
                        noValidate
                        className="space-y-3 lg:space-y-1.5"
                    >
                        <input
                            type="hidden"
                            name="accountType"
                            value={accountType}
                        />

                        <div>
                            <label className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs">
                                I want to register as
                            </label>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setAccountType("seeker")}
                                    aria-pressed={accountType === "seeker"}
                                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-left transition lg:p-1.5 ${
                                        accountType === "seeker"
                                            ? "border-amber-400 bg-amber-400 text-gray-950"
                                            : "border-gray-300 bg-white hover:border-amber-400 dark:border-gray-700 dark:bg-gray-900"
                                    }`}
                                >
                                    <Search
                                        size={18}
                                        className={
                                            accountType === "seeker"
                                                ? "text-gray-950"
                                                : "text-gray-400"
                                        }
                                    />
                                    <span>
                                        <span className="block text-sm font-semibold lg:text-xs">
                                            Seeker
                                        </span>
                                        <span
                                            className={`block text-xs lg:text-[10px] ${
                                                accountType === "seeker"
                                                    ? "text-gray-800"
                                                    : "text-gray-500 dark:text-gray-400"
                                            }`}
                                        >
                                            Find accommodation
                                        </span>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setAccountType("advertiser")}
                                    aria-pressed={accountType === "advertiser"}
                                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-left transition lg:p-1.5 ${
                                        accountType === "advertiser"
                                            ? "border-amber-400 bg-amber-400 text-gray-950"
                                            : "border-gray-300 bg-white hover:border-amber-400 dark:border-gray-700 dark:bg-gray-900"
                                    }`}
                                >
                                    <Building2
                                        size={18}
                                        className={
                                            accountType === "advertiser"
                                                ? "text-gray-950"
                                                : "text-gray-400"
                                        }
                                    />
                                    <span>
                                        <span className="block text-sm font-semibold lg:text-xs">
                                            Advertiser
                                        </span>
                                        <span
                                            className={`block text-xs lg:text-[10px] ${
                                                accountType === "advertiser"
                                                    ? "text-gray-800"
                                                    : "text-gray-500 dark:text-gray-400"
                                            }`}
                                        >
                                            List properties
                                        </span>
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="fullName"
                                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-0.5 lg:text-xs"
                            >
                                Full name
                            </label>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                placeholder="Enter your full name"
                                autoComplete="name"
                                className="h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-8 lg:rounded-lg lg:text-xs"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-1.5">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-0.5 lg:text-xs"
                                >
                                    Email address
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={17}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 lg:left-3"
                                    />
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        className="h-12 w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-8 lg:rounded-lg lg:pl-9 lg:text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="phone"
                                    className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-0.5 lg:text-xs"
                                >
                                    Phone number
                                </label>
                                <div className="relative">
                                    <Phone
                                        size={17}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 lg:left-3"
                                    />
                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        placeholder="024 000 0000"
                                        autoComplete="tel"
                                        className="h-12 w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-8 lg:rounded-lg lg:pl-9 lg:text-xs"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-1.5">
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-0.5 lg:text-xs"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <LockKeyhole
                                        size={17}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 lg:left-3"
                                    />
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Create a password"
                                        minLength={8}
                                        autoComplete="new-password"
                                        className="h-12 w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-10 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-8 lg:rounded-lg lg:pl-9 lg:pr-8 lg:text-xs"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((current) => !current)
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white lg:right-2"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 lg:mt-0.5 lg:text-[10px]">
                                    At least 8 characters.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="confirmPassword"
                                    className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-0.5 lg:text-xs"
                                >
                                    Confirm password
                                </label>
                                <div className="relative">
                                    <LockKeyhole
                                        size={17}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 lg:left-3"
                                    />
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Confirm password"
                                        minLength={8}
                                        autoComplete="new-password"
                                        className="h-12 w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-10 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-8 lg:rounded-lg lg:pl-9 lg:pr-8 lg:text-xs"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (current) => !current,
                                            )
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white lg:right-2"
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-2 pt-1 lg:gap-1.5 lg:pt-0">
                            <input
                                id="terms"
                                name="terms"
                                type="checkbox"
                                className="mt-0.5 h-4 w-4 cursor-pointer accent-amber-500 lg:h-3 lg:w-3"
                            />
                            <label
                                htmlFor="terms"
                                className="text-xs leading-5 text-gray-600 dark:text-gray-300 lg:text-[10px] lg:leading-4"
                            >
                                I agree to the{" "}
                                <Link
                                    href="/terms"
                                    className="font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                                >
                                    Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link
                                    href="/privacy"
                                    className="font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                                >
                                    Privacy Policy
                                </Link>
                                .
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 text-base font-bold text-gray-950 transition hover:bg-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/25 disabled:cursor-not-allowed disabled:opacity-60 lg:h-9 lg:rounded-lg lg:text-xs"
                        >
                            {isSubmitting ? "Creating account..." : "Create account"}
                            {!isSubmitting && <ArrowRight size={15} />}
                        </button>
                    </form>

                    <div className="my-4 flex items-center gap-4 lg:my-2">
                        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 lg:text-[10px]">
                            Or continue with
                        </span>
                        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:gap-2">
                        <button
                            type="button"
                            onClick={handleGoogleSignup}
                            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50 lg:h-8 lg:rounded-lg lg:text-xs"
                        >
                            <GoogleIcon />
                            <span>Google</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleAppleSignup}
                            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50 lg:h-8 lg:rounded-lg lg:text-xs"
                        >
                            <AppleIcon />
                            <span>Apple</span>
                        </button>
                    </div>

                    <p className="mt-4 pb-2 text-center text-sm text-gray-600 dark:text-gray-300 lg:mt-2 lg:pb-1 lg:text-xs">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-bold text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    );
}