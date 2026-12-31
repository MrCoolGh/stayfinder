"use client";

import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import {
    ArrowLeft,
    Bell,
    Bot,
    BriefcaseBusiness,
    CalendarDays,
    CircleHelp,
    Heart,
    House,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageCircle,
    MessageSquare,
    Plus,
    Search,
    Send,
    Settings,
    UserCircle,
    X,
} from "lucide-react";
import ThemeToggle from "../components/theme-toggle";
import logo from "../image/stayfinder_icon.svg";
import { supabase } from "../lib/supabase/client";

type Role = "seeker" | "advertiser" | "admin";

type ChatMessage = {
    id: string;
    text: string;
    time: string;
    sentByMe: boolean;
    createdAt: string;
    isRead: boolean;
};

type Conversation = {
    id: string;
    contactId: string | null;
    name: string;
    image: string;
    isVerified: boolean;
    isAdmin?: boolean;
    isAssistant?: boolean;
    property: string;
    propertyId: number | null;
    lastMessage: string;
    time: string;
    unread: number;
    messages: ChatMessage[];
};

type MessageContact = {
    id: string;
    name: string;
    image: string;
    isVerified: boolean;
    isAdmin: boolean;
};

type NotificationItem = {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
};

type MessageRow = {
    id: string;
    sender_id: string;
    recipient_id: string;
    property_id: number | null;
    content: string;
    is_read: boolean;
    created_at: string;
};

type MessageContactRow = {
    id: string;
    name: string | null;
    image: string | null;
    account_type: string | null;
    is_admin: boolean;
    is_verified: boolean;
};

type MessagePropertyRow = {
    id: number;
    owner_id: string | null;
    title: string;
    image: string;
    host_name: string | null;
    host_image: string | null;
};

type NotificationRow = {
    id: string;
    title: string;
    message: string | null;
    is_read: boolean;
    created_at: string;
};

type TourBookingWithPropertyRow = {
    id: string;
    user_id: string;
    property_id: number;
    name: string;
    properties:
        | {
        id: number;
        title: string;
        owner_id: string | null;
        host_name: string | null;
        host_image: string | null;
    }
        | {
        id: number;
        title: string;
        owner_id: string | null;
        host_name: string | null;
        host_image: string | null;
    }[]
        | null;
};

const profileImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=85";

const assistantConversation: Conversation = {
    id: "assistant",
    contactId: null,
    name: "StayFinder AI Assistant",
    image: "",
    isVerified: true,
    isAssistant: true,
    property: "24/7 StayFinder help",
    propertyId: null,
    lastMessage: "Ask me anything about using StayFinder.",
    time: "24/7",
    unread: 0,
    messages: [
        {
            id: "assistant-welcome",
            text: "Hi! I’m the StayFinder assistant. Ask me about finding accommodation, contacting a host, booking a tour, or using the site.",
            time: "24/7",
            sentByMe: false,
            createdAt: "",
            isRead: true,
        },
    ],
};

function getConversationKey(contactId: string, propertyId: number | null) {
    return `${contactId}:${propertyId ?? "general"}`;
}

function formatMessageTime(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en", {
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}

function mapMessageRow(row: MessageRow, currentUserId: string): ChatMessage {
    return {
        id: row.id,
        text: row.content,
        time: formatMessageTime(row.created_at),
        sentByMe: row.sender_id === currentUserId,
        createdAt: row.created_at,
        isRead: row.is_read,
    };
}

function buildConversations(
    messages: MessageRow[],
    contacts: MessageContactRow[],
    properties: MessagePropertyRow[],
    bookings: TourBookingWithPropertyRow[],
    currentUserId: string,
): Conversation[] {
    const groupedMessages = new Map<string, MessageRow[]>();

    messages.forEach((row) => {
        const otherUserId =
            row.sender_id === currentUserId
                ? row.recipient_id
                : row.sender_id;

        if (otherUserId === currentUserId) return;

        const key = getConversationKey(otherUserId, row.property_id);
        const group = groupedMessages.get(key) ?? [];
        group.push(row);
        groupedMessages.set(key, group);
    });

    return Array.from(groupedMessages.entries())
        .map(([id, rows]) => {
            const sortedRows = [...rows].sort((firstRow, secondRow) =>
                firstRow.created_at.localeCompare(secondRow.created_at),
            );
            const firstRow = sortedRows[0];
            const otherUserId =
                firstRow.sender_id === currentUserId
                    ? firstRow.recipient_id
                    : firstRow.sender_id;
            const propertyId = firstRow.property_id;
            const contact = contacts.find((item) => item.id === otherUserId);
            const property =
                properties.find((item) => item.id === propertyId) ??
                properties.find((item) => item.owner_id === otherUserId);
            const booking = bookings.find(
                (item) =>
                    item.property_id === propertyId &&
                    (item.user_id === otherUserId ||
                        property?.owner_id === otherUserId),
            );
            const isBookingSeeker = booking?.user_id === otherUserId;
            const name =
                contact?.name ||
                (isBookingSeeker ? booking?.name : property?.host_name) ||
                "StayFinder user";
            const image =
                contact?.image || property?.host_image || profileImage;
            const conversationMessages = sortedRows.map((row) =>
                mapMessageRow(row, currentUserId),
            );
            const lastRow = sortedRows[sortedRows.length - 1];

            return {
                id,
                contactId: otherUserId,
                name,
                image,
                isVerified: contact?.is_verified ?? false,
                isAdmin: contact?.is_admin ?? false,
                property:
                    property?.title ??
                    (contact?.is_admin
                        ? "StayFinder Admin"
                        : "Property conversation"),
                propertyId,
                lastMessage: lastRow.content,
                time: formatMessageTime(lastRow.created_at),
                unread: conversationMessages.filter(
                    (message) => !message.sentByMe && !message.isRead,
                ).length,
                messages: conversationMessages,
            };
        })
        .sort((firstConversation, secondConversation) => {
            const firstLastMessage =
                firstConversation.messages[
                firstConversation.messages.length - 1
                    ]?.createdAt ?? "";
            const secondLastMessage =
                secondConversation.messages[
                secondConversation.messages.length - 1
                    ]?.createdAt ?? "";

            return secondLastMessage.localeCompare(firstLastMessage);
        });
}

function VerifiedBadge({
                           color,
                           label,
                       }: {
    color: string;
    label: string;
}) {
    return (
        <svg
            viewBox="0 0 24 24"
            role="img"
            aria-label={label}
            className="h-4 w-4"
        >
            <path
                fill={color}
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

function UserAvatar({
                        conversation,
                    }: {
    conversation: Conversation | MessageContact;
}) {
    if ("isAssistant" in conversation && conversation.isAssistant) {
        return (
            <span className="relative block h-12 w-12 shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-gray-900">
                    <Bot size={23} />
                </span>
                <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 dark:bg-gray-900">
                    <VerifiedBadge
                        color="#16A34A"
                        label="Verified AI assistant"
                    />
                </span>
            </span>
        );
    }

    const isAdmin = "isAdmin" in conversation && conversation.isAdmin;

    return (
        <span className="relative block h-12 w-12 shrink-0">
            <img
                src={conversation.image}
                alt={conversation.name}
                className={`h-12 w-12 rounded-full object-cover ${
                    isAdmin ? "border-2 border-yellow-400 p-0.5" : ""
                }`}
            />
            {conversation.isVerified && (
                <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 dark:bg-gray-900">
                    <VerifiedBadge
                        color={isAdmin ? "#DC2626" : "#4BA3F2"}
                        label={isAdmin ? "Verified admin" : "Verified user"}
                    />
                </span>
            )}
        </span>
    );
}

function NewChatModal({
                          onClose,
                          contacts,
                          onSelectContact,
                      }: {
    onClose: () => void;
    contacts: MessageContact[];
    onSelectContact: (contact: MessageContact) => void;
}) {
    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-4 py-5"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="new-chat-title"
                className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:bg-gray-900"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <h2 id="new-chat-title" className="text-lg font-bold">
                            Start a new chat
                        </h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Choose an admin or property host to message.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close new chat"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="mt-5 space-y-2">
                    {contacts.length > 0 ? (
                        contacts.map((contact) => (
                            <button
                                key={contact.id}
                                type="button"
                                onClick={() => onSelectContact(contact)}
                                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-yellow-400 hover:bg-yellow-50 dark:border-gray-700 dark:hover:border-yellow-500 dark:hover:bg-yellow-950/30"
                            >
                                <UserAvatar conversation={contact} />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-semibold">
                                        {contact.name}
                                    </span>
                                    <span className="block text-xs text-gray-500 dark:text-gray-400">
                                        {contact.isAdmin
                                            ? "StayFinder admin"
                                            : "Property host"}
                                    </span>
                                </span>
                            </button>
                        ))
                    ) : (
                        <p className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                            No contacts are available yet.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default function MessagesPage() {
    const router = useRouter();
    const [currentUser, setCurrentUser] = useState<{
        id: string;
        email: string | null;
    } | null>(null);
    const [role, setRole] = useState<Role>("seeker");
    const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [conversations, setConversations] = useState<Conversation[]>([
        assistantConversation,
    ]);
    const [messageContacts, setMessageContacts] = useState<MessageContact[]>([]);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isLoadingMessages, setIsLoadingMessages] = useState(true);
    const [selectedConversationId, setSelectedConversationId] = useState<
        string | null
    >(null);
    const [conversationSearch, setConversationSearch] = useState("");
    const [messageText, setMessageText] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [chatError, setChatError] = useState("");

    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const currentUserId = currentUser?.id ?? null;
    const isAdmin = Boolean(currentUser) && role === "admin";
    const canManageListings =
        Boolean(currentUser) &&
        (role === "advertiser" || role === "admin");

    useEffect(() => {
        function applySession(session: Session | null) {
            setCurrentUser(
                session
                    ? {
                        id: session.user.id,
                        email: session.user.email ?? null,
                    }
                    : null,
            );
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
        if (!currentUserId) {
            setRole("seeker");
            setProfileAvatar(null);
            setIsProfileLoading(false);
            return;
        }

        let isCancelled = false;
        setRole("seeker");
        setIsProfileLoading(true);

        supabase
            .from("profiles")
            .select("avatar_url,account_type")
            .eq("id", currentUserId)
            .maybeSingle()
            .then(({ data, error }) => {
                if (isCancelled) return;

                if (error) {
                    console.error(error.message);
                }

                const accountType = data?.account_type as Role | undefined;

                setProfileAvatar(data?.avatar_url ?? null);
                setRole(
                    accountType === "advertiser" || accountType === "admin"
                        ? accountType
                        : "seeker",
                );
                setIsProfileLoading(false);
            });

        return () => {
            isCancelled = true;
        };
    }, [currentUserId]);

    useEffect(() => {
        setConversations([assistantConversation]);
        setSelectedConversationId(null);
    }, [currentUserId]);

    useEffect(() => {
        if (!currentUserId) {
            setConversations([assistantConversation]);
            setMessageContacts([]);
            setNotifications([]);
            setIsLoadingMessages(false);
            return;
        }

        const activeUserId = currentUserId;
        let isCancelled = false;

        async function loadSupabaseData() {
            setIsLoadingMessages(true);

            const [
                messagesResult,
                notificationsResult,
                contactsResult,
                propertiesResult,
                bookingsResult,
            ] = await Promise.all([
                supabase
                    .from("messages")
                    .select("*")
                    .or(
                        `sender_id.eq.${activeUserId},recipient_id.eq.${activeUserId}`,
                    )
                    .order("created_at", { ascending: true }),
                supabase
                    .from("notifications")
                    .select("*")
                    .eq("user_id", activeUserId)
                    .order("created_at", { ascending: false }),
                supabase.from("message_contacts").select("*"),
                supabase
                    .from("properties")
                    .select("id,owner_id,title,image,host_name,host_image"),
                supabase
                    .from("tour_bookings")
                    .select(
                        "id,user_id,property_id,name,properties(id,title,owner_id,host_name,host_image)",
                    ),
            ]);

            if (isCancelled) return;

            if (messagesResult.error) {
                console.error(messagesResult.error.message);
            }

            if (notificationsResult.error) {
                console.error(notificationsResult.error.message);
            }

            if (contactsResult.error) {
                console.error(contactsResult.error.message);
            }

            if (propertiesResult.error) {
                console.error(propertiesResult.error.message);
            }

            if (bookingsResult.error) {
                console.error(bookingsResult.error.message);
            }

            const messageRows = (messagesResult.data ?? []) as MessageRow[];
            const contactRows = (contactsResult.data ?? []) as MessageContactRow[];
            const propertyRows = (propertiesResult.data ?? []) as MessagePropertyRow[];
            const bookingRows = (bookingsResult.data ?? []) as unknown as TourBookingWithPropertyRow[];
            const notificationRows = (notificationsResult.data ?? []) as NotificationRow[];

            const builtConversations = buildConversations(
                messageRows,
                contactRows,
                propertyRows,
                bookingRows,
                activeUserId,
            );

            setConversations((current) => {
                const emptyConversations = current.filter(
                    (conversation) =>
                        !conversation.isAssistant &&
                        conversation.messages.length === 0,
                );
                const builtIds = new Set(
                    builtConversations.map((conversation) => conversation.id),
                );

                return [
                    assistantConversation,
                    ...builtConversations,
                    ...emptyConversations.filter(
                        (conversation) => !builtIds.has(conversation.id),
                    ),
                ];
            });

            setMessageContacts(
                contactRows
                    .map((row) => ({
                        id: row.id,
                        name: row.name || "StayFinder user",
                        image: row.image || profileImage,
                        isVerified: row.is_verified,
                        isAdmin: row.is_admin,
                    }))
                    .filter((contact) => contact.id !== activeUserId),
            );

            setNotifications(
                notificationRows.map((row) => ({
                    id: row.id,
                    title: row.title,
                    message: row.message ?? "",
                    isRead: row.is_read,
                })),
            );

            setIsLoadingMessages(false);
        }

        function handleFocus() {
            void loadSupabaseData();
        }

        void loadSupabaseData();
        window.addEventListener("focus", handleFocus);

        return () => {
            isCancelled = true;
            window.removeEventListener("focus", handleFocus);
        };
    }, [currentUserId]);

    useEffect(() => {
        if (!currentUser || isLoadingMessages) return;

        const activeUserId = currentUser.id;
        const params = new URLSearchParams(window.location.search);
        const bookingId = params.get("booking");

        if (!bookingId) return;

        const activeBookingId = bookingId;
        let isCancelled = false;

        async function openBookingChat() {
            const { data, error } = await supabase
                .from("tour_bookings")
                .select(
                    "id,user_id,property_id,name,properties(id,title,owner_id,host_name,host_image)",
                )
                .eq("id", activeBookingId)
                .maybeSingle();

            if (isCancelled || error || !data) {
                if (error) console.error(error.message);
                return;
            }

            const booking = data as unknown as TourBookingWithPropertyRow;
            const property = Array.isArray(booking.properties)
                ? booking.properties[0]
                : booking.properties;
            const isSeeker = booking.user_id === activeUserId;
            const otherUserId = isSeeker
                ? property?.owner_id
                : booking.user_id;

            if (!otherUserId || otherUserId === activeUserId) return;

            const conversationId = getConversationKey(
                otherUserId,
                booking.property_id,
            );
            const conversation: Conversation = {
                id: conversationId,
                contactId: otherUserId,
                name: isSeeker
                    ? property?.host_name || "Property host"
                    : booking.name,
                image: isSeeker
                    ? property?.host_image || profileImage
                    : profileImage,
                isVerified: false,
                property: property?.title || "Tour booking",
                propertyId: booking.property_id,
                lastMessage: "Start the conversation.",
                time: "New",
                unread: 0,
                messages: [],
            };

            setConversations((current) =>
                current.some((item) => item.id === conversationId)
                    ? current
                    : [conversation, ...current],
            );
            setSelectedConversationId(conversationId);
        }

        void openBookingChat();

        return () => {
            isCancelled = true;
        };
    }, [currentUser, isLoadingMessages]);

    const selectedConversation =
        conversations.find(
            (conversation) => conversation.id === selectedConversationId,
        ) ?? null;

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead,
    ).length;

    useEffect(() => {
        const panel = messagesContainerRef.current;
        if (!panel) return;

        const frameId = window.requestAnimationFrame(() => {
            panel.scrollTo({
                top: panel.scrollHeight,
                behavior: "smooth",
            });
        });

        return () => window.cancelAnimationFrame(frameId);
    }, [
        selectedConversationId,
        selectedConversation?.messages.length,
        isSending,
        chatError,
    ]);

    useEffect(() => {
        const viewport = window.visualViewport;

        function updateViewportValues() {
            document.documentElement.style.setProperty(
                "--visual-viewport-height",
                `${viewport?.height ?? window.innerHeight}px`,
            );
            document.documentElement.style.setProperty(
                "--visual-viewport-offset-top",
                `${viewport?.offsetTop ?? 0}px`,
            );
            document.documentElement.style.setProperty(
                "--layout-viewport-height",
                `${window.innerHeight}px`,
            );
        }

        updateViewportValues();
        viewport?.addEventListener("resize", updateViewportValues);
        viewport?.addEventListener("scroll", updateViewportValues);
        window.addEventListener("resize", updateViewportValues);

        return () => {
            viewport?.removeEventListener("resize", updateViewportValues);
            viewport?.removeEventListener("scroll", updateViewportValues);
            window.removeEventListener("resize", updateViewportValues);
            document.documentElement.style.removeProperty(
                "--visual-viewport-height",
            );
            document.documentElement.style.removeProperty(
                "--visual-viewport-offset-top",
            );
            document.documentElement.style.removeProperty(
                "--layout-viewport-height",
            );
        };
    }, []);

    useEffect(() => {
        if (!isNotificationsOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsNotificationsOpen(false);
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isNotificationsOpen]);

    const filteredConversations = conversations.filter((conversation) => {
        const query = conversationSearch.trim().toLowerCase();

        return (
            !query ||
            conversation.name.toLowerCase().includes(query) ||
            conversation.lastMessage.toLowerCase().includes(query)
        );
    });

    async function markConversationAsRead(conversation: Conversation) {
        if (!currentUser || !conversation.contactId) return;

        let query = supabase
            .from("messages")
            .update({ is_read: true })
            .eq("recipient_id", currentUser.id)
            .eq("sender_id", conversation.contactId)
            .eq("is_read", false);

        query =
            conversation.propertyId === null
                ? query.is("property_id", null)
                : query.eq("property_id", conversation.propertyId);

        const { error } = await query;

        if (error) {
            console.error(error.message);
            return;
        }

        setConversations((current) =>
            current.map((item) =>
                item.id === conversation.id
                    ? {
                        ...item,
                        unread: 0,
                        messages: item.messages.map((message) =>
                            message.sentByMe
                                ? message
                                : { ...message, isRead: true },
                        ),
                    }
                    : item,
            ),
        );
    }

    function selectConversation(conversationId: string) {
        const conversation = conversations.find(
            (item) => item.id === conversationId,
        );

        setSelectedConversationId(conversationId);
        setChatError("");
        setIsNotificationsOpen(false);
        setConversations((current) =>
            current.map((item) =>
                item.id === conversationId ? { ...item, unread: 0 } : item,
            ),
        );

        if (conversation) void markConversationAsRead(conversation);
    }

    async function selectNotification(notificationId: string) {
        if (!currentUser) return;

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("id", notificationId)
            .eq("user_id", currentUser.id);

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
        if (!currentUser) return;

        const { error } = await supabase
            .from("notifications")
            .delete()
            .eq("id", notificationId)
            .eq("user_id", currentUser.id);

        if (error) {
            console.error(error.message);
            return;
        }

        setNotifications((current) =>
            current.filter((notification) => notification.id !== notificationId),
        );
    }

    async function clearAllNotifications() {
        if (!currentUser || notifications.length === 0) return;

        const { error } = await supabase
            .from("notifications")
            .delete()
            .eq("user_id", currentUser.id);

        if (error) {
            console.error(error.message);
            return;
        }

        setNotifications([]);
    }

    function startContactChat(contact: MessageContact) {
        const existingConversation = conversations.find(
            (conversation) =>
                !conversation.isAssistant &&
                conversation.contactId === contact.id &&
                conversation.propertyId === null,
        );

        if (existingConversation) {
            selectConversation(existingConversation.id);
        } else {
            const newConversation: Conversation = {
                id: getConversationKey(contact.id, null),
                contactId: contact.id,
                name: contact.name,
                image: contact.image,
                isVerified: contact.isVerified,
                isAdmin: contact.isAdmin,
                property: contact.isAdmin
                    ? "StayFinder Admin"
                    : "Property host",
                propertyId: null,
                lastMessage: "Start a conversation with this contact.",
                time: "New",
                unread: 0,
                messages: [],
            };

            setConversations((current) => [newConversation, ...current]);
            setSelectedConversationId(newConversation.id);
        }

        setChatError("");
        setIsNewChatOpen(false);
    }

    async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const text = messageText.trim();
        if (!text || !selectedConversation || isSending) return;

        const time = new Intl.DateTimeFormat("en", {
            hour: "numeric",
            minute: "2-digit",
        }).format(new Date());

        setMessageText("");
        setChatError("");

        if (selectedConversation.isAssistant) {
            const userMessage: ChatMessage = {
                id: `assistant-user-${Date.now()}`,
                text,
                time,
                sentByMe: true,
                createdAt: new Date().toISOString(),
                isRead: true,
            };

            setConversations((current) =>
                current.map((conversation) =>
                    conversation.id === selectedConversation.id
                        ? {
                            ...conversation,
                            lastMessage: text,
                            time: "Now",
                            messages: [
                                ...conversation.messages,
                                userMessage,
                            ],
                        }
                        : conversation,
                ),
            );

            setIsSending(true);

            try {
                const history = [...selectedConversation.messages, userMessage]
                    .slice(-20)
                    .map((message) => ({
                        role: message.sentByMe ? "user" : "assistant",
                        content: message.text,
                    }));

                const response = await fetch("/api/chat", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ messages: history }),
                });

                const result: unknown = await response.json();

                if (
                    !response.ok ||
                    typeof result !== "object" ||
                    result === null ||
                    !("reply" in result) ||
                    typeof result.reply !== "string"
                ) {
                    const errorMessage =
                        typeof result === "object" &&
                        result !== null &&
                        "error" in result &&
                        typeof result.error === "string"
                            ? result.error
                            : "The assistant could not reply. Please try again.";

                    throw new Error(errorMessage);
                }

                const assistantMessage: ChatMessage = {
                    id: `assistant-reply-${Date.now()}`,
                    text: result.reply,
                    time: new Intl.DateTimeFormat("en", {
                        hour: "numeric",
                        minute: "2-digit",
                    }).format(new Date()),
                    sentByMe: false,
                    createdAt: new Date().toISOString(),
                    isRead: true,
                };

                setConversations((current) =>
                    current.map((conversation) =>
                        conversation.id === selectedConversation.id
                            ? {
                                ...conversation,
                                lastMessage: assistantMessage.text,
                                time: "Now",
                                messages: [
                                    ...conversation.messages,
                                    assistantMessage,
                                ],
                            }
                            : conversation,
                    ),
                );
            } catch (error) {
                setChatError(
                    error instanceof Error
                        ? error.message
                        : "The assistant could not reply. Please try again.",
                );
            } finally {
                setIsSending(false);
            }

            return;
        }

        if (!currentUser || !selectedConversation.contactId) {
            setChatError("Please log in to send a message.");
            return;
        }

        setIsSending(true);

        try {
            const { data, error } = await supabase
                .from("messages")
                .insert({
                    sender_id: currentUser.id,
                    recipient_id: selectedConversation.contactId,
                    property_id: selectedConversation.propertyId,
                    content: text,
                })
                .select()
                .single();

            if (error) throw error;

            const savedMessage = mapMessageRow(
                data as MessageRow,
                currentUser.id,
            );

            setConversations((current) =>
                current.map((conversation) =>
                    conversation.id === selectedConversation.id
                        ? {
                            ...conversation,
                            lastMessage: savedMessage.text,
                            time: savedMessage.time,
                            messages: [
                                ...conversation.messages,
                                savedMessage,
                            ],
                        }
                        : conversation,
                ),
            );
        } catch (error) {
            setChatError(
                error instanceof Error
                    ? error.message
                    : "Your message could not be sent. Please try again.",
            );
        } finally {
            setIsSending(false);
        }
    }

    function closeMenu() {
        setIsMenuOpen(false);
    }

    function toggleMenu() {
        setIsNotificationsOpen(false);
        setIsMenuOpen((open) => !open);
    }

    function toggleNotifications() {
        setIsMenuOpen(false);
        setIsNotificationsOpen((open) => !open);
    }

    async function handleLogout() {
        await supabase.auth.signOut();
        closeMenu();
        router.push("/");
    }

    return (
        <main
            className={`flex h-[var(--visual-viewport-height,100dvh)] min-h-0 flex-col overflow-hidden bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100 ${
                selectedConversation ? "pb-0" : "pb-20"
            } md:pb-0`}
        >
            {isMenuOpen && (
                <div
                    className="fixed inset-0 z-[70]"
                    onClick={closeMenu}
                >
                    <div
                        className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {isAdmin && (
                            <Link
                                href="/admin/dashboard"
                                onClick={closeMenu}
                                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <LayoutDashboard size={21} />
                                <span>Dashboard</span>
                            </Link>
                        )}

                        <Link
                            href="/messages"
                            onClick={closeMenu}
                            className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                        >
                            <MessageCircle size={21} />
                            <span>Messages</span>
                        </Link>

                        <Link
                            href="/bookings"
                            onClick={closeMenu}
                            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <CalendarDays size={21} />
                            <span>Bookings</span>
                        </Link>

                        {canManageListings && (
                            <Link
                                href="/my-listings"
                                onClick={closeMenu}
                                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <BriefcaseBusiness size={21} />
                                <span>My listings</span>
                            </Link>
                        )}

                        <Link
                            href="/properties?category=Favorites"
                            onClick={closeMenu}
                            className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                        >
                            <Heart size={21} />
                            <span>Wishlists</span>
                        </Link>

                        <Link
                            href="/settings"
                            onClick={closeMenu}
                            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Settings size={21} />
                            <span>Account settings</span>
                        </Link>

                        <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                        <Link
                            href="/help"
                            onClick={closeMenu}
                            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <CircleHelp size={21} />
                            <span>Help Center</span>
                        </Link>

                        <Link
                            href="/feedback"
                            onClick={closeMenu}
                            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <MessageSquare size={21} />
                            <span>Feedback</span>
                        </Link>

                        <Link
                            href="/signup"
                            onClick={closeMenu}
                            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <BriefcaseBusiness size={21} />
                            <span>Become an Advertiser</span>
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
                    </div>
                </div>
            )}

            {isNotificationsOpen && (
                <div
                    className="fixed inset-0 z-[70]"
                    onClick={() => setIsNotificationsOpen(false)}
                >
                    <div
                        className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900 md:w-96"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-2 flex items-center justify-between px-3">
                            <span className="text-sm font-semibold">
                                Notifications
                            </span>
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
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 transition ${
                                            notification.isRead
                                                ? "bg-white hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800"
                                                : "bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900/40 dark:hover:bg-yellow-900/60"
                                        }`}
                                        style={{
                                            minHeight: 88,
                                            flexShrink: 0,
                                        }}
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
                                                    <span className="block text-sm text-gray-600 dark:text-gray-300">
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

            {isNewChatOpen && (
                <NewChatModal
                    onClose={() => setIsNewChatOpen(false)}
                    contacts={messageContacts}
                    onSelectContact={startContactChat}
                />
            )}

            <header className="sticky top-0 z-40 hidden shrink-0 bg-white backdrop-blur dark:bg-gray-950 md:block">
                <div className="relative mx-auto flex h-24 max-w-7xl items-center justify-between gap-8 px-6">
                    <Link href="/" className="flex items-center gap-2">
                        <Image
                            src={logo}
                            alt="StayFinder"
                            width={160}
                            height={56}
                            priority
                            className="h-12 w-auto object-contain"
                        />
                    </Link>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={toggleNotifications}
                            aria-label="Open notifications"
                            aria-expanded={isNotificationsOpen}
                            className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                        >
                            <Bell size={20} />
                            {unreadCount > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                                    {unreadCount > 9 ? "9+" : unreadCount}
                                </span>
                            )}
                        </button>

                        <Link
                            href="/profile"
                            aria-label="Open profile"
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                        >
                            {isProfileLoading ? (
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                    <UserCircle
                                        size={19}
                                        className="text-gray-500"
                                    />
                                </span>
                            ) : (
                                <img
                                    src={profileAvatar || profileImage}
                                    alt="Your profile"
                                    className="h-9 w-9 rounded-full object-cover"
                                />
                            )}
                        </Link>

                        <button
                            type="button"
                            onClick={toggleMenu}
                            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={isMenuOpen}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                        >
                            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
                        </button>
                    </div>
                </div>
            </header>

            {!selectedConversation && (
                <header className="sticky top-0 z-40 shrink-0 bg-white dark:bg-gray-950 md:hidden">
                    <div className="flex h-16 items-center justify-between gap-2 px-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            aria-label="Go back"
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
                        >
                            <ArrowLeft size={20} />
                        </button>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={toggleNotifications}
                                aria-label="Open notifications"
                                aria-expanded={isNotificationsOpen}
                                className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
                            >
                                <Bell size={18} />
                                {unreadCount > 0 && (
                                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                                        {unreadCount > 9 ? "9+" : unreadCount}
                                    </span>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={toggleMenu}
                                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                                aria-expanded={isMenuOpen}
                                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
                            >
                                {isMenuOpen ? (
                                    <X size={20} />
                                ) : (
                                    <Menu size={20} />
                                )}
                            </button>
                        </div>
                    </div>
                </header>
            )}

            <section className="mx-auto flex min-h-0 w-full flex-1 flex-col md:block md:max-w-7xl md:px-6 md:py-4">
                <div className="grid h-full min-h-0 flex-1 overflow-hidden border-y border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:h-[min(620px,calc(100dvh-120px))] md:min-h-[400px] md:flex-none md:grid-cols-[340px_1fr] md:rounded-2xl md:border md:shadow-sm">
                    <aside
                        className={`${
                            selectedConversation ? "hidden md:flex" : "flex"
                        } min-h-0 flex-col border-r border-gray-200 dark:border-gray-800`}
                    >
                        <div className="border-b border-gray-200 p-4 dark:border-gray-800">
                            <h2 className="text-center font-semibold">
                                Your conversations
                            </h2>

                            <div className="mt-3 flex items-center gap-2">
                                <div className="relative min-w-0 flex-1">
                                    <Search
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="search"
                                        value={conversationSearch}
                                        onChange={(event) =>
                                            setConversationSearch(event.target.value)
                                        }
                                        placeholder="Search messages"
                                        aria-label="Search conversations"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-base outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800 md:text-sm"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsNewChatOpen(true)}
                                    aria-label="Start a new chat"
                                    title="Start a new chat"
                                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-yellow-400 text-gray-900 transition hover:bg-yellow-500"
                                >
                                    <Plus size={21} />
                                </button>
                            </div>
                        </div>

                        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
                            {!currentUser ? (
                                <p className="px-4 py-10 text-center text-sm text-gray-500">
                                    Please log in to view your messages.
                                </p>
                            ) : isLoadingMessages ? (
                                <p className="px-4 py-10 text-center text-sm text-gray-500">
                                    Loading conversations...
                                </p>
                            ) : filteredConversations.length > 0 ? (
                                filteredConversations.map((conversation) => {
                                    const isSelected =
                                        selectedConversationId ===
                                        conversation.id;

                                    return (
                                        <button
                                            key={conversation.id}
                                            type="button"
                                            onClick={() =>
                                                selectConversation(conversation.id)
                                            }
                                            aria-pressed={isSelected}
                                            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left transition ${
                                                isSelected
                                                    ? "border-yellow-400 bg-yellow-50 shadow-sm dark:border-yellow-500 dark:bg-yellow-950/40"
                                                    : "border-transparent hover:border-gray-200 hover:bg-gray-50 dark:hover:border-gray-700 dark:hover:bg-gray-800"
                                            }`}
                                        >
                                            <UserAvatar
                                                conversation={conversation}
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-sm font-semibold">
                                                        {conversation.name}
                                                    </span>
                                                    <span className="shrink-0 text-[11px] text-gray-500">
                                                        {conversation.time}
                                                    </span>
                                                </span>
                                                <span className="mt-1 flex items-center justify-between gap-2">
                                                    <span className="truncate text-xs text-gray-500 dark:text-gray-400">
                                                        {conversation.lastMessage}
                                                    </span>
                                                    {conversation.unread > 0 && (
                                                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-yellow-400 px-1 text-[11px] font-bold text-gray-900">
                                                            {conversation.unread}
                                                        </span>
                                                    )}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })
                            ) : (
                                <p className="px-4 py-10 text-center text-sm text-gray-500">
                                    No conversations found.
                                </p>
                            )}
                        </div>
                    </aside>

                    <section
                        className={`${
                            selectedConversation ? "flex" : "hidden md:flex"
                        } min-h-0 min-w-0 flex-col overflow-hidden`}
                        aria-label="Conversation"
                    >
                        {selectedConversation ? (
                            <>
                                <div className="flex shrink-0 items-center gap-3 border-b border-gray-200 p-4 dark:border-gray-800">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedConversationId(null)
                                        }
                                        aria-label="Back to conversations"
                                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
                                    >
                                        <ArrowLeft size={19} />
                                    </button>

                                    <UserAvatar
                                        conversation={selectedConversation}
                                    />

                                    <div className="min-w-0">
                                        <h2 className="truncate font-semibold">
                                            {selectedConversation.name}
                                        </h2>
                                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                            {selectedConversation.property}
                                        </p>
                                    </div>

                                    {selectedConversation.isAssistant && (
                                        <span className="ml-auto shrink-0 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                                            24/7
                                        </span>
                                    )}
                                </div>

                                <div
                                    ref={messagesContainerRef}
                                    className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-gray-50/70 p-4 pb-24 dark:bg-gray-950/40 md:p-6 md:pb-6"
                                >
                                    {selectedConversation.messages.map((message) => (
                                        <div
                                            key={message.id}
                                            className={`flex flex-col ${
                                                message.sentByMe
                                                    ? "items-end"
                                                    : "items-start"
                                            }`}
                                        >
                                            <div
                                                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 md:max-w-[70%] ${
                                                    message.sentByMe
                                                        ? "rounded-br-md bg-yellow-400 text-gray-950"
                                                        : "rounded-bl-md bg-white text-gray-800 shadow-sm dark:bg-gray-800 dark:text-gray-100"
                                                }`}
                                            >
                                                <p className="whitespace-pre-wrap">
                                                    {message.text}
                                                </p>
                                            </div>
                                            <span className="mt-1 px-1 text-[11px] text-gray-500 dark:text-gray-400">
                                                {message.time}
                                            </span>
                                        </div>
                                    ))}

                                    {isSending &&
                                        selectedConversation.isAssistant && (
                                            <div className="flex justify-start">
                                                <p className="rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm text-gray-500 shadow-sm dark:bg-gray-800 dark:text-gray-300">
                                                    Assistant is typing...
                                                </p>
                                            </div>
                                        )}

                                    {chatError && (
                                        <p
                                            role="alert"
                                            className="text-sm text-red-600 dark:text-red-400"
                                        >
                                            {chatError}
                                        </p>
                                    )}
                                </div>

                                <form
                                    onSubmit={handleSendMessage}
                                    style={{
                                        bottom:
                                            "max(0px, calc(var(--layout-viewport-height, 100dvh) - var(--visual-viewport-height, 100dvh) - var(--visual-viewport-offset-top, 0px)))",
                                    }}
                                    className="fixed inset-x-0 z-30 flex shrink-0 items-center gap-2 border-t border-gray-200 bg-white p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] dark:border-gray-800 dark:bg-gray-900 md:static md:z-auto md:p-4"
                                >
                                    <input
                                        type="text"
                                        value={messageText}
                                        onChange={(event) =>
                                            setMessageText(event.target.value)
                                        }
                                        placeholder={
                                            selectedConversation.isAssistant
                                                ? "Ask the StayFinder assistant..."
                                                : "Write a message..."
                                        }
                                        aria-label="Write a message"
                                        maxLength={4000}
                                        className="min-w-0 flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800 md:text-sm"
                                    />
                                    <button
                                        type="submit"
                                        disabled={
                                            !messageText.trim() || isSending
                                        }
                                        aria-label="Send message"
                                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900 transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Send size={18} />
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div className="hidden flex-1 flex-col items-center justify-center p-8 text-center md:flex">
                                <MessageCircle
                                    size={42}
                                    className="text-yellow-500"
                                    aria-hidden="true"
                                />
                                <h2 className="mt-4 text-lg font-semibold">
                                    Select a conversation
                                </h2>
                                <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                                    Select a conversation, chat with the
                                    StayFinder assistant, or start a new chat
                                    with a contact.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </section>

            {!selectedConversation && (
                <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-2 dark:border-gray-800 dark:bg-gray-950 md:hidden">
                    <Link
                        href="/"
                        className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                    >
                        <House size={20} />
                        <span className="text-[11px] font-medium">Home</span>
                    </Link>

                    <Link
                        href="/messages"
                        aria-current="page"
                        className="flex cursor-pointer flex-col items-center gap-1 text-yellow-600"
                    >
                        <MessageCircle size={20} />
                        <span className="text-[11px] font-medium">Messages</span>
                    </Link>

                    <Link
                        href="/properties?category=Favorites"
                        className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                    >
                        <Heart size={20} />
                        <span className="text-[11px] font-medium">Wishlists</span>
                    </Link>

                    <Link
                        href="/profile"
                        aria-label="Open profile"
                        className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                    >
                        {isProfileLoading ? (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                <UserCircle
                                    size={16}
                                    className="text-gray-500"
                                />
                            </span>
                        ) : (
                            <img
                                src={profileAvatar || profileImage}
                                alt="Your profile"
                                className="h-6 w-6 rounded-full object-cover"
                            />
                        )}
                        <span className="text-[11px] font-medium">Profile</span>
                    </Link>
                </nav>
            )}
        </main>
    );
}