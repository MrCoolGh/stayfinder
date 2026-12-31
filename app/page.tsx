"use client";

import {
    Fragment,
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
    ArrowRight,
    Bell,
    BriefcaseBusiness,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CircleHelp,
    Eye,
    EyeOff,
    GraduationCap,
    Heart,
    House,
    LayoutDashboard,
    LockKeyhole,
    LogIn,
    LogOut,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    MessageSquare,
    Phone,
    Search,
    Settings,
    ShieldCheck,
    Star,
    Trophy,
    UserCircle,
    X,
} from "lucide-react";
import Toast, { type ToastType } from "./components/toast";
import ThemeToggle from "./components/theme-toggle";
import logo from "./image/stayfinder_icon.svg";
import { supabase } from "./lib/supabase/client";

type Category = "Hostels" | "Houses";
type Role = "seeker" | "advertiser" | "admin";

type Property = {
    id: number;
    title: string;
    subtitle: string;
    details: string;
    availability: "Available now" | "Fully booked";
    price: string;
    pricePeriod: string;
    rating: string;
    reviews: number;
    bookings: number;
    category: Category;
    amenities: string[];
    image: string;
    isPopularDemo?: boolean;
};

type PropertyRow = {
    id: number;
    title: string;
    subtitle: string;
    details: string;
    availability: "Available now" | "Fully booked";
    price: string;
    price_period: string;
    rating: string;
    reviews: number;
    bookings: number;
    category: Category;
    amenities: string[] | null;
    image: string;
    is_popular_demo: boolean | null;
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

const categories = ["All", "Favorites", "Hostels", "Houses"] as const;
const filters = ["Allows pets", "Wi-Fi", "Air conditioning"];
const allFilterOptions = [...categories, ...filters];

const SINGLE_ROW_SECTIONS = [
    "Favorites",
    "Recent",
    "PopularHostels",
    "PopularHouses",
];

const POPULAR_LIMIT = 8;
const MAX_RECENT_VIEWS = 10;

const profileImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=85";

function mapProperty(row: PropertyRow): Property {
    return {
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        details: row.details,
        availability: row.availability,
        price: row.price,
        pricePeriod: row.price_period,
        rating: row.rating,
        reviews: row.reviews,
        bookings: row.bookings,
        category: row.category,
        amenities: row.amenities ?? [],
        image: row.image,
        isPopularDemo: Boolean(row.is_popular_demo),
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

async function saveRecentView(propertyId: number, userId: string) {
    const { error } = await supabase.from("recent_views").upsert(
        {
            user_id: userId,
            property_id: propertyId,
            viewed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,property_id" },
    );

    if (error) {
        console.error(error.message);
        return false;
    }

    return true;
}

function getPopularityScore(property: Property, maxBookings: number) {
    const ratingScore = Number(property.rating) / 5;
    const bookingsScore = property.bookings / maxBookings;

    return ratingScore * 0.5 + bookingsScore * 0.5;
}

const HOSTEL_PERKS = [
    "With kitchen",
    "Free water",
    "Free light",
    "Free Wi-Fi",
    "Study area",
];

function getHostelInfo(property: Property) {
    const id = property.id;
    const peopleInRoom = [4, 2, 6][(id * 5 + Math.floor(id / 3)) % 3];
    const firstPerk =
        (id * 7 + Math.floor(id / 2)) % HOSTEL_PERKS.length;
    const secondPerk =
        (firstPerk + 1 + ((id * 3) % 4)) % HOSTEL_PERKS.length;
    const gender =
        (id * 11 + Math.floor(id / 2)) % 2 === 0 ? "Female" : "Male";

    return {
        roomLine: `${peopleInRoom} in 1 room · ${HOSTEL_PERKS[firstPerk]} · ${HOSTEL_PERKS[secondPerk]}`,
        genderLine: `${gender} only`,
    };
}

function getHouseGenderLine(property: Property) {
    const options = ["Female only", "Male only", "Male & Female"];

    return options[(property.id + Math.floor(property.id / 3)) % options.length];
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
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
        >
            <Bell size={18} className="md:h-5 md:w-5" />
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
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setToast(null);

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

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                setToast({
                    type: "error",
                    message:
                        error.message === "Email not confirmed"
                            ? "Please confirm your email before logging in."
                            : error.message,
                });
                return;
            }

            onLoginSuccess();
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
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6" onClick={onClose}>
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}
            <div className="relative my-auto w-full max-w-sm rounded-3xl bg-white px-5 py-6 shadow-2xl dark:bg-gray-950 sm:px-7" onClick={(event) => event.stopPropagation()}>
                <button type="button" onClick={onClose} aria-label="Close login" className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700">
                    <X size={18} />
                </button>
                <Link href="/" onClick={onClose} aria-label="StayFinder home" className="mb-3 flex justify-center">
                    <Image src={logo} alt="StayFinder" width={60} height={60} priority className="h-12 w-12 object-contain" />
                </Link>
                <div className="mb-5 text-center">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Log in to StayFinder</h2>
                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-300">Welcome back. Enter your details to continue.</p>
                </div>
                <form onSubmit={handleLogin} noValidate className="space-y-3">
                    <div>
                        <label htmlFor="popup-email" className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">Email address</label>
                        <div className="relative">
                            <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input id="popup-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" className="h-11 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500" />
                        </div>
                    </div>
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="popup-password" className="block text-sm font-semibold text-gray-700 dark:text-gray-200">Password</label>
                            <Link href="/forgot-password" onClick={onClose} className="text-sm font-semibold text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300">Forgot password?</Link>
                        </div>
                        <div className="relative">
                            <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input id="popup-password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" className="h-11 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500" />
                            <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-amber-400 px-5 text-sm font-bold text-gray-950 transition hover:bg-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/25 disabled:cursor-not-allowed disabled:opacity-60">
                        {isSubmitting ? "Signing in..." : "Log in"}
                    </button>
                </form>
                <div className="my-4 flex items-center gap-4">
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Or continue with</span>
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setToast({ type: "error", message: "Google login is not connected yet." })} className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50">
                        <GoogleIcon /><span>Google</span>
                    </button>
                    <button type="button" onClick={() => setToast({ type: "error", message: "Apple login is not connected yet." })} className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50">
                        <AppleIcon /><span>Apple</span>
                    </button>
                </div>
                <p className="mt-5 text-center text-sm text-gray-600 dark:text-gray-300">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" onClick={onClose} className="font-bold text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300">Create an account</Link>
                </p>
            </div>
        </div>
    );
}

function PropertyCard({
                          property,
                          isFavorite,
                          onToggleFavorite,
                          onRecentView,
                          compact = false,
                      }: {
    property: Property;
    isFavorite: boolean;
    onToggleFavorite: (propertyId: number) => void;
    onRecentView: (propertyId: number) => void;
    compact?: boolean;
}) {
    const isAvailableNow = property.availability === "Available now";

    if (compact) {
        return (
            <article className="min-w-0">
                <div className="relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800">
                    <Link href={`/properties/${property.id}`} onClick={() => onRecentView(property.id)} aria-label={property.title} className="block">
                        <div
                            className="w-full bg-cover bg-center transition duration-500 hover:scale-105"
                            style={{
                                aspectRatio: "1 / 1",
                                backgroundImage: `url("${property.image}")`,
                            }}
                        />
                    </Link>
                    <button
                        type="button"
                        onClick={() => onToggleFavorite(property.id)}
                        aria-label={isFavorite ? "Remove from wishlists" : "Add to wishlists"}
                        className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center text-white transition hover:scale-105"
                    >
                        <Heart size={28} fill={isFavorite ? "#ef4444" : "rgba(0,0,0,0.5)"} />
                    </button>
                </div>
                <Link href={`/properties/${property.id}`} onClick={() => onRecentView(property.id)} className="mt-2 block px-1">
                    <h3 className="truncate text-sm font-semibold md:text-base">{property.title}</h3>
                    <p className="flex items-center justify-between gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <span className="min-w-0 truncate">{property.price} {property.pricePeriod}</span>
                        <span className="flex shrink-0 items-center gap-1"><Star size={12} fill="currentColor" /> {property.rating}</span>
                    </p>
                </Link>
            </article>
        );
    }

    return (
        <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-md transition hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <div className="relative overflow-hidden rounded-xl bg-gray-200">
                <Link href={`/properties/${property.id}`} onClick={() => onRecentView(property.id)}>
                    <div className="h-64 w-full bg-cover bg-center transition duration-500 hover:scale-105 md:h-60" style={{ backgroundImage: `url("${property.image}")` }} />
                </Link>
                <button
                    type="button"
                    onClick={() => onToggleFavorite(property.id)}
                    aria-label={isFavorite ? "Remove from wishlists" : "Add to wishlists"}
                    className={`absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-sm transition hover:scale-105 ${isFavorite ? "bg-red-50 text-red-500 dark:bg-red-950 dark:text-red-400" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"}`}
                >
                    <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
                </button>
            </div>
            <Link href={`/properties/${property.id}`} onClick={() => onRecentView(property.id)} className="block">
                <h3 className="mt-3 truncate font-semibold">{property.title}</h3>
                <p className="mt-1 truncate text-sm font-medium text-gray-500">{property.subtitle}</p>
                {property.category === "Hostels" ? (
                    <>
                        <p className="mt-1 truncate text-sm text-gray-500">{getHostelInfo(property).roomLine}</p>
                        <p className="mt-1 truncate text-sm font-medium text-gray-500">{getHostelInfo(property).genderLine}</p>
                    </>
                ) : (
                    <>
                        <p className="mt-1 truncate text-sm text-gray-500">{property.details}</p>
                        <p className="mt-1 truncate text-sm font-medium text-gray-500">{getHouseGenderLine(property)}</p>
                    </>
                )}
                <div className="mt-2">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${isAvailableNow ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {property.availability}
                    </span>
                </div>
                <p className="mt-2 flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate"><span className="font-bold">{property.price}</span> {property.pricePeriod}</span>
                    <span className="flex shrink-0 items-center gap-1 font-semibold"><Star size={14} fill="currentColor" /> {property.rating} ({property.reviews})</span>
                </p>
            </Link>
        </article>
    );
}

function PropertySection({
                             title,
                             category,
                             items,
                             favoriteIds,
                             onToggleFavorite,
                             onRecentView,
                             isLast = false,
                         }: {
    title: string;
    category: string;
    items: Property[];
    favoriteIds: number[];
    onToggleFavorite: (propertyId: number) => void;
    onRecentView: (propertyId: number) => void;
    isLast?: boolean;
}) {
    const isSingleRow =
        SINGLE_ROW_SECTIONS.includes(category) ||
        category === "Hostels" ||
        category === "Houses";
    const usesFullCards = category === "Hostels" || category === "Houses";

    const seeAllCategory =
        category === "PopularHostels"
            ? "Hostels"
            : category === "PopularHouses"
                ? "Houses"
                : category;

    const rowRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    useEffect(() => {
        const row = rowRef.current;
        if (!row) return;

        function updateArrows() {
            if (!row) return;
            setCanScrollLeft(row.scrollLeft > 1);
            setCanScrollRight(row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
        }

        row.addEventListener("scroll", updateArrows, { passive: true });
        const resizeObserver = new ResizeObserver(updateArrows);
        resizeObserver.observe(row);

        return () => {
            row.removeEventListener("scroll", updateArrows);
            resizeObserver.disconnect();
        };
    }, [items.length]);

    function scrollRow(direction: -1 | 1) {
        const row = rowRef.current;
        if (!row) return;
        row.scrollBy({ left: direction * row.clientWidth, behavior: "smooth" });
    }

    const arrowClassName = "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 dark:disabled:hover:bg-gray-800";

    return (
        <>
            <style>{`
                .property-compact-card {
                    flex: 0 0 calc((100% - 2rem) / 3);
                }
                @media (min-width: 768px) {
                    .property-compact-card {
                        flex: 0 0 calc((100% - 6.25rem) / 6);
                    }
                }
            `}</style>
            <section className={isLast ? "mb-2 md:mb-16" : "mb-16"}>
                <div className="mb-5 flex items-center gap-2">
                    <h2 className="truncate text-xl font-bold md:text-2xl">{title}</h2>
                    {category !== "Recent" && (
                        <Link href={`/properties?category=${encodeURIComponent(seeAllCategory)}`} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                            <ArrowRight size={17} />
                        </Link>
                    )}
                    {isSingleRow && (
                        <div className="ml-auto flex shrink-0 items-center gap-2">
                            <button type="button" onClick={() => scrollRow(-1)} disabled={!canScrollLeft} aria-label={`Scroll ${title} left`} className={arrowClassName}>
                                <ChevronLeft size={17} />
                            </button>
                            <button type="button" onClick={() => scrollRow(1)} disabled={!canScrollRight} aria-label={`Scroll ${title} right`} className={arrowClassName}>
                                <ChevronRight size={17} />
                            </button>
                        </div>
                    )}
                </div>

                {isSingleRow ? (
                    <div
                        ref={rowRef}
                        className={`flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${usesFullCards ? "gap-4 lg:gap-5" : "gap-4 md:gap-5"}`}
                        style={{
                            margin: usesFullCards ? "0 -16px -12px" : "0 -4px",
                            padding: usesFullCards ? "4px 16px 40px" : "4px 4px 12px",
                            scrollPaddingInline: usesFullCards ? "16px" : "4px",
                        }}
                    >
                        {items.map((property) => (
                            <div
                                key={property.id}
                                className={
                                    usesFullCards
                                        ? "grid grow-0 shrink-0 snap-start basis-full md:basis-[calc((100%_-_1rem)/2)] lg:basis-[calc((100%_-_3.75rem)/4)]"
                                        : "property-compact-card snap-start"
                                }
                                style={
                                    usesFullCards
                                        ? {
                                            gridTemplateColumns: "minmax(0, 1fr)",
                                            minWidth: 0,
                                        }
                                        : { minWidth: 0 }
                                }
                            >
                                <PropertyCard
                                    property={property}
                                    isFavorite={favoriteIds.includes(property.id)}
                                    onToggleFavorite={onToggleFavorite}
                                    onRecentView={onRecentView}
                                    compact={!usesFullCards}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden">
                            {items.map((property) => (
                                <div key={property.id} className="snap-start" style={{ flex: "0 0 100%", minWidth: 0 }}>
                                    <PropertyCard
                                        property={property}
                                        isFavorite={favoriteIds.includes(property.id)}
                                        onToggleFavorite={onToggleFavorite}
                                        onRecentView={onRecentView}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="hidden grid-cols-1 gap-4 sm:grid-cols-2 md:grid lg:grid-cols-4 lg:gap-5">
                            {items.map((property) => (
                                <PropertyCard
                                    key={property.id}
                                    property={property}
                                    isFavorite={favoriteIds.includes(property.id)}
                                    onToggleFavorite={onToggleFavorite}
                                    onRecentView={onRecentView}
                                />
                            ))}
                        </div>
                    </>
                )}
            </section>
        </>
    );
}

function PromoCards() {
    const [isWideScreen, setIsWideScreen] = useState(false);

    useEffect(() => {
        function updateScreen() {
            setIsWideScreen(window.innerWidth >= 768);
        }

        updateScreen();
        window.addEventListener("resize", updateScreen);

        return () => window.removeEventListener("resize", updateScreen);
    }, []);

    const promoRowStyle = isWideScreen
        ? {
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gridTemplateRows: "1fr",
            gap: "1.25rem",
            overflow: "visible",
        }
        : undefined;

    const promoCardStyle = isWideScreen
        ? { width: "100%", minWidth: 0, flex: "none" }
        : undefined;

    const promoButtonClassName = "inline-flex w-fit cursor-pointer items-center rounded-full border border-gray-300 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-900 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700";
    const promoCardClassName = "flex min-h-[9.5rem] min-w-0 shrink-0 grow-0 basis-[80%] cursor-pointer snap-start items-center justify-center gap-4 rounded-3xl border border-gray-300 bg-white px-5 py-4 shadow-[0_6px_24px_rgba(0,0,0,0.08)] transition duration-300 hover:-translate-y-1 hover:border-gray-400 hover:shadow-[0_12px_30px_rgba(0,0,0,0.15)] dark:border-gray-700 dark:bg-gray-900 dark:shadow-none dark:hover:border-gray-500 md:basis-0 md:flex-1 md:shrink";
    const promoIconClassName = "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl";
    const promoTitleClassName = "text-sm font-medium leading-snug text-gray-900 dark:text-gray-100 lg:text-base";

    return (
        <section style={promoRowStyle} className="mb-16 flex w-full flex-row flex-nowrap snap-x snap-mandatory gap-4 overflow-x-auto px-0 pb-6 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-5 md:overflow-visible">
            <div className={promoCardClassName} style={promoCardStyle}>
                <div className={`${promoIconClassName} bg-yellow-50 text-yellow-500 dark:bg-yellow-950/50 dark:text-yellow-400`}>
                    <ShieldCheck size={30} strokeWidth={1.75} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className={promoTitleClassName}>Stay safe with places you can trust</h3>
                    <Link href="/help" className={promoButtonClassName}>Learn how</Link>
                </div>
            </div>
            <div className={promoCardClassName} style={promoCardStyle}>
                <div className={`${promoIconClassName} bg-yellow-50 text-yellow-500 dark:bg-yellow-950/50 dark:text-yellow-400`}>
                    <GraduationCap size={30} strokeWidth={1.75} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className={promoTitleClassName}>Find a student hostel close to campus</h3>
                    <Link href="/properties?category=Hostels" className={promoButtonClassName}>Browse hostels</Link>
                </div>
            </div>
            <div className={promoCardClassName} style={promoCardStyle}>
                <div className={`${promoIconClassName} bg-yellow-50 text-yellow-500 dark:bg-yellow-950/50 dark:text-yellow-400`}>
                    <Trophy size={30} strokeWidth={1.75} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className={promoTitleClassName}>Discover top-rated stays</h3>
                    <Link href="/properties" className={promoButtonClassName}>Browse places</Link>
                </div>
            </div>
        </section>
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
}

export default function HomePage() {
    const [properties, setProperties] = useState<Property[]>([]);
    const [isLoadingProperties, setIsLoadingProperties] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [activeFilter, setActiveFilter] = useState("");
    const [areFiltersVisible, setAreFiltersVisible] = useState(true);
    const [isBottomNavHidden, setIsBottomNavHidden] = useState(false);
    const [isDesktopFiltersHidden, setIsDesktopFiltersHidden] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [role, setRole] = useState<Role>("seeker");
    const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
    const [recentPropertyIds, setRecentPropertyIds] = useState<number[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);

    const unreadCount = notifications.filter((notification) => !notification.isRead).length;
    const canManageListings = isLoggedIn && role === "advertiser";
    const isAdmin = isLoggedIn && role === "admin";

    useEffect(() => {
        function applySession(session: Session | null) {
            setIsLoggedIn(Boolean(session));
            setUserId(session?.user.id ?? null);

            if (!session) {
                setRole("seeker");
            }
        }

        supabase.auth.getSession().then(({ data }) => {
            applySession(data.session);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            applySession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        async function loadProperties() {
            const { data, error } = await supabase.from("properties").select("*");

            if (error) {
                setLoadError(error.message);
                setIsLoadingProperties(false);
                return;
            }

            setProperties(((data ?? []) as PropertyRow[]).map(mapProperty));
            setIsLoadingProperties(false);
        }

        loadProperties();
    }, []);

    useEffect(() => {
        if (!userId) {
            setRole("seeker");
            setProfileAvatar(null);
            setIsProfileLoading(false);
            setFavoriteIds([]);
            setRecentPropertyIds([]);
            setNotifications([]);
            return;
        }

        const activeUserId = userId;
        let isCancelled = false;

        setRole("seeker");
        setProfileAvatar(null);
        setIsProfileLoading(true);
        setFavoriteIds([]);
        setRecentPropertyIds([]);
        setNotifications([]);

        async function loadUserData() {
            const [profileResult, favoritesResult, recentResult, notificationsResult] =
                await Promise.all([
                    supabase
                        .from("profiles")
                        .select("account_type,avatar_url")
                        .eq("id", activeUserId)
                        .maybeSingle(),
                    supabase
                        .from("favorites")
                        .select("property_id")
                        .eq("user_id", activeUserId),
                    supabase
                        .from("recent_views")
                        .select("property_id")
                        .eq("user_id", activeUserId)
                        .order("viewed_at", { ascending: false })
                        .limit(MAX_RECENT_VIEWS),
                    supabase
                        .from("notifications")
                        .select("*")
                        .eq("user_id", activeUserId)
                        .order("created_at", { ascending: false }),
                ]);

            if (isCancelled) return;

            if (profileResult.error) {
                console.error(profileResult.error.message);
            } else {
                const profile = profileResult.data as {
                    account_type: string | null;
                    avatar_url: string | null;
                } | null;
                const accountType = profile?.account_type;

                setProfileAvatar(profile?.avatar_url ?? null);

                setRole(
                    accountType === "advertiser" || accountType === "admin"
                        ? accountType
                        : "seeker",
                );
            }

            setIsProfileLoading(false);

            if (favoritesResult.error) {
                console.error(favoritesResult.error.message);
            } else {
                const rows = (favoritesResult.data ?? []) as {
                    property_id: number;
                }[];
                setFavoriteIds(rows.map((row) => row.property_id));
            }

            if (recentResult.error) {
                console.error(recentResult.error.message);
            } else {
                const rows = (recentResult.data ?? []) as {
                    property_id: number;
                }[];
                setRecentPropertyIds(rows.map((row) => row.property_id));
            }

            if (notificationsResult.error) {
                console.error(notificationsResult.error.message);
            } else {
                const rows = (notificationsResult.data ?? []) as NotificationRow[];
                setNotifications(rows.map(mapNotification));
            }
        }

        function handleFocus() {
            void loadUserData();
        }

        function handleVisibilityChange() {
            if (document.visibilityState === "visible") {
                void loadUserData();
            }
        }

        void loadUserData();
        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            isCancelled = true;
            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [userId]);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        function handleScroll() {
            const isAtTop = window.scrollY === 0;

            setAreFiltersVisible(isAtTop);

            if (isAtTop || window.scrollY < lastScrollY - 6) {
                setIsBottomNavHidden(false);
            } else if (window.scrollY > lastScrollY + 6) {
                setIsBottomNavHidden(true);
            }

            if (Math.abs(window.scrollY - lastScrollY) > 6) {
                lastScrollY = window.scrollY;
            }

            if (isAtTop) {
                setIsDesktopFiltersHidden(false);
            }
        }

        function handleWheel(event: WheelEvent) {
            if (window.innerWidth < 768) return;

            if (
                event.deltaY > 0 &&
                document.documentElement.scrollHeight > window.innerHeight
            ) {
                document.documentElement.style.overflowAnchor = "none";
                setIsDesktopFiltersHidden(true);
            } else if (event.deltaY < 0 && window.scrollY === 0) {
                setIsDesktopFiltersHidden(false);
            }
        }

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("wheel", handleWheel, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("wheel", handleWheel);
            document.documentElement.style.overflowAnchor = "";
        };
    }, []);

    async function handleLogout() {
        await supabase.auth.signOut();
        setIsLoggedIn(false);
        setUserId(null);
        setProfileAvatar(null);
        setIsProfileLoading(false);
        setRole("seeker");
        setFavoriteIds([]);
        setRecentPropertyIds([]);
        setNotifications([]);
        setIsMenuOpen(false);
        setIsNotificationsOpen(false);
        setActiveCategory("All");
        setActiveFilter("");
    }

    async function toggleFavorite(propertyId: number) {
        if (!isLoggedIn || !userId) {
            setIsLoginOpen(true);
            return;
        }

        const activeUserId = userId;
        const wasFavorite = favoriteIds.includes(propertyId);
        const propertyTitle =
            properties.find((property) => property.id === propertyId)?.title ??
            "Property";

        if (wasFavorite) {
            const { error } = await supabase
                .from("favorites")
                .delete()
                .eq("user_id", activeUserId)
                .eq("property_id", propertyId);

            if (error) {
                console.error(error.message);
                return;
            }

            setFavoriteIds((current) => current.filter((id) => id !== propertyId));
        } else {
            const { error } = await supabase.from("favorites").insert({
                user_id: activeUserId,
                property_id: propertyId,
            });

            if (error) {
                console.error(error.message);
                return;
            }

            setFavoriteIds((current) => [...current, propertyId]);
        }

        const notification = await createNotification({
            userId: activeUserId,
            title: wasFavorite ? "Removed from favorites" : "Added to favorites",
            message: wasFavorite
                ? `${propertyTitle} was removed from your favorites.`
                : `${propertyTitle} was added to your favorites.`,
        });

        if (notification) {
            setNotifications((current) => [notification, ...current]);
        }
    }

    async function handleRecentView(propertyId: number) {
        if (!userId) return;

        const saved = await saveRecentView(propertyId, userId);

        if (saved) {
            setRecentPropertyIds((current) =>
                [
                    propertyId,
                    ...current.filter((id) => id !== propertyId),
                ].slice(0, MAX_RECENT_VIEWS),
            );
        }
    }

    function handleOptionClick(option: string) {
        if (categories.includes(option as (typeof categories)[number])) {
            setActiveCategory((currentCategory) =>
                currentCategory === option ? "" : option,
            );
            setActiveFilter("");
            return;
        }

        setActiveFilter((currentFilter) =>
            currentFilter === option ? "" : option,
        );
    }

    function renderFilterButtons(mobile = false) {
        return allFilterOptions.map((option) => {
            const isCategory = categories.includes(
                option as (typeof categories)[number],
            );
            const isActive = isCategory
                ? activeCategory === option
                : activeFilter === option;

            return (
                <button
                    key={option}
                    type="button"
                    onClick={() => handleOptionClick(option)}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border ${
                        mobile ? "px-3 py-2 text-xs" : "px-4 py-2 text-sm"
                    } font-medium transition ${
                        isActive
                            ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                            : "border-gray-300 hover:border-gray-900 dark:border-gray-700"
                    }`}
                >
                    {option}
                </button>
            );
        });
    }

    const normalizedSearchQuery = searchQuery.trim().toLowerCase();

    function matchesProperty(property: Property) {
        const matchesSearch =
            !normalizedSearchQuery ||
            property.title.toLowerCase().includes(normalizedSearchQuery) ||
            property.subtitle.toLowerCase().includes(normalizedSearchQuery) ||
            property.details.toLowerCase().includes(normalizedSearchQuery) ||
            property.category.toLowerCase().includes(normalizedSearchQuery) ||
            property.availability.toLowerCase().includes(normalizedSearchQuery);

        const matchesFilter =
            !activeFilter || property.amenities.includes(activeFilter);

        return matchesSearch && matchesFilter;
    }

    const favoriteProperties = properties
        .filter(
            (property) =>
                favoriteIds.includes(property.id) && matchesProperty(property),
        )
        .sort(
            (firstProperty, secondProperty) =>
                Number(firstProperty.availability === "Fully booked") -
                Number(secondProperty.availability === "Fully booked"),
        );

    const recentProperties = recentPropertyIds
        .map((id) => properties.find((property) => property.id === id))
        .filter(
            (property): property is Property =>
                property !== undefined && matchesProperty(property),
        );

    const categorySections = (["Hostels", "Houses"] as Category[])
        .map((category) => ({
            title: category,
            category,
            items: properties
                .filter(
                    (property) =>
                        property.category === category &&
                        !property.isPopularDemo &&
                        matchesProperty(property),
                )
                .sort(
                    (firstProperty, secondProperty) =>
                        Number(firstProperty.availability === "Fully booked") -
                        Number(secondProperty.availability === "Fully booked"),
                ),
        }))
        .filter((section) => section.items.length > 0);

    const maxBookings = Math.max(
        1,
        ...properties.map((property) => property.bookings),
    );

    function getPopularProperties(category: Category) {
        return properties
            .filter(
                (property) =>
                    property.category === category && matchesProperty(property),
            )
            .sort(
                (firstProperty, secondProperty) =>
                    getPopularityScore(secondProperty, maxBookings) -
                    getPopularityScore(firstProperty, maxBookings),
            )
            .slice(0, POPULAR_LIMIT);
    }

    const popularHostels = getPopularProperties("Hostels");
    const popularHouses = getPopularProperties("Houses");

    const hostelsSection = categorySections.find(
        (section) => section.category === "Hostels",
    );
    const housesSection = categorySections.find(
        (section) => section.category === "Houses",
    );

    const visibleSections =
        activeCategory === "All" || activeCategory === ""
            ? [
                ...(recentProperties.length > 0
                    ? [
                        {
                            title: "Recently viewed",
                            category: "Recent",
                            items: recentProperties,
                        },
                    ]
                    : []),
                ...(favoriteProperties.length > 0
                    ? [
                        {
                            title: "Your favourite",
                            category: "Favorites",
                            items: favoriteProperties,
                        },
                    ]
                    : []),
                ...(hostelsSection ? [hostelsSection] : []),
                ...(housesSection ? [housesSection] : []),
                ...(popularHostels.length > 0
                    ? [
                        {
                            title: "Most popular hostels",
                            category: "PopularHostels",
                            items: popularHostels,
                        },
                    ]
                    : []),
                ...(popularHouses.length > 0
                    ? [
                        {
                            title: "Popular houses",
                            category: "PopularHouses",
                            items: popularHouses,
                        },
                    ]
                    : []),
            ]
            : activeCategory === "Favorites"
                ? favoriteProperties.length > 0
                    ? [
                        {
                            title: "Your favourite",
                            category: "Favorites",
                            items: favoriteProperties,
                        },
                    ]
                    : []
                : categorySections.filter(
                    (section) => section.category === activeCategory,
                );

    function openWishlists() {
        setActiveCategory("Favorites");
        setActiveFilter("");
        setIsMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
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

    return (
        <main className="min-h-screen bg-white pb-0 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            {isMenuOpen && (
                <div className="fixed inset-0 z-[70]" onClick={() => setIsMenuOpen(false)}>
                    <div className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={(event) => event.stopPropagation()}>
                        {isLoggedIn ? (
                            <>
                                {isAdmin && (
                                    <Link href="/admin/dashboard" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                        <LayoutDashboard size={21} />
                                        <span>Dashboard</span>
                                    </Link>
                                )}
                                <Link href="/messages" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex">
                                    <MessageCircle size={21} />
                                    <span>Messages</span>
                                </Link>
                                <Link href="/bookings" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <CalendarDays size={21} />
                                    <span>Bookings</span>
                                </Link>
                                {(canManageListings || isAdmin) && (
                                    <Link href="/my-listings" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                        <BriefcaseBusiness size={21} />
                                        <span>My listings</span>
                                    </Link>
                                )}
                                <button type="button" onClick={openWishlists} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800 md:flex">
                                    <Heart size={21} />
                                    <span>Wishlists</span>
                                </button>
                                <Link href="/account-settings" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <Settings size={21} />
                                    <span>Account settings</span>
                                </Link>
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <Link href="/help" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </Link>
                                <Link href="/feedback" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <MessageSquare size={21} />
                                    <span>Feedback</span>
                                </Link>
                                <ThemeToggle variant="menu" />
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <button type="button" onClick={handleLogout} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <LogOut size={21} />
                                    <span>Log out</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/help" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex">
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </Link>
                                <Link href="/feedback" onClick={() => setIsMenuOpen(false)} className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex">
                                    <MessageSquare size={21} />
                                    <span>Feedback</span>
                                </Link>
                                <ThemeToggle variant="menu" />
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <Link href="/signup" onClick={() => setIsMenuOpen(false)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <BriefcaseBusiness size={21} />
                                    <span>Become an Advertiser</span>
                                </Link>
                                <button type="button" onClick={() => { setIsMenuOpen(false); setIsLoginOpen(true); }} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <LogIn size={21} />
                                    <span>Log in or sign up</span>
                                </button>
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

            {isLoginOpen && (
                <LoginModal
                    onClose={() => setIsLoginOpen(false)}
                    onLoginSuccess={() => {
                        setIsLoggedIn(true);
                        setIsLoginOpen(false);
                    }}
                />
            )}

            <header className="sticky top-0 z-40 hidden bg-white backdrop-blur dark:bg-gray-950 md:block">
                <div className="relative mx-auto flex h-24 max-w-7xl items-center justify-between gap-8 px-6">
                    <Link href="/" className="flex items-center gap-2 text-xl font-bold">
                        <Image src={logo} alt="StayFinder" width={160} height={56} priority className="h-12 w-auto object-contain" />
                    </Link>
                    <div className="absolute left-1/2 top-1/2 flex w-[300px] -translate-x-1/2 -translate-y-1/2 items-center gap-1">
                        <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search for a place" className="h-11 min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-4 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-900" />
                        <button type="button" aria-label="Search" className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900">
                            <Search size={18} />
                        </button>
                    </div>
                    <div className="flex items-center gap-3">
                        {isLoggedIn && <NotificationsButton isOpen={isNotificationsOpen} unreadCount={unreadCount} onClick={toggleNotifications} />}
                        {isLoggedIn ? (
                            <Link href="/profile" aria-label="Open profile" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700" style={isAdmin ? { borderWidth: "2px", borderStyle: "solid", borderColor: "#dc2626" } : undefined}>
                                {isProfileLoading ? (
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                        <UserCircle size={19} className="text-gray-500" />
                                    </span>
                                ) : (
                                    <img src={profileAvatar || profileImage} alt="Your profile" className="h-9 w-9 rounded-full object-cover" />
                                )}
                            </Link>
                        ) : (
                            <button type="button" onClick={() => setIsLoginOpen(true)} aria-label="Open login" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                                <UserCircle size={19} />
                            </button>
                        )}
                        <button type="button" onClick={() => { setIsNotificationsOpen(false); setIsMenuOpen(!isMenuOpen); }} aria-label="Open menu" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
                        </button>
                    </div>
                </div>
                {areFiltersVisible && !isDesktopFiltersHidden && (
                    <div className="flex justify-center px-6 pb-4 pt-4">
                        <div className="flex max-w-full flex-wrap justify-center gap-2">{renderFilterButtons()}</div>
                    </div>
                )}
            </header>

            <header className="sticky top-0 z-40 bg-white dark:bg-gray-950 md:hidden">
                <div className="flex items-center gap-2 px-4 py-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search for a place" className="h-11 min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-4 text-base outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-900" />
                        <button type="button" aria-label="Search" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900">
                            <Search size={17} />
                        </button>
                    </div>
                    {isLoggedIn && <NotificationsButton isOpen={isNotificationsOpen} unreadCount={unreadCount} onClick={toggleNotifications} />}
                    <button type="button" onClick={() => { setIsNotificationsOpen(false); setIsMenuOpen(!isMenuOpen); }} aria-label="Open menu" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800">
                        {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
                {areFiltersVisible && (
                    <div className="flex w-full items-center gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {renderFilterButtons(true)}
                    </div>
                )}
            </header>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-8">
                {loadError && (
                    <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{loadError}</p>
                )}

                {isLoadingProperties ? (
                    <div className="py-20 text-center">
                        <p className="text-sm text-gray-500">Loading places...</p>
                    </div>
                ) : visibleSections.length > 0 ? (
                    visibleSections.map((section, sectionIndex) => (
                        <Fragment key={section.category}>
                            <PropertySection
                                isLast={sectionIndex === visibleSections.length - 1}
                                title={section.title}
                                category={section.category}
                                items={section.items}
                                favoriteIds={favoriteIds}
                                onToggleFavorite={toggleFavorite}
                                onRecentView={handleRecentView}
                            />
                            {section.category === "Hostels" &&
                                (activeCategory === "All" || activeCategory === "") && (
                                    <PromoCards />
                                )}
                        </Fragment>
                    ))
                ) : (
                    <div className="py-20 text-center">
                        <h2 className="text-xl font-bold">No places found</h2>
                        <p className="mt-2 text-sm text-gray-500">Try a different search term, category, or filter.</p>
                    </div>
                )}
            </section>

            <Footer />

            <nav
                className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-2 dark:border-gray-800 dark:bg-gray-950 md:hidden"
                style={{
                    transform: isBottomNavHidden ? "translateY(100%)" : "translateY(0)",
                    transition: "transform 300ms ease",
                }}
            >
                <button type="button" onClick={() => { setActiveCategory("All"); setActiveFilter(""); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`flex cursor-pointer flex-col items-center gap-1 ${activeCategory === "Favorites" ? "text-gray-500" : "text-yellow-600"}`}>
                    <House size={20} />
                    <span className="text-[11px] font-medium">Home</span>
                </button>

                {isLoggedIn ? (
                    <>
                        <Link href="/messages" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500">
                            <MessageCircle size={20} />
                            <span className="text-[11px] font-medium">Messages</span>
                        </Link>
                        <button type="button" onClick={() => { setActiveCategory("Favorites"); setActiveFilter(""); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Open wishlists" className={`flex cursor-pointer flex-col items-center gap-1 ${activeCategory === "Favorites" ? "text-yellow-600" : "text-gray-500"}`}>
                            <Heart size={20} />
                            <span className="text-[11px] font-medium">Wishlists</span>
                        </button>
                        <Link href="/profile" aria-label="Open profile" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500">
                            {isProfileLoading ? (
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                    <UserCircle size={16} className="text-gray-500" />
                                </span>
                            ) : (
                                <img src={profileAvatar || profileImage} alt="Your profile" className="h-6 w-6 rounded-full object-cover" style={isAdmin ? { borderWidth: "2px", borderStyle: "solid", borderColor: "#dc2626" } : undefined} />
                            )}
                            <span className="text-[11px] font-medium">Profile</span>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link href="/feedback" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500">
                            <MessageSquare size={20} />
                            <span className="text-[11px] font-medium">Feedback</span>
                        </Link>
                        <Link href="/help" className="flex cursor-pointer flex-col items-center gap-1 text-gray-500">
                            <CircleHelp size={20} />
                            <span className="text-[11px] font-medium">Help</span>
                        </Link>
                        <button type="button" onClick={() => setIsLoginOpen(true)} className="flex cursor-pointer flex-col items-center gap-1 text-gray-500">
                            <UserCircle size={20} />
                            <span className="text-[11px] font-medium">Log in</span>
                        </button>
                    </>
                )}
            </nav>
        </main>
    );
}