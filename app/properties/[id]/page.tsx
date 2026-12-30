"use client";

import {
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type FormEvent,
    type TouchEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    Bell,
    BedDouble,
    BookOpen,
    BriefcaseBusiness,
    CalendarDays,
    CarFront,
    Cctv,
    CircleHelp,
    CookingPot,
    Eye,
    EyeOff,
    Flag,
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
    PawPrint,
    Pencil,
    Phone,
    Refrigerator,
    Settings,
    Share2,
    Snowflake,
    Star,
    Trash2,
    Tv,
    UserCircle,
    Wifi,
    X,
} from "lucide-react";
import Toast, { type ToastType } from "../../components/toast";
import ThemeToggle from "../../components/theme-toggle";
import logo from "../../image/stayfinder_icon.svg";

type TourType = "In-person" | "Online";

type TourDate = {
    weekday: string;
    date: string;
    label: string;
};

type TourBooking = {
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
    userId?: string;
    name: string;
    location: string;
    image: string;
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

type Role = "seeker" | "advertiser" | "admin";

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

type PropertyOwnership = {
    id: number;
    ownerId: string | null;
};

type ReportTarget = "listing" | "user";

type NotificationItem = {
    id: number | string;
    title: string;
    message?: string;
    time?: string;
    isRead: boolean;
};

const ADMIN_USER_ID = "demo-admin";

const propertyListing: PropertyOwnership = {
    id: 1,
    ownerId: "demo-advertiser",
};

// Demo role, shared with the other pages
const ROLE_KEY = "stayfinder-role";
const ROLE_EVENT = "stayfinder-role-change";
const DEFAULT_ROLE: Role = "advertiser";

const demoRoles: { role: Role; label: string }[] = [
    { role: "seeker", label: "Seeker" },
    { role: "advertiser", label: "Advertiser" },
    { role: "admin", label: "Admin" },
];

function getDemoAccount(role: Role): UserAccount {
    const fullNames: Record<Role, string> = {
        seeker: "Demo Guest",
        advertiser: "Patrick Otabil",
        admin: "Admin",
    };

    return {
        id: `demo-${role}`,
        fullName: fullNames[role],
    };
}

function saveRole(role: Role) {
    try {
        window.localStorage.setItem(ROLE_KEY, role);
    } catch {
        // Storage is unavailable, so the role is not saved.
    }

    window.dispatchEvent(new Event(ROLE_EVENT));
}

function subscribeToRole(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(ROLE_EVENT, onChange);

    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(ROLE_EVENT, onChange);
    };
}

function getRoleSnapshot(): Role {
    try {
        const value = window.localStorage.getItem(ROLE_KEY);

        if (value === "seeker" || value === "advertiser" || value === "admin") {
            return value;
        }
    } catch {
        // Storage is unavailable, so the default role is used.
    }

    return DEFAULT_ROLE;
}

function getRoleServerSnapshot(): Role {
    return DEFAULT_ROLE;
}

const reportReasons: ReportReason[] = [
    "It’s inaccurate or incorrect",
    "It’s not a real place to stay",
    "It’s a scam",
    "It’s offensive",
    "It’s something else",
];

const initialNotifications: NotificationItem[] = [
    {
        id: 3,
        title: "New message",
        message: "You have a new message from a host.",
        isRead: false,
    },
    {
        id: 1,
        title: "Booking confirmed",
        message: "Your East Legon house booking is confirmed.",
        isRead: true,
    },
    {
        id: 2,
        title: "Welcome to StayFinder",
        message: "Your account is ready to use.",
        isRead: true,
    },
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
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=85",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=85",
];

const amenities = [
    { label: "Bed", icon: BedDouble },
    { label: "Kitchen", icon: CookingPot },
    { label: "WiFi", icon: Wifi },
    { label: "Fridge", icon: Refrigerator },
    { label: "Free parking on premises", icon: CarFront },
    { label: "Pets allowed", icon: PawPrint },
    { label: "TV", icon: Tv },
    { label: "Study room", icon: BookOpen },
    { label: "Air conditioning", icon: Snowflake, unavailable: true },
    {
        label: "Exterior security cameras on property",
        icon: Cctv,
        unavailable: true,
    },
];

const initialReviews: GuestReview[] = [
    {
        id: "isaac-cozy",
        name: "Isaac",
        location: "Accra, Ghana",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
        date: "February 2026",
        stay: "Stayed one night",
        comment: "Very cozy place to spend the weekend. Very neat.",
        rating: 5,
    },
    {
        id: "isaac-comfortable",
        name: "Isaac",
        location: "Accra, Ghana",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80",
        date: "February 2026",
        stay: "Stayed one night",
        comment: "Very neat and comfortable. I had a good time there.",
        rating: 5,
    },
    {
        id: "ama-mensah",
        name: "Ama Mensah",
        location: "Kumasi, Ghana",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
        date: "January 2026",
        stay: "Stayed two nights",
        comment: "A peaceful place with everything we needed for our stay.",
        rating: 5,
    },
    {
        id: "kwame-boateng",
        name: "Kwame Boateng",
        location: "Accra, Ghana",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
        date: "January 2026",
        stay: "Stayed one night",
        comment: "The apartment was clean, comfortable, and easy to find.",
        rating: 5,
    },
    {
        id: "efua-owusu",
        name: "Efua Owusu",
        location: "Tema, Ghana",
        image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80",
        date: "December 2025",
        stay: "Stayed two nights",
        comment: "We enjoyed our stay and appreciated the quiet location.",
        rating: 5,
    },
];

const hostListings: Listing[] = [
    {
        id: 24,
        title: "Patrick’s Garden Apartment",
        subtitle: "A furnished apartment in a peaceful area",
        details: "1 bedroom · 1 bed · 1 bath",
        price: "GHC700",
        period: "per week",
        rating: "4.8",
        reviews: 8,
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 25,
        title: "Family Home in North Legon",
        subtitle: "Spacious house with secure parking",
        details: "3 bedrooms · 3 beds · 2 baths",
        price: "GHC1,300",
        period: "per week",
        rating: "4.9",
        reviews: 11,
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 26,
        title: "Patrick’s City Apartment",
        subtitle: "Modern apartment close to local shops",
        details: "2 bedrooms · 2 beds · 1 bath",
        price: "GHC950",
        period: "per week",
        rating: "4.7",
        reviews: 14,
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 27,
        title: "Bright Home in Adenta",
        subtitle: "Comfortable home with a spacious living area",
        details: "3 bedrooms · 3 beds · 2 baths",
        price: "GHC1,100",
        period: "per week",
        rating: "4.8",
        reviews: 10,
        image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85",
    },
];

const profileImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=85";

// Second title and who the place is for (replace with real data from your backend later)
const propertySubtitle = "Affordable rooms close to transport";
const propertyGenderLine = "Male & Female"; // "Male only" | "Female only" | "Male & Female"

function formatTourDate(dateLabel: string) {
    const date = new Date(`${dateLabel}T00:00:00`);

    return new Intl.DateTimeFormat("en", {
        weekday: "short",
        month: "short",
        day: "numeric",
    }).format(date);
}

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
                        onLogin,
                    }: {
    onClose: () => void;
    onLogin: (account: UserAccount) => void;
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

        setIsSubmitting(false);
        onLogin(getDemoAccount(getRoleSnapshot()));
    }

    function handleDemoLogin(role: Role) {
        saveRole(role);
        onLogin(getDemoAccount(role));
    }

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6"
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
                className="relative my-auto w-full max-w-sm rounded-3xl bg-white px-5 py-6 shadow-2xl dark:bg-gray-950 sm:px-7"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close login"
                    className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                >
                    <X size={18} />
                </button>

                <Link
                    href="/"
                    onClick={onClose}
                    aria-label="StayFinder home"
                    className="mb-3 flex justify-center"
                >
                    <Image
                        src={logo}
                        alt="StayFinder"
                        width={60}
                        height={60}
                        priority
                        className="h-12 w-12 object-contain"
                    />
                </Link>

                <div className="mb-5 text-center">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Log in to StayFinder
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-300">
                        Welcome back. Enter your details to continue.
                    </p>
                </div>

                <form onSubmit={handleLogin} noValidate className="space-y-3">
                    <div>
                        <label
                            htmlFor="popup-email"
                            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                        >
                            Email address
                        </label>
                        <div className="relative">
                            <Mail
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                id="popup-email"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="h-11 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label
                                htmlFor="popup-password"
                                className="block text-sm font-semibold text-gray-700 dark:text-gray-200"
                            >
                                Password
                            </label>
                            <Link
                                href="/forgot-password"
                                onClick={onClose}
                                className="text-sm font-semibold text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div className="relative">
                            <LockKeyhole
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                id="popup-password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="h-11 w-full rounded-2xl border border-gray-300 bg-white pl-12 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword((current) => !current)
                                }
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                            >
                                {showPassword ? (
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
                        className="flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-amber-400 px-5 text-sm font-bold text-gray-950 transition hover:bg-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? "Signing in..." : "Log in"}
                    </button>
                </form>

                <div className="my-4 flex items-center gap-4">
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Or continue with
                    </span>
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            setToast({
                                type: "error",
                                message: "Google login is not connected yet.",
                            })
                        }
                        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50"
                    >
                        <GoogleIcon />
                        <span>Google</span>
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setToast({
                                type: "error",
                                message: "Apple login is not connected yet.",
                            })
                        }
                        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-300 dark:bg-white dark:text-gray-900 dark:hover:bg-amber-50"
                    >
                        <AppleIcon />
                        <span>Apple</span>
                    </button>
                </div>

                <div className="mt-5">
                    <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Demo login
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                        {demoRoles.map(({ role, label }) => (
                            <button
                                key={role}
                                type="button"
                                onClick={() => handleDemoLogin(role)}
                                className="flex h-10 cursor-pointer items-center justify-center rounded-2xl border border-gray-300 bg-white px-2 text-sm font-semibold text-gray-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800"
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                <p className="mt-5 text-center text-sm text-gray-600 dark:text-gray-300">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/signup"
                        onClick={onClose}
                        className="font-bold text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}

function ReportModal({
                         target,
                         onClose,
                         onSuccess,
                     }: {
    target: ReportTarget;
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
    const reportedSubject =
        target === "user" ? "Patrick Otabil" : "this listing";

    return (
        <div
            className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-5"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="report-dialog-title"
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
                        id="report-dialog-title"
                        className="text-lg font-bold sm:text-xl"
                    >
                        {step === 1
                            ? `Why are you reporting ${reportedSubject}?`
                            : "Review your report"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {target === "user"
                            ? "Your report about this user will be reviewed by StayFinder."
                            : "This won’t be shared with the Host."}
                    </p>
                </header>

                {step === 1 ? (
                    <>
                        <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-6">
                            <fieldset>
                                <legend className="sr-only">
                                    Choose a reason for reporting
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
                                onClick={() => canContinue && setStep(2)}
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
                                You’re reporting {reportedSubject} because:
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
                              existingBooking,
                          }: {
    onClose: () => void;
    onSuccess: (booking: TourBooking) => void;
    initialTourType: TourType;
    existingBooking: TourBooking | null;
}) {
    const [step, setStep] = useState<1 | 2>(1);
    const [dates, setDates] = useState<TourDate[]>([]);
    const [selectedDate, setSelectedDate] = useState(
        existingBooking?.date ?? "",
    );
    const [selectedTime, setSelectedTime] = useState(
        existingBooking?.time ?? "",
    );
    const [tourType, setTourType] = useState(
        existingBooking?.type ?? initialTourType,
    );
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

        if (
            existingBooking &&
            !nextDates.some((date) => date.label === existingBooking.date)
        ) {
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
        const message = String(formData.get("message") ?? "").trim();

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

        onSuccess({
            date: selectedDate,
            time: selectedTime,
            type: tourType,
            name,
            email,
            phone,
            message,
        });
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
                        {existingBooking ? "Edit your tour" : "Book a tour"}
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
                                        backgroundImage: `url("${propertyPhotos[0]}")`,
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
                                        (type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => setTourType(type)}
                                                aria-pressed={tourType === type}
                                                className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                                                    tourType === type
                                                        ? "border-yellow-500 bg-yellow-100 dark:bg-yellow-950"
                                                        : "border-gray-300 hover:border-yellow-500 dark:border-gray-700"
                                                }`}
                                            >
                                                {type} tour
                                            </button>
                                        ),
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
                                    {existingBooking
                                        ? "Choose a new date, time, or tour type."
                                        : "Your tour will be booked after confirming your contact details."}
                                </p>

                                <div className="mt-4 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                    {dates.map((date) => (
                                        <button
                                            key={date.label}
                                            type="button"
                                            onClick={() =>
                                                setSelectedDate(date.label)
                                            }
                                            aria-pressed={
                                                selectedDate === date.label
                                            }
                                            className={`flex min-w-[105px] shrink-0 snap-start flex-col items-center justify-center rounded-xl border-2 px-3 py-3 transition ${
                                                selectedDate === date.label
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
                                    ))}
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
                                    {tourType} tour appointment
                                </p>
                                <p className="mt-1 text-gray-600 dark:text-gray-300">
                                    {chosenDate
                                        ? `${chosenDate.weekday}, ${chosenDate.date}`
                                        : formatTourDate(selectedDate)}{" "}
                                    · {selectedTime}
                                </p>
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
                                    defaultValue={existingBooking?.name ?? ""}
                                    placeholder="Your full name"
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900"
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
                                        defaultValue={existingBooking?.email ?? ""}
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900"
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
                                        defaultValue={existingBooking?.phone ?? ""}
                                        placeholder="+233 54 000 0000"
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="tour-message"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Message (optional)
                                </label>
                                <textarea
                                    id="tour-message"
                                    name="message"
                                    rows={3}
                                    defaultValue={
                                        existingBooking?.message ??
                                        "I'm looking forward to touring with you!"
                                    }
                                    className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900"
                                />
                            </div>
                        </div>

                        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 p-3 dark:border-gray-800 sm:px-5">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-2 py-3 font-semibold text-yellow-700 dark:text-yellow-300"
                            >
                                <ArrowLeft size={20} />
                                Back
                            </button>
                            <button
                                type="submit"
                                className="cursor-pointer rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-gray-900"
                            >
                                {existingBooking
                                    ? "Save tour changes"
                                    : "Schedule tour"}
                            </button>
                        </footer>
                    </form>
                )}
            </section>
        </div>
    );
}

function DeleteListingModal({
                                onClose,
                                onConfirm,
                            }: {
    onClose: () => void;
    onConfirm: () => void;
}) {
    return (
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-listing-title"
                className="w-full max-w-sm rounded-2xl bg-white p-6 text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 id="delete-listing-title" className="text-lg font-bold">
                    Delete this listing?
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                    This will permanently remove Pabi Villa. This action
                    cannot be undone.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        Delete
                    </button>
                </div>
            </section>
        </div>
    );
}

function DeleteReviewModal({
                               onClose,
                               onConfirm,
                           }: {
    onClose: () => void;
    onConfirm: () => void;
}) {
    return (
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-review-title"
                className="w-full max-w-sm rounded-2xl bg-white p-6 text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 id="delete-review-title" className="text-lg font-bold">
                    Delete this review?
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                    This will permanently remove the review. This action cannot
                    be undone.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        Delete
                    </button>
                </div>
            </section>
        </div>
    );
}

function ListingCard({ listing }: { listing: Listing }) {
    return (
        <Link
            href={`/properties/${listing.id}`}
            className="block h-full overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
            <img
                src={listing.image}
                alt={listing.title}
                className="h-48 w-full object-cover"
            />
            <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold">{listing.title}</h3>
                    <span className="shrink-0 text-sm font-medium">
                        <span className="text-yellow-500">★</span>{" "}
                        {listing.rating}
                    </span>
                </div>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {listing.subtitle}
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {listing.details}
                </p>
                <p className="mt-3 text-sm">
                    <span className="font-bold">{listing.price}</span>{" "}
                    {listing.period}
                    <span className="text-gray-500 dark:text-gray-400">
                        {" "}
                        · {listing.reviews} reviews
                    </span>
                </p>
            </div>
        </Link>
    );
}

function Footer() {
    const [isWhatsAppOptionsOpen, setIsWhatsAppOptionsOpen] = useState(false);

    return (
        <footer className="mt-8 border-t border-gray-200 bg-white text-gray-900 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100">
            <div className="mx-auto max-w-7xl px-5 pb-0 pt-12 text-left md:px-6 lg:pt-16">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Link
                            href="/"
                            aria-label="StayFinder home"
                            className="flex items-center justify-start gap-2"
                        >
                            <Image
                                src={logo}
                                alt="StayFinder logo"
                                width={48}
                                height={48}
                                className="h-10 w-10 object-contain"
                            />
                            <span className="text-xl font-bold">StayFinder</span>
                        </Link>
                        <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
                            Find comfortable, affordable, and reliable
                            accommodation for your next stay.
                        </p>
                        <div className="mt-6 flex items-center justify-start gap-3">
                            <a
                                href="#"
                                aria-label="Facebook"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300"
                            >
                                <FacebookIcon />
                            </a>
                            <a
                                href="#"
                                aria-label="Instagram"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300"
                            >
                                <InstagramIcon />
                            </a>
                            <a
                                href="#"
                                aria-label="Twitter"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-yellow-400 hover:text-gray-950 dark:bg-gray-800 dark:text-gray-300"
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
                            <div className="flex items-start justify-start gap-3">
                                <MapPin
                                    size={18}
                                    className="mt-0.5 shrink-0 text-yellow-500 dark:text-yellow-400"
                                />
                                <span>Accra, Ghana</span>
                            </div>
                            <a
                                href="mailto:support@stayfinder.com"
                                className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500"
                            >
                                <Mail size={18} className="text-yellow-500" />
                                <span>support@stayfinder.com</span>
                            </a>
                            <div className="flex flex-col items-start gap-4">
                                <a
                                    href="tel:+233543877778"
                                    className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500"
                                >
                                    <Phone
                                        size={18}
                                        className="shrink-0 text-yellow-500"
                                    />
                                    <span>+233 54 387 7778</span>
                                </a>
                                <a
                                    href="tel:+233245851838"
                                    className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500"
                                >
                                    <Phone
                                        size={18}
                                        className="shrink-0 text-yellow-500"
                                    />
                                    <span>+233 24 585 1838</span>
                                </a>
                            </div>
                            <div className="relative flex flex-col items-start">
                                <button
                                    type="button"
                                    aria-expanded={isWhatsAppOptionsOpen}
                                    onClick={() =>
                                        setIsWhatsAppOptionsOpen(
                                            (isOpen) => !isOpen,
                                        )
                                    }
                                    className="flex cursor-pointer items-center justify-start gap-3 text-green-600 hover:text-yellow-500 dark:text-green-400 dark:hover:text-yellow-400"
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
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] =
        useState<NotificationItem[]>(initialNotifications);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isTourBookingOpen, setIsTourBookingOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [reviewIdToDelete, setReviewIdToDelete] = useState<string | null>(null);
    // Mobile bottom navigation: hides while scrolling down, returns when scrolling up
    const [isBottomNavHidden, setIsBottomNavHidden] = useState(false);
    const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
    const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [selectedTourType, setSelectedTourType] =
        useState<TourType>("In-person");
    const [tourBooking, setTourBooking] = useState<TourBooking | null>(null);
    const [showAllReviews, setShowAllReviews] = useState(false);
    const [isEditingReview, setIsEditingReview] = useState(false);
    const [userReview, setUserReview] = useState<GuestReview | null>(null);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviews, setReviews] = useState(initialReviews);
    const [reviewMessage, setReviewMessage] = useState("");
    const [bookingToast, setBookingToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    const role = useSyncExternalStore(
        subscribeToRole,
        getRoleSnapshot,
        getRoleServerSnapshot,
    );

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead,
    ).length;

    const isLoggedIn = currentUser !== null;
    const isOwner =
        currentUser !== null &&
        propertyListing.ownerId !== null &&
        currentUser.id === propertyListing.ownerId;
    const canManageListings = isLoggedIn && role === "advertiser";
    const isAdmin =
        currentUser !== null &&
        (role === "admin" || currentUser.id === ADMIN_USER_ID);
    const canEditListing = isOwner || isAdmin;
    const canDeleteListing = isOwner || isAdmin;

    const reviewAverage =
        reviews.length > 0
            ? (
                reviews.reduce((total, review) => total + review.rating, 0) /
                reviews.length
            ).toFixed(1)
            : "0.0";

    useEffect(() => {
        let lastScrollY = window.scrollY;

        function handleScroll() {
            const isAtTop = window.scrollY === 0;

            if (isAtTop || window.scrollY < lastScrollY - 6) {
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

    function handleLogout() {
        setCurrentUser(null);
        setIsMenuOpen(false);
        setIsNotificationsOpen(false);
    }

    function handleDemoLogin(account: UserAccount) {
        setCurrentUser(account);
        setIsLoginOpen(false);
        setBookingToast({
            type: "success",
            message: `Logged in as ${account.fullName}.`,
        });
    }

    function handleBookTour() {
        if (!isLoggedIn) {
            setIsLoginOpen(true);
            return;
        }

        setIsTourBookingOpen(true);
    }

    function handleTourAction() {
        if (isOwner) {
            router.push("/dashboard?tab=tours");
            return;
        }

        handleBookTour();
    }

    function getTourActionLabel() {
        if (isOwner) return "Check tour bookings";
        return tourBooking ? "Edit tour" : "Book a tour";
    }

    function handleEditListing() {
        if (!canEditListing) return;

        // Edit page will be added later.
        router.push(`/properties/${propertyListing.id}/edit`);
    }

    function handleDeleteListing() {
        if (!canDeleteListing) return;

        // Demo only: connect to the database when Supabase is added.
        setIsDeleteOpen(false);
        setBookingToast({
            type: "success",
            message: "Your listing has been deleted.",
        });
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

        setReportTarget(target);
    }

    function handleLoginClose() {
        setIsLoginOpen(false);
    }

    function toggleNotifications() {
        setIsMenuOpen(false);
        setIsNotificationsOpen((current) => !current);
    }

    function selectNotification(notificationId: NotificationItem["id"]) {
        setNotifications((current) =>
            current.map((notification) =>
                notification.id === notificationId
                    ? { ...notification, isRead: true }
                    : notification,
            ),
        );
        setIsNotificationsOpen(false);
    }

    function removeNotification(notificationId: NotificationItem["id"]) {
        setNotifications((current) =>
            current.filter((notification) => notification.id !== notificationId),
        );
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

    function handleSubmitReview(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!isLoggedIn || !currentUser || (!tourBooking && !isAdmin)) return;

        const comment = reviewMessage.trim();
        if (reviewRating === 0 || comment.length < 10) return;

        const date = new Intl.DateTimeFormat("en", {
            month: "long",
            year: "numeric",
        }).format(new Date());

        if (userReview) {
            const updatedReview: GuestReview = {
                ...userReview,
                rating: reviewRating,
                comment,
                edited: true,
                editedAt: date,
            };

            setReviews((currentReviews) =>
                currentReviews.map((review) =>
                    review.id === updatedReview.id ? updatedReview : review,
                ),
            );
            setUserReview(updatedReview);
            setBookingToast({
                type: "success",
                message: "Your review has been updated.",
            });
        } else {
            const newReview: GuestReview = {
                id: `guest-review-${Date.now()}`,
                userId: currentUser.id,
                name: currentUser.fullName,
                location: "StayFinder guest",
                image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
                date,
                stay: isAdmin ? "StayFinder admin" : "Booked a tour",
                comment,
                rating: reviewRating,
            };

            setReviews((currentReviews) => [newReview, ...currentReviews]);
            setUserReview(newReview);
            setBookingToast({
                type: "success",
                message: "Your review has been added.",
            });
        }

        setReviewRating(0);
        setReviewMessage("");
        setIsEditingReview(false);
        setShowAllReviews(true);
    }

    function canDeleteReview(review: GuestReview) {
        if (!currentUser) return false;

        return isAdmin || review.userId === currentUser.id;
    }

    function requestDeleteReview(reviewId: string) {
        setReviewIdToDelete(reviewId);
    }

    function handleDeleteReview(reviewId: string) {
        if (!currentUser) return;

        const reviewToDelete = reviews.find(
            (review) => review.id === reviewId,
        );

        if (!reviewToDelete) return;

        if (!isAdmin && reviewToDelete.userId !== currentUser.id) {
            return;
        }

        setReviews((currentReviews) =>
            currentReviews.filter((review) => review.id !== reviewId),
        );

        if (userReview?.id === reviewId) {
            setUserReview(null);
            setIsEditingReview(false);
            setReviewRating(0);
            setReviewMessage("");
        }

        setBookingToast({
            type: "success",
            message: "Your review has been deleted.",
        });
    }

    function handleConfirmDeleteReview() {
        if (!reviewIdToDelete) return;

        handleDeleteReview(reviewIdToDelete);
        setReviewIdToDelete(null);
    }

    function handleReportSuccess() {
        const reportedUser = reportTarget === "user";
        setReportTarget(null);
        setBookingToast({
            type: "success",
            message: reportedUser
                ? "Thanks for reporting this user. Our team will review it."
                : "Thanks for reporting this listing. Our team will review it.",
        });
    }

    async function handleShare() {
        const shareData = {
            title: "Pabi Villa",
            text: "Check out Pabi Villa on StayFinder.",
            url: window.location.href,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
                return;
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }
            }
        }

        try {
            await navigator.clipboard.writeText(window.location.href);
            setBookingToast({
                type: "success",
                message: "Listing link copied to clipboard.",
            });
        } catch {
            setBookingToast({
                type: "error",
                message: "Unable to share this listing. Please copy the URL from your browser.",
            });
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

        if (Math.abs(swipeDistance) >= 45) {
            setActivePhotoIndex((currentIndex) => {
                if (swipeDistance > 0) {
                    return (currentIndex + 1) % propertyPhotos.length;
                }

                return (
                    (currentIndex - 1 + propertyPhotos.length) %
                    propertyPhotos.length
                );
            });
        }

        setTouchStartX(null);
    }

    return (
        <main className="min-h-screen bg-white pb-0 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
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
                        className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {isLoggedIn ? (
                            <>
                                {isAdmin && (
                                    <Link
                                        href="/admin/dashboard"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        <LayoutDashboard size={21} />
                                        <span>Dashboard</span>
                                    </Link>
                                )}
                                <Link
                                    href="/messages"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <MessageCircle size={21} />
                                    <span>Messages</span>
                                </Link>
                                <Link
                                    href="/bookings"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <CalendarDays size={21} />
                                    <span>Bookings</span>
                                </Link>
                                {(canManageListings || isAdmin) && (
                                    <Link
                                        href="/my-listings"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        <BriefcaseBusiness size={21} />
                                        <span>My listings</span>
                                    </Link>
                                )}
                                <Link
                                    href="/properties?category=Favorites"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <Heart size={21} />
                                    <span>Wishlists</span>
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
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </Link>
                                <Link
                                    href="/feedback"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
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

            {isLoggedIn && isNotificationsOpen && (
                <div
                    className="fixed inset-0 z-[70]"
                    onClick={() => setIsNotificationsOpen(false)}
                >
                    <div
                        className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 transition ${
                                        notification.isRead
                                            ? "bg-white hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800"
                                            : "bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900/40 dark:hover:bg-yellow-900/60"
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            selectNotification(notification.id)
                                        }
                                        aria-label={`${notification.isRead ? "Read" : "Unread"} notification: ${notification.title}`}
                                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                                    >
                                        <Bell
                                            size={21}
                                            className="shrink-0 text-gray-700 dark:text-gray-200"
                                        />

                                        <span className="min-w-0 flex-1">
                                            <span
                                                className={`block ${
                                                    notification.isRead
                                                        ? "font-normal text-gray-900 dark:text-gray-100"
                                                        : "font-semibold text-gray-950 dark:text-gray-950"
                                                }`}
                                            >
                                                {notification.title}
                                            </span>

                                            {notification.message && (
                                                <span
                                                    className={`block text-sm ${
                                                        notification.isRead
                                                            ? "text-gray-600 dark:text-gray-300"
                                                            : "text-gray-600 dark:text-gray-950"
                                                    }`}
                                                >
                                                    {notification.message}
                                                </span>
                                            )}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeNotification(notification.id)
                                        }
                                        aria-label={`Remove ${notification.title} notification`}
                                        className="flex shrink-0 cursor-pointer items-center justify-center text-gray-500 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))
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
                    onClose={handleLoginClose}
                    onLogin={handleDemoLogin}
                />
            )}

            {isTourBookingOpen && (
                <TourBookingModal
                    initialTourType={selectedTourType}
                    existingBooking={tourBooking}
                    onClose={() => setIsTourBookingOpen(false)}
                    onSuccess={(booking) => {
                        const isEditing = tourBooking !== null;
                        setTourBooking(booking);
                        setSelectedTourType(booking.type);
                        setIsTourBookingOpen(false);
                        setBookingToast({
                            type: "success",
                            message: isEditing
                                ? "Your tour details have been updated."
                                : "Your tour request was submitted successfully. We’ll be in touch soon!",
                        });
                    }}
                />
            )}

            {isDeleteOpen && canDeleteListing && (
                <DeleteListingModal
                    onClose={() => setIsDeleteOpen(false)}
                    onConfirm={handleDeleteListing}
                />
            )}

            {reviewIdToDelete !== null && (
                <DeleteReviewModal
                    onClose={() => setReviewIdToDelete(null)}
                    onConfirm={handleConfirmDeleteReview}
                />
            )}

            {reportTarget && (
                <ReportModal
                    target={reportTarget}
                    onClose={() => setReportTarget(null)}
                    onSuccess={handleReportSuccess}
                />
            )}

            <header className="sticky top-0 z-40 hidden bg-white backdrop-blur dark:bg-gray-950 md:block">
                <div className="relative mx-auto flex h-24 max-w-7xl items-center justify-between gap-8 px-6">
                    <Link href="/" className="flex items-center gap-2 text-xl font-bold">
                        <Image
                            src={logo}
                            alt="StayFinder"
                            width={160}
                            height={56}
                            priority
                            className="h-12 w-auto object-contain"
                        />
                    </Link>

                    <div className="absolute left-1/2 top-1/2 flex w-[300px] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1">
                        <button
                            type="button"
                            onClick={handleTourAction}
                            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-yellow-400 px-4 text-sm font-semibold text-gray-900 transition hover:bg-yellow-500"
                        >
                            <CalendarDays size={18} />
                            <span>{getTourActionLabel()}</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        {isLoggedIn && (
                            <NotificationsButton
                                isOpen={isNotificationsOpen}
                                unreadCount={unreadCount}
                                onClick={toggleNotifications}
                            />
                        )}

                        {isLoggedIn ? (
                            <Link
                                href="/profile"
                                aria-label="Open profile"
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                                style={
                                    isAdmin
                                        ? {
                                            borderWidth: "2px",
                                            borderStyle: "solid",
                                            borderColor: "#dc2626",
                                        }
                                        : undefined
                                }
                            >
                                <img
                                    src={profileImage}
                                    alt="Your profile"
                                    className="h-9 w-9 rounded-full object-cover"
                                />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsLoginOpen(true)}
                                aria-label="Open login"
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                            >
                                <UserCircle size={19} />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                setIsNotificationsOpen(false);
                                setIsMenuOpen(!isMenuOpen);
                            }}
                            aria-label="Open menu"
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                        >
                            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
                        </button>
                    </div>
                </div>
            </header>

            <header className="sticky top-0 z-40 bg-white dark:bg-gray-950 md:hidden">
                <div className="flex items-center gap-2 px-4 py-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        aria-label="Go back"
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <button
                        type="button"
                        onClick={handleTourAction}
                        className="flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-yellow-400 px-4 text-sm font-semibold text-gray-900 transition hover:bg-yellow-500"
                    >
                        <CalendarDays size={18} className="shrink-0" />
                        <span>{getTourActionLabel()}</span>
                    </button>

                    {isLoggedIn && (
                        <NotificationsButton
                            isOpen={isNotificationsOpen}
                            unreadCount={unreadCount}
                            onClick={toggleNotifications}
                        />
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            setIsNotificationsOpen(false);
                            setIsMenuOpen(!isMenuOpen);
                        }}
                        aria-label="Open menu"
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
                    >
                        {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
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
                            onClick={handleShare}
                            aria-label="Share Pabi Villa"
                            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium"
                        >
                            <Share2 size={18} />
                            <span className="hidden sm:inline">Share</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsSaved((saved) => !saved)}
                            aria-pressed={isSaved}
                            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium"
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

                <div
                    className="relative overflow-hidden rounded-2xl bg-gray-200 md:hidden"
                    onTouchStart={handleGalleryTouchStart}
                    onTouchEnd={handleGalleryTouchEnd}
                >
                    <img
                        src={propertyPhotos[activePhotoIndex]}
                        alt={`Pabi Villa photo ${activePhotoIndex + 1}`}
                        draggable={false}
                        className="h-[280px] w-full select-none object-cover sm:h-[380px]"
                    />
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-3 py-2">
                        {propertyPhotos.map((photo, index) => (
                            <button
                                key={photo}
                                type="button"
                                onClick={() => setActivePhotoIndex(index)}
                                aria-label={`Show property photo ${index + 1}`}
                                aria-current={
                                    activePhotoIndex === index
                                        ? "true"
                                        : undefined
                                }
                                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                                    activePhotoIndex === index
                                        ? "w-5 bg-white"
                                        : "w-1.5 bg-white/60"
                                }`}
                            />
                        ))}
                    </div>
                    <span className="absolute right-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white">
                        {activePhotoIndex + 1} / {propertyPhotos.length}
                    </span>
                </div>

                <div className="hidden h-[420px] grid-cols-4 grid-rows-3 gap-1.5 overflow-hidden rounded-2xl md:grid">
                    <div className="relative col-span-2 row-span-3 overflow-hidden bg-gray-200">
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
                            className="cursor-pointer overflow-hidden bg-gray-200"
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
                    <div className="min-w-0">
                        <h2 className="text-xl font-semibold md:text-2xl">
                            Entire rental unit in Ga East, Ghana
                        </h2>
                        <p className="mt-1 text-base font-medium text-gray-500 dark:text-gray-400">
                            {propertySubtitle}
                        </p>
                        <p className="mt-1 text-base">
                            6 guests · 2 bedrooms · 2 beds · 2 baths
                        </p>
                        <p className="mt-1 text-base font-medium text-gray-500 dark:text-gray-400">
                            {propertyGenderLine}
                        </p>
                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                            <span className="text-yellow-500">★</span>
                            <span>{reviewAverage}</span>
                            <span>·</span>
                            <a href="#reviews">{reviews.length} reviews</a>
                            <span>·</span>
                            <span className="font-bold">GHC850</span>
                            <span className="text-gray-500 dark:text-gray-400">
                                per week
                            </span>
                            <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                                Available now
                            </span>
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
                                        style={
                                            propertyListing.ownerId === ADMIN_USER_ID
                                                ? {
                                                    borderWidth: "2px",
                                                    borderStyle: "solid",
                                                    borderColor: "#dc2626",
                                                }
                                                : undefined
                                        }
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

                            {!isOwner && (
                                <button
                                    type="button"
                                    onClick={() => handleReport("user")}
                                    className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                                >
                                    <Flag size={17} />
                                    Report user
                                </button>
                            )}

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
                                    <span className="text-yellow-500">★</span>{" "}
                                    {reviewAverage} · {reviews.length} reviews
                                </h2>

                                <div className="mt-6 max-w-xs border-r border-gray-200 pr-5 dark:border-gray-800">
                                    <h3 className="text-sm font-semibold">
                                        Overall rating
                                    </h3>
                                    <div className="mt-2 space-y-1">
                                        {[5, 4, 3, 2, 1].map((rating) => {
                                            const ratingCount =
                                                reviews.filter(
                                                    (review) =>
                                                        review.rating === rating,
                                                ).length;
                                            const percentage =
                                                reviews.length > 0
                                                    ? (ratingCount /
                                                        reviews.length) *
                                                    100
                                                    : 0;

                                            return (
                                                <div
                                                    key={rating}
                                                    className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400"
                                                >
                                                    <span>{rating}</span>
                                                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                                        <div
                                                            className="h-full rounded-full bg-gray-900 dark:bg-white"
                                                            style={{
                                                                width: `${percentage}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="mt-8 grid items-start gap-7 border-t border-gray-200 pt-6 md:grid-cols-2 dark:border-gray-800">
                                    {reviews
                                        .slice(
                                            0,
                                            showAllReviews
                                                ? reviews.length
                                                : 4,
                                        )
                                        .map((review) => (
                                            <article
                                                key={review.id}
                                                className="min-w-0 overflow-hidden"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={review.image}
                                                        alt=""
                                                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                                                        style={
                                                            review.userId === ADMIN_USER_ID
                                                                ? {
                                                                    borderWidth: "2px",
                                                                    borderStyle: "solid",
                                                                    borderColor: "#dc2626",
                                                                }
                                                                : undefined
                                                        }
                                                    />
                                                    <div className="min-w-0">
                                                        <h3 className="text-sm font-semibold">
                                                            {review.name}
                                                        </h3>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                                            {review.location}
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="mt-3 min-w-0 break-words text-sm text-gray-600 dark:text-gray-400 [overflow-wrap:anywhere]">
                                                    <span
                                                        className="text-yellow-500"
                                                        aria-label={`${review.rating} out of 5 stars`}
                                                    >
                                                        {"★".repeat(
                                                            review.rating,
                                                        )}
                                                        {"☆".repeat(
                                                            5 - review.rating,
                                                        )}
                                                    </span>
                                                    {" · "}
                                                    {review.date}
                                                    {" · "}
                                                    {review.stay}
                                                    {review.edited && (
                                                        <span className="font-medium">
                                                            {" · Edited"}
                                                            {review.editedAt
                                                                ? ` ${review.editedAt}`
                                                                : ""}
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="mt-2 min-w-0 break-words text-sm leading-6 [overflow-wrap:anywhere]">
                                                    {review.comment}
                                                </p>

                                                {canDeleteReview(review) && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            requestDeleteReview(
                                                                review.id,
                                                            )
                                                        }
                                                        className="mt-3 cursor-pointer text-sm font-semibold text-red-600"
                                                    >
                                                        Delete review
                                                    </button>
                                                )}
                                            </article>
                                        ))}
                                </div>

                                {reviews.length > 4 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowAllReviews((showingAll) =>
                                                !showingAll,
                                            )
                                        }
                                        aria-expanded={showAllReviews}
                                        className="mt-6 cursor-pointer rounded-xl border border-gray-900 px-5 py-2.5 text-sm font-semibold transition hover:bg-gray-100 dark:border-white dark:hover:bg-gray-800"
                                    >
                                        {showAllReviews
                                            ? "Show less"
                                            : "Show more"}
                                    </button>
                                )}

                                {isLoggedIn && !isOwner && (
                                    <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
                                        <h3 className="text-lg font-semibold">
                                            Leave a review
                                        </h3>

                                        {!tourBooking && !isAdmin ? (
                                            <p className="mt-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-900 dark:text-gray-400">
                                                Only guests who have booked a
                                                tour for this listing can leave
                                                a review.
                                            </p>
                                        ) : userReview && !isEditingReview ? (
                                            <div className="mt-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    You’ve already reviewed this
                                                    listing. You can edit or
                                                    delete your review.
                                                </p>
                                                <div className="mt-3 flex flex-wrap gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={
                                                            handleStartEditingReview
                                                        }
                                                        className="cursor-pointer rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                                    >
                                                        Edit your review
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            requestDeleteReview(
                                                                userReview.id,
                                                            )
                                                        }
                                                        className="cursor-pointer rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                                                    >
                                                        Delete review
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <form
                                                onSubmit={handleSubmitReview}
                                                className="mt-4 space-y-4"
                                            >
                                                <p className="text-sm font-medium">
                                                    Your review will be posted
                                                    as{" "}
                                                    <span className="font-semibold">
                                                        {currentUser?.fullName}
                                                    </span>
                                                </p>

                                                <fieldset>
                                                    <legend className="mb-2 text-sm font-medium">
                                                        Your rating
                                                    </legend>
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3, 4, 5].map(
                                                            (rating) => (
                                                                <button
                                                                    key={rating}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setReviewRating(
                                                                            rating,
                                                                        )
                                                                    }
                                                                    aria-label={`${rating} star${
                                                                        rating ===
                                                                        1
                                                                            ? ""
                                                                            : "s"
                                                                    }`}
                                                                    aria-pressed={
                                                                        reviewRating ===
                                                                        rating
                                                                    }
                                                                    className="cursor-pointer text-2xl text-yellow-500"
                                                                >
                                                                    {rating <=
                                                                    reviewRating
                                                                        ? "★"
                                                                        : "☆"}
                                                                </button>
                                                            ),
                                                        )}
                                                    </div>
                                                </fieldset>

                                                <div>
                                                    <label
                                                        htmlFor="review-message"
                                                        className="mb-2 block text-sm font-medium"
                                                    >
                                                        Your review
                                                    </label>
                                                    <textarea
                                                        id="review-message"
                                                        value={reviewMessage}
                                                        onChange={(event) =>
                                                            setReviewMessage(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                        minLength={10}
                                                        maxLength={1000}
                                                        rows={4}
                                                        placeholder="Share your experience..."
                                                        className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-900"
                                                    />
                                                </div>

                                                <div className="flex flex-wrap gap-3">
                                                    <button
                                                        type="submit"
                                                        disabled={
                                                            reviewRating === 0 ||
                                                            reviewMessage.trim()
                                                                .length < 10
                                                        }
                                                        className="cursor-pointer rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-gray-900 transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {userReview
                                                            ? "Update review"
                                                            : "Submit review"}
                                                    </button>
                                                    {userReview && (
                                                        <button
                                                            type="button"
                                                            onClick={
                                                                handleCancelReviewEdit
                                                            }
                                                            className="cursor-pointer rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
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
                                    <h2 className="text-xl font-semibold">
                                        Choose your tour type
                                    </h2>
                                    <div className="mt-5 grid grid-cols-2 gap-2">
                                        {(["In-person", "Online"] as const).map(
                                            (type) => {
                                                const isSelected =
                                                    (tourBooking?.type ??
                                                        selectedTourType) === type;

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
                                </>
                            )}

                            {tourBooking && (
                                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                                    Current tour:{" "}
                                    {formatTourDate(tourBooking.date)} ·{" "}
                                    {tourBooking.time}
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={handleTourAction}
                                className="mt-5 w-full cursor-pointer rounded-full bg-yellow-400 py-3.5 text-sm font-bold text-gray-900 transition hover:bg-yellow-500"
                            >
                                {getTourActionLabel()}
                            </button>
                            {canEditListing && (
                                <button
                                    type="button"
                                    onClick={handleEditListing}
                                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 py-3 text-sm font-semibold transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                                >
                                    <Pencil size={18} />
                                    Edit
                                </button>
                            )}
                            {canDeleteListing && (
                                <button
                                    type="button"
                                    onClick={() => setIsDeleteOpen(true)}
                                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-red-300 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                                >
                                    <Trash2 size={18} />
                                    Delete
                                </button>
                            )}
                            {!isOwner && (
                                <button
                                    type="button"
                                    onClick={handleSendMessage}
                                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 py-3 text-sm font-semibold transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                                >
                                    <MessageCircle size={18} />
                                    Send message
                                </button>
                            )}
                        </aside>

                        {!isOwner && (
                            <button
                                type="button"
                                onClick={() => handleReport("listing")}
                                className="flex cursor-pointer items-center justify-center gap-3 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                            >
                                <Flag size={17} />
                                Report this listing
                            </button>
                        )}
                    </div>
                </div>

                <section className="mt-10 border-t border-gray-200 pt-8 dark:border-gray-800">
                    <h2 className="text-xl font-semibold">
                        More listings from Patrick
                    </h2>
                    <div className="mt-5 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-4 lg:overflow-visible">
                        {hostListings.map((listing) => (
                            <div
                                key={listing.id}
                                className="w-[82%] shrink-0 snap-start sm:w-[45%] lg:w-auto lg:shrink"
                            >
                                <ListingCard listing={listing} />
                            </div>
                        ))}
                    </div>
                </section>
            </section>

            <Footer />

            <nav
                className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-2 dark:border-gray-800 dark:bg-gray-950 md:hidden"
                style={{
                    transform: isBottomNavHidden ? "translateY(100%)" : "translateY(0)",
                    transition: "transform 300ms ease",
                }}
            >
                <Link
                    href="/"
                    className="flex cursor-pointer flex-col items-center gap-1 text-yellow-600"
                >
                    <House size={20} />
                    <span className="text-[11px] font-medium">Home</span>
                </Link>

                {isLoggedIn ? (
                    <>
                        <Link
                            href="/messages"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageCircle size={20} />
                            <span className="text-[11px] font-medium">
                                Messages
                            </span>
                        </Link>
                        <Link
                            href="/properties?category=Favorites"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <Heart size={20} />
                            <span className="text-[11px] font-medium">
                                Wishlists
                            </span>
                        </Link>
                        <Link
                            href="/profile"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <img
                                src={profileImage}
                                alt="Your profile"
                                className="h-6 w-6 rounded-full object-cover"
                                style={
                                    isAdmin
                                        ? {
                                            borderWidth: "2px",
                                            borderStyle: "solid",
                                            borderColor: "#dc2626",
                                        }
                                        : undefined
                                }
                            />
                            <span className="text-[11px] font-medium">
                                Profile
                            </span>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link
                            href="/feedback"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageSquare size={20} />
                            <span className="text-[11px] font-medium">
                                Feedback
                            </span>
                        </Link>
                        <Link
                            href="/help"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <CircleHelp size={20} />
                            <span className="text-[11px] font-medium">Help</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsLoginOpen(true)}
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <UserCircle size={20} />
                            <span className="text-[11px] font-medium">
                                Log in
                            </span>
                        </button>
                    </>
                )}
            </nav>
        </main>
    );
}