"use client";

import {
    useCallback,
    useEffect,
    useState,
    type CSSProperties,
    type FormEvent,
} from "react";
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
import { supabase } from "../lib/supabase/client";

type Member = "seeker" | "advertiser";
type Role = Member | "admin";
type Status = "pending" | "accepted" | "rejected" | "changes";
type TourType = "In-person" | "Online";

type Person = {
    name: string;
    image: string;
    verified: boolean;
};

type ChatMessage = {
    id: string;
    senderId: string;
    from: Role;
    text: string;
    time: string;
    createdAt: string;
};

type Booking = {
    id: string;
    propertyId: number;
    userId: string;
    ownerId: string | null;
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
    email: string;
    phone: string;
    message: string;
    chat: ChatMessage[];
};

type TourBookingRow = {
    id: string;
    property_id: number;
    user_id: string;
    tour_date: string;
    tour_time: string;
    tour_type: TourType;
    name: string;
    email: string;
    phone: string;
    message: string;
    status: Status;
    note: string;
    note_from: Role | null;
    created_at: string;
    updated_at: string;
};

type PropertyRow = {
    id: number;
    title: string;
    location: string | null;
    image: string;
    price: string;
    price_period: string;
    rating: string;
    reviews: number;
    owner_id: string | null;
    host_name: string | null;
    host_image: string | null;
};

type ContactRow = {
    id: string;
    full_name: string;
    avatar_url: string | null;
    account_type: Role;
    is_verified: boolean;
};

type MessageRow = {
    id: string;
    sender_id: string;
    recipient_id: string;
    property_id: number | null;
    booking_id: string | null;
    content: string;
    is_read: boolean;
    created_at: string;
};

type ProfileRow = {
    full_name: string;
    account_type: Role;
    avatar_url: string | null;
};

type Dialog =
    | {
    kind: "edit" | "delete" | "reject" | "changes" | "chat" | "note";
    id: string;
    noteMode?: "add" | "edit" | "reply";
}
    | null;

const fallbackRoomImage =
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85";

const fallbackSeekerImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85";

const fallbackAdvertiserImage =
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=85";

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

function getErrorMessage(error: unknown, fallback: string) {
    if (error instanceof Error) return error.message;

    if (
        typeof error === "object" &&
        error !== null &&
        "message" in error
    ) {
        return String((error as { message: unknown }).message);
    }

    return fallback;
}

function mapBooking(
    row: TourBookingRow,
    property: PropertyRow | undefined,
    contacts: Map<string, ContactRow>,
    messages: MessageRow[],
): Booking {
    const ownerId = property?.owner_id ?? null;
    const seekerContact = contacts.get(row.user_id);
    const advertiserContact = ownerId ? contacts.get(ownerId) : undefined;

    const chat: ChatMessage[] = [...messages]
        .sort((first, second) => first.created_at.localeCompare(second.created_at))
        .map((message) => {
            const from: Role =
                message.sender_id === row.user_id
                    ? "seeker"
                    : message.sender_id === ownerId
                        ? "advertiser"
                        : "admin";

            return {
                id: message.id,
                senderId: message.sender_id,
                from,
                text: message.content,
                time: new Date(message.created_at).toLocaleTimeString("en", {
                    hour: "numeric",
                    minute: "2-digit",
                }),
                createdAt: message.created_at,
            };
        });

    return {
        id: row.id,
        propertyId: row.property_id,
        userId: row.user_id,
        ownerId,
        property: property?.title ?? "StayFinder listing",
        location: property?.location ?? "Accra, Ghana",
        image: property?.image ?? fallbackRoomImage,
        price: property?.price ?? "",
        pricePeriod: property?.price_period ?? "",
        rating: property?.rating ?? "0.0",
        reviews: property?.reviews ?? 0,
        seeker: seekerContact?.full_name ?? row.name,
        advertiser:
            advertiserContact?.full_name ?? property?.host_name ?? "StayFinder host",
        date: row.tour_date,
        time: row.tour_time,
        type: row.tour_type,
        status: row.status,
        seekerImage: seekerContact?.avatar_url ?? fallbackSeekerImage,
        seekerVerified: Boolean(seekerContact?.is_verified),
        advertiserImage:
            advertiserContact?.avatar_url ??
            property?.host_image ??
            fallbackAdvertiserImage,
        advertiserVerified: Boolean(advertiserContact?.is_verified),
        note: row.note ?? "",
        noteFrom: row.note_from ?? null,
        email: row.email,
        phone: row.phone,
        message: row.message,
        chat,
    };
}

export default function BookingsPage() {
    const [userId, setUserId] = useState<string | null>(null);
    const [role, setRole] = useState<Role>("seeker");
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isBookingsLoading, setIsBookingsLoading] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [filter, setFilter] = useState<Status | "all">("all");
    const [dialog, setDialog] = useState<Dialog>(null);
    const [menuOpen, setMenuOpen] = useState<string | null>(null);
    const [text, setText] = useState("");
    const [chatText, setChatText] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{
        type: ToastType;
        message: string;
    } | null>(null);

    useEffect(() => {
        let isCancelled = false;

        supabase.auth.getSession().then(({ data }) => {
            if (isCancelled) return;
            setUserId(data.session?.user.id ?? null);
            setIsAuthLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (isCancelled) return;
            setUserId(session?.user.id ?? null);
            setIsAuthLoading(false);
        });

        return () => {
            isCancelled = true;
            subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!userId) {
            setRole("seeker");
            setIsProfileLoading(false);
            return;
        }

        let isCancelled = false;
        const activeUserId = userId;
        setIsProfileLoading(true);

        async function loadProfile() {
            const { data, error } = await supabase
                .from("profiles")
                .select("full_name,account_type,avatar_url")
                .eq("id", activeUserId)
                .maybeSingle();

            if (isCancelled) return;

            if (error) {
                setLoadError(getErrorMessage(error, "Unable to load profile."));
                setIsProfileLoading(false);
                return;
            }

            const profile = data as ProfileRow | null;
            setRole(
                profile?.account_type === "advertiser" ||
                profile?.account_type === "admin"
                    ? profile.account_type
                    : "seeker",
            );
            setIsProfileLoading(false);
        }

        loadProfile();

        return () => {
            isCancelled = true;
        };
    }, [userId]);

    const loadBookings = useCallback(async () => {
        if (!userId || isProfileLoading) return;

        setIsBookingsLoading(true);
        setLoadError("");

        try {
            const { data: bookingData, error: bookingError } = await supabase
                .from("tour_bookings")
                .select("*")
                .order("created_at", { ascending: false });

            if (bookingError) throw bookingError;

            const rows = (bookingData ?? []) as TourBookingRow[];

            if (rows.length === 0) {
                setBookings([]);
                return;
            }

            const propertyIds = Array.from(
                new Set(rows.map((row) => row.property_id)),
            );

            const { data: propertyData, error: propertyError } = await supabase
                .from("properties")
                .select(
                    "id,title,location,image,price,price_period,rating,reviews,owner_id,host_name,host_image",
                )
                .in("id", propertyIds);

            if (propertyError) throw propertyError;

            const properties = new Map<number, PropertyRow>(
                ((propertyData ?? []) as PropertyRow[]).map(
                    (property) => [property.id, property] as const,
                ),
            );

            const ownerIds = Array.from(
                new Set(
                    rows
                        .map((row) => properties.get(row.property_id)?.owner_id)
                        .filter((id): id is string => Boolean(id)),
                ),
            );

            const contactIds = Array.from(
                new Set([...rows.map((row) => row.user_id), ...ownerIds]),
            );
            const bookingIds = rows.map((row) => row.id);

            const [contactResult, messageResult] = await Promise.all([
                supabase
                    .from("booking_contacts")
                    .select("*")
                    .in("id", contactIds),
                supabase
                    .from("messages")
                    .select("*")
                    .in("booking_id", bookingIds)
                    .order("created_at", { ascending: true }),
            ]);

            if (contactResult.error) throw contactResult.error;
            if (messageResult.error) throw messageResult.error;

            const contacts = new Map<string, ContactRow>(
                ((contactResult.data ?? []) as ContactRow[]).map(
                    (contact) => [contact.id, contact] as const,
                ),
            );

            const messagesByBooking = new Map<string, MessageRow[]>();

            for (const message of (messageResult.data ?? []) as MessageRow[]) {
                if (!message.booking_id) continue;

                const existing = messagesByBooking.get(message.booking_id) ?? [];
                existing.push(message);
                messagesByBooking.set(message.booking_id, existing);
            }

            setBookings(
                rows.map((row) =>
                    mapBooking(
                        row,
                        properties.get(row.property_id),
                        contacts,
                        messagesByBooking.get(row.id) ?? [],
                    ),
                ),
            );
        } catch (error) {
            setLoadError(getErrorMessage(error, "Unable to load bookings."));
        } finally {
            setIsBookingsLoading(false);
        }
    }, [userId, isProfileLoading]);

    useEffect(() => {
        void loadBookings();
    }, [loadBookings]);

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

    function bookingRoleOf(booking: Booking): Role {
        if (role === "admin") return "admin";
        if (booking.ownerId === userId) return "advertiser";
        if (booking.userId === userId) return "seeker";
        return role;
    }

    function isBookingParticipant(booking: Booking) {
        return (
            role === "admin" ||
            booking.userId === userId ||
            booking.ownerId === userId
        );
    }

    function canRespondToBooking(booking: Booking) {
        return role === "admin" || booking.ownerId === userId;
    }

    function canEditBooking(booking: Booking) {
        const bookingRole = bookingRoleOf(booking);

        return (
            bookingRole === "admin" ||
            (bookingRole === "seeker" &&
                booking.userId === userId &&
                booking.status !== "accepted")
        );
    }

    function canDeleteBooking(booking: Booking) {
        const bookingRole = bookingRoleOf(booking);

        if (bookingRole === "admin" || booking.ownerId === userId) return true;

        return (
            bookingRole === "seeker" &&
            booking.userId === userId &&
            booking.status !== "accepted"
        );
    }

    function isNoteSender(booking: Booking) {
        if (!booking.note.trim() || !isBookingParticipant(booking)) return false;

        const sender = noteSenderOf(booking);

        if (sender === "admin") return role === "admin";
        if (sender === "seeker") return booking.userId === userId;
        return booking.ownerId === userId;
    }

    function isNoteReceiver(booking: Booking) {
        return (
            Boolean(booking.note.trim()) &&
            isBookingParticipant(booking) &&
            !isNoteSender(booking)
        );
    }

    function open(
        kind: NonNullable<Dialog>["kind"],
        id: string,
        noteMode?: "add" | "edit" | "reply",
    ) {
        const booking = bookings.find((item) => item.id === id);
        setText(
            kind === "note" && noteMode === "edit"
                ? (booking?.note ?? "")
                : "",
        );

        if (kind === "chat") {
            setChatText("");
        }

        setMenuOpen(null);
        setDialog({ kind, id, noteMode });
    }

    function finish(message: string) {
        setDialog(null);
        setToast({ type: "success", message });
    }

    async function acceptBooking(booking: Booking) {
        if (!canRespondToBooking(booking) || booking.status === "accepted") return;

        setMenuOpen(null);
        setIsSubmitting(true);

        try {
            const { error } = await supabase
                .from("tour_bookings")
                .update({
                    status: "accepted",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", booking.id);

            if (error) throw error;

            await loadBookings();
            setToast({ type: "success", message: "Booking accepted." });
        } catch (error) {
            setToast({
                type: "error",
                message: getErrorMessage(error, "Unable to accept booking."),
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    async function sendChatMessage() {
        if (!active || !chatText.trim() || isSubmitting || !userId) return;

        const bookingRole = bookingRoleOf(active);

        if (bookingRole === "admin") return;

        if (!isBookingParticipant(active)) {
            setToast({
                type: "error",
                message: "You cannot chat on this booking.",
            });
            return;
        }

        const recipientId =
            active.userId === userId ? active.ownerId : active.userId;

        if (!recipientId || recipientId === userId) {
            setToast({
                type: "error",
                message: "The other person is not available for this booking.",
            });
            return;
        }

        setIsSubmitting(true);

        try {
            const { error } = await supabase.from("messages").insert({
                sender_id: userId,
                recipient_id: recipientId,
                property_id: active.propertyId,
                booking_id: active.id,
                content: chatText.trim(),
            });

            if (error) throw error;

            setChatText("");
            await loadBookings();
        } catch (error) {
            setToast({
                type: "error",
                message: getErrorMessage(error, "Unable to send message."),
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;

        if (!dialog || !active || !userId) return;

        if (dialog.kind === "chat") {
            await sendChatMessage();
            return;
        }

        const bookingRole = bookingRoleOf(active);
        setIsSubmitting(true);

        try {
            if (dialog.kind === "edit") {
                if (!canEditBooking(active)) {
                    throw new Error("You cannot edit this booking.");
                }

                const data = new FormData(form);
                const { error } = await supabase
                    .from("tour_bookings")
                    .update({
                        tour_date: String(data.get("date")),
                        tour_time: String(data.get("time")),
                        tour_type: String(data.get("type")) as TourType,
                        status: "pending",
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", active.id);

                if (error) throw error;

                await loadBookings();
                finish("Booking updated and sent for review.");
            } else if (dialog.kind === "delete") {
                if (!canDeleteBooking(active)) {
                    throw new Error("You cannot delete this booking.");
                }

                const { error } = await supabase
                    .from("tour_bookings")
                    .delete()
                    .eq("id", active.id);

                if (error) throw error;

                await loadBookings();
                finish("Booking deleted.");
            } else if (dialog.kind === "reject") {
                if (!canRespondToBooking(active)) {
                    throw new Error("You cannot reject this booking.");
                }

                const reason = text.trim();
                const { error } = await supabase
                    .from("tour_bookings")
                    .update({
                        status: "rejected",
                        note: reason ? reason : active.note,
                        note_from: reason
                            ? bookingRole
                            : (active.noteFrom ?? null),
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", active.id);

                if (error) throw error;

                await loadBookings();
                finish("Booking rejected.");
            } else if (dialog.kind === "changes") {
                if (!canRespondToBooking(active)) {
                    throw new Error("You cannot request changes for this booking.");
                }

                if (!text.trim()) {
                    setToast({
                        type: "error",
                        message: "Please say what should change.",
                    });
                    return;
                }

                const { error } = await supabase
                    .from("tour_bookings")
                    .update({
                        status: "changes",
                        note: text.trim(),
                        note_from: bookingRole,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", active.id);

                if (error) throw error;

                await loadBookings();
                finish("Your change request was sent.");
            } else if (dialog.kind === "note") {
                if (!isBookingParticipant(active)) {
                    throw new Error("You cannot add a note to this booking.");
                }

                if (!text.trim()) {
                    setToast({
                        type: "error",
                        message: "Please write a note.",
                    });
                    return;
                }

                const { error } = await supabase
                    .from("tour_bookings")
                    .update({
                        note: text.trim(),
                        note_from: bookingRole,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", active.id);

                if (error) throw error;

                await loadBookings();
                finish(
                    dialog.noteMode === "reply"
                        ? "Your reply was sent."
                        : dialog.noteMode === "edit"
                            ? "Your note was updated."
                            : "Your note was added.",
                );
            }
        } catch (error) {
            setToast({
                type: "error",
                message: getErrorMessage(error, "Something went wrong."),
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    if (isAuthLoading || isProfileLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
                <p className="text-sm text-gray-500">Loading bookings...</p>
            </main>
        );
    }

    if (!userId) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-5 text-center dark:bg-gray-950">
                <h1 className="text-2xl font-bold">Log in to view bookings</h1>
                <p className="text-sm text-gray-500">
                    Your bookings are only visible after you log in.
                </p>
                <Link href="/properties" className={primary}>
                    Browse properties
                </Link>
            </main>
        );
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
                </div>

                {loadError && (
                    <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                        {loadError}{" "}
                        <button
                            type="button"
                            onClick={() => void loadBookings()}
                            className="font-semibold underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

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

                {isBookingsLoading && bookings.length === 0 ? (
                    <p className="py-16 text-center text-gray-500 dark:text-gray-400">
                        Loading bookings...
                    </p>
                ) : visible.length === 0 ? (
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
                            const bookingRole = bookingRoleOf(booking);
                            const hasNote = booking.note.trim().length > 0;
                            const noteSender = noteSenderOf(booking);
                            const noteName = noteSenderName(booking);
                            const senderNote = isNoteSender(booking);
                            const receiverNote = isNoteReceiver(booking);
                            const participant = isBookingParticipant(booking);
                            const statusMessage =
                                booking.status === "accepted"
                                    ? bookingRole === "advertiser"
                                        ? "You accepted this booking. It's confirmed!"
                                        : bookingRole === "seeker"
                                            ? "The advertiser accepted your booking. It's all set!"
                                            : "The advertiser accepted this booking."
                                    : booking.status === "rejected"
                                        ? bookingRole === "advertiser"
                                            ? "You rejected this booking."
                                            : bookingRole === "seeker"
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
                                        href={`/properties/${booking.propertyId}`}
                                        aria-label={`View ${booking.property}`}
                                        className="relative block h-64 w-full overflow-hidden rounded-t-2xl bg-gray-100 dark:bg-gray-800 md:h-60"
                                    >
                                        <img
                                            src={booking.image || fallbackRoomImage}
                                            alt={`Room at ${booking.property}`}
                                            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            onError={(event) => {
                                                const image = event.currentTarget;
                                                image.onerror = null;
                                                image.src = fallbackRoomImage;
                                            }}
                                        />
                                        <span
                                            className="absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-md"
                                            style={
                                                statusBadgeStyles[booking.status]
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
                                                    {participant && !hasNote && (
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

                                                    {senderNote && (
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

                                                    {receiverNote && (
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

                                                    {canRespondToBooking(booking) && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    booking.status ===
                                                                    "accepted" ||
                                                                    isSubmitting
                                                                }
                                                                onClick={() =>
                                                                    acceptBooking(
                                                                        booking,
                                                                    )
                                                                }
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

                                                    {canEditBooking(booking) && (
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
                                                    )}

                                                    {canDeleteBooking(booking) && (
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
                                                    )}

                                                    {participant && (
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
                                                    )}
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
                                                bookingRole === "admin"
                                                    ? "grid-cols-2"
                                                    : "grid-cols-1"
                                            } gap-3 border-t border-gray-100 pt-4 dark:border-gray-700`}
                                        >
                                            {(bookingRole === "seeker" ||
                                                bookingRole === "admin") && (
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

                                            {(bookingRole === "advertiser" ||
                                                bookingRole === "admin") && (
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

                                        {hasNote ? (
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
                                        ) : statusMessage ? (
                                            <p
                                                className={`mt-4 rounded-xl p-3 text-sm font-medium ${
                                                    booking.status === "accepted"
                                                        ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                }`}
                                            >
                                                {statusMessage}
                                            </p>
                                        ) : (
                                            <p className="mt-4 rounded-xl bg-gray-100 p-3 text-sm italic text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                {bookingRole === "advertiser"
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
                                            bookingRoleOf(active) === "admin"
                                                ? "Booking chat"
                                                : `Chat with ${
                                                    bookingRoleOf(active) === "seeker"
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

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={primary}
                                >
                                    {isSubmitting ? "Saving..." : "Save changes"}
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
                                    disabled={isSubmitting}
                                    className="cursor-pointer rounded-full bg-red-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {isSubmitting ? "Deleting..." : "Delete booking"}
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
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={primary}
                                >
                                    {isSubmitting
                                        ? "Sending..."
                                        : dialog.kind === "reject"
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
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={primary}
                                >
                                    {isSubmitting
                                        ? "Saving..."
                                        : dialog.noteMode === "edit"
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
                                    {active.chat.map((message) => {
                                        const isOwnMessage =
                                            message.senderId === userId;

                                        return (
                                            <div
                                                key={message.id}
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
                                                    {bookingRoleOf(active) ===
                                                        "admin" &&
                                                        `${

                                                            message.from ===
                                                            "seeker"
                                                                ? active.seeker
                                                                : message.from ===
                                                                "advertiser"
                                                                    ? active.advertiser
                                                                    : "Admin"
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

                                {bookingRoleOf(active) !== "admin" && (
                                    <div className="flex shrink-0 gap-2">
                                        <input
                                            type="text"
                                            value={chatText}
                                            onChange={(event) =>
                                                setChatText(event.target.value)
                                            }
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter") {
                                                    event.preventDefault();
                                                    void sendChatMessage();
                                                }
                                            }}
                                            aria-label="Write a message"
                                            placeholder="Write a message..."
                                            autoComplete="off"
                                            autoFocus
                                            disabled={isSubmitting}
                                            className={field}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => void sendChatMessage()}
                                            disabled={
                                                isSubmitting || !chatText.trim()
                                            }
                                            aria-label="Send"
                                            className={primary}
                                        >
                                            <Send size={16} />
                                        </button>
                                    </div>
                                )}

                                <Link
                                    href={
                                        bookingRoleOf(active) === "admin"
                                            ? `/messages?booking=${active.id}`
                                            : `/messages?booking=${active.id}&as=${bookingRoleOf(active)}`
                                    }
                                    className="shrink-0 text-center text-sm font-semibold underline"
                                >
                                    Open chat page
                                </Link>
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