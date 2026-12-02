"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Bell,
    BriefcaseBusiness,
    CalendarDays,
    CarFront,
    Cctv,
    CircleCheck,
    CircleHelp,
    CookingPot,
    Eye,
    EyeOff,
    Flag,
    Heart,
    House,
    KeyRound,
    LockKeyhole,
    LogIn,
    LogOut,
    Mail,
    Map,
    MapPin,
    Menu,
    MessageCircle,
    MessageSquare,
    PawPrint,
    Phone,
    Search,
    Settings,
    Share2,
    ShieldAlert,
    Snowflake,
    Tag,
    Tv,
    UserCircle,
    Wifi,
    X,
} from "lucide-react";
import Toast, { type ToastType } from "../../components/toast";
import ThemeToggle from "../../components/theme-toggle";

type TourDate = {
    weekday: string;
    date: string;
    label: string;
};

type TourType = "In-person" | "Online";

type ReportReason =
    | "It’s inaccurate or incorrect"
    | "It’s not a real place to stay"
    | "It’s a scam"
    | "It’s offensive"
    | "It’s something else";

const reportReasons: ReportReason[] = [
    "It’s inaccurate or incorrect",
    "It’s not a real place to stay",
    "It’s a scam",
    "It’s offensive",
    "It’s something else",
];

const tourTimes = Array.from({ length: 17 }, (_, index) => {
    const totalMinutes = 9 * 60 + index * 30;
    const hour = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
});

const propertyPhotos = [
    "https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=1400&q=85",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=85",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=85",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=85",
    "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=85",
];

const amenities = [
    { label: "Kitchen", icon: CookingPot },
    { label: "WiFi", icon: Wifi },
    { label: "Self check-in", icon: KeyRound },
    { label: "Free parking on premises", icon: CarFront },
    { label: "Pets allowed", icon: PawPrint },
    { label: "TV", icon: Tv },
    { label: "Air conditioning", icon: Snowflake },
    { label: "Exterior security cameras on property", icon: Cctv },
    { label: "Carbon monoxide alarm", icon: ShieldAlert, unavailable: true },
    { label: "Smoke alarm", icon: ShieldAlert, unavailable: true },
];

const reviewCategories = [
    { label: "Cleanliness", icon: CircleCheck },
    { label: "Accuracy", icon: CircleCheck },
    { label: "Check-in", icon: KeyRound },
    { label: "Communication", icon: MessageSquare },
    { label: "Location", icon: Map },
    { label: "Value", icon: Tag },
];

const guestReviews = [
    {
        name: "Isaac",
        location: "Accra, Ghana",
        date: "February 2026",
        stay: "Stayed one night",
        comment: "Very cozy place to spend the weekend. Very neat.",
    },
    {
        name: "Isaac",
        location: "Accra, Ghana",
        date: "February 2026",
        stay: "Stayed one night",
        comment: "Very neat and comfortable. I had a good time there.",
    },
];

function VerifiedBadge() {
    return (
        <svg
            viewBox="0 0 24 24"
            role="img"
            aria-label="Verified host"
            className="h-4 w-4"
        >
            <path
                fill="#4BA3F2"
                d="M12 1.5 14.2 3l2.7-.2 1.2 2.5 2.5 1.2-.2 2.7 1.5 2.2-1.5 2.2.2 2.7-2.5 1.2-1.2 2.5-2.7-.2-2.2 1.5-2.2-1.5-2.7.2-1.2-2.5-2.5-1.2.2-2.7L2.1 12l1.5-2.2-.2-2.7 2.5-1.2 1.2-2.5 2.7.2L12 1.5Z"
            />
            <path
                d="m7.7 12.1 2.8 2.8 5.9-6"
                fill="none"
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
            />
        </svg>
    );
}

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

function FacebookIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
            <path d="M14 8h3V4h-3c-3.31 0-5 1.69-5 5v3H6v4h3v8h4v-8h3l1-4h-4V9c0-.69.31-1 1-1Z" />
        </svg>
    );
}

function InstagramIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle
                cx="17.5"
                cy="6.5"
                r="1"
                fill="currentColor"
                stroke="none"
            />
        </svg>
    );
}

function TwitterIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.48 22H3.37l7.24-8.28L2.8 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.8h1.73L8.26 4.1H6.4L17.8 19.8Z" />
        </svg>
    );
}

function WhatsAppIcon() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M20.52 3.48A11.83 11.83 0 0 0 12.08 0C5.53 0 .2 5.33.2 11.88c0 2.09.55 4.13 1.59 5.92L.1 23.9l6.24-1.64a11.85 11.85 0 0 0 5.74 1.47h.01c6.54 0 11.87-5.33 11.87-11.88 0-3.17-1.23-6.15-3.44-8.37Zm-8.44 18.2h-.01a9.82 9.82 0 0 1-5.01-1.37l-.36-.21-3.7.97.99-3.6-.23-.37a9.85 9.85 0 0 1-1.51-5.22C2.25 6.45 6.66 2.04 12.08 2.04a9.78 9.78 0 0 1 6.97 2.89 9.82 9.82 0 0 1 2.89 6.99c0 5.42-4.41 9.76-9.86 9.76Zm5.39-7.33c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.24-.46-2.36-1.47-.87-.78-1.46-1.74-1.63-2.04-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.08 4.5.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        </svg>
    );
}

function LoginModal({
                        onClose,
                        onLoginSuccess,
                    }: {
    onClose: () => void;
    onLoginSuccess: () => void;
}) {
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) return;

        const formData = new FormData(event.currentTarget);
        const email = String(formData.get("email") ?? "").trim();
        const password = String(formData.get("password") ?? "");

        if (!email || !password) {
            setToast({
                type: "error",
                message: "Please enter your email and password.",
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

        setIsSubmitting(true);

        setToast({
            type: "success",
            message: "Login successful. Welcome back to StayFinder!",
        });

        window.setTimeout(onLoginSuccess, 1200);
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-4"
            onClick={onClose}
        >
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <div
                className="relative w-full max-w-sm rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-xl dark:border-gray-800 dark:bg-gray-900 sm:px-6"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close login"
                    className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                    <X size={17} />
                </button>

                <div className="mb-4 flex justify-center">
                    <Link
                        href="/"
                        onClick={onClose}
                        className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white"
                    >
                        <House size={21} className="text-yellow-500" />
                        StayFinder
                    </Link>
                </div>

                <h2 className="text-center text-xl font-bold text-gray-900 dark:text-white">
                    Sign in to your account
                </h2>

                <p className="mt-1.5 text-center text-xs text-gray-500 dark:text-gray-400">
                    Continue exploring properties and managing your StayFinder
                    account.
                </p>

                <form
                    onSubmit={handleLogin}
                    noValidate
                    className="mt-4 space-y-3"
                >
                    <div>
                        <label
                            htmlFor="properties-popup-email"
                            className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                        >
                            Email address
                        </label>

                        <div className="relative">
                            <Mail
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                id="properties-popup-email"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="w-full cursor-pointer rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label
                                htmlFor="properties-popup-password"
                                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Password
                            </label>

                            <Link
                                href="/forgot-password"
                                onClick={onClose}
                                className="text-[11px] font-semibold text-yellow-600"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div className="relative">
                            <LockKeyhole
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                id="properties-popup-password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="w-full cursor-pointer rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm text-gray-900 outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword((current) => !current)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400"
                            >
                                {showPassword ? (
                                    <EyeOff size={17} />
                                ) : (
                                    <Eye size={17} />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full cursor-pointer rounded-xl bg-gray-900 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-gray-900"
                    >
                        {isSubmitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div className="my-4 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    <span className="text-[11px] font-medium text-gray-400">
                        OR
                    </span>
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                </div>

                <div className="flex items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            setToast({
                                type: "error",
                                message: "Google login is not connected yet.",
                            })
                        }
                        aria-label="Sign in with Google"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        <GoogleIcon />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setToast({
                                type: "error",
                                message: "Apple login is not connected yet.",
                            })
                        }
                        aria-label="Sign in with Apple"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        <AppleIcon />
                    </button>
                </div>

                <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/signup"
                        onClick={onClose}
                        className="font-semibold text-yellow-600"
                    >
                        Create one
                    </Link>
                </p>
            </div>
        </div>
    );
}

function ReportListingModal({
                                onClose,
                                onSuccess,
                            }: {
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [selectedReason, setSelectedReason] =
        useState<ReportReason | null>(null);
    const [details, setDetails] = useState("");
    const [step, setStep] = useState<1 | 2>(1);

    const isOtherReason = selectedReason === "It’s something else";
    const canContinue =
        selectedReason !== null && (!isOtherReason || details.trim().length > 0);

    function handleContinue() {
        if (!canContinue) return;
        setStep(2);
    }

    return (
        <div
            className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-5"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="report-listing-title"
                className="flex max-h-[82vh] w-full max-w-lg flex-col rounded-t-2xl bg-white text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100 sm:rounded-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <header className="shrink-0 border-b border-gray-200 px-5 pb-4 pt-4 dark:border-gray-800 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close report dialog"
                        className="mb-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <X size={19} />
                    </button>

                    <h2
                        id="report-listing-title"
                        className="text-lg font-bold sm:text-xl"
                    >
                        {step === 1
                            ? "Why are you reporting this listing?"
                            : "Review your report"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        This won’t be shared with the Host.
                    </p>
                </header>

                {step === 1 ? (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-6">
                            <fieldset>
                                <legend className="sr-only">
                                    Choose a reason for reporting this listing
                                </legend>
                                {reportReasons.map((reason) => (
                                    <label
                                        key={reason}
                                        className="flex cursor-pointer items-center justify-between gap-4 border-b border-gray-200 py-4 text-sm dark:border-gray-800 sm:text-base"
                                    >
                                        <span>{reason}</span>
                                        <input
                                            type="radio"
                                            name="report-reason"
                                            value={reason}
                                            checked={selectedReason === reason}
                                            onChange={() =>
                                                setSelectedReason(reason)
                                            }
                                            className="h-5 w-5 shrink-0 accent-gray-900"
                                        />
                                    </label>
                                ))}
                            </fieldset>

                            {isOtherReason && (
                                <div className="py-4">
                                    <label
                                        htmlFor="report-details"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Tell us why you’re reporting this
                                        listing
                                    </label>
                                    <textarea
                                        id="report-details"
                                        value={details}
                                        onChange={(event) =>
                                            setDetails(event.target.value)
                                        }
                                        rows={3}
                                        maxLength={1000}
                                        placeholder="Describe the issue..."
                                        className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 dark:border-gray-700 dark:bg-gray-800 dark:focus:ring-yellow-950"
                                    />
                                </div>
                            )}
                        </div>

                        <footer className="flex shrink-0 justify-end border-t border-gray-200 p-4 dark:border-gray-800 sm:px-6">
                            <button
                                type="button"
                                onClick={handleContinue}
                                disabled={!canContinue}
                                className="min-w-28 cursor-pointer rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 dark:disabled:bg-gray-700 dark:disabled:text-gray-500"
                            >
                                Next
                            </button>
                        </footer>
                    </>
                ) : (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                            <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                                You’re reporting this listing because:
                            </p>
                            <p className="mt-3 font-semibold">{selectedReason}</p>
                            {isOtherReason && (
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600 dark:text-gray-300">
                                    {details.trim()}
                                </p>
                            )}
                        </div>

                        <footer className="flex shrink-0 items-center justify-between border-t border-gray-200 p-4 dark:border-gray-800 sm:px-6">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={onSuccess}
                                className="cursor-pointer rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                            >
                                Submit report
                            </button>
                        </footer>
                    </>
                )}
            </section>
        </div>
    );
}

function TourBookingModal({
                              onClose,
                              onSuccess,
                              initialTourType,
                          }: {
    onClose: () => void;
    onSuccess: () => void;
    initialTourType: TourType;
}) {
    const [step, setStep] = useState<1 | 2>(1);
    const [dates, setDates] = useState<TourDate[]>([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("");
    const [tourType, setTourType] = useState<TourType>(initialTourType);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    useEffect(() => {
        const today = new Date();
        const nextDates = Array.from({ length: 15 }, (_, index) => {
            const date = new Date(today);
            date.setDate(today.getDate() + index + 1);

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            return {
                weekday: new Intl.DateTimeFormat("en", {
                    weekday: "short",
                }).format(date),
                date: new Intl.DateTimeFormat("en", {
                    month: "short",
                    day: "numeric",
                }).format(date),
                label: `${year}-${month}-${day}`,
            };
        });

        setDates(nextDates);
    }, []);

    function handleContinue() {
        if (!selectedDate || !selectedTime) {
            setToast({
                type: "error",
                message: "Please select a tour date and time.",
            });
            return;
        }

        setToast(null);
        setStep(2);
    }

    function handleScheduleTour(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();

        if (!name || !email || !phone) {
            setToast({
                type: "error",
                message: "Please fill in your name, email, and phone number.",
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

        const phoneDigits = phone.replace(/\D/g, "");
        if (phoneDigits.length < 7 || phoneDigits.length > 15) {
            setToast({
                type: "error",
                message: "Please enter a valid phone number.",
            });
            return;
        }

        onSuccess();
    }

    const chosenDate = dates.find((date) => date.label === selectedDate);

    return (
        <div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3 sm:p-5"
            onClick={onClose}
        >
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="tour-modal-title"
                className="flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100"
                onClick={(event) => event.stopPropagation()}
            >
                <header className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800 sm:px-5">
                    <h2
                        id="tour-modal-title"
                        className="text-lg font-bold sm:text-xl"
                    >
                        Book a tour
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close booking dialog"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <X size={20} />
                    </button>
                </header>

                {step === 1 ? (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                            <div className="flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-800">
                                <div
                                    className="h-20 w-28 shrink-0 rounded-lg bg-cover bg-center sm:w-36"
                                    style={{
                                        backgroundImage:
                                            'url("https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=800&q=85")',
                                    }}
                                />
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                        Property details
                                    </p>
                                    <p className="mt-1 font-semibold">
                                        StayFinder property
                                    </p>
                                    <p className="text-sm">Accra, Ghana</p>
                                </div>
                            </div>

                            <div className="mt-4">
                                <div className="grid grid-cols-2 gap-2">
                                    {(["In-person", "Online"] as const).map(
                                        (type) => {
                                            const isSelected = tourType === type;

                                            return (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() =>
                                                        setTourType(type)
                                                    }
                                                    aria-pressed={isSelected}
                                                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                                                        isSelected
                                                            ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950"
                                                            : "border-gray-300 hover:border-yellow-500 dark:border-gray-700"
                                                    }`}
                                                >
                                                    {type === "In-person"
                                                        ? "In-person tour"
                                                        : "Online tour"}
                                                </button>
                                            );
                                        },
                                    )}
                                </div>

                                {tourType === "Online" && (
                                    <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">
                                        Live online tour led by the advertiser.
                                    </p>
                                )}

                                <h3 className="mt-4 text-lg font-bold sm:text-xl">
                                    Select a tour date and time
                                </h3>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                                    Your tour will be booked after confirming
                                    your contact details.
                                </p>

                                <div className="mt-4 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                    {dates.map((date) => {
                                        const isSelected =
                                            selectedDate === date.label;

                                        return (
                                            <button
                                                key={date.label}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedDate(date.label)
                                                }
                                                aria-pressed={isSelected}
                                                className={`flex min-w-[105px] shrink-0 snap-start flex-col items-center justify-center rounded-xl border-2 px-3 py-3 transition ${
                                                    isSelected
                                                        ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950"
                                                        : "border-gray-300 bg-white hover:border-yellow-500 dark:border-gray-700 dark:bg-gray-900"
                                                }`}
                                            >
                                                <span className="font-bold">
                                                    {date.weekday}
                                                </span>
                                                <span className="mt-0.5 text-xs font-semibold">
                                                    {date.date}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <label
                                    htmlFor="tour-time"
                                    className="mb-1.5 mt-3 block text-sm font-semibold"
                                >
                                    Available time
                                </label>
                                <select
                                    id="tour-time"
                                    value={selectedTime}
                                    onChange={(event) =>
                                        setSelectedTime(event.target.value)
                                    }
                                    className="w-full cursor-pointer rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-yellow-950"
                                >
                                    <option value="" disabled>
                                        Select a time
                                    </option>
                                    {tourTimes.map((time) => (
                                        <option key={time} value={time}>
                                            {time}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <footer className="shrink-0 border-t border-gray-200 p-3 dark:border-gray-800 sm:px-5">
                            <button
                                type="button"
                                onClick={handleContinue}
                                className="w-full cursor-pointer rounded-xl bg-yellow-400 py-3 text-sm font-bold text-gray-900 transition hover:bg-yellow-500"
                            >
                                Next
                            </button>
                        </footer>
                    </>
                ) : (
                    <form
                        onSubmit={handleScheduleTour}
                        noValidate
                        className="flex min-h-0 flex-1 flex-col"
                    >
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
                            <div className="rounded-xl bg-yellow-50 p-3 text-sm dark:bg-yellow-950/40">
                                <p className="font-semibold">
                                    {tourType === "In-person"
                                        ? "In-person tour"
                                        : "Online tour"}{" "}
                                    appointment
                                </p>
                                <p className="mt-1 text-gray-600 dark:text-gray-300">
                                    {chosenDate
                                        ? `${chosenDate.weekday}, ${chosenDate.date}`
                                        : ""}{" "}
                                    · {selectedTime}
                                </p>
                                {tourType === "Online" && (
                                    <p className="mt-1 text-gray-600 dark:text-gray-300">
                                        Live online tour led by the advertiser.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="tour-name"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    First &amp; last name{" "}
                                    <span className="text-red-600">*</span>
                                </label>
                                <input
                                    id="tour-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Your full name"
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-yellow-950"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="tour-email"
                                        className="mb-1.5 block text-sm font-semibold"
                                    >
                                        Email{" "}
                                        <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="tour-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-yellow-950"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="tour-phone"
                                        className="mb-1.5 block text-sm font-semibold"
                                    >
                                        Phone{" "}
                                        <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="tour-phone"
                                        name="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        placeholder="+233 54 000 0000"
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-yellow-950"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="tour-message"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Message{" "}
                                    <span className="font-normal text-gray-500">
                                        (optional)
                                    </span>
                                </label>
                                <textarea
                                    id="tour-message"
                                    name="message"
                                    rows={3}
                                    defaultValue="I'm looking forward to touring with you!"
                                    className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-yellow-950"
                                />
                            </div>

                            <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
                                By contacting this property, you agree to our{" "}
                                <Link
                                    href="/terms"
                                    onClick={onClose}
                                    className="underline hover:text-yellow-600"
                                >
                                    Terms of Use
                                </Link>
                                .
                            </p>
                        </div>

                        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 p-3 dark:border-gray-800 sm:px-5">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-2 py-3 font-semibold text-yellow-700 transition hover:bg-yellow-50 dark:text-yellow-300 dark:hover:bg-gray-800"
                            >
                                <ArrowLeft size={20} />
                                Back
                            </button>

                            <button
                                type="submit"
                                className="cursor-pointer rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-gray-900 transition hover:bg-yellow-500"
                            >
                                Schedule tour
                            </button>
                        </footer>
                    </form>
                )}
            </section>
        </div>
    );
}

function Footer() {
    const [isWhatsAppOptionsOpen, setIsWhatsAppOptionsOpen] = useState(false);

    return (
        <footer className="mt-8 border-t border-gray-200 bg-white text-gray-900 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100">
            <div className="mx-auto max-w-7xl px-5 pb-0 pt-12 text-center md:px-6 md:text-left lg:pt-16">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Link
                            href="/"
                            className="flex items-center justify-center gap-2 text-xl font-bold md:justify-start"
                        >
                            <House
                                size={25}
                                className="text-yellow-500 dark:text-yellow-400"
                            />
                            StayFinder
                        </Link>

                        <p className="mx-auto mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400 md:mx-0">
                            Find comfortable, affordable, and reliable
                            accommodation for your next stay.
                        </p>

                        <div className="mt-6 flex items-center justify-center gap-3 md:justify-start">
                            <a
                                href="#"
                                aria-label="Facebook"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-yellow-400 dark:hover:text-gray-950"
                            >
                                <FacebookIcon />
                            </a>

                            <a
                                href="#"
                                aria-label="Instagram"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-yellow-400 dark:hover:text-gray-950"
                            >
                                <InstagramIcon />
                            </a>

                            <a
                                href="#"
                                aria-label="Twitter"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-yellow-400 dark:hover:text-gray-950"
                            >
                                <TwitterIcon />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider">
                            Explore
                        </h3>

                        <div className="mt-4 space-y-3 text-sm text-gray-500 dark:text-gray-400">
                            <Link
                                href="/properties"
                                className="block hover:text-yellow-500"
                            >
                                Find properties
                            </Link>
                            <Link
                                href="/properties?category=Hostels"
                                className="block hover:text-yellow-500"
                            >
                                Hostels
                            </Link>
                            <Link
                                href="/properties?category=Houses"
                                className="block hover:text-yellow-500"
                            >
                                Houses
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider">
                            StayFinder
                        </h3>

                        <div className="mt-4 space-y-3 text-sm text-gray-500 dark:text-gray-400">
                            <Link
                                href="/about"
                                className="block hover:text-yellow-500"
                            >
                                About us
                            </Link>
                            <Link
                                href="/help"
                                className="block hover:text-yellow-500"
                            >
                                Help Center
                            </Link>
                            <Link
                                href="/feedback"
                                className="block hover:text-yellow-500"
                            >
                                Send feedback
                            </Link>
                            <Link
                                href="/signup"
                                className="block hover:text-yellow-500"
                            >
                                Become an advertiser
                            </Link>
                            <Link
                                href="/privacy"
                                className="block hover:text-yellow-500"
                            >
                                Privacy policy
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider">
                            Contact us
                        </h3>

                        <div className="mt-4 space-y-4 text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-start justify-center gap-3 md:justify-start">
                                <MapPin
                                    size={18}
                                    className="mt-0.5 shrink-0 text-yellow-500 dark:text-yellow-400"
                                />
                                <span>Accra, Ghana</span>
                            </div>

                            <a
                                href="mailto:support@stayfinder.com"
                                className="flex cursor-pointer items-center justify-center gap-3 hover:text-yellow-500 md:justify-start"
                            >
                                <Mail
                                    size={18}
                                    className="text-yellow-500"
                                />
                                <span>support@stayfinder.com</span>
                            </a>

                            <div className="flex flex-col items-center gap-4 md:items-start">
                                <a
                                    href="tel:+233543877778"
                                    className="flex cursor-pointer items-center justify-center gap-3 hover:text-yellow-500 md:justify-start"
                                >
                                    <Phone
                                        size={18}
                                        className="shrink-0 text-yellow-500"
                                    />
                                    <span>+233 54 387 7778</span>
                                </a>

                                <a
                                    href="tel:+233245851838"
                                    className="flex cursor-pointer items-center justify-center gap-3 hover:text-yellow-500 md:justify-start"
                                >
                                    <Phone
                                        size={18}
                                        className="shrink-0 text-yellow-500"
                                    />
                                    <span>+233 24 585 1838</span>
                                </a>
                            </div>

                            <div className="relative flex flex-col items-center md:items-start">
                                <button
                                    type="button"
                                    aria-expanded={isWhatsAppOptionsOpen}
                                    onClick={() =>
                                        setIsWhatsAppOptionsOpen(
                                            (isOpen) => !isOpen,
                                        )
                                    }
                                    className="flex cursor-pointer items-center justify-center gap-3 text-green-600 transition hover:text-yellow-500 dark:text-green-400 dark:hover:text-yellow-400 md:justify-start"
                                >
                                    <WhatsAppIcon />
                                    <span>WhatsApp us</span>
                                </button>

                                {isWhatsAppOptionsOpen && (
                                    <div className="mt-2 w-fit rounded-xl border border-gray-200 bg-white p-2 text-left shadow-lg dark:border-gray-700 dark:bg-gray-900">
                                        <a
                                            href="https://wa.me/233543877778"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                                        >
                                            +233 54 387 7778
                                        </a>
                                        <a
                                            href="https://wa.me/233245851838"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                                        >
                                            +233 24 585 1838
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 border-t border-gray-200 pb-24 pt-5 dark:border-gray-800 md:pb-4 md:pt-6">
                    <div className="flex flex-col items-center gap-2 text-center text-xs text-gray-500 dark:text-gray-400 sm:flex-row sm:justify-between sm:gap-4 sm:text-sm">
                        <p className="text-xs font-medium sm:text-sm">
                            © 2026 StayFinder. All rights reserved.
                        </p>

                        <div className="flex justify-center gap-4 text-xs font-medium sm:gap-6 sm:text-sm">
                            <Link
                                href="/terms"
                                className="hover:text-yellow-500"
                            >
                                Terms
                            </Link>
                            <Link
                                href="/privacy"
                                className="hover:text-yellow-500"
                            >
                                Privacy
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default function PropertyDetailPage() {
    const router = useRouter();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isTourBookingOpen, setIsTourBookingOpen] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);
    const [selectedTourType, setSelectedTourType] =
        useState<TourType>("In-person");
    const [shouldBookTourAfterLogin, setShouldBookTourAfterLogin] =
        useState(false);
    const [shouldMessageAfterLogin, setShouldMessageAfterLogin] =
        useState(false);
    const [shouldReportAfterLogin, setShouldReportAfterLogin] =
        useState(false);
    const [bookingToast, setBookingToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    function handleLogout() {
        setIsLoggedIn(false);
        setIsMenuOpen(false);
    }

    function handleBookTour() {
        if (!isLoggedIn) {
            setShouldBookTourAfterLogin(true);
            setIsLoginOpen(true);
            return;
        }

        setIsTourBookingOpen(true);
    }

    function handleSendMessage() {
        if (!isLoggedIn) {
            setShouldMessageAfterLogin(true);
            setIsLoginOpen(true);
            return;
        }

        router.push("/messages");
    }

    function handleReportListing() {
        if (!isLoggedIn) {
            setShouldReportAfterLogin(true);
            setIsLoginOpen(true);
            return;
        }

        setIsReportOpen(true);
    }

    function handleLoginClose() {
        setIsLoginOpen(false);
        setShouldBookTourAfterLogin(false);
        setShouldMessageAfterLogin(false);
        setShouldReportAfterLogin(false);
    }

    function handleLoginSuccess() {
        setIsLoggedIn(true);
        setIsLoginOpen(false);

        if (shouldReportAfterLogin) {
            setShouldReportAfterLogin(false);
            setIsReportOpen(true);
            return;
        }

        if (shouldMessageAfterLogin) {
            setShouldMessageAfterLogin(false);
            router.push("/messages");
            return;
        }

        if (shouldBookTourAfterLogin) {
            setShouldBookTourAfterLogin(false);
            setIsTourBookingOpen(true);
        }
    }

    function handleReportSuccess() {
        setIsReportOpen(false);
        setBookingToast({
            type: "success",
            message:
                "Thanks for reporting this listing. Our team will review it.",
        });
    }

    return (
        <main className="min-h-screen bg-white pb-0 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <ThemeToggle />

            {bookingToast && (
                <Toast
                    type={bookingToast.type}
                    message={bookingToast.message}
                    onClose={() => setBookingToast(null)}
                />
            )}

            {isMenuOpen && (
                <div
                    className="fixed inset-0 z-[70]"
                    onClick={() => setIsMenuOpen(false)}
                >
                    <div
                        className="absolute right-4 top-20 w-[290px] rounded-2xl bg-white p-3 shadow-2xl dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {isLoggedIn ? (
                            <>
                                <Link
                                    href="/properties?category=Favorites"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <Heart size={21} />
                                    <span>Wishlists</span>
                                </Link>

                                <Link
                                    href="/messages"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <MessageCircle size={21} />
                                    <span>Messages</span>
                                </Link>

                                <Link
                                    href="/profile"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <UserCircle size={21} />
                                    <span>Profile</span>
                                </Link>

                                <Link
                                    href="/notifications"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <Bell size={21} />
                                    <span>Notifications</span>
                                </Link>

                                <Link
                                    href="/account-settings"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <Settings size={21} />
                                    <span>Account settings</span>
                                </Link>

                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                                <Link
                                    href="/help"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </Link>

                                <Link
                                    href="/feedback"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <MessageSquare size={21} />
                                    <span>Feedback</span>
                                </Link>

                                <ThemeToggle variant="menu" />

                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <LogOut size={21} />
                                    <span>Log out</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/help"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </Link>

                                <Link
                                    href="/feedback"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <MessageSquare size={21} />
                                    <span>Feedback</span>
                                </Link>

                                <ThemeToggle variant="menu" />

                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                                <Link
                                    href="/signup"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <BriefcaseBusiness size={21} />
                                    <span>Become an Advertiser</span>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        setIsLoginOpen(true);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <LogIn size={21} />
                                    <span>Log in or sign up</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {isLoginOpen && (
                <LoginModal
                    onClose={handleLoginClose}
                    onLoginSuccess={handleLoginSuccess}
                />
            )}

            {isTourBookingOpen && (
                <TourBookingModal
                    initialTourType={selectedTourType}
                    onClose={() => setIsTourBookingOpen(false)}
                    onSuccess={() => {
                        setIsTourBookingOpen(false);
                        setBookingToast({
                            type: "success",
                            message:
                                "Your tour request was submitted successfully. We’ll be in touch soon!",
                        });
                    }}
                />
            )}

            {isReportOpen && (
                <ReportListingModal
                    onClose={() => setIsReportOpen(false)}
                    onSuccess={handleReportSuccess}
                />
            )}

            <header className="sticky top-0 z-40 bg-white backdrop-blur dark:bg-gray-950">
                <div className="relative mx-auto hidden h-24 max-w-7xl items-center justify-between gap-8 px-6 md:flex">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-2xl font-bold"
                    >
                        <House size={30} className="text-yellow-500" />
                        StayFinder
                    </Link>

                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                        <button
                            type="button"
                            onClick={handleBookTour}
                            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-yellow-400 px-6 text-sm font-semibold text-gray-900 transition hover:bg-yellow-500"
                        >
                            <CalendarDays size={18} />
                            <span>Book a tour</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        {isLoggedIn ? (
                            <Link
                                href="/profile"
                                aria-label="Open profile"
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                            >
                                <UserCircle size={21} />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsLoginOpen(true)}
                                aria-label="Open login"
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                            >
                                <UserCircle size={21} />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((current) => !current)}
                            aria-label="Open menu"
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                        >
                            {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 md:hidden">
                    <Link
                        href="/"
                        aria-label="Back to home"
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <ArrowLeft size={22} />
                    </Link>

                    <button
                        type="button"
                        onClick={handleBookTour}
                        className="flex h-12 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-yellow-400 px-4 text-sm font-semibold text-gray-900 transition hover:bg-yellow-500"
                    >
                        <CalendarDays size={18} className="shrink-0" />
                        <span>Book a tour</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((current) => !current)}
                        aria-label="Open menu"
                        className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </header>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-8">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-semibold md:text-3xl">
                        Pabi Villa
                    </h1>

                    <div className="flex shrink-0 items-center gap-4">
                        <button
                            type="button"
                            aria-label="Share Pabi Villa"
                            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium underline underline-offset-2"
                        >
                            <Share2 size={18} />
                            <span className="hidden sm:inline">Share</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsSaved((saved) => !saved)}
                            aria-pressed={isSaved}
                            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium underline underline-offset-2"
                        >
                            <Heart
                                size={19}
                                fill={isSaved ? "currentColor" : "none"}
                                className={isSaved ? "text-red-500" : ""}
                            />
                            <span>{isSaved ? "Saved" : "Save"}</span>
                        </button>
                    </div>
                </div>

                <div className="grid h-[300px] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-2xl md:h-[420px] md:grid-cols-4">
                    <div className="relative row-span-2 overflow-hidden bg-gray-200 md:col-span-2">
                        {propertyPhotos.map((photo, index) => (
                            <img
                                key={photo}
                                src={photo}
                                alt={`Pabi Villa photo ${index + 1}`}
                                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                                    activePhotoIndex === index
                                        ? "opacity-100"
                                        : "opacity-0"
                                }`}
                            />
                        ))}
                    </div>

                    {propertyPhotos.slice(1).map((photo, index) => (
                        <button
                            key={photo}
                            type="button"
                            aria-label={`Preview Pabi Villa photo ${index + 2}`}
                            onMouseEnter={() =>
                                setActivePhotoIndex(index + 1)
                            }
                            onMouseLeave={() => setActivePhotoIndex(0)}
                            onFocus={() => setActivePhotoIndex(index + 1)}
                            onBlur={() => setActivePhotoIndex(0)}
                            onClick={() =>
                                setActivePhotoIndex((currentIndex) =>
                                    currentIndex === index + 1
                                        ? 0
                                        : index + 1,
                                )
                            }
                            className={`cursor-pointer overflow-hidden bg-gray-200 ${
                                index === 3 ? "hidden md:block" : ""
                            }`}
                        >
                            <img
                                src={photo}
                                alt=""
                                className="h-full w-full object-cover transition duration-300 ease-out hover:scale-105 hover:brightness-95"
                            />
                        </button>
                    ))}
                </div>

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(360px,1fr)]">
                    <div>
                        <h2 className="text-xl font-semibold md:text-2xl">
                            Entire rental unit in Ga East, Ghana
                        </h2>
                        <p className="mt-1 text-base">
                            6 guests · 2 bedrooms · 2 beds · 2 baths
                        </p>
                        <p className="mt-2 text-sm font-medium">
                            ★ 5.0 ·{" "}
                            <a
                                href="#reviews"
                                className="underline underline-offset-2"
                            >
                                4 reviews
                            </a>
                        </p>

                        <div className="mt-8 space-y-6 border-t border-gray-200 pt-8 dark:border-gray-800">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
                                    <MapPin size={22} />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        In Ashongman Estate, Accra
                                    </h3>
                                    <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                        In Ashongman Estate, a residential area
                                        with local eateries and hospitals nearby
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
                                    <House size={23} />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        Equipped for a comfortable stay
                                    </h3>
                                    <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                        A fully equipped kitchen, air
                                        conditioning, free parking, and Wi-Fi in
                                        a secure compound
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 border-t border-gray-200 pt-6 dark:border-gray-800">
                                <div className="relative h-12 w-12 shrink-0">
                                    <img
                                        src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=85"
                                        alt="Patrick Otabil"
                                        className="h-12 w-12 rounded-full object-cover"
                                    />
                                    <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5">
                                        <VerifiedBadge />
                                    </span>
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        Patrick Otabil
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Listing posted by Patrick Otabil · 1
                                        year on StayFinder
                                    </p>
                                </div>
                            </div>

                            <p className="border-t border-gray-200 pt-6 text-sm leading-7 text-gray-700 dark:border-gray-800 dark:text-gray-300">
                                Pabi Villa offers a peaceful retreat in
                                Ashongman Estate, Accra, featuring modern
                                two-bedroom units with en suite rooms, a fully
                                equipped kitchen, living area, Wi-Fi, and secure
                                parking. Located just 25 minutes from Kotoka
                                Airport, and close to Melcom, Accra Mall,
                                Chicken Man, KFC, and local eateries. Nearby are
                                Ashongman Community and Atomic Hospitals. Enjoy
                                24-hour security, CCTV, and a standby car
                                service—perfect for families, groups, or
                                individuals seeking comfort and convenience.
                            </p>

                            <section className="border-t border-gray-200 pt-6 dark:border-gray-800">
                                <h2 className="text-xl font-semibold">
                                    What this place offers
                                </h2>

                                <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                                    {amenities.map((amenity) => {
                                        const AmenityIcon = amenity.icon;

                                        return (
                                            <li
                                                key={amenity.label}
                                                className={`flex items-center gap-4 text-sm sm:text-base ${
                                                    amenity.unavailable
                                                        ? "text-gray-500 line-through dark:text-gray-400"
                                                        : ""
                                                }`}
                                            >
                                                <AmenityIcon
                                                    size={23}
                                                    className="shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>{amenity.label}</span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>

                            <section
                                id="reviews"
                                className="border-t border-gray-200 pt-6 dark:border-gray-800"
                            >
                                <h2 className="text-xl font-semibold">
                                    <span aria-hidden="true">★</span> 5.0 · 4
                                    reviews
                                </h2>

                                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    <div className="border-gray-200 sm:border-r sm:pr-5 dark:border-gray-800">
                                        <h3 className="text-sm font-semibold">
                                            Overall rating
                                        </h3>
                                        <div className="mt-2 space-y-1">
                                            {[5, 4, 3, 2, 1].map((rating) => (
                                                <div
                                                    key={rating}
                                                    className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400"
                                                >
                                                    <span>{rating}</span>
                                                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                                        <div
                                                            className={`h-full rounded-full bg-gray-900 dark:bg-white ${
                                                                rating === 5
                                                                    ? "w-full"
                                                                    : "w-0"
                                                            }`}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {reviewCategories.map((category) => {
                                        const CategoryIcon = category.icon;

                                        return (
                                            <div
                                                key={category.label}
                                                className="flex items-center justify-between border-gray-200 sm:border-r sm:pr-5 dark:border-gray-800"
                                            >
                                                <div>
                                                    <h3 className="text-sm font-semibold">
                                                        {category.label}
                                                    </h3>
                                                    <p className="mt-1 text-sm">
                                                        5.0
                                                    </p>
                                                </div>
                                                <CategoryIcon
                                                    size={24}
                                                    aria-hidden="true"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-8 grid gap-7 border-t border-gray-200 pt-6 md:grid-cols-2 dark:border-gray-800">
                                    {guestReviews.map((review) => (
                                        <article key={`${review.name}-${review.comment}`}>
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                                                    alt=""
                                                    className="h-12 w-12 rounded-full object-cover"
                                                />
                                                <div>
                                                    <h3 className="text-sm font-semibold">
                                                        {review.name}
                                                    </h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        {review.location}
                                                    </p>
                                                </div>
                                            </div>
                                            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    ★★★★★
                                                </span>
                                                {" · "}
                                                {review.date}
                                                {" · "}
                                                {review.stay}
                                            </p>
                                            <p className="mt-2 text-sm leading-6">
                                                {review.comment}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>

                    <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
                        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-lg dark:border-gray-700 dark:bg-gray-900 md:p-7">
                            <h2 className="text-xl font-semibold">
                                Choose your tour type
                            </h2>

                            <div className="mt-5 grid grid-cols-2 gap-2">
                                {(["In-person", "Online"] as const).map(
                                    (type) => {
                                        const isSelected =
                                            selectedTourType === type;

                                        return (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedTourType(type)
                                                }
                                                aria-pressed={isSelected}
                                                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                                                    isSelected
                                                        ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950"
                                                        : "border-gray-300 hover:border-yellow-500 dark:border-gray-700"
                                                }`}
                                            >
                                                {type === "In-person"
                                                    ? "In-person tour"
                                                    : "Online tour"}
                                            </button>
                                        );
                                    },
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={handleBookTour}
                                className="mt-5 w-full cursor-pointer rounded-full bg-yellow-400 py-3.5 text-sm font-bold text-gray-900 transition hover:bg-yellow-500"
                            >
                                Book a tour
                            </button>

                            <button
                                type="button"
                                onClick={handleSendMessage}
                                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 py-3 text-sm font-semibold transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                            >
                                <MessageCircle size={18} />
                                Send message
                            </button>
                        </aside>

                        <button
                            type="button"
                            onClick={handleReportListing}
                            className="flex cursor-pointer items-center justify-center gap-3 text-sm font-medium text-gray-600 underline underline-offset-2 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                        >
                            <Flag size={17} />
                            Report this listing
                        </button>
                    </div>
                </div>
            </section>

            <Footer />

            <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-950 md:hidden">
                <Link
                    href="/"
                    className="flex cursor-pointer flex-col items-center gap-1 text-yellow-600"
                >
                    <Search size={22} />
                    <span className="text-xs font-medium">Explore</span>
                </Link>

                {isLoggedIn ? (
                    <>
                        <Link
                            href="/messages"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageCircle size={22} />
                            <span className="text-xs font-medium">
                                Messages
                            </span>
                        </Link>

                        <Link
                            href="/notifications"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <Bell size={22} />
                            <span className="text-xs font-medium">
                                Notifications
                            </span>
                        </Link>

                        <Link
                            href="/profile"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <UserCircle size={22} />
                            <span className="text-xs font-medium">Profile</span>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link
                            href="/feedback"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageSquare size={22} />
                            <span className="text-xs font-medium">
                                Feedback
                            </span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => setIsLoginOpen(true)}
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <UserCircle size={22} />
                            <span className="text-xs font-medium">Log in</span>
                        </button>
                    </>
                )}
            </nav>
        </main>
    );
}