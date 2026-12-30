"use client";

import {
    Fragment,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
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
    // Total number of bookings, used with the rating to rank popular places
    bookings: number;
    category: Category;
    amenities: string[];
    isFavorite: boolean;
    image: string;
    // Demo places that only appear in the popular sections
    isPopularDemo?: boolean;
};

type NotificationItem = {
    id: number | string;
    title: string;
    message?: string;
    time?: string;
    isRead: boolean;
};

const categories = ["All", "Favorites", "Hostels", "Houses"] as const;
const filters = ["Allows pets", "Wi-Fi", "Air conditioning"];
const allFilterOptions = [...categories, ...filters];

// Section keys that scroll sideways on a single row
const SINGLE_ROW_SECTIONS = [
    "Favorites",
    "Recent",
    "PopularHostels",
    "PopularHouses",
];

// How many cards each popular section shows
const POPULAR_LIMIT = 8;

// Recently viewed properties (saved in the browser)
const RECENT_VIEWS_KEY = "stayfinder-recent-views";
const RECENT_VIEWS_EVENT = "stayfinder-recent-views-change";
const MAX_RECENT_VIEWS = 10;

// Demo role, shared with the bookings page role switcher
const ROLE_KEY = "stayfinder-role";
const DEFAULT_ROLE: Role = "advertiser";

function subscribeToRecentViews(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(RECENT_VIEWS_EVENT, onChange);

    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(RECENT_VIEWS_EVENT, onChange);
    };
}

function getRecentViewsSnapshot() {
    try {
        return window.localStorage.getItem(RECENT_VIEWS_KEY) ?? "[]";
    } catch {
        return "[]";
    }
}

function getRecentViewsServerSnapshot() {
    return "[]";
}

function parseRecentViews(value: string): number[] {
    try {
        const parsed: unknown = JSON.parse(value);
        return Array.isArray(parsed)
            ? parsed.filter((id): id is number => typeof id === "number")
            : [];
    } catch {
        return [];
    }
}

function saveRecentView(propertyId: number) {
    const currentIds = parseRecentViews(getRecentViewsSnapshot());
    const nextIds = [
        propertyId,
        ...currentIds.filter((id) => id !== propertyId),
    ].slice(0, MAX_RECENT_VIEWS);

    try {
        window.localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(nextIds));
        window.dispatchEvent(new Event(RECENT_VIEWS_EVENT));
    } catch {
        // Storage is unavailable, so the view is not saved.
    }
}

function subscribeToRole(onChange: () => void) {
    window.addEventListener("storage", onChange);

    return () => window.removeEventListener("storage", onChange);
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

const profileImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=85";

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

const initialProperties: Property[] = [
    {
        id: 3,
        title: "Peaceful House in East Legon",
        subtitle: "Comfortable home with modern facilities",
        details: "2 bedrooms · 2 beds · 2 baths",
        availability: "Available now",
        price: "GHC850",
        pricePeriod: "per week",
        rating: "4.8",
        reviews: 27,
        bookings: 64,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 4,
        title: "Student Hostel in Legon",
        subtitle: "Affordable accommodation near UG",
        details: "1 bedroom · 1 bed · Shared facilities",
        availability: "Fully booked",
        price: "GHC4,800",
        pricePeriod: "per academic year",
        rating: "4.6",
        reviews: 18,
        bookings: 88,
        category: "Hostels",
        amenities: ["Wi-Fi"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 5,
        title: "Family House in Accra",
        subtitle: "Spacious home in a quiet neighbourhood",
        details: "3 bedrooms · 3 beds · 2 baths",
        availability: "Fully booked",
        price: "GHC12,000",
        pricePeriod: "per year",
        rating: "4.7",
        reviews: 31,
        bookings: 42,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 8,
        title: "Modern Hostel in Madina",
        subtitle: "Affordable rooms close to transport",
        details: "1 bedroom · 1 bed · Shared kitchen",
        availability: "Available now",
        price: "GHC3,500",
        pricePeriod: "per academic year",
        rating: "4.5",
        reviews: 16,
        bookings: 57,
        category: "Hostels",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 9,
        title: "Campus View Hostel in Legon",
        subtitle: "Furnished student rooms close to campus",
        details: "1 bedroom · 1 bed · Shared kitchen",
        availability: "Available now",
        price: "GHC5,200",
        pricePeriod: "per academic year",
        rating: "4.7",
        reviews: 24,
        bookings: 96,
        category: "Hostels",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1560185008-b033106af5c3?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 10,
        title: "Green Court Hostel in Madina",
        subtitle: "Comfortable rooms with a shared lounge",
        details: "1 bedroom · 1 bed · Shared facilities",
        availability: "Available now",
        price: "GHC3,900",
        pricePeriod: "per week",
        rating: "4.6",
        reviews: 19,
        bookings: 49,
        category: "Hostels",
        amenities: ["Wi-Fi"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1564078516393-cf04bd966897?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 11,
        title: "Comfort Stay Hostel in Adenta",
        subtitle: "Quiet student accommodation near transport",
        details: "1 bedroom · 1 bed · Shared kitchen",
        availability: "Available now",
        price: "GHC4,300",
        pricePeriod: "per academic year",
        rating: "4.5",
        reviews: 12,
        bookings: 31,
        category: "Hostels",
        amenities: ["Allows pets", "Wi-Fi"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 12,
        title: "Modern Family House in Adenta",
        subtitle: "Bright home with a spacious living area",
        details: "3 bedrooms · 3 beds · 2 baths",
        availability: "Available now",
        price: "GHC15,000",
        pricePeriod: "per year",
        rating: "4.8",
        reviews: 22,
        bookings: 53,
        category: "Houses",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 13,
        title: "Garden House in East Legon",
        subtitle: "Spacious home in a peaceful neighbourhood",
        details: "3 bedrooms · 3 beds · 3 baths",
        availability: "Available now",
        price: "GHC18,000",
        pricePeriod: "per year",
        rating: "4.9",
        reviews: 16,
        bookings: 71,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 14,
        title: "Family Home in Spintex",
        subtitle: "Comfortable home with a modern interior",
        details: "4 bedrooms · 4 beds · 3 baths",
        availability: "Available now",
        price: "GHC20,000",
        pricePeriod: "per day",
        rating: "4.7",
        reviews: 14,
        bookings: 38,
        category: "Houses",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        image:
            "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85",
    },

    // ---------------------------------------------------------------
    // Demo places for the popular sections (8 hostels + 8 houses).
    // They are hidden from the normal Hostels / Houses sections.
    // Replace these with real data from your backend later.
    // ---------------------------------------------------------------
    {
        id: 101,
        title: "Unity Hall Hostel in Legon",
        subtitle: "Furnished rooms a short walk from campus",
        details: "1 bedroom · 2 beds · Shared kitchen",
        availability: "Available now",
        price: "GHC5,800",
        pricePeriod: "per academic year",
        rating: "4.9",
        reviews: 64,
        bookings: 142,
        category: "Hostels",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 102,
        title: "Sunrise Hostel in Madina",
        subtitle: "Bright rooms with reliable water and power",
        details: "1 bedroom · 2 beds · Shared facilities",
        availability: "Available now",
        price: "GHC4,200",
        pricePeriod: "per academic year",
        rating: "4.8",
        reviews: 52,
        bookings: 121,
        category: "Hostels",
        amenities: ["Wi-Fi"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 103,
        title: "Scholars Lodge in Haatso",
        subtitle: "Quiet study-friendly hostel with a lounge",
        details: "1 bedroom · 1 bed · Shared kitchen",
        availability: "Fully booked",
        price: "GHC5,500",
        pricePeriod: "per academic year",
        rating: "4.9",
        reviews: 47,
        bookings: 133,
        category: "Hostels",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 104,
        title: "Palm Court Hostel in Adenta",
        subtitle: "Affordable rooms near the main road",
        details: "1 bedroom · 2 beds · Shared kitchen",
        availability: "Available now",
        price: "GHC3,800",
        pricePeriod: "per academic year",
        rating: "4.7",
        reviews: 38,
        bookings: 108,
        category: "Hostels",
        amenities: ["Allows pets", "Wi-Fi"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 105,
        title: "Royal Gate Hostel in Dome",
        subtitle: "Clean rooms with 24-hour security",
        details: "1 bedroom · 2 beds · Shared facilities",
        availability: "Available now",
        price: "GHC4,600",
        pricePeriod: "per academic year",
        rating: "4.6",
        reviews: 33,
        bookings: 97,
        category: "Hostels",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 106,
        title: "Evergreen Hostel in Achimota",
        subtitle: "Budget-friendly rooms close to transport",
        details: "1 bedroom · 1 bed · Shared kitchen",
        availability: "Available now",
        price: "GHC3,200",
        pricePeriod: "per academic year",
        rating: "4.5",
        reviews: 29,
        bookings: 86,
        category: "Hostels",
        amenities: ["Wi-Fi"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 107,
        title: "Victory Hostel in Legon",
        subtitle: "Popular choice for first-year students",
        details: "1 bedroom · 2 beds · Shared facilities",
        availability: "Fully booked",
        price: "GHC6,000",
        pricePeriod: "per academic year",
        rating: "4.8",
        reviews: 71,
        bookings: 128,
        category: "Hostels",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 108,
        title: "Blue Door Hostel in Madina",
        subtitle: "Simple rooms with a shared lounge",
        details: "1 bedroom · 1 bed · Shared kitchen",
        availability: "Available now",
        price: "GHC3,600",
        pricePeriod: "per week",
        rating: "4.4",
        reviews: 21,
        bookings: 74,
        category: "Hostels",
        amenities: ["Allows pets", "Wi-Fi"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 111,
        title: "Executive Villa in Airport Residential",
        subtitle: "Elegant home with a private garden",
        details: "4 bedrooms · 5 beds · 4 baths",
        availability: "Available now",
        price: "GHC32,000",
        pricePeriod: "per year",
        rating: "4.9",
        reviews: 58,
        bookings: 119,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 112,
        title: "Cozy Townhouse in Osu",
        subtitle: "Modern home close to restaurants and nightlife",
        details: "2 bedrooms · 2 beds · 2 baths",
        availability: "Available now",
        price: "GHC1,200",
        pricePeriod: "per week",
        rating: "4.8",
        reviews: 44,
        bookings: 112,
        category: "Houses",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 113,
        title: "Lakeside Family House in Tema",
        subtitle: "Spacious home with a large compound",
        details: "3 bedrooms · 4 beds · 3 baths",
        availability: "Fully booked",
        price: "GHC22,000",
        pricePeriod: "per year",
        rating: "4.7",
        reviews: 36,
        bookings: 104,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 114,
        title: "Modern Duplex in Dzorwulu",
        subtitle: "Stylish two-storey home in a gated community",
        details: "4 bedrooms · 4 beds · 4 baths",
        availability: "Available now",
        price: "GHC28,500",
        pricePeriod: "per year",
        rating: "4.9",
        reviews: 41,
        bookings: 98,
        category: "Houses",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 115,
        title: "Sunny Bungalow in Cantonments",
        subtitle: "Calm single-storey home with a patio",
        details: "3 bedrooms · 3 beds · 2 baths",
        availability: "Available now",
        price: "GHC1,650",
        pricePeriod: "per week",
        rating: "4.7",
        reviews: 33,
        bookings: 91,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 116,
        title: "Hilltop House in Labone",
        subtitle: "Bright home with city views",
        details: "3 bedrooms · 3 beds · 3 baths",
        availability: "Available now",
        price: "GHC24,000",
        pricePeriod: "per year",
        rating: "4.6",
        reviews: 27,
        bookings: 82,
        category: "Houses",
        amenities: ["Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 117,
        title: "Garden Villa in Spintex",
        subtitle: "Quiet home with a pool and parking",
        details: "5 bedrooms · 6 beds · 5 baths",
        availability: "Fully booked",
        price: "GHC38,000",
        pricePeriod: "per year",
        rating: "4.8",
        reviews: 25,
        bookings: 69,
        category: "Houses",
        amenities: ["Allows pets", "Wi-Fi", "Air conditioning"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 118,
        title: "Classic Home in Teshie",
        subtitle: "Comfortable family home near the beach",
        details: "3 bedrooms · 3 beds · 2 baths",
        availability: "Available now",
        price: "GHC14,500",
        pricePeriod: "per year",
        rating: "4.5",
        reviews: 19,
        bookings: 61,
        category: "Houses",
        amenities: ["Wi-Fi"],
        isFavorite: false,
        isPopularDemo: true,
        image:
            "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1200&q=85",
    },
];

// Highest booking count, used to put bookings on the same 0–1 scale as ratings
const MAX_BOOKINGS = Math.max(
    ...initialProperties.map((property) => property.bookings),
);

// Popularity = 50% rating (out of 5) + 50% bookings (compared to the most booked place)
function getPopularityScore(property: Property) {
    const ratingScore = Number(property.rating) / 5;
    const bookingsScore = property.bookings / MAX_BOOKINGS;

    return ratingScore * 0.5 + bookingsScore * 0.5;
}

// Hostel room details: how many students share a room, what comes with it and
// who the hostel is for. They are picked from the property id, so a hostel always
// shows the same details (replace with real data from your backend later).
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
    const firstPerk = (id * 7 + Math.floor(id / 2)) % HOSTEL_PERKS.length;
    const secondPerk =
        (firstPerk + 1 + ((id * 3) % 4)) % HOSTEL_PERKS.length;
    const gender =
        (id * 11 + Math.floor(id / 2)) % 2 === 0 ? "Female" : "Male";

    return {
        roomLine: `${peopleInRoom} in 1 room · ${HOSTEL_PERKS[firstPerk]} · ${HOSTEL_PERKS[secondPerk]}`,
        genderLine: `${gender} only`,
    };
}

// Houses: some owners only rent to one gender, so each house says who it is for.
// Picked from the property id for now (replace with real data from your backend later).
function getHouseGenderLine(property: Property) {
    const options = ["Female only", "Male only", "Male & Female"];

    return options[(property.id + Math.floor(property.id / 3)) % options.length];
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
                                onClick={() => setShowPassword((current) => !current)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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

function PropertyCard({
                          property,
                          onToggleFavorite,
                          compact = false,
                      }: {
    property: Property;
    onToggleFavorite: (propertyId: number) => void;
    compact?: boolean;
}) {
    const isAvailableNow = property.availability === "Available now";

    // Simple photo card used by "Recently viewed", "Your favourite" and the popular sections
    if (compact) {
        return (
            <article className="min-w-0">
                <div className="relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800">
                    <Link
                        href={`/properties/${property.id}`}
                        onClick={() => saveRecentView(property.id)}
                        aria-label={property.title}
                        className="block"
                    >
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
                        aria-label={
                            property.isFavorite
                                ? "Remove from wishlists"
                                : "Add to wishlists"
                        }
                        className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center text-white transition hover:scale-105"
                    >
                        <Heart
                            size={28}
                            fill={property.isFavorite ? "#ef4444" : "rgba(0,0,0,0.5)"}
                        />
                    </button>
                </div>

                <Link
                    href={`/properties/${property.id}`}
                    onClick={() => saveRecentView(property.id)}
                    className="mt-2 block px-1"
                >
                    <h3 className="truncate text-sm font-semibold md:text-base">
                        {property.title}
                    </h3>
                    <p className="flex items-center justify-between gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <span className="min-w-0 truncate">
                            {property.price} {property.pricePeriod}
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                            <Star size={12} fill="currentColor" /> {property.rating}
                        </span>
                    </p>
                </Link>
            </article>
        );
    }

    return (
        <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-md transition hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <div className="relative overflow-hidden rounded-xl bg-gray-200">
                <Link
                    href={`/properties/${property.id}`}
                    onClick={() => saveRecentView(property.id)}
                >
                    <div
                        className="h-64 w-full bg-cover bg-center transition duration-500 hover:scale-105 md:h-60"
                        style={{ backgroundImage: `url("${property.image}")` }}
                    />
                </Link>

                <button
                    type="button"
                    onClick={() => onToggleFavorite(property.id)}
                    aria-label={
                        property.isFavorite ? "Remove from wishlists" : "Add to wishlists"
                    }
                    className={`absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-sm transition hover:scale-105 ${
                        property.isFavorite
                            ? "bg-red-50 text-red-500 dark:bg-red-950 dark:text-red-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    }`}
                >
                    <Heart
                        size={20}
                        fill={property.isFavorite ? "currentColor" : "none"}
                    />
                </button>
            </div>

            <Link
                href={`/properties/${property.id}`}
                onClick={() => saveRecentView(property.id)}
                className="block"
            >
                <h3 className="mt-3 truncate font-semibold">{property.title}</h3>

                <p className="mt-1 truncate text-sm font-medium text-gray-500">
                    {property.subtitle}
                </p>
                {property.category === "Hostels" ? (
                    <>
                        <p className="mt-1 truncate text-sm text-gray-500">
                            {getHostelInfo(property).roomLine}
                        </p>
                        <p className="mt-1 truncate text-sm font-medium text-gray-500">
                            {getHostelInfo(property).genderLine}
                        </p>
                    </>
                ) : (
                    <>
                        <p className="mt-1 truncate text-sm text-gray-500">{property.details}</p>
                        <p className="mt-1 truncate text-sm font-medium text-gray-500">
                            {getHouseGenderLine(property)}
                        </p>
                    </>
                )}

                <div className="mt-2">
                    <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isAvailableNow
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                    >
                        {property.availability}
                    </span>
                </div>

                <p className="mt-2 flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate">
                        <span className="font-bold">{property.price}</span>{" "}
                        {property.pricePeriod}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 font-semibold">
                        <Star size={14} fill="currentColor" /> {property.rating} (
                        {property.reviews})
                    </span>
                </p>
            </Link>
        </article>
    );
}

function PropertySection({
                             title,
                             category,
                             items,
                             onToggleFavorite,
                             isLast = false,
                         }: {
    title: string;
    category: string;
    items: Property[];
    onToggleFavorite: (propertyId: number) => void;
    isLast?: boolean;
}) {
    // Favourites, recently viewed and popular places stay on one row and scroll sideways
    const isSingleRow =
        SINGLE_ROW_SECTIONS.includes(category) ||
        category === "Hostels" ||
        category === "Houses";
    // Hostels and Houses keep their full cards; the other sections use compact cards
    const usesFullCards = category === "Hostels" || category === "Houses";

    // The arrow next to a popular section opens the matching full category
    const seeAllCategory =
        category === "PopularHostels"
            ? "Hostels"
            : category === "PopularHouses"
                ? "Houses"
                : category;

    const rowRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [isWideScreen, setIsWideScreen] = useState(false);
    const [isLargeScreen, setIsLargeScreen] = useState(false);

    useEffect(() => {
        const row = rowRef.current;
        if (!row) return;

        function updateArrows() {
            if (!row) return;
            setIsWideScreen(window.innerWidth >= 768);
            setIsLargeScreen(window.innerWidth >= 1024);
            setCanScrollLeft(row.scrollLeft > 1);
            setCanScrollRight(
                row.scrollLeft + row.clientWidth < row.scrollWidth - 1,
            );
        }

        row.addEventListener("scroll", updateArrows, { passive: true });
        const resizeObserver = new ResizeObserver(updateArrows);
        resizeObserver.observe(row);

        return () => {
            row.removeEventListener("scroll", updateArrows);
            resizeObserver.disconnect();
        };
    }, [items.length, isWideScreen]);

    function scrollRow(direction: -1 | 1) {
        const row = rowRef.current;
        if (!row) return;

        row.scrollBy({ left: direction * row.clientWidth, behavior: "smooth" });
    }

    const arrowClassName =
        "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 dark:disabled:hover:bg-gray-800";

    return (
        <section
            className="mb-16"
            // The last section sits right above the footer, so on phones it gets
            // less space below it
            style={isLast && !isWideScreen ? { marginBottom: "0.5rem" } : undefined}
        >
            <div className="mb-5 flex items-center gap-2">
                <h2 className="truncate text-xl font-bold md:text-2xl">{title}</h2>
                {category !== "Recent" && (
                    <Link
                        href={`/properties?category=${encodeURIComponent(seeAllCategory)}`}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
                    >
                        <ArrowRight size={17} />
                    </Link>
                )}

                {isSingleRow && (
                    <div className="ml-auto flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => scrollRow(-1)}
                            disabled={!canScrollLeft}
                            aria-label={`Scroll ${title} left`}
                            className={arrowClassName}
                        >
                            <ChevronLeft size={17} />
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollRow(1)}
                            disabled={!canScrollRight}
                            aria-label={`Scroll ${title} right`}
                            className={arrowClassName}
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>
                )}
            </div>

            {isSingleRow ? (
                <div
                    ref={rowRef}
                    className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    style={{
                        gap:
                            (usesFullCards ? isLargeScreen : isWideScreen)
                                ? "1.25rem"
                                : "1rem",
                        // Hostels and Houses cards have a big hover shadow, so their row gets
                        // extra room (the negative margin keeps the cards where they were)
                        margin: usesFullCards ? "0 -16px -12px" : "0 -4px",
                        padding: usesFullCards ? "4px 16px 40px" : "4px 4px 12px",
                        scrollPaddingInline: usesFullCards ? "16px" : "4px",
                    }}
                >
                    {items.map((property) => (
                        <div
                            key={property.id}
                            className={usesFullCards ? "grid snap-start" : "snap-start"}
                            style={
                                usesFullCards
                                    ? {
                                        // Same widths the Hostels and Houses grid used:
                                        // 4 per page on large screens, 2 on tablets,
                                        // one card per page on phones
                                        flex: isLargeScreen
                                            ? "0 0 calc((100% - 3.75rem) / 4)"
                                            : isWideScreen
                                                ? "0 0 calc((100% - 1rem) / 2)"
                                                : "0 0 100%",
                                        gridTemplateColumns: "minmax(0, 1fr)",
                                        minWidth: 0,
                                    }
                                    : {
                                        // 6 cards per page on computers, 3 on phones
                                        flex: isWideScreen
                                            ? "0 0 calc((100% - 6.25rem) / 6)"
                                            : "0 0 calc((100% - 2rem) / 3)",
                                        minWidth: 0,
                                    }
                            }
                        >
                            <PropertyCard
                                property={property}
                                onToggleFavorite={onToggleFavorite}
                                compact={!usesFullCards}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden">
                        {items.map((property) => (
                            <div
                                key={property.id}
                                className="snap-start"
                                // 1 card per page on phones
                                style={{ flex: "0 0 100%", minWidth: 0 }}
                            >
                                <PropertyCard
                                    property={property}
                                    onToggleFavorite={onToggleFavorite}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="hidden grid-cols-1 gap-4 sm:grid-cols-2 md:grid lg:grid-cols-4 lg:gap-5">
                        {items.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                onToggleFavorite={onToggleFavorite}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

// Three promo cards shown right after the Hostels section
function PromoCards() {
    // Desktop and tablet: three equal columns on one row (inline styles so the
    // layout does not depend on newly generated Tailwind classes)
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

    // Smaller button, with a pointer and a hover effect
    const promoButtonClassName =
        "inline-flex w-fit cursor-pointer items-center rounded-full border border-gray-300 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-900 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700";

    // Shorter card (less padding top to bottom).
    // On phones each card is 85% wide: one card plus a little of the next one shows.
    // Hover: pointer, lift up, bigger shadow and a darker border.
    const promoCardClassName =
        "flex min-h-[9.5rem] min-w-0 shrink-0 grow-0 basis-[80%] cursor-pointer snap-start items-center justify-center gap-4 rounded-3xl border border-gray-300 bg-white px-5 py-4 shadow-[0_6px_24px_rgba(0,0,0,0.08)] transition duration-300 hover:-translate-y-1 hover:border-gray-400 hover:shadow-[0_12px_30px_rgba(0,0,0,0.15)] dark:border-gray-700 dark:bg-gray-900 dark:shadow-none dark:hover:border-gray-500 md:basis-0 md:flex-1 md:shrink";

    const promoIconClassName =
        "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl";

    const promoTitleClassName =
        "text-sm font-medium leading-snug text-gray-900 dark:text-gray-100 lg:text-base";

    return (
        <section style={promoRowStyle} className="mb-16 flex w-full flex-row flex-nowrap snap-x snap-mandatory gap-4 overflow-x-auto px-0 pb-6 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-5 md:overflow-visible">
            {/* Trusted places */}
            <div className={promoCardClassName} style={promoCardStyle}>
                <div
                    className={`${promoIconClassName} bg-yellow-50 text-yellow-500 dark:bg-yellow-950/50 dark:text-yellow-400`}
                >
                    <ShieldCheck size={30} strokeWidth={1.75} />
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className={promoTitleClassName}>
                        Stay safe with places you can trust
                    </h3>
                    <Link href="/help" className={promoButtonClassName}>
                        Learn how
                    </Link>
                </div>
            </div>

            {/* Student hostels */}
            <div className={promoCardClassName} style={promoCardStyle}>
                <div
                    className={`${promoIconClassName} bg-yellow-50 text-yellow-500 dark:bg-yellow-950/50 dark:text-yellow-400`}
                >
                    <GraduationCap size={30} strokeWidth={1.75} />
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className={promoTitleClassName}>
                        Find a student hostel close to campus
                    </h3>
                    <Link
                        href="/properties?category=Hostels"
                        className={promoButtonClassName}
                    >
                        Browse hostels
                    </Link>
                </div>
            </div>

            {/* Top rated stays */}
            <div className={promoCardClassName} style={promoCardStyle}>
                <div
                    className={`${promoIconClassName} bg-yellow-50 text-yellow-500 dark:bg-yellow-950/50 dark:text-yellow-400`}
                >
                    <Trophy size={30} strokeWidth={1.75} />
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className={promoTitleClassName}>Discover top-rated stays</h3>
                    <Link href="/properties" className={promoButtonClassName}>
                        Browse places
                    </Link>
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
                        <Link
                            href="/"
                            aria-label="StayFinder home"
                            className="flex w-fit items-center gap-2"
                        >
                            <Image
                                src={logo}
                                alt="StayFinder logo"
                                width={48}
                                height={48}
                                className="h-10 w-10 object-contain"
                            />
                            <span className="text-lg font-bold">StayFinder</span>
                        </Link>

                        <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
                            Find comfortable, affordable, and reliable accommodation for your
                            next stay.
                        </p>

                        <div className="mt-6 flex items-center justify-start gap-3">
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
                            <Link href="/properties" className="block hover:text-yellow-500">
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
                            <Link href="/about" className="block hover:text-yellow-500">
                                About us
                            </Link>
                            <Link href="/help" className="block hover:text-yellow-500">
                                Help Center
                            </Link>
                            <Link href="/feedback" className="block hover:text-yellow-500">
                                Send feedback
                            </Link>
                            <Link href="/signup" className="block hover:text-yellow-500">
                                Become an advertiser
                            </Link>
                            <Link href="/privacy" className="block hover:text-yellow-500">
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
                                    <Phone size={18} className="shrink-0 text-yellow-500" />
                                    <span>+233 54 387 7778</span>
                                </a>
                                <a
                                    href="tel:+233245851838"
                                    className="flex cursor-pointer items-center justify-start gap-3 hover:text-yellow-500"
                                >
                                    <Phone size={18} className="shrink-0 text-yellow-500" />
                                    <span>+233 24 585 1838</span>
                                </a>
                            </div>

                            <div className="relative flex flex-col items-start">
                                <button
                                    type="button"
                                    aria-expanded={isWhatsAppOptionsOpen}
                                    onClick={() =>
                                        setIsWhatsAppOptionsOpen((isOpen) => !isOpen)
                                    }
                                    className="flex cursor-pointer items-center justify-start gap-3 text-green-600 transition hover:text-yellow-500 dark:text-green-400 dark:hover:text-yellow-400"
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

                <div className="mt-10 border-t border-gray-200 pb-14 pt-5 dark:border-gray-800 md:pb-4 md:pt-6">
                    <div className="flex flex-col items-center gap-2 text-center text-xs text-gray-500 dark:text-gray-400 sm:flex-row sm:justify-between sm:gap-4 sm:text-sm">
                        <p className="text-xs font-medium sm:text-sm">
                            © 2026 StayFinder. All rights reserved.
                        </p>
                        <div className="flex justify-center gap-4 text-xs font-medium sm:gap-6 sm:text-sm">
                            <Link href="/terms" className="hover:text-yellow-500">
                                Terms
                            </Link>
                            <Link href="/privacy" className="hover:text-yellow-500">
                                Privacy
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default function HomePage() {
    const [properties, setProperties] = useState(initialProperties);
    const [activeCategory, setActiveCategory] = useState("All");
    const [activeFilter, setActiveFilter] = useState("");
    const [areFiltersVisible, setAreFiltersVisible] = useState(true);
    // Mobile bottom navigation: hides while scrolling down, returns when scrolling up
    const [isBottomNavHidden, setIsBottomNavHidden] = useState(false);
    // Desktop only: hides the filter bar the moment the user starts scrolling down
    const [isDesktopFiltersHidden, setIsDesktopFiltersHidden] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [notifications, setNotifications] =
        useState<NotificationItem[]>(initialNotifications);
    const recentViewsValue = useSyncExternalStore(
        subscribeToRecentViews,
        getRecentViewsSnapshot,
        getRecentViewsServerSnapshot,
    );
    const role = useSyncExternalStore(
        subscribeToRole,
        getRoleSnapshot,
        getRoleServerSnapshot,
    );

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead,
    ).length;

    const canManageListings = isLoggedIn && role === "advertiser";
    const isAdmin = isLoggedIn && role === "admin";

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

        // The scroll event only fires after the page has already moved, so the
        // wheel event is used to hide the desktop filter bar straight away.
        function handleWheel(event: WheelEvent) {
            if (window.innerWidth < 768) return;

            if (
                event.deltaY > 0 &&
                document.documentElement.scrollHeight > window.innerHeight
            ) {
                // Hiding the bar shrinks the header. Without this, the browser's scroll
                // anchoring pushes the page back to the top and the bar reappears.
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

    function toggleFavorite(propertyId: number) {
        if (!isLoggedIn) {
            setIsLoginOpen(true);
            return;
        }

        setProperties((currentProperties) =>
            currentProperties.map((property) =>
                property.id === propertyId
                    ? { ...property, isFavorite: !property.isFavorite }
                    : property,
            ),
        );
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
        .filter((property) => property.isFavorite && matchesProperty(property))
        .sort(
            (firstProperty, secondProperty) =>
                Number(firstProperty.availability === "Fully booked") -
                Number(secondProperty.availability === "Fully booked"),
        );

    // Newest view first
    const recentProperties = parseRecentViews(recentViewsValue)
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

    // Top places by rating + bookings, highest score first
    function getPopularProperties(category: Category) {
        return properties
            .filter(
                (property) =>
                    property.category === category && matchesProperty(property),
            )
            .sort(
                (firstProperty, secondProperty) =>
                    getPopularityScore(secondProperty) -
                    getPopularityScore(firstProperty),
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

    return (
        <main className="min-h-screen bg-white pb-0 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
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

                                <button
                                    type="button"
                                    onClick={openWishlists}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <Heart size={21} />
                                    <span>Wishlists</span>
                                </button>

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
                                    onClick={() => {
                                        setIsLoggedIn(false);
                                        setIsMenuOpen(false);
                                        setActiveCategory("All");
                                        setActiveFilter("");
                                    }}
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
                    onClose={() => setIsLoginOpen(false)}
                    onLoginSuccess={() => {
                        setIsLoggedIn(true);
                        setIsLoginOpen(false);
                    }}
                />
            )}

            {/* Desktop header */}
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

                    <div className="absolute left-1/2 top-1/2 flex w-[300px] -translate-x-1/2 -translate-y-1/2 items-center gap-1">
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search for a place"
                            className="h-11 min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-4 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-900"
                        />
                        <button
                            type="button"
                            aria-label="Search"
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900"
                        >
                            <Search size={18} />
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

                {areFiltersVisible && !isDesktopFiltersHidden && (
                    <div className="flex justify-center px-6 pb-4 pt-4">
                        <div className="flex max-w-full flex-wrap justify-center gap-2">
                            {renderFilterButtons()}
                        </div>
                    </div>
                )}
            </header>

            {/* Mobile header */}
            <header className="sticky top-0 z-40 bg-white dark:bg-gray-950 md:hidden">
                <div className="flex items-center gap-2 px-4 py-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search for a place"
                            className="h-11 min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-4 text-base outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-900"
                        />
                        <button
                            type="button"
                            aria-label="Search"
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900"
                        >
                            <Search size={17} />
                        </button>
                    </div>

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

                {areFiltersVisible && (
                    <div className="flex w-full items-center gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {renderFilterButtons(true)}
                    </div>
                )}
            </header>

            {/* Property listings */}
            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-8">
                {visibleSections.length > 0 ? (
                    visibleSections.map((section, sectionIndex) => (
                        <Fragment key={section.category}>
                            <PropertySection
                                isLast={sectionIndex === visibleSections.length - 1}
                                title={section.title}
                                category={section.category}
                                items={section.items}
                                onToggleFavorite={toggleFavorite}
                            />

                            {/* Promo cards appear right after the Hostels section */}
                            {section.category === "Hostels" &&
                                (activeCategory === "All" || activeCategory === "") && (
                                    <PromoCards />
                                )}
                        </Fragment>
                    ))
                ) : (
                    <div className="py-20 text-center">
                        <h2 className="text-xl font-bold">No places found</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Try a different search term, category, or filter.
                        </p>
                    </div>
                )}
            </section>

            <Footer />

            {/* Mobile bottom navigation */}
            <nav
                className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-2 dark:border-gray-800 dark:bg-gray-950 md:hidden"
                style={{
                    transform: isBottomNavHidden ? "translateY(100%)" : "translateY(0)",
                    transition: "transform 300ms ease",
                }}
            >
                <button
                    type="button"
                    onClick={() => {
                        setActiveCategory("All");
                        setActiveFilter("");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`flex cursor-pointer flex-col items-center gap-1 ${
                        activeCategory === "Favorites"
                            ? "text-gray-500"
                            : "text-yellow-600"
                    }`}
                >
                    <House size={20} />
                    <span className="text-[11px] font-medium">Home</span>
                </button>

                {isLoggedIn ? (
                    <>
                        <Link
                            href="/messages"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageCircle size={20} />
                            <span className="text-[11px] font-medium">Messages</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => {
                                setActiveCategory("Favorites");
                                setActiveFilter("");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            aria-label="Open wishlists"
                            className={`flex cursor-pointer flex-col items-center gap-1 ${
                                activeCategory === "Favorites"
                                    ? "text-yellow-600"
                                    : "text-gray-500"
                            }`}
                        >
                            <Heart size={20} />
                            <span className="text-[11px] font-medium">Wishlists</span>
                        </button>

                        <Link
                            href="/profile"
                            aria-label="Open profile"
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
                            <span className="text-[11px] font-medium">Profile</span>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link
                            href="/feedback"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageSquare size={20} />
                            <span className="text-[11px] font-medium">Feedback</span>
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
                            <span className="text-[11px] font-medium">Log in</span>
                        </button>
                    </>
                )}
            </nav>
        </main>
    );
}