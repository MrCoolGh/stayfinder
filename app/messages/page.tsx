"use client";

import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Bell,
    Bot,
    BriefcaseBusiness,
    CircleHelp,
    Heart,
    House,
    LogIn,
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

const profileImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=85";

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

function MenuLink({
                      href,
                      onClick,
                      children,
                  }: {
    href: string;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
            {children}
        </Link>
    );
}

export default function MessagesPage() {
    const [conversations, setConversations] = useState(initialConversations);
    const [selectedConversationId, setSelectedConversationId] = useState<
        number | null
    >(null);
    const [conversationSearch, setConversationSearch] = useState("");
    const [messageText, setMessageText] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [chatError, setChatError] = useState("");

    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const notificationsRef = useRef<HTMLDivElement>(null);

    const selectedConversation =
        conversations.find(
            (conversation) => conversation.id === selectedConversationId,
        ) ?? null;

    const unreadConversations = conversations.filter(
        (conversation) => conversation.unread > 0,
    );
    const unreadCount = unreadConversations.reduce(
        (total, conversation) => total + conversation.unread,
        0,
    );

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

        function handlePointerDown(event: PointerEvent) {
            if (
                event.target instanceof Node &&
                !notificationsRef.current?.contains(event.target)
            ) {
                setIsNotificationsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsNotificationsOpen(false);
            }
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isNotificationsOpen]);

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
        <main className="flex h-[var(--visual-viewport-height,100dvh)] min-h-0 flex-col overflow-hidden bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            {isMenuOpen && (
                <div className="fixed inset-0 z-[70]" onClick={closeMenu}>
                    <div
                        className="absolute right-4 top-20 w-[290px] rounded-2xl bg-white p-3 shadow-2xl dark:bg-gray-900"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <MenuLink href="/" onClick={closeMenu}>
                            <Search size={21} />
                            <span>Explore</span>
                        </MenuLink>

                        <MenuLink href="/feedback" onClick={closeMenu}>
                            <MessageSquare size={21} />
                            <span>Feedback</span>
                        </MenuLink>

                        <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                        {isLoggedIn ? (
                            <>
                                <MenuLink
                                    href="/properties?category=Favorites"
                                    onClick={closeMenu}
                                >
                                    <Heart size={21} />
                                    <span>Wishlists</span>
                                </MenuLink>

                                <MenuLink
                                    href="/account-settings"
                                    onClick={closeMenu}
                                >
                                    <Settings size={21} />
                                    <span>Account settings</span>
                                </MenuLink>

                                <MenuLink href="/help" onClick={closeMenu}>
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </MenuLink>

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
                                <MenuLink href="/help" onClick={closeMenu}>
                                    <CircleHelp size={21} />
                                    <span>Help Center</span>
                                </MenuLink>

                                <ThemeToggle variant="menu" />

                                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                                <MenuLink href="/signup" onClick={closeMenu}>
                                    <BriefcaseBusiness size={21} />
                                    <span>Become an Advertiser</span>
                                </MenuLink>

                                <MenuLink href="/login" onClick={closeMenu}>
                                    <LogIn size={21} />
                                    <span>Log in or sign up</span>
                                </MenuLink>
                            </>
                        )}
                    </div>
                </div>
            )}

            {isNewChatOpen && (
                <NewChatModal
                    onClose={() => setIsNewChatOpen(false)}
                    onSelectAdmin={startAdminChat}
                />
            )}

            <header className="relative z-40 h-20 shrink-0 bg-white backdrop-blur dark:bg-gray-950">
                <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
                    <Link
                        href="/"
                        className="flex shrink-0 items-center gap-1.5 text-lg font-bold md:gap-2 md:text-xl"
                    >
                        <House
                            size={25}
                            className="h-6 w-6 text-yellow-500 md:h-7 md:w-7"
                        />
                        StayFinder
                    </Link>

                    <div className="flex items-center gap-2 md:gap-4">
                        <div ref={notificationsRef} className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setIsNotificationsOpen((open) => !open)
                                }
                                aria-label="Open notifications"
                                aria-expanded={isNotificationsOpen}
                                aria-controls="notifications-popover"
                                className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                            >
                                <Bell
                                    size={22}
                                    className="md:h-5 md:w-5"
                                />
                                {unreadCount > 0 && (
                                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                                        {unreadCount > 9 ? "9+" : unreadCount}
                                    </span>
                                )}
                            </button>

                            {isNotificationsOpen && (
                                <section
                                    id="notifications-popover"
                                    role="dialog"
                                    aria-label="Your notifications"
                                    className="absolute right-0 top-full z-[60] mt-3 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900"
                                >
                                    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
                                        <h2 className="font-semibold">
                                            Your notifications
                                        </h2>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsNotificationsOpen(false)
                                            }
                                            aria-label="Close notifications"
                                            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    {unreadConversations.length > 0 ? (
                                        <div className="max-h-80 overflow-y-auto p-2">
                                            {unreadConversations.map(
                                                (conversation) => (
                                                    <button
                                                        key={conversation.id}
                                                        type="button"
                                                        onClick={() => {
                                                            selectConversation(
                                                                conversation.id,
                                                            );
                                                            setIsNotificationsOpen(
                                                                false,
                                                            );
                                                        }}
                                                        className="flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800"
                                                    >
                                                        <UserAvatar
                                                            conversation={
                                                                conversation
                                                            }
                                                        />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block text-sm font-semibold">
                                                                New message from{" "}
                                                                {
                                                                    conversation.name
                                                                }
                                                            </span>
                                                            <span className="mt-1 block truncate text-xs text-gray-500 dark:text-gray-400">
                                                                {
                                                                    conversation.lastMessage
                                                                }
                                                            </span>
                                                            <span className="mt-1 block text-[11px] text-gray-400">
                                                                {
                                                                    conversation.property
                                                                }
                                                            </span>
                                                        </span>
                                                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-yellow-400 px-1 text-[11px] font-bold text-gray-900">
                                                            {conversation.unread}
                                                        </span>
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    ) : (
                                        <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                            You&apos;re all caught up.
                                        </p>
                                    )}

                                    <div className="border-t border-gray-200 p-2 text-center dark:border-gray-700">
                                        <Link
                                            href="/notifications"
                                            onClick={() =>
                                                setIsNotificationsOpen(false)
                                            }
                                            className="block rounded-xl px-3 py-2 text-sm font-semibold text-yellow-700 hover:bg-yellow-50 dark:text-yellow-400 dark:hover:bg-yellow-950/30"
                                        >
                                            View all notifications
                                        </Link>
                                    </div>
                                </section>
                            )}
                        </div>

                        {isLoggedIn ? (
                            <Link
                                href="/profile"
                                aria-label="Open profile"
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                            >
                                <img
                                    src={profileImage}
                                    alt="Your profile"
                                    className="h-9 w-9 rounded-full object-cover"
                                />
                            </Link>
                        ) : (
                            <Link
                                href="/login"
                                aria-label="Log in"
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                            >
                                <UserCircle
                                    size={22}
                                    className="md:h-[21px] md:w-[21px]"
                                />
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((open) => !open)}
                            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-11 md:w-11"
                        >
                            {isMenuOpen ? (
                                <X size={22} className="md:h-5 md:w-5" />
                            ) : (
                                <Menu size={22} className="md:h-5 md:w-5" />
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <section className="mx-auto flex min-h-0 w-full flex-1 flex-col md:block md:max-w-7xl md:px-6 md:py-4">
                <div className="grid h-[calc(var(--visual-viewport-height,100dvh)-80px)] min-h-0 flex-1 overflow-hidden border-y border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:h-[min(620px,calc(100dvh-150px))] md:min-h-[400px] md:flex-none md:grid-cols-[340px_1fr] md:rounded-2xl md:border md:shadow-sm">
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
                                            setConversationSearch(
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Search messages"
                                        aria-label="Search conversations"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-base outline-none focus:border-yellow-500 dark:border-gray-700 dark:bg-gray-800 md:text-sm"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsNewChatOpen(true)}
                                    aria-label="Start a new chat with an admin"
                                    title="Start a new chat with an admin"
                                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-yellow-400 text-gray-900 transition hover:bg-yellow-500"
                                >
                                    <Plus size={21} />
                                </button>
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
                                    with an admin.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </section>
        </main>
    );
}