"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { supabase } from "../../lib/supabase/client";
import {
    ArrowLeftRight,
    Bell,
    BriefcaseBusiness,
    Building2,
    CalendarCheck,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    Eye,
    EyeOff,
    FileText,
    Flag,
    Globe,
    LayoutGrid,
    LockKeyhole,
    Mail,
    Megaphone,
    Menu,
    MessageCircle,
    MoreVertical,
    Pencil,
    Plus,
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
    X,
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
type AccountSwitchStatus =
    | "pending"
    | "approved"
    | "rejected"
    | "cancelled";
type BookingStatus =
    | "Confirmed"
    | "Pending"
    | "Completed"
    | "Cancelled"
    | "Rejected"
    | "Changes";

type UserRow = {
    id: string;
    name: string;
    email: string;
    phone: string;
    birthday?: string;
    address?: string;
    initials: string;
    avatar: string;
    avatarPath?: string;
    role: string;
    roleIcon: typeof UserRound;
    roleClass: string;
    status: UserStatus;
    verified: boolean;
    verificationStatus?: VerificationStatus;
    verificationId?: string | null;
    idType?: string;
    idImage?: string;
    submittedAt?: string;
    rejectionReason?: string;
    password?: string;
};

type AccountSwitchRequest = {
    id: string;
    userId: string;
    currentAccount: string;
    requestedAccount: string;
    requestedAt: string;
    status: AccountSwitchStatus;
};

type ReportRow = {
    id: string;
    reportedBy: string;
    reportedByAvatar: string;
    reporterId?: string;
    target: string;
    targetAvatar: string;
    reportedUserId?: string;
    listingId?: number;
    ownerId?: string;
    reason: string;
    date: string;
};

type NotificationItem = {
    id: string;
    title: string;
    message?: string;
    time?: string;
    isRead: boolean;
};

type SupabaseProfileRow = {
    full_name: string | null;
    avatar_url: string | null;
};

type SupabaseNotificationRow = {
    id: string;
    title: string;
    message: string | null;
    is_read: boolean;
    created_at: string;
};

type SupabaseAnnouncementRow = {
    id: number;
    message: string;
    created_at: string;
    is_visible: boolean;
    created_by: string | null;
};

type AnnouncementItem = {
    id: number;
    message: string;
    createdAt: string;
    isVisible: boolean;
    createdBy?: string;
};

type DeleteConfirmation = {
    title: string;
    message: string;
    onConfirm: () => void | Promise<void>;
};

type ListingRow = {
    id: number;
    title: string;
    category: string;
    location: string;
    price: string;
    period: string;
    availability: "Available now" | "Fully booked";
    owner: string;
    ownerAvatar: string;
    ownerId?: string;
    image: string;
    isVisible: boolean;
};

type BookingRow = {
    id: string;
    userId?: string;
    propertyId?: number;
    user: string;
    userAvatar: string;
    postedBy: string;
    postedByAvatar: string;
    listing: string;
    listingImage: string;
    date: string;
    amount: string;
    status: BookingStatus;
};

type ActivePage =
    | "users"
    | "listings"
    | "bookings"
    | "switchAccount"
    | "announcement"
    | "verification"
    | "userReport"
    | "listingReport";

type AdminUserDto = {
    id: string;
    name?: string;
    fullName?: string;
    email: string;
    phone?: string | null;
    birthday?: string | null;
    address?: string | null;
    avatar?: string | null;
    role?: string | null;
    status?: UserStatus | null;
    verified?: boolean | null;
    verificationStatus?: VerificationStatus | null;
    verificationId?: string | null;
    idType?: string | null;
    idImage?: string | null;
    submittedAt?: string | null;
    rejectionReason?: string | null;
};

type AdminUsersResponse = {
    users?: AdminUserDto[];
    ok?: boolean;
    id?: string;
};

type PropertyRow = {
    id: number;
    title: string;
    category: string;
    location: string | null;
    price: string;
    price_period: string;
    availability: "Available now" | "Fully booked";
    image: string;
    owner_id: string | null;
    host_name: string | null;
    host_image: string | null;
    is_visible: boolean;
};

type TourBookingRow = {
    id: string;
    property_id: number;
    user_id: string;
    tour_date: string;
    name: string;
    status: "pending" | "accepted" | "rejected" | "changes";
};

type ReportDatabaseRow = {
    id: string;
    reporter_id: string | null;
    property_id: number | null;
    reported_user_id: string | null;
    reason: string;
    created_at: string;
};

type SwitchRequestDatabaseRow = {
    id: string;
    user_id: string;
    target_account_type: "seeker" | "advertiser";
    requested_at: string;
    status: AccountSwitchStatus;
};

const primaryNav: NavItem[] = [
    { label: "User", icon: UserRound },
    { label: "Listings", icon: Building2 },
    { label: "Bookings", icon: CalendarCheck },
    { label: "Switch Account", icon: ArrowLeftRight },
    { label: "User Report", icon: Flag },
    { label: "Listing Report", icon: FileText },
    { label: "Reviews", icon: Star },
    { label: "Announcement", icon: Megaphone },
];

const hiddenListingIds = new Set<number>([5]);
const hiddenBookingIds = new Set<string>([
    "f69c4df6-17a3-499b-aba2-a201c91638e5",
]);

const statusStyles: Record<UserStatus, string> = {
    Active:
        "border border-green-200 bg-green-100 text-green-800 dark:border-green-400 dark:bg-green-300 dark:text-black",
    Inactive:
        "border border-red-200 bg-red-100 text-black dark:border-red-400 dark:bg-red-300 dark:text-black",
};

const switchStatusStyles: Record<AccountSwitchStatus, string> = {
    pending:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
    approved:
        "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    rejected:
        "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    cancelled:
        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const bookingStatusStyles: Record<BookingStatus, string> = {
    Confirmed:
        "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    Pending:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
    Completed:
        "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    Cancelled:
        "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    Rejected:
        "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    Changes:
        "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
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

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function resolveAvatarUrl(
    path: string | null | undefined,
    refresh = false,
) {
    if (!path) return "";

    let url = path;

    if (!/^(https?:|data:|blob:)/.test(path)) {
        url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }

    if (refresh && url.startsWith("http")) {
        const separator = url.includes("?") ? "&" : "?";
        url = `${url}${separator}v=${Date.now()}`;
    }

    return url;
}

function getRoleIcon(role: string) {
    return role === "Admin"
        ? ShieldCheck
        : role === "Advertiser"
            ? BriefcaseBusiness
            : UserRound;
}

function getRoleClass(role: string) {
    return role === "Admin"
        ? "text-indigo-600 dark:text-indigo-400"
        : role === "Advertiser"
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-amber-600 dark:text-amber-400";
}

function getNavPage(label: string): ActivePage | null {
    switch (label) {
        case "User":
            return "users";
        case "Listings":
            return "listings";
        case "Bookings":
            return "bookings";
        case "Switch Account":
            return "switchAccount";
        case "User Report":
            return "userReport";
        case "Listing Report":
            return "listingReport";
        case "Announcement":
            return "announcement";
        default:
            return null;
    }
}

function formatDate(value?: string | null) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function displayRole(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeEmail(value: string) {
    return value.trim().toLowerCase();
}

function friendlyAdminUsersError(message: string) {
    const normalized = message.toLowerCase();

    if (
        normalized.includes("already registered") ||
        normalized.includes("already exists") ||
        normalized.includes("duplicate") ||
        normalized.includes("unique constraint")
    ) {
        return "A user with this email already exists. Please use a different email.";
    }

    if (normalized.includes("failed to send a request to the edge function")) {
        return "We could not reach the user service. Check your connection and try again.";
    }

    if (normalized.includes("invalid") && normalized.includes("email")) {
        return "Please enter a valid email address.";
    }

    if (normalized.includes("password")) {
        return "The password must be at least 6 characters.";
    }

    if (normalized.includes("admin access")) {
        return "You do not have permission to perform this admin action.";
    }

    if (normalized.includes("sign in") || normalized.includes("session")) {
        return "Your session has expired. Please sign in again.";
    }

    return message;
}

function assertEmailAvailable(
    users: UserRow[],
    email: string,
    excludeId?: string,
) {
    const normalized = normalizeEmail(email);
    const exists = users.some(
        (user) =>
            user.id !== excludeId &&
            normalizeEmail(user.email) === normalized,
    );

    if (exists) {
        throw new Error(
            "A user with this email already exists. Please use a different email.",
        );
    }
}

function mapAdminUser(dto: AdminUserDto): UserRow {
    const name = dto.name || dto.fullName || dto.email;
    const role =
        dto.role && ["Admin", "Seeker", "Advertiser"].includes(dto.role)
            ? dto.role
            : "Seeker";
    const avatarPath = dto.avatar ?? "";
    const verificationStatus =
        dto.verificationStatus ??
        (dto.verified ? "verified" : "none");

    return {
        id: dto.id,
        name,
        email: dto.email,
        phone: dto.phone ?? "",
        birthday: dto.birthday ?? undefined,
        address: dto.address ?? undefined,
        initials: getInitials(name),
        avatar: resolveAvatarUrl(avatarPath, true),
        avatarPath,
        role,
        roleIcon: getRoleIcon(role),
        roleClass: getRoleClass(role),
        status: dto.status === "Inactive" ? "Inactive" : "Active",
        verified: verificationStatus === "verified",
        verificationStatus,
        verificationId: dto.verificationId ?? null,
        idType: dto.idType ?? undefined,
        idImage: dto.idImage ?? undefined,
        submittedAt: formatDate(dto.submittedAt),
        rejectionReason: dto.rejectionReason ?? undefined,
    };
}

async function invokeAdminUsers(
    action: "list" | "create" | "update" | "delete" | "setStatus",
    payload: Record<string, unknown> = {},
): Promise<AdminUsersResponse> {
    const { data, error } = await supabase.functions.invoke("admin-users", {
        body: { action, ...payload },
    });

    if (error) {
        let message =
            error instanceof Error ? error.message : "Unknown error";
        const context = (error as { context?: unknown }).context;

        if (context instanceof Response) {
            try {
                const body = (await context.clone().json()) as {
                    error?: string;
                    message?: string;
                };
                if (body.error) message = body.error;
                else if (body.message) message = body.message;
            } catch {
                message = error.message;
            }
        } else if (
            context instanceof Error &&
            context.message &&
            message.includes("Failed to send a request")
        ) {
            message = context.message;
        }

        throw new Error(friendlyAdminUsersError(message));
    }

    if (
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof data.error === "string"
    ) {
        throw new Error(friendlyAdminUsersError(data.error));
    }

    return (data ?? {}) as AdminUsersResponse;
}

function mapPropertyToListing(
    row: PropertyRow,
    users: UserRow[],
): ListingRow {
    const owner = users.find((user) => user.id === row.owner_id);

    return {
        id: row.id,
        title: row.title,
        category: row.category,
        location: row.location ?? "Not provided",
        price: row.price,
        period: row.price_period,
        availability: row.availability,
        owner: owner?.name ?? row.host_name ?? "Unknown owner",
        ownerAvatar: resolveAvatarUrl(owner?.avatar ?? row.host_image),
        ownerId: row.owner_id ?? undefined,
        image: row.image,
        isVisible: row.is_visible,
    };
}

function mapBookingToRow(
    row: TourBookingRow,
    users: UserRow[],
    properties: PropertyRow[],
): BookingRow {
    const user = users.find((item) => item.id === row.user_id);
    const property = properties.find((item) => item.id === row.property_id);
    const owner = users.find((item) => item.id === property?.owner_id);
    const statusMap: Record<TourBookingRow["status"], BookingStatus> = {
        pending: "Pending",
        accepted: "Confirmed",
        rejected: "Rejected",
        changes: "Changes",
    };

    return {
        id: row.id,
        userId: row.user_id,
        propertyId: row.property_id,
        user: user?.name ?? row.name,
        userAvatar: user?.avatar ?? "",
        postedBy:
            owner?.name ?? property?.host_name ?? "Unknown owner",
        postedByAvatar:
            owner?.avatar ||
            resolveAvatarUrl(property?.host_image) ||
            "",
        listing: property?.title ?? "Unknown listing",
        listingImage: property?.image ?? "",
        date: formatDate(row.tour_date),
        amount: property?.price ?? "",
        status: statusMap[row.status],
    };
}

function mapReportToRow(
    row: ReportDatabaseRow,
    users: UserRow[],
    properties: PropertyRow[],
): ReportRow {
    const reporter = users.find((user) => user.id === row.reporter_id);
    const reportedUser = users.find(
        (user) => user.id === row.reported_user_id,
    );
    const property = properties.find(
        (item) => item.id === row.property_id,
    );
    const isListing = row.property_id !== null;

    return {
        id: row.id,
        reportedBy: reporter?.name ?? "Unknown user",
        reportedByAvatar: reporter?.avatar ?? "",
        reporterId: row.reporter_id ?? undefined,
        target: isListing
            ? property?.title ?? "Unknown listing"
            : reportedUser?.name ?? "Unknown user",
        targetAvatar: isListing
            ? property?.image ?? ""
            : reportedUser?.avatar ?? "",
        reportedUserId: isListing
            ? undefined
            : row.reported_user_id ?? undefined,
        listingId: row.property_id ?? undefined,
        ownerId: property?.owner_id ?? undefined,
        reason: row.reason,
        date: formatDate(row.created_at),
    };
}

function mapSwitchToRequest(
    row: SwitchRequestDatabaseRow,
    users: UserRow[],
): AccountSwitchRequest {
    const user = users.find((item) => item.id === row.user_id);

    return {
        id: row.id,
        userId: row.user_id,
        currentAccount: user?.role ?? "Unknown",
        requestedAccount: displayRole(row.target_account_type),
        requestedAt: formatDate(row.requested_at),
        status: row.status,
    };
}

function StayFinderLogo() {
    return (
        <Link
            href="/"
            aria-label="StayFinder home"
            className="flex items-center gap-2"
        >
            <Image
                src={logo}
                alt="StayFinder icon"
                width={36}
                height={36}
                className="hidden h-9 w-9 object-contain lg:block"
                priority
            />
            <span className="hidden text-xl font-bold tracking-tight text-slate-800 dark:text-white sm:inline">
                StayFinder
            </span>
        </Link>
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

    useEffect(() => {
        setImageFailed(false);
    }, [src]);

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
                                loading,
                                onClose,
                                onSelect,
                                onRemove,
                            }: {
    notifications: NotificationItem[];
    loading: boolean;
    onClose: () => void;
    onSelect: (id: NotificationItem["id"]) => void;
    onRemove: (id: NotificationItem["id"]) => void;
}) {
    return (
        <div className="fixed inset-0 z-[70]" onClick={onClose}>
            <div
                className="absolute right-4 top-20 w-[290px] rounded-2xl border border-gray-300 bg-white p-3 shadow-2xl dark:border-gray-600 dark:bg-gray-900 md:w-96"
                onClick={(event) => event.stopPropagation()}
            >
                {loading ? (
                    <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-gray-500 dark:text-gray-300">
                        <Bell size={21} />
                        <span>Loading notifications...</span>
                    </div>
                ) : notifications.length > 0 ? (
                    <div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
                        {notifications.map((notification) => (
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
                                        {notification.time && (
                                            <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                                                {notification.time}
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
    );
}

function UserActionsMenu({
                             user,
                             onView,
                             onEdit,
                             onDelete,
                             onToggleSuspend,
                             onToggleVerification,
                         }: {
    user: UserRow;
    onView: (user: UserRow) => void;
    onEdit: (user: UserRow) => void;
    onDelete: (user: UserRow) => void;
    onToggleSuspend: (id: string) => void;
    onToggleVerification: (user: UserRow) => void;
}) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const isActive = user.status === "Active";
    const isVerified =
        user.verified || user.verificationStatus === "verified";

    function toggleMenu() {
        if (!open) {
            const rect = buttonRef.current?.getBoundingClientRect();

            if (rect) {
                const menuWidth = 176;
                const menuHeight = 174;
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
                                    onToggleVerification(user);
                                }}
                                className={itemClass}
                            >
                                {isVerified ? (
                                    <X size={16} />
                                ) : (
                                    <ShieldCheck size={16} />
                                )}
                                {isVerified ? "Unverify" : "Verify"}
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
            className={`sf-sidebar lg:sticky lg:top-24 z-50 mt-8 ml-8 mr-4 mb-4 flex h-[calc(100vh-7rem)] w-[250px] shrink-0 self-start flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_10px_35px_rgba(15,23,42,0.12)] transition-all duration-300 hover:shadow-[0_16px_45px_rgba(15,23,42,0.16)] dark:border-gray-700 dark:bg-gray-900 dark:shadow-[0_10px_35px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_16px_45px_rgba(0,0,0,0.6)] ${
                minimized ? "lg:w-20" : ""
            } ${open ? "sf-open" : ""}`}
        >
            <div
                className={`flex h-14 shrink-0 items-center justify-end gap-2 px-5 ${
                    minimized ? "lg:justify-center lg:px-1" : ""
                }`}
            >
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

            <nav
                className={`flex-1 space-y-1 overflow-y-auto px-4 py-4 ${
                    minimized ? "lg:px-3" : ""
                }`}
            >
                {primaryNav.map((item) => {
                    const Icon = item.icon;
                    const page = getNavPage(item.label);

                    if (page) {
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => onNavigate(page)}
                                aria-current={
                                    activePage === page ? "page" : undefined
                                }
                                title={minimized ? item.label : undefined}
                                className={navButtonClass(
                                    activePage === page,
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
                    userName,
                    avatarUrl,
                }: {
    onMenuClick: () => void;
    search: string;
    onSearchChange: (value: string) => void;
    isNotificationsOpen: boolean;
    unreadCount: number;
    onToggleNotifications: () => void;
    userName: string;
    avatarUrl: string;
}) {
    return (
        <header className="sticky top-0 z-40 w-full bg-white text-slate-700 shadow-[0_6px_25px_rgba(15,23,42,0.1)] transition-shadow hover:shadow-[0_10px_35px_rgba(15,23,42,0.14)] dark:bg-gray-900 dark:text-gray-100 dark:shadow-[0_6px_25px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_10px_35px_rgba(0,0,0,0.6)]">
            <div className="relative flex h-16 items-center px-4 sm:px-6">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Toggle sidebar"
                        className="-m-2 cursor-pointer p-2 text-slate-500 transition-colors hover:text-slate-800 dark:text-gray-300 dark:hover:text-white lg:hidden"
                    >
                        <Menu size={22} />
                    </button>

                    <StayFinderLogo />
                </div>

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
                    <Link
                        href="http://localhost:3000/profile"
                        aria-label="Open your profile"
                        className="relative block"
                    >
                        <Avatar
                            src={avatarUrl || undefined}
                            name={userName}
                            initials={getInitials(userName)}
                            size="nav"
                            isAdmin
                        />
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </Link>
                </div>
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
                        {stat.change && (
                            <span
                                className={`pb-1 text-xs font-semibold ${
                                    isNegative
                                        ? "text-rose-500 dark:text-rose-400"
                                        : "text-emerald-500 dark:text-emerald-400"
                                }`}
                            >
                                {stat.change}
                            </span>
                        )}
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
    onSave: (user: UserRow) => void | Promise<void>;
    inline?: boolean;
}) {
    const isEditing = Boolean(initialUser);
    const [role, setRole] = useState(initialUser?.role ?? "Seeker");
    const [avatarPreview, setAvatarPreview] = useState(
        initialUser?.avatar ?? "",
    );
    const [avatarChanged, setAvatarChanged] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [saving, setSaving] = useState(false);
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
                setAvatarChanged(true);
            }
        };

        reader.readAsDataURL(file);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();
        const birthday = String(formData.get("birthday") ?? "");
        const address = String(formData.get("address") ?? "").trim();
        const password = String(formData.get("password") ?? "");

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setToast({
                type: "error",
                message: "Please enter a valid email address.",
            });
            return;
        }

        if ((!isEditing || password) && password.length < 6) {
            setToast({
                type: "error",
                message: "Your password must be at least 6 characters.",
            });
            return;
        }

        const displayName = name || "Unnamed User";
        const initials = getInitials(displayName);
        const avatarValue = avatarChanged
            ? avatarPreview
            : initialUser?.avatarPath ?? initialUser?.avatar ?? "";

        setSaving(true);

        try {
            await onSave({
                id: initialUser?.id ?? crypto.randomUUID(),
                name: displayName,
                email,
                phone,
                birthday,
                address,
                initials,
                avatar: avatarValue,
                avatarPath: avatarValue,
                role,
                roleIcon: getRoleIcon(role),
                roleClass: getRoleClass(role),
                status: initialUser?.status ?? "Active",
                verified: initialUser?.verified ?? false,
                verificationStatus: initialUser?.verificationStatus,
                verificationId: initialUser?.verificationId,
                idType: initialUser?.idType,
                idImage: initialUser?.idImage,
                submittedAt: initialUser?.submittedAt,
                rejectionReason: initialUser?.rejectionReason,
                password,
            });
            onClose();
        } catch (error) {
            setToast({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Unable to save user.",
            });
        } finally {
            setSaving(false);
        }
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
                                onClick={() => {
                                    setAvatarPreview("");
                                    setAvatarChanged(true);
                                }}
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
                        <button
                            type="submit"
                            disabled={saving}
                            className={addButtonClass}
                        >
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
    onToggleSuspend: (id: string) => void;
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
                        <span className="font-semibold">{user.name}</span>? This
                        action cannot be undone.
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

function ConfirmDeleteModal({
                                title,
                                message,
                                onClose,
                                onConfirm,
                            }: {
    title: string;
    message: string;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
}) {
    if (typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed inset-0 flex items-center justify-center bg-black/50 p-4"
            style={{ zIndex: 300000 }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-delete-title"
                aria-describedby="confirm-delete-description"
                className="relative w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            >
                <div className="flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                        <Trash2 size={22} />
                    </span>
                    <h2
                        id="confirm-delete-title"
                        className="mt-4 text-xl font-bold text-slate-800 dark:text-white"
                    >
                        {title}
                    </h2>
                    <p
                        id="confirm-delete-description"
                        className="mt-2 text-sm leading-6 text-slate-500 dark:text-gray-400"
                    >
                        {message}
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
                        onClick={() => {
                            void onConfirm();
                        }}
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
                                        {user.submittedAt || "Not provided"}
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

function SwitchAccountPage({
                               requests,
                               users,
                               onApprove,
                               onReject,
                               onDelete,
                           }: {
    requests: AccountSwitchRequest[];
    users: UserRow[];
    onApprove: (request: AccountSwitchRequest) => void;
    onReject: (request: AccountSwitchRequest) => void;
    onDelete: (request: AccountSwitchRequest) => void;
}) {
    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    Account switch requests
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                    Review when users requested to switch account type.
                </p>
            </div>

            <section
                className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-900 ${containerHoverClass}`}
            >
                {requests.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1200px] text-left text-sm">
                            <thead className="bg-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:bg-gray-700 dark:text-white">
                            <tr>
                                <th className="px-6 py-4">User</th>
                                <th className="px-4 py-4">
                                    Current account
                                </th>
                                <th className="px-4 py-4">
                                    Wants to switch to
                                </th>
                                <th className="px-4 py-4">Requested at</th>
                                <th className="px-4 py-4">Status</th>
                                <th className="px-6 py-4 text-right">
                                    Action
                                </th>
                            </tr>
                            </thead>
                            <tbody>
                            {requests.map((request) => {
                                const user = users.find(
                                    (item) => item.id === request.userId,
                                );
                                const CurrentRoleIcon = getRoleIcon(
                                    request.currentAccount,
                                );
                                const RequestedRoleIcon = getRoleIcon(
                                    request.requestedAccount,
                                );
                                const statusLabel = displayRole(
                                    request.status,
                                );

                                return (
                                    <tr
                                        key={request.id}
                                        className="border-b border-gray-200 bg-white transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900"
                                    >
                                        <td className="px-6 py-4">
                                            {user ? (
                                                <div className="flex items-center gap-3">
                                                    <Avatar
                                                        src={user.avatar}
                                                        name={user.name}
                                                        initials={
                                                            user.initials
                                                        }
                                                        isAdmin={
                                                            user.role ===
                                                            "Admin"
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
                                            ) : (
                                                <span className="text-slate-500">
                                                        Unknown user
                                                    </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <CurrentRoleIcon
                                                    size={18}
                                                    className={getRoleClass(
                                                        request.currentAccount,
                                                    )}
                                                />
                                                <span className="font-medium text-slate-600 dark:text-gray-300">
                                                        {
                                                            request.currentAccount
                                                        }
                                                    </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <RequestedRoleIcon
                                                    size={18}
                                                    className={getRoleClass(
                                                        request.requestedAccount,
                                                    )}
                                                />
                                                <span className="font-medium text-slate-600 dark:text-gray-300">
                                                        {
                                                            request.requestedAccount
                                                        }
                                                    </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                            {request.requestedAt}
                                        </td>
                                        <td className="px-4 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${switchStatusStyles[request.status]}`}
                                                >
                                                    {statusLabel}
                                                </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onApprove(request)
                                                    }
                                                    className="h-9 cursor-pointer rounded-lg border border-green-600 bg-green-100 px-3 text-xs font-semibold text-black transition hover:bg-green-200"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onReject(request)
                                                    }
                                                    className="h-9 cursor-pointer rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition hover:bg-red-700"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDelete(request)
                                                    }
                                                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-red-300 bg-white px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-950"
                                                >
                                                    <Trash2 size={14} />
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
                ) : (
                    <div className="px-6 py-12 text-center">
                        <ArrowLeftRight
                            size={32}
                            className="mx-auto text-gray-400"
                        />
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-gray-300">
                            No account switch requests.
                        </p>
                    </div>
                )}
            </section>
        </main>
    );
}

function AnnouncementsPage({
                               announcements,
                               shownAnnouncementId,
                               onAdd,
                               onEdit,
                               onDelete,
                               onShow,
                           }: {
    announcements: AnnouncementItem[];
    shownAnnouncementId: number | null;
    onAdd: (message: string) => void;
    onEdit: (id: number, message: string) => void;
    onDelete: (id: number) => void;
    onShow: (id: number) => void;
}) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [viewingAnnouncement, setViewingAnnouncement] =
        useState<AnnouncementItem | null>(null);
    const [text, setText] = useState("");
    const [error, setError] = useState("");

    function handleOpenAdd() {
        setEditingId(null);
        setText("");
        setError("");
        setIsFormOpen(true);
    }

    function handleCloseForm() {
        setIsFormOpen(false);
        setEditingId(null);
        setText("");
        setError("");
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const message = text.trim();

        if (!message) {
            setError("Please write an announcement.");
            return;
        }

        if (editingId === null) {
            onAdd(message);
        } else {
            onEdit(editingId, message);
        }

        handleCloseForm();
    }

    function handleEdit(item: AnnouncementItem) {
        setEditingId(item.id);
        setText(item.message);
        setError("");
        setIsFormOpen(true);
    }

    function openAnnouncement(item: AnnouncementItem) {
        setViewingAnnouncement(item);
    }

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                        Announcements
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                        Add text announcements and choose one to show on the
                        main page. Click a card to read the full announcement.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleOpenAdd}
                    className={addButtonClass}
                >
                    <Plus size={18} />
                    Add announcement
                </button>
            </div>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-md dark:border-gray-600 dark:bg-gray-900">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                    Your announcements
                </h2>

                {announcements.length > 0 ? (
                    <div
                        className="mt-4 grid grid-cols-3 gap-4"
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(3, minmax(0, 1fr))",
                            gridAutoRows: "16rem",
                            gap: "1rem",
                        }}
                    >
                        {announcements.map((item) => {
                            const isShown = item.id === shownAnnouncementId;

                            return (
                                <article
                                    key={item.id}
                                    role="button"
                                    tabIndex={0}
                                    aria-label="View full announcement"
                                    onClick={() => openAnnouncement(item)}
                                    onKeyDown={(event) => {
                                        if (
                                            event.target !==
                                            event.currentTarget
                                        ) {
                                            return;
                                        }

                                        if (
                                            event.key === "Enter" ||
                                            event.key === " "
                                        ) {
                                            event.preventDefault();
                                            openAnnouncement(item);
                                        }
                                    }}
                                    style={{ height: "16rem" }}
                                    className="flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600"
                                >
                                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                                        <div className="min-h-0 flex-1 overflow-hidden">
                                            <p
                                                className={`h-full min-w-0 overflow-hidden whitespace-pre-wrap break-words text-sm leading-5 ${
                                                    isShown
                                                        ? "text-green-700 dark:text-green-400"
                                                        : "text-slate-700 dark:text-gray-200"
                                                }`}
                                            >
                                                {item.message}
                                            </p>
                                        </div>

                                        <p className="mt-2 shrink-0 text-xs text-slate-500 dark:text-gray-400">
                                            {item.createdAt}
                                        </p>
                                    </div>

                                    <div
                                        className="mt-3 flex shrink-0 flex-wrap gap-2"
                                        onClick={(event) =>
                                            event.stopPropagation()
                                        }
                                        onKeyDown={(event) =>
                                            event.stopPropagation()
                                        }
                                    >
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(item)}
                                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                        >
                                            <Pencil size={14} />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(item.id)}
                                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition hover:bg-red-700"
                                        >
                                            <Trash2 size={14} />
                                            Delete
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onShow(item.id)}
                                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                        >
                                            <Eye size={14} />
                                            {isShown
                                                ? "Remove from main page"
                                                : "Show on main page"}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="py-12 text-center">
                        <Megaphone
                            size={32}
                            className="mx-auto text-gray-400"
                        />
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-gray-300">
                            No announcements yet.
                        </p>
                    </div>
                )}
            </section>

            {isFormOpen && typeof document !== "undefined"
                ? createPortal(
                    <div
                        className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 p-4"
                        onClick={(event) => {
                            if (event.target === event.currentTarget) {
                                handleCloseForm();
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="announcement-form-title"
                            className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                        >
                            <div className="flex items-center justify-between gap-4">
                                <h2
                                    id="announcement-form-title"
                                    className="text-lg font-bold text-slate-800 dark:text-white"
                                >
                                    {editingId === null
                                        ? "Add announcement"
                                        : "Edit announcement"}
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleCloseForm}
                                    aria-label="Close announcement form"
                                    className="cursor-pointer rounded-full p-2 text-slate-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="mt-4 space-y-3"
                            >
                                {error && (
                                    <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                                        {error}
                                    </p>
                                )}

                                <textarea
                                    value={text}
                                    onChange={(event) =>
                                        setText(event.target.value)
                                    }
                                    rows={5}
                                    autoFocus
                                    placeholder="Write your announcement..."
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                                />

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={handleCloseForm}
                                        className="h-11 cursor-pointer rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className={addButtonClass}
                                    >
                                        {editingId === null
                                            ? "Add announcement"
                                            : "Save changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body,
                )
                : null}

            {viewingAnnouncement && typeof document !== "undefined"
                ? createPortal(
                    <div
                        className="fixed inset-0 flex items-center justify-center bg-black/50 p-4"
                        style={{ zIndex: 200000, overflow: "hidden" }}
                        onClick={(event) => {
                            if (event.target === event.currentTarget) {
                                setViewingAnnouncement(null);
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="view-announcement-title"
                            style={{ maxHeight: "60vh" }}
                            className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                        >
                            <div className="flex shrink-0 items-start justify-between gap-4">
                                <div>
                                    <h2
                                        id="view-announcement-title"
                                        className="text-base font-bold text-slate-800 dark:text-white"
                                    >
                                        Announcement
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                                        {viewingAnnouncement.createdAt}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setViewingAnnouncement(null)
                                    }
                                    aria-label="Close full announcement"
                                    className="cursor-pointer rounded-full p-1 text-slate-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <p
                                className="mt-3 min-h-0 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 dark:text-gray-200"
                                style={{
                                    maxHeight: "35vh",
                                    overflowY: "auto",
                                    overscrollBehavior: "contain",
                                }}
                            >
                                {viewingAnnouncement.message}
                            </p>

                            <div className="mt-4 flex shrink-0 justify-end">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setViewingAnnouncement(null)
                                    }
                                    className="h-10 cursor-pointer rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body,
                )
                : null}
        </main>
    );
}
function ReportActionsMenu({
                               report,
                               title,
                               users,
                               onViewUser,
                               onDelete,
                           }: {
    report: ReportRow;
    title: "User Report" | "Listing Report";
    users: UserRow[];
    onViewUser: (user: UserRow) => void;
    onDelete: (report: ReportRow) => void;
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
            <div className="flex items-center justify-end gap-2">
                <button
                    type="button"
                    aria-label={`Delete report ${report.id}`}
                    title="Delete report"
                    onClick={() => onDelete(report)}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-red-300 bg-red-50 text-red-600 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-950 dark:text-red-400 dark:hover:bg-red-900"
                >
                    <Trash2 size={17} />
                </button>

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
                                            href={`/properties/${report.listingId}`}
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
                         onDelete,
                     }: {
    title: "User Report" | "Listing Report";
    reports: ReportRow[];
    users: UserRow[];
    onViewUser: (user: UserRow) => void;
    onDelete: (report: ReportRow) => void;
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
                                        onDelete={onDelete}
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

function PaginationFooter({
                              page,
                              totalPages,
                              firstRow,
                              lastRow,
                              total,
                              onPageChange,
                          }: {
    page: number;
    totalPages: number;
    firstRow: number;
    lastRow: number;
    total: number;
    onPageChange: (page: number) => void;
}) {
    return (
        <div className="flex flex-col gap-3 px-6 py-4 text-sm text-slate-500 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4">
                <span>Rows per page: {rowsPerPage}</span>
                <span>
                    {firstRow}–{lastRow} of {total}
                </span>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Previous page"
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                    <ChevronLeft size={18} />
                </button>
                <button
                    type="button"
                    aria-label="Next page"
                    onClick={() =>
                        onPageChange(Math.min(totalPages, page + 1))
                    }
                    disabled={page === totalPages}
                    className={`${actionIconButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
}

type TableActionItem = {
    label: string;
    icon: typeof Eye;
    onClick: () => void;
    className?: string;
};

function TableActionsMenu({
                              label,
                              items,
                          }: {
    label: string;
    items: TableActionItem[];
}) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    function toggleMenu() {
        if (!open) {
            const rect = buttonRef.current?.getBoundingClientRect();

            if (rect) {
                const menuWidth = 176;
                const menuHeight = items.length * 40 + 16;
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

    return (
        <>
            <div className="flex justify-end">
                <button
                    ref={buttonRef}
                    type="button"
                    aria-label={label}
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
                        aria-label={label}
                        style={position}
                        className="fixed z-[100] w-44 rounded-xl border border-gray-300 bg-white p-2 shadow-xl dark:border-gray-600 dark:bg-gray-900"
                    >
                        <div className="space-y-1">
                            {items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <button
                                        key={item.label}
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setOpen(false);
                                            item.onClick();
                                        }}
                                        className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                                            item.className ??
                                            "text-slate-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                                        }`}
                                    >
                                        <Icon size={16} />
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>,
                    document.body,
                )
                : null}
        </>
    );
}

function ListingsPage({
                          listings,
                          onDelete,
                          onToggleVisibility,
                      }: {
    listings: ListingRow[];
    onDelete: (listing: ListingRow) => void;
    onToggleVisibility: (listing: ListingRow) => void;
}) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.max(
        1,
        Math.ceil(listings.length / rowsPerPage),
    );
    const page = Math.min(currentPage, totalPages);
    const paginatedListings = listings.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage,
    );
    const firstRow =
        listings.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
    const lastRow = Math.min(page * rowsPerPage, listings.length);

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    Listings
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                    Review all houses and hostels listed on StayFinder.
                </p>
            </div>

            <section
                className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-900 ${containerHoverClass}`}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px] text-left text-sm">
                        <thead className="bg-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:bg-gray-700 dark:text-white">
                        <tr>
                            <th className="px-6 py-4">Listing</th>
                            <th className="px-4 py-4">Owner</th>
                            <th className="px-4 py-4">Category</th>
                            <th className="px-4 py-4">Location</th>
                            <th className="px-4 py-4">Price</th>
                            <th className="px-4 py-4">Availability</th>
                            <th className="px-6 py-4 text-right">
                                Action
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {paginatedListings.map((listing) => (
                            <tr
                                key={listing.id}
                                className="border-b border-gray-200 bg-white transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900"
                            >
                                <td className="px-6 py-4">
                                    <Link
                                        href={`/properties/${listing.id}`}
                                        aria-label={`View ${listing.title}`}
                                        className="flex items-center gap-3"
                                    >
                                        <img
                                            src={listing.image}
                                            alt={listing.title}
                                            className="h-12 w-16 shrink-0 rounded-xl object-cover"
                                        />
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-800 dark:text-white">
                                                {listing.title}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-gray-400">
                                                Listing #{listing.id}
                                            </p>
                                        </div>
                                    </Link>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-2">
                                        <Avatar
                                            src={listing.ownerAvatar}
                                            name={listing.owner}
                                            initials={getInitials(
                                                listing.owner,
                                            )}
                                            size="sm"
                                        />
                                        <span className="font-medium text-slate-600 dark:text-gray-300">
                                                {listing.owner}
                                            </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                    {listing.category}
                                </td>
                                <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                    {listing.location}
                                </td>
                                <td className="px-4 py-4">
                                        <span className="font-semibold text-slate-800 dark:text-white">
                                            {listing.price}
                                        </span>
                                    <span className="ml-1 text-xs text-slate-500 dark:text-gray-400">
                                            {listing.period}
                                        </span>
                                </td>
                                <td className="px-4 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                listing.availability ===
                                                "Available now"
                                                    ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                                    : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                            }`}
                                        >
                                            {listing.availability}
                                        </span>
                                </td>
                                <td className="px-6 py-4">
                                    <TableActionsMenu
                                        label={`Actions for listing ${listing.id}`}
                                        items={[
                                            {
                                                label: "Delete",
                                                icon: Trash2,
                                                onClick: () =>
                                                    onDelete(listing),
                                                className:
                                                    "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950",
                                            },
                                            {
                                                label: listing.isVisible
                                                    ? "Hide from page"
                                                    : "Show on page",
                                                icon: listing.isVisible
                                                    ? EyeOff
                                                    : Eye,
                                                onClick: () =>
                                                    onToggleVisibility(
                                                        listing,
                                                    ),
                                            },
                                        ]}
                                    />
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {listings.length > 0 && (
                    <PaginationFooter
                        page={page}
                        totalPages={totalPages}
                        firstRow={firstRow}
                        lastRow={lastRow}
                        total={listings.length}
                        onPageChange={setCurrentPage}
                    />
                )}

                {listings.length === 0 && (
                    <div className="px-6 py-12 text-center">
                        <Building2
                            size={32}
                            className="mx-auto text-gray-400"
                        />
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-gray-300">
                            No listings found.
                        </p>
                    </div>
                )}
            </section>
        </main>
    );
}

function BookingsPage({
                          bookings,
                          onApprove,
                          onReject,
                          onDelete,
                      }: {
    bookings: BookingRow[];
    onApprove: (booking: BookingRow) => void;
    onReject: (booking: BookingRow) => void;
    onDelete: (booking: BookingRow) => void;
}) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.max(
        1,
        Math.ceil(bookings.length / rowsPerPage),
    );
    const page = Math.min(currentPage, totalPages);
    const paginatedBookings = bookings.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage,
    );
    const firstRow =
        bookings.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
    const lastRow = Math.min(page * rowsPerPage, bookings.length);

    return (
        <main className="w-full min-w-0 p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    Bookings
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                    Review bookings made by users for listings.
                </p>
            </div>

            <section
                className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-900 ${containerHoverClass}`}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px] text-left text-sm">
                        <thead className="bg-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:bg-gray-700 dark:text-white">
                        <tr>
                            <th className="px-6 py-4">Booked by</th>
                            <th className="px-4 py-4">Posted by</th>
                            <th className="px-4 py-4">Listing</th>
                            <th className="px-4 py-4">Date</th>
                            <th className="px-4 py-4">Amount</th>
                            <th className="px-4 py-4">Status</th>
                            <th className="px-6 py-4 text-right">
                                Action
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {paginatedBookings.map((booking) => (
                            <tr
                                key={booking.id}
                                className="border-b border-gray-200 bg-white transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900"
                            >
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <Avatar
                                            src={booking.userAvatar}
                                            name={booking.user}
                                            initials={getInitials(
                                                booking.user,
                                            )}
                                            size="sm"
                                        />
                                        <span className="font-medium text-slate-600 dark:text-gray-300">
                                                {booking.user}
                                            </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-2">
                                        <Avatar
                                            src={booking.postedByAvatar}
                                            name={booking.postedBy}
                                            initials={getInitials(
                                                booking.postedBy,
                                            )}
                                            size="sm"
                                        />
                                        <span className="font-medium text-slate-600 dark:text-gray-300">
                                                {booking.postedBy}
                                            </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={booking.listingImage}
                                            alt={booking.listing}
                                            className="h-10 w-14 shrink-0 rounded-lg object-cover"
                                        />
                                        <span className="font-medium text-slate-600 dark:text-gray-300">
                                                {booking.listing}
                                            </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-slate-500 dark:text-gray-400">
                                    {booking.date}
                                </td>
                                <td className="px-4 py-4 font-semibold text-slate-800 dark:text-white">
                                    {booking.amount}
                                </td>
                                <td className="px-4 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${bookingStatusStyles[booking.status]}`}
                                        >
                                            {booking.status}
                                        </span>
                                </td>
                                <td className="px-6 py-4">
                                    <TableActionsMenu
                                        label={`Actions for booking ${booking.id}`}
                                        items={[
                                            {
                                                label: "Approve",
                                                icon: Check,
                                                onClick: () =>
                                                    onApprove(booking),
                                                className:
                                                    "text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950",
                                            },
                                            {
                                                label: "Reject",
                                                icon: X,
                                                onClick: () =>
                                                    onReject(booking),
                                                className:
                                                    "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950",
                                            },
                                            {
                                                label: "Delete",
                                                icon: Trash2,
                                                onClick: () =>
                                                    onDelete(booking),
                                                className:
                                                    "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950",
                                            },
                                        ]}
                                    />
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {bookings.length > 0 && (
                    <PaginationFooter
                        page={page}
                        totalPages={totalPages}
                        firstRow={firstRow}
                        lastRow={lastRow}
                        total={bookings.length}
                        onPageChange={setCurrentPage}
                    />
                )}

                {bookings.length === 0 && (
                    <div className="px-6 py-12 text-center">
                        <CalendarCheck
                            size={32}
                            className="mx-auto text-gray-400"
                        />
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-gray-300">
                            No bookings found.
                        </p>
                    </div>
                )}
            </section>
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
    const [resolvedIdImage, setResolvedIdImage] = useState(
        user.idImage ?? "",
    );
    const status = user.verificationStatus ?? "none";

    useEffect(() => {
        let active = true;
        setImageFailed(false);

        async function resolveImage() {
            if (!user.idImage) {
                setResolvedIdImage("");
                return;
            }

            if (/^(https?:|data:|blob:)/.test(user.idImage)) {
                setResolvedIdImage(user.idImage);
                return;
            }

            const { data, error } = await supabase.storage
                .from("identity-documents")
                .createSignedUrl(user.idImage, 3600);

            if (active && !error && data?.signedUrl) {
                setResolvedIdImage(data.signedUrl);
            }
        }

        void resolveImage();

        return () => {
            active = false;
        };
    }, [user.idImage]);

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
                    {resolvedIdImage && !imageFailed ? (
                        <img
                            src={resolvedIdImage}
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
export default function AdminDashboardPage() {
    const [users, setUsers] = useState<UserRow[]>([]);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState<ActivePage>("users");
    const [roleFilter, setRoleFilter] = useState("");
    const [verificationFilter, setVerificationFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [hoveredUserId, setHoveredUserId] = useState<string | null>(null);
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
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isNotificationsLoading, setIsNotificationsLoading] = useState(true);
    const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
    const [adminName, setAdminName] = useState("Admin User");
    const [adminAvatarUrl, setAdminAvatarUrl] = useState("");
    const [switchRequests, setSwitchRequests] = useState<
        AccountSwitchRequest[]
    >([]);
    const [userReports, setUserReports] = useState<ReportRow[]>([]);
    const [listingReports, setListingReports] = useState<ReportRow[]>([]);
    const [listingRows, setListingRows] = useState<ListingRow[]>([]);
    const [bookingRows, setBookingRows] = useState<BookingRow[]>([]);
    const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
    const [shownAnnouncementId, setShownAnnouncementId] = useState<
        number | null
    >(null);
    const [deleteConfirmation, setDeleteConfirmation] =
        useState<DeleteConfirmation | null>(null);

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead,
    ).length;

    const visibleUsers = useMemo(
        () => users.filter((user) => user.id !== supabaseUserId),
        [users, supabaseUserId],
    );

    const stats: Stat[] = [
        {
            label: "Total Users",
            value: users.length.toLocaleString(),
            change: "",
            icon: UserRound,
            iconClass:
                "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300",
        },
        {
            label: "Advertisers",
            value: users
                .filter((user) => user.role === "Advertiser")
                .length.toLocaleString(),
            change: "",
            icon: UserPlus,
            iconClass:
                "bg-violet-100 text-violet-600 dark:bg-violet-900 dark:text-violet-300",
        },
        {
            label: "Seekers",
            value: users
                .filter((user) => user.role === "Seeker")
                .length.toLocaleString(),
            change: "",
            icon: UserCheck,
            iconClass:
                "bg-cyan-100 text-cyan-600 dark:bg-cyan-900 dark:text-cyan-300",
        },
        {
            label: "Suspended Users",
            value: users
                .filter((user) => user.status === "Inactive")
                .length.toLocaleString(),
            change: "",
            icon: UserCog,
            iconClass:
                "bg-rose-100 text-rose-600 dark:bg-rose-900 dark:text-rose-300",
        },
    ];

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return visibleUsers.filter((user) => {
            const matchesRole = !roleFilter || user.role === roleFilter;
            const matchesVerification =
                !verificationFilter ||
                (verificationFilter === "Verified"
                    ? user.verified
                    : !user.verified);
            const matchesStatus = !statusFilter || user.status === statusFilter;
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
    }, [
        visibleUsers,
        roleFilter,
        verificationFilter,
        statusFilter,
        search,
    ]);

    const refreshUsers = useCallback(async () => {
        const result = await invokeAdminUsers("list");
        const nextUsers = (result.users ?? []).map(mapAdminUser);
        setUsers(nextUsers);
        return nextUsers;
    }, []);

    const refreshTables = useCallback(
        async (currentUsers: UserRow[]) => {
            const [
                propertiesResult,
                bookingsResult,
                reportsResult,
                switchesResult,
            ] = await Promise.all([
                supabase.from("properties").select(
                    "id,title,category,location,price,price_period,availability,image,owner_id,host_name,host_image,is_visible",
                ),
                supabase.from("tour_bookings").select(
                    "id,property_id,user_id,tour_date,name,status",
                ),
                supabase.from("reports").select(
                    "id,reporter_id,property_id,reported_user_id,reason,created_at",
                ),
                supabase.from("account_type_requests").select(
                    "id,user_id,target_account_type,requested_at,status",
                ),
            ]);

            const failure = [
                propertiesResult,
                bookingsResult,
                reportsResult,
                switchesResult,
            ].find((result) => result.error);

            if (failure?.error) throw new Error(failure.error.message);

            const properties = (propertiesResult.data ??
                []) as unknown as PropertyRow[];
            const bookings = (bookingsResult.data ??
                []) as unknown as TourBookingRow[];
            const reports = (reportsResult.data ??
                []) as unknown as ReportDatabaseRow[];
            const switches = (switchesResult.data ??
                []) as unknown as SwitchRequestDatabaseRow[];

            setListingRows(
                properties.map((row) =>
                    mapPropertyToListing(row, currentUsers),
                ),
            );
            setBookingRows(
                bookings.map((row) =>
                    mapBookingToRow(row, currentUsers, properties),
                ),
            );
            setUserReports(
                reports
                    .filter((row) => row.property_id === null)
                    .map((row) =>
                        mapReportToRow(row, currentUsers, properties),
                    ),
            );
            setListingReports(
                reports
                    .filter((row) => row.property_id !== null)
                    .map((row) =>
                        mapReportToRow(row, currentUsers, properties),
                    ),
            );
            setSwitchRequests(
                switches.map((row) =>
                    mapSwitchToRequest(row, currentUsers),
                ),
            );
        },
        [],
    );

    const refreshAnnouncements = useCallback(async () => {
        const { data, error } = await supabase
            .from("announcements")
            .select("id,message,created_at,is_visible,created_by")
            .order("created_at", { ascending: false });

        if (error) throw error;

        const rows = (data ?? []) as SupabaseAnnouncementRow[];
        const nextAnnouncements = rows.map((row) => ({
            id: row.id,
            message: row.message,
            createdAt: formatDate(row.created_at),
            isVisible: row.is_visible,
            createdBy: row.created_by ?? undefined,
        }));

        setAnnouncements(nextAnnouncements);
        setShownAnnouncementId(
            nextAnnouncements.find((item) => item.isVisible)?.id ?? null,
        );
    }, []);

    const refreshAll = useCallback(async () => {
        const nextUsers = await refreshUsers();

        if (nextUsers) {
            await Promise.all([
                refreshTables(nextUsers),
                refreshAnnouncements(),
            ]);
        }

        return nextUsers;
    }, [refreshUsers, refreshTables, refreshAnnouncements]);

    function showError(error: unknown) {
        setToast({
            type: "error",
            message:
                error instanceof Error
                    ? error.message
                    : "Something went wrong.",
        });
    }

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

    useEffect(() => {
        let active = true;
        let requestId = 0;
        let authTimer: number | null = null;

        async function loadSupabaseData() {
            const currentRequest = ++requestId;
            if (active) setIsNotificationsLoading(true);

            try {
                const {
                    data: { user },
                    error: authError,
                } = await supabase.auth.getUser();

                if (!active || currentRequest !== requestId) return;

                if (authError || !user) {
                    setSupabaseUserId(null);
                    setUsers([]);
                    setListingRows([]);
                    setBookingRows([]);
                    setUserReports([]);
                    setListingReports([]);
                    setSwitchRequests([]);
                    setNotifications([]);
                    setAnnouncements([]);
                    setShownAnnouncementId(null);
                    setAdminName("Admin User");
                    setAdminAvatarUrl("");
                    setToast({
                        type: "error",
                        message:
                            authError?.message ??
                            "Sign in to load your Supabase data.",
                    });
                    return;
                }

                setSupabaseUserId(user.id);

                const [profileResult, notificationsResult] = await Promise.all([
                    supabase
                        .from("profiles")
                        .select("full_name, avatar_url")
                        .eq("id", user.id)
                        .maybeSingle(),
                    supabase
                        .from("notifications")
                        .select("id, title, message, is_read, created_at")
                        .eq("user_id", user.id)
                        .order("created_at", { ascending: false }),
                ]);

                if (!active || currentRequest !== requestId) return;

                const metadata = user.user_metadata as {
                    full_name?: string;
                    avatar_url?: string;
                };
                const fallbackName =
                    metadata.full_name || user.email || "Admin User";

                if (profileResult.error) {
                    setToast({
                        type: "error",
                        message: profileResult.error.message,
                    });
                    setAdminName(fallbackName);
                    setAdminAvatarUrl(
                        resolveAvatarUrl(metadata.avatar_url, true),
                    );
                } else {
                    const profile = profileResult.data as
                        | SupabaseProfileRow
                        | null;
                    setAdminName(profile?.full_name || fallbackName);
                    setAdminAvatarUrl(
                        resolveAvatarUrl(
                            profile?.avatar_url || metadata.avatar_url,
                            true,
                        ),
                    );
                }

                if (notificationsResult.error) {
                    setToast({
                        type: "error",
                        message: notificationsResult.error.message,
                    });
                } else {
                    const rows = (notificationsResult.data ??
                        []) as SupabaseNotificationRow[];
                    setNotifications(
                        rows.map((row) => ({
                            id: row.id,
                            title: row.title,
                            message: row.message ?? undefined,
                            time: formatDate(row.created_at),
                            isRead: row.is_read,
                        })),
                    );
                }

                await refreshAll();
            } catch (error) {
                if (active && currentRequest === requestId) {
                    showError(error);
                }
            } finally {
                if (active && currentRequest === requestId) {
                    setIsNotificationsLoading(false);
                }
            }
        }

        void loadSupabaseData();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(() => {
            if (authTimer) window.clearTimeout(authTimer);
            authTimer = window.setTimeout(() => {
                if (active) void loadSupabaseData();
            }, 0);
        });

        const handleFocus = () => void loadSupabaseData();

        window.addEventListener("focus", handleFocus);

        return () => {
            active = false;
            requestId += 1;
            if (authTimer) window.clearTimeout(authTimer);
            subscription.unsubscribe();
            window.removeEventListener("focus", handleFocus);
        };
    }, [refreshAll]);

    useEffect(() => {
        if (!supabaseUserId) return;

        let active = true;

        async function refreshAvatar() {
            try {
                const {
                    data: { user },
                } = await supabase.auth.getUser();

                if (!active || !user || user.id !== supabaseUserId) return;

                const { data: profile, error } = await supabase
                    .from("profiles")
                    .select("full_name, avatar_url")
                    .eq("id", user.id)
                    .maybeSingle();

                if (!active || error || !profile) return;

                const metadata = user.user_metadata as {
                    full_name?: string;
                    avatar_url?: string;
                };

                setAdminName(
                    profile.full_name ||
                    metadata.full_name ||
                    user.email ||
                    "Admin User",
                );
                setAdminAvatarUrl(
                    resolveAvatarUrl(
                        profile.avatar_url || metadata.avatar_url,
                        true,
                    ),
                );
            } catch {
                return;
            }
        }

        void refreshAvatar();
        const interval = window.setInterval(
            () => void refreshAvatar(),
            5000,
        );

        return () => {
            active = false;
            window.clearInterval(interval);
        };
    }, [supabaseUserId]);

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

    function toggleSelected(id: string) {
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

    async function toggleUserSuspension(id: string) {
        const userToUpdate = users.find((user) => user.id === id);

        if (!userToUpdate) return;

        const nextStatus: UserStatus =
            userToUpdate.status === "Active" ? "Inactive" : "Active";

        try {
            await invokeAdminUsers("setStatus", {
                id,
                suspend: nextStatus === "Inactive",
            });
            await refreshAll();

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
        } catch (error) {
            showError(error);
        }
    }

    async function handleAddUser(user: UserRow) {
        const latestUsers = await refreshUsers();
        assertEmailAvailable(latestUsers, user.email);

        await invokeAdminUsers("create", {
            email: user.email,
            password: user.password ?? "",
            fullName: user.name,
            phone: user.phone,
            role: user.role.toLowerCase(),
            birthday: user.birthday ?? null,
            address: user.address ?? "",
            avatar: user.avatarPath ?? user.avatar,
        });

        await refreshAll();
        setCurrentPage(Math.ceil((users.length + 1) / rowsPerPage));

        setToast({
            type: "success",
            message: `${user.name} was added successfully.`,
        });
    }

    async function handleUpdateUser(updatedUser: UserRow) {
        const latestUsers = await refreshUsers();
        assertEmailAvailable(
            latestUsers,
            updatedUser.email,
            updatedUser.id,
        );

        await invokeAdminUsers("update", {
            id: updatedUser.id,
            email: updatedUser.email,
            password: updatedUser.password ?? "",
            fullName: updatedUser.name,
            phone: updatedUser.phone,
            role: updatedUser.role.toLowerCase(),
            birthday: updatedUser.birthday ?? null,
            address: updatedUser.address ?? "",
            avatar: updatedUser.avatarPath ?? updatedUser.avatar,
        });

        const nextUsers = await refreshAll();
        const currentAdmin = nextUsers?.find(
            (user) => user.id === supabaseUserId,
        );

        if (currentAdmin) {
            setAdminName(currentAdmin.name);
            setAdminAvatarUrl(currentAdmin.avatar);
        }

        setEditingUser(null);
        setViewingUser((currentUser) =>
            currentUser?.id === updatedUser.id ? updatedUser : currentUser,
        );

        setToast({
            type: "success",
            message: `${updatedUser.name} was updated successfully.`,
        });
    }

    async function handleDeleteUser(user: UserRow) {
        try {
            await invokeAdminUsers("delete", { id: user.id });
            await refreshAll();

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
        } catch (error) {
            showError(error);
        }
    }

    async function updateVerification(
        user: UserRow,
        status: "verified" | "rejected",
        reason?: string,
    ) {
        if (!supabaseUserId) {
            throw new Error("Sign in to review verification requests.");
        }

        if (!user.verificationId) {
            throw new Error(
                "This user has not submitted an identity document for verification.",
            );
        }

        const { error } = await supabase
            .from("identity_verifications")
            .update({
                status,
                rejection_reason:
                    status === "rejected" ? reason ?? "" : null,
                reviewed_at: new Date().toISOString(),
                reviewed_by: supabaseUserId,
            })
            .eq("id", user.verificationId);

        if (error) throw error;

        await refreshAll();
    }

    async function handleApproveVerification(user: UserRow) {
        try {
            await updateVerification(user, "verified");
            setVerificationUser(null);

            setToast({
                type: "success",
                message: `${user.name}'s identity was verified successfully.`,
            });
        } catch (error) {
            showError(error);
        }
    }

    async function handleRejectVerification(reason: string) {
        if (!rejectingUser) return;

        try {
            await updateVerification(rejectingUser, "rejected", reason);
            setRejectingUser(null);
            setVerificationUser(null);

            setToast({
                type: "success",
                message: `${rejectingUser.name}'s verification request was rejected.`,
            });
        } catch (error) {
            showError(error);
        }
    }

    async function handleUnverifyUser(user: UserRow) {
        try {
            const { error } = await supabase
                .from("identity_verifications")
                .delete()
                .eq("user_id", user.id);

            if (error) throw error;

            await refreshAll();
            setVerificationUser(null);

            setToast({
                type: "success",
                message: `${user.name} is now not verified.`,
            });
        } catch (error) {
            showError(error);
        }
    }

    function toggleUserVerification(user: UserRow) {
        const isVerified =
            user.verified || user.verificationStatus === "verified";

        if (isVerified) {
            void handleUnverifyUser(user);
        } else {
            void handleApproveVerification(user);
        }
    }

    async function reviewSwitch(
        request: AccountSwitchRequest,
        decision: "approved" | "rejected",
    ) {
        const user = users.find((item) => item.id === request.userId);

        try {
            if (!supabaseUserId) {
                throw new Error("Sign in to review account switch requests.");
            }

            if (request.status !== "pending") {
                throw new Error("This request has already been reviewed.");
            }

            const { error } = await supabase.rpc(
                "review_account_type_request",
                {
                    p_request_id: request.id,
                    p_decision: decision,
                    p_reason: null,
                },
            );

            if (error) throw error;

            await refreshAll();

            setToast({
                type: "success",
                message: `${user?.name ?? "User"}'s account switch was ${decision}.`,
            });
        } catch (error) {
            showError(error);
        }
    }

    function handleApproveSwitch(request: AccountSwitchRequest) {
        void reviewSwitch(request, "approved");
    }

    function handleRejectSwitch(request: AccountSwitchRequest) {
        void reviewSwitch(request, "rejected");
    }

    function handleDeleteSwitch(request: AccountSwitchRequest) {
        const user = users.find((item) => item.id === request.userId);

        setDeleteConfirmation({
            title: "Delete account switch request?",
            message: `Are you sure you want to delete ${user?.name ?? "this user"}'s account switch request?`,
            onConfirm: async () => {
                const { error } = await supabase
                    .from("account_type_requests")
                    .delete()
                    .eq("id", request.id);

                if (error) throw error;

                await refreshAll();

                setToast({
                    type: "success",
                    message: `${user?.name ?? "User"}'s account switch request was deleted.`,
                });
            },
        });
    }

    function handleDeleteUserReport(report: ReportRow) {
        setDeleteConfirmation({
            title: "Delete user report?",
            message: "Are you sure you want to delete this user report?",
            onConfirm: async () => {
                const { error } = await supabase
                    .from("reports")
                    .delete()
                    .eq("id", report.id);

                if (error) throw error;

                await refreshAll();

                setToast({
                    type: "success",
                    message: "User report was deleted successfully.",
                });
            },
        });
    }

    function handleDeleteListingReport(report: ReportRow) {
        setDeleteConfirmation({
            title: "Delete listing report?",
            message: "Are you sure you want to delete this listing report?",
            onConfirm: async () => {
                const { error } = await supabase
                    .from("reports")
                    .delete()
                    .eq("id", report.id);

                if (error) throw error;

                await refreshAll();

                setToast({
                    type: "success",
                    message: "Listing report was deleted successfully.",
                });
            },
        });
    }

    function handleDeleteListing(listing: ListingRow) {
        setDeleteConfirmation({
            title: "Delete listing?",
            message: `Are you sure you want to delete "${listing.title}"?`,
            onConfirm: async () => {
                const { error } = await supabase
                    .from("properties")
                    .delete()
                    .eq("id", listing.id);

                if (error) throw error;

                await refreshAll();

                setToast({
                    type: "success",
                    message: `Listing "${listing.title}" was deleted successfully.`,
                });
            },
        });
    }

    async function handleToggleListingVisibility(listing: ListingRow) {
        try {
            const { error } = await supabase
                .from("properties")
                .update({ is_visible: !listing.isVisible })
                .eq("id", listing.id);

            if (error) throw error;

            await refreshAll();

            setToast({
                type: "success",
                message: listing.isVisible
                    ? "Listing is now hidden from the page."
                    : "Listing is now visible on the page.",
            });
        } catch (error) {
            showError(error);
        }
    }

    async function updateBooking(
        booking: BookingRow,
        status: "accepted" | "rejected",
    ) {
        try {
            const { error } = await supabase
                .from("tour_bookings")
                .update({
                    status,
                    note_from: "admin",
                })
                .eq("id", booking.id);

            if (error) throw error;

            await refreshAll();

            setToast({
                type: "success",
                message: `Booking for "${booking.listing}" was ${status === "accepted" ? "approved" : "rejected"}.`,
            });
        } catch (error) {
            showError(error);
        }
    }

    function handleApproveBooking(booking: BookingRow) {
        void updateBooking(booking, "accepted");
    }

    function handleRejectBooking(booking: BookingRow) {
        void updateBooking(booking, "rejected");
    }

    function handleDeleteBooking(booking: BookingRow) {
        setDeleteConfirmation({
            title: "Delete booking?",
            message: `Are you sure you want to delete the booking for "${booking.listing}"?`,
            onConfirm: async () => {
                const { error } = await supabase
                    .from("tour_bookings")
                    .delete()
                    .eq("id", booking.id);

                if (error) throw error;

                await refreshAll();

                setToast({
                    type: "success",
                    message: `Booking for "${booking.listing}" was deleted successfully.`,
                });
            },
        });
    }

    async function handleAddAnnouncement(message: string) {
        try {
            if (!supabaseUserId) {
                throw new Error("Sign in to add an announcement.");
            }

            const { error } = await supabase.from("announcements").insert({
                message,
                is_visible: false,
                created_by: supabaseUserId,
            });

            if (error) throw error;

            await refreshAnnouncements();

            setToast({
                type: "success",
                message: "Announcement added successfully.",
            });
        } catch (error) {
            showError(error);
        }
    }

    async function handleUpdateAnnouncement(id: number, message: string) {
        try {
            const { error } = await supabase
                .from("announcements")
                .update({
                    message,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", id);

            if (error) throw error;

            await refreshAnnouncements();

            setToast({
                type: "success",
                message: "Announcement updated successfully.",
            });
        } catch (error) {
            showError(error);
        }
    }

    function handleDeleteAnnouncement(id: number) {
        setDeleteConfirmation({
            title: "Delete announcement?",
            message: "Are you sure you want to delete this announcement?",
            onConfirm: async () => {
                const { error } = await supabase
                    .from("announcements")
                    .delete()
                    .eq("id", id);

                if (error) throw error;

                await refreshAnnouncements();

                setToast({
                    type: "success",
                    message: "Announcement deleted successfully.",
                });
            },
        });
    }

    async function handleShowAnnouncement(id: number) {
        try {
            const target = announcements.find((item) => item.id === id);
            const currentVisible = announcements.find(
                (item) => item.isVisible,
            );

            if (!target) throw new Error("Announcement not found.");

            if (currentVisible && currentVisible.id !== id) {
                const { error } = await supabase
                    .from("announcements")
                    .update({
                        is_visible: false,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", currentVisible.id);

                if (error) throw error;
            }

            const { error } = await supabase
                .from("announcements")
                .update({
                    is_visible: !target.isVisible,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", id);

            if (error) throw error;

            await refreshAnnouncements();

            setToast({
                type: "success",
                message: target.isVisible
                    ? "Announcement removed from the main page selection."
                    : "Announcement selected for the main page.",
            });
        } catch (error) {
            showError(error);
        }
    }

    function toggleNotifications() {
        setSidebarOpen(false);
        setIsNotificationsOpen((current) => !current);
    }

    async function selectNotification(notificationId: string) {
        const notification = notifications.find(
            (item) => item.id === notificationId,
        );

        setIsNotificationsOpen(false);

        if (!notification || notification.isRead) return;

        if (!supabaseUserId) {
            setNotifications((current) =>
                current.map((item) =>
                    item.id === notificationId
                        ? { ...item, isRead: true }
                        : item,
                ),
            );
            return;
        }

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("id", notificationId)
            .eq("user_id", supabaseUserId);

        if (error) {
            setToast({ type: "error", message: error.message });
            return;
        }

        setNotifications((current) =>
            current.map((item) =>
                item.id === notificationId
                    ? { ...item, isRead: true }
                    : item,
            ),
        );
    }

    async function confirmRemoveNotification(notificationId: string) {
        if (supabaseUserId) {
            const { error } = await supabase
                .from("notifications")
                .delete()
                .eq("id", notificationId)
                .eq("user_id", supabaseUserId);

            if (error) throw error;
        }

        setNotifications((current) =>
            current.filter(
                (notification) => notification.id !== notificationId,
            ),
        );

        setToast({
            type: "success",
            message: "Notification removed successfully.",
        });
    }

    function removeNotification(notificationId: string) {
        void confirmRemoveNotification(notificationId).catch(showError);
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
            .map((row) =>
                row
                    .map((value) => `"${value.replace(/"/g, '""')}"`)
                    .join(","),
            )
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
        <div className="min-h-screen w-full bg-[#f5f6fa] font-sans text-slate-700 transition-colors dark:bg-gray-900 dark:text-gray-100">
            <style>{`
                .sf-backdrop { display: none; }

                @media (max-width: 1023.98px) {
                    .sf-sidebar.sf-sidebar {
                        position: fixed;
                        top: 64px;
                        left: 0;
                        bottom: auto;
                        margin: 0;
                        height: calc(100vh - 64px);
                        height: calc(100dvh - 64px);
                        max-width: 85vw;
                        border: 0;
                        border-radius: 0;
                        transform: translateX(-100%);
                        visibility: hidden;
                        transition: transform 0.3s ease, visibility 0.3s;
                    }

                    .sf-sidebar.sf-sidebar.sf-open {
                        transform: translateX(0);
                        visibility: visible;
                    }

                    .sf-backdrop {
                        display: block;
                        position: fixed;
                        top: 64px;
                        right: 0;
                        bottom: 0;
                        left: 0;
                        z-index: 30;
                        background: rgba(15, 23, 42, 0.4);
                        opacity: 0;
                        visibility: hidden;
                        transition: opacity 0.3s, visibility 0.3s;
                    }

                    .sf-backdrop.sf-open {
                        opacity: 1;
                        visibility: visible;
                    }
                }
            `}</style>

            <button
                type="button"
                aria-label="Close sidebar"
                className={`sf-backdrop ${sidebarOpen ? "sf-open" : ""}`}
                onClick={() => setSidebarOpen(false)}
            />

            <Topbar
                onMenuClick={() => {
                    setSidebarOpen((current) => !current);
                    setIsNotificationsOpen(false);
                }}
                search={search}
                onSearchChange={setSearch}
                isNotificationsOpen={isNotificationsOpen}
                unreadCount={unreadCount}
                onToggleNotifications={toggleNotifications}
                userName={adminName}
                avatarUrl={adminAvatarUrl}
            />

            <div className="flex w-full">
                <Sidebar
                    open={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    activePage={activePage}
                    onNavigate={navigateTo}
                />

                <div className="min-w-0 flex-1">
                    {activePage === "listings" ? (
                        <ListingsPage
                            listings={listingRows.filter(
                                (listing) =>
                                    !hiddenListingIds.has(listing.id),
                            )}
                            onDelete={handleDeleteListing}
                            onToggleVisibility={handleToggleListingVisibility}
                        />
                    ) : activePage === "bookings" ? (
                        <BookingsPage
                            bookings={bookingRows.filter(
                                (booking) =>
                                    !hiddenBookingIds.has(booking.id),
                            )}
                            onApprove={handleApproveBooking}
                            onReject={handleRejectBooking}
                            onDelete={handleDeleteBooking}
                        />
                    ) : activePage === "verification" ? (
                        <VerificationPage
                            users={users}
                            onView={setVerificationUser}
                            onApprove={(user) =>
                                void handleApproveVerification(user)
                            }
                            onReject={setRejectingUser}
                            onUnverify={(user) =>
                                void handleUnverifyUser(user)
                            }
                            onDelete={setDeletingUser}
                        />
                    ) : activePage === "switchAccount" ? (
                        <SwitchAccountPage
                            requests={switchRequests.filter(
                                (request) =>
                                    request.userId !== supabaseUserId,
                            )}
                            users={visibleUsers}
                            onApprove={handleApproveSwitch}
                            onReject={handleRejectSwitch}
                            onDelete={handleDeleteSwitch}
                        />
                    ) : activePage === "announcement" ? (
                        <AnnouncementsPage
                            announcements={announcements}
                            shownAnnouncementId={shownAnnouncementId}
                            onAdd={handleAddAnnouncement}
                            onEdit={handleUpdateAnnouncement}
                            onDelete={handleDeleteAnnouncement}
                            onShow={handleShowAnnouncement}
                        />
                    ) : activePage === "userReport" ? (
                        <ReportsPage
                            title="User Report"
                            reports={userReports}
                            users={users}
                            onViewUser={setViewingUser}
                            onDelete={handleDeleteUserReport}
                        />
                    ) : activePage === "listingReport" ? (
                        <ReportsPage
                            title="Listing Report"
                            reports={listingReports}
                            users={users}
                            onViewUser={setViewingUser}
                            onDelete={handleDeleteListingReport}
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
                                                    hoveredUserId ===
                                                    user.id;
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
                                                                    size={
                                                                        20
                                                                    }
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
                                                                    {
                                                                        user.status
                                                                    }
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
                                                                    user={
                                                                        user
                                                                    }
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
                                                                    onToggleVerification={
                                                                        toggleUserVerification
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
                                                    Rows per page:{" "}
                                                    {rowsPerPage}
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
                                                            Math.max(
                                                                1,
                                                                page - 1,
                                                            ),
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

            {isNotificationsOpen && (
                <NotificationsPanel
                    notifications={notifications}
                    loading={isNotificationsLoading}
                    onClose={() => setIsNotificationsOpen(false)}
                    onSelect={(id) => void selectNotification(id)}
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
                    onToggleSuspend={(id) =>
                        void toggleUserSuspension(id)
                    }
                />
            )}

            {deletingUser && (
                <DeleteUserModal
                    user={deletingUser}
                    onClose={() => setDeletingUser(null)}
                    onConfirm={(user) => void handleDeleteUser(user)}
                />
            )}

            {verificationUser && (
                <VerificationDetailsModal
                    user={verificationUser}
                    onClose={() => setVerificationUser(null)}
                    onApprove={(user) =>
                        void handleApproveVerification(user)
                    }
                    onReject={(user) => {
                        setVerificationUser(null);
                        setRejectingUser(user);
                    }}
                    onUnverify={(user) => void handleUnverifyUser(user)}
                />
            )}

            {rejectingUser && (
                <RejectVerificationModal
                    user={rejectingUser}
                    onClose={() => setRejectingUser(null)}
                    onConfirm={(reason) =>
                        void handleRejectVerification(reason)
                    }
                />
            )}

            {deleteConfirmation && (
                <ConfirmDeleteModal
                    title={deleteConfirmation.title}
                    message={deleteConfirmation.message}
                    onClose={() => setDeleteConfirmation(null)}
                    onConfirm={async () => {
                        try {
                            await deleteConfirmation.onConfirm();
                        } catch (error) {
                            showError(error);
                        } finally {
                            setDeleteConfirmation(null);
                        }
                    }}
                />
            )}

            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
}