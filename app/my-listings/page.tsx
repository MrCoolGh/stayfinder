"use client";

import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
    ArrowLeft,
    BriefcaseBusiness,
    CalendarCheck,
    ChevronDown,
    Clock,
    MapPin,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Settings,
    Trash2,
    Upload,
    UserRound,
    X,
} from "lucide-react";
import Toast, { type ToastType } from "../components/toast";
import { supabase } from "../lib/supabase/client";

type Role = "seeker" | "advertiser" | "admin";
type ListingCategory = "Hostels" | "Houses";
type ListingAvailability = "Available now" | "Fully booked";
type ListingStatusFilter = "All" | ListingAvailability;
type GenderPreference = "Male only" | "Female only" | "Male & Female";

type Listing = {
    id: number;
    ownerId: string | null;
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

type PropertyRow = {
    id: number;
    owner_id: string | null;
    title: string;
    subtitle: string | null;
    details: string | null;
    price: string;
    price_period: string;
    availability: ListingAvailability;
    category: ListingCategory;
    location: string | null;
    description: string | null;
    gender_line: GenderPreference | null;
    amenities: string[] | null;
    image: string | null;
};

type PropertyPhotoRow = {
    id: number;
    property_id: number;
    url: string;
    position: number;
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

type ModalType = "add" | "edit" | "delete" | null;

type ToastState = {
    type: ToastType;
    message: string;
} | null;

type SelectOption = {
    value: string;
    label: string;
};

const CURRENCY_LABEL = "GH₵";

const fallbackImage =
    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=85";

const inputClassName =
    "w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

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
    "Free parking on premises",
    "TV",
    "Fridge",
    "Study room",
    "Exterior security cameras on property",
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

const statusFilters: {
    label: ListingStatusFilter;
    icon: typeof BriefcaseBusiness;
}[] = [
    { label: "All", icon: BriefcaseBusiness },
    { label: "Available now", icon: CalendarCheck },
    { label: "Fully booked", icon: Clock },
];

const categoryOptions: SelectOption[] = [
    { value: "Houses", label: "Houses" },
    { value: "Hostels", label: "Hostels" },
];

const genderOptions: SelectOption[] = [
    { value: "Male only", label: "Male only" },
    { value: "Female only", label: "Female only" },
    { value: "Male & Female", label: "Male & Female" },
];

const pricePeriodOptions: SelectOption[] = [
    { value: "per day", label: "per day" },
    { value: "per week", label: "per week" },
    { value: "per month", label: "per month" },
    { value: "per year", label: "per year" },
    { value: "per academic year", label: "per academic year" },
];

const availabilityOptions: SelectOption[] = [
    { value: "Available now", label: "Available now" },
    { value: "Fully booked", label: "Fully booked" },
];

const statusFilterOptions: SelectOption[] = [
    { value: "All", label: "All listings" },
    { value: "Available now", label: "Available now" },
    { value: "Fully booked", label: "Fully booked" },
];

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
    return amount ? `${CURRENCY_LABEL} ${amount}` : "";
}

function mapListing(
    row: PropertyRow,
    photos: PropertyPhotoRow[],
): Listing {
    return {
        id: row.id,
        ownerId: row.owner_id,
        title: row.title,
        category: row.category,
        location: row.location ?? "",
        details:
            row.details ??
            row.description ??
            row.subtitle ??
            "No additional details provided",
        price: formatPrice(row.price || ""),
        pricePeriod: row.price_period,
        availability: row.availability,
        gender: row.gender_line ?? "Male & Female",
        amenities: Array.isArray(row.amenities) ? row.amenities : [],
        image: row.image || fallbackImage,
        images: photos
            .filter((photo) => photo.property_id === row.id)
            .sort((first, second) => first.position - second.position)
            .map((photo) => photo.url),
    };
}

function CoverImage({ src, alt }: { src: string; alt: string }) {
    return (
        <img
            src={src}
            alt={alt}
            className="absolute inset-0 h-full w-full object-cover object-center"
        />
    );
}

function SelectInput({
                         value,
                         options,
                         onChange,
                         ariaLabel,
                         wrapperClassName = "",
                         selectClassName = "py-2.5",
                     }: {
    value: string;
    options: SelectOption[];
    onChange: (value: string) => void;
    ariaLabel?: string;
    wrapperClassName?: string;
    selectClassName?: string;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [menuPlacement, setMenuPlacement] = useState<"up" | "down">(
        "down",
    );
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        function handleOutsideClick(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(
                    event.target as Node,
                )
            ) {
                setIsOpen(false);
            }
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick,
            );
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    function toggleOpen() {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        const container = containerRef.current;

        if (container) {
            const rect = container.getBoundingClientRect();
            const menuHeight = 240;
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;

            setMenuPlacement(
                spaceBelow < menuHeight && spaceAbove > spaceBelow
                    ? "up"
                    : "down",
            );
        }

        setIsOpen(true);
    }

    const selectedOption = options.find(
        (option) => option.value === value,
    );
    const selectedLabel = selectedOption?.label ?? value;

    return (
        <div
            ref={containerRef}
            className={`relative ${wrapperClassName}`}
        >
            <button
                type="button"
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={toggleOpen}
                className={`relative flex w-full items-center whitespace-nowrap rounded-xl border border-gray-300 bg-white pl-5 pr-10 text-left text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white ${selectClassName}`}
            >
                <span className="min-w-0 flex-1 truncate whitespace-nowrap">
                    {selectedLabel}
                </span>
                <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                />
            </button>

            {isOpen && (
                <div
                    role="listbox"
                    className={`absolute left-0 right-0 z-[100] max-h-60 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-xl dark:border-gray-700 dark:bg-gray-900 ${
                        menuPlacement === "up"
                            ? "bottom-full mb-2"
                            : "top-full mt-2"
                    }`}
                >
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            role="option"
                            aria-selected={option.value === value}
                            onClick={() => {
                                onChange(option.value);
                                setIsOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center whitespace-nowrap rounded-lg px-5 py-2.5 text-left text-sm ${
                                option.value === value
                                    ? "bg-gray-100 font-semibold text-gray-900 dark:bg-gray-800 dark:text-white"
                                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                            }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function MyListingsPage() {
    const [role, setRole] = useState<Role>("seeker");
    const [userId, setUserId] = useState<string | null>(null);
    const [userEmail, setUserEmail] = useState("");
    const [userMetadataName, setUserMetadataName] = useState("");
    const [userName, setUserName] = useState("");
    const [userAvatar, setUserAvatar] = useState<string | null>(null);
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    const [listings, setListings] = useState<Listing[]>([]);
    const [isListingsLoading, setIsListingsLoading] = useState(true);
    const [reloadKey, setReloadKey] = useState(0);
    const [modalType, setModalType] = useState<ModalType>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<ListingFormState>(emptyListingForm);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<ListingStatusFilter>("All");
    const [toast, setToast] = useState<ToastState>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        function applySession(session: Session | null) {
            setUserId(session?.user.id ?? null);
            setUserEmail(session?.user.email ?? "");
            setUserMetadataName(
                String(
                    session?.user.user_metadata.full_name ?? "",
                ),
            );

            if (!session) {
                setRole("seeker");
                setIsAuthLoading(false);
            }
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
        if (!userId) {
            setRole("seeker");
            setUserName("");
            setUserAvatar(null);
            setIsAuthLoading(false);
            return;
        }

        const activeUserId = userId;
        let isCancelled = false;

        setIsAuthLoading(true);
        setRole("seeker");

        supabase
            .from("profiles")
            .select("full_name,avatar_url,account_type")
            .eq("id", activeUserId)
            .maybeSingle()
            .then(({ data, error }) => {
                if (isCancelled) return;

                if (error) {
                    console.error(error.message);
                }

                const profile = data as {
                    full_name: string | null;
                    avatar_url: string | null;
                    account_type: Role | null;
                } | null;
                const accountType = profile?.account_type;

                setUserName(
                    profile?.full_name ||
                    userMetadataName ||
                    userEmail ||
                    "StayFinder user",
                );
                setUserAvatar(profile?.avatar_url ?? null);
                setRole(
                    accountType === "advertiser" ||
                    accountType === "admin"
                        ? accountType
                        : "seeker",
                );
                setIsAuthLoading(false);
            });

        return () => {
            isCancelled = true;
        };
    }, [userId, userEmail, userMetadataName]);

    useEffect(() => {
        if (!userId || isAuthLoading) return;

        if (role !== "advertiser" && role !== "admin") {
            setListings([]);
            setIsListingsLoading(false);
            return;
        }

        const activeUserId = userId;
        let isCancelled = false;

        async function loadListings() {
            setIsListingsLoading(true);

            let query = supabase
                .from("properties")
                .select("*")
                .order("created_at", { ascending: false });

            if (role === "advertiser") {
                query = query.eq("owner_id", activeUserId);
            }

            const { data, error } = await query;

            if (isCancelled) return;

            if (error) {
                console.error(error.message);
                setToast({ type: "error", message: error.message });
                setListings([]);
                setIsListingsLoading(false);
                return;
            }

            const rows = (data ?? []) as PropertyRow[];
            const propertyIds = rows.map((row) => row.id);
            let photoRows: PropertyPhotoRow[] = [];

            if (propertyIds.length > 0) {
                const photosResult = await supabase
                    .from("property_photos")
                    .select("*")
                    .in("property_id", propertyIds)
                    .order("position", { ascending: true });

                if (isCancelled) return;

                if (photosResult.error) {
                    console.error(photosResult.error.message);
                } else {
                    photoRows = (photosResult.data ??
                        []) as PropertyPhotoRow[];
                }
            }

            if (isCancelled) return;

            setListings(
                rows.map((row) => mapListing(row, photoRows)),
            );
            setIsListingsLoading(false);
        }

        void loadListings();

        return () => {
            isCancelled = true;
        };
    }, [userId, role, isAuthLoading, reloadKey]);

    const canAccessListings =
        Boolean(userId) &&
        (role === "advertiser" || role === "admin");
    const availableCount = listings.filter(
        (listing) => listing.availability === "Available now",
    ).length;
    const bookedCount = listings.length - availableCount;

    const normalizedSearchQuery = searchQuery.trim().toLowerCase();
    const filteredListings = listings.filter((listing) => {
        const matchesStatus =
            statusFilter === "All" ||
            listing.availability === statusFilter;

        const matchesSearch =
            !normalizedSearchQuery ||
            listing.title.toLowerCase().includes(normalizedSearchQuery) ||
            listing.location.toLowerCase().includes(normalizedSearchQuery) ||
            listing.details.toLowerCase().includes(normalizedSearchQuery) ||
            listing.category.toLowerCase().includes(normalizedSearchQuery) ||
            listing.gender.toLowerCase().includes(normalizedSearchQuery) ||
            listing.amenities.some((amenity) =>
                amenity.toLowerCase().includes(normalizedSearchQuery),
            );

        return matchesStatus && matchesSearch;
    });

    function showError(message: string) {
        setToast({ type: "error", message });
    }

    function closeModal() {
        setModalType(null);
        setEditingId(null);
        setForm({ ...emptyListingForm });
    }

    function showSuccess(message: string) {
        closeModal();
        setToast({ type: "success", message });
    }

    function openAddModal() {
        setToast(null);
        setEditingId(null);
        setForm({ ...emptyListingForm });
        setModalType("add");
    }

    function openEditModal(listing: Listing) {
        setToast(null);
        setEditingId(listing.id);
        setForm({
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
        });
        setModalType("edit");
    }

    function openDeleteModal(listing: Listing) {
        setToast(null);
        setEditingId(listing.id);
        setModalType("delete");
    }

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

    function removeAdditionalImage(indexToRemove: number) {
        setForm((current) => ({
            ...current,
            images: current.images.filter(
                (_, index) => index !== indexToRemove,
            ),
        }));
    }

    async function handleMainImageChange(
        event: ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (file.type && !file.type.startsWith("image/")) {
            showError("Please choose an image file for the main image.");
            return;
        }

        try {
            const image = await readImageFile(file);
            setForm((current) => ({ ...current, image }));
        } catch {
            showError("The image could not be read. Please try another one.");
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
                (file) =>
                    file.type && !file.type.startsWith("image/"),
            )
        ) {
            showError("Only image files are accepted for other images.");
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
        } catch {
            showError("One of the images could not be read.");
        }
    }

    async function syncListingPhotos(
        propertyId: number,
        images: string[],
    ) {
        const { error: deleteError } = await supabase
            .from("property_photos")
            .delete()
            .eq("property_id", propertyId);

        if (deleteError) {
            throw new Error(deleteError.message);
        }

        if (images.length === 0) return;

        const { error: insertError } = await supabase
            .from("property_photos")
            .insert(
                images.map((url, position) => ({
                    property_id: propertyId,
                    url,
                    position,
                })),
            );

        if (insertError) {
            throw new Error(insertError.message);
        }
    }

    async function saveListing(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSaving) return;

        const title = form.title.trim();
        const location = form.location.trim();
        const priceAmount = getPriceAmount(form.price);
        const image = form.image.trim();
        const details =
            form.details.trim() || "No additional details provided";

        if (!title || !location || !priceAmount) {
            showError("Please complete the title, location and price.");
            return;
        }

        if (!image) {
            showError("Please add a main image for your listing.");
            return;
        }

        if (!userId) {
            showError("Please log in again.");
            return;
        }

        setIsSaving(true);

        try {
            const values = {
                title,
                subtitle: location,
                details,
                price: formatPrice(priceAmount),
                price_period: form.pricePeriod,
                availability: form.availability,
                category: form.category,
                location,
                description: details,
                gender_line: form.gender,
                amenities: [...form.amenities],
                image,
            };

            if (modalType === "edit" && editingId !== null) {
                const { error } = await supabase
                    .from("properties")
                    .update(values)
                    .eq("id", editingId);

                if (error) {
                    throw new Error(error.message);
                }

                await syncListingPhotos(editingId, form.images);
            } else {
                const { data, error } = await supabase
                    .from("properties")
                    .insert({
                        ...values,
                        owner_id: userId,
                        rating: "0",
                        reviews: 0,
                        bookings: 0,
                        is_popular_demo: false,
                        host_name: userName,
                        host_image: userAvatar,
                    })
                    .select("id")
                    .single();

                if (error) {
                    throw new Error(error.message);
                }

                const propertyId = (data as { id: number }).id;
                await syncListingPhotos(propertyId, form.images);
            }

            setReloadKey((current) => current + 1);
            showSuccess(
                modalType === "edit"
                    ? "Your listing was updated successfully."
                    : "Your listing was added successfully.",
            );
        } catch (error) {
            showError(
                error instanceof Error
                    ? error.message
                    : "The listing could not be saved.",
            );
        } finally {
            setIsSaving(false);
        }
    }

    async function deleteListing() {
        if (editingId === null || isSaving) return;

        setIsSaving(true);

        try {
            const { error } = await supabase
                .from("properties")
                .delete()
                .eq("id", editingId);

            if (error) {
                throw new Error(error.message);
            }

            setReloadKey((current) => current + 1);
            showSuccess("Your listing was deleted.");
        } catch (error) {
            showError(
                error instanceof Error
                    ? error.message
                    : "The listing could not be deleted.",
            );
        } finally {
            setIsSaving(false);
        }
    }

    async function toggleAvailability(listing: Listing) {
        const nextAvailability: ListingAvailability =
            listing.availability === "Available now"
                ? "Fully booked"
                : "Available now";

        try {
            const { error } = await supabase
                .from("properties")
                .update({ availability: nextAvailability })
                .eq("id", listing.id);

            if (error) {
                throw new Error(error.message);
            }

            setReloadKey((current) => current + 1);
            setToast({
                type: "success",
                message: `${listing.title} is now ${nextAvailability.toLowerCase()}.`,
            });
        } catch (error) {
            showError(
                error instanceof Error
                    ? error.message
                    : "Availability could not be updated.",
            );
        }
    }

    function clearFilters() {
        setSearchQuery("");
        setStatusFilter("All");
    }

    if (isAuthLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
                <p className="text-sm text-gray-500">
                    Loading your listings...
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-white px-4 text-gray-900 dark:bg-gray-950 dark:text-gray-100 sm:px-6 lg:px-12">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {canAccessListings && modalType && (
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4 py-6"
                    onClick={closeModal}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="text-lg font-bold">
                                {modalType === "add"
                                    ? "Add new listing"
                                    : modalType === "edit"
                                        ? "Edit listing"
                                        : "Delete listing"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Close dialog"
                                className="cursor-pointer rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {modalType === "delete" ? (
                            <div className="mt-4">
                                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                                    This will permanently remove this listing.
                                    This action cannot be undone.
                                </p>
                                <div className="mt-5 flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={deleteListing}
                                        disabled={isSaving}
                                        className="cursor-pointer rounded-xl border border-red-600 bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
                                    >
                                        {isSaving ? "Deleting..." : "Delete listing"}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form
                                onSubmit={saveListing}
                                className="mt-4 space-y-3"
                            >
                                <label className="block text-sm font-semibold">
                                    Listing title
                                    <input
                                        required
                                        value={form.title}
                                        onChange={(event) =>
                                            updateFormField(
                                                "title",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="e.g. Peaceful House in East Legon"
                                        className={`mt-1.5 ${inputClassName}`}
                                    />
                                </label>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="block text-sm font-semibold">
                                        <span className="mb-1.5 block">
                                            Category
                                        </span>
                                        <SelectInput
                                            ariaLabel="Category"
                                            value={form.category}
                                            options={categoryOptions}
                                            onChange={(value) =>
                                                updateFormField(
                                                    "category",
                                                    value as ListingCategory,
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="block text-sm font-semibold">
                                        <span className="mb-1.5 block">
                                            For
                                        </span>
                                        <SelectInput
                                            ariaLabel="Gender preference"
                                            value={form.gender}
                                            options={genderOptions}
                                            onChange={(value) =>
                                                updateFormField(
                                                    "gender",
                                                    value as GenderPreference,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <label className="block text-sm font-semibold">
                                    Location
                                    <input
                                        required
                                        value={form.location}
                                        onChange={(event) =>
                                            updateFormField(
                                                "location",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="e.g. East Legon, Accra"
                                        className={`mt-1.5 ${inputClassName}`}
                                    />
                                </label>

                                <div className="grid grid-cols-2 gap-3">
                                    <label className="block text-sm font-semibold">
                                        Price
                                        <div
                                            className="mt-1.5 flex items-center rounded-xl border border-gray-300 bg-white pr-1 focus-within:border-gray-900 dark:border-gray-700 dark:bg-gray-950"
                                            style={{ paddingLeft: 32 }}
                                        >
                                            <span className="whitespace-nowrap pr-3 text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                {CURRENCY_LABEL}
                                            </span>
                                            <input
                                                required
                                                value={form.price}
                                                onChange={(event) =>
                                                    updateFormField(
                                                        "price",
                                                        formatAmount(
                                                            event.target
                                                                .value,
                                                        ),
                                                    )
                                                }
                                                placeholder="850"
                                                inputMode="decimal"
                                                autoComplete="off"
                                                aria-label="Price amount"
                                                className="min-w-0 flex-1 rounded-r-xl bg-transparent py-2.5 pl-1 pr-3 text-sm text-gray-900 outline-none dark:text-white"
                                            />
                                        </div>
                                    </label>

                                    <div className="block text-sm font-semibold">
                                        <span className="mb-1.5 block">
                                            Period
                                        </span>
                                        <SelectInput
                                            ariaLabel="Price period"
                                            value={form.pricePeriod}
                                            options={pricePeriodOptions}
                                            onChange={(value) =>
                                                updateFormField(
                                                    "pricePeriod",
                                                    value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="block text-sm font-semibold">
                                    <span className="mb-1.5 block">
                                        Availability
                                    </span>
                                    <SelectInput
                                        ariaLabel="Availability"
                                        value={form.availability}
                                        options={availabilityOptions}
                                        onChange={(value) =>
                                            updateFormField(
                                                "availability",
                                                value as ListingAvailability,
                                            )
                                        }
                                    />
                                </div>

                                <label className="block text-sm font-semibold">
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
                                        className={`mt-1.5 min-h-[70px] ${inputClassName}`}
                                    />
                                </label>

                                <fieldset>
                                    <legend className="text-sm font-semibold">
                                        Amenities
                                    </legend>
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                        {amenityOptions.map((amenity) => {
                                            const isSelected =
                                                form.amenities.includes(
                                                    amenity,
                                                );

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
                                                            toggleAmenity(
                                                                amenity,
                                                            )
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
                                    <p className="text-sm font-semibold">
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
                                        htmlFor="main-image-upload"
                                        className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-3 py-2.5 text-sm font-semibold transition hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                                    >
                                        <Upload size={17} />
                                        {form.image
                                            ? "Change main image"
                                            : "Upload main image"}
                                    </label>
                                    <input
                                        id="main-image-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleMainImageChange}
                                        className="hidden"
                                    />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold">
                                        Other images
                                    </p>

                                    {form.images.length > 0 && (
                                        <div className="mt-2 grid grid-cols-3 gap-2">
                                            {form.images.map(
                                                (image, index) => (
                                                    <div
                                                        key={`${index}-${image.length}`}
                                                        className="relative w-full overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700"
                                                        style={{
                                                            aspectRatio:
                                                                "1 / 1",
                                                        }}
                                                    >
                                                        <img
                                                            src={image}
                                                            alt={`Additional listing ${index + 1}`}
                                                            className="absolute inset-0 block h-full w-full object-cover object-center"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeAdditionalImage(
                                                                    index,
                                                                )
                                                            }
                                                            aria-label={`Remove image ${index + 1}`}
                                                            className="absolute right-1 top-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white"
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    )}

                                    <label
                                        htmlFor="additional-images-upload"
                                        className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-3 py-2.5 text-sm font-semibold transition hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                                    >
                                        <Upload size={17} />
                                        Add other images
                                    </label>
                                    <input
                                        id="additional-images-upload"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={
                                            handleAdditionalImagesChange
                                        }
                                        className="hidden"
                                    />
                                </div>

                                <div className="flex justify-end gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="cursor-pointer rounded-xl border border-gray-900 bg-gray-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-gray-700 disabled:opacity-60 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                    >
                                        {isSaving
                                            ? "Saving..."
                                            : modalType === "add"
                                                ? "Publish listing"
                                                : "Save changes"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
                <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-end px-4 md:px-7">
                    <Link
                        href="/properties"
                        aria-label="Go back"
                        className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-white md:hidden"
                    >
                        <ArrowLeft size={22} />
                    </Link>

                    <Link
                        href="/properties"
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-gray-100 px-5 py-2 text-sm font-semibold dark:bg-gray-700 dark:text-white"
                    >
                        Done
                    </Link>
                </div>
            </header>

            {!canAccessListings ? (
                <div className="mx-auto max-w-xl px-4 py-20 text-center">
                    <BriefcaseBusiness
                        size={38}
                        className="mx-auto text-gray-400"
                    />
                    <h1 className="mt-4 text-2xl font-bold">
                        Advertiser access required
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                        Switch to an advertiser account to add and manage your
                        listings.
                    </p>
                    <Link
                        href="/properties"
                        className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                    >
                        Back to properties
                    </Link>
                </div>
            ) : (
                <div className="mx-auto flex max-w-7xl">
                    <aside
                        className="sticky hidden w-[390px] shrink-0 self-start overflow-y-auto border-r border-gray-200 py-6 pl-5 pr-10 dark:border-gray-800 md:block"
                        style={{
                            top: "5rem",
                            height: "calc(100vh - 5rem)",
                        }}
                    >
                        <h1 className="mb-6 text-2xl font-bold">
                            My listings
                        </h1>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="flex w-full cursor-pointer items-center gap-4 rounded-2xl bg-gray-900 px-4 py-3.5 text-left text-base font-semibold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                        >
                            <Plus size={23} strokeWidth={1.7} />
                            <span className="flex-1">Add new listing</span>
                        </button>

                        <nav className="mt-6 space-y-2">
                            {statusFilters.map((filter) => {
                                const Icon = filter.icon;
                                const isActive =
                                    statusFilter === filter.label;
                                const count =
                                    filter.label === "All"
                                        ? listings.length
                                        : filter.label === "Available now"
                                            ? availableCount
                                            : bookedCount;

                                return (
                                    <button
                                        key={filter.label}
                                        type="button"
                                        onClick={() =>
                                            setStatusFilter(filter.label)
                                        }
                                        className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl px-4 py-3.5 text-left text-base transition ${
                                            isActive
                                                ? "bg-gray-100 font-semibold dark:bg-gray-700 dark:text-white"
                                                : "hover:bg-gray-100 dark:hover:bg-gray-800"
                                        }`}
                                    >
                                        <Icon
                                            size={21}
                                            strokeWidth={1.7}
                                        />
                                        <span className="flex-1">
                                            {filter.label === "All"
                                                ? "All listings"
                                                : filter.label}
                                        </span>
                                        <span className="text-sm text-gray-500 dark:text-gray-400">
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>

                        <Link
                            href="/settings"
                            className="mt-6 flex cursor-pointer items-center gap-4 rounded-2xl px-4 py-3.5 text-left text-base transition hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Settings size={23} strokeWidth={1.7} />
                            <span className="flex-1">Account settings</span>
                        </Link>
                    </aside>

                    <section className="w-full min-w-0 px-1 py-6 md:px-12 md:py-6 lg:px-20">
                        <div className="mx-auto w-full max-w-[760px]">
                            <div className="mb-6 flex items-center justify-between gap-3 md:hidden">
                                <h1 className="text-2xl font-bold">
                                    My listings
                                </h1>
                                <button
                                    type="button"
                                    onClick={openAddModal}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-gray-900"
                                >
                                    <Plus size={17} />
                                    Add
                                </button>
                            </div>

                            <div className="bg-white pb-4 dark:bg-gray-950">
                                <div>
                                    <h2 className="text-2xl font-bold">
                                        Your properties
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Add a new place or manage the listings
                                        you have already posted.
                                    </p>
                                </div>

                                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                    <div className="relative flex-1">
                                        <Search
                                            size={18}
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="search"
                                            value={searchQuery}
                                            onChange={(event) =>
                                                setSearchQuery(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Search your listings"
                                            className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                                        />
                                    </div>

                                    <SelectInput
                                        ariaLabel="Filter listings by availability"
                                        value={statusFilter}
                                        options={statusFilterOptions}
                                        onChange={(value) =>
                                            setStatusFilter(
                                                value as ListingStatusFilter,
                                            )
                                        }
                                        wrapperClassName="sm:w-56"
                                        selectClassName="py-3"
                                    />
                                </div>
                            </div>

                            {isListingsLoading ? (
                                <div className="my-6 rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500 dark:border-gray-700">
                                    Loading listings...
                                </div>
                            ) : filteredListings.length > 0 ? (
                                <div className="mt-6 grid grid-cols-1 items-stretch gap-4 md:auto-rows-fr md:grid-cols-2">
                                    {filteredListings.map((listing) => (
                                        <ListingCard
                                            key={listing.id}
                                            listing={listing}
                                            onEdit={openEditModal}
                                            onDelete={openDeleteModal}
                                            onToggleAvailability={
                                                toggleAvailability
                                            }
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="my-6 rounded-2xl border border-dashed border-gray-300 p-6 text-center dark:border-gray-700 sm:p-8">
                                    <div className="mx-auto flex max-w-md flex-col items-center px-2 py-8">
                                        <BriefcaseBusiness
                                            size={34}
                                            className="mt-2 text-gray-400"
                                        />
                                        <h3 className="mt-4 text-lg font-bold">
                                            {listings.length === 0
                                                ? "No listings yet"
                                                : "No matching listings"}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            {listings.length === 0
                                                ? "Add your first property to start managing your listings here."
                                                : "Try a different search or availability filter."}
                                        </p>
                                        {listings.length === 0 ? (
                                            <button
                                                type="button"
                                                onClick={openAddModal}
                                                className="mb-3 mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                            >
                                                <Plus size={17} />
                                                Add your first listing
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={clearFilters}
                                                className="mb-3 mt-6 cursor-pointer rounded-full border border-gray-900 px-6 py-2.5 text-sm font-semibold transition hover:bg-gray-100 dark:border-white dark:hover:bg-gray-800"
                                            >
                                                Clear filters
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}

function ListingCard({
                         listing,
                         onEdit,
                         onDelete,
                         onToggleAvailability,
                     }: {
    listing: Listing;
    onEdit: (listing: Listing) => void;
    onDelete: (listing: Listing) => void;
    onToggleAvailability: (listing: Listing) => void;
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

        function handleOutsideClick(event: MouseEvent) {
            const target = event.target as Node;

            if (
                menuButtonRef.current?.contains(target) ||
                menuRef.current?.contains(target)
            ) {
                return;
            }

            setIsMenuOpen(false);
            setMenuPosition(null);
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
                setMenuPosition(null);
            }
        }

        function handleViewportChange() {
            setIsMenuOpen(false);
            setMenuPosition(null);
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
        const menuHeight = 118;
        const viewportMargin = 8;
        const menuGap = 0;

        const left = Math.max(
            viewportMargin,
            Math.min(
                rect.left + rect.width / 2 - menuWidth / 2,
                window.innerWidth - menuWidth - viewportMargin,
            ),
        );

        const belowTop = rect.bottom + menuGap;
        const aboveTop = rect.top - menuHeight - menuGap;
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

    return (
        <article className="relative flex h-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-900">
            <Link
                href={`/properties/${listing.id}`}
                aria-label={`View ${listing.title}`}
                className="relative block w-full shrink-0 overflow-hidden rounded-t-2xl bg-gray-200 dark:bg-gray-700"
                style={{ aspectRatio: "3 / 2" }}
            >
                <CoverImage
                    src={listing.image || fallbackImage}
                    alt={listing.title}
                />
                {listing.images.length > 0 && (
                    <span className="absolute bottom-2 right-2 z-10 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-white">
                        +{listing.images.length} more
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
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

                <p className="mt-1 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                    <UserRound size={13} className="shrink-0" />
                    {listing.gender}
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

                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <p className="text-base">
                        <span className="font-bold">
                            {formatPrice(listing.price)}
                        </span>{" "}
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {listing.pricePeriod}
                        </span>
                    </p>

                    <div className="relative">
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={toggleMenu}
                            aria-label="Listing actions"
                            aria-expanded={isMenuOpen}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <MoreHorizontal size={18} />
                        </button>

                        {isMenuOpen && menuPosition
                            ? createPortal(
                                <div
                                    ref={menuRef}
                                    role="menu"
                                    className="fixed z-[1000] w-56 rounded-xl border border-gray-200 bg-white p-1 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
                                    style={{
                                        top: menuPosition.top,
                                        left: menuPosition.left,
                                    }}
                                >
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onEdit(listing);
                                        }}
                                        className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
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
                                            onToggleAvailability(listing);
                                        }}
                                        className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        <Clock
                                            size={15}
                                            className="shrink-0"
                                        />
                                        {isAvailable
                                            ? "Mark fully booked"
                                            : "Mark available"}
                                    </button>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            closeMenu();
                                            onDelete(listing);
                                        }}
                                        className="flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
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