"use client";

import { useEffect, useState, type CSSProperties, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    BadgeCheck,
    CalendarDays,
    Check,
    Clock,
    MapPin,
    MessageCircle,
    MoreVertical,
    Pencil,
    Plus,
    RefreshCcw,
    Reply,
    Send,
    Star,
    Trash2,
    Video,
    X,
    XCircle,
} from "lucide-react";
import Toast, { type ToastType } from "../components/toast";

type Member = "seeker" | "advertiser";
type Role = Member | "admin";
type Status = "pending" | "accepted" | "rejected" | "changes";
type TourType = "In-person" | "Online";

type Person = {
    name: string;
    image: string;
    verified: boolean;
};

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
    status: Status;
    seekerImage: string;
    seekerVerified: boolean;
    advertiserImage: string;
    advertiserVerified: boolean;
    note: string;
    noteFrom?: Role | null;
    chat: { from: Member; text: string; time: string }[];
};

const STORAGE_KEY = "stayfinder-bookings";

const fallbackRoomImage =
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85";

const seekerPhoto =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85";
const advertiserPhoto =
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=85";

const demoBookings: Booking[] = [
    {
        id: 1,
        property: "Pabi Villa",
        location: "Ashongman Estate, Accra",
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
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
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85",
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
        image: "https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=900&q=85",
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
        image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=85",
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
        image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=85",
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
        image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=85",
        price: "GHC3,500",
        pricePeriod: "per academic year",
        rating: "4.5",
        reviews: 16,
        seeker: "Patrick Dwamena",
        advertiser: "Nana Asare",
        seekerImage: seekerPhoto,
        seekerVerified: true,
        advertiserImage:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85",
        advertiserVerified: true,
        date: "2027-01-22",
        time: "1:00 PM",
        type: "Online",
        status: "accepted",
        note: "",
        chat: [],
    },
];

const statusStyles: Record<Status, { label: string; className: string }> = {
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

const statusBadgeStyles: Record<Status, CSSProperties> = {
    pending: { backgroundColor: "#374151", color: "#ffffff" },
    accepted: { backgroundColor: "#15803d", color: "#ffffff" },
    rejected: { backgroundColor: "#b91c1c", color: "#ffffff" },
    changes: { backgroundColor: "#1d4ed8", color: "#ffffff" },
};

const tourTimes = Array.from({ length: 17 }, (_, index) => {
    const total = 9 * 60 + index * 30;
    const hour = Math.floor(total / 60);
    const minutes = String(total % 60).padStart(2, "0");

    return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? "PM" : "AM"}`;
});

const primary =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200";
const secondary =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold transition hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700";
const field =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:focus:border-white";

function formatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function firstName(fullName: string) {
    return fullName.split(" ")[0];
}

function noteSenderOf(booking: Booking): Role {
    return (
        booking.noteFrom ??
        (booking.status === "changes" || booking.status === "rejected"
            ? "advertiser"
            : "seeker")
    );
}

function noteSenderName(booking: Booking): string {
    const sender = noteSenderOf(booking);
    return sender === "seeker"
        ? booking.seeker
        : sender === "advertiser"
            ? booking.advertiser
            : "Admin";
}

function loadDemoBookings(): Booking[] {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return demoBookings;

        const savedBookings = JSON.parse(saved) as Partial<Booking>[];

        return demoBookings.map((demo) => {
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
        return demoBookings;
    }
}

const hostelPhotos = [
    "1555854877-bab0e564b8d5",
    "1522771739844-6a9f6d5f14af",
    "1560185008-b033106af5c3",
    "1564078516393-cf04bd966897",
    "1595526114035-0d45ed16cfbf",
    "1631049307264-da0ec9d70304",
    "1540518614846-7eded433c457",
    "1505693416388-ac5ce068fe85",
];

const housePhotos = [
    "1605146769289-440113cc3d00",
    "1600585154526-990dced4db0d",
    "1600607687939-ce8a6c25118c",
    "1600566753086-00f18fb6b3ea",
    "1600607687920-4e2a09cf159d",
    "1512917774080-9991f1c4c750",
    "1570129477492-45c003edd2be",
    "1568605114967-8130f3a36994",
];

function shuffle(items: string[]) {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function withRandomImages(bookings: Booking[]): Booking[] {
    const hostels = shuffle(hostelPhotos);
    const houses = shuffle(housePhotos);

    return bookings.map((booking) => {
        const photo = booking.property.includes("Hostel")
            ? hostels.pop()
            : houses.pop();

        return {
            ...booking,
            image: photo
                ? `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=900&q=85`
                : booking.image,
        };
    });
}

type Dialog = {
    kind: "edit" | "delete" | "reject" | "changes" | "chat" | "note";
    id: number;
    noteMode?: "add" | "edit" | "reply";
} | null;

export default function BookingsPage() {
    const [role, setRole] = useState<Role>("seeker");
    const [bookings, setBookings] = useState<Booking[]>(demoBookings);
    const [filter, setFilter] = useState<Status | "all">("all");
    const [dialog, setDialog] = useState<Dialog>(null);
    const [menuOpen, setMenuOpen] = useState<number | null>(null);
    const [text, setText] = useState("");
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    useEffect(() => {
        setBookings(withRandomImages(loadDemoBookings()));
    }, []);

    useEffect(() => {
        if (menuOpen === null) return;

        function handleClick(event: Event) {
            const target = event.target as HTMLElement | null;
            if (target?.closest("[data-actions-menu]")) return;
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
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextBookings));
            return true;
        } catch {
            setToast({
                type: "error",
                message: "Could not save this demo chat in this browser.",
            });
            return false;
        }
    }

    function continueToMessages(event: MouseEvent<HTMLAnchorElement>) {
        if (!persistBookings(bookings)) {
            event.preventDefault();
        }
    }

    function open(
        kind: NonNullable<Dialog>["kind"],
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

    function sendChatMessage() {
        if (!active || role === "admin" || !text.trim()) return;

        const time = new Date().toLocaleTimeString("en", {
            hour: "numeric",
            minute: "2-digit",
        });

        const updatedBookings = bookings.map((booking) =>
            booking.id === active.id
                ? {
                    ...booking,
                    chat: [
                        ...booking.chat,
                        { from: role, text: text.trim(), time },
                    ],
                }
                : booking,
        );

        setBookings(updatedBookings);
        persistBookings(updatedBookings);
        setText("");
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
                noteFrom: reason ? "advertiser" : (active.noteFrom ?? null),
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
                noteFrom: "advertiser",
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
            update(active.id, { note: text.trim(), noteFrom: role });
            finish(
                dialog.noteMode === "reply"
                    ? "Your reply was sent."
                    : dialog.noteMode === "edit"
                        ? "Your note was updated."
                        : "Your note was added.",
            );
        } else if (dialog.kind === "chat") {
            sendChatMessage();
        }
    }

    return (
        <main className="min-h-screen bg-white px-4 pb-16 text-gray-900 dark:bg-gray-950 dark:text-gray-100 sm:px-6 lg:px-12">
            <style>{`
                .bookings-grid {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 1.25rem;
                }
                .booking-schedule {
                    display: flex;
                    flex-wrap: nowrap;
                    align-items: center;
                    gap: 0.3rem;
                    font-size: 0.6875rem;
                    white-space: nowrap;
                }
                .booking-schedule > p {
                    gap: 0.2rem;
                }
                .booking-schedule svg {
                    width: 0.875rem;
                    height: 0.875rem;
                }
                @media (min-width: 640px) {
                    .booking-schedule {
                        gap: 1rem;
                        font-size: 0.875rem;
                    }
                    .booking-schedule > p {
                        gap: 0.5rem;
                    }
                    .booking-schedule svg {
                        width: 1rem;
                        height: 1rem;
                    }
                }
                @media (max-width: 639px) {
                    .bookings-filters {
                        flex-wrap: nowrap;
                        justify-content: flex-start;
                        overflow-x: auto;
                        margin-inline: -1rem;
                        padding-inline: 1rem;
                        padding-bottom: 0.25rem;
                        scrollbar-width: none;
                        -webkit-overflow-scrolling: touch;
                    }
                    .bookings-filters::-webkit-scrollbar {
                        display: none;
                    }
                    .bookings-filters > button {
                        flex-shrink: 0;
                        white-space: nowrap;
                    }
                }
                @media (max-width: 767px) {
                    .bookings-grid {
                        grid-template-columns: minmax(0, 1fr);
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

            <DoneHeader />

            <div className="mx-auto w-full max-w-7xl">
                <div className="flex flex-wrap items-center justify-between gap-3 py-6">
                    <h1 className="text-2xl font-bold">Bookings</h1>

                    <div className="flex rounded-full bg-gray-100 p-1 dark:bg-gray-800">
                        {(["seeker", "advertiser", "admin"] as const).map(
                            (item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setRole(item)}
                                    aria-pressed={role === item}
                                    className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${
                                        role === item
                                            ? "bg-white shadow-sm dark:bg-gray-950"
                                            : "text-gray-500 dark:text-gray-300"
                                    }`}
                                >
                                    {item}
                                </button>
                            ),
                        )}
                    </div>
                </div>

                <div className="bookings-filters mb-5 flex flex-wrap justify-center gap-2">
                    {(
                        [
                            "all",
                            "pending",
                            "accepted",
                            "changes",
                            "rejected",
                        ] as const
                    ).map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setFilter(item)}
                            className={filter === item ? primary : secondary}
                        >
                            {item === "all" ? "All" : statusStyles[item].label}
                        </button>
                    ))}
                </div>

                {visible.length === 0 ? (
                    <p className="py-16 text-center text-gray-500 dark:text-gray-400">
                        No bookings here.{" "}
                        <Link href="/properties" className="underline">
                            Find a place
                        </Link>
                    </p>
                ) : (
                    <div className="bookings-grid">
                        {visible.map((booking) => {
                            const TypeIcon =
                                booking.type === "Online" ? Video : MapPin;
                            const seekerLocked =
                                role === "seeker" &&
                                booking.status === "accepted";
                            const hasNote = booking.note.trim().length > 0;
                            const noteSender = noteSenderOf(booking);
                            const noteName = noteSenderName(booking);
                            const isNoteSender = hasNote && role === noteSender;
                            const isNoteReceiver =
                                hasNote && role !== noteSender;
                            const statusMessage =
                                booking.status === "accepted"
                                    ? role === "advertiser"
                                        ? "You accepted this booking. It's confirmed!"
                                        : role === "seeker"
                                            ? "The advertiser accepted your booking. It's all set!"
                                            : "The advertiser accepted this booking."
                                    : booking.status === "rejected"
                                        ? role === "advertiser"
                                            ? "You rejected this booking."
                                            : role === "seeker"
                                                ? "The advertiser rejected your booking. Please explore other listings."
                                                : "The advertiser rejected this booking."
                                        : null;

                            return (
                                <article
                                    key={booking.id}
                                    className={`group relative min-w-0 rounded-2xl border border-gray-200 transition duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg dark:border-gray-700 dark:hover:border-gray-600 ${
                                        menuOpen === booking.id ? "z-40" : ""
                                    }`}
                                >
                                    <Link
                                        href={`/properties/${booking.id}`}
                                        aria-label={`View ${booking.property}`}
                                        className="relative block h-64 w-full overflow-hidden rounded-t-2xl bg-gray-100 dark:bg-gray-800 md:h-60"
                                    >
                                        <img
                                            src={
                                                booking.image ||
                                                fallbackRoomImage
                                            }
                                            alt={`Room at ${booking.property}`}
                                            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            onError={(event) => {
                                                const image =
                                                    event.currentTarget;
                                                image.onerror = null;
                                                image.src = fallbackRoomImage;
                                            }}
                                        />
                                        <span
                                            className="absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-md"
                                            style={
                                                statusBadgeStyles[
                                                    booking.status
                                                    ]
                                            }
                                        >
                                            {statusStyles[booking.status].label}
                                        </span>
                                    </Link>

                                    <div className="min-w-0 p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <h2 className="min-w-0 truncate text-lg font-bold">
                                                {booking.property}
                                            </h2>

                                            <div
                                                data-actions-menu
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
                                                            menuOpen ===
                                                            booking.id
                                                                ? null
                                                                : booking.id,
                                                        )
                                                    }
                                                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-gray-300 p-2 transition hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
                                                >
                                                    <MoreVertical
                                                        size={18}
                                                        className={`transition-transform duration-200 ${
                                                            menuOpen ===
                                                            booking.id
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
                                                            {firstName(noteName)}
                                                        </button>
                                                    )}

                                                    {role !== "seeker" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    booking.status ===
                                                                    "accepted"
                                                                }
                                                                onClick={() => {
                                                                    setMenuOpen(null);
                                                                    update(
                                                                        booking.id,
                                                                        {
                                                                            status: "accepted",
                                                                        },
                                                                    );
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
                                                        </>
                                                    )}

                                                    {role !== "advertiser" && !seekerLocked && (
                                                        <>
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
                                                        </>
                                                    )}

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

                                        <div className="booking-schedule mt-6 border-t border-gray-100 pt-4 dark:border-gray-700">
                                            <p className="flex items-center gap-2">
                                                <CalendarDays
                                                    size={16}
                                                    className="shrink-0 text-gray-500"
                                                />
                                                {formatDate(booking.date)}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Clock
                                                    size={16}
                                                    className="shrink-0 text-gray-500"
                                                />
                                                {booking.time}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <TypeIcon
                                                    size={16}
                                                    className="shrink-0 text-gray-500"
                                                />
                                                {booking.type} tour
                                            </p>
                                        </div>

                                        <div
                                            className={`mt-4 grid ${
                                                role === "admin"
                                                    ? "grid-cols-2"
                                                    : "grid-cols-1"
                                            } gap-3 border-t border-gray-100 pt-4 dark:border-gray-700`}
                                        >
                                            {(role === "seeker" ||
                                                role === "admin") && (
                                                <PersonInfo
                                                    label="Posted by"
                                                    person={{
                                                        name: booking.advertiser,
                                                        image: booking.advertiserImage,
                                                        verified:
                                                        booking.advertiserVerified,
                                                    }}
                                                />
                                            )}

                                            {(role === "advertiser" ||
                                                role === "admin") && (
                                                <PersonInfo
                                                    label="Booked by"
                                                    person={{
                                                        name: booking.seeker,
                                                        image: booking.seekerImage,
                                                        verified:
                                                        booking.seekerVerified,
                                                    }}
                                                />
                                            )}
                                        </div>

                                        {statusMessage ? (
                                            <p
                                                className={`mt-4 rounded-xl p-3 text-sm font-medium ${
                                                    booking.status === "accepted"
                                                        ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                }`}
                                            >
                                                {statusMessage}
                                            </p>
                                        ) : hasNote ? (
                                            <p
                                                className={`mt-4 rounded-xl p-3 text-sm ${
                                                    noteSender === "admin"
                                                        ? "bg-yellow-100 dark:bg-yellow-950"
                                                        : "bg-gray-100 dark:bg-gray-800"
                                                }`}
                                            >
                                                <span className="font-semibold">
                                                    {firstName(noteName)}:
                                                </span>{" "}
                                                {booking.note}
                                            </p>
                                        ) : (
                                            <p className="mt-4 rounded-xl bg-gray-100 p-3 text-sm italic text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                {role === "advertiser"
                                                    ? "Pending for your response"
                                                    : "Pending for advertiser to respond"}
                                            </p>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>

            {dialog && active && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setDialog(null)}
                >
                    <form
                        onSubmit={handleSubmit}
                        onClick={(event) => event.stopPropagation()}
                        className="flex max-h-[85vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-3xl bg-white p-6 dark:bg-gray-900"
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
                                                    ? `Reply to ${firstName(noteSenderName(active))}`
                                                    : "Add a note",
                                        chat:
                                            role === "admin"
                                                ? "Booking chat"
                                                : `Chat with ${
                                                    role === "seeker"
                                                        ? active.advertiser
                                                        : active.seeker
                                                }`,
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
                                    min={new Date().toISOString().slice(0, 10)}
                                    defaultValue={active.date}
                                    aria-label="Tour date"
                                    className={field}
                                />
                                <select
                                    name="time"
                                    defaultValue={active.time}
                                    aria-label="Tour time"
                                    className={field}
                                >
                                    {tourTimes.map((time) => (
                                        <option key={time}>{time}</option>
                                    ))}
                                </select>
                                <select
                                    name="type"
                                    defaultValue={active.type}
                                    aria-label="Tour type"
                                    className={field}
                                >
                                    <option>In-person</option>
                                    <option>Online</option>
                                </select>

                                <button type="submit" className={primary}>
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
                                    className={field}
                                />
                                <button type="submit" className={primary}>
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
                                            ? `Reply to ${firstName(noteSenderName(active))}...`
                                            : "Write your note..."
                                    }
                                    className={field}
                                />
                                <button type="submit" className={primary}>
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
                                            message.from ===
                                            (role === "admin"
                                                ? "advertiser"
                                                : role);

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
                                                    {role === "admin" &&
                                                        `${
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
                                            No messages yet. Say hello!
                                        </p>
                                    )}
                                </div>

                                {role !== "admin" && (
                                    <>
                                        <div className="flex shrink-0 gap-2">
                                            <input
                                                value={text}
                                                onChange={(event) =>
                                                    setText(event.target.value)
                                                }
                                                aria-label="Write a message"
                                                placeholder="Write a message..."
                                                className={field}
                                            />
                                            <button
                                                type="submit"
                                                aria-label="Send"
                                                className={primary}
                                            >
                                                <Send size={16} />
                                            </button>
                                        </div>
                                        <Link
                                            href={`/messages?booking=${active.id}&as=${role}`}
                                            onClick={continueToMessages}
                                            className="shrink-0 text-center text-sm font-semibold underline"
                                        >
                                            Continue in Messages
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}
                    </form>
                </div>
            )}
        </main>
    );
}

function PersonInfo({ label, person }: { label: string; person: Person }) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <img
                src={person.image}
                alt={person.name}
                className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {label}
                </p>
                <p className="truncate text-xs font-semibold sm:text-sm">
                    {person.name}
                </p>
                {person.verified ? (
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

function DoneHeader() {
    return (
        <header className="sticky top-0 z-50 bg-white dark:bg-gray-950">
            <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-end px-4 md:px-7">
                <Link
                    href="/properties"
                    aria-label="Go back"
                    className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 dark:text-white md:hidden"
                >
                    <ArrowLeft size={22} />
                </Link>

                <Link
                    href="/properties"
                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-gray-100 px-5 py-2 text-sm font-semibold dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                    Done
                </Link>
            </div>
        </header>
    );
}