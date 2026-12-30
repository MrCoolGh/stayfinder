"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Toast, { type ToastType } from "../components/toast";
import {
    ArrowLeft,
    ArrowLeftRight,
    BadgeCheck,
    Bell,
    BriefcaseBusiness,
    Cake,
    CalendarCheck,
    CalendarDays,
    Check,
    ChevronRight,
    Heart,
    House,
    Inbox,
    Mail,
    MapPin,
    Phone,
    Search,
    Send,
    Star,
    UserRound,
} from "lucide-react";

type VerificationStatus = "none" | "pending" | "verified" | "rejected";
type AccountType = "Property seeker" | "Advertiser";

type UserProfile = {
    name: string;
    image: string | null;
    email: string;
    phone: string;
    address: string;
    birthday: string;
    gender: string;
    location: string;
    memberSince: string;
    accountType: AccountType;
    verification: VerificationStatus;
    idType: string;
    rejectionReason: string;
    stats: { label: string; value: number; icon: typeof Star }[];
};

// Demo data. Replace with the logged-in user's real data from your backend.
const user: UserProfile = {
    name: "Patrick Dwamena",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=85",
    email: "PD855000@GMAIL.COM",
    phone: "+233543877778",
    address: "12 Osu Circle, Accra",
    birthday: "1995-06-15",
    gender: "Male",
    location: "Accra, Ghana",
    memberSince: "January 2026",
    accountType: "Property seeker",
    verification: "verified",
    idType: "",
    rejectionReason: "",
    stats: [
        { label: "Tours booked", value: 3, icon: CalendarDays },
        { label: "Favourites", value: 12, icon: Heart },
        { label: "Reviews", value: 2, icon: Star },
        { label: "Messages sent", value: 14, icon: Send },
        { label: "Messages received", value: 21, icon: Inbox },
    ],
};

type ReviewToWrite = { id: number; title: string; detail: string };
type WrittenReview = {
    id: number;
    title: string;
    rating: number;
    comment: string;
    date: string;
};
type ReviewAboutYou = {
    id: number;
    name: string;
    rating: number;
    comment: string;
    date: string;
};

// Demo data (empty on purpose). Replace with the user's real reviews.
const reviewsToWrite: ReviewToWrite[] = [];
const initialWrittenReviews: WrittenReview[] = [];
const reviewsAboutYou: ReviewAboutYou[] = [];

// Demo data. Replace with the notifications the user has really received.
const notificationsReceived = [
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

const profileItems = [
    { label: "Account type", icon: ArrowLeftRight },
    { label: "Identity verification", icon: BadgeCheck },
    { label: "Activity", icon: CalendarDays },
    { label: "Reviews", icon: Star },
    { label: "Bookings", icon: CalendarCheck },
];

const verificationBadges: Record<
    VerificationStatus,
    { label: string; description: string; className: string }
> = {
    none: {
        label: "Not verified",
        description: "Your identity has not been verified yet.",
        className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
    pending: {
        label: "Pending review",
        description: "Your ID is being reviewed by an admin.",
        className: "bg-gray-900 text-white dark:bg-white dark:text-gray-900",
    },
    verified: {
        label: "Verified",
        description: "Your identity has been verified.",
        className:
            "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    },
    rejected: {
        label: "Rejected",
        description: "Your ID was rejected.",
        className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
};

const accountOptions: {
    value: AccountType;
    description: string;
    features: string[];
    icon: typeof Search;
}[] = [
    {
        value: "Property seeker",
        description: "For people looking for a place to stay.",
        features: [
            "Browse hostels and houses",
            "Save your favourites",
            "Book tours and message advertisers",
        ],
        icon: Search,
    },
    {
        value: "Advertiser",
        description: "For people who want to rent out their places.",
        features: [
            "List your places",
            "Manage tour bookings",
            "Chat with people looking for a place",
        ],
        icon: BriefcaseBusiness,
    },
];

// Shows only part of the email / phone number
function maskEmail(value: string) {
    const [name, domain] = value.split("@");

    if (!name || !domain) return value;

    return `${name[0]}***@${domain}`;
}

function maskPhone(value: string) {
    return value.length > 8
        ? `${value.slice(0, 4)} ** *** ${value.slice(-4)}`
        : value;
}

function formatBirthday(value: string) {
    return value ? new Date(`${value}T00:00:00`).toLocaleDateString() : "";
}

export default function ProfilePage() {
    const [activeSection, setActiveSection] = useState("Account type");
    const [showMobileDetails, setShowMobileDetails] = useState(false);
    const [reviewTab, setReviewTab] = useState<"about" | "by">("by");
    const [writtenReviews, setWrittenReviews] = useState(initialWrittenReviews);
    const [reviewToDelete, setReviewToDelete] = useState<number | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    useEffect(() => {
        function updateAdminRole() {
            try {
                setIsAdmin(
                    window.localStorage.getItem("stayfinder-role") === "admin",
                );
            } catch {
                setIsAdmin(false);
            }
        }

        updateAdminRole();
        window.addEventListener("storage", updateAdminRole);
        window.addEventListener("stayfinder-role-change", updateAdminRole);

        return () => {
            window.removeEventListener("storage", updateAdminRole);
            window.removeEventListener(
                "stayfinder-role-change",
                updateAdminRole,
            );
        };
    }, []);

    function deleteReview(reviewId: number) {
        setWrittenReviews((current) =>
            current.filter((review) => review.id !== reviewId),
        );
        setReviewToDelete(null);
        setToast({ type: "success", message: "Your review has been deleted." });
    }

    function openMobileSection(section: string) {
        setActiveSection(section);
        setShowMobileDetails(true);
    }

    function renderSection() {
        if (activeSection === "Account type") {
            const option =
                accountOptions.find((item) => item.value === user.accountType) ??
                accountOptions[0];

            return (
                <div>
                    <div className="mt-4">
                        <h3 className="flex items-center gap-2 text-xl font-bold tracking-tight">
                            <option.icon size={22} />
                            {option.value}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            This is your current account type.{" "}
                            {option.description}
                        </p>

                        <ul
                            className="mt-4 space-y-2 text-sm"
                            style={{ listStyleType: "disc", paddingLeft: 20 }}
                        >
                            {option.features.map((feature) => (
                                <li key={feature}>{feature}</li>
                            ))}
                        </ul>
                    </div>

                    <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                        To change your account type, you’ll be taken to
                        Settings.
                    </p>

                    <Link
                        href="/settings"
                        className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border border-gray-900 bg-gray-900 text-white px-6 py-2.5 text-sm font-semibold transition hover:bg-gray-700 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                    >
                        Change in Settings
                        <ChevronRight size={16} />
                    </Link>
                </div>
            );
        }

        if (activeSection === "Identity verification") {
            const badge = verificationBadges[user.verification];

            return (
                <div>
                    <div className="flex min-h-[80px] items-start justify-between gap-5 border-b border-gray-200 py-4 dark:border-gray-700">
                        <div>
                            <h3 className="font-semibold">
                                Verification status
                            </h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {badge.description}
                            </p>
                        </div>

                        <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
                        >
                            {user.verification === "verified" && (
                                <BadgeCheck size={14} />
                            )}
                            {badge.label}
                        </span>
                    </div>

                    {user.idType && (
                        <div className="border-b border-gray-200 py-4 dark:border-gray-700">
                            <h3 className="font-semibold">Government ID</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {user.idType}
                            </p>
                        </div>
                    )}

                    {user.verification === "rejected" && (
                        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                            <p className="font-semibold">
                                Your {user.idType || "ID"} was rejected
                            </p>
                            {user.rejectionReason && (
                                <p className="mt-1">{user.rejectionReason}</p>
                            )}
                        </div>
                    )}

                    {user.verification !== "pending" &&
                        user.verification !== "verified" && (
                            <Link
                                href="/account-settings?section=verification"
                                className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full border border-gray-900 bg-gray-900 text-white px-6 py-2.5 text-sm font-semibold transition hover:bg-gray-700 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                            >
                                {user.verification === "rejected"
                                    ? "Upload a new ID"
                                    : "Verify my identity"}
                            </Link>
                        )}
                </div>
            );
        }

        if (activeSection === "Reviews") {
            const emptyClassName =
                "mt-3 rounded-2xl border border-gray-200 p-5 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400";

            return (
                <div>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {(
                            [
                                ["about", "Reviews about you"],
                                ["by", "Reviews by you"],
                            ] as const
                        ).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setReviewTab(key)}
                                aria-pressed={reviewTab === key}
                                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${
                                    reviewTab === key
                                        ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                                        : "border-gray-300 hover:border-gray-900 dark:border-gray-700"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {reviewTab === "by" ? (
                        <div>
                            <section className="mt-8">
                                <h3 className="text-lg font-bold">
                                    Reviews to write
                                </h3>

                                {reviewsToWrite.length > 0 ? (
                                    <div className="mt-3 space-y-3">
                                        {reviewsToWrite.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4 dark:border-gray-700"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {item.title}
                                                    </p>
                                                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                                        {item.detail}
                                                    </p>
                                                </div>
                                                <Link
                                                    href={`/properties/${item.id}#reviews`}
                                                    className="shrink-0 cursor-pointer rounded-full border border-gray-900 bg-gray-900 text-white px-4 py-2 text-sm font-semibold transition hover:bg-gray-700 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                                >
                                                    Write a review
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className={emptyClassName}>
                                        Nobody to review right now. Looks like
                                        it’s time for another trip!
                                    </p>
                                )}
                            </section>

                            <section className="mt-8 border-t border-gray-200 pt-8 dark:border-gray-700">
                                <h3 className="text-lg font-bold">
                                    Past reviews you’ve written
                                </h3>

                                {writtenReviews.length > 0 ? (
                                    <div className="mt-3 space-y-3">
                                        {writtenReviews.map((review) => (
                                            <article
                                                key={review.id}
                                                className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700"
                                            >
                                                <p className="font-semibold">
                                                    {review.title}
                                                </p>
                                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                    <span className="text-yellow-500">
                                                        {"★".repeat(
                                                            review.rating,
                                                        )}
                                                        {"☆".repeat(
                                                            5 - review.rating,
                                                        )}
                                                    </span>{" "}
                                                    · {review.date}
                                                </p>
                                                <p className="mt-2 text-sm leading-6">
                                                    {review.comment}
                                                </p>

                                                {reviewToDelete === review.id ? (
                                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-3 dark:border-gray-700">
                                                        <p className="text-sm font-medium">
                                                            Delete this review?
                                                            This can’t be undone.
                                                        </p>
                                                        <div className="flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setReviewToDelete(
                                                                        null,
                                                                    )
                                                                }
                                                                className="cursor-pointer rounded-full border border-gray-300 px-4 py-1.5 text-sm font-medium transition hover:border-gray-900 dark:border-gray-700"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    deleteReview(
                                                                        review.id,
                                                                    )
                                                                }
                                                                className="cursor-pointer rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setReviewToDelete(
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
                                ) : (
                                    <p className={emptyClassName}>
                                        You have not written any reviews yet.
                                    </p>
                                )}
                            </section>
                        </div>
                    ) : (
                        <section className="mt-8">
                            <h3 className="text-lg font-bold">
                                Reviews about you
                            </h3>

                            {reviewsAboutYou.length > 0 ? (
                                <div className="mt-3 space-y-3">
                                    {reviewsAboutYou.map((review) => (
                                        <article
                                            key={review.id}
                                            className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700"
                                        >
                                            <p className="font-semibold">
                                                {review.name}
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                <span className="text-yellow-500">
                                                    {"★".repeat(review.rating)}
                                                    {"☆".repeat(
                                                        5 - review.rating,
                                                    )}
                                                </span>{" "}
                                                · {review.date}
                                            </p>
                                            <p className="mt-2 text-sm leading-6">
                                                {review.comment}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <p className={emptyClassName}>
                                    Nobody has reviewed you yet. Reviews from
                                    other people will show up here.
                                </p>
                            )}
                        </section>
                    )}
                </div>
            );
        }

        if (activeSection === "Bookings") {
            const toursBooked =
                user.stats.find((stat) => stat.label === "Tours booked")
                    ?.value ?? 0;

            return (
                <div>
                    <div className="mt-4 flex items-center gap-4 rounded-2xl border border-gray-200 p-5 dark:border-gray-700">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900">
                            <CalendarCheck size={24} />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{toursBooked}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Tours booked
                            </p>
                        </div>
                    </div>

                    <p className="mt-5 text-sm leading-6 text-gray-500 dark:text-gray-400">
                        See your upcoming and past tours in one place.
                    </p>

                    <Link
                        href="/bookings"
                        className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full border border-gray-900 bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                    >
                        View all bookings
                    </Link>
                </div>
            );
        }

        const activityStats = [
            ...user.stats,
            {
                label: "Notifications received",
                value: notificationsReceived.length,
                icon: Bell,
            },
        ];

        return (
            <div>
                <div
                    className="mt-4 gap-2 sm:gap-3"
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    }}
                >
                    {activityStats.map((stat) => {
                        const StatIcon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="group min-w-0 rounded-2xl border border-gray-200 px-2 py-5 text-center transition duration-200 hover:-translate-y-1 hover:border-gray-900 hover:bg-gray-50 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none dark:border-gray-700 dark:hover:border-white dark:hover:bg-gray-700"
                            >
                                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-gray-900 text-white transition duration-200 group-hover:scale-110 motion-reduce:transform-none dark:bg-white dark:text-gray-900">
                                    <StatIcon size={20} />
                                </div>
                                <p className="mt-3 text-2xl font-bold">
                                    {stat.value}
                                </p>
                                <p className="mt-1 break-words text-xs font-medium text-gray-500 dark:text-gray-400">
                                    {stat.label}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <section className="mt-8 border-t border-gray-200 pt-8 dark:border-gray-700">
                    <h3 className="text-lg font-bold">
                        Notifications you’ve received
                    </h3>

                    {notificationsReceived.length > 0 ? (
                        <div className="mt-3 space-y-3">
                            {notificationsReceived.map((notification) => (
                                <div
                                    key={notification.id}
                                    className="flex items-start gap-4 rounded-2xl border border-gray-200 p-4 dark:border-gray-700"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                                        <Bell size={18} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-semibold">
                                                {notification.title}
                                            </p>
                                            {!notification.isRead && (
                                                <span className="rounded-full bg-gray-900 px-2 py-0.5 text-xs font-semibold text-white dark:bg-white dark:text-gray-900">
                                                    New
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                                            {notification.message}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-3 rounded-2xl border border-gray-200 p-5 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                            You have not received any notifications yet.
                        </p>
                    )}
                </section>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-white px-4 text-gray-900 dark:bg-gray-800 dark:text-gray-100 sm:px-6 lg:px-12">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-end px-4 md:px-7">
                    {showMobileDetails ? (
                        <button
                            type="button"
                            onClick={() => setShowMobileDetails(false)}
                            aria-label="Go back"
                            className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-white md:hidden"
                        >
                            <ArrowLeft size={22} />
                        </button>
                    ) : (
                        <Link
                            href="/properties"
                            aria-label="Go back"
                            className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-white md:hidden"
                        >
                            <ArrowLeft size={22} />
                        </Link>
                    )}

                    <Link
                        href="/properties"
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-gray-100 px-5 py-2 text-sm font-semibold dark:bg-gray-700 dark:text-white"
                    >
                        Done
                    </Link>
                </div>
            </header>

            <div className="mx-auto flex max-w-7xl">
                <aside className="sticky top-20 hidden w-[390px] shrink-0 self-start border-r border-gray-200 py-4 pl-5 pr-10 dark:border-gray-700 md:block">
                    <h1 className="mb-4 text-2xl font-bold">Profile</h1>

                    <div className="rounded-3xl border border-gray-200 px-5 py-4 dark:border-gray-700">
                        <ProfileSummary size={112} isAdmin={isAdmin} />
                    </div>
                </aside>

                <section className="w-full min-w-0 px-1 py-6 md:px-12 md:py-6 lg:px-20">
                    <div className="mx-auto w-full max-w-[760px]">
                        {/* Computer: sections as tabs at the top of the right side */}
                        <nav
                            aria-label="Profile sections"
                            className="sticky top-20 z-30 mb-6 hidden flex-wrap gap-2 border-b border-gray-200 bg-white pb-4 pt-4 dark:border-gray-700 dark:bg-gray-800 md:flex"
                        >
                            {profileItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeSection === item.label;

                                return (
                                    <button
                                        key={item.label}
                                        type="button"
                                        onClick={() =>
                                            setActiveSection(item.label)
                                        }
                                        aria-current={
                                            isActive ? "page" : undefined
                                        }
                                        className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm transition ${
                                            isActive
                                                ? "bg-gray-100 font-semibold dark:bg-gray-700 dark:text-white"
                                                : "hover:bg-gray-100 dark:hover:bg-gray-700"
                                        }`}
                                    >
                                        <Icon size={18} strokeWidth={1.7} />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Mobile: the picture is at the very top */}
                        {!showMobileDetails && (
                            <div className="md:hidden">
                                <div style={{ paddingTop: 8, paddingBottom: 32 }}>
                                    <ProfileSummary size={136} isAdmin={isAdmin} />
                                </div>

                                <div className="space-y-3">
                                    {profileItems.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <button
                                                key={item.label}
                                                type="button"
                                                onClick={() =>
                                                    openMobileSection(
                                                        item.label,
                                                    )
                                                }
                                                className="flex min-h-[62px] w-full cursor-pointer items-center gap-4 rounded-2xl border border-gray-200 px-4 py-4 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700"
                                            >
                                                <Icon size={22} />
                                                <span className="flex-1 text-sm font-semibold">
                                                    {item.label}
                                                </span>
                                                <ChevronRight
                                                    size={21}
                                                    className="text-gray-400"
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div
                            className={
                                showMobileDetails ? "block" : "hidden md:block"
                            }
                        >
                            <h2 className="mb-2 text-2xl font-bold">
                                {activeSection}
                            </h2>

                            {renderSection()}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

function ProfileSummary({
                            size,
                            isAdmin,
                        }: {
    size: number;
    isAdmin: boolean;
}) {
    const isVerified = user.verification === "verified";
    const badge = verificationBadges[user.verification];
    const AccountIcon =
        user.accountType === "Advertiser" ? BriefcaseBusiness : Search;

    return (
        <div className="flex flex-col items-center text-center">
            <div
                className="relative"
                style={{
                    width: size,
                    height: size,
                    minWidth: size,
                    minHeight: size,
                    flexShrink: 0,
                }}
            >
                <div
                    className="bg-gray-200 dark:bg-gray-700"
                    style={{
                        position: "relative",
                        width: size,
                        height: size,
                        borderRadius: "50%",
                        overflow: "hidden",
                        boxSizing: "border-box",
                        borderWidth: isAdmin ? "2px" : undefined,
                        borderStyle: isAdmin ? "solid" : undefined,
                        borderColor: isAdmin ? "#dc2626" : undefined,
                    }}
                >
                    {user.image ? (
                        <img
                            src={user.image}
                            alt={user.name}
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                display: "block",
                                width: "100%",
                                height: "100%",
                                maxWidth: "none",
                                objectFit: "cover",
                                objectPosition: "center",
                            }}
                        />
                    ) : (
                        <span className="flex h-full w-full items-center justify-center">
                            <UserRound
                                size={Math.round(size / 2)}
                                strokeWidth={1.5}
                                className="text-gray-500"
                            />
                        </span>
                    )}
                </div>
            </div>

            <h2 className="mt-3 flex items-center justify-center gap-2 text-2xl font-bold tracking-tight">
                <span>{user.name}</span>
                {isVerified && (
                    <BadgeCheck
                        size={24}
                        color="#2563eb"
                        aria-label="Verified"
                        className="shrink-0 text-blue-600 dark:text-blue-400"
                    />
                )}
            </h2>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-900 bg-gray-900 px-3 py-1 text-xs font-semibold text-white dark:border-white dark:bg-white dark:text-gray-900">
                    <AccountIcon size={14} />
                    {user.accountType}
                </span>

                <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
                >
                    {isVerified && <BadgeCheck size={14} />}
                    {badge.label}
                </span>
            </div>

            <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                <CalendarDays size={15} />
                Member since {user.memberSince}
            </p>

            <dl className="mt-3 w-full text-left text-sm">
                {[
                    { label: "Email", value: maskEmail(user.email), icon: Mail },
                    { label: "Phone", value: maskPhone(user.phone), icon: Phone },
                    { label: "Address", value: user.address, icon: House },
                    {
                        label: "Birthday",
                        value: formatBirthday(user.birthday),
                        icon: Cake,
                    },
                    { label: "Gender", value: user.gender, icon: UserRound },
                    { label: "Location", value: user.location, icon: MapPin },
                ].map((item) => {
                    const ItemIcon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="flex items-center justify-between gap-4 px-1 py-1"
                        >
                            <dt className="flex shrink-0 items-center gap-2 text-gray-500 dark:text-gray-400">
                                <ItemIcon size={16} />
                                {item.label}
                            </dt>
                            <dd
                                className={`min-w-0 truncate text-right font-semibold ${
                                    item.value
                                        ? ""
                                        : "font-normal text-gray-400 dark:text-gray-500"
                                }`}
                            >
                                {item.value || "Not provided"}
                            </dd>
                        </div>
                    );
                })}
            </dl>

            <Link
                href="/settings"
                className="mt-3 inline-flex w-full max-w-[260px] cursor-pointer items-center justify-center rounded-full border border-gray-900 bg-gray-900 text-white py-2.5 text-sm font-semibold transition hover:bg-gray-700 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
            >
                Edit profile
            </Link>
        </div>
    );
}