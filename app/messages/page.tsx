"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Bell,
    Bot,
    BriefcaseBusiness,
    CircleHelp,
    Eye,
    EyeOff,
    House,
    LockKeyhole,
    LogIn,
    LogOut,
    Mail,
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
import Toast, { type ToastType } from "../components/toast";
import ThemeToggle from "../components/theme-toggle";

type ChatMessage = {
    id: number;
    text: string;
    time: string;
    sentByMe: boolean;
};

type Conversation = {
    id: number;
    name: string;
    image: string;
    isVerified: boolean;
    isAdmin?: boolean;
    isAssistant?: boolean;
    property: string;
    lastMessage: string;
    time: string;
    unread: number;
    messages: ChatMessage[];
};

type AdminContact = {
    id: number;
    name: string;
    image: string;
    isVerified: true;
    isAdmin: true;
};

const assistantConversation: Conversation = {
    id: 999,
    name: "StayFinder AI Assistant",
    image: "",
    isVerified: true,
    isAssistant: true,
    property: "24/7 StayFinder help",
    lastMessage: "Ask me anything about using StayFinder.",
    time: "24/7",
    unread: 0,
    messages: [
        {
            id: 1,
            text: "Hi! I’m the StayFinder assistant. Ask me about finding accommodation, contacting a host, booking a tour, or using the site.",
            time: "24/7",
            sentByMe: false,
        },
    ],
};

const adminContacts: AdminContact[] = [
    {
        id: 101,
        name: "Patrick Dwamena",
        image:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=85",
        isVerified: true,
        isAdmin: true,
    },
    {
        id: 102,
        name: "Samuel Otabil",
        image:
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=85",
        isVerified: true,
        isAdmin: true,
    },
];

const initialConversations: Conversation[] = [
    assistantConversation,
    {
        id: 1,
        name: "Ama Mensah",
        image:
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=85",
        isVerified: true,
        property: "Student Hostel in Legon",
        lastMessage: "Yes, the room is still available.",
        time: "10:42 AM",
        unread: 1,
        messages: [
            {
                id: 1,
                text: "Hello, I’m interested in the room at Student Hostel in Legon. Is it still available?",
                time: "10:35 AM",
                sentByMe: true,
            },
            {
                id: 2,
                text: "Hello! Yes, the room is still available.",
                time: "10:42 AM",
                sentByMe: false,
            },
        ],
    },
    {
        id: 2,
        name: "Kofi Owusu",
        image:
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=85",
        isVerified: false,
        property: "Modern Hostel in Madina",
        lastMessage: "Could I arrange a viewing this weekend?",
        time: "Yesterday",
        unread: 0,
        messages: [
            {
                id: 1,
                text: "Hi, I saw your listing for Modern Hostel in Madina.",
                time: "Yesterday",
                sentByMe: true,
            },
            {
                id: 2,
                text: "Hello Kofi, thanks for reaching out. What would you like to know?",
                time: "Yesterday",
                sentByMe: false,
            },
            {
                id: 3,
                text: "Could I arrange a viewing this weekend?",
                time: "Yesterday",
                sentByMe: true,
            },
        ],
    },
    {
        id: 3,
        name: "Adwoa Boateng",
        image:
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=85",
        isVerified: true,
        property: "Peaceful House in East Legon",
        lastMessage: "Thank you for the information.",
        time: "Monday",
        unread: 0,
        messages: [
            {
                id: 1,
                text: "Is the house close to public transport?",
                time: "Monday",
                sentByMe: true,
            },
            {
                id: 2,
                text: "Yes, there are transport options nearby.",
                time: "Monday",
                sentByMe: false,
            },
            {
                id: 3,
                text: "Thank you for the information.",
                time: "Monday",
                sentByMe: true,
            },
        ],
    },
];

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
    conversation: Conversation | AdminContact;
}) {
    if ("isAssistant" in conversation && conversation.isAssistant) {
        return (
            <span className="relative block h-12 w-12 shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-gray-900">
                    <Bot size={23} />
                </span>
                <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 dark:bg-gray-900">
                    <VerifiedBadge color="#16A34A" label="Verified AI assistant" />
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
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 px-4 py-4"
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
                className="relative w-full max-w-sm rounded-3xl bg-white px-5 py-5 shadow-xl dark:bg-gray-900 sm:px-6"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close login"
                    className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                >
                    <X size={17} />
                </button>

                <div className="mb-4 flex justify-center">
                    <Link
                        href="/"
                        onClick={onClose}
                        className="flex items-center gap-2 text-lg font-bold"
                    >
                        <House size={21} className="text-yellow-500" />
                        StayFinder
                    </Link>
                </div>

                <h2 className="text-center text-xl font-bold">
                    Sign in to your account
                </h2>
                <p className="mt-1.5 text-center text-xs text-gray-500">
                    Continue exploring properties and managing your StayFinder
                    account.
                </p>

                <form onSubmit={handleLogin} noValidate className="mt-4 space-y-3">
                    <div>
                        <label
                            htmlFor="popup-email"
                            className="mb-1.5 block text-xs font-semibold"
                        >
                            Email address
                        </label>
                        <div className="relative">
                            <Mail
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                id="popup-email"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label
                                htmlFor="popup-password"
                                className="text-xs font-semibold"
                            >
                                Password
                            </label>
                            <Link
                                href="/forgot-password"
                                onClick={onClose}
                                className="text-[11px] font-semibold text-yellow-600"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <LockKeyhole
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                id="popup-password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800"
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword((current) => !current)
                                }
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                            >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full cursor-pointer rounded-xl bg-gray-900 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                    >
                        {isSubmitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div className="my-4 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    <span className="text-[11px] text-gray-400">OR</span>
                    <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                </div>

                <div className="flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            setToast({
                                type: "error",
                                message: "Google login is not connected yet.",
                            })
                        }
                        aria-label="Sign in with Google"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        <GoogleIcon />
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setToast({
                                type: "error",
                                message: "Apple login is not connected yet.",
                            })
                        }
                        aria-label="Sign in with Apple"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        <AppleIcon />
                    </button>
                </div>

                <p className="mt-4 text-center text-xs text-gray-500">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/signup"
                        onClick={onClose}
                        className="font-semibold text-yellow-600"
                    >
                        Create one
                    </Link>
                </p>
            </div>
        </div>
    );
}

function NewChatModal({
                          onClose,
                          onSelectAdmin,
                      }: {
    onClose: () => void;
    onSelectAdmin: (admin: AdminContact) => void;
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
                            Choose a StayFinder admin to message.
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
                    {adminContacts.map((admin) => (
                        <button
                            key={admin.id}
                            type="button"
                            onClick={() => onSelectAdmin(admin)}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-yellow-400 hover:bg-yellow-50 dark:border-gray-700 dark:hover:border-yellow-500 dark:hover:bg-yellow-950/30"
                        >
                            <UserAvatar conversation={admin} />
                            <span className="font-semibold">{admin.name}</span>
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default function MessagesPage() {
    const [conversations, setConversations] = useState(initialConversations);
    const [selectedConversationId, setSelectedConversationId] = useState<
        number | null
    >(assistantConversation.id);
    const [conversationSearch, setConversationSearch] = useState("");
    const [messageText, setMessageText] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [chatError, setChatError] = useState("");

    const selectedConversation =
        conversations.find(
            (conversation) => conversation.id === selectedConversationId,
        ) ?? null;

    const filteredConversations = conversations.filter((conversation) => {
        const query = conversationSearch.trim().toLowerCase();

        return (
            !query ||
            conversation.name.toLowerCase().includes(query) ||
            conversation.lastMessage.toLowerCase().includes(query)
        );
    });

    function selectConversation(conversationId: number) {
        setSelectedConversationId(conversationId);
        setChatError("");
        setConversations((current) =>
            current.map((conversation) =>
                conversation.id === conversationId
                    ? { ...conversation, unread: 0 }
                    : conversation,
            ),
        );
    }

    function startAdminChat(admin: AdminContact) {
        const existingConversation = conversations.find(
            (conversation) => conversation.id === admin.id,
        );

        if (existingConversation) {
            selectConversation(existingConversation.id);
        } else {
            const newConversation: Conversation = {
                id: admin.id,
                name: admin.name,
                image: admin.image,
                isVerified: admin.isVerified,
                isAdmin: admin.isAdmin,
                property: "StayFinder Admin",
                lastMessage: "Start a conversation with this admin.",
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

        const userMessage: ChatMessage = {
            id: Date.now(),
            text,
            time,
            sentByMe: true,
        };

        setMessageText("");
        setChatError("");

        setConversations((current) =>
            current.map((conversation) =>
                conversation.id === selectedConversation.id
                    ? {
                        ...conversation,
                        lastMessage: text,
                        time: "Now",
                        messages: [...conversation.messages, userMessage],
                    }
                    : conversation,
            ),
        );

        if (!selectedConversation.isAssistant) return;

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
                headers: {
                    "Content-Type": "application/json",
                },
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
                id: Date.now() + 1,
                text: result.reply,
                time: new Intl.DateTimeFormat("en", {
                    hour: "numeric",
                    minute: "2-digit",
                }).format(new Date()),
                sentByMe: false,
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
    }

    function closeMenu() {
        setIsMenuOpen(false);
    }

    return (
        <main className="min-h-screen bg-white pb-20 text-gray-900 dark:bg-gray-950 dark:text-gray-100 md:pb-0">
            {isMenuOpen && (
                <div className="fixed inset-0 z-[70]" onClick={closeMenu}>
                    <div
                        className="absolute right-4 top-20 w-[290px] rounded-2xl bg-white p-3 shadow-2xl dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {isLoggedIn ? (
                            <>
                                <Link
                                    href="/properties?category=Favorites"
                                    onClick={closeMenu}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <span className="text-xl" aria-hidden="true">
                                        ♡
                                    </span>
                                    <span>Wishlists</span>
                                </Link>
                                <Link
                                    href="/messages"
                                    onClick={closeMenu}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <MessageCircle size={21} />
                                    <span>Messages</span>
                                </Link>
                                <Link
                                    href="/profile"
                                    onClick={closeMenu}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <UserCircle size={21} />
                                    <span>Profile</span>
                                </Link>
                                <Link
                                    href="/notifications"
                                    onClick={closeMenu}
                                    className="hidden cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 md:flex"
                                >
                                    <Bell size={21} />
                                    <span>Notifications</span>
                                </Link>
                                <Link
                                    href="/account-settings"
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
                                <ThemeToggle variant="menu" />
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsLoggedIn(false);
                                        closeMenu();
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
                                <ThemeToggle variant="menu" />
                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                                <Link
                                    href="/signup"
                                    onClick={closeMenu}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <BriefcaseBusiness size={21} />
                                    <span>Become an Advertiser</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeMenu();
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

            {isLoginOpen && (
                <LoginModal
                    onClose={() => setIsLoginOpen(false)}
                    onLoginSuccess={() => {
                        setIsLoggedIn(true);
                        setIsLoginOpen(false);
                    }}
                />
            )}

            {isNewChatOpen && (
                <NewChatModal
                    onClose={() => setIsNewChatOpen(false)}
                    onSelectAdmin={startAdminChat}
                />
            )}

            <header className="relative z-40 bg-white backdrop-blur dark:bg-gray-950">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 md:h-24 md:px-6">
                    <Link
                        href="/"
                        className="flex shrink-0 items-center gap-2 text-xl font-bold md:text-2xl"
                    >
                        <House size={30} className="text-yellow-500" />
                        StayFinder
                    </Link>

                    <div className="flex items-center gap-3 md:gap-4">
                        {isLoggedIn ? (
                            <Link
                                href="/profile"
                                aria-label="Open profile"
                                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                            >
                                <UserCircle
                                    size={25}
                                    className="md:h-[21px] md:w-[21px]"
                                />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsLoginOpen(true)}
                                aria-label="Open login"
                                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                            >
                                <UserCircle
                                    size={25}
                                    className="md:h-[21px] md:w-[21px]"
                                />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((open) => !open)}
                            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                        >
                            {isMenuOpen ? (
                                <X size={25} className="md:h-[21px] md:w-[21px]" />
                            ) : (
                                <Menu size={25} className="md:h-[21px] md:w-[21px]" />
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <section className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-6">
                <div className="mb-4 text-center md:text-left">
                    <h1 className="text-2xl font-bold md:text-3xl">Messages</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Chat with property managers and hosts.
                    </p>
                </div>

                <div className="grid h-[min(540px,calc(100dvh-250px))] min-h-[400px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 md:grid-cols-[340px_1fr]">
                    <aside
                        className={`${
                            selectedConversation ? "hidden md:flex" : "flex"
                        } min-h-0 flex-col border-r border-gray-200 dark:border-gray-800`}
                    >
                        <div className="border-b border-gray-200 p-4 dark:border-gray-800">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="font-semibold">
                                    Your conversations
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setIsNewChatOpen(true)}
                                    aria-label="Start a new chat with an admin"
                                    title="Start a new chat with an admin"
                                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-gray-900 transition hover:bg-yellow-500"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>

                            <div className="relative mt-3">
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
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                        </div>

                        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
                            {filteredConversations.length > 0 ? (
                                filteredConversations.map((conversation) => {
                                    const isSelected =
                                        selectedConversationId ===
                                        conversation.id;

                                    return (
                                        <button
                                            key={conversation.id}
                                            type="button"
                                            onClick={() =>
                                                selectConversation(
                                                    conversation.id,
                                                )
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
                        } min-h-0 min-w-0 flex-col`}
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

                                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-gray-50/70 p-4 dark:bg-gray-950/40 md:p-6">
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

                                    {chatError &&
                                        selectedConversation.isAssistant && (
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
                                    className="flex shrink-0 items-center gap-2 border-t border-gray-200 p-3 dark:border-gray-800 md:p-4"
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
                                        className="min-w-0 flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800"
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
                                    with an admin.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </section>

            <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-around border-t border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-950 md:hidden">
                <Link
                    href="/"
                    className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                >
                    <Search size={22} />
                    <span className="text-xs font-medium">Explore</span>
                </Link>

                {isLoggedIn ? (
                    <>
                        <Link
                            href="/messages"
                            className="flex cursor-pointer flex-col items-center gap-1 text-yellow-600"
                        >
                            <MessageCircle size={22} />
                            <span className="text-xs font-medium">Messages</span>
                        </Link>
                        <Link
                            href="/notifications"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <Bell size={22} />
                            <span className="text-xs font-medium">
                                Notifications
                            </span>
                        </Link>
                        <Link
                            href="/profile"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <UserCircle size={22} />
                            <span className="text-xs font-medium">Profile</span>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link
                            href="/feedback"
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <MessageSquare size={22} />
                            <span className="text-xs font-medium">
                                Feedback
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsLoginOpen(true)}
                            className="flex cursor-pointer flex-col items-center gap-1 text-gray-500"
                        >
                            <UserCircle size={22} />
                            <span className="text-xs font-medium">Log in</span>
                        </button>
                    </>
                )}
            </nav>
        </main>
    );
}