"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RefreshCcw, Search, X } from "lucide-react";
import Toast, { type ToastType } from "../components/toast";
import ThemeToggle from "../components/theme-toggle";
import logo from "../image/stayfinder_icon.svg";

type UserRole = "seeker" | "advertiser" | "admin";
type UserStatus = "active" | "suspended" | "pending";
type VerificationStatus = "none" | "pending" | "verified" | "rejected";

type User = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    status: UserStatus;
    verification: VerificationStatus;
    idType?: string;
    createdAt: string;
    lastLogin?: string;
};

type Review = {
    id: string;
    userId: string;
    propertyId: string;
    rating: number;
    comment: string;
    date: string;
    approved: boolean;
};

type Listing = {
    id: string;
    title: string;
    category: "Hostels" | "Houses";
    price: string;
    pricePeriod: string;
    rating: string;
    reviews: number;
    isAvailable: boolean;
    image: string;
};

type Report = {
    id: string;
    type: "listing" | "user";
    targetId: string;
    reason: string;
    status: "pending" | "under_review" | "resolved";
    createdAt: string;
    reportedBy: string;
};

const MOCK_USERS: User[] = [
    {
        id: "u1",
        name: "Patrick Dwamena",
        email: "patrick@stayfinder.com",
        phone: "+233543877778",
        role: "admin",
        status: "active",
        verification: "verified",
        idType: "Ghana Card",
        createdAt: "2024-01-15",
        lastLogin: "2024-06-20",
    },
    {
        id: "u2",
        name: "Ama Mensah",
        email: "ama@stayfinder.com",
        phone: "+233558765432",
        role: "seeker",
        status: "active",
        verification: "verified",
        idType: "Ghana Card",
        createdAt: "2024-02-10",
        lastLogin: "2024-06-18",
    },
    {
        id: "u3",
        name: "Kwame Boateng",
        email: "kwame@stayfinder.com",
        phone: "+233599876543",
        role: "advertiser",
        status: "active",
        verification: "pending",
        idType: "Driver's license",
        createdAt: "2024-03-05",
        lastLogin: "2024-06-15",
    },
    {
        id: "u4",
        name: "Efua Owusu",
        email: "efua@stayfinder.com",
        phone: "+233544321111",
        role: "seeker",
        status: "suspended",
        verification: "rejected",
        idType: "Passport",
        createdAt: "2024-01-28",
        lastLogin: "2024-05-30",
    },
    {
        id: "u5",
        name: "James Osei",
        email: "james@stayfinder.com",
        phone: "+233533777888",
        role: "seeker",
        status: "active",
        verification: "none",
        createdAt: "2024-04-12",
        lastLogin: "2024-06-22",
    },
];

const MOCK_REVIEWS: Review[] = [
    {
        id: "r1",
        userId: "u2",
        propertyId: "l1",
        rating: 5,
        comment: "Very cozy place to spend the weekend. Very neat.",
        date: "February 2026",
        approved: true,
    },
    {
        id: "r2",
        userId: "u3",
        propertyId: "l2",
        rating: 4,
        comment: "Very neat and comfortable. I had a good time there.",
        date: "February 2026",
        approved: true,
    },
    {
        id: "r3",
        userId: "u4",
        propertyId: "l3",
        rating: 2,
        comment: "The room was not as described. Poor experience.",
        date: "January 2026",
        approved: false,
    },
    {
        id: "r4",
        userId: "u5",
        propertyId: "l4",
        rating: 5,
        comment: "Excellent stay! Would definitely recommend.",
        date: "December 2025",
        approved: true,
    },
    {
        id: "r5",
        userId: "u2",
        propertyId: "l4",
        rating: 3,
        comment: "Good value for money, but needs some repairs.",
        date: "December 2025",
        approved: true,
    },
];

const MOCK_LISTINGS: Listing[] = [
    {
        id: "l1",
        title: "Peaceful House in East Legon",
        category: "Houses",
        price: "GHC850",
        pricePeriod: "per week",
        rating: "4.8",
        reviews: 27,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: "l2",
        title: "Student Hostel in Legon",
        category: "Hostels",
        price: "GHC4,800",
        pricePeriod: "per academic year",
        rating: "4.6",
        reviews: 18,
        isAvailable: false,
        image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: "l3",
        title: "Family House in Accra",
        category: "Houses",
        price: "GHC12,000",
        pricePeriod: "per year",
        rating: "4.7",
        reviews: 31,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: "l4",
        title: "Modern Hostel in Madina",
        category: "Hostels",
        price: "GHC3,500",
        pricePeriod: "per academic year",
        rating: "4.5",
        reviews: 16,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=85",
    },
];

const MOCK_REPORTS: Report[] = [
    {
        id: "R1",
        type: "user",
        targetId: "u4",
        reason: "Harassment and inappropriate behavior",
        status: "under_review",
        createdAt: "2024-06-15",
        reportedBy: "system",
    },
    {
        id: "R2",
        type: "listing",
        targetId: "l2",
        reason: "Listing shows unavailable property",
        status: "pending",
        createdAt: "2024-06-10",
        reportedBy: "u1",
    },
    {
        id: "R3",
        type: "user",
        targetId: "u3",
        reason: "False advertising of property amenities",
        status: "under_review",
        createdAt: "2024-06-12",
        reportedBy: "u2",
    },
    {
        id: "R4",
        type: "listing",
        targetId: "l1",
        reason: "Guest reported safety concerns",
        status: "resolved",
        createdAt: "2024-05-20",
        reportedBy: "u3",
    },
];

function getStatusBadgeClass(status: UserStatus) {
    switch (status) {
        case "active":
            return "bg-green-100 text-green-800 dark:bg-gray-950 dark:text-green-300";
        case "suspended":
            return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
        case "pending":
            return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
        default:
            return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
}

function getVerificationBadgeClass(status: VerificationStatus) {
    switch (status) {
        case "verified":
            return "bg-green-100 text-green-800 dark:bg-gray-950 dark:text-green-300";
        case "pending":
            return "bg-gray-900 text-white dark:bg-gray-800 dark:text-gray-300";
        case "rejected":
            return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
        default:
            return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
}

function getRoleBadgeClass(role: UserRole) {
    switch (role) {
        case "admin":
            return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
        case "advertiser":
            return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300";
        case "seeker":
            return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300";
        default:
            return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
}

function getReportStatusBadgeClass(status: Report["status"]) {
    switch (status) {
        case "pending":
            return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
        case "under_review":
            return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300";
        case "resolved":
            return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300";
        default:
            return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
}

const NAV_SECTIONS = ["users", "reviews", "listings", "reports"] as const;

export default function AdminDashboard() {
    const [users, setUsers] = useState<User[]>(MOCK_USERS);
    const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
    const [listings] = useState<Listing[]>(MOCK_LISTINGS);
    const [reports, setReports] = useState<Report[]>(MOCK_REPORTS);
    const [activeSection, setActiveSection] = useState<string>("users");
    const [searchQuery, setSearchQuery] = useState("");
    const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
        userId: string;
        userName: string;
    } | null>(null);

    const toggleUserStatus = (userId: string) => {
        setUsers((current) =>
            current.map((user) =>
                user.id === userId
                    ? { ...user, status: user.status === "active" ? "suspended" : "active" }
                    : user
            )
        );
    };

    const handleDeleteUser = (userId: string, userName: string) => {
        setShowDeleteConfirm({ userId, userName });
    };

    const confirmDeleteUser = () => {
        if (!showDeleteConfirm) return;
        const { userId, userName } = showDeleteConfirm;
        setUsers((current) => current.filter((user) => user.id !== userId));
        setShowDeleteConfirm(null);
        setToast({
            type: "success",
            message: `User ${userName} has been deleted.`,
        });
    };

    const filteredUsers = users.filter((user) => {
        const searchLower = searchQuery.toLowerCase();
        return (
            user.name.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower) ||
            user.id.toLowerCase().includes(searchLower)
        );
    });

    const filteredReviews = reviews.filter((review) => {
        const searchLower = searchQuery.toLowerCase();
        const user = users.find((u) => u.id === review.userId);
        const property = listings.find((l) => l.id === review.propertyId);
        return (
            review.comment.toLowerCase().includes(searchLower) ||
            (user?.name.toLowerCase().includes(searchLower) ?? false) ||
            (property?.title.toLowerCase().includes(searchLower) ?? false)
        );
    });

    const filteredListings = listings.filter((listing) => {
        const searchLower = searchQuery.toLowerCase();
        return (
            listing.title.toLowerCase().includes(searchLower) ||
            listing.category.toLowerCase().includes(searchLower)
        );
    });

    const filteredReports = reports.filter((report) => {
        const searchLower = searchQuery.toLowerCase();
        return (
            report.reason.toLowerCase().includes(searchLower) ||
            report.type.includes(searchLower) ||
            report.status.includes(searchLower)
        );
    });

    return (
        <main className="min-h-screen bg-white px-4 pb-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {showDeleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900">
                        <h3 className="text-lg font-bold">Delete user?</h3>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                            This will permanently remove{" "}
                            <span className="font-medium text-gray-900 dark:text-white">
                                {showDeleteConfirm.userName}
                            </span>{" "}
                            from StayFinder. This action cannot be undone.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(null)}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDeleteUser}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <header className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <Link href="/" aria-label="Go to home" className="flex items-center gap-2">
                            <Image
                                src={logo}
                                alt="StayFinder"
                                width={40}
                                height={40}
                                className="h-8 w-8 object-contain"
                            />
                            <span className="text-xl font-bold">Admin</span>
                        </Link>

                        {NAV_SECTIONS.map((section) => (
                            <button
                                key={section}
                                onClick={() => setActiveSection(section)}
                                className={`rounded-lg px-3 py-1 text-sm font-medium capitalize transition-colors ${
                                    activeSection === section
                                        ? "bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-white"
                                        : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                                }`}
                            >
                                {section}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => {
                                setSearchQuery("");
                                setUsers(MOCK_USERS);
                                setReviews(MOCK_REVIEWS);
                                setReports(MOCK_REPORTS);
                                setToast({ type: "success", message: "Dashboard refreshed." });
                            }}
                            className="rounded-lg p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
                            aria-label="Refresh dashboard"
                        >
                            <RefreshCcw size={18} className="text-gray-500" />
                        </button>

                        <div className="relative">
                            <Search
                                size={18}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`Search ${activeSection}...`}
                                className="h-12 rounded-xl border border-gray-300 bg-white pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/15 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                aria-label="Search"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    aria-label="Clear search"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <ThemeToggle />

                        <span className="whitespace-nowrap font-medium text-gray-800 dark:text-gray-100">
                            {users.length} users
                        </span>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-4 py-6">
                {activeSection === "users" && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold">User Management</h2>
                            <p className="text-gray-500 dark:text-gray-300">
                                Manage all registered accounts on StayFinder
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                            <table className="min-w-full">
                                <thead>
                                <tr className="bg-gray-50 dark:bg-gray-800">
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">User ID</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Name</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Email</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Role</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Status</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Verification</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-600"
                                    >
                                        <td className="p-4 font-medium">
                                            <span className="font-mono text-sm text-gray-500 dark:text-gray-300">
                                                {user.id}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <Image
                                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e"
                                                    width={32}
                                                    height={32}
                                                    className="rounded-full object-cover"
                                                    alt={user.name}
                                                />
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {user.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-300">
                                                        {user.role}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                                            {user.email}
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={`inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-medium ${getRoleBadgeClass(
                                                    user.role
                                                )}`}
                                            >
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={`rounded px-2 py-1 text-xs font-medium ${getStatusBadgeClass(
                                                    user.status
                                                )}`}
                                            >
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={`rounded px-2 py-1 text-xs font-medium ${getVerificationBadgeClass(
                                                    user.verification
                                                )}`}
                                            >
                                                {user.verification}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => toggleUserStatus(user.id)}
                                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                                                        user.status === "active"
                                                            ? "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-200"
                                                            : "bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200"
                                                    }`}
                                                    aria-label={user.status === "active" ? "Suspend user" : "Activate user"}
                                                >
                                                    {user.status === "active" ? "Suspend" : "Activate"}
                                                </button>
                                                <button
                                                    onClick={() => window.open(`/admin/users/${user.id}/edit`, "_blank", "noopener,noreferrer")}
                                                    className="px-3 py-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-400"
                                                    aria-label="Edit user"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user.id, user.name)}
                                                    className="px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:text-red-800 dark:hover:text-red-600"
                                                    aria-label="Delete user"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        {filteredUsers.length === 0 && (
                            <div className="py-12 text-center">
                                <Image
                                    src="https://images.unsplash.com/photo-1434030214711-03115d030488?auto=format&fit=crop&w=800&q=80"
                                    alt="No users"
                                    width={800}
                                    height={600}
                                    className="mx-auto mb-4 h-32 w-auto"
                                />
                                <p className="text-gray-500 dark:text-gray-300">
                                    No users found. Use the search bar above to find specific users.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {activeSection === "reviews" && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold">Reviews Review</h2>
                            <p className="text-gray-500 dark:text-gray-300">
                                Review all user reviews on StayFinder
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                            <table className="min-w-full">
                                <thead>
                                <tr className="bg-gray-50 dark:bg-gray-800">
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Review ID</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">User</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Property</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Rating</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Comment</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Status</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredReviews.map((review) => {
                                    const user = users.find((u) => u.id === review.userId);
                                    const property = listings.find((l) => l.id === review.propertyId);
                                    return (
                                        <tr
                                            key={review.id}
                                            className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-600"
                                        >
                                            <td className="p-4 font-medium">
                                                <span className="font-mono text-sm text-gray-500 dark:text-gray-300">
                                                    {review.id}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    {user && (
                                                        <Image
                                                            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e"
                                                            width={32}
                                                            height={32}
                                                            className="rounded-full object-cover"
                                                            alt={user.name}
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">
                                                            {user?.name || "Unknown"}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-300">
                                                            {review.date}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {property && (
                                                    <p className="max-w-[180px] truncate text-sm text-gray-600 dark:text-gray-300">
                                                        {property.title}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex">
                                                    {[1, 2, 3, 4, 5].map((rating) => (
                                                        <span
                                                            key={rating}
                                                            className={rating <= review.rating ? "text-amber-500" : "text-gray-300 dark:text-gray-600"}
                                                        >
                                                            ★
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="max-w-[220px] truncate p-4 text-sm text-gray-600 dark:text-gray-300">
                                                {review.comment}
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={`rounded px-2 py-1 text-xs font-medium ${
                                                        review.approved
                                                            ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                                            : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                    }`}
                                                >
                                                    {review.approved ? "Approved" : "Pending"}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setReviews((current) =>
                                                                current.map((r) =>
                                                                    r.id === review.id ? { ...r, approved: !r.approved } : r
                                                                )
                                                            );
                                                            setToast({
                                                                type: "success",
                                                                message: `Review ${review.id} ${review.approved ? "unapproved" : "approved"}.`,
                                                            });
                                                        }}
                                                        className="px-3 py-1.5 text-sm font-medium text-green-600 transition-colors hover:text-green-800 dark:hover:text-green-400"
                                                        aria-label="Toggle review approval"
                                                    >
                                                        {review.approved ? "Unapprove" : "Approve"}
                                                    </button>
                                                    <button
                                                        onClick={() => window.open(`/admin/reviews/${review.id}/edit`, "_blank", "noopener,noreferrer")}
                                                        className="px-3 py-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-400"
                                                        aria-label="Edit review"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setReviews((current) => current.filter((r) => r.id !== review.id));
                                                            setToast({
                                                                type: "success",
                                                                message: `Review ${review.id} has been deleted.`,
                                                            });
                                                        }}
                                                        className="px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:text-red-800 dark:hover:text-red-600"
                                                        aria-label="Delete review"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        {filteredReviews.length === 0 && (
                            <div className="py-12 text-center">
                                <p className="text-gray-500 dark:text-gray-300">No reviews found.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeSection === "listings" && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold">Listings Management</h2>
                            <p className="text-gray-500 dark:text-gray-300">
                                Oversee all property listings on StayFinder
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredListings.map((listing) => (
                                <div
                                    key={listing.id}
                                    className="group rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-transform duration-300 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900"
                                >
                                    <Image
                                        src={listing.image}
                                        alt={listing.title}
                                        width={1200}
                                        height={800}
                                        className="h-32 w-full rounded-lg object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <div className="mt-3">
                                        <h3 className="truncate font-medium">{listing.title}</h3>
                                        <p className="line-clamp-2 text-sm text-gray-500 dark:text-gray-300">
                                            {listing.category}
                                        </p>
                                        <div className="mt-1 flex items-center justify-between">
                                            <span className="font-medium text-amber-500">
                                                {listing.price} {listing.pricePeriod}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {listing.reviews} reviews
                                            </span>
                                        </div>
                                        <p
                                            className={`mt-1 line-clamp-1 text-xs ${
                                                listing.isAvailable
                                                    ? "text-green-600 dark:text-green-400"
                                                    : "text-red-500 dark:text-red-400"
                                            }`}
                                        >
                                            {listing.isAvailable ? "Available now" : "Fully booked"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {filteredListings.length === 0 && (
                            <div className="py-12 text-center">
                                <p className="text-gray-500 dark:text-gray-300">No listings found.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeSection === "reports" && (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold">Reports Management</h2>
                            <p className="text-gray-500 dark:text-gray-300">
                                Review and resolve all reports on StayFinder
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                            <table className="min-w-full">
                                <thead>
                                <tr className="bg-gray-50 dark:bg-gray-800">
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Report ID</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Type</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Target</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Reason</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Status</th>
                                    <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredReports.map((report) => {
                                    const targetType = report.type === "user" ? "User" : "Listing";
                                    const targetName =
                                        report.type === "user"
                                            ? users.find((u) => u.id === report.targetId)?.name
                                            : listings.find((l) => l.id === report.targetId)?.title;

                                    return (
                                        <tr
                                            key={report.id}
                                            className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-600"
                                        >
                                            <td className="p-4 font-medium">
                                                <span className="font-mono text-sm text-gray-500 dark:text-gray-300">
                                                    {report.id}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={`rounded px-2 py-1 text-xs font-medium ${
                                                        report.type === "user"
                                                            ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                                                            : "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                                    }`}
                                                >
                                                    {targetType}
                                                </span>
                                            </td>
                                            <td className="p-4">{targetName || "N/A"}</td>
                                            <td className="max-w-[220px] truncate p-4 text-sm text-gray-600 dark:text-gray-300">
                                                {report.reason}
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={`rounded px-2 py-1 text-xs font-medium ${getReportStatusBadgeClass(
                                                        report.status
                                                    )}`}
                                                >
                                                    {report.status}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setReports((current) =>
                                                                current.map((r) =>
                                                                    r.id === report.id ? { ...r, status: "resolved" } : r
                                                                )
                                                            );
                                                            setToast({
                                                                type: "success",
                                                                message: `Report ${report.id} marked as resolved.`,
                                                            });
                                                        }}
                                                        disabled={report.status === "resolved"}
                                                        className="px-3 py-1.5 text-sm font-medium text-green-600 transition-colors hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-green-400"
                                                        aria-label="Mark as resolved"
                                                    >
                                                        Resolve
                                                    </button>
                                                    <button
                                                        onClick={() => window.open(`/admin/reports/${report.id}/details`, "_blank", "noopener,noreferrer")}
                                                        className="px-3 py-1.5 text-sm font-medium text-purple-600 transition-colors hover:text-purple-800 dark:hover:text-purple-400"
                                                        aria-label="View report details"
                                                    >
                                                        Details
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        {filteredReports.length === 0 && (
                            <div className="py-12 text-center">
                                <p className="text-gray-500 dark:text-gray-300">No reports found.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}