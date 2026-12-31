"use client";

import {
    Suspense,
    useEffect,
    useState,
    type FormEvent,
    type TouchEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import {
    ArrowLeft,
    Bell,
    BedDouble,
    BookOpen,
    BriefcaseBusiness,
    Camera,
    Car,
    CarFront,
    CalendarDays,
    CircleHelp,
    Droplets,
    Eye,
    EyeOff,
    Flag,
    Heart,
    House,
    LayoutDashboard,
    Lightbulb,
    LockKeyhole,
    LogIn,
    LogOut,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    MessageSquare,
    Notebook,
    PawPrint,
    Pencil,
    Phone,
    Share2,
    Snowflake,
    Trash2,
    Tv,
    Utensils,
    Wifi,
    Wind,
    UserCircle,
    X,
} from "lucide-react";
import Toast, { type ToastType } from "../../components/toast";
import ThemeToggle from "../../components/theme-toggle";
import logo from "../../image/stayfinder_icon.svg";
import { supabase } from "../../lib/supabase/client";

type TourType = "In-person" | "Online";
type Role = "seeker" | "advertiser" | "admin";
type ReportTarget = "listing" | "user";

type TourBooking = {
    id?: string;
    date: string;
    time: string;
    type: TourType;
    name: string;
    email: string;
    phone: string;
    message: string;
};

type ReportReason =
    | "It’s inaccurate or incorrect"
    | "It’s not a real place to stay"
    | "It’s a scam"
    | "It’s offensive"
    | "It’s something else";

type GuestReview = {
    id: string;
    userId: string | null;
    name: string;
    location: string;
    image: string | null;
    date: string;
    stay: string;
    comment: string;
    rating: number;
    edited?: boolean;
    editedAt?: string;
};

type UserAccount = {
    id: string;
    fullName: string;
};

type Property = {
    id: number;
    title: string;
    subtitle: string;
    details: string;
    price: string;
    period: string;
    rating: string;
    image: string;
    availability: "Available now" | "Fully booked";
    ownerId: string | null;
    location: string | null;
    description: string | null;
    genderLine: string | null;
    hostName: string | null;
    hostImage: string | null;
    amenities: string[];
};

type PropertyRow = {
    id: number;
    title: string;
    subtitle: string;
    details: string;
    price: string;
    price_period: string;
    rating: string;
    reviews: number;
    image: string;
    availability: "Available now" | "Fully booked";
    owner_id: string | null;
    location: string | null;
    description: string | null;
    gender_line: string | null;
    host_name: string | null;
    host_image: string | null;
    amenities: string[] | null;
};

type PhotoRow = {
    id: number;
    url: string;
    position: number;
};

type ReviewRow = {
    id: string;
    user_id: string | null;
    name: string;
    location: string;
    image: string | null;
    rating: number;
    comment: string;
    stay: string;
    created_at: string;
    updated_at: string;
};

type TourBookingRow = {
    id: string;
    tour_date: string;
    tour_time: string;
    tour_type: TourType;
    name: string;
    email: string;
    phone: string;
    message: string;
};

type Listing = {
    id: number;
    title: string;
    subtitle: string;
    details: string;
    price: string;
    period: string;
    rating: string;
    reviews: number;
    image: string;
};

type NotificationItem = {
    id: string;
    title: string;
    message?: string;
    isRead: boolean;
};

type NotificationRow = {
    id: string;
    title: string;
    message: string | null;
    is_read: boolean;
};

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

const fallbackProfileImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=85";

const amenityIcons: Record<string, typeof House> = {
    "Wi-Fi": Wifi,
    "Air conditioning": Wind,
    "Allows pets": PawPrint,
    "Kitchen": Utensils,
    "Parking": Car,
    "Free water": Droplets,
    "Free light": Lightbulb,
    "Study area": BookOpen,
    "Bed": BedDouble,
    "Free parking on premises": CarFront,
    "TV": Tv,
    "Fridge": Snowflake,
    "Study room": Notebook,
    "Exterior security cameras on property": Camera,
};

function mapProperty(row: PropertyRow): Property {
    return {
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        details: row.details,
        price: row.price,
        period: row.price_period,
        rating: row.rating,
        image: row.image,
        availability: row.availability,
        ownerId: row.owner_id,
        location: row.location,
        description: row.description,
        genderLine: row.gender_line,
        hostName: row.host_name,
        hostImage: row.host_image,
        amenities: row.amenities ?? [],
    };
}

function mapListing(row: PropertyRow): Listing {
    return {
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        details: row.details,
        price: row.price,
        period: row.price_period,
        rating: row.rating,
        reviews: row.reviews,
        image: row.image,
    };
}

function mapReview(row: ReviewRow): GuestReview {
    const createdDate = new Date(row.created_at);
    const updatedDate = new Date(row.updated_at);
    const dateFormatter = new Intl.DateTimeFormat("en", {
        month: "long",
        year: "numeric",
    });

    return {
        id: row.id,
        userId: row.user_id,
        name: row.name,
        location: row.location,
        image: row.image,
        date: dateFormatter.format(createdDate),
        stay: row.stay,
        comment: row.comment,
        rating: row.rating,
        edited: updatedDate.getTime() > createdDate.getTime(),
        editedAt: updatedDate.getTime() > createdDate.getTime()
            ? dateFormatter.format(updatedDate)
            : undefined,
    };
}

function mapTourBooking(row: TourBookingRow): TourBooking {
    return {
        id: row.id,
        date: row.tour_date,
        time: row.tour_time,
        type: row.tour_type,
        name: row.name,
        email: row.email,
        phone: row.phone,
        message: row.message,
    };
}

function mapNotification(row: NotificationRow): NotificationItem {
    return {
        id: row.id,
        title: row.title,
        message: row.message ?? undefined,
        isRead: row.is_read,
    };
}

function formatTourDate(dateLabel: string) {
    const date = new Date(`${dateLabel}T00:00:00`);

    return new Intl.DateTimeFormat("en", {
        weekday: "short",
        month: "short",
        day: "numeric",
    }).format(date);
}

async function createNotification({
                                      userId,
                                      title,
                                      message,
                                  }: {
    userId: string;
    title: string;
    message: string;
}) {
    const { data, error } = await supabase
        .from("notifications")
        .insert({
            user_id: userId,
            title,
            message,
            is_read: false,
        })
        .select()
        .single();

    if (error || !data) {
        if (error) console.error(error.message);
        return null;
    }

    return mapNotification(data as NotificationRow);
}

function VerifiedBadge() {
    return (
        <svg viewBox="0 0 24 24" role="img" aria-label="Verified host" className="h-4 w-4">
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
            <path fill="#4285F4" d="M21.35 12.27c0-.74-.07-1.45-.2-2.13H12v4.03h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.29Z" />
            <path fill="#34A853" d="M12 21.75c2.63 0 4.84-.87 6.45-2.35l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.28v2.53A9.74 9.74 0 0 0 12 21.75Z" />
            <path fill="#FBBC05" d="M6.53 13.84A5.86 5.86 0 0 1 6.22 12c0-.64.11-1.26.31-1.84V7.63H3.28A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.06 1.03 4.37l3.25-2.53Z" />
            <path fill="#EA4335" d="M12 6.13c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.23 14.63 2.25 12 2.25a9.74 9.74 0 0 0-8.72 5.38l3.25 2.53c.77-2.31 2.93-4.03 5.47-4.03Z" />
        </svg>
    );
}

function AppleIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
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
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.52 3.48A11.83 11.83 0 0 0 12.08 0C5.53 0 .2 5.33.2 11.88c0 2.09.55 4.13 1.59 5.92L.1 23.9l6.24-1.64a11.85 11.85 0 0 0 5.74 1.47h.01c6.54 0 11.87-5.33 11.87-11.88 0-3.17-1.23-6.15-3.44-8.37Zm-8.44 18.2h-.01a9.82 9.82 0 0 1-5.01-1.37l-.36-.21-3.7.97.99-3.6-.23-.37a9.85 9.85 0 0 1-1.51-5.22C2.25 6.45 6.66 2.04 12.08 2.04a9.78 9.78 0 0 1 6.97 2.89 9.82 9.82 0 0 1 2.89 6.99c0 5.42-4.41 9.76-9.86 9.76Zm5.39-7.33c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.24-.46-2.36-1.47-.87-.78-1.46-1.74-1.63-2.04-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.08 4.5.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        </svg>
    );
}

function NotificationsButton({
                                 isOpen,
                                 unreadCount,
                                 onClick,
                             }: {
    isOpen: boolean;
    unreadCount: number;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Open notifications"
            aria-expanded={isOpen}
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800 md:h-11 md:w-11"
        >
            <Bell size={18} />
            {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </button>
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
    const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setToast(null);

        if (isSubmitting) return;

        const formData = new FormData(event.currentTarget);
        const email = String(formData.get("email") ?? "").trim();
        const password = String(formData.get("password") ?? "");

        if (!email || !password) {
            setToast({ type: "error", message: "Please enter your email and password." });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setToast({ type: "error", message: "Please enter a valid email address." });
            return;
        }

        if (password.length < 6) {
            setToast({ type: "error", message: "Your password must be at least 6 characters." });
            return;
        }

        setIsSubmitting(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });

            if (error) {
                setToast({
                    type: "error",
                    message: error.message === "Email not confirmed"
                        ? "Please confirm your email before logging in."
                        : error.message,
                });
                return;
            }

            onLoginSuccess();
        } catch (error) {
            setToast({
                type: "error",
                message: error instanceof Error ? error.message : "Something went wrong.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6" onClick={onClose}>
            {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
            <div className="relative my-auto w-full max-w-sm rounded-3xl bg-white px-5 py-6 shadow-2xl dark:bg-gray-950 sm:px-7" onClick={(event) => event.stopPropagation()}>
                <button type="button" onClick={onClose} aria-label="Close login" className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                    <X size={18} />
                </button>
                <Link href="/" onClick={onClose} className="mb-3 flex justify-center" aria-label="StayFinder home">
                    <Image src={logo} alt="StayFinder" width={60} height={60} priority className="h-12 w-12 object-contain" />
                </Link>
                <div className="mb-5 text-center">
                    <h2 className="text-xl font-bold">Log in to StayFinder</h2>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">Welcome back. Enter your details to continue.</p>
                </div>
                <form onSubmit={handleLogin} noValidate className="space-y-3">
                    <div>
                        <label htmlFor="popup-email" className="mb-2 block text-sm font-semibold">Email address</label>
                        <div className="relative">
                            <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input id="popup-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" className="h-11 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-4 text-sm outline-none focus:border-amber-500 dark:border-gray-700 dark:bg-gray-900" />
                        </div>
                    </div>
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="popup-password" className="block text-sm font-semibold">Password</label>
                            <Link href="/forgot-password" onClick={onClose} className="cursor-pointer text-sm font-semibold text-amber-700 dark:text-amber-400">Forgot password?</Link>
                        </div>
                        <div className="relative">
                            <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input id="popup-password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" className="h-11 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-12 text-sm outline-none focus:border-amber-500 dark:border-gray-700 dark:bg-gray-900" />
                            <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-amber-400 px-5 text-sm font-bold text-gray-950 disabled:cursor-not-allowed disabled:opacity-60">
                        {isSubmitting ? "Signing in..." : "Log in"}
                    </button>
                </form>
                <div className="my-4 flex items-center gap-4">
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Or continue with</span>
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setToast({ type: "error", message: "Google login is not connected yet." })} className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 text-sm font-semibold dark:border-gray-700">
                        <GoogleIcon /><span>Google</span>
                    </button>
                    <button type="button" onClick={() => setToast({ type: "error", message: "Apple login is not connected yet." })} className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 text-sm font-semibold dark:border-gray-700">
                        <AppleIcon /><span>Apple</span>
                    </button>
                </div>
                <p className="mt-5 text-center text-sm text-gray-600 dark:text-gray-300">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" onClick={onClose} className="cursor-pointer font-bold text-amber-700 dark:text-amber-400">Create an account</Link>
                </p>
            </div>
        </div>
    );
}

function ReportModal({
                         target,
                         reportedName,
                         onClose,
                         onSuccess,
                     }: {
    target: ReportTarget;
    reportedName: string;
    onClose: () => void;
    onSuccess: (reason: ReportReason, details: string) => Promise<void>;
}) {
    const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
    const [details, setDetails] = useState("");
    const [step, setStep] = useState<1 | 2>(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const isOtherReason = selectedReason === "It’s something else";
    const canContinue = selectedReason !== null && (!isOtherReason || details.trim().length > 0);

    async function handleSubmit() {
        if (!selectedReason || !canContinue) return;

        setIsSubmitting(true);
        setError("");

        try {
            await onSuccess(selectedReason, details.trim());
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Unable to submit report.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 sm:items-center sm:p-5" onClick={onClose}>
            <section role="dialog" aria-modal="true" className="flex max-h-[82vh] w-full max-w-lg flex-col rounded-t-2xl bg-white p-5 text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100 sm:rounded-2xl" onClick={(event) => event.stopPropagation()}>
                <header className="shrink-0 border-b border-gray-200 pb-4 dark:border-gray-800">
                    <button type="button" onClick={onClose} aria-label="Close report dialog" className="mb-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                        <X size={19} />
                    </button>
                    <h2 className="text-lg font-bold">
                        {step === 1 ? `Why are you reporting ${target === "user" ? reportedName : "this listing"}?` : "Review your report"}
                    </h2>
                </header>

                {step === 1 ? (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto py-4">
                            <fieldset>
                                <legend className="sr-only">Choose a reason for reporting</legend>
                                {reportReasons.map((reason) => (
                                    <label key={reason} className="flex cursor-pointer items-center justify-between gap-4 border-b border-gray-200 py-4 text-sm dark:border-gray-800">
                                        <span>{reason}</span>
                                        <input type="radio" name="report-reason" checked={selectedReason === reason} onChange={() => setSelectedReason(reason)} className="h-5 w-5 accent-gray-900" />
                                    </label>
                                ))}
                            </fieldset>
                            {isOtherReason && (
                                <div className="py-4">
                                    <label htmlFor="report-details" className="mb-2 block text-sm font-semibold">Tell us why you’re reporting this</label>
                                    <textarea id="report-details" value={details} onChange={(event) => setDetails(event.target.value)} rows={3} maxLength={1000} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-800" />
                                </div>
                            )}
                        </div>
                        <footer className="flex shrink-0 justify-end border-t border-gray-200 pt-4 dark:border-gray-800">
                            <button type="button" onClick={() => setStep(2)} disabled={!canContinue} className="cursor-pointer rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 dark:bg-white dark:text-gray-900">
                                Next
                            </button>
                        </footer>
                    </>
                ) : (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto py-5">
                            <p className="text-sm text-gray-600 dark:text-gray-300">You’re reporting {target === "user" ? reportedName : "this listing"} because:</p>
                            <p className="mt-3 font-semibold">{selectedReason}</p>
                            {isOtherReason && <p className="mt-2 whitespace-pre-wrap text-sm">{details.trim()}</p>}
                            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
                        </div>
                        <footer className="flex shrink-0 items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-800">
                            <button type="button" onClick={() => setStep(1)} className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold">Back</button>
                            <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="cursor-pointer rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-gray-900">
                                {isSubmitting ? "Submitting..." : "Submit report"}
                            </button>
                        </footer>
                    </>
                )}
            </section>
        </div>
    );
}

function TourBookingModal({
                              propertyImage,
                              propertyTitle,
                              onClose,
                              onSuccess,
                              initialTourType,
                              existingBooking,
                          }: {
    propertyImage: string;
    propertyTitle: string;
    onClose: () => void;
    onSuccess: (booking: TourBooking) => Promise<void>;
    initialTourType: TourType;
    existingBooking: TourBooking | null;
}) {
    const [step, setStep] = useState<1 | 2>(1);
    const [dates, setDates] = useState<{ weekday: string; date: string; label: string }[]>([]);
    const [selectedDate, setSelectedDate] = useState(existingBooking?.date ?? "");
    const [selectedTime, setSelectedTime] = useState(existingBooking?.time ?? "");
    const [tourType, setTourType] = useState<TourType>(existingBooking?.type ?? initialTourType);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

    useEffect(() => {
        const today = new Date();
        const nextDates = Array.from({ length: 15 }, (_, index) => {
            const date = new Date(today);
            date.setDate(today.getDate() + index + 1);

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            return {
                weekday: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
                date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date),
                label: `${year}-${month}-${day}`,
            };
        });

        if (existingBooking && !nextDates.some((date) => date.label === existingBooking.date)) {
            nextDates.unshift({
                weekday: "Current",
                date: formatTourDate(existingBooking.date),
                label: existingBooking.date,
            });
        }

        setDates(nextDates);
    }, [existingBooking]);

    function handleContinue() {
        if (!selectedDate || !selectedTime) {
            setToast({ type: "error", message: "Please select a tour date and time." });
            return;
        }

        setToast(null);
        setStep(2);
    }

    async function handleScheduleTour(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();
        const message = String(formData.get("message") ?? "").trim();

        if (!name || !email || !phone) {
            setToast({ type: "error", message: "Please fill in your name, email, and phone number." });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setToast({ type: "error", message: "Please enter a valid email address." });
            return;
        }

        const phoneDigits = phone.replace(/\D/g, "");
        if (phoneDigits.length < 7 || phoneDigits.length > 15) {
            setToast({ type: "error", message: "Please enter a valid phone number." });
            return;
        }

        setIsSubmitting(true);

        try {
            await onSuccess({ date: selectedDate, time: selectedTime, type: tourType, name, email, phone, message });
        } catch (error) {
            setToast({
                type: "error",
                message: error instanceof Error ? error.message : "Unable to save tour.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    const chosenDate = dates.find((date) => date.label === selectedDate);

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3 sm:p-5" onClick={onClose}>
            {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
            <section role="dialog" aria-modal="true" className="flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100" onClick={(event) => event.stopPropagation()}>
                <header className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
                    <h2 className="text-lg font-bold">{existingBooking ? "Edit your tour" : "Book a tour"}</h2>
                    <button type="button" onClick={onClose} aria-label="Close booking dialog" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                        <X size={20} />
                    </button>
                </header>

                {step === 1 ? (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                            <div className="flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-800">
                                <div className="h-20 w-28 shrink-0 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url("${propertyImage}")` }} />
                                <div>
                                    <p className="text-xs font-semibold text-gray-500">Property details</p>
                                    <p className="mt-1 font-semibold">{propertyTitle}</p>
                                </div>
                            </div>

                            <div className="mt-4">
                                <div className="grid grid-cols-2 gap-2">
                                    {(["In-person", "Online"] as const).map((type) => (
                                        <button key={type} type="button" onClick={() => setTourType(type)} aria-pressed={tourType === type} className={`cursor-pointer rounded-xl border px-3 py-2 text-sm font-semibold ${tourType === type ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950" : "border-gray-300 dark:border-gray-700"}`}>
                                            {type} tour
                                        </button>
                                    ))}
                                </div>

                                <h3 className="mt-4 text-lg font-bold">Select a tour date and time</h3>
                                <div className="mt-4 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
                                    {dates.map((date) => (
                                        <button key={date.label} type="button" onClick={() => setSelectedDate(date.label)} aria-pressed={selectedDate === date.label} className={`flex min-w-[105px] shrink-0 cursor-pointer flex-col items-center rounded-xl border-2 px-3 py-3 ${selectedDate === date.label ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950" : "border-gray-300 dark:border-gray-700"}`}>
                                            <span className="font-bold">{date.weekday}</span>
                                            <span className="mt-0.5 text-xs">{date.date}</span>
                                        </button>
                                    ))}
                                </div>

                                <label htmlFor="tour-time" className="mb-1.5 mt-3 block text-sm font-semibold">Available time</label>
                                <select id="tour-time" value={selectedTime} onChange={(event) => setSelectedTime(event.target.value)} className="w-full cursor-pointer rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                                    <option value="" disabled>Select a time</option>
                                    {tourTimes.map((time) => <option key={time} value={time}>{time}</option>)}
                                </select>
                            </div>
                        </div>
                        <footer className="shrink-0 border-t border-gray-200 p-3 dark:border-gray-800">
                            <button type="button" onClick={handleContinue} className="w-full cursor-pointer rounded-xl bg-yellow-400 py-3 text-sm font-bold">Next</button>
                        </footer>
                    </>
                ) : (
                    <form onSubmit={handleScheduleTour} noValidate className="flex min-h-0 flex-1 flex-col">
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5">
                            <div className="rounded-xl bg-yellow-50 p-3 text-sm dark:bg-yellow-950/40">
                                <p className="font-semibold">{tourType} tour appointment</p>
                                <p className="mt-1 text-gray-600 dark:text-gray-300">
                                    {chosenDate ? `${chosenDate.weekday}, ${chosenDate.date}` : formatTourDate(selectedDate)} · {selectedTime}
                                </p>
                            </div>
                            <div>
                                <label htmlFor="tour-name" className="mb-1.5 block text-sm font-semibold">First &amp; last name *</label>
                                <input id="tour-name" name="name" type="text" defaultValue={existingBooking?.name ?? ""} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900" />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="tour-email" className="mb-1.5 block text-sm font-semibold">Email *</label>
                                    <input id="tour-email" name="email" type="email" defaultValue={existingBooking?.email ?? ""} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900" />
                                </div>
                                <div>
                                    <label htmlFor="tour-phone" className="mb-1.5 block text-sm font-semibold">Phone *</label>
                                    <input id="tour-phone" name="phone" type="tel" defaultValue={existingBooking?.phone ?? ""} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900" />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="tour-message" className="mb-1.5 block text-sm font-semibold">Message (optional)</label>
                                <textarea id="tour-message" name="message" rows={3} defaultValue={existingBooking?.message ?? "I'm looking forward to touring with you!"} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900" />
                            </div>
                        </div>
                        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 p-3 dark:border-gray-800">
                            <button type="button" onClick={() => setStep(1)} className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-2 py-3 font-semibold text-yellow-700 dark:text-yellow-300">
                                <ArrowLeft size={20} />Back
                            </button>
                            <button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60">
                                {isSubmitting ? "Saving..." : existingBooking ? "Save tour changes" : "Schedule tour"}
                            </button>
                        </footer>
                    </form>
                )}
            </section>
        </div>
    );
}

function DeleteListingModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-gray-900 dark:text-gray-100" onClick={(event) => event.stopPropagation()}>
                <h2 className="text-lg font-bold">Delete this listing?</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">This will permanently remove the listing. This action cannot be undone.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700">Cancel</button>
                    <button type="button" onClick={onConfirm} className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white">Delete</button>
                </div>
            </section>
        </div>
    );
}

function DeleteReviewModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-gray-900 dark:text-gray-100" onClick={(event) => event.stopPropagation()}>
                <h2 className="text-lg font-bold">Delete this review?</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">This will permanently remove the review.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700">Cancel</button>
                    <button type="button" onClick={onConfirm} className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white">Delete</button>
                </div>
            </section>
        </div>
    );
}

function ListingCard({ listing }: { listing: Listing }) {
    return (
        <Link href={`/properties/${listing.id}`} className="block h-full cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <img src={listing.image} alt={listing.title} className="h-48 w-full object-cover" />
            <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold">{listing.title}</h3>
                    <span className="shrink-0 text-sm"><span className="text-yellow-500">★</span> {listing.rating}</span>
                </div>
                <p className="mt-1 text-sm text-gray-500">{listing.subtitle}</p>
                <p className="mt-1 text-sm text-gray-500">{listing.details}</p>
                <p className="mt-3 text-sm"><span className="font-bold">{listing.price}</span> {listing.period} · {listing.reviews} reviews</p>
            </div>
        </Link>
    );
}

function Footer() {
    const [isWhatsAppOptionsOpen, setIsWhatsAppOptionsOpen] = useState(false);

    return (
        <footer className="mt-8 border-t border-gray-200 bg-white text-left text-gray-900 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100">
            <div className="mx-auto max-w-7xl px-5 pb-0 pt-12 md:px-6 lg:pt-16">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Link href="/" aria-label="StayFinder home" className="flex w-fit items-center gap-2">
                            <Image src={logo} alt="StayFinder logo" width={48} height={48} className="h-10 w-10 object-contain" />
                            <span className="text-lg font-bold">StayFinder</span>
                        </Link>
                        <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">Find comfortable, affordable, and reliable accommodation for your next stay.</p>
                        <div className="mt-6 flex items-center justify-start gap-3">
                            <a href="#" aria-label="Facebook" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-yellow-400 dark:hover:text-gray-950"><FacebookIcon /></a>
                            <a href="#" aria-label="Instagram" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-yellow-400 dark:hover:text-gray-950"><InstagramIcon /></a>
                            <a href="#" aria-label="Twitter" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-yellow-400 dark:hover:text-gray-950"><TwitterIcon /></a>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider">Explore</h3>
                        <div className="mt-4 space-y-3 text-sm text-gray-500 dark:text-gray-400">
                            <Link href="/properties" className="block hover:text-yellow-500">Find properties</Link>
                            <Link href="/properties?category=Hostels" className="block hover:text-yellow-500">Hostels</Link>
                            <Link href="/properties?category=Houses" className="block hover:text-yellow-500">Houses</Link>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider">StayFinder</h3>
                        <div className="mt-4 space-y-3 text-sm text-gray-500 dark:text-gray-400">
                            <Link href="/about" className="block hover:text-yellow-500">About us</Link>
                            <Link href="/help" className="block hover:text-yellow-500">Help Center</Link>
                            <Link href="/feedback" className="block hover:text-yellow-500">Send feedback</Link>
                            <Link href="/signup" className="block hover:text-yellow-500">Become an advertiser</Link>
                            <Link href="/privacy" className="block hover:text-yellow-500">Privacy policy</Link>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider">Contact us</h3>
                        <div className="mt-4 space-y-4 text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-start justify-start gap-3">
                                <MapPin size={18} className="mt-0.5 shrink-0 text-yellow-500 dark:text-yellow-400" />
                                <span>Accra, Ghana</span>
                            </div>
                            <a href="mailto:support@stayfinder.com" className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500">
                                <Mail size={18} className="text-yellow-500" /><span>support@stayfinder.com</span>
                            </a>
                            <div className="flex flex-col items-start gap-4">
                                <a href="tel:+233543877778" className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500"><Phone size={18} className="shrink-0 text-yellow-500" /><span>+233 54 387 7778</span></a>
                                <a href="tel:+233245851838" className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500"><Phone size={18} className="shrink-0 text-yellow-500" /><span>+233 24 585 1838</span></a>
                            </div>
                            <div className="relative flex flex-col items-start">
                                <button type="button" aria-expanded={isWhatsAppOptionsOpen} onClick={() => setIsWhatsAppOptionsOpen((isOpen) => !isOpen)} className="flex cursor-pointer items-center justify-start gap-3 text-green-600 transition hover:text-yellow-500 dark:text-green-400 dark:hover:text-yellow-400">
                                    <WhatsAppIcon /><span>WhatsApp us</span>
                                </button>
                                {isWhatsAppOptionsOpen && (
                                    <div className="mt-2 w-fit rounded-xl border border-gray-200 bg-white p-2 text-left shadow-lg dark:border-gray-700 dark:bg-gray-900">
                                        <a href="https://wa.me/233543877778" target="_blank" rel="noopener noreferrer" className="block rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">+233 54 387 7778</a>
                                        <a href="https://wa.me/233245851838" target="_blank" rel="noopener noreferrer" className="block rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">+233 24 585 1838</a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-10 border-t border-gray-200 pb-14 pt-5 dark:border-gray-800 md:pb-4 md:pt-6">
                    <div className="flex flex-col items-center gap-2 text-center text-xs text-gray-500 dark:text-gray-400 sm:flex-row sm:justify-between sm:gap-4 sm:text-sm">
                        <p className="text-xs font-medium sm:text-sm">© 2026 StayFinder. All rights reserved.</p>
                        <div className="flex justify-center gap-4 text-xs font-medium sm:gap-6 sm:text-sm">
                            <Link href="/terms" className="hover:text-yellow-500">Terms</Link>
                            <Link href="/privacy" className="hover:text-yellow-500">Privacy</Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}function PropertyDetailContent() {
    const router = useRouter();
    const params = useParams();
    const propertyId = Number(params.id);

    const [property, setProperty] = useState<Property | null>(null);
    const [photos, setPhotos] = useState<string[]>([]);
    const [reviews, setReviews] = useState<GuestReview[]>([]);
    const [hostListings, setHostListings] = useState<Listing[]>([]);
    const [hostVerified, setHostVerified] = useState(false);
    const [isLoadingProperty, setIsLoadingProperty] = useState(true);
    const [propertyError, setPropertyError] = useState("");

    const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [role, setRole] = useState<Role>("seeker");
    const [isSaved, setIsSaved] = useState(false);
    const [tourBooking, setTourBooking] = useState<TourBooking | null>(null);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isTourBookingOpen, setIsTourBookingOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [reviewIdToDelete, setReviewIdToDelete] = useState<string | null>(null);
    const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
    const [isBottomNavHidden, setIsBottomNavHidden] = useState(false);
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [selectedTourType, setSelectedTourType] = useState<TourType>("In-person");
    const [showAllReviews, setShowAllReviews] = useState(false);
    const [isEditingReview, setIsEditingReview] = useState(false);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewMessage, setReviewMessage] = useState("");
    const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);
    const [bookingToast, setBookingToast] = useState<{ type: ToastType; message: string } | null>(null);

    const isLoggedIn = Boolean(userId && currentUser);
    const isOwner = Boolean(property && currentUser && property.ownerId === currentUser.id);
    const isAdmin = isLoggedIn && role === "admin";
    const canManageListings = isLoggedIn && (role === "advertiser" || isAdmin);
    const canEditListing = isOwner || isAdmin;
    const canDeleteListing = isOwner || isAdmin;
    const unreadCount = notifications.filter((notification) => !notification.isRead).length;
    const userReview = reviews.find((review) => review.userId === currentUser?.id) ?? null;
    const reviewAverage = reviews.length > 0
        ? (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length).toFixed(1)
        : "0.0";

    async function showNotification(userId: string, title: string, message: string) {
        const notification = await createNotification({ userId, title, message });

        if (notification) {
            setNotifications((current) => [notification, ...current]);
        }
    }

    useEffect(() => {
        function applySession(session: Session | null) {
            const nextUserId = session?.user.id ?? null;
            setUserId(nextUserId);

            if (!session) {
                setCurrentUser(null);
                setRole("seeker");
                return;
            }

            setCurrentUser({
                id: session.user.id,
                fullName: String(
                    session.user.user_metadata.full_name ??
                    session.user.email ??
                    "StayFinder user",
                ),
            });
        }

        supabase.auth.getSession().then(({ data }) => applySession(data.session));

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => applySession(session));

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (!userId) {
            setCurrentUser(null);
            setRole("seeker");
            setProfileAvatar(null);
            setIsProfileLoading(false);
            return;
        }

        const activeUserId = userId;
        let isCancelled = false;

        setProfileAvatar(null);
        setIsProfileLoading(true);

        async function loadProfile() {
            const { data, error } = await supabase
                .from("profiles")
                .select("full_name,account_type,avatar_url")
                .eq("id", activeUserId)
                .maybeSingle();

            if (isCancelled) return;

            if (error) {
                console.error(error.message);
                setIsProfileLoading(false);
                return;
            }

            if (data) {
                const profile = data as {
                    full_name: string;
                    account_type: Role;
                    avatar_url: string | null;
                };
                setCurrentUser({ id: activeUserId, fullName: profile.full_name });
                setRole(
                    profile.account_type === "advertiser" || profile.account_type === "admin"
                        ? profile.account_type
                        : "seeker",
                );
                setProfileAvatar(profile.avatar_url ?? null);
            }

            setIsProfileLoading(false);
        }

        loadProfile();

        return () => {
            isCancelled = true;
        };
    }, [userId]);

    useEffect(() => {
        let isCancelled = false;

        async function loadProperty() {
            setIsLoadingProperty(true);
            setPropertyError("");
            setProperty(null);
            setPhotos([]);
            setReviews([]);
            setHostListings([]);
            setActivePhotoIndex(0);

            if (!Number.isInteger(propertyId)) {
                setPropertyError("Invalid property id.");
                setIsLoadingProperty(false);
                return;
            }

            const { data: propertyRow, error } = await supabase
                .from("properties")
                .select("*")
                .eq("id", propertyId)
                .maybeSingle();

            if (isCancelled) return;

            if (error || !propertyRow) {
                setPropertyError(error?.message ?? "Property not found.");
                setIsLoadingProperty(false);
                return;
            }

            const loadedProperty = mapProperty(propertyRow as PropertyRow);
            setProperty(loadedProperty);

            const [photosResult, reviewsResult] = await Promise.all([
                supabase
                    .from("property_photos")
                    .select("*")
                    .eq("property_id", propertyId)
                    .order("position", { ascending: true }),
                supabase
                    .from("reviews")
                    .select("*")
                    .eq("property_id", propertyId)
                    .order("created_at", { ascending: false }),
            ]);

            if (isCancelled) return;

            if (photosResult.error) {
                console.error(photosResult.error.message);
            } else {
                const photoRows = (photosResult.data ?? []) as PhotoRow[];
                setPhotos(
                    photoRows.length > 0
                        ? photoRows.sort((first, second) => first.position - second.position).map((row) => row.url)
                        : [loadedProperty.image],
                );
            }

            if (reviewsResult.error) {
                console.error(reviewsResult.error.message);
            } else {
                setReviews(
                    ((reviewsResult.data ?? []) as ReviewRow[]).map(mapReview),
                );
            }

            if (loadedProperty.ownerId) {
                const { data: hostRows, error: hostError } = await supabase
                    .from("properties")
                    .select("*")
                    .eq("owner_id", loadedProperty.ownerId)
                    .neq("id", propertyId)
                    .limit(4);

                if (isCancelled) return;

                if (hostError) {
                    console.error(hostError.message);
                } else {
                    setHostListings(
                        ((hostRows ?? []) as PropertyRow[]).map(mapListing),
                    );
                }
            }

            setIsLoadingProperty(false);
        }

        loadProperty();

        return () => {
            isCancelled = true;
        };
    }, [propertyId]);

    useEffect(() => {
        const ownerId = property?.ownerId;

        if (!ownerId || !userId) {
            setHostVerified(false);
            return;
        }

        const activeOwnerId = ownerId;
        let isCancelled = false;

        async function loadHostVerification() {
            const { data, error } = await supabase
                .from("message_contacts")
                .select("is_verified")
                .eq("id", activeOwnerId)
                .maybeSingle();

            if (isCancelled) return;
            setHostVerified(!error && Boolean(data?.is_verified));
        }

        loadHostVerification();

        return () => {
            isCancelled = true;
        };
    }, [property?.ownerId, userId]);

    useEffect(() => {
        if (!userId || !Number.isInteger(propertyId)) {
            setIsSaved(false);
            setTourBooking(null);
            setNotifications([]);
            return;
        }

        const activeUserId = userId;
        let isCancelled = false;

        async function loadUserData() {
            const [favoriteResult, tourResult, notificationsResult] = await Promise.all([
                supabase
                    .from("favorites")
                    .select("property_id")
                    .eq("user_id", activeUserId)
                    .eq("property_id", propertyId)
                    .maybeSingle(),
                supabase
                    .from("tour_bookings")
                    .select("*")
                    .eq("user_id", activeUserId)
                    .eq("property_id", propertyId)
                    .order("created_at", { ascending: false })
                    .limit(1),
                supabase
                    .from("notifications")
                    .select("*")
                    .eq("user_id", activeUserId)
                    .order("created_at", { ascending: false }),
            ]);

            if (isCancelled) return;

            if (favoriteResult.error) {
                console.error(favoriteResult.error.message);
            } else {
                setIsSaved(Boolean(favoriteResult.data));
            }

            if (tourResult.error) {
                console.error(tourResult.error.message);
            } else {
                const rows = (tourResult.data ?? []) as TourBookingRow[];
                setTourBooking(rows[0] ? mapTourBooking(rows[0]) : null);
            }

            if (notificationsResult.error) {
                console.error(notificationsResult.error.message);
            } else {
                setNotifications(
                    ((notificationsResult.data ?? []) as NotificationRow[]).map(mapNotification),
                );
            }

            await supabase.from("recent_views").upsert(
                {
                    user_id: activeUserId,
                    property_id: propertyId,
                    viewed_at: new Date().toISOString(),
                },
                { onConflict: "user_id,property_id" },
            );
        }

        loadUserData();

        return () => {
            isCancelled = true;
        };
    }, [userId, propertyId]);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        function handleScroll() {
            if (window.scrollY === 0 || window.scrollY < lastScrollY - 6) {
                setIsBottomNavHidden(false);
            } else if (window.scrollY > lastScrollY + 6) {
                setIsBottomNavHidden(true);
            }

            if (Math.abs(window.scrollY - lastScrollY) > 6) {
                lastScrollY = window.scrollY;
            }
        }

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    async function handleLogout() {
        await supabase.auth.signOut();
        setCurrentUser(null);
        setUserId(null);
        setProfileAvatar(null);
        setIsProfileLoading(false);
        setRole("seeker");
        setIsSaved(false);
        setTourBooking(null);
        setNotifications([]);
        setIsMenuOpen(false);
        setIsNotificationsOpen(false);
    }

    async function toggleSaved() {
        if (!isLoggedIn || !userId || !property) {
            setIsLoginOpen(true);
            return;
        }

        const activeUserId = userId;
        const activeProperty = property;

        if (isSaved) {
            const { error } = await supabase
                .from("favorites")
                .delete()
                .eq("user_id", activeUserId)
                .eq("property_id", activeProperty.id);

            if (error) {
                setBookingToast({ type: "error", message: error.message });
                return;
            }

            setIsSaved(false);
        } else {
            const { error } = await supabase.from("favorites").insert({
                user_id: activeUserId,
                property_id: activeProperty.id,
            });

            if (error) {
                setBookingToast({ type: "error", message: error.message });
                return;
            }

            setIsSaved(true);
        }
    }

    async function handleSaveTour(booking: TourBooking) {
        if (!userId || !property) throw new Error("Please log in again.");

        const activeUserId = userId;
        const activeProperty = property;
        const isEditing = Boolean(tourBooking?.id);
        const values = {
            property_id: activeProperty.id,
            user_id: activeUserId,
            tour_date: booking.date,
            tour_time: booking.time,
            tour_type: booking.type,
            name: booking.name,
            email: booking.email,
            phone: booking.phone,
            message: booking.message,
            updated_at: new Date().toISOString(),
        };

        if (tourBooking?.id) {
            const { data, error } = await supabase
                .from("tour_bookings")
                .update(values)
                .eq("id", tourBooking.id)
                .eq("user_id", activeUserId)
                .select()
                .single();

            if (error) throw new Error(error.message);
            setTourBooking(mapTourBooking(data as TourBookingRow));
        } else {
            const { data, error } = await supabase
                .from("tour_bookings")
                .insert(values)
                .select()
                .single();

            if (error) throw new Error(error.message);
            setTourBooking(mapTourBooking(data as TourBookingRow));
        }

        await showNotification(
            activeUserId,
            isEditing ? "Tour booking updated" : "Tour booked",
            `${activeProperty.title} · ${formatTourDate(booking.date)} at ${booking.time}`,
        );

        setSelectedTourType(booking.type);
        setIsTourBookingOpen(false);
        setBookingToast({
            type: "success",
            message: isEditing
                ? "Your tour details have been updated."
                : "Your tour request was submitted successfully.",
        });
    }

    function handleTourAction() {
        if (isOwner) {
            router.push("/bookings");
            return;
        }

        if (!isLoggedIn) {
            setIsLoginOpen(true);
            return;
        }

        setIsTourBookingOpen(true);
    }

    function getTourActionLabel() {
        if (isOwner) return "Check tour bookings";
        return tourBooking ? "Edit tour" : "Book a tour";
    }

    function handleEditListing() {
        if (!property || !canEditListing) return;
        router.push(`/my-listings?edit=${property.id}`);
    }

    async function handleDeleteListing() {
        if (!property || !canDeleteListing) return;

        const { error } = await supabase
            .from("properties")
            .delete()
            .eq("id", property.id);

        if (error) {
            setBookingToast({ type: "error", message: error.message });
            return;
        }

        setIsDeleteOpen(false);
        setBookingToast({ type: "success", message: "Your listing has been deleted." });
        router.push("/properties");
    }

    function handleSendMessage() {
        if (!isLoggedIn) {
            setIsLoginOpen(true);
            return;
        }

        router.push("/messages");
    }

    function handleReport(target: ReportTarget) {
        if (!isLoggedIn) {
            setIsLoginOpen(true);
            return;
        }

        if (target === "user" && !property?.ownerId) {
            setBookingToast({
                type: "error",
                message: "This listing does not have a reportable host yet.",
            });
            return;
        }

        setReportTarget(target);
    }

    async function handleReportSuccess(reason: ReportReason, details: string) {
        if (!currentUser || !property || !reportTarget) return;

        if (reportTarget === "user") {
            if (!property.ownerId) throw new Error("This listing has no host to report.");

            const { error } = await supabase.from("reports").insert({
                reporter_id: currentUser.id,
                reported_user_id: property.ownerId,
                reason,
                details,
            });

            if (error) throw new Error(error.message);
        } else {
            const { error } = await supabase.from("reports").insert({
                reporter_id: currentUser.id,
                property_id: property.id,
                reason,
                details,
            });

            if (error) throw new Error(error.message);
        }

        setReportTarget(null);
        setBookingToast({
            type: "success",
            message: reportTarget === "user"
                ? "Thanks for reporting this user. Our team will review it."
                : "Thanks for reporting this listing. Our team will review it.",
        });
    }

    async function handleShare() {
        if (!property) return;

        const shareData = {
            title: property.title,
            text: `Check out ${property.title} on StayFinder.`,
            url: window.location.href,
        };

        const shareNavigator = navigator as Navigator & {
            share?: (data: {
                title?: string;
                text?: string;
                url?: string;
            }) => Promise<void>;
        };

        if (shareNavigator.share) {
            try {
                await shareNavigator.share(shareData);
                return;
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") return;
            }
        }

        try {
            await navigator.clipboard.writeText(window.location.href);
            setBookingToast({ type: "success", message: "Listing link copied to clipboard." });
        } catch {
            setBookingToast({ type: "error", message: "Unable to share this listing." });
        }
    }

    function handleGalleryTouchStart(event: TouchEvent<HTMLDivElement>) {
        setTouchStartX(event.touches[0]?.clientX ?? null);
    }

    function handleGalleryTouchEnd(event: TouchEvent<HTMLDivElement>) {
        if (touchStartX === null) return;

        const touchEndX = event.changedTouches[0]?.clientX;
        if (touchEndX === undefined) return;

        const swipeDistance = touchStartX - touchEndX;
        const photoCount = photos.length || 1;

        if (Math.abs(swipeDistance) >= 45) {
            setActivePhotoIndex((currentIndex) => {
                if (swipeDistance > 0) return (currentIndex + 1) % photoCount;
                return (currentIndex - 1 + photoCount) % photoCount;
            });
        }

        setTouchStartX(null);
    }

    function handleStartEditingReview() {
        if (!userReview) return;
        setReviewRating(userReview.rating);
        setReviewMessage(userReview.comment);
        setIsEditingReview(true);
    }

    function handleCancelReviewEdit() {
        setReviewRating(0);
        setReviewMessage("");
        setIsEditingReview(false);
    }

    async function handleSubmitReview(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const activeUser = currentUser;
        const activeProperty = property;

        if (
            !isLoggedIn ||
            !activeUser ||
            !activeProperty ||
            (!tourBooking && !isAdmin)
        ) return;

        const comment = reviewMessage.trim();
        if (reviewRating === 0 || comment.length < 10 || isReviewSubmitting) return;

        const wasEditing = Boolean(userReview);
        setIsReviewSubmitting(true);

        try {
            if (userReview) {
                const { data, error } = await supabase
                    .from("reviews")
                    .update({
                        rating: reviewRating,
                        comment,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", userReview.id)
                    .eq("user_id", activeUser.id)
                    .select()
                    .single();

                if (error) throw new Error(error.message);
                if (!data) throw new Error("The updated review could not be loaded.");

                const updatedReview = mapReview(data as ReviewRow);
                setReviews((currentReviews) =>
                    currentReviews.map((review) =>
                        review.id === updatedReview.id ? updatedReview : review,
                    ),
                );
            } else {
                const { data, error } = await supabase
                    .from("reviews")
                    .insert({
                        property_id: activeProperty.id,
                        user_id: activeUser.id,
                        name: activeUser.fullName,
                        location: "StayFinder guest",
                        image: fallbackProfileImage,
                        rating: reviewRating,
                        comment,
                        stay: isAdmin ? "StayFinder admin" : "Booked a tour",
                    })
                    .select()
                    .single();

                if (error) throw new Error(error.message);
                if (!data) throw new Error("The new review could not be loaded.");

                const newReview = mapReview(data as ReviewRow);
                setReviews((currentReviews) => [newReview, ...currentReviews]);
            }

            await showNotification(
                activeUser.id,
                wasEditing ? "Review updated" : "Review added",
                `Your review for ${activeProperty.title} was ${wasEditing ? "updated" : "added"}.`,
            );

            setReviewRating(0);
            setReviewMessage("");
            setIsEditingReview(false);
            setShowAllReviews(true);
            setBookingToast({
                type: "success",
                message: wasEditing
                    ? "Your review has been updated."
                    : "Your review has been added.",
            });
        } catch (error) {
            setBookingToast({
                type: "error",
                message: error instanceof Error ? error.message : "Unable to save review.",
            });
        } finally {
            setIsReviewSubmitting(false);
        }
    }

    function canDeleteReview(review: GuestReview) {
        return Boolean(currentUser && (isAdmin || review.userId === currentUser.id));
    }

    async function handleConfirmDeleteReview() {
        if (!reviewIdToDelete || !currentUser || !property) return;

        const activeUser = currentUser;
        const activeProperty = property;
        const reviewToDelete = reviews.find(
            (review) => review.id === reviewIdToDelete,
        );

        if (!reviewToDelete) return;

        const { error } = await supabase
            .from("reviews")
            .delete()
            .eq("id", reviewIdToDelete);

        if (error) {
            setBookingToast({ type: "error", message: error.message });
            return;
        }

        setReviews((currentReviews) =>
            currentReviews.filter((review) => review.id !== reviewIdToDelete),
        );

        if (userReview?.id === reviewIdToDelete) {
            setIsEditingReview(false);
            setReviewRating(0);
            setReviewMessage("");
        }

        setReviewIdToDelete(null);

        await showNotification(
            activeUser.id,
            "Review deleted",
            reviewToDelete.userId === activeUser.id
                ? `Your review for ${activeProperty.title} was deleted.`
                : `A review for ${activeProperty.title} was deleted.`,
        );

        setBookingToast({ type: "success", message: "Your review has been deleted." });
    }

    function toggleNotifications() {
        setIsMenuOpen(false);
        setIsNotificationsOpen((current) => !current);
    }

    async function selectNotification(notificationId: string) {
        if (!userId) return;

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("id", notificationId)
            .eq("user_id", userId);

        if (error) {
            console.error(error.message);
            return;
        }

        setNotifications((current) =>
            current.map((notification) =>
                notification.id === notificationId
                    ? { ...notification, isRead: true }
                    : notification,
            ),
        );
        setIsNotificationsOpen(false);
    }

    async function removeNotification(notificationId: string) {
        if (!userId) return;

        const { error } = await supabase
            .from("notifications")
            .delete()
            .eq("id", notificationId)
            .eq("user_id", userId);

        if (error) {
            console.error(error.message);
            return;
        }

        setNotifications((current) =>
            current.filter((notification) => notification.id !== notificationId),
        );
    }

    async function clearAllNotifications() {
        if (!userId || notifications.length === 0) return;

        const { error } = await supabase
            .from("notifications")
            .delete()
            .eq("user_id", userId);

        if (error) {
            console.error(error.message);
            return;
        }

        setNotifications([]);
    }

    if (isLoadingProperty) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
                <p className="text-sm text-gray-500">Loading property...</p>
            </main>
        );
    }

    if (!property) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-5 text-center dark:bg-gray-950">
                <h1 className="text-2xl font-bold">Property not found</h1>
                <p className="text-sm text-gray-500">{propertyError || "This property is unavailable."}</p>
                <Link href="/properties" className="cursor-pointer rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold">Browse properties</Link>
            </main>
        );
    }

    const galleryPhotos = photos.length > 0 ? photos : [property.image];
    const hostName = property.hostName ?? "StayFinder host";
    const hostImage = property.hostImage ?? fallbackProfileImage;
    const location = property.location ?? "Accra, Ghana";
    const description = property.description ?? property.subtitle;
    const genderLine = property.genderLine ?? "Male & Female";

    return (
        <main className="min-h-screen bg-white pb-0 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            {bookingToast && <Toast type={bookingToast.type} message={bookingToast.message} onClose={() => setBookingToast(null)} />}

            {isMenuOpen && (
                <div className="fixed inset-0 z-[70]" onClick={() => setIsMenuOpen(false)}>
                    <div className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={(event) => event.stopPropagation()}>
                        {isLoggedIn ? (
                            <>
                                {isAdmin && <Link href="/admin/dashboard" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><LayoutDashboard size={21} /><span>Dashboard</span></Link>}
                                <Link href="/messages" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"><MessageCircle size={21} /><span>Messages</span></Link>
                                <Link href="/bookings" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><CalendarDays size={21} /><span>Bookings</span></Link>
                                {canManageListings && <Link href="/my-listings" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><BriefcaseBusiness size={21} /><span>My listings</span></Link>}
                                <Link href="/properties?category=Favorites" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"><Heart size={21} /><span>Wishlists</span></Link>
                                <Link href="/settings" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><UserCircle size={21} /><span>Account settings</span></Link>
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <Link href="/help" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><CircleHelp size={21} /><span>Help Center</span></Link>
                                <Link href="/feedback" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><MessageSquare size={21} /><span>Feedback</span></Link>
                                <ThemeToggle variant="menu" />
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <button type="button" onClick={handleLogout} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800"><LogOut size={21} /><span>Log out</span></button>
                            </>
                        ) : (
                            <>
                                <Link href="/help" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"><CircleHelp size={21} /><span>Help Center</span></Link>
                                <Link href="/feedback" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"><MessageSquare size={21} /><span>Feedback</span></Link>
                                <ThemeToggle variant="menu" />
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <Link href="/signup" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><BriefcaseBusiness size={21} /><span>Become an Advertiser</span></Link>
                                <button type="button" onClick={() => { setIsMenuOpen(false); setIsLoginOpen(true); }} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800"><LogIn size={21} /><span>Log in or sign up</span></button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {isLoggedIn && isNotificationsOpen && (
                <div className="fixed inset-0 z-[70]" onClick={() => setIsNotificationsOpen(false)}>
                    <div className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900 md:w-96" onClick={(event) => event.stopPropagation()}>
                        <div className="mb-2 flex items-center justify-between px-3">
                            <span className="text-sm font-semibold">Notifications</span>
                            {notifications.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearAllNotifications}
                                    className="cursor-pointer text-xs font-semibold text-red-600 transition hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>
                        {notifications.length > 0 ? (
                            <div
                                className="pr-1"
                                style={{
                                    maxHeight: 280,
                                    overflowY: "auto",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 8,
                                }}
                            >
                                {notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 transition ${notification.isRead ? "bg-white hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800" : "bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900/40 dark:hover:bg-yellow-900/60"}`}
                                        style={{
                                            minHeight: 88,
                                            flexShrink: 0,
                                        }}
                                    >
                                        <button type="button" onClick={() => selectNotification(notification.id)} aria-label={`${notification.isRead ? "Read" : "Unread"} notification: ${notification.title}`} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                                            <Bell size={21} className="shrink-0 text-gray-700 dark:text-gray-200" />
                                            <span className="min-w-0 flex-1">
                                                <span className={`block ${notification.isRead ? "font-normal text-gray-900 dark:text-gray-100" : "font-semibold text-gray-950 dark:text-gray-950"}`}>{notification.title}</span>
                                                {notification.message && <span className="block text-sm text-gray-600 dark:text-gray-300">{notification.message}</span>}
                                            </span>
                                        </button>
                                        <button type="button" onClick={() => removeNotification(notification.id)} aria-label={`Remove ${notification.title} notification`} className="flex shrink-0 cursor-pointer items-center justify-center text-gray-500 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-gray-500 dark:text-gray-300">
                                <Bell size={21} />
                                <span>No notifications yet</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {isLoginOpen && <LoginModal onClose={() => setIsLoginOpen(false)} onLoginSuccess={() => setIsLoginOpen(false)} />}

            {isTourBookingOpen && (
                <TourBookingModal
                    propertyImage={galleryPhotos[0] ?? property.image}
                    propertyTitle={property.title}
                    initialTourType={selectedTourType}
                    existingBooking={tourBooking}
                    onClose={() => setIsTourBookingOpen(false)}
                    onSuccess={handleSaveTour}
                />
            )}

            {isDeleteOpen && canDeleteListing && <DeleteListingModal onClose={() => setIsDeleteOpen(false)} onConfirm={handleDeleteListing} />}
            {reviewIdToDelete !== null && <DeleteReviewModal onClose={() => setReviewIdToDelete(null)} onConfirm={handleConfirmDeleteReview} />}
            {reportTarget && <ReportModal target={reportTarget} reportedName={hostName} onClose={() => setReportTarget(null)} onSuccess={handleReportSuccess} />}

            <header className="sticky top-0 z-40 hidden bg-white backdrop-blur dark:bg-gray-950 md:block">
                <div className="relative mx-auto flex h-24 max-w-7xl items-center justify-between gap-8 px-6">
                    <Link href="/" className="flex cursor-pointer items-center gap-2 text-xl font-bold">
                        <Image src={logo} alt="StayFinder" width={160} height={56} priority className="h-12 w-auto object-contain" />
                    </Link>
                    <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2">
                        <button type="button" onClick={handleTourAction} className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-yellow-400 px-4 text-sm font-semibold text-gray-900">
                            <CalendarDays size={18} /><span>{getTourActionLabel()}</span>
                        </button>
                    </div>
                    <div className="flex items-center gap-3">
                        {isLoggedIn && <NotificationsButton isOpen={isNotificationsOpen} unreadCount={unreadCount} onClick={toggleNotifications} />}
                        {isLoggedIn ? (
                            <Link href="/profile" aria-label="Open profile" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800" style={isAdmin ? { border: "2px solid #dc2626" } : undefined}>
                                {isProfileLoading ? (
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                        <UserCircle size={19} className="text-gray-500" />
                                    </span>
                                ) : (
                                    <img src={profileAvatar || fallbackProfileImage} alt="Your profile" className="h-9 w-9 rounded-full object-cover" />
                                )}
                            </Link>
                        ) : (
                            <button type="button" onClick={() => setIsLoginOpen(true)} aria-label="Open login" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"><UserCircle size={19} /></button>
                        )}
                        <button type="button" onClick={() => { setIsNotificationsOpen(false); setIsMenuOpen(!isMenuOpen); }} aria-label="Open menu" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800">
                            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
                        </button>
                    </div>
                </div>
            </header>

            <header className="sticky top-0 z-40 bg-white dark:bg-gray-950 md:hidden">
                <div className="flex items-center gap-2 px-4 py-3">
                    <button type="button" onClick={() => router.back()} aria-label="Go back" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"><ArrowLeft size={20} /></button>
                    <button type="button" onClick={handleTourAction} className="flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-yellow-400 px-4 text-sm font-semibold text-gray-900">
                        <CalendarDays size={18} className="shrink-0" /><span>{getTourActionLabel()}</span>
                    </button>
                    {isLoggedIn && <NotificationsButton isOpen={isNotificationsOpen} unreadCount={unreadCount} onClick={toggleNotifications} />}
                    <button type="button" onClick={() => { setIsNotificationsOpen(false); setIsMenuOpen(!isMenuOpen); }} aria-label="Open menu" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800">
                        {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </header>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-8">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-semibold md:text-3xl">{property.title}</h1>
                    <div className="flex shrink-0 items-center gap-4">
                        <button type="button" onClick={handleShare} aria-label={`Share ${property.title}`} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium"><Share2 size={18} /><span className="hidden sm:inline">Share</span></button>
                        <button type="button" onClick={toggleSaved} aria-pressed={isSaved} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                            <Heart size={19} fill={isSaved ? "currentColor" : "none"} className={isSaved ? "text-red-500" : ""} />
                            <span>{isSaved ? "Saved" : "Save"}</span>
                        </button>
                    </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl bg-gray-200 md:hidden" onTouchStart={handleGalleryTouchStart} onTouchEnd={handleGalleryTouchEnd}>
                    <img src={galleryPhotos[activePhotoIndex] ?? property.image} alt={`${property.title} photo ${activePhotoIndex + 1}`} draggable={false} className="h-[280px] w-full select-none object-cover sm:h-[380px]" />
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-3 py-2">
                        {galleryPhotos.map((photo, index) => (
                            <button key={photo} type="button" onClick={() => setActivePhotoIndex(index)} aria-label={`Show property photo ${index + 1}`} className={`h-1.5 cursor-pointer rounded-full transition-all ${activePhotoIndex === index ? "w-5 bg-white" : "w-1.5 bg-white/60"}`} />
                        ))}
                    </div>
                    <span className="absolute right-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white">{activePhotoIndex + 1} / {galleryPhotos.length}</span>
                </div>

                <div className="hidden h-[420px] grid-cols-4 grid-rows-3 gap-1.5 overflow-hidden rounded-2xl md:grid">
                    <div className="relative col-span-2 row-span-3 overflow-hidden bg-gray-200">
                        {galleryPhotos.map((photo, index) => (
                            <img key={photo} src={photo} alt={`${property.title} photo ${index + 1}`} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${activePhotoIndex === index ? "opacity-100" : "opacity-0"}`} />
                        ))}
                    </div>
                    {galleryPhotos.slice(1).map((photo, index) => (
                        <button key={photo} type="button" aria-label={`Preview ${property.title} photo ${index + 2}`} onMouseEnter={() => setActivePhotoIndex(index + 1)} onMouseLeave={() => setActivePhotoIndex(0)} onFocus={() => setActivePhotoIndex(index + 1)} onBlur={() => setActivePhotoIndex(0)} onClick={() => setActivePhotoIndex(index + 1)} className="cursor-pointer overflow-hidden bg-gray-200">
                            <img src={photo} alt="" className="h-full w-full object-cover transition duration-300 hover:scale-105" />
                        </button>
                    ))}
                </div>

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(360px,1fr)]">
                    <div className="min-w-0">
                        <h2 className="text-xl font-semibold md:text-2xl">Entire rental unit in {location}</h2>
                        <p className="mt-1 text-base font-medium text-gray-500 dark:text-gray-400">{property.subtitle}</p>
                        <p className="mt-1 text-base">{property.details}</p>
                        <p className="mt-1 text-base font-medium text-gray-500 dark:text-gray-400">{genderLine}</p>
                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                            <span className="text-yellow-500">★</span>
                            <span>{reviewAverage}</span>
                            <span>·</span>
                            <a href="#reviews" className="cursor-pointer">{reviews.length} reviews</a>
                            <span>·</span>
                            <span className="font-bold">{property.price}</span>
                            <span className="text-gray-500 dark:text-gray-400">{property.period}</span>
                            <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">{property.availability}</span>
                        </p>

                        <div className="mt-8 space-y-6 border-t border-gray-200 pt-8 dark:border-gray-800">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700"><MapPin size={22} /></div>
                                <div>
                                    <h3 className="font-semibold">{location}</h3>
                                    <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 border-t border-gray-200 pt-6 dark:border-gray-800">
                                <div className="relative h-12 w-12 shrink-0">
                                    <img src={hostImage} alt={hostName} className="h-12 w-12 rounded-full object-cover" />
                                    {hostVerified && (
                                        <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5">
                                            <VerifiedBadge />
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-semibold">{hostName}</h3>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        {isOwner ? "Listing posted by you" : `Listing posted by ${hostName}`}
                                    </p>
                                </div>
                            </div>

                            {!isOwner && <button type="button" onClick={() => handleReport("user")} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400"><Flag size={17} />Report user</button>}

                            <p className="border-t border-gray-200 pt-6 text-sm leading-7 text-gray-700 dark:border-gray-800 dark:text-gray-300">{description}</p>

                            {property.amenities.length > 0 && (
                                <section className="border-t border-gray-200 pt-6 dark:border-gray-800">
                                    <h2 className="text-xl font-semibold">What this place offers</h2>
                                    <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                                        {property.amenities.map((amenity) => {
                                            const AmenityIcon = amenityIcons[amenity] ?? House;

                                            return (
                                                <li key={amenity} className="flex items-center gap-4 text-sm sm:text-base">
                                                    <AmenityIcon size={23} className="shrink-0" />
                                                    <span>{amenity}</span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            )}

                            <section id="reviews" className="border-t border-gray-200 pt-6 dark:border-gray-800">
                                <h2 className="text-xl font-semibold"><span className="text-yellow-500">★</span> {reviewAverage} · {reviews.length} reviews</h2>

                                <div className="mt-8 grid items-start gap-7 border-t border-gray-200 pt-6 md:grid-cols-2 dark:border-gray-800">
                                    {reviews.slice(0, showAllReviews ? reviews.length : 4).map((review) => (
                                        <article key={review.id} className="min-w-0 overflow-hidden">
                                            <div className="flex items-center gap-3">
                                                <img src={review.image ?? fallbackProfileImage} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                                                <div className="min-w-0">
                                                    <h3 className="text-sm font-semibold">{review.name}</h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{review.location}</p>
                                                </div>
                                            </div>
                                            <p className="mt-3 break-words text-sm text-gray-600 dark:text-gray-400">
                                                <span className="text-yellow-500">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                                                {" · "}{review.date}{" · "}{review.stay}
                                                {review.edited && <span className="font-medium"> · Edited{review.editedAt ? ` ${review.editedAt}` : ""}</span>}
                                            </p>
                                            <p className="mt-2 break-words text-sm leading-6">{review.comment}</p>
                                            {canDeleteReview(review) && <button type="button" onClick={() => setReviewIdToDelete(review.id)} className="mt-3 cursor-pointer text-sm font-semibold text-red-600">Delete review</button>}
                                        </article>
                                    ))}
                                </div>

                                {reviews.length > 4 && (
                                    <button type="button" onClick={() => setShowAllReviews((showingAll) => !showingAll)} aria-expanded={showAllReviews} className="mt-6 cursor-pointer rounded-xl border border-gray-900 px-5 py-2.5 text-sm font-semibold dark:border-white">
                                        {showAllReviews ? "Show less" : "Show more"}
                                    </button>
                                )}

                                {isLoggedIn && !isOwner && (
                                    <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
                                        <h3 className="text-lg font-semibold">Leave a review</h3>
                                        {!tourBooking && !isAdmin ? (
                                            <p className="mt-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-900 dark:text-gray-400">Only guests who have booked a tour for this listing can leave a review.</p>
                                        ) : userReview && !isEditingReview ? (
                                            <div className="mt-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">You’ve already reviewed this listing. You can edit or delete your review.</p>
                                                <div className="mt-3 flex flex-wrap gap-3">
                                                    <button type="button" onClick={handleStartEditingReview} className="cursor-pointer rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-gray-900">Edit your review</button>
                                                    <button type="button" onClick={() => setReviewIdToDelete(userReview.id)} className="cursor-pointer rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-600">Delete review</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                                                <p className="text-sm font-medium">Your review will be posted as <span className="font-semibold">{currentUser?.fullName}</span></p>
                                                <fieldset>
                                                    <legend className="mb-2 text-sm font-medium">Your rating</legend>
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3, 4, 5].map((rating) => (
                                                            <button key={rating} type="button" onClick={() => setReviewRating(rating)} aria-label={`${rating} star${rating === 1 ? "" : "s"}`} aria-pressed={reviewRating === rating} className="cursor-pointer text-2xl text-yellow-500">
                                                                {rating <= reviewRating ? "★" : "☆"}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </fieldset>
                                                <div>
                                                    <label htmlFor="review-message" className="mb-2 block text-sm font-medium">Your review</label>
                                                    <textarea id="review-message" value={reviewMessage} onChange={(event) => setReviewMessage(event.target.value)} required minLength={10} maxLength={1000} rows={4} placeholder="Share your experience..." className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-900" />
                                                </div>
                                                <div className="flex flex-wrap gap-3">
                                                    <button type="submit" disabled={reviewRating === 0 || reviewMessage.trim().length < 10 || isReviewSubmitting} className="cursor-pointer rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50">
                                                        {isReviewSubmitting ? "Saving..." : userReview ? "Update review" : "Submit review"}
                                                    </button>
                                                    {userReview && <button type="button" onClick={handleCancelReviewEdit} className="cursor-pointer rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold dark:border-gray-700">Cancel</button>}
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                )}
                            </section>
                        </div>
                    </div>

                    <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
                        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-lg dark:border-gray-700 dark:bg-gray-900 md:p-7">
                            {!isOwner && (
                                <>
                                    <h2 className="text-xl font-semibold">Choose your tour type</h2>
                                    <div className="mt-5 grid grid-cols-2 gap-2">
                                        {(["In-person", "Online"] as const).map((type) => {
                                            const isSelected = (tourBooking?.type ?? selectedTourType) === type;

                                            return (
                                                <button key={type} type="button" onClick={() => setSelectedTourType(type)} aria-pressed={isSelected} className={`cursor-pointer rounded-xl border px-3 py-3 text-sm font-semibold ${isSelected ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950" : "border-gray-300 dark:border-gray-700"}`}>
                                                    {type === "In-person" ? "In-person tour" : "Online tour"}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </>
                            )}

                            {tourBooking && <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">Current tour: {formatTourDate(tourBooking.date)} · {tourBooking.time}</p>}

                            <button type="button" onClick={handleTourAction} className="mt-5 w-full cursor-pointer rounded-full bg-yellow-400 py-3.5 text-sm font-bold text-gray-900">{getTourActionLabel()}</button>
                            {canEditListing && <button type="button" onClick={handleEditListing} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 py-3 text-sm font-semibold dark:border-gray-700"><Pencil size={18} />Edit</button>}
                            {canDeleteListing && <button type="button" onClick={() => setIsDeleteOpen(true)} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-red-300 py-3 text-sm font-semibold text-red-600 dark:border-red-900"><Trash2 size={18} />Delete</button>}
                            {!isOwner && <button type="button" onClick={handleSendMessage} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 py-3 text-sm font-semibold dark:border-gray-700"><MessageCircle size={18} />Send message</button>}
                        </aside>

                        {!isOwner && <button type="button" onClick={() => handleReport("listing")} className="flex cursor-pointer items-center justify-center gap-3 text-sm font-medium text-gray-600 dark:text-gray-400"><Flag size={17} />Report this listing</button>}
                    </div>
                </div>

                {hostListings.length > 0 && (
                    <section className="mt-10 border-t border-gray-200 pt-8 dark:border-gray-800">
                        <h2 className="text-xl font-semibold">More listings from {hostName}</h2>
                        <div className="mt-5 flex snap-x gap-5 overflow-x-auto pb-4 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible">
                            {hostListings.map((listing) => (
                                <div key={listing.id} className="w-[82%] shrink-0 snap-start sm:w-[45%] lg:w-auto lg:shrink">
                                    <ListingCard listing={listing} />
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </section>

            <Footer />

            <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-2 dark:border-gray-800 dark:bg-gray-950 md:hidden" style={{ transform: isBottomNavHidden ? "translateY(100%)" : "translateY(0)", transition: "transform 300ms ease" }}>
                <Link href="/" className="flex cursor-pointer flex-col items-center gap-1 text-yellow-600"><House size={20} /><span className="text-[11px] font-medium">Home</span></Link>
                {isLoggedIn ? (
                    <>
                        <Link href="/messages" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"><MessageCircle size={20} /><span className="text-[11px] font-medium">Messages</span></Link>
                        <Link href="/properties?category=Favorites" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"><Heart size={20} /><span className="text-[11px] font-medium">Wishlists</span></Link>
                        <Link href="/profile" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500">
                            {isProfileLoading ? (
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                    <UserCircle size={16} className="text-gray-500" />
                                </span>
                            ) : (
                                <img src={profileAvatar || fallbackProfileImage} alt="Your profile" className="h-6 w-6 rounded-full object-cover" style={isAdmin ? { border: "2px solid #dc2626" } : undefined} />
                            )}
                            <span className="text-[11px] font-medium">Profile</span>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link href="/feedback" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"><MessageSquare size={20} /><span className="text-[11px] font-medium">Feedback</span></Link>
                        <Link href="/help" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"><CircleHelp size={20} /><span className="text-[11px] font-medium">Help</span></Link>
                        <button type="button" onClick={() => setIsLoginOpen(true)} className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"><UserCircle size={20} /><span className="text-[11px] font-medium">Log in</span></button>
                    </>
                )}
            </nav>
        </main>
    );
}

export default function PropertyDetailPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
                    <p className="text-sm text-gray-500">Loading property...</p>
                </main>
            }
        >
            <PropertyDetailContent />
        </Suspense>
    );
}