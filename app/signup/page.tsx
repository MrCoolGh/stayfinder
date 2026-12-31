"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    Eye,
    EyeOff,
    House,
    LockKeyhole,
    Mail,
    Megaphone,
    Phone,
    UserRound,
} from "lucide-react";
import Toast, { type ToastType } from "../components/toast";
import collage from "../image/stayfinder_signup_collage.svg";
import logo from "../image/stayfinder_icon.svg";
import { supabase } from "../lib/supabase/client";

function GoogleIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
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

type AccountType = "seeker" | "advertiser";

export default function SignupPage() {
    const [accountType, setAccountType] = useState<AccountType>("seeker");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    async function handleSignup(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setToast(null);

        if (isSubmitting) return;

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();
        const password = String(formData.get("password") ?? "");
        const confirmPassword = String(
            formData.get("confirmPassword") ?? "",
        );

        if (!name || !email || !phone || !password || !confirmPassword) {
            setToast({
                type: "error",
                message: "Please complete all fields.",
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

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: name,
                        phone,
                        account_type: accountType,
                    },
                },
            });

            if (error) {
                setToast({
                    type: "error",
                    message: error.message,
                });
                return;
            }

            if (data.user && data.session) {
                const { error: profileError } = await supabase
                    .from("profiles")
                    .upsert(
                        {
                            id: data.user.id,
                            full_name: name,
                            phone,
                            account_type: accountType,
                        },
                        {
                            onConflict: "id",
                            ignoreDuplicates: true,
                        },
                    );

                if (profileError) {
                    setToast({
                        type: "error",
                        message: `Account created, but the profile could not be saved: ${profileError.message}`,
                    });
                    return;
                }
            }

            setToast({
                type: "success",
                message: data.session
                    ? "Your account was created successfully."
                    : "Account created. Check your email to confirm your account.",
            });
        } catch (error) {
            setToast({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleSocialSignup(provider: "Google" | "Apple") {
        setToast(null);

        if (isSubmitting) return;

        setIsSubmitting(true);
        setToast({
            type: "success",
            message: `Redirecting to ${provider}...`,
        });

        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: provider === "Google" ? "google" : "apple",
                options: {
                    redirectTo: `${window.location.origin}/properties`,
                },
            });

            if (error) {
                setToast({ type: "error", message: error.message });
            }
        } catch (error) {
            setToast({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="signup-split grid min-h-screen overflow-y-auto bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100 lg:h-screen lg:min-h-0 lg:overflow-hidden">
            <style>{`
                @media (min-width: 1024px) {
                    main.signup-split {
                        display: grid;
                        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
                    }
                    main.signup-split > section {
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
                            Join StayFinder to discover places or share your
                            property with people looking for their next home.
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
                        href="/"
                        className="mb-3 hidden w-fit items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-amber-700 dark:text-gray-300 dark:hover:text-amber-400 lg:flex lg:text-xs"
                    >
                        <ArrowLeft size={18} />
                        Back to home
                    </Link>

                    <div className="mb-6 text-center lg:mb-3">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-3xl">
                            Create your account
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-300 sm:text-base lg:mt-1 lg:text-sm lg:leading-5">
                            Join StayFinder and find your place.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSignup}
                        noValidate
                        className="space-y-4 lg:space-y-2.5"
                    >
                        <fieldset>
                            <legend className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs">
                                I want to join as a
                            </legend>

                            <div className="grid grid-cols-2 gap-3 lg:gap-2">
                                <label
                                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition lg:py-2 lg:text-xs ${
                                        accountType === "seeker"
                                            ? "border-yellow-400 bg-yellow-50 text-yellow-950 ring-2 ring-yellow-400/25 dark:bg-yellow-400/10 dark:text-yellow-300"
                                            : "border-gray-300 text-gray-700 hover:border-yellow-400 dark:border-gray-700 dark:text-gray-200"
                                    }`}
                                >
                                    <input
                                        className="sr-only"
                                        type="radio"
                                        name="accountType"
                                        value="seeker"
                                        checked={accountType === "seeker"}
                                        onChange={() =>
                                            setAccountType("seeker")
                                        }
                                    />
                                    <House size={18} aria-hidden="true" />
                                    <span>Property seeker</span>
                                </label>

                                <label
                                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition lg:py-2 lg:text-xs ${
                                        accountType === "advertiser"
                                            ? "border-yellow-400 bg-yellow-50 text-yellow-950 ring-2 ring-yellow-400/25 dark:bg-yellow-400/10 dark:text-yellow-300"
                                            : "border-gray-300 text-gray-700 hover:border-yellow-400 dark:border-gray-700 dark:text-gray-200"
                                    }`}
                                >
                                    <input
                                        className="sr-only"
                                        type="radio"
                                        name="accountType"
                                        value="advertiser"
                                        checked={accountType === "advertiser"}
                                        onChange={() =>
                                            setAccountType("advertiser")
                                        }
                                    />
                                    <Megaphone size={18} aria-hidden="true" />
                                    <span>Advertiser</span>
                                </label>
                            </div>
                        </fieldset>

                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs"
                            >
                                Full name
                            </label>
                            <div className="relative">
                                <UserRound
                                    size={18}
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    placeholder="Your name"
                                    autoComplete="name"
                                    className="h-14 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-4 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-10 lg:rounded-xl lg:text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-2.5">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs"
                                >
                                    Email address
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        className="h-14 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-4 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-10 lg:rounded-xl lg:text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="phone"
                                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200 lg:mb-1 lg:text-xs"
                                >
                                    Phone number
                                </label>
                                <div className="relative">
                                    <Phone
                                        size={18}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        placeholder="Your phone number"
                                        autoComplete="tel"
                                        className="h-14 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-4 text-base text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 lg:h-10 lg:rounded-xl lg:text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-2.5">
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
                                        type={
                                            showPassword ? "text" : "password"
                                        }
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
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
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
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-amber-400 px-5 text-base font-bold text-gray-950 transition hover:bg-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/25 disabled:cursor-not-allowed disabled:opacity-60 lg:h-10 lg:rounded-xl lg:text-sm"
                        >
                            {isSubmitting ? "Creating account..." : "Sign up"}
                        </button>
                    </form>

                    <div className="my-5 flex items-center gap-4 lg:my-3">
                        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 lg:text-[10px]">
                            Or continue with
                        </span>
                        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:gap-2">
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => void handleSocialSignup("Google")}
                            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50 lg:h-9 lg:rounded-xl lg:text-xs"
                        >
                            <GoogleIcon />
                            <span>Google</span>
                        </button>

                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => void handleSocialSignup("Apple")}
                            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50 lg:h-9 lg:rounded-xl lg:text-xs"
                        >
                            <AppleIcon />
                            <span>Apple</span>
                        </button>
                    </div>

                    <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-300 lg:mt-3 lg:text-xs">
                        Already have an account?{" "}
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