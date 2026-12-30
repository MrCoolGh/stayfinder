"use client";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
    type CSSProperties,
    type FormEvent,
    type MouseEvent as ReactMouseEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
    BadgeCheck,
    Bell,
    BriefcaseBusiness,
    CalendarDays,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    Clock,
    Eye,
    EyeOff,
    FileText,
    Flag,
    Globe,
    LayoutGrid,
    LockKeyhole,
    Mail,
    MapPin,
    Megaphone,
    Menu,
    MessageCircle,
    MoreHorizontal,
    MoreVertical,
    Pencil,
    Plus,
    RefreshCcw,
    Reply,
    Search,
    ShieldCheck,
    Star,
    Sun,
    Trash2,
    Upload,
    UserCheck,
    UserCog,
    UserPlus,
    UserRound,
    Video,
    X,
    XCircle,
} from "lucide-react";
import Toast, { type ToastType } from "../../components/toast";
import logo from "../../image/stayfinder_icon.svg";

type NavItem = {
    label: string;
    icon: typeof Mail;
    expandable?: boolean;
};

type Stat = {
    label: string;
    value: string;
    change: string;
    icon: typeof UserRound;
    iconClass: string;
};

type UserStatus = "Active" | "Inactive";
type VerificationStatus = "none" | "pending" | "verified" | "rejected";

type UserRow = {
    id: number;
    name: string;
    email: string;
    phone: string;
    birthday?: string;
    address?: string;
    initials: string;
    avatar: string;
    role: string;
    roleIcon: typeof UserRound;
    roleClass: string;
    status: UserStatus;
    verified: boolean;
    verificationStatus?: VerificationStatus;
    idType?: string;
    idImage?: string;
    submittedAt?: string;
    rejectionReason?: string;
};

type ReportRow = {
    id: number;
    reportedBy: string;
    reportedByAvatar: string;
    reporterId?: number;
    target: string;
    targetAvatar: string;
    reportedUserId?: number;
    listingId?: number;
    ownerId?: number;
    reason: string;
    date: string;
};

type ListingCategory = "Hostels" | "Houses";
type ListingAvailability = "Available now" | "Fully booked";
type GenderPreference = "Male only" | "Female only" | "Male & Female";

type DashboardListing = {
    id: number;
    title: string;
    category: ListingCategory;
    location: string;
    details: string;
    price: string;
    pricePeriod: string;
    availability: ListingAvailability;
    gender: GenderPreference;
    amenities: string[];
    image: string;
    images: string[];
    ownerName: string;
};

type ListingFormState = {
    title: string;
    category: ListingCategory;
    location: string;
    details: string;
    price: string;
    pricePeriod: string;
    availability: ListingAvailability;
    gender: GenderPreference;
    amenities: string[];
    image: string;
    images: string[];
};

type ListingModalType = "add" | "edit" | "delete" | null;

type NotificationItem = {
    id: number | string;
    title: string;
    message?: string;
    time?: string;
    isRead: boolean;
};

type ActivePage =
    | "users"
    | "listings"
    | "bookings"
    | "verification"
    | "userReport"
    | "listingReport";

type BookingMember = "seeker" | "advertiser";
type BookingRole = BookingMember | "admin";
type BookingStatus = "pending" | "accepted" | "rejected" | "changes";
type TourType = "In-person" | "Online";

type Booking = {
    id: number;
    property: string;
    location: string;
    image: string;
    price: string;
    pricePeriod: string;
    rating: string;
    reviews: number;
    seeker: string;
    advertiser: string;
    date: string;
    time: string;
    type: TourType;
    status: BookingStatus;
    seekerImage: string;
    seekerVerified: boolean;
    advertiserImage: string;
    advertiserVerified: boolean;
    note: string;
    noteFrom?: BookingRole | null;
    chat: { from: BookingMember; text: string; time: string }[];
};

type BookingDialog = {
    kind: "edit" | "delete" | "reject" | "changes" | "chat" | "note";
    id: number;
    noteMode?: "add" | "edit" | "reply";
} | null;

const primaryNav: NavItem[] = [
    { label: "Bookings", icon: CalendarDays },
    { label: "User", icon: UserRound },
    { label: "Listings", icon: LayoutGrid },
    { label: "User Report", icon: Flag },
    { label: "Listing Report", icon: FileText },
    { label: "Chat", icon: MessageCircle },
    { label: "Reviews", icon: Star },
    { label: "Announcement", icon: Megaphone },
];

const stats: Stat[] = [
    {
        label: "Total Users",
        value: "21,459",
        change: "+29%",
        icon: UserRound,
        iconClass:
            "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300",
    },
    {
        label: "Advertisers",
        value: "4,567",
        change: "+18%",
        icon: UserPlus,
        iconClass:
            "bg-violet-100 text-violet-600 dark:bg-violet-900 dark:text-violet-300",
    },
    {
        label: "Seekers",
        value: "19,860",
        change: "-14%",
        icon: UserCheck,
        iconClass:
            "bg-cyan-100 text-cyan-600 dark:bg-cyan-900 dark:text-cyan-300",
    },
    {
        label: "Suspended Users",
        value: "237",
        change: "+42%",
        icon: UserCog,
        iconClass:
            "bg-rose-100 text-rose-600 dark:bg-rose-900 dark:text-rose-300",
    },
];

const initialUsers: UserRow[] = [
    {
        id: 1,
        name: "Galen Slixby",
        email: "gslistby0@abc.net.au",
        phone: "+233 50 000 0001",
        initials: "GS",
        avatar: "https://randomuser.me/api/portraits/men/32.jpg",
        role: "Admin",
        roleIcon: ShieldCheck,
        roleClass: "text-indigo-600 dark:text-indigo-400",
        status: "Inactive",
        verified: true,
        verificationStatus: "verified",
        idType: "Passport",
        idImage:
            "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80",
        submittedAt: "Jan 10, 2024",
    },
    {
        id: 2,
        name: "Halsey Redmore",
        email: "hredmore1@imgur.com",
        phone: "+233 20 000 0002",
        initials: "HR",
        avatar: "https://randomuser.me/api/portraits/women/44.jpg",
        role: "Seeker",
        roleIcon: UserRound,
        roleClass: "text-amber-600 dark:text-amber-400",
        status: "Inactive",
        verified: false,
        verificationStatus: "pending",
        idType: "Ghana Card",
        idImage:
            "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=800&q=80",
        submittedAt: "Today, 10:30",
    },
    {
        id: 3,
        name: "Marjory Sicly",
        email: "msicely2@who.int",
        phone: "+233 24 000 0003",
        initials: "MS",
        avatar: "https://randomuser.me/api/portraits/women/68.jpg",
        role: "Advertiser",
        roleIcon: BriefcaseBusiness,
        roleClass: "text-emerald-600 dark:text-emerald-400",
        status: "Active",
        verified: true,
        verificationStatus: "verified",
        idType: "Passport",
        idImage:
            "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
        submittedAt: "Yesterday",
    },
    {
        id: 4,
        name: "Kwame Mensah",
        email: "kmensah4@example.com",
        phone: "+233 55 000 0004",
        initials: "KM",
        avatar: "https://randomuser.me/api/portraits/men/75.jpg",
        role: "Seeker",
        roleIcon: UserRound,
        roleClass: "text-amber-600 dark:text-amber-400",
        status: "Active",
        verified: false,
        verificationStatus: "rejected",
        idType: "Driver’s license",
        idImage:
            "https://images.unsplash.com/photo-1554224154-22dec7ec8818?auto=format&fit=crop&w=800&q=80",
        submittedAt: "Mar 18, 2024",
        rejectionReason:
            "The ID picture is blurred. Please upload a clearer picture.",
    },
];

const initialUserReports: ReportRow[] = [
    {
        id: 1,
        reportedBy: "Halsey Redmore",
        reportedByAvatar:
            "https://randomuser.me/api/portraits/women/44.jpg",
        reporterId: 2,
        target: "Galen Slixby",
        targetAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
        reportedUserId: 1,
        reason: "Suspicious account activity",
        date: "Jan 12, 2024",
    },
    {
        id: 2,
        reportedBy: "Kwame Mensah",
        reportedByAvatar: "https://randomuser.me/api/portraits/men/75.jpg",
        reporterId: 4,
        target: "Marjory Sicly",
        targetAvatar: "https://randomuser.me/api/portraits/women/68.jpg",
        reportedUserId: 3,
        reason: "Inappropriate profile content",
        date: "Jan 15, 2024",
    },
    {
        id: 3,
        reportedBy: "Marjory Sicly",
        reportedByAvatar:
            "https://randomuser.me/api/portraits/women/68.jpg",
        reporterId: 3,
        target: "Galen Slixby",
        targetAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
        reportedUserId: 1,
        reason: "Fake profile information",
        date: "Jan 18, 2024",
    },
    {
        id: 4,
        reportedBy: "Galen Slixby",
        reportedByAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
        reporterId: 1,
        target: "Kwame Mensah",
        targetAvatar: "https://randomuser.me/api/portraits/men/75.jpg",
        reportedUserId: 4,
        reason: "Repeated spam messages",
        date: "Jan 20, 2024",
    },
];

const initialListingReports: ReportRow[] = [
    {
        id: 1,
        reportedBy: "Kwame Mensah",
        reportedByAvatar: "https://randomuser.me/api/portraits/men/75.jpg",
        reporterId: 4,
        target: "East Legon Hostel",
        targetAvatar:
            "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=200&q=80",
        listingId: 101,
        ownerId: 3,
        reason: "Incorrect price information",
        date: "Jan 11, 2024",
    },
    {
        id: 2,
        reportedBy: "Halsey Redmore",
        reportedByAvatar:
            "https://randomuser.me/api/portraits/women/44.jpg",
        reporterId: 2,
        target: "Accra Apartments",
        targetAvatar:
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=200&q=80",
        listingId: 102,
        ownerId: 1,
        reason: "Listing violates community rules",
        date: "Jan 13, 2024",
    },
    {
        id: 3,
        reportedBy: "Marjory Sicly",
        reportedByAvatar:
            "https://randomuser.me/api/portraits/women/68.jpg",
        reporterId: 3,
        target: "Osu Guest House",
        targetAvatar:
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=200&q=80",
        listingId: 103,
        ownerId: 4,
        reason: "Misleading photos",
        date: "Jan 16, 2024",
    },
    {
        id: 4,
        reportedBy: "Galen Slixby",
        reportedByAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
        reporterId: 1,
        target: "Kumasi Rooms",
        targetAvatar:
            "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=200&q=80",
        listingId: 104,
        ownerId: 2,
        reason: "Duplicate listing",
        date: "Jan 19, 2024",
    },
];

const dashboardListings: DashboardListing[] = [
    {
        id: 3,
        title: "Peaceful House in East Legon",
        category: "Houses",
        location: "East Legon, Accra",
        details: "2 bedrooms · 2 beds · 2 baths",
        price: "GH₵ 850",
        pricePeriod: "per week",
        availability: "Available now",
        gender: "Male & Female",
        amenities: ["Allows pets", "Wi-Fi"],
        image:
            "https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=1200&q=85",
        images: [],
        ownerName: "Marjory Sicly",
    },
    {
        id: 4,
        title: "Student Hostel in Legon",
        category: "Hostels",
        location: "Legon, Accra",
        details: "1 bedroom · 1 bed · Shared facilities",
        price: "GH₵ 4,800",
        pricePeriod: "per academic year",
        availability: "Fully booked",
        gender: "Female only",
        amenities: ["Wi-Fi"],
        image:
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=85",
        images: [],
        ownerName: "Galen Slixby",
    },
    {
        id: 8,
        title: "Modern Hostel in Madina",
        category: "Hostels",
        location: "Madina, Accra",
        details: "1 bedroom · 1 bed · Shared kitchen",
        price: "GH₵ 3,500",
        pricePeriod: "per academic year",
        availability: "Available now",
        gender: "Male only",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        image:
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=85",
        images: [],
        ownerName: "Kwame Mensah",
    },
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

const statusStyles: Record<UserStatus, string> = {
    Active:
        "border border-green-200 bg-green-100 text-green-800 dark:border-green-400 dark:bg-green-300 dark:text-black",
    Inactive:
        "border border-red-200 bg-red-100 text-black dark:border-red-400 dark:bg-red-300 dark:text-black",
};

const verificationBadges: Record<
    VerificationStatus,
    { label: string; className: string }
> = {
    none: {
        label: "Not Verified",
        className:
            "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
    },
    pending: {
        label: "Pending review",
        className:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
    },
    verified: {
        label: "Verified",
        className:
            "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    rejected: {
        label: "Rejected",
        className:
            "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
};

const sidebarMotionClass =
    "transition-all duration-200 hover:translate-x-1 hover:shadow-md";

const hoverEffectClass = `${sidebarMotionClass} hover:bg-gray-100 dark:hover:bg-gray-700`;

const containerHoverClass =
    "transition-all duration-200 hover:bg-gray-100 hover:shadow-xl dark:hover:bg-gray-900";

const sidebarLinkClass = `group flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium text-slate-500 dark:text-gray-300 ${hoverEffectClass}`;

const actionIconButtonClass =
    "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 text-slate-500 transition hover:border-gray-400 hover:bg-gray-200 hover:text-slate-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-700 dark:hover:text-white";

const addButtonClass =
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 text-sm font-bold text-gray-900 shadow-md transition hover:bg-yellow-500 hover:shadow-lg";

const navControlSizeClass = "h-10 w-10 md:h-11 md:w-11";
const rowsPerPage = 10;

const formInputClass =
    "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-gray-300 focus:border-yellow-500 focus:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-gray-500";

const listingInputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

const fallbackListingImage =
    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=85";

const amenityOptions = [
    "Wi-Fi",
    "Air conditioning",
    "Allows pets",
    "Kitchen",
    "Parking",
    "Free water",
    "Free light",
    "Study area",
    "Bed",
    "TV",
    "Fridge",
    "Study room",
];

const emptyListingForm: ListingFormState = {
    title: "",
    category: "Houses",
    location: "",
    details: "",
    price: "",
    pricePeriod: "per year",
    availability: "Available now",
    gender: "Male & Female",
    amenities: [],
    image: "",
    images: [],
};

const BOOKINGS_STORAGE_KEY = "stayfinder-bookings";

const fallbackRoomImage =
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85";

const seekerPhoto =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85";
const advertiserPhoto =
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=85";

const initialBookings: Booking[] = [
    {
        id: 1,
        property: "Pabi Villa",
        location: "Ashongman Estate, Accra",
        image: fallbackRoomImage,
        price: "GHC8,500",
        pricePeriod: "per year",
        rating: "4.8",
        reviews: 12,
        seeker: "Patrick Dwamena",
        advertiser: "Patrick Otabil",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage: advertiserPhoto,
        advertiserVerified: true,
        date: "2027-01-09",
        time: "10:00 AM",
        type: "In-person",
        status: "pending",
        note: "",
        chat: [
            {
                from: "seeker",
                text: "Hello, I’m looking forward to the tour.",
                time: "9:12 AM",
            },
        ],
    },
    {
        id: 2,
        property: "Family Home in North Legon",
        location: "North Legon, Accra",
        image:
            "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85",
        price: "GHC14,000",
        pricePeriod: "per year",
        rating: "4.7",
        reviews: 18,
        seeker: "Patrick Dwamena",
        advertiser: "Patrick Otabil",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage: advertiserPhoto,
        advertiserVerified: true,
        date: "2027-01-12",
        time: "2:30 PM",
        type: "Online",
        status: "accepted",
        note: "",
        chat: [],
    },
    {
        id: 3,
        property: "Peaceful House in East Legon",
        location: "East Legon, Accra",
        image:
            "https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=900&q=85",
        price: "GHC850",
        pricePeriod: "per week",
        rating: "4.8",
        reviews: 27,
        seeker: "Patrick Dwamena",
        advertiser: "Ama Mensah",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage:
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=85",
        advertiserVerified: true,
        date: "2027-01-15",
        time: "11:30 AM",
        type: "In-person",
        status: "changes",
        note: "Could we move the tour to the afternoon?",
        noteFrom: "advertiser",
        chat: [],
    },
    {
        id: 4,
        property: "Student Hostel in Legon",
        location: "Legon, Accra",
        image:
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=85",
        price: "GHC4,800",
        pricePeriod: "per academic year",
        rating: "4.6",
        reviews: 18,
        seeker: "Patrick Dwamena",
        advertiser: "Kwame Boateng",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage:
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=85",
        advertiserVerified: false,
        date: "2027-01-18",
        time: "3:00 PM",
        type: "Online",
        status: "pending",
        note: "",
        chat: [],
    },
    {
        id: 5,
        property: "Family House in Accra",
        location: "Cantonments, Accra",
        image:
            "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=85",
        price: "GHC12,000",
        pricePeriod: "per year",
        rating: "4.7",
        reviews: 31,
        seeker: "Patrick Dwamena",
        advertiser: "Akosua Owusu",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage:
            "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=200&q=85",
        advertiserVerified: true,
        date: "2027-01-20",
        time: "9:30 AM",
        type: "In-person",
        status: "rejected",
        note: "The requested tour date is no longer available.",
        noteFrom: "advertiser",
        chat: [],
    },
    {
        id: 6,
        property: "Modern Hostel in Madina",
        location: "Madina, Accra",
        image:
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=85",
        price: "GHC3,500",
        pricePeriod: "per academic year",
        rating: "4.5",
        reviews: 16,
        seeker: "Patrick Dwamena",
        advertiser: "Nana Asare",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage: seekerPhoto,
        advertiserVerified: true,
        date: "2027-01-22",
        time: "1:00 PM",
        type: "Online",
        status: "accepted",
        note: "",
        chat: [],
    },
];

const bookingStatusStyles: Record<
    BookingStatus,
    { label: string; className: string }
> = {
    pending: {
        label: "Waiting for reply",
        className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-white",
    },
    accepted: {
        label: "Accepted",
        className:
            "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    },
    rejected: {
        label: "Rejected",
        className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
    changes: {
        label: "Changes requested",
        className:
            "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
};

const bookingStatusFilterValues: Record<string, BookingStatus> = {
    "Waiting for reply": "pending",
    Accepted: "accepted",
    "Changes requested": "changes",
    Rejected: "rejected",
};

const bookingStatusBadgeStyles: Record<BookingStatus, CSSProperties> = {
    pending: { backgroundColor: "#374151", color: "#ffffff" },
    accepted: { backgroundColor: "#15803d", color: "#ffffff" },
    rejected: { backgroundColor: "#b91c1c", color: "#ffffff" },
    changes: { backgroundColor: "#1d4ed8", color: "#ffffff" },
};

const bookingTourTimes = Array.from({ length: 17 }, (_, index) => {
    const total = 9 * 60 + index * 30;
    const hour = Math.floor(total / 60);
    const minutes = String(total % 60).padStart(2, "0");

    return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? "PM" : "AM"}`;
});

const bookingPrimary =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200";
const bookingField =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:focus:border-white";

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function readImageFile(file: File) {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
            } else {
                reject(new Error("The image could not be read."));
            }
        };

        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

function formatAmount(value: string) {
    const cleaned = value.replace(/[^0-9.]/g, "");
    const [whole, decimal] = cleaned.split(".");

    const formattedWhole = whole.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        ",",
    );

    return decimal !== undefined
        ? `${formattedWhole}.${decimal}`
        : formattedWhole;
}

function getPriceAmount(value: string) {
    return value.replace(/^(?:GHC|GH₵)\s*/i, "").trim();
}

function formatPrice(value: string) {
    const amount = formatAmount(getPriceAmount(value));
    return amount ? `GH₵ ${amount}` : "";
}

function getListingForm(
    listing?: DashboardListing,
): ListingFormState {
    if (!listing) {
        return { ...emptyListingForm };
    }

    return {
        title: listing.title,
        category: listing.category,
        location: listing.location,
        details: listing.details,
        price: getPriceAmount(listing.price),
        pricePeriod: listing.pricePeriod,
        availability: listing.availability,
        gender: listing.gender,
        amenities: [...listing.amenities],
        image: listing.image,
        images: [...listing.images],
    };
}

function bookingFormatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function bookingFirstName(fullName: string) {
    return fullName.split(" ")[0];
}

function bookingNoteSenderOf(booking: Booking): BookingRole {
    return (
        booking.noteFrom ??
        (booking.status === "changes" || booking.status === "rejected"
            ? "advertiser"
            : "seeker")
    );
}

function bookingNoteSenderName(booking: Booking): string {
    const sender = bookingNoteSenderOf(booking);
    return sender === "seeker"
        ? booking.seeker
        : sender === "advertiser"
            ? booking.advertiser
            : "Admin";
}

function loadBookings(): Booking[] {
    try {
        const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
        if (!saved) return initialBookings;

        const savedBookings = JSON.parse(saved) as Partial<Booking>[];

        return initialBookings.map((demo) => {
            const savedBooking = savedBookings.find(
                (booking) => booking.id === demo.id,
            );

            return {
                ...demo,
                ...savedBooking,
                image:
                    savedBooking?.image || demo.image || fallbackRoomImage,
                chat: savedBooking?.chat ?? demo.chat,
            };
        });
    } catch {
        return initialBookings;
    }
}

function StayFinderLogo({ compact = false }: { compact?: boolean }) {
    return (
        <div className="flex items-center gap-2">
            <Image
                src={logo}
                alt="StayFinder icon"
                width={40}
                height={40}
                className={
                    compact
                        ? "h-10 w-10 object-contain lg:h-8 lg:w-8"
                        : "h-10 w-10 object-contain"
                }
                priority
            />
            <span
                className={`text-xl font-bold tracking-tight text-slate-800 dark:text-white ${
                    compact ? "lg:hidden" : ""
                }`}
            >
                StayFinder
            </span>
        </div>
    );
}

function Avatar({
                    src,
                    name,
                    initials,
                    size = "md",
                    isAdmin = false,
                }: {
    src?: string;
    name: string;
    initials: string;
    size?: "sm" | "md" | "lg" | "nav";
    isAdmin?: boolean;
}) {
    const [imageFailed, setImageFailed] = useState(false);

    const sizeClass =
        size === "sm"
            ? "h-9 w-9"
            : size === "lg"
                ? "h-20 w-20 text-lg"
                : size === "nav"
                    ? navControlSizeClass
                    : "h-11 w-11";

    return (
        <span
            className={`relative flex ${sizeClass} shrink-0 rounded-full ${
                isAdmin ? "border-2 border-red-500" : ""
            }`}
            style={isAdmin ? { borderColor: "#ef4444" } : undefined}
        >
            <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
                {initials}
                {src && !imageFailed && (
                    <img
                        src={src}
                        alt={name}
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={() => setImageFailed(true)}
                    />
                )}
            </span>
        </span>
    );
}

function VerificationBadge({ status }: { status: VerificationStatus }) {
    const badge = verificationBadges[status];

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
        >
            {status === "verified" && <ShieldCheck size={14} />}
            {badge.label}
        </span>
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
            className={`relative flex ${navControlSizeClass} cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700`}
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

function NotificationsPanel({
                                notifications,
                                onClose,
                                onSelect,
                                onRemove,
                            }: {
    notifications: NotificationItem[];
    onClose: () => void;
    onSelect: (id: NotificationItem["id"]) => void;
    onRemove: (id: NotificationItem["id"]) => void;
}) {
    return (
        <div className="fixed inset-0 z-[70]" onClick={onClose}>
            <div
                className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-600 dark:bg-gray-900"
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
                                onClick={() => onSelect(notification.id)}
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
                                                : "font-semibold text-gray-950 dark:text-gray-100"
                                        }`}
                                    >
                                        {notification.title}
                                    </span>
                                    {notification.message && (
                                        <span className="block text-sm text-gray-600 dark:text-gray-300">
                                            {notification.message}
                                        </span>
                                    )}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => onRemove(notification.id)}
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
    );
}

function UserActionsMenu({
                             user,
                             onView,
                             onEdit,
                             onDelete,
                             onToggleSuspend,
                         }: {
    user: UserRow;
    onView: (user: UserRow) => void;
    onEdit: (user: UserRow) => void;
    onDelete: (user: UserRow) => void;
    onToggleSuspend: (id: number) => void;
}) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const isActive = user.status === "Active";

    function toggleMenu() {
        if (!open) {
            const rect = buttonRef.current?.getBoundingClientRect();

            if (rect) {
                const menuWidth = 176;
                const menuHeight = 134;
                const left = Math.max(
                    8,
                    Math.min(
                        rect.right - menuWidth,
                        window.innerWidth - menuWidth - 8,
                    ),
                );
                const top =
                    rect.bottom + menuHeight > window.innerHeight
                        ? Math.max(8, rect.top - menuHeight)
                        : rect.bottom;

                setPosition({ top, left });
            }
        }

        setOpen((current) => !current);
    }

    useEffect(() => {
        if (!open) return;

        function handlePointerDown(event: globalThis.MouseEvent) {
            const target = event.target as Node;

            if (buttonRef.current?.contains(target)) return;
            if (menuRef.current?.contains(target)) return;

            setOpen(false);
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setOpen(false);
        }

        function handleViewportChange() {
            setOpen(false);
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleViewportChange, true);
        window.addEventListener("resize", handleViewportChange);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("scroll", handleViewportChange, true);
            window.removeEventListener("resize", handleViewportChange);
        };
    }, [open]);

    const itemClass =
        "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition";

    return (
        <>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label={`View ${user.name}`}
                    title="View user information"
                    onClick={() => onView(user)}
                    className={actionIconButtonClass}
                >
                    <Eye size={17} />
                </button>

                <button
                    ref={buttonRef}
                    type="button"
                    aria-label={`More actions for ${user.name}`}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={toggleMenu}
                    className={actionIconButtonClass}
                >
                    <MoreVertical size={17} />
                </button>
            </div>

            {open && typeof document !== "undefined"
                ? createPortal(
                    <div
                        ref={menuRef}
                        role="menu"
                        aria-label={`Actions for ${user.name}`}
                        style={position}
                        className="fixed z-[100] w-44 rounded-xl border border-gray-300 bg-white p-2 shadow-xl dark:border-gray-600 dark:bg-gray-900"
                    >
                        <div className="space-y-1">
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    onToggleSuspend(user.id);
                                    setOpen(false);
                                }}
                                className={`${itemClass} text-slate-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800`}
                            >
                                {isActive ? (
                                    <LockKeyhole size={16} />
                                ) : (
                                    <UserCheck size={16} />
                                )}
                                {isActive ? "Suspend" : "Unsuspend"}
                            </button>
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setOpen(false);
                                    onEdit(user);
                                }}
                                className={`${itemClass} text-slate-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800`}
                            >
                                <Pencil size={16} />
                                Edit
                            </button>
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setOpen(false);
                                    onDelete(user);
                                }}
                                className={`${itemClass} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950`}
                            >
                                <Trash2 size={16} />
                                Delete
                            </button>
                        </div>
                    </div>,
                    document.body,
                )
                : null}
        </>
    );
}

function Sidebar({
                     open,
                     onClose,
                     activePage,
                     onNavigate,
                 }: {
    open: boolean;
    onClose: () => void;
    activePage: ActivePage;
    onNavigate: (page: ActivePage) => void;
}) {
    const [minimized, setMinimized] = useState(false);

    function navButtonClass(active: boolean) {
        return `group flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 text-base font-medium ${sidebarMotionClass} ${
            active
                ? "border-yellow-500 bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:border-yellow-500 dark:bg-yellow-950 dark:text-yellow-300 dark:hover:bg-yellow-900"
                : "border-transparent bg-transparent text-slate-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        } ${minimized ? "lg:justify-center lg:gap-0" : ""}`;
    }

    return (
        <aside
            className={`sticky top-0 z-50 flex h-screen w-[250px] shrink-0 self-start flex-col bg-white shadow-[0_10px_35px_rgba(15,23,42,0.12)] transition-all duration-300 hover:shadow-[0_16px_45px_rgba(15,23,42,0.16)] dark:bg-gray-900 dark:shadow-[0_10px_35px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_16px_45px_rgba(0,0,0,0.6)] max-lg:fixed max-lg:inset-y-0 max-lg:left-0 ${
                minimized ? "lg:w-20" : ""
            } ${open ? "max-lg:translate-x-0" : "max-lg:-translate-x-full"}`}
        >
            <div
                className={`flex h-16 shrink-0 items-center justify-between gap-4 px-5 ${
                    minimized ? "lg:justify-center lg:gap-3 lg:px-1" : ""
                }`}
            >
                <StayFinderLogo compact={minimized} />

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setMinimized((current) => !current)}
                        aria-label={
                            minimized ? "Expand sidebar" : "Minimize sidebar"
                        }
                        title={minimized ? "Expand sidebar" : "Minimize sidebar"}
                        className="hidden cursor-pointer rounded p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-gray-500 dark:hover:text-gray-300 lg:block"
                    >
                        <ChevronsLeft
                            size={18}
                            className={`transition-transform duration-300 ${
                                minimized ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="cursor-pointer text-slate-400 transition-colors hover:text-slate-700 dark:text-gray-300 dark:hover:text-white lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            <nav
                className={`flex-1 space-y-1 overflow-y-auto px-4 py-4 ${
                    minimized ? "lg:px-3" : ""
                }`}
            >
                {primaryNav.map((item) => {
                    const Icon = item.icon;

                    if (item.label === "Bookings") {
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => onNavigate("bookings")}
                                aria-current={
                                    activePage === "bookings"
                                        ? "page"
                                        : undefined
                                }
                                title={minimized ? item.label : undefined}
                                className={navButtonClass(
                                    activePage === "bookings",
                                )}
                            >
                                <Icon size={22} className="shrink-0" />
                                <span className={minimized ? "lg:hidden" : ""}>
                                    {item.label}
                                </span>
                            </button>
                        );
                    }

                    if (item.label === "User") {
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => onNavigate("users")}
                                aria-current={
                                    activePage === "users" ? "page" : undefined
                                }
                                title={minimized ? item.label : undefined}
                                className={navButtonClass(
                                    activePage === "users",
                                )}
                            >
                                <Icon size={22} className="shrink-0" />
                                <span className={minimized ? "lg:hidden" : ""}>
                                    {item.label}
                                </span>
                            </button>
                        );
                    }

                    if (item.label === "Listings") {
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => onNavigate("listings")}
                                aria-current={
                                    activePage === "listings"
                                        ? "page"
                                        : undefined
                                }
                                title={minimized ? item.label : undefined}
                                className={navButtonClass(
                                    activePage === "listings",
                                )}
                            >
                                <Icon size={22} className="shrink-0" />
                                <span className={minimized ? "lg:hidden" : ""}>
                                    {item.label}
                                </span>
                            </button>
                        );
                    }

                    if (
                        item.label === "User Report" ||
                        item.label === "Listing Report"
                    ) {
                        const reportPage: ActivePage =
                            item.label === "User Report"
                                ? "userReport"
                                : "listingReport";

                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => onNavigate(reportPage)}
                                aria-current={
                                    activePage === reportPage
                                        ? "page"
                                        : undefined
                                }
                                title={minimized ? item.label : undefined}
                                className={navButtonClass(
                                    activePage === reportPage,
                                )}
                            >
                                <Icon size={22} className="shrink-0" />
                                <span className={minimized ? "lg:hidden" : ""}>
                                    {item.label}
                                </span>
                            </button>
                        );
                    }

                    return (
                        <a
                            key={item.label}
                            href="#"
                            aria-label={item.label}
                            title={minimized ? item.label : undefined}
                            className={`${sidebarLinkClass} ${
                                minimized ? "lg:justify-center lg:gap-0" : ""
                            }`}
                        >
                            <Icon size={22} className="shrink-0" />
                            <span className={minimized ? "lg:hidden" : ""}>
                                {item.label}
                            </span>
                            {item.expandable && (
                                <ChevronRight
                                    size={18}
                                    className={`ml-auto text-slate-400 transition-transform group-hover:translate-x-1 dark:text-gray-500 ${
                                        minimized ? "lg:hidden" : ""
                                    }`}
                                />
                            )}
                        </a>
                    );
                })}

                <button
                    type="button"
                    onClick={() => onNavigate("verification")}
                    aria-current={
                        activePage === "verification" ? "page" : undefined
                    }
                    title={minimized ? "Verification" : undefined}
                    className={navButtonClass(
                        activePage === "verification",
                    )}
                >
                    <ShieldCheck size={22} className="shrink-0" />
                    <span className={minimized ? "lg:hidden" : ""}>
                        Verification
                    </span>
                </button>
            </nav>
        </aside>
    );
}

function SearchBar({
                       value,
                       onChange,
                   }: {
    value: string;
    onChange: (value: string) => void;
}) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        document
            .getElementById("users")
            ?.scrollIntoView({ behavior: "smooth" });
    }

    return (
        <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
            <div className="relative min-w-0 flex-1">
                <input
                    type="search"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="Search ⌘K"
                    aria-label="Search users"
                    className="relative z-0 h-10 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-gray-300 hover:shadow-md focus:border-yellow-500 focus:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-gray-500"
                />
                <Search
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 z-20 -translate-y-1/2 text-gray-700 dark:text-gray-200"
                />
            </div>
            <button
                type="submit"
                aria-label="Search"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900 shadow-md transition hover:bg-yellow-500 hover:shadow-lg"
            >
                <Search size={18} className="text-gray-900" />
            </button>
        </form>
    );
}

function Topbar({
                    onMenuClick,
                    search,
                    onSearchChange,
                    isNotificationsOpen,
                    unreadCount,
                    onToggleNotifications,
                }: {
    onMenuClick: () => void;
    search: string;
    onSearchChange: (value: string) => void;
    isNotificationsOpen: boolean;
    unreadCount: number;
    onToggleNotifications: () => void;
}) {
    return (
        <header className="sticky top-0 z-40 w-full bg-white text-slate-700 shadow-[0_6px_25px_rgba(15,23,42,0.1)] transition-shadow hover:shadow-[0_10px_35px_rgba(15,23,42,0.14)] dark:bg-gray-900 dark:text-gray-100 dark:shadow-[0_6px_25px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_10px_35px_rgba(0,0,0,0.6)]">
            <div className="relative flex h-16 items-center px-4 sm:px-6">
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                    className="cursor-pointer text-slate-500 transition-colors hover:text-slate-800 dark:text-gray-300 dark:hover:text-white lg:hidden"
                >
                    <Menu size={22} />
                </button>

                <div className="absolute left-1/2 top-1/2 hidden w-full max-w-sm -translate-x-1/2 -translate-y-1/2 lg:block">
                    <SearchBar value={search} onChange={onSearchChange} />
                </div>

                <div className="ml-auto flex items-center gap-3 sm:gap-5">
                    <button
                        type="button"
                        aria-label="Language"
                        className="hidden cursor-pointer transition hover:text-slate-800 dark:text-gray-300 dark:hover:text-white xl:block"
                    >
                        <Globe size={19} />
                    </button>
                    <button
                        type="button"
                        aria-label="Theme"
                        className="hidden cursor-pointer transition hover:text-slate-800 dark:text-gray-300 dark:hover:text-white xl:block"
                    >
                        <Sun size={19} />
                    </button>
                    <button
                        type="button"
                        aria-label="Favorites"
                        className="hidden cursor-pointer transition hover:text-slate-800 dark:text-gray-300 dark:hover:text-white xl:block"
                    >
                        <Star size={19} />
                    </button>
                    <NotificationsButton
                        isOpen={isNotificationsOpen}
                        unreadCount={unreadCount}
                        onClick={onToggleNotifications}
                    />
                    <div className="relative">
                        <Avatar
                            src="https://randomuser.me/api/portraits/men/32.jpg"
                            name="Admin avatar"
                            initials="AD"
                            size="nav"
                            isAdmin
                        />
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </div>
                </div>
            </div>

            <div className="mx-auto w-full max-w-md px-4 pb-3 lg:hidden">
                <SearchBar value={search} onChange={onSearchChange} />
            </div>
        </header>
    );
}

function StatCard({ stat }: { stat: Stat }) {
    const Icon = stat.icon;
    const isNegative = stat.change.startsWith("-");

    return (
        <article className="h-full rounded-2xl border border-gray-200 bg-white p-4 shadow-md dark:border-gray-600 dark:bg-gray-900 sm:p-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-gray-400">
                        {stat.label}
                    </p>
                    <div className="mt-2 flex items-end gap-2">
                        <span className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white">
                            {stat.value}
                        </span>
                        <span
                            className={`pb-1 text-xs font-semibold ${
                                isNegative
                                    ? "text-rose-500 dark:text-rose-400"
                                    : "text-emerald-500 dark:text-emerald-400"
                            }`}
                        >
                            {stat.change}
                        </span>
                    </div>
                </div>
                <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                >
                    <Icon size={22} />
                </span>
            </div>
        </article>
    );
}

function FilterSelect({
                          value,
                          onChange,
                          placeholder,
                          options,
                      }: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    options: string[];
}) {
    return (
        <div className="relative">
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-14 w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 pr-14 text-sm text-slate-500 shadow-sm outline-none transition hover:border-gray-300 hover:shadow-md focus:border-indigo-400 focus:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-500 [&::-ms-expand]:hidden"
                style={{ appearance: "none" }}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>

            <ChevronDown
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-gray-300"
            />
        </div>
    );
}

function UserFormModal({
                           initialUser,
                           onClose,
                           onSave,
                           inline = false,
                       }: {
    initialUser?: UserRow;
    onClose: () => void;
    onSave: (user: UserRow) => void;
    inline?: boolean;
}) {
    const isEditing = Boolean(initialUser);
    const [role, setRole] = useState(initialUser?.role ?? "Seeker");
    const [avatarPreview, setAvatarPreview] = useState(
        initialUser?.avatar ?? "",
    );
    const [showPassword, setShowPassword] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);
    const roleOptions = ["Admin", "Seeker", "Advertiser"];

    function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file || !file.type.startsWith("image/")) {
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                setAvatarPreview(reader.result);
            }
        };

        reader.readAsDataURL(file);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();
        const birthday = String(formData.get("birthday") ?? "");
        const address = String(formData.get("address") ?? "").trim();
        const password = String(formData.get("password") ?? "");

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setToast({
                type: "error",
                message: "Please enter a valid email address.",
            });
            return;
        }

        if (password && password.length < 6) {
            setToast({
                type: "error",
                message: "Your password must be at least 6 characters.",
            });
            return;
        }

        const displayName = name || "Unnamed User";
        const initials = getInitials(displayName);

        const roleIcon =
            role === "Admin"
                ? ShieldCheck
                : role === "Advertiser"
                    ? BriefcaseBusiness
                    : UserRound;

        const roleClass =
            role === "Admin"
                ? "text-indigo-600 dark:text-indigo-400"
                : role === "Advertiser"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400";

        onSave({
            id: initialUser?.id ?? Date.now(),
            name: displayName,
            email,
            phone,
            birthday,
            address,
            initials,
            avatar: avatarPreview,
            role,
            roleIcon,
            roleClass,
            status: initialUser?.status ?? "Active",
            verified: initialUser?.verified ?? false,
            verificationStatus: initialUser?.verificationStatus,
            idType: initialUser?.idType,
            idImage: initialUser?.idImage,
            submittedAt: initialUser?.submittedAt,
            rejectionReason: initialUser?.rejectionReason,
        });

        onClose();
    }

    return (
        <div
            className={
                inline
                    ? "relative block w-full"
                    : "fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
            }
            onClick={(event) => {
                if (!inline && event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <div
                role={inline ? undefined : "dialog"}
                aria-modal={inline ? undefined : true}
                aria-label={
                    inline
                        ? undefined
                        : isEditing
                            ? "Edit user"
                            : "Add new user"
                }
                className={
                    inline
                        ? "w-full rounded-2xl bg-white p-5 dark:bg-gray-900"
                        : "max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                }
            >
                <div className="relative">
                    {!inline && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close user form"
                            className="absolute right-0 top-0 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-slate-500 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            <X size={18} />
                        </button>
                    )}

                    <div className="flex flex-col items-center">
                        <label
                            htmlFor="user-avatar-upload"
                            className="relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50 text-slate-500 transition hover:border-yellow-500 hover:bg-yellow-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-yellow-500 dark:hover:bg-gray-700"
                        >
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt="User avatar preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="flex flex-col items-center gap-1">
                                    <Upload size={22} />
                                    <span className="text-[10px] font-medium">
                                        Upload
                                    </span>
                                </span>
                            )}
                        </label>

                        <input
                            id="user-avatar-upload"
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={handleAvatarChange}
                        />

                        <p className="mt-2 text-sm font-medium text-slate-700 dark:text-gray-200">
                            Profile image
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                            Click the circle to upload a photo
                        </p>

                        {avatarPreview && (
                            <button
                                type="button"
                                onClick={() => setAvatarPreview("")}
                                className="mt-2 cursor-pointer text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            >
                                Remove image
                            </button>
                        )}
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-5 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="user-name"
                                className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                            >
                                Full Name
                            </label>
                            <input
                                id="user-name"
                                name="name"
                                type="text"
                                defaultValue={initialUser?.name ?? ""}
                                placeholder="Full name"
                                className={formInputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="user-email"
                                className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                            >
                                Email Address
                            </label>
                            <input
                                id="user-email"
                                name="email"
                                type="email"
                                defaultValue={initialUser?.email ?? ""}
                                placeholder="user@example.com"
                                className={formInputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="user-phone"
                                className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                            >
                                Phone Number
                            </label>
                            <input
                                id="user-phone"
                                name="phone"
                                type="tel"
                                defaultValue={initialUser?.phone ?? ""}
                                placeholder="+233 50 000 0000"
                                className={formInputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="user-birthday"
                                className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                            >
                                Birthday
                            </label>
                            <input
                                id="user-birthday"
                                name="birthday"
                                type="date"
                                defaultValue={initialUser?.birthday ?? ""}
                                className={formInputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="user-address"
                                className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                            >
                                Address
                            </label>
                            <input
                                id="user-address"
                                name="address"
                                type="text"
                                defaultValue={initialUser?.address ?? ""}
                                placeholder="User's home address"
                                className={formInputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="user-password"
                                className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="user-password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    minLength={6}
                                    autoComplete="new-password"
                                    placeholder={
                                        isEditing
                                            ? "Leave blank to keep current password"
                                            : "At least 6 characters"
                                    }
                                    className={`${formInputClass} pr-12`}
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
                                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-500 transition hover:text-slate-800 dark:text-gray-400 dark:hover:text-white"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <fieldset className={inline ? "hidden" : undefined}>
                        <legend className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200">
                            Role
                        </legend>
                        <div className="flex flex-row flex-nowrap gap-2">
                            {roleOptions.map((option) => {
                                const selected = role === option;

                                return (
                                    <label
                                        key={option}
                                        className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-1 py-3 text-xs font-medium transition sm:text-sm ${
                                            selected
                                                ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950 dark:text-indigo-200"
                                                : "border-gray-200 bg-white text-slate-600 hover:border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-500"
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={option}
                                            checked={selected}
                                            onChange={() => setRole(option)}
                                            className="sr-only"
                                        />
                                        <span
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                                selected
                                                    ? "border-indigo-600 bg-indigo-600 text-white"
                                                    : "border-gray-300 bg-white dark:border-gray-500 dark:bg-gray-800"
                                            }`}
                                            style={
                                                selected
                                                    ? {
                                                        backgroundColor:
                                                            "#4f46e5",
                                                        borderColor: "#4f46e5",
                                                        color: "#ffffff",
                                                    }
                                                    : undefined
                                            }
                                        >
                                            {selected && (
                                                <Check
                                                    size={12}
                                                    strokeWidth={3}
                                                    stroke="#ffffff"
                                                    className="text-white"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </span>
                                        <span>{option}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div className="flex justify-end gap-3 pt-2">
                        {!inline && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="h-11 cursor-pointer rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                        )}
                        <button type="submit" className={addButtonClass}>
                            {isEditing ? "Save Changes" : "Add User"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function ViewUserModal({
                           user,
                           onClose,
                           onEdit,
                           onToggleSuspend,
                       }: {
    user: UserRow;
    onClose: () => void;
    onEdit: (user: UserRow) => void;
    onToggleSuspend: (id: number) => void;
}) {
    const isActive = user.status === "Active";
    const RoleIcon = user.roleIcon;
    const verificationStatus = user.verificationStatus ?? "none";
    const details = [
        { label: "Full Name", value: user.name || "Not provided" },
        { label: "Email", value: user.email || "Not provided" },
        { label: "Phone", value: user.phone || "Not provided" },
        { label: "Birthday", value: user.birthday || "Not provided" },
        { label: "Address", value: user.address || "Not provided" },
        { label: "Role", value: user.role },
        { label: "Status", value: user.status },
        {
            label: "Verification",
            value: verificationBadges[verificationStatus].label,
        },
    ];

    return (
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="view-user-title"
                className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close user information"
                    className="absolute right-5 top-5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-slate-500 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    <X size={18} />
                </button>

                <div className="flex flex-col items-center text-center">
                    <Avatar
                        src={user.avatar}
                        name={user.name}
                        initials={user.initials}
                        size="lg"
                        isAdmin={user.role === "Admin"}
                    />
                    <h2
                        id="view-user-title"
                        className="mt-3 text-xl font-bold text-slate-800 dark:text-white"
                    >
                        {user.name}
                    </h2>
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-950 dark:text-rose-300">
                        <RoleIcon size={14} className={user.roleClass} />
                        {user.role}
                    </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900 dark:text-violet-300">
                            <UserCheck size={20} />
                        </span>
                        <div className="min-w-0">
                            <p
                                className={`break-words text-xs font-bold leading-5 ${
                                    user.status === "Inactive"
                                        ? "text-black dark:text-black"
                                        : "text-slate-800 dark:text-white"
                                }`}
                            >
                                {user.status}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-gray-400">
                                Status
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900 dark:text-violet-300">
                            <ShieldCheck size={20} />
                        </span>
                        <div className="min-w-0">
                            <p className="break-words text-xs font-bold leading-5 text-slate-800 dark:text-white">
                                {
                                    verificationBadges[verificationStatus]
                                        .label
                                }
                            </p>
                            <p className="text-xs text-slate-500 dark:text-gray-400">
                                Verification
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-5">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                        Details
                    </h3>
                    <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                        {details.map((detail) => (
                            <div
                                key={detail.label}
                                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-800"
                            >
                                <dt className="shrink-0 text-xs font-medium text-slate-600 dark:text-gray-300">
                                    {detail.label}:
                                </dt>
                                <dd className="min-w-0 break-words text-right text-xs font-semibold text-slate-900 dark:text-white">
                                    {detail.label === "Role" ? (
                                        <span className="inline-flex items-center justify-end gap-1.5">
                                            <RoleIcon
                                                size={14}
                                                className={user.roleClass}
                                            />
                                            {detail.value}
                                        </span>
                                    ) : detail.label === "Status" &&
                                    user.status === "Inactive" ? (
                                        <span className="text-black dark:text-black">
                                            {detail.value}
                                        </span>
                                    ) : (
                                        detail.value
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => onEdit(user)}
                        className="h-10 cursor-pointer rounded-xl border border-indigo-600 bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:brightness-110 dark:border-indigo-400"
                        style={{
                            backgroundColor: "#4f46e5",
                            color: "#ffffff",
                        }}
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => onToggleSuspend(user.id)}
                        className="h-10 cursor-pointer rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-950"
                    >
                        {isActive ? "Suspend" : "Unsuspend"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteUserModal({
                             user,
                             onClose,
                             onConfirm,
                         }: {
    user: UserRow;
    onClose: () => void;
    onConfirm: (user: UserRow) => void;
}) {
    if (typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-user-title"
                aria-describedby="delete-user-description"
                className="relative w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <div className="flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                        <Trash2 size={22} />
                    </span>
                    <h2
                        id="delete-user-title"
                        className="mt-4 text-xl font-bold text-slate-800 dark:text-white"
                    >
                        Delete user?
                    </h2>
                    <p
                        id="delete-user-description"
                        className="mt-2 text-sm leading-6 text-slate-500 dark:text-gray-400"
                    >
                        Are you sure you want to delete{" "}
                        <span className="font-semibold">{user.name}</span>?
                        This action cannot be undone.
                    </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-11 cursor-pointer rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => onConfirm(user)}
                        className="h-11 cursor-pointer rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}

function VerificationUserSettings({
                                      user,
                                      onView,
                                      onApprove,
                                      onReject,
                                      onUnverify,
                                      onDelete,
                                  }: {
    user: UserRow;
    onView: (user: UserRow) => void;
    onApprove: (user: UserRow) => void;
    onReject: (user: UserRow) => void;
    onUnverify: (user: UserRow) => void;
    onDelete: (user: UserRow) => void;
}) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const status = user.verificationStatus ?? "none";

    function toggleMenu() {
        if (!open) {
            const rect = buttonRef.current?.getBoundingClientRect();

            if (rect) {
                const menuWidth = 192;
                const menuHeight = 214;
                const left = Math.max(
                    8,
                    Math.min(
                        rect.right - menuWidth,
                        window.innerWidth - menuWidth - 8,
                    ),
                );
                const top =
                    rect.bottom + menuHeight > window.innerHeight
                        ? Math.max(8, rect.top - menuHeight)
                        : rect.bottom;

                setPosition({ top, left });
            }
        }

        setOpen((current) => !current);
    }

    useEffect(() => {
        if (!open) return;

        function handlePointerDown(event: globalThis.MouseEvent) {
            const target = event.target as Node;

            if (buttonRef.current?.contains(target)) return;
            if (menuRef.current?.contains(target)) return;

            setOpen(false);
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setOpen(false);
        }

        function handleViewportChange() {
            setOpen(false);
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleViewportChange, true);
        window.addEventListener("resize", handleViewportChange);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("scroll", handleViewportChange, true);
            window.removeEventListener("resize", handleViewportChange);
        };
    }, [open]);

    const itemClass =
        "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition";

    return (
        <>
            <div className="flex items-center justify-end gap-2">
                <button
                    type="button"
                    aria-label={`View verification for ${user.name}`}
                    title="View ID"
                    onClick={() => {
                        setOpen(false);
                        onView(user);
                    }}
                    className={actionIconButtonClass}
                >
                    <Eye size={17} />
                </button>

                <button
                    ref={buttonRef}
                    type="button"
                    aria-label={`Verification actions for ${user.name}`}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={toggleMenu}
                    className={actionIconButtonClass}
                >
                    <MoreVertical size={17} />
                </button>
            </div>

            {open && typeof document !== "undefined"
                ? createPortal(
                    <div
                        ref={menuRef}
                        role="menu"
                        aria-label={`Verification actions for ${user.name}`}
                        style={position}
                        className="fixed z-[100] w-48 rounded-xl border border-gray-300 bg-white p-2 shadow-xl dark:border-gray-600 dark:bg-gray-900"
                    >
                        <div className="space-y-1">
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setOpen(false);
                                    onView(user);
                                }}
                                className={`${itemClass} text-slate-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800`}
                            >
                                <Eye size={16} />
                                View ID
                            </button>

                            {status === "pending" && (
                                <>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setOpen(false);
                                            onApprove(user);
                                        }}
                                        className={`${itemClass} text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950`}
                                    >
                                        <Check size={16} />
                                        Approve
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setOpen(false);
                                            onReject(user);
                                        }}
                                        className={`${itemClass} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950`}
                                    >
                                        <X size={16} />
                                        Reject
                                    </button>
                                </>
                            )}

                            {status === "verified" && (
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        setOpen(false);
                                        onUnverify(user);
                                    }}
                                    className={`${itemClass} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950`}
                                >
                                    <X size={16} />
                                    Make not verified
                                </button>
                            )}

                            {status === "rejected" && (
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        setOpen(false);
                                        onApprove(user);
                                    }}
                                    className={`${itemClass} text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950`}
                                >
                                    <Check size={16} />
                                    Make verified
                                </button>
                            )}

                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setOpen(false);
                                    onDelete(user);
                                }}
                                className={`${itemClass} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950`}
                            >
                                <Trash2 size={16} />
                                Delete
                            </button>
                        </div>
                    </div>,
                    document.body,
                )
                : null}
        </>
    );
}

function VerificationPage({
                              users,
                              onView,
                              onApprove,
                              onReject,
                              onUnverify,
                              onDelete,
                          }: {
    users: UserRow[];
    onView: (user: UserRow) => void;
    onApprove: (user: UserRow) => void;
    onReject: (user: UserRow) => void;
    onUnverify: (user: UserRow) => void;
    onDelete: (user: UserRow) => void;
}) {
    const [filter, setFilter] = useState<
        "pending" | "verified" | "rejected" | "all"
    >("pending");
    const [currentPage, setCurrentPage] = useState(1);

    const requests = users.filter(
        (user) => (user.verificationStatus ?? "none") !== "none",
    );

    const filteredRequests = requests.filter((user) => {
        if (filter === "all") return true;
        return user.verificationStatus === filter;
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [filter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRequests.length / rowsPerPage),
    );
    const page = Math.min(currentPage, totalPages);
    const paginatedRequests = filteredRequests.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage,
    );
    const firstRow =
        filteredRequests.length === 0
            ? 0
            : (page - 1) * rowsPerPage + 1;
    const lastRow = Math.min(page * rowsPerPage, filteredRequests.length);

    const pendingCount = users.filter(
        (user) => user.verificationStatus === "pending",
    ).length;
    const verifiedCount = users.filter(
        (user) => user.verificationStatus === "verified",
    ).length;
    const rejectedCount = users.filter(
        (user) => user.verificationStatus === "rejected",
    ).length;

    const filters = [
        { value: "pending", label: "Pending", count: pendingCount },
        { value: "verified", label: "Verified", count: verifiedCount },
        { value: "rejected", label: "Rejected", count: rejectedCount },
        { value: "all", label: "All", count: requests.length },
    ] as const;

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    Identity verification
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                    Review government ID submissions from users.
                </p>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
                {filters.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        onClick={() => setFilter(item.value)}
                        className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${
                            filter === item.value
                                ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                                : "bg-white text-slate-600 shadow-sm hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                        }`}
                    >
                        {item.label} ({item.count})
                    </button>
                ))}
            </div>

            <section
                className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-900 ${containerHoverClass}`}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1400px] text-left text-sm">
                        <thead className="bg-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:bg-gray-700 dark:text-white">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-4 py-4">Phone</th>
                            <th className="px-4 py-4">Role</th>
                            <th className="px-4 py-4">ID type</th>
                            <th className="px-4 py-4">Submitted</th>
                            <th className="px-4 py-4">Status</th>
                            <th className="px-6 py-4 text-right">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {paginatedRequests.map((user) => {
                            const status =
                                user.verificationStatus ?? "none";
                            const RoleIcon = user.roleIcon;

                            return (
                                <tr
                                    key={user.id}
                                    className="border-b border-gray-200 bg-white transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar
                                                src={user.avatar}
                                                name={user.name}
                                                initials={user.initials}
                                                isAdmin={
                                                    user.role === "Admin"
                                                }
                                            />
                                            <div className="min-w-0">
                                                <p className="font-semibold text-slate-800 dark:text-white">
                                                    {user.name}
                                                </p>
                                                <p className="truncate text-xs text-slate-500 dark:text-gray-400">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 font-medium text-slate-600 dark:text-gray-300">
                                        {user.phone || "Not provided"}
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-2">
                                            <RoleIcon
                                                size={18}
                                                className={user.roleClass}
                                            />
                                            <span className="font-medium text-slate-600 dark:text-gray-300">
                                                    {user.role}
                                                </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 font-medium text-slate-600 dark:text-gray-300">
                                        {user.idType || "Not provided"}
                                    </td>
                                    <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                        {user.submittedAt ||
                                            "Not provided"}
                                    </td>
                                    <td className="px-4 py-4">
                                        <VerificationBadge status={status} />
                                    </td>
                                    <td className="px-6 py-4">
                                        <VerificationUserSettings
                                            user={user}
                                            onView={onView}
                                            onApprove={onApprove}
                                            onReject={onReject}
                                            onUnverify={onUnverify}
                                            onDelete={onDelete}
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>

                {filteredRequests.length > 0 && (
                    <div className="flex flex-col gap-3 px-6 py-4 text-sm text-slate-500 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-4">
                            <span>Rows per page: {rowsPerPage}</span>
                            <span>
                                {firstRow}–{lastRow} of{" "}
                                {filteredRequests.length}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Previous page"
                                onClick={() =>
                                    setCurrentPage(Math.max(1, page - 1))
                                }
                                disabled={page === 1}
                                className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                type="button"
                                aria-label="Next page"
                                onClick={() =>
                                    setCurrentPage(
                                        Math.min(totalPages, page + 1),
                                    )
                                }
                                disabled={page === totalPages}
                                className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {filteredRequests.length === 0 && (
                    <div className="px-6 py-12 text-center">
                        <ShieldCheck
                            size={32}
                            className="mx-auto text-gray-400"
                        />
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-gray-300">
                            No verification requests found.
                        </p>
                    </div>
                )}
            </section>
        </main>
    );
}

function ReportActionsMenu({
                               report,
                               title,
                               users,
                               onViewUser,
                           }: {
    report: ReportRow;
    title: "User Report" | "Listing Report";
    users: UserRow[];
    onViewUser: (user: UserRow) => void;
}) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const reporter = users.find((user) => user.id === report.reporterId);
    const reportedUser = users.find(
        (user) => user.id === report.reportedUserId,
    );
    const owner = users.find((user) => user.id === report.ownerId);

    function toggleMenu() {
        if (!open) {
            const rect = buttonRef.current?.getBoundingClientRect();

            if (rect) {
                const menuWidth = 208;
                const menuHeight = title === "User Report" ? 220 : 180;
                const left = Math.max(
                    8,
                    Math.min(
                        rect.right - menuWidth,
                        window.innerWidth - menuWidth - 8,
                    ),
                );
                const top =
                    rect.bottom + menuHeight > window.innerHeight
                        ? Math.max(8, rect.top - menuHeight)
                        : rect.bottom;

                setPosition({ top, left });
            }
        }

        setOpen((current) => !current);
    }

    useEffect(() => {
        if (!open) return;

        function handlePointerDown(event: globalThis.MouseEvent) {
            const target = event.target as Node;

            if (buttonRef.current?.contains(target)) return;
            if (menuRef.current?.contains(target)) return;

            setOpen(false);
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setOpen(false);
        }

        function handleViewportChange() {
            setOpen(false);
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleViewportChange, true);
        window.addEventListener("resize", handleViewportChange);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("scroll", handleViewportChange, true);
            window.removeEventListener("resize", handleViewportChange);
        };
    }, [open]);

    const itemClass =
        "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800";

    return (
        <>
            <div className="flex justify-end">
                <button
                    ref={buttonRef}
                    type="button"
                    aria-label={`Actions for report ${report.id}`}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={toggleMenu}
                    className={actionIconButtonClass}
                >
                    <MoreVertical size={17} />
                </button>
            </div>

            {open && typeof document !== "undefined"
                ? createPortal(
                    <div
                        ref={menuRef}
                        role="menu"
                        aria-label={`Actions for report ${report.id}`}
                        style={position}
                        className="fixed z-[100] w-52 rounded-xl border border-gray-300 bg-white p-2 shadow-xl dark:border-gray-600 dark:bg-gray-900"
                    >
                        <div className="space-y-1">
                            {title === "User Report" ? (
                                <>
                                    {reporter && (
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setOpen(false);
                                                onViewUser(reporter);
                                            }}
                                            className={itemClass}
                                        >
                                            <UserRound size={16} />
                                            View reporter
                                        </button>
                                    )}

                                    {reporter && (
                                        <Link
                                            href={`/chat?user=${reporter.id}`}
                                            role="menuitem"
                                            onClick={() => setOpen(false)}
                                            className={itemClass}
                                        >
                                            <MessageCircle size={16} />
                                            Chat reporter
                                        </Link>
                                    )}

                                    {reportedUser && (
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setOpen(false);
                                                onViewUser(reportedUser);
                                            }}
                                            className={itemClass}
                                        >
                                            <UserRound size={16} />
                                            View reported user
                                        </button>
                                    )}

                                    {reportedUser && (
                                        <Link
                                            href={`/chat?user=${reportedUser.id}`}
                                            role="menuitem"
                                            onClick={() => setOpen(false)}
                                            className={itemClass}
                                        >
                                            <MessageCircle size={16} />
                                            Chat reported user
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <>
                                    {report.listingId && (
                                        <Link
                                            href={`/listings/${report.listingId}`}
                                            role="menuitem"
                                            onClick={() => setOpen(false)}
                                            className={itemClass}
                                        >
                                            <LayoutGrid size={16} />
                                            View listing
                                        </Link>
                                    )}

                                    {owner && (
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setOpen(false);
                                                onViewUser(owner);
                                            }}
                                            className={itemClass}
                                        >
                                            <UserRound size={16} />
                                            View owner
                                        </button>
                                    )}

                                    {owner && (
                                        <Link
                                            href={`/chat?user=${owner.id}`}
                                            role="menuitem"
                                            onClick={() => setOpen(false)}
                                            className={itemClass}
                                        >
                                            <MessageCircle size={16} />
                                            Chat owner
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>,
                    document.body,
                )
                : null}
        </>
    );
}

function ReportsPage({
                         title,
                         reports,
                         users,
                         onViewUser,
                     }: {
    title: "User Report" | "Listing Report";
    reports: ReportRow[];
    users: UserRow[];
    onViewUser: (user: UserRow) => void;
}) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(reports.length / rowsPerPage));
    const page = Math.min(currentPage, totalPages);
    const paginatedReports = reports.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage,
    );
    const firstRow =
        reports.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
    const lastRow = Math.min(page * rowsPerPage, reports.length);

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    {title}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                    {title === "User Report"
                        ? "Review reports submitted about users."
                        : "Review reports submitted about listings."}
                </p>
            </div>

            <section
                className={`mt-6 w-full min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-900 ${containerHoverClass}`}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1100px] text-left text-sm">
                        <thead className="bg-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:bg-gray-700 dark:text-white">
                        <tr>
                            <th className="px-6 py-4">Reported by</th>
                            <th className="px-4 py-4">
                                {title === "User Report"
                                    ? "Reported user"
                                    : "Reported listing"}
                            </th>
                            <th className="px-4 py-4">Reason</th>
                            <th className="px-4 py-4">Date</th>
                            <th className="px-6 py-4 text-right">
                                Action
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {paginatedReports.map((report) => (
                            <tr
                                key={report.id}
                                className="border-b border-gray-200 bg-white transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900"
                            >
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <Avatar
                                            src={report.reportedByAvatar}
                                            name={report.reportedBy}
                                            initials={getInitials(
                                                report.reportedBy,
                                            )}
                                            size="sm"
                                        />
                                        <span className="font-semibold text-slate-800 dark:text-white">
                                                {report.reportedBy}
                                            </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="mx-1 my-1 flex items-center gap-3 rounded-xl bg-red-100 px-3 py-2 dark:bg-red-950">
                                        {title === "User Report" ? (
                                            <Avatar
                                                src={report.targetAvatar}
                                                name={report.target}
                                                initials={getInitials(
                                                    report.target,
                                                )}
                                                size="sm"
                                            />
                                        ) : (
                                            <img
                                                src={report.targetAvatar}
                                                alt={report.target}
                                                className="h-9 w-9 shrink-0 rounded-lg object-cover"
                                            />
                                        )}
                                        <span className="font-medium text-slate-600 dark:text-gray-300">
                                                {report.target}
                                            </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                    {report.reason}
                                </td>
                                <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                    {report.date}
                                </td>
                                <td className="px-6 py-4">
                                    <ReportActionsMenu
                                        report={report}
                                        title={title}
                                        users={users}
                                        onViewUser={onViewUser}
                                    />
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {reports.length > 0 && (
                    <div className="flex flex-col gap-3 px-6 py-4 text-sm text-slate-500 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-4">
                            <span>Rows per page: {rowsPerPage}</span>
                            <span>
                                {firstRow}–{lastRow} of {reports.length}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Previous page"
                                onClick={() =>
                                    setCurrentPage(Math.max(1, page - 1))
                                }
                                disabled={page === 1}
                                className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                type="button"
                                aria-label="Next page"
                                onClick={() =>
                                    setCurrentPage(
                                        Math.min(totalPages, page + 1),
                                    )
                                }
                                disabled={page === totalPages}
                                className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {reports.length === 0 && (
                    <div className="px-6 py-12 text-center">
                        <Flag size={32} className="mx-auto text-gray-400" />
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-gray-300">
                            No reports found.
                        </p>
                    </div>
                )}
            </section>
        </main>
    );
}

function ListingFormModal({
                              mode,
                              listing,
                              onClose,
                              onSave,
                          }: {
    mode: "add" | "edit";
    listing?: DashboardListing;
    onClose: () => void;
    onSave: (listing: DashboardListing) => void;
}) {
    const [form, setForm] = useState<ListingFormState>(() =>
        getListingForm(listing),
    );
    const [error, setError] = useState("");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    function updateFormField<K extends keyof ListingFormState>(
        field: K,
        value: ListingFormState[K],
    ) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function toggleAmenity(amenity: string) {
        setForm((current) => ({
            ...current,
            amenities: current.amenities.includes(amenity)
                ? current.amenities.filter((item) => item !== amenity)
                : [...current.amenities, amenity],
        }));
    }

    async function handleMainImageChange(
        event: ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (file.type && !file.type.startsWith("image/")) {
            setError("Please choose an image file for the main image.");
            return;
        }

        try {
            const image = await readImageFile(file);
            updateFormField("image", image);
            setError("");
        } catch {
            setError("The image could not be read. Please try another one.");
        }
    }

    async function handleAdditionalImagesChange(
        event: ChangeEvent<HTMLInputElement>,
    ) {
        const files = Array.from(event.target.files ?? []);
        event.target.value = "";

        if (files.length === 0) return;

        if (
            files.some(
                (file) => file.type && !file.type.startsWith("image/"),
            )
        ) {
            setError("Only image files are accepted for other images.");
            return;
        }

        try {
            const images = await Promise.all(
                files.map((file) => readImageFile(file)),
            );

            setForm((current) => ({
                ...current,
                images: [...current.images, ...images],
            }));
            setError("");
        } catch {
            setError("One of the images could not be read.");
        }
    }

    function removeAdditionalImage(indexToRemove: number) {
        setForm((current) => ({
            ...current,
            images: current.images.filter(
                (_, index) => index !== indexToRemove,
            ),
        }));
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const title = form.title.trim();
        const location = form.location.trim();
        const priceAmount = getPriceAmount(form.price);
        const image = form.image.trim();

        if (!title || !location || !priceAmount) {
            setError("Please complete the title, location and price.");
            return;
        }

        if (!image) {
            setError("Please add a main image for your listing.");
            return;
        }

        onSave({
            id: listing?.id ?? Date.now(),
            title,
            category: form.category,
            location,
            details:
                form.details.trim() || "No additional details provided",
            price: formatPrice(priceAmount),
            pricePeriod: form.pricePeriod,
            availability: form.availability,
            gender: form.gender,
            amenities: [...form.amenities],
            image,
            images: [...form.images],
            ownerName: listing?.ownerName ?? "Admin",
        });
    }

    if (!mounted || typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[100000] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
            style={{ zIndex: 100000 }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="listing-form-title"
                className="relative my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <div className="flex items-center justify-between gap-4">
                    <h2
                        id="listing-form-title"
                        className="text-lg font-bold text-slate-800 dark:text-white"
                    >
                        {mode === "add" ? "Add new listing" : "Edit listing"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close listing form"
                        className="cursor-pointer rounded-full p-2 text-slate-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                    {error && (
                        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                            {error}
                        </p>
                    )}

                    <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                        Listing title
                        <input
                            value={form.title}
                            onChange={(event) =>
                                updateFormField(
                                    "title",
                                    event.target.value,
                                )
                            }
                            placeholder="e.g. Peaceful House in East Legon"
                            className={`mt-1.5 ${listingInputClass}`}
                        />
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Category
                            <select
                                value={form.category}
                                onChange={(event) =>
                                    updateFormField(
                                        "category",
                                        event.target
                                            .value as ListingCategory,
                                    )
                                }
                                className={`mt-1.5 ${listingInputClass}`}
                            >
                                <option value="Houses">Houses</option>
                                <option value="Hostels">Hostels</option>
                            </select>
                        </label>

                        <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Gender preference
                            <select
                                value={form.gender}
                                onChange={(event) =>
                                    updateFormField(
                                        "gender",
                                        event.target
                                            .value as GenderPreference,
                                    )
                                }
                                className={`mt-1.5 ${listingInputClass}`}
                            >
                                <option value="Male only">Male only</option>
                                <option value="Female only">
                                    Female only
                                </option>
                                <option value="Male & Female">
                                    Male & Female
                                </option>
                            </select>
                        </label>
                    </div>

                    <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                        Location
                        <input
                            value={form.location}
                            onChange={(event) =>
                                updateFormField(
                                    "location",
                                    event.target.value,
                                )
                            }
                            placeholder="e.g. East Legon, Accra"
                            className={`mt-1.5 ${listingInputClass}`}
                        />
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Price
                            <input
                                value={form.price}
                                onChange={(event) =>
                                    updateFormField(
                                        "price",
                                        formatAmount(event.target.value),
                                    )
                                }
                                placeholder="850"
                                inputMode="decimal"
                                className={`mt-1.5 ${listingInputClass}`}
                            />
                        </label>

                        <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Period
                            <select
                                value={form.pricePeriod}
                                onChange={(event) =>
                                    updateFormField(
                                        "pricePeriod",
                                        event.target.value,
                                    )
                                }
                                className={`mt-1.5 ${listingInputClass}`}
                            >
                                <option value="per day">per day</option>
                                <option value="per week">per week</option>
                                <option value="per month">per month</option>
                                <option value="per year">per year</option>
                                <option value="per academic year">
                                    per academic year
                                </option>
                            </select>
                        </label>
                    </div>

                    <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                        Availability
                        <select
                            value={form.availability}
                            onChange={(event) =>
                                updateFormField(
                                    "availability",
                                    event.target
                                        .value as ListingAvailability,
                                )
                            }
                            className={`mt-1.5 ${listingInputClass}`}
                        >
                            <option value="Available now">
                                Available now
                            </option>
                            <option value="Fully booked">
                                Fully booked
                            </option>
                        </select>
                    </label>

                    <label className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                        Details
                        <textarea
                            value={form.details}
                            onChange={(event) =>
                                updateFormField(
                                    "details",
                                    event.target.value,
                                )
                            }
                            placeholder="e.g. 2 bedrooms · 2 beds · 2 baths"
                            rows={3}
                            className={`mt-1.5 ${listingInputClass}`}
                        />
                    </label>

                    <fieldset>
                        <legend className="text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Amenities
                        </legend>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            {amenityOptions.map((amenity) => {
                                const isSelected =
                                    form.amenities.includes(amenity);

                                return (
                                    <label
                                        key={amenity}
                                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                            isSelected
                                                ? "border-gray-900 bg-gray-100 dark:border-white dark:bg-gray-800"
                                                : "border-gray-300 dark:border-gray-700"
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() =>
                                                toggleAmenity(amenity)
                                            }
                                            className="h-4 w-4 shrink-0 accent-gray-900"
                                        />
                                        <span>{amenity}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div>
                        <p className="text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Main image
                        </p>
                        {form.image && (
                            <img
                                src={form.image}
                                alt="Main listing preview"
                                className="mt-2 block h-32 w-32 rounded-xl object-cover object-center"
                            />
                        )}
                        <label
                            htmlFor="dashboard-main-image-upload"
                            className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-3 py-2.5 text-sm font-semibold transition hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                        >
                            <Upload size={17} />
                            {form.image
                                ? "Change main image"
                                : "Upload main image"}
                        </label>
                        <input
                            id="dashboard-main-image-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleMainImageChange}
                            className="hidden"
                        />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-slate-700 dark:text-gray-200">
                            Other images
                        </p>

                        {form.images.length > 0 && (
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                {form.images.map((image, index) => (
                                    <div
                                        key={`${index}-${image.length}`}
                                        className="relative w-full overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700"
                                        style={{ aspectRatio: "1 / 1" }}
                                    >
                                        <img
                                            src={image}
                                            alt={`Additional listing ${index + 1}`}
                                            className="absolute inset-0 block h-full w-full object-cover object-center"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeAdditionalImage(index)
                                            }
                                            aria-label={`Remove image ${index + 1}`}
                                            className="absolute right-1 top-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <label
                            htmlFor="dashboard-additional-images-upload"
                            className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-3 py-2.5 text-sm font-semibold transition hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                        >
                            <Upload size={17} />
                            Add other images
                        </label>
                        <input
                            id="dashboard-additional-images-upload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleAdditionalImagesChange}
                            className="hidden"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            Cancel
                        </button>
                        <button type="submit" className={addButtonClass}>
                            {mode === "add"
                                ? "Publish listing"
                                : "Save changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}

function DeleteListingModal({
                                listing,
                                onClose,
                                onConfirm,
                            }: {
    listing: DashboardListing;
    onClose: () => void;
    onConfirm: () => void;
}) {
    if (typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 p-4"
            style={{ zIndex: 100000 }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-listing-title"
                className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <h2
                    id="delete-listing-title"
                    className="text-lg font-bold text-slate-800 dark:text-white"
                >
                    Delete listing
                </h2>
                <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                    This will permanently remove {listing.title}. This action
                    cannot be undone.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        Delete listing
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}

function DashboardListingCard({
                                  listing,
                                  onEdit,
                                  onMarkAvailable,
                                  onDelete,
                              }: {
    listing: DashboardListing;
    onEdit: (listing: DashboardListing) => void;
    onMarkAvailable: (listing: DashboardListing) => void;
    onDelete: (listing: DashboardListing) => void;
}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState<{
        top: number;
        left: number;
    } | null>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const isAvailable = listing.availability === "Available now";

    function closeMenu() {
        setIsMenuOpen(false);
        setMenuPosition(null);
    }

    useEffect(() => {
        if (!isMenuOpen) return;

        function handleOutsideClick(event: globalThis.MouseEvent) {
            const target = event.target as Node;

            if (
                menuButtonRef.current?.contains(target) ||
                menuRef.current?.contains(target)
            ) {
                return;
            }

            closeMenu();
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                closeMenu();
            }
        }

        function handleViewportChange() {
            closeMenu();
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        window.addEventListener("resize", handleViewportChange);
        window.addEventListener("scroll", handleViewportChange, true);

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick,
            );
            document.removeEventListener("keydown", handleEscape);
            window.removeEventListener("resize", handleViewportChange);
            window.removeEventListener(
                "scroll",
                handleViewportChange,
                true,
            );
        };
    }, [isMenuOpen]);

    function toggleMenu() {
        if (isMenuOpen) {
            closeMenu();
            return;
        }

        const button = menuButtonRef.current;

        if (!button) return;

        const rect = button.getBoundingClientRect();
        const menuWidth = 224;
        const menuHeight = 176;
        const viewportMargin = 8;

        const left = Math.max(
            viewportMargin,
            Math.min(
                rect.right - menuWidth,
                window.innerWidth - menuWidth - viewportMargin,
            ),
        );

        const belowTop = rect.bottom;
        const aboveTop = rect.top - menuHeight;
        const fitsBelow =
            belowTop + menuHeight <=
            window.innerHeight - viewportMargin;
        const fitsAbove = aboveTop >= viewportMargin;
        const maxTop = Math.max(
            viewportMargin,
            window.innerHeight - menuHeight - viewportMargin,
        );

        const top = fitsBelow
            ? belowTop
            : fitsAbove
                ? aboveTop
                : Math.min(
                    Math.max(belowTop, viewportMargin),
                    maxTop,
                );

        setMenuPosition({ top, left });
        setIsMenuOpen(true);
    }

    const menuItemClass =
        "flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800";

    return (
        <article className="relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-900">
            <Link
                href={`/properties/${listing.id}`}
                aria-label={`View ${listing.title}`}
                className="relative block w-full shrink-0 overflow-hidden rounded-t-2xl bg-gray-200 dark:bg-gray-700"
                style={{ aspectRatio: "3 / 2" }}
            >
                <img
                    src={listing.image || fallbackListingImage}
                    alt={listing.title}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                {listing.images.length > 0 && (
                    <span className="absolute bottom-2 right-2 z-10 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-white">
                        +{listing.images.length} more
                    </span>
                )}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col p-3">
                <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            {listing.category}
                        </p>
                        <h3 className="mt-1 truncate text-lg font-bold">
                            {listing.title}
                        </h3>
                    </div>

                    <span
                        className="inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold"
                        style={{
                            backgroundColor: isAvailable
                                ? "#dcfce7"
                                : "#fee2e2",
                            color: isAvailable ? "#15803d" : "#b91c1c",
                        }}
                    >
                        {listing.availability}
                    </span>
                </div>

                <p className="mt-1 flex items-center gap-1 truncate text-sm text-gray-500 dark:text-gray-400">
                    <MapPin size={13} className="shrink-0" />
                    {listing.location}
                </p>

                <p className="mt-2 truncate text-sm text-gray-500 dark:text-gray-400">
                    {listing.details}
                </p>

                <p className="mt-1 flex items-center gap-1 truncate text-sm text-gray-500 dark:text-gray-400">
                    <UserRound size={13} className="shrink-0" />
                    {listing.gender}
                </p>

                <p className="mt-1 flex items-center gap-1 truncate text-sm font-medium text-gray-600 dark:text-gray-300">
                    <UserCheck size={13} className="shrink-0" />
                    Posted by {listing.ownerName}
                </p>

                {listing.amenities.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                        {listing.amenities.slice(0, 2).map((amenity) => (
                            <span
                                key={amenity}
                                className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                            >
                                {amenity}
                            </span>
                        ))}
                        {listing.amenities.length > 2 && (
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                +{listing.amenities.length - 2}
                            </span>
                        )}
                    </div>
                )}

                <div className="mt-auto flex min-w-0 items-center justify-between gap-2 pt-3">
                    <p className="min-w-0 text-base">
                        <span className="font-bold">
                            {formatPrice(listing.price)}
                        </span>{" "}
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {listing.pricePeriod}
                        </span>
                    </p>

                    <div className="relative shrink-0">
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={toggleMenu}
                            aria-label="Listing actions"
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <MoreHorizontal size={18} />
                        </button>

                        {isMenuOpen &&
                        menuPosition &&
                        typeof document !== "undefined"
                            ? createPortal(
                                <div
                                    ref={menuRef}
                                    role="menu"
                                    className="fixed z-[9999] w-56 rounded-xl border border-gray-200 bg-white p-1 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                                    style={{
                                        top: menuPosition.top,
                                        left: menuPosition.left,
                                    }}
                                >
                                    <Link
                                        href={`/properties/${listing.id}`}
                                        role="menuitem"
                                        onClick={closeMenu}
                                        className={menuItemClass}
                                    >
                                        <LayoutGrid
                                            size={15}
                                            className="shrink-0"
                                        />
                                        View listing
                                    </Link>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onEdit(listing);
                                        }}
                                        className={menuItemClass}
                                    >
                                        <Pencil
                                            size={15}
                                            className="shrink-0"
                                        />
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onMarkAvailable(listing);
                                        }}
                                        className={menuItemClass}
                                    >
                                        <Clock
                                            size={15}
                                            className="shrink-0"
                                        />
                                        Mark available
                                    </button>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onDelete(listing);
                                        }}
                                        className={`${menuItemClass} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950`}
                                    >
                                        <Trash2
                                            size={15}
                                            className="shrink-0"
                                        />
                                        Delete
                                    </button>
                                </div>,
                                document.body,
                            )
                            : null}
                    </div>
                </div>
            </div>
        </article>
    );
}

function DashboardListingsPage({
                                   initialListings,
                               }: {
    initialListings: DashboardListing[];
}) {
    const [listings, setListings] = useState<DashboardListing[]>(
        initialListings,
    );
    const [modalType, setModalType] = useState<ListingModalType>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [categoryFilter, setCategoryFilter] = useState("");
    const [availabilityFilter, setAvailabilityFilter] = useState("");
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    const editingListing = listings.find(
        (listing) => listing.id === editingId,
    );

    const filteredListings = listings.filter((listing) => {
        const matchesCategory =
            !categoryFilter || listing.category === categoryFilter;

        const matchesAvailability =
            !availabilityFilter ||
            listing.availability === availabilityFilter;

        return matchesCategory && matchesAvailability;
    });

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => {
            setToast(null);
        }, 3000);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    function closeModal() {
        setModalType(null);
        setEditingId(null);
    }

    function openAddModal() {
        setEditingId(null);
        setModalType("add");
    }

    function openEditModal(listing: DashboardListing) {
        setEditingId(listing.id);
        setModalType("edit");
    }

    function openDeleteModal(listing: DashboardListing) {
        setEditingId(listing.id);
        setModalType("delete");
    }

    function handleSaveListing(savedListing: DashboardListing) {
        if (modalType === "edit") {
            setListings((current) =>
                current.map((listing) =>
                    listing.id === savedListing.id
                        ? savedListing
                        : listing,
                ),
            );
            setToast({
                type: "success",
                message: "Listing updated successfully.",
            });
        } else {
            setListings((current) => [savedListing, ...current]);
            setToast({
                type: "success",
                message: "Listing added successfully.",
            });
        }

        closeModal();
    }

    function handleDeleteListing() {
        if (editingId === null) return;

        const listingToDelete = listings.find(
            (listing) => listing.id === editingId,
        );

        setListings((current) =>
            current.filter((listing) => listing.id !== editingId),
        );
        closeModal();
        setToast({
            type: "success",
            message: `${
                listingToDelete?.title ?? "Listing"
            } was deleted.`,
        });
    }

    function handleMarkAvailable(listing: DashboardListing) {
        setListings((current) =>
            current.map((item) =>
                item.id === listing.id
                    ? { ...item, availability: "Available now" }
                    : item,
            ),
        );
        setToast({
            type: "success",
            message: `${listing.title} is now available.`,
        });
    }

    function clearListingFilters() {
        setCategoryFilter("");
        setAvailabilityFilter("");
    }

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {modalType === "add" && (
                <ListingFormModal
                    mode="add"
                    onClose={closeModal}
                    onSave={handleSaveListing}
                />
            )}

            {modalType === "edit" && editingListing && (
                <ListingFormModal
                    mode="edit"
                    listing={editingListing}
                    onClose={closeModal}
                    onSave={handleSaveListing}
                />
            )}

            {modalType === "delete" && editingListing && (
                <DeleteListingModal
                    listing={editingListing}
                    onClose={closeModal}
                    onConfirm={handleDeleteListing}
                />
            )}

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                        Listings
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                        Add, edit and manage listings.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 text-sm font-bold text-gray-900 shadow-md transition hover:bg-yellow-500 hover:shadow-lg"
                >
                    <Plus size={18} />
                    Add New Listing
                </button>
            </div>

            <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-md dark:border-gray-600 dark:bg-gray-900">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                    Filters
                </h2>

                <div className="mt-4 flex flex-nowrap gap-5 overflow-x-auto">
                    <div className="min-w-[260px] flex-1">
                        <FilterSelect
                            value={categoryFilter}
                            onChange={setCategoryFilter}
                            placeholder="Select Category"
                            options={["Houses", "Hostels"]}
                        />
                    </div>

                    <div className="min-w-[260px] flex-1">
                        <FilterSelect
                            value={availabilityFilter}
                            onChange={setAvailabilityFilter}
                            placeholder="Select Availability"
                            options={["Available now", "Fully booked"]}
                        />
                    </div>
                </div>
            </section>

            {filteredListings.length > 0 ? (
                <div
                    className="grid w-full min-w-0 grid-cols-3 items-stretch gap-4"
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(3, minmax(0, 1fr))",
                        width: "100%",
                    }}
                >
                    {filteredListings.map((listing) => (
                        <DashboardListingCard
                            key={listing.id}
                            listing={listing}
                            onEdit={openEditModal}
                            onMarkAvailable={handleMarkAvailable}
                            onDelete={openDeleteModal}
                        />
                    ))}
                </div>
            ) : (
                <div className="my-6 rounded-2xl border border-dashed border-gray-300 p-6 text-center dark:border-gray-700">
                    <p className="text-sm font-medium text-slate-600 dark:text-gray-300">
                        {listings.length === 0
                            ? "No listings found."
                            : "No listings match these filters."}
                    </p>

                    {listings.length === 0 ? (
                        <button
                            type="button"
                            onClick={openAddModal}
                            className={`${addButtonClass} mt-4`}
                        >
                            <Plus size={17} />
                            Add your first listing
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={clearListingFilters}
                            className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            )}
        </main>
    );
}

function VerificationDetailsModal({
                                      user,
                                      onClose,
                                      onApprove,
                                      onReject,
                                      onUnverify,
                                  }: {
    user: UserRow;
    onClose: () => void;
    onApprove: (user: UserRow) => void;
    onReject: (user: UserRow) => void;
    onUnverify: (user: UserRow) => void;
}) {
    const [imageFailed, setImageFailed] = useState(false);
    const status = user.verificationStatus ?? "none";

    if (typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            style={{ zIndex: 9999 }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="verification-details-title"
                className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close verification details"
                    className="absolute right-5 top-5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-slate-500 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    <X size={18} />
                </button>

                <h2
                    id="verification-details-title"
                    className="pr-12 text-lg font-bold text-slate-800 dark:text-white"
                >
                    Identity verification
                </h2>

                <div className="mt-3 flex items-center gap-3">
                    <Avatar
                        src={user.avatar}
                        name={user.name}
                        initials={user.initials}
                        size="sm"
                        isAdmin={user.role === "Admin"}
                    />
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-white">
                            {user.name}
                        </p>
                        <p className="truncate text-sm text-slate-500 dark:text-gray-400">
                            {user.email}
                        </p>
                    </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                    {user.idImage && !imageFailed ? (
                        <img
                            src={user.idImage}
                            alt={`${user.name}'s ${user.idType ?? "ID"}`}
                            className="h-36 w-full object-contain"
                            onError={() => setImageFailed(true)}
                        />
                    ) : (
                        <div className="flex h-36 items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-gray-400">
                            No ID picture is available for preview.
                        </div>
                    )}
                </div>

                <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-gray-200 px-3 py-2.5 dark:border-gray-700">
                        <dt className="text-xs text-slate-500 dark:text-gray-400">
                            ID type
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-slate-800 dark:text-white">
                            {user.idType || "Not provided"}
                        </dd>
                    </div>

                    <div className="rounded-xl border border-gray-200 px-3 py-2.5 dark:border-gray-700">
                        <dt className="text-xs text-slate-500 dark:text-gray-400">
                            Submitted
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-slate-800 dark:text-white">
                            {user.submittedAt || "Not provided"}
                        </dd>
                    </div>
                </dl>

                {status === "rejected" && user.rejectionReason && (
                    <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                        <p className="font-semibold">Rejection reason</p>
                        <p className="mt-1">{user.rejectionReason}</p>
                    </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 cursor-pointer rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                    >
                        Close
                    </button>

                    {status === "pending" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onReject(user)}
                                className="h-10 cursor-pointer rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Reject
                            </button>
                            <button
                                type="button"
                                onClick={() => onApprove(user)}
                                className="h-10 cursor-pointer rounded-xl border border-green-600 bg-green-100 px-4 text-sm font-semibold text-black transition hover:border-green-700 hover:bg-green-200 dark:border-green-500 dark:bg-green-100 dark:text-black dark:hover:border-green-400 dark:hover:bg-green-200"
                            >
                                Approve
                            </button>
                        </>
                    )}

                    {status === "verified" && (
                        <button
                            type="button"
                            onClick={() => onUnverify(user)}
                            className="h-10 cursor-pointer rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-950"
                        >
                            Make not verified
                        </button>
                    )}

                    {status === "rejected" && (
                        <button
                            type="button"
                            onClick={() => onApprove(user)}
                            className="h-10 cursor-pointer rounded-xl border border-green-600 bg-green-100 px-4 text-sm font-semibold text-black transition hover:border-green-700 hover:bg-green-200 dark:border-green-500 dark:bg-green-100 dark:text-black dark:hover:border-green-400 dark:hover:bg-green-200"
                        >
                            Make verified
                        </button>
                    )}
                </div>
            </div>
        </div>,
        document.body,
    );
}

function RejectVerificationModal({
                                     user,
                                     onClose,
                                     onConfirm,
                                 }: {
    user: UserRow;
    onClose: () => void;
    onConfirm: (reason: string) => void;
}) {
    const [reason, setReason] = useState("");

    if (typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="reject-verification-title"
                className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <div className="flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                        <X size={22} />
                    </span>
                    <h2
                        id="reject-verification-title"
                        className="mt-4 text-xl font-bold text-slate-800 dark:text-white"
                    >
                        Reject verification?
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-gray-400">
                        Tell {user.name} why the ID was rejected.
                    </p>
                </div>

                <div className="mt-5">
                    <label
                        htmlFor="rejection-reason"
                        className="mb-2 block text-sm font-medium text-slate-700 dark:text-gray-200"
                    >
                        Rejection reason
                    </label>
                    <textarea
                        id="rejection-reason"
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="For example: The ID picture is blurred."
                        autoFocus
                        rows={4}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-red-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400"
                    />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-11 cursor-pointer rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={!reason.trim()}
                        onClick={() => {
                            if (reason.trim()) {
                                onConfirm(reason.trim());
                            }
                        }}
                        className="h-11 cursor-pointer rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Reject
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}

function BookingPersonInfo({
                               label,
                               name,
                               image,
                               verified,
                           }: {
    label: string;
    name: string;
    image: string;
    verified: boolean;
}) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <img
                src={image}
                alt={name}
                className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {label}
                </p>
                <p className="truncate text-xs font-semibold sm:text-sm">
                    {name}
                </p>
                {verified ? (
                    <p className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                        <BadgeCheck size={12} />
                        Verified
                    </p>
                ) : (
                    <p className="truncate text-xs font-medium text-red-600 dark:text-red-400">
                        Not verified
                    </p>
                )}
            </div>
        </div>
    );
}

function AdminBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>(initialBookings);
    const [filter, setFilter] = useState<BookingStatus | "all">("all");
    const [dialog, setDialog] = useState<BookingDialog>(null);
    const [menuOpen, setMenuOpen] = useState<number | null>(null);
    const [text, setText] = useState("");
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    useEffect(() => {
        setBookings(loadBookings());
    }, []);

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => {
            setToast(null);
        }, 3000);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    useEffect(() => {
        if (menuOpen === null) return;

        function handleClick(event: Event) {
            const target = event.target as HTMLElement | null;
            if (target?.closest("[data-booking-actions-menu]")) return;
            setMenuOpen(null);
        }

        window.addEventListener("click", handleClick);
        return () => window.removeEventListener("click", handleClick);
    }, [menuOpen]);

    const active = bookings.find((booking) => booking.id === dialog?.id);
    const visible = bookings.filter(
        (booking) => filter === "all" || booking.status === filter,
    );

    function persistBookings(nextBookings: Booking[]) {
        try {
            localStorage.setItem(
                BOOKINGS_STORAGE_KEY,
                JSON.stringify(nextBookings),
            );
            return true;
        } catch {
            setToast({
                type: "error",
                message: "Could not save this demo chat in this browser.",
            });
            return false;
        }
    }

    function continueToMessages(event: ReactMouseEvent<HTMLAnchorElement>) {
        if (!persistBookings(bookings)) {
            event.preventDefault();
        }
    }

    function open(
        kind: NonNullable<BookingDialog>["kind"],
        id: number,
        noteMode?: "add" | "edit" | "reply",
    ) {
        const booking = bookings.find((item) => item.id === id);
        setText(
            kind === "note" && noteMode === "edit"
                ? (booking?.note ?? "")
                : "",
        );
        setMenuOpen(null);
        setDialog({ kind, id, noteMode });
    }

    function update(id: number, changes: Partial<Booking>) {
        setBookings((current) =>
            current.map((booking) =>
                booking.id === id ? { ...booking, ...changes } : booking,
            ),
        );
    }

    function finish(message: string) {
        setDialog(null);
        setToast({ type: "success", message });
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!dialog || !active) return;

        if (dialog.kind === "edit") {
            const data = new FormData(event.currentTarget);
            update(active.id, {
                date: String(data.get("date")),
                time: String(data.get("time")),
                type: String(data.get("type")) as TourType,
                status: "pending",
            });
            finish("Booking updated and sent for review.");
        } else if (dialog.kind === "delete") {
            setBookings((current) =>
                current.filter((booking) => booking.id !== active.id),
            );
            finish("Booking deleted.");
        } else if (dialog.kind === "reject") {
            const reason = text.trim();
            update(active.id, {
                status: "rejected",
                note: reason ? reason : active.note,
                noteFrom: reason ? "admin" : (active.noteFrom ?? null),
            });
            finish("Booking rejected.");
        } else if (dialog.kind === "changes") {
            if (!text.trim()) {
                setToast({
                    type: "error",
                    message: "Please say what should change.",
                });
                return;
            }
            update(active.id, {
                status: "changes",
                note: text.trim(),
                noteFrom: "admin",
            });
            finish("Your change request was sent.");
        } else if (dialog.kind === "note") {
            if (!text.trim()) {
                setToast({
                    type: "error",
                    message: "Please write a note.",
                });
                return;
            }
            update(active.id, { note: text.trim(), noteFrom: "admin" });
            finish(
                dialog.noteMode === "reply"
                    ? "Your reply was sent."
                    : dialog.noteMode === "edit"
                        ? "Your note was updated."
                        : "Your note was added.",
            );
        }
    }

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    Bookings
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                    Review and manage booking requests.
                </p>
            </div>

            <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-md dark:border-gray-600 dark:bg-gray-900">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                    Filters
                </h2>

                <div className="mt-4 flex flex-nowrap gap-5 overflow-x-auto">
                    <div className="min-w-[260px] flex-1">
                        <FilterSelect
                            value={
                                filter === "all"
                                    ? ""
                                    : bookingStatusStyles[filter].label
                            }
                            onChange={(value) => {
                                if (!value) {
                                    setFilter("all");
                                    return;
                                }

                                const nextFilter =
                                    bookingStatusFilterValues[value];

                                if (nextFilter) {
                                    setFilter(nextFilter);
                                }
                            }}
                            placeholder="Select Status"
                            options={[
                                "Waiting for reply",
                                "Accepted",
                                "Changes requested",
                                "Rejected",
                            ]}
                        />
                    </div>
                </div>
            </section>

            {visible.length === 0 ? (
                <p className="py-16 text-center text-gray-500 dark:text-gray-400">
                    No bookings here.
                </p>
            ) : (
                <div
                    className="grid w-full min-w-0 grid-cols-3 items-stretch gap-4"
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(3, minmax(0, 1fr))",
                        width: "100%",
                    }}
                >
                    {visible.map((booking) => {
                        const TypeIcon =
                            booking.type === "Online" ? Video : MapPin;
                        const hasNote = booking.note.trim().length > 0;
                        const noteSender = bookingNoteSenderOf(booking);
                        const noteName = bookingNoteSenderName(booking);
                        const isNoteSender =
                            hasNote && noteSender === "admin";
                        const isNoteReceiver =
                            hasNote && noteSender !== "admin";
                        const statusMessage =
                            booking.status === "accepted"
                                ? "The advertiser accepted this booking."
                                : booking.status === "rejected"
                                    ? "The advertiser rejected this booking."
                                    : null;

                        return (
                            <article
                                key={booking.id}
                                className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-900 ${
                                    menuOpen === booking.id ? "z-40" : ""
                                }`}
                            >
                                <Link
                                    href={`/properties/${booking.id}`}
                                    aria-label={`View ${booking.property}`}
                                    className="relative block w-full shrink-0 overflow-hidden rounded-t-2xl bg-gray-200 dark:bg-gray-700"
                                    style={{ aspectRatio: "3 / 2" }}
                                >
                                    <img
                                        src={booking.image || fallbackRoomImage}
                                        alt={`Room at ${booking.property}`}
                                        className="absolute inset-0 h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                                        onError={(event) => {
                                            const image = event.currentTarget;
                                            image.onerror = null;
                                            image.src = fallbackRoomImage;
                                        }}
                                    />
                                    <span
                                        className="absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-md"
                                        style={
                                            bookingStatusBadgeStyles[
                                                booking.status
                                                ]
                                        }
                                    >
                                        {
                                            bookingStatusStyles[
                                                booking.status
                                                ].label
                                        }
                                    </span>
                                </Link>

                                <div className="flex min-w-0 flex-1 flex-col p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <h2 className="min-w-0 truncate text-lg font-bold">
                                            {booking.property}
                                        </h2>

                                        <div
                                            data-booking-actions-menu
                                            className="relative shrink-0"
                                        >
                                            <button
                                                type="button"
                                                aria-label="More actions"
                                                aria-expanded={
                                                    menuOpen === booking.id
                                                }
                                                onClick={() =>
                                                    setMenuOpen(
                                                        menuOpen === booking.id
                                                            ? null
                                                            : booking.id,
                                                    )
                                                }
                                                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-gray-300 p-2 transition hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
                                            >
                                                <MoreVertical
                                                    size={18}
                                                    className={`transition-transform duration-200 ${
                                                        menuOpen === booking.id
                                                            ? "rotate-90"
                                                            : ""
                                                    }`}
                                                />
                                            </button>

                                            <div
                                                className={`absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-2xl border border-gray-200 bg-white p-2 shadow-xl transition-all duration-200 dark:border-gray-700 dark:bg-gray-900 ${
                                                    menuOpen === booking.id
                                                        ? "visible scale-100 opacity-100"
                                                        : "invisible scale-95 opacity-0 pointer-events-none"
                                                }`}
                                            >
                                                {!hasNote && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            open(
                                                                "note",
                                                                booking.id,
                                                                "add",
                                                            )
                                                        }
                                                        className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-gray-800"
                                                    >
                                                        <Plus size={16} />
                                                        Add note
                                                    </button>
                                                )}

                                                {isNoteSender && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            open(
                                                                "note",
                                                                booking.id,
                                                                "edit",
                                                            )
                                                        }
                                                        className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-gray-800"
                                                    >
                                                        <Pencil size={16} />
                                                        Edit note
                                                    </button>
                                                )}

                                                {isNoteReceiver && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            open(
                                                                "note",
                                                                booking.id,
                                                                "reply",
                                                            )
                                                        }
                                                        className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-gray-800"
                                                    >
                                                        <Reply size={16} />
                                                        Reply to{" "}
                                                        {bookingFirstName(noteName)}
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    disabled={
                                                        booking.status ===
                                                        "accepted"
                                                    }
                                                    onClick={() => {
                                                        setMenuOpen(null);
                                                        update(booking.id, {
                                                            status: "accepted",
                                                        });
                                                        finish(
                                                            "Booking accepted.",
                                                        );
                                                    }}
                                                    className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium text-green-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:text-green-400 dark:hover:bg-gray-800"
                                                >
                                                    <Check size={16} />
                                                    Accept
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        open(
                                                            "changes",
                                                            booking.id,
                                                        )
                                                    }
                                                    className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-gray-800"
                                                >
                                                    <RefreshCcw size={16} />
                                                    Ask for changes
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        open(
                                                            "reject",
                                                            booking.id,
                                                        )
                                                    }
                                                    className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-800"
                                                >
                                                    <XCircle size={16} />
                                                    Reject
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        open(
                                                            "edit",
                                                            booking.id,
                                                        )
                                                    }
                                                    className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-gray-800"
                                                >
                                                    <Pencil size={16} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        open(
                                                            "delete",
                                                            booking.id,
                                                        )
                                                    }
                                                    className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-800"
                                                >
                                                    <Trash2 size={16} />
                                                    Delete
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        open(
                                                            "chat",
                                                            booking.id,
                                                        )
                                                    }
                                                    className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-gray-800"
                                                >
                                                    <MessageCircle size={16} />
                                                    Chat ({booking.chat.length})
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-gray-500 dark:text-gray-400">
                                        <MapPin
                                            size={15}
                                            className="shrink-0"
                                        />
                                        {booking.location}
                                    </p>

                                    <p className="mt-2 flex items-center justify-between gap-2 text-sm">
                                        <span className="min-w-0 truncate">
                                            <span className="font-bold">
                                                {booking.price}
                                            </span>{" "}
                                            {booking.pricePeriod}
                                        </span>
                                        <span className="flex shrink-0 items-center gap-1 font-semibold">
                                            <Star
                                                size={14}
                                                fill="currentColor"
                                                className="text-yellow-400"
                                            />
                                            {booking.rating} (
                                            {booking.reviews})
                                        </span>
                                    </p>

                                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4 text-xs dark:border-gray-700">
                                        <p className="flex items-center gap-1.5">
                                            <CalendarDays
                                                size={15}
                                                className="shrink-0 text-gray-500"
                                            />
                                            {bookingFormatDate(booking.date)}
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            <Clock
                                                size={15}
                                                className="shrink-0 text-gray-500"
                                            />
                                            {booking.time}
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            <TypeIcon
                                                size={15}
                                                className="shrink-0 text-gray-500"
                                            />
                                            {booking.type} tour
                                        </p>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 dark:border-gray-700">
                                        <BookingPersonInfo
                                            label="Posted by"
                                            name={booking.advertiser}
                                            image={booking.advertiserImage}
                                            verified={
                                                booking.advertiserVerified
                                            }
                                        />
                                        <BookingPersonInfo
                                            label="Booked by"
                                            name={booking.seeker}
                                            image={booking.seekerImage}
                                            verified={booking.seekerVerified}
                                        />
                                    </div>

                                    <div className="mt-auto pt-4">
                                        {hasNote ? (
                                            <p
                                                className={`rounded-xl p-3 text-sm ${
                                                    noteSender === "admin"
                                                        ? "bg-yellow-100 dark:bg-yellow-950"
                                                        : "bg-gray-100 dark:bg-gray-800"
                                                }`}
                                            >
                                                <span className="font-semibold">
                                                    {bookingFirstName(noteName)}:
                                                </span>{" "}
                                                {booking.note}
                                            </p>
                                        ) : statusMessage ? (
                                            <p
                                                className={`rounded-xl p-3 text-sm font-medium ${
                                                    booking.status === "accepted"
                                                        ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                }`}
                                            >
                                                {statusMessage}
                                            </p>
                                        ) : (
                                            <p className="rounded-xl bg-gray-100 p-3 text-sm italic text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                Pending for advertiser to respond
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {dialog &&
                active &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 p-4"
                        style={{ zIndex: 100000 }}
                        onClick={() => setDialog(null)}
                    >
                        <form
                            onSubmit={handleSubmit}
                            onClick={(event) => event.stopPropagation()}
                            className="flex max-h-[85vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-3xl bg-white p-6 text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-gray-100"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-lg font-bold">
                                    {
                                        {
                                            edit: "Edit booking",
                                            delete: "Delete this booking?",
                                            reject: "Reject this booking?",
                                            changes: "Ask for changes",
                                            note:
                                                dialog.noteMode === "edit"
                                                    ? "Edit your note"
                                                    : dialog.noteMode === "reply"
                                                        ? `Reply to ${bookingFirstName(bookingNoteSenderName(active))}`
                                                        : "Add a note",
                                            chat: "Booking chat",
                                        }[dialog.kind]
                                    }
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setDialog(null)}
                                    aria-label="Close"
                                    className="cursor-pointer"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="flex items-center gap-3 rounded-2xl border border-gray-200 p-2 dark:border-gray-700">
                                <img
                                    src={active.image || fallbackRoomImage}
                                    alt={`Room at ${active.property}`}
                                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                                    onError={(event) => {
                                        const image = event.currentTarget;
                                        image.onerror = null;
                                        image.src = fallbackRoomImage;
                                    }}
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">
                                        {active.property}
                                    </p>
                                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                        {active.location}
                                    </p>
                                </div>
                            </div>

                            {dialog.kind === "edit" && (
                                <>
                                    <input
                                        type="date"
                                        name="date"
                                        required
                                        min={new Date()
                                            .toISOString()
                                            .slice(0, 10)}
                                        defaultValue={active.date}
                                        aria-label="Tour date"
                                        className={bookingField}
                                    />
                                    <select
                                        name="time"
                                        defaultValue={active.time}
                                        aria-label="Tour time"
                                        className={bookingField}
                                    >
                                        {bookingTourTimes.map((time) => (
                                            <option key={time}>{time}</option>
                                        ))}
                                    </select>
                                    <select
                                        name="type"
                                        defaultValue={active.type}
                                        aria-label="Tour type"
                                        className={bookingField}
                                    >
                                        <option>In-person</option>
                                        <option>Online</option>
                                    </select>

                                    <button
                                        type="submit"
                                        className={bookingPrimary}
                                    >
                                        Save changes
                                    </button>
                                </>
                            )}

                            {dialog.kind === "delete" && (
                                <>
                                    <p className="text-sm">
                                        The tour of {active.property} will be
                                        removed. This can’t be undone.
                                    </p>
                                    <button
                                        type="submit"
                                        className="cursor-pointer rounded-full bg-red-600 py-2.5 text-sm font-semibold text-white"
                                    >
                                        Delete booking
                                    </button>
                                </>
                            )}

                            {(dialog.kind === "reject" ||
                                dialog.kind === "changes") && (
                                <>
                                    <textarea
                                        value={text}
                                        onChange={(event) =>
                                            setText(event.target.value)
                                        }
                                        rows={3}
                                        aria-label="Note"
                                        placeholder={
                                            dialog.kind === "reject"
                                                ? "Reason (optional)"
                                                : "For example: please pick an afternoon time"
                                        }
                                        className={bookingField}
                                    />
                                    <button
                                        type="submit"
                                        className={bookingPrimary}
                                    >
                                        {dialog.kind === "reject"
                                            ? "Reject booking"
                                            : "Send request"}
                                    </button>
                                </>
                            )}

                            {dialog.kind === "note" && (
                                <>
                                    <textarea
                                        value={text}
                                        onChange={(event) =>
                                            setText(event.target.value)
                                        }
                                        rows={3}
                                        aria-label="Note"
                                        placeholder={
                                            dialog.noteMode === "reply"
                                                ? `Reply to ${bookingFirstName(bookingNoteSenderName(active))}...`
                                                : "Write your note..."
                                        }
                                        className={bookingField}
                                    />
                                    <button
                                        type="submit"
                                        className={bookingPrimary}
                                    >
                                        {dialog.noteMode === "edit"
                                            ? "Save note"
                                            : dialog.noteMode === "reply"
                                                ? "Send reply"
                                                : "Add note"}
                                    </button>
                                </>
                            )}

                            {dialog.kind === "chat" && (
                                <div className="flex min-h-0 flex-1 flex-col gap-4">
                                    <div className="min-h-32 flex-1 space-y-3 overflow-y-auto">
                                        {active.chat.map((message, index) => {
                                            const isOwnMessage =
                                                message.from === "advertiser";

                                            return (
                                                <div
                                                    key={index}
                                                    className={`flex flex-col ${
                                                        isOwnMessage
                                                            ? "items-end"
                                                            : "items-start"
                                                    }`}
                                                >
                                                    <p
                                                        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                                                            isOwnMessage
                                                                ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                                                                : "bg-gray-100 dark:bg-gray-800"
                                                        }`}
                                                    >
                                                        {message.text}
                                                    </p>
                                                    <span className="text-[11px] text-gray-500">
                                                        {`${
                                                            message.from ===
                                                            "seeker"
                                                                ? active.seeker
                                                                : active.advertiser
                                                        } · `}
                                                        {message.time}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                        {active.chat.length === 0 && (
                                            <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                                No messages yet.
                                            </p>
                                        )}
                                    </div>

                                    <Link
                                        href={`/messages?booking=${active.id}`}
                                        onClick={continueToMessages}
                                        className="shrink-0 text-center text-sm font-semibold underline"
                                    >
                                        Open chat page
                                    </Link>
                                </div>
                            )}
                        </form>
                    </div>,
                    document.body,
                )}
        </main>
    );
}

export default function AdminDashboardPage() {
    const [users, setUsers] = useState<UserRow[]>(initialUsers);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState<ActivePage>("users");
    const [roleFilter, setRoleFilter] = useState("");
    const [verificationFilter, setVerificationFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [hoveredUserId, setHoveredUserId] = useState<number | null>(null);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [viewingUser, setViewingUser] = useState<UserRow | null>(null);
    const [editingUser, setEditingUser] = useState<UserRow | null>(null);
    const [deletingUser, setDeletingUser] = useState<UserRow | null>(null);
    const [verificationUser, setVerificationUser] =
        useState<UserRow | null>(null);
    const [rejectingUser, setRejectingUser] = useState<UserRow | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);
    const [notifications, setNotifications] = useState<NotificationItem[]>(
        initialNotifications,
    );

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead,
    ).length;

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesRole = !roleFilter || user.role === roleFilter;
            const matchesVerification =
                !verificationFilter ||
                (verificationFilter === "Verified"
                    ? user.verified
                    : !user.verified);
            const matchesStatus =
                !statusFilter || user.status === statusFilter;
            const matchesSearch =
                !query ||
                user.name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.phone.toLowerCase().includes(query);

            return (
                matchesRole &&
                matchesVerification &&
                matchesStatus &&
                matchesSearch
            );
        });
    }, [users, roleFilter, verificationFilter, statusFilter, search]);

    useEffect(() => {
        setCurrentPage(1);
    }, [roleFilter, verificationFilter, statusFilter, search]);

    useEffect(() => {
        if (!toast) return;

        const timeout = window.setTimeout(() => {
            setToast(null);
        }, 3000);

        return () => window.clearTimeout(timeout);
    }, [toast]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / rowsPerPage),
    );
    const page = Math.min(currentPage, totalPages);
    const paginatedUsers = filteredUsers.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage,
    );
    const firstRow =
        filteredUsers.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
    const lastRow = Math.min(page * rowsPerPage, filteredUsers.length);

    const allSelected =
        filteredUsers.length > 0 &&
        filteredUsers.every((user) => selectedIds.includes(user.id));

    function toggleSelected(id: number) {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((selectedId) => selectedId !== id)
                : [...current, id],
        );
    }

    function toggleAllSelected() {
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredUsers.map((user) => user.id));
        }
    }

    function toggleUserSuspension(id: number) {
        const userToUpdate = users.find((user) => user.id === id);

        if (!userToUpdate) return;

        const nextStatus: UserStatus =
            userToUpdate.status === "Active" ? "Inactive" : "Active";

        setUsers((currentUsers) =>
            currentUsers.map((user) =>
                user.id === id ? { ...user, status: nextStatus } : user,
            ),
        );

        setViewingUser((currentUser) =>
            currentUser?.id === id
                ? { ...currentUser, status: nextStatus }
                : currentUser,
        );

        setToast({
            type: "success",
            message:
                nextStatus === "Inactive"
                    ? `${userToUpdate.name} was suspended successfully.`
                    : `${userToUpdate.name} was unsuspended successfully.`,
        });
    }

    function handleAddUser(user: UserRow) {
        const nextUsers = [...users, user];
        setUsers(nextUsers);
        setCurrentPage(Math.ceil(nextUsers.length / rowsPerPage));
        setToast({
            type: "success",
            message: `${user.name} was added successfully.`,
        });
    }

    function handleUpdateUser(updatedUser: UserRow) {
        setUsers((currentUsers) =>
            currentUsers.map((user) =>
                user.id === updatedUser.id ? updatedUser : user,
            ),
        );
        setEditingUser(null);
        setViewingUser((currentUser) =>
            currentUser?.id === updatedUser.id ? updatedUser : currentUser,
        );
        setToast({
            type: "success",
            message: `${updatedUser.name} was updated successfully.`,
        });
    }

    function handleDeleteUser(user: UserRow) {
        setUsers((currentUsers) =>
            currentUsers.filter((item) => item.id !== user.id),
        );
        setSelectedIds((currentIds) =>
            currentIds.filter((id) => id !== user.id),
        );
        setDeletingUser(null);
        setViewingUser((currentUser) =>
            currentUser?.id === user.id ? null : currentUser,
        );
        setEditingUser((currentUser) =>
            currentUser?.id === user.id ? null : currentUser,
        );
        setVerificationUser((currentUser) =>
            currentUser?.id === user.id ? null : currentUser,
        );
        setRejectingUser((currentUser) =>
            currentUser?.id === user.id ? null : currentUser,
        );
        setToast({
            type: "success",
            message: `${user.name} was deleted successfully.`,
        });
    }

    function handleApproveVerification(user: UserRow) {
        setUsers((currentUsers) =>
            currentUsers.map((item) =>
                item.id === user.id
                    ? {
                        ...item,
                        verified: true,
                        verificationStatus: "verified",
                        rejectionReason: undefined,
                    }
                    : item,
            ),
        );
        setVerificationUser(null);
        setToast({
            type: "success",
            message: `${user.name}'s identity was verified successfully.`,
        });
    }

    function handleRejectVerification(reason: string) {
        if (!rejectingUser) return;

        setUsers((currentUsers) =>
            currentUsers.map((item) =>
                item.id === rejectingUser.id
                    ? {
                        ...item,
                        verified: false,
                        verificationStatus: "rejected",
                        rejectionReason: reason,
                    }
                    : item,
            ),
        );
        setRejectingUser(null);
        setVerificationUser(null);
        setToast({
            type: "success",
            message: `${rejectingUser.name}'s verification request was rejected.`,
        });
    }

    function handleUnverifyUser(user: UserRow) {
        setUsers((currentUsers) =>
            currentUsers.map((item) =>
                item.id === user.id
                    ? {
                        ...item,
                        verified: false,
                        verificationStatus: "none",
                        rejectionReason: undefined,
                    }
                    : item,
            ),
        );
        setVerificationUser(null);
        setToast({
            type: "success",
            message: `${user.name} is now not verified.`,
        });
    }

    function toggleNotifications() {
        setSidebarOpen(false);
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
            current.filter(
                (notification) => notification.id !== notificationId,
            ),
        );
    }

    function exportUsers() {
        const rows = [
            ["Name", "Email", "Phone", "Role", "Status", "Verification"],
            ...filteredUsers.map((user) => [
                user.name,
                user.email,
                user.phone,
                user.role,
                user.status,
                user.verified ? "Verified" : "Not Verified",
            ]),
        ];

        const csv = rows
            .map((row) => row.map((value) => `"${value}"`).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "users.csv";
        link.click();
        URL.revokeObjectURL(url);
    }

    function clearFilters() {
        setRoleFilter("");
        setVerificationFilter("");
        setStatusFilter("");
        setSearch("");
    }

    function navigateTo(page: ActivePage) {
        setActivePage(page);
        setSidebarOpen(false);
        setIsNotificationsOpen(false);
    }

    return (
        <div className="flex min-h-screen w-full bg-[#f5f6fa] font-sans text-slate-700 transition-colors dark:bg-gray-900 dark:text-gray-100">
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    className="fixed inset-0 z-40 bg-slate-900/30 dark:bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                activePage={activePage}
                onNavigate={navigateTo}
            />

            {isNotificationsOpen && (
                <NotificationsPanel
                    notifications={notifications}
                    onClose={() => setIsNotificationsOpen(false)}
                    onSelect={selectNotification}
                    onRemove={removeNotification}
                />
            )}

            {isAddUserOpen && (
                <UserFormModal
                    onClose={() => setIsAddUserOpen(false)}
                    onSave={handleAddUser}
                />
            )}

            {editingUser && (
                <UserFormModal
                    key={editingUser.id}
                    initialUser={editingUser}
                    onClose={() => setEditingUser(null)}
                    onSave={handleUpdateUser}
                />
            )}

            {viewingUser && (
                <ViewUserModal
                    user={viewingUser}
                    onClose={() => setViewingUser(null)}
                    onEdit={(user) => {
                        setViewingUser(null);
                        setEditingUser(user);
                    }}
                    onToggleSuspend={toggleUserSuspension}
                />
            )}

            {deletingUser && (
                <DeleteUserModal
                    user={deletingUser}
                    onClose={() => setDeletingUser(null)}
                    onConfirm={handleDeleteUser}
                />
            )}

            {verificationUser && (
                <VerificationDetailsModal
                    user={verificationUser}
                    onClose={() => setVerificationUser(null)}
                    onApprove={handleApproveVerification}
                    onReject={(user) => {
                        setVerificationUser(null);
                        setRejectingUser(user);
                    }}
                    onUnverify={handleUnverifyUser}
                />
            )}

            {rejectingUser && (
                <RejectVerificationModal
                    user={rejectingUser}
                    onClose={() => setRejectingUser(null)}
                    onConfirm={handleRejectVerification}
                />
            )}

            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            <div className="min-w-0 flex-1">
                <Topbar
                    onMenuClick={() => {
                        setSidebarOpen(true);
                        setIsNotificationsOpen(false);
                    }}
                    search={search}
                    onSearchChange={setSearch}
                    isNotificationsOpen={isNotificationsOpen}
                    unreadCount={unreadCount}
                    onToggleNotifications={toggleNotifications}
                />

                {activePage === "bookings" ? (
                    <AdminBookingsPage />
                ) : activePage === "listings" ? (
                    <DashboardListingsPage
                        initialListings={dashboardListings}
                    />
                ) : activePage === "verification" ? (
                    <VerificationPage
                        users={users}
                        onView={setVerificationUser}
                        onApprove={handleApproveVerification}
                        onReject={setRejectingUser}
                        onUnverify={handleUnverifyUser}
                        onDelete={setDeletingUser}
                    />
                ) : activePage === "userReport" ? (
                    <ReportsPage
                        title="User Report"
                        reports={initialUserReports}
                        users={users}
                        onViewUser={setViewingUser}
                    />
                ) : activePage === "listingReport" ? (
                    <ReportsPage
                        title="Listing Report"
                        reports={initialListingReports}
                        users={users}
                        onViewUser={setViewingUser}
                    />
                ) : (
                    <main className="w-full min-w-0 p-4 sm:p-6">
                        <section className="flex flex-nowrap gap-8 overflow-x-auto pb-2">
                            {stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="min-w-[260px] flex-1"
                                >
                                    <StatCard stat={stat} />
                                </div>
                            ))}
                        </section>

                        <section
                            id="users"
                            className={`mt-6 w-full min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-900 ${containerHoverClass}`}
                        >
                            <div className="p-6 pb-4">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                    Filters
                                </h2>
                            </div>

                            <div className="flex flex-nowrap gap-5 overflow-x-auto px-6 pb-6">
                                <div className="min-w-[260px] flex-1">
                                    <FilterSelect
                                        value={roleFilter}
                                        onChange={setRoleFilter}
                                        placeholder="Select Role"
                                        options={[
                                            "Admin",
                                            "Seeker",
                                            "Advertiser",
                                        ]}
                                    />
                                </div>
                                <div className="min-w-[260px] flex-1">
                                    <FilterSelect
                                        value={verificationFilter}
                                        onChange={setVerificationFilter}
                                        placeholder="Verification"
                                        options={["Verified", "Not Verified"]}
                                    />
                                </div>
                                <div className="min-w-[260px] flex-1">
                                    <FilterSelect
                                        value={statusFilter}
                                        onChange={setStatusFilter}
                                        placeholder="Select Status"
                                        options={["Active", "Inactive"]}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                                    <button
                                        type="button"
                                        onClick={exportUsers}
                                        className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-slate-600 shadow-sm transition hover:border-gray-400 hover:bg-gray-50 hover:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-800"
                                    >
                                        <Upload size={17} />
                                        Export
                                    </button>

                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        <input
                                            type="search"
                                            value={search}
                                            onChange={(event) =>
                                                setSearch(event.target.value)
                                            }
                                            placeholder="Search User"
                                            className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-gray-300 hover:shadow-md focus:border-yellow-500 focus:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-gray-500 sm:w-64"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsAddUserOpen(true)
                                            }
                                            className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-yellow-400 px-5 text-sm font-bold text-gray-900 shadow-md transition hover:bg-yellow-500 hover:shadow-lg sm:w-auto"
                                        >
                                            Add New User
                                        </button>
                                    </div>
                                </div>

                                <div className="w-full max-w-full overflow-x-auto">
                                    <table className="w-full min-w-[1150px] text-left text-base">
                                        <thead className="bg-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700 shadow-sm dark:bg-gray-700 dark:text-white">
                                        <tr>
                                            <th className="w-12 px-6 py-4">
                                                <input
                                                    type="checkbox"
                                                    aria-label="Select all users"
                                                    checked={allSelected}
                                                    onChange={
                                                        toggleAllSelected
                                                    }
                                                    className="h-4 w-4 accent-indigo-600"
                                                />
                                            </th>
                                            <th className="px-4 py-4">
                                                User
                                            </th>
                                            <th className="px-4 py-4">
                                                Email
                                            </th>
                                            <th className="px-4 py-4">
                                                Phone
                                            </th>
                                            <th className="px-4 py-4">
                                                Role
                                            </th>
                                            <th className="px-4 py-4">
                                                Status
                                            </th>
                                            <th className="px-4 py-4">
                                                Verification
                                            </th>
                                            <th className="px-6 py-4 text-right">
                                                Action
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {paginatedUsers.map((user) => {
                                            const RoleIcon =
                                                user.roleIcon;
                                            const isHovered =
                                                hoveredUserId === user.id;
                                            const isAdmin =
                                                user.role === "Admin";

                                            return (
                                                <tr
                                                    key={user.id}
                                                    onMouseEnter={() =>
                                                        setHoveredUserId(
                                                            user.id,
                                                        )
                                                    }
                                                    onMouseLeave={() =>
                                                        setHoveredUserId(
                                                            null,
                                                        )
                                                    }
                                                    className={`cursor-default border-b border-gray-200 transition-all duration-200 dark:border-gray-700 ${
                                                        isHovered
                                                            ? "translate-x-1 bg-gray-100 shadow-md dark:bg-gray-800"
                                                            : "bg-white dark:bg-gray-900"
                                                    }`}
                                                >
                                                    <td className="px-6 py-4">
                                                        <input
                                                            type="checkbox"
                                                            aria-label={`Select ${user.name}`}
                                                            checked={selectedIds.includes(
                                                                user.id,
                                                            )}
                                                            onChange={() =>
                                                                toggleSelected(
                                                                    user.id,
                                                                )
                                                            }
                                                            className="h-4 w-4 accent-indigo-600"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar
                                                                src={
                                                                    user.avatar
                                                                }
                                                                name={
                                                                    user.name
                                                                }
                                                                initials={
                                                                    user.initials
                                                                }
                                                                isAdmin={
                                                                    isAdmin
                                                                }
                                                            />
                                                            <div className="min-w-0">
                                                                <p className="font-semibold text-slate-800 dark:text-white">
                                                                    {
                                                                        user.name
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 font-medium text-slate-500 dark:text-gray-400">
                                                        {user.email ||
                                                            "Not provided"}
                                                    </td>
                                                    <td className="px-4 py-4 font-medium text-slate-500 dark:text-gray-400">
                                                        {user.phone ||
                                                            "Not provided"}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <RoleIcon
                                                                size={20}
                                                                className={
                                                                    user.roleClass
                                                                }
                                                            />
                                                            <span className="font-medium text-slate-700 dark:text-gray-200">
                                                                    {
                                                                        user.role
                                                                    }
                                                                </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                            <span
                                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[user.status]}`}
                                                            >
                                                                {user.status}
                                                            </span>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <VerificationBadge
                                                            status={
                                                                user.verificationStatus ??
                                                                "none"
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-end">
                                                            <UserActionsMenu
                                                                user={user}
                                                                onView={
                                                                    setViewingUser
                                                                }
                                                                onEdit={
                                                                    setEditingUser
                                                                }
                                                                onDelete={
                                                                    setDeletingUser
                                                                }
                                                                onToggleSuspend={
                                                                    toggleUserSuspension
                                                                }
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        </tbody>
                                    </table>

                                    {filteredUsers.length === 0 && (
                                        <div className="px-6 py-12 text-center">
                                            <p className="text-sm font-medium text-slate-600 dark:text-gray-300">
                                                No users found.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={clearFilters}
                                                className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                            >
                                                Clear filters
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {filteredUsers.length > 0 && (
                                    <div className="flex flex-col gap-3 px-6 py-4 text-sm text-slate-500 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex flex-wrap items-center gap-4">
                                            <span>
                                                Rows per page: {rowsPerPage}
                                            </span>
                                            <span>
                                                {firstRow}–{lastRow} of{" "}
                                                {filteredUsers.length}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                aria-label="Previous page"
                                                onClick={() =>
                                                    setCurrentPage(
                                                        Math.max(1, page - 1),
                                                    )
                                                }
                                                disabled={page === 1}
                                                className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                                            >
                                                <ChevronLeft size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label="Next page"
                                                onClick={() =>
                                                    setCurrentPage(
                                                        Math.min(
                                                            totalPages,
                                                            page + 1,
                                                        ),
                                                    )
                                                }
                                                disabled={
                                                    page === totalPages
                                                }
                                                className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                    </main>
                )}
            </div>
        </div>
    );
}