"use client";

import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    BadgeCheck,
    CalendarDays,
    Clock,
    MapPin,
    MessageCircle,
    Pencil,
    Send,
    Star,
    Trash2,
    Video,
    X,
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
    kind: "edit" | "delete" | "reject" | "changes" | "chat";
    id: number;
} | null;

export default function BookingsPage() {
    const [role, setRole] = useState<Role>("seeker");
    const [bookings, setBookings] = useState<Booking[]>(demoBookings);
    const [filter, setFilter] = useState<Status | "all">("all");
    const [dialog, setDialog] = useState<Dialog>(null);
    const [text, setText] = useState("");
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    useEffect(() => {
        setBookings(withRandomImages(loadDemoBookings()));
    }, []);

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

    function open(kind: NonNullable<Dialog>["kind"], id: number) {
        setText("");
        setDialog({ kind, id });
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
                note: "",
            });
            finish("Booking updated and sent for review.");
        } else if (dialog.kind === "delete") {
            setBookings((current) =>
                current.filter((booking) => booking.id !== active.id),
            );
            finish("Booking deleted.");
        } else if (dialog.kind === "reject") {
            update(active.id, { status: "rejected", note: text.trim() });
            finish("Booking rejected.");
        } else if (dialog.kind === "changes") {
            if (!text.trim()) {
                setToast({
                    type: "error",
                    message: "Please say what should change.",
                });
                return;
            }
            update(active.id, { status: "changes", note: text.trim() });
            finish("Your change request was sent.");
        } else if (role !== "admin" && text.trim()) {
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
    }

    return (
        <main className="min-h-screen bg-white px-4 pb-16 text-gray-900 dark:bg-gray-950 dark:text-gray-100 sm:px-6 lg:px-12">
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

                <div className="mb-5 flex flex-wrap justify-center gap-2">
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
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {visible.map((booking) => {
                            const TypeIcon =
                                booking.type === "Online" ? Video : MapPin;

                            return (
                                <article
                                    key={booking.id}
                                    className="group relative min-w-0 overflow-hidden rounded-2xl border border-gray-200 transition duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg dark:border-gray-700 dark:hover:border-gray-600"
                                >
                                    <Link
                                        href={`/properties/${booking.id}`}
                                        aria-label={`View ${booking.property}`}
                                        className="absolute inset-0 z-10 cursor-pointer"
                                    />

                                    <div className="relative h-64 w-full overflow-hidden bg-gray-100 dark:bg-gray-800 md:h-60">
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
                                            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${statusStyles[booking.status].className}`}
                                        >
                                            {statusStyles[booking.status].label}
                                        </span>
                                    </div>

                                    <div className="pointer-events-none relative z-20 min-w-0 p-4">
                                        <h2 className="truncate text-lg font-bold">
                                            {booking.property}
                                        </h2>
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
                                                />
                                                {booking.rating} (
                                                {booking.reviews})
                                            </span>
                                        </p>

                                        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-sm dark:border-gray-700">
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

                                        {booking.note && (
                                            <p className="mt-4 rounded-xl bg-gray-100 p-3 text-sm dark:bg-gray-800">
                                                <span className="font-semibold">
                                                    Note:
                                                </span>{" "}
                                                {booking.note}
                                            </p>
                                        )}

                                        <div className="pointer-events-auto relative z-30 mt-4 flex flex-wrap justify-center gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
                                            {role !== "seeker" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        className={primary}
                                                        disabled={
                                                            booking.status ===
                                                            "accepted"
                                                        }
                                                        onClick={() => {
                                                            update(booking.id, {
                                                                status: "accepted",
                                                                note: "",
                                                            });
                                                            finish(
                                                                "Booking accepted.",
                                                            );
                                                        }}
                                                    >
                                                        Accept
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={secondary}
                                                        onClick={() =>
                                                            open(
                                                                "changes",
                                                                booking.id,
                                                            )
                                                        }
                                                    >
                                                        Ask for changes
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`${secondary} text-red-600`}
                                                        onClick={() =>
                                                            open(
                                                                "reject",
                                                                booking.id,
                                                            )
                                                        }
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}

                                            {role !== "advertiser" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        className={primary}
                                                        onClick={() =>
                                                            open(
                                                                "edit",
                                                                booking.id,
                                                            )
                                                        }
                                                    >
                                                        <Pencil size={15} />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`${secondary} text-red-600`}
                                                        onClick={() =>
                                                            open(
                                                                "delete",
                                                                booking.id,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 size={15} />
                                                        Delete
                                                    </button>
                                                </>
                                            )}

                                            <button
                                                type="button"
                                                className={secondary}
                                                onClick={() =>
                                                    open("chat", booking.id)
                                                }
                                            >
                                                <MessageCircle size={15} />
                                                Chat ({booking.chat.length})
                                            </button>
                                        </div>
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

                        {dialog.kind === "chat" && (
                            <>
                                <div className="max-h-72 min-h-32 space-y-3 overflow-y-auto">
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
                                </div>

                                {role !== "admin" && (
                                    <>
                                        <div className="flex gap-2">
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
                                            className="text-center text-sm font-semibold underline"
                                        >
                                            Continue in Messages
                                        </Link>
                                    </>
                                )}
                            </>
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
        <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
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
                    className="inline-flex cursor-pointer items-center justify-center rounded-full bg-gray-100 px-5 py-2 text-sm font-semibold dark:bg-gray-800 dark:text-white"
                >
                    Done
                </Link>
            </div>
        </header>
    );
}