"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    Eye,
    EyeOff,
    LockKeyhole,
} from "lucide-react";
import Toast, { type ToastType } from "../components/toast";
import collage from "../image/stayfinder_collage.svg";
import logo from "../image/stayfinder_icon.svg";

export default function ResetPasswordPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setToast(null);

        if (isSubmitting) return;

        const formData = new FormData(event.currentTarget);
        const password = String(formData.get("password") ?? "");
        const confirmPassword = String(
            formData.get("confirmPassword") ?? "",
        );
        const token = new URLSearchParams(window.location.search).get("token");

        if (!token) {
            setToast({
                type: "error",
                message:
                    "This reset link is invalid or missing. Please request a new one.",
            });
            return;
        }

        if (!password || !confirmPassword) {
            setToast({
                type: "error",
                message: "Please enter and confirm your new password.",
            });
            return;
        }

        if (password.length < 6) {
            setToast({
                type: "error",
                message: "Your password must be at least 6 characters.",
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

        setIsSubmitting(true);
        setToast({
            type: "success",
            message:
                "Password validated. Connect your reset API to save your new password.",
        });

        window.setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <main className="reset-password-split grid min-h-screen overflow-y-auto bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100 lg:h-screen lg:min-h-0 lg:overflow-hidden">
            <style>{`
                @media (min-width: 1024px) {
                    main.reset-password-split {
                        display: grid;
                        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
                    }
                    main.reset-password-split > section {
                        min-width: 0;
                    }
                }
            `}</style>

            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <section className="hidden items-center justify-center bg-white px-5 pt-8 pb-5 dark:bg-gray-950 lg:flex lg:h-screen lg:min-h-0 lg:flex-col lg:items-stretch lg:justify-between lg:overflow-hidden lg:border-r lg:border-gray-200 lg:px-8 lg:py-6 dark:lg:border-gray-800 xl:px-12 xl:py-8">
                <Link
                    href="/"
                    aria-label="StayFinder home"
                    className="inline-flex w-fit"
                >
                    <Image
                        src={logo}
                        alt="StayFinder"
                        width={72}
                        height={72}
                        priority
                        className="h-14 w-14 object-contain"
                    />
                </Link>

                <div className="hidden min-w-0 flex-1 items-center lg:grid lg:grid-rows-[auto_1fr] lg:gap-4 xl:grid-cols-[0.9fr_1.1fr] xl:grid-rows-1 xl:gap-2">
                    <div className="relative z-10">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400 xl:mb-4 xl:text-sm">
                            Welcome to StayFinder
                        </p>
                        <h1 className="text-4xl font-bold leading-[1.08] text-gray-950 dark:text-white xl:text-5xl 2xl:text-6xl">
                            Find a place that feels like{" "}
                            <span className="text-amber-500">home.</span>
                        </h1>
                        <p className="mt-3 max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-300 xl:mt-5 xl:text-base xl:leading-7">
                            Reset your password and get back to finding your
                            next place to call home.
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

            <section className="flex min-h-screen items-center justify-center bg-white px-5 py-8 dark:bg-gray-950 sm:px-8 lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:py-3 xl:px-12">
                <div className="my-auto w-full max-w-md">
                    <Link
                        href="/"
                        aria-label="StayFinder home"
                        className="mb-2 flex justify-center lg:hidden"
                    >
                        <Image
                            src={logo}
                            alt="StayFinder"
                            width={88}
                            height={88}
                            priority
                            className="h-20 w-20 object-contain"
                        />
                    </Link>

                    <Link
                        href="/login"
                        className="mb-3 hidden w-fit items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-amber-700 dark:text-gray-300 dark:hover:text-amber-400 lg:flex lg:text-xs"
                    >
                        <ArrowLeft size={18} />
                        Back to log in
                    </Link>

                    <div className="mb-8 text-center lg:mb-5">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-3xl">
                            Set a new password
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-300 sm:text-base lg:mt-2 lg:text-sm">
                            Choose a new password for your StayFinder account.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-4 lg:space-y-3"
                    >
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs"
                            >
                                Create a password
                            </label>
                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="At least 6 characters"
                                    autoComplete="new-password"
                                    className="h-14 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-12 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-10 lg:rounded-xl lg:text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((current) => !current)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs"
                            >
                                Confirm password
                            </label>
                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={
                                        showConfirmPassword ? "text" : "password"
                                    }
                                    placeholder="Re-enter your password"
                                    autoComplete="new-password"
                                    className="h-14 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-12 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-10 lg:rounded-xl lg:text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            (current) => !current,
                                        )
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide confirm password"
                                            : "Show confirm password"
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-amber-400 px-5 text-base font-bold text-gray-950 transition hover:bg-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/25 disabled:cursor-not-allowed disabled:opacity-60 lg:h-10 lg:rounded-xl lg:text-sm"
                        >
                            {isSubmitting
                                ? "Updating password..."
                                : "Reset password"}
                        </button>
                    </form>

                    <p className="mt-7 text-center text-sm text-gray-600 dark:text-gray-300 lg:mt-5 lg:text-xs">
                        Remembered your password?{" "}
                        <Link
                            href="/login"
                            className="font-bold text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                        >
                            Log in
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    );
}