"use client";

import {
    useEffect,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowLeftRight,
    BadgeCheck,
    BriefcaseBusiness,
    Camera,
    ChevronRight,
    Clock,
    Eye,
    EyeOff,
    Search,
    Shield,
    Upload,
    UserRound,
    X,
} from "lucide-react";
import Toast, { type ToastType } from "../components/toast";
import { supabase } from "../lib/supabase/client";

const settingsItems = [
    { label: "Personal information", icon: UserRound },
    { label: "Login & security", icon: Shield },
    { label: "Identity verification", icon: BadgeCheck },
    { label: "Account type", icon: ArrowLeftRight },
];

type ModalType =
    | "name"
    | "email"
    | "phone"
    | "address"
    | "birthday"
    | "gender"
    | "password"
    | "avatar"
    | "verification"
    | "accountType"
    | null;

type ToastState = {
    type: ToastType;
    message: string;
} | null;

type AccountType = "Property seeker" | "Advertiser" | "Admin";
type AccountTypeValue = "seeker" | "advertiser";
type VerificationStatus = "none" | "pending" | "verified" | "rejected";

type ProfileRow = {
    id: string;
    full_name: string | null;
    phone: string | null;
    account_type: "seeker" | "advertiser" | "admin";
    avatar_url: string | null;
    country: string | null;
    street_address: string | null;
    apartment: string | null;
    city: string | null;
    province: string | null;
    postal_code: string | null;
    birthday: string | null;
    gender: string | null;
};

type ProfileUpdate = {
    full_name?: string;
    phone?: string;
    avatar_url?: string | null;
    country?: string | null;
    street_address?: string | null;
    apartment?: string | null;
    city?: string | null;
    province?: string | null;
    postal_code?: string | null;
    birthday?: string | null;
    gender?: string | null;
};

const idTypes = [
    "Driver’s license",
    "Passport",
    "Ghana Card",
    "Voter ID card",
] as const;

type IdType = (typeof idTypes)[number];

type IdentityVerificationRow = {
    id: string;
    user_id: string;
    id_type: IdType;
    document_path: string;
    status: "pending" | "verified" | "rejected";
    rejection_reason: string | null;
    submitted_at: string;
    reviewed_at: string | null;
    reviewed_by: string | null;
    created_at: string;
    updated_at: string;
};

type AccountTypeRequestRow = {
    id: string;
    user_id: string;
    target_account_type: AccountTypeValue;
    status: "pending" | "approved" | "rejected" | "cancelled";
    rejection_reason: string | null;
    requested_at: string;
    reviewed_at: string | null;
    reviewed_by: string | null;
    created_at: string;
    updated_at: string;
};

const verificationBadges: Record<
    VerificationStatus,
    { label: string; description: string; className: string }
> = {
    none: {
        label: "Not verified",
        description: "Your identity has not been verified yet.",
        className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
    pending: {
        label: "Pending review",
        description: "Your ID is being reviewed by an admin.",
        className: "bg-gray-900 text-white dark:bg-white dark:text-gray-900",
    },
    verified: {
        label: "Verified",
        description: "Your identity has been verified.",
        className:
            "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    },
    rejected: {
        label: "Rejected",
        description: "Your ID was rejected.",
        className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
};

const accountOptions: {
    value: AccountType;
    description: string;
    features: string[];
    icon: typeof Search;
}[] = [
    {
        value: "Property seeker",
        description: "For people looking for a place to stay.",
        features: [
            "Browse hostels and houses",
            "Save your favourites",
            "Book tours and message advertisers",
        ],
        icon: Search,
    },
    {
        value: "Advertiser",
        description: "For people who want to rent out their places.",
        features: [
            "List your places",
            "Manage tour bookings",
            "Chat with people looking for a place",
        ],
        icon: BriefcaseBusiness,
    },
];

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const MAX_ID_SIZE = 10 * 1024 * 1024;

function maskEmail(value: string) {
    const [name, domain] = value.split("@");

    if (!name || !domain) return value;

    return `${name[0]}***@${domain}`;
}

function maskPhone(value: string) {
    return value.length > 8
        ? `${value.slice(0, 4)} ** *** ${value.slice(-4)}`
        : value;
}

function getImageExtension(file: File) {
    if (file.type === "image/png") return "png";
    if (file.type === "image/webp") return "webp";
    return "jpg";
}

function validateImage(file: File, maxSize: number) {
    if (!allowedImageTypes.includes(file.type)) {
        return "Please choose a JPG, PNG or WebP picture.";
    }

    if (file.size === 0) {
        return "Please choose a non-empty picture.";
    }

    if (file.size > maxSize) {
        return `Please choose a picture smaller than ${maxSize / (1024 * 1024)} MB.`;
    }

    return null;
}

function createStoragePath(userId: string, file: File) {
    const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return `${userId}/${uniqueId}.${getImageExtension(file)}`;
}

function toAccountTypeValue(
    accountType: AccountType,
): AccountTypeValue | null {
    if (accountType === "Property seeker") return "seeker";
    if (accountType === "Advertiser") return "advertiser";
    return null;
}

function toAccountTypeLabel(value: AccountTypeValue): AccountType {
    return value === "advertiser" ? "Advertiser" : "Property seeker";
}

function formatTimestamp(value: string) {
    return new Date(value).toLocaleString();
}

export default function SettingsPage() {
    const [activeSetting, setActiveSetting] =
        useState("Personal information");
    const [showMobileDetails, setShowMobileDetails] = useState(false);
    const [modalType, setModalType] = useState<ModalType>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    const [legalName, setLegalName] = useState("");
    const [draftLegalName, setDraftLegalName] = useState("");

    const [email, setEmail] = useState("");
    const [draftEmail, setDraftEmail] = useState("");

    const [phone, setPhone] = useState("");
    const [draftPhone, setDraftPhone] = useState("");

    const [avatarUrl, setAvatarUrl] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);

    const [country, setCountry] = useState("");
    const [streetAddress, setStreetAddress] = useState("");
    const [apartment, setApartment] = useState("");
    const [city, setCity] = useState("");
    const [province, setProvince] = useState("");
    const [postalCode, setPostalCode] = useState("");

    const [birthday, setBirthday] = useState("");
    const [gender, setGender] = useState("");

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [accountType, setAccountType] =
        useState<AccountType>("Property seeker");
    const [pendingAccountType, setPendingAccountType] =
        useState<AccountType>("Advertiser");

    const [verification, setVerification] =
        useState<IdentityVerificationRow | null>(null);
    const [accountRequest, setAccountRequest] =
        useState<AccountTypeRequestRow | null>(null);

    const [idStep, setIdStep] = useState<1 | 2>(1);
    const [idType, setIdType] = useState<IdType | "">("");
    const [idFile, setIdFile] = useState<File | null>(null);
    const [isEditingVerification, setIsEditingVerification] =
        useState(false);

    const [toast, setToast] = useState<ToastState>(null);

    const verificationStatus: VerificationStatus =
        verification?.status ?? "none";

    useEffect(() => {
        let isCancelled = false;

        async function loadSettings() {
            setIsLoadingProfile(true);

            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (isCancelled) return;

            if (!session) {
                setUserId(null);
                setIsLoadingProfile(false);
                return;
            }

            const activeUserId = session.user.id;
            setUserId(activeUserId);

            const authEmail = session.user.email ?? "";
            setEmail(authEmail);
            setDraftEmail(authEmail);

            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", activeUserId)
                .maybeSingle();

            if (isCancelled) return;

            if (error) {
                setToast({ type: "error", message: error.message });
                setIsLoadingProfile(false);
                return;
            }

            let profile = data as ProfileRow | null;

            if (!profile) {
                const { error: insertError } = await supabase
                    .from("profiles")
                    .insert({
                        id: activeUserId,
                        full_name:
                            session.user.user_metadata.full_name ?? "",
                        phone: session.user.user_metadata.phone ?? "",
                        account_type: "seeker",
                    });

                if (isCancelled) return;

                if (insertError && insertError.code !== "23505") {
                    setToast({
                        type: "error",
                        message: insertError.message,
                    });
                    setIsLoadingProfile(false);
                    return;
                }

                const {
                    data: refreshedProfile,
                    error: refreshError,
                } = await supabase
                    .from("profiles")
                    .select("*")
                    .eq("id", activeUserId)
                    .single();

                if (isCancelled) return;

                if (refreshError) {
                    setToast({
                        type: "error",
                        message: refreshError.message,
                    });
                    setIsLoadingProfile(false);
                    return;
                }

                profile = refreshedProfile as ProfileRow;
            }

            if (profile) {
                setLegalName(profile.full_name ?? "");
                setDraftLegalName(profile.full_name ?? "");

                setPhone(profile.phone ?? "");
                setDraftPhone(profile.phone ?? "");

                setAvatarUrl(profile.avatar_url ?? "");

                setCountry(profile.country ?? "");
                setStreetAddress(profile.street_address ?? "");
                setApartment(profile.apartment ?? "");
                setCity(profile.city ?? "");
                setProvince(profile.province ?? "");
                setPostalCode(profile.postal_code ?? "");

                setBirthday(profile.birthday ?? "");
                setGender(profile.gender ?? "");

                setAccountType(
                    profile.account_type === "advertiser"
                        ? "Advertiser"
                        : profile.account_type === "admin"
                            ? "Admin"
                            : "Property seeker",
                );
            }

            setIsLoadingProfile(false);
        }

        void loadSettings();

        return () => {
            isCancelled = true;
        };
    }, []);

    useEffect(() => {
        const activeUserId = userId;

        if (!activeUserId) {
            setVerification(null);
            setAccountRequest(null);
            return;
        }

        let isCancelled = false;

        async function loadRequests() {
            const [verificationResult, accountRequestResult] =
                await Promise.all([
                    supabase
                        .from("identity_verifications")
                        .select("*")
                        .eq("user_id", activeUserId)
                        .order("submitted_at", { ascending: false })
                        .limit(1)
                        .maybeSingle(),
                    supabase
                        .from("account_type_requests")
                        .select("*")
                        .eq("user_id", activeUserId)
                        .order("requested_at", { ascending: false })
                        .limit(1)
                        .maybeSingle(),
                ]);

            if (isCancelled) return;

            if (verificationResult.error) {
                setToast({
                    type: "error",
                    message: verificationResult.error.message,
                });
            } else {
                setVerification(
                    (verificationResult.data as IdentityVerificationRow | null) ??
                    null,
                );
            }

            if (accountRequestResult.error) {
                setToast({
                    type: "error",
                    message: accountRequestResult.error.message,
                });
            } else {
                setAccountRequest(
                    (accountRequestResult.data as AccountTypeRequestRow | null) ??
                    null,
                );
            }
        }

        void loadRequests();

        return () => {
            isCancelled = true;
        };
    }, [userId]);

    function showError(message: string) {
        setToast({ type: "error", message });
    }

    function showSuccess(message: string) {
        closeModal();
        setToast({ type: "success", message });
    }

    function openModal(type: ModalType) {
        setToast(null);
        setModalType(type);
    }

    function closeModal() {
        setModalType(null);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        setIdStep(1);
        setIdType("");
        setIdFile(null);
        setIsEditingVerification(false);
        setAvatarFile(null);
    }

    function openEditModal(title: string) {
        if (title === "Legal name") {
            setDraftLegalName(legalName);
            openModal("name");
        } else if (title === "Email address") {
            setDraftEmail(email);
            openModal("email");
        } else if (title === "Phone number") {
            setDraftPhone(phone);
            openModal("phone");
        } else if (title === "Profile picture") {
            setAvatarFile(null);
            openModal("avatar");
        } else if (title === "Residential address") {
            openModal("address");
        } else if (title === "Birthday") {
            openModal("birthday");
        } else if (title === "Gender") {
            openModal("gender");
        }
    }

    function openMobileSetting(setting: string) {
        setActiveSetting(setting);
        setShowMobileDetails(true);
    }

    function openVerificationModal() {
        if (accountType === "Admin") {
            showError("Admin accounts do not need identity verification.");
            return;
        }

        if (verificationStatus === "pending") {
            showError("Your ID is already pending review.");
            return;
        }

        setIsEditingVerification(false);
        setIdStep(1);
        setIdType("");
        setIdFile(null);
        openModal("verification");
    }

    function openEditVerificationModal() {
        if (accountType === "Admin") {
            showError("Admin accounts do not need identity verification.");
            return;
        }

        if (!verification || verification.status !== "pending") {
            showError("You can only edit a pending verification picture.");
            return;
        }

        setIsEditingVerification(true);
        setIdStep(2);
        setIdType(verification.id_type);
        setIdFile(null);
        openModal("verification");
    }

    async function deleteVerificationPicture() {
        if (!userId || !verification || verification.status !== "pending") {
            showError("You can only delete a pending verification picture.");
            return;
        }

        setToast(null);
        setIsSubmitting(true);

        try {
            const { data, error } = await supabase
                .from("identity_verifications")
                .delete()
                .eq("id", verification.id)
                .eq("user_id", userId)
                .eq("status", "pending")
                .select()
                .maybeSingle();

            if (error) {
                showError(error.message);
                return;
            }

            if (!data) {
                showError("Your pending verification could not be deleted.");
                return;
            }

            const { error: storageError } = await supabase.storage
                .from("identity-documents")
                .remove([verification.document_path]);

            if (storageError) {
                setVerification(null);
                showError(storageError.message);
                return;
            }

            setVerification(null);
            setToast({
                type: "success",
                message: "Your verification picture was deleted.",
            });
        } catch (error) {
            showError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.",
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    function openAccountTypeModal(target: AccountType) {
        if (target === "Admin") {
            showError("Admin account types are managed separately.");
            return;
        }

        if (accountRequest?.status === "pending") {
            showError("You already have a pending account type request.");
            return;
        }

        if (accountType === target) {
            showError("You already have this account type.");
            return;
        }

        setPendingAccountType(target);
        openModal("accountType");
    }

    async function cancelAccountTypeRequest() {
        if (
            !userId ||
            !accountRequest ||
            accountRequest.status !== "pending"
        ) {
            showError("There is no pending account type request to cancel.");
            return;
        }

        setToast(null);
        setIsSubmitting(true);

        try {
            const { data, error } = await supabase
                .from("account_type_requests")
                .update({
                    status: "cancelled",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", accountRequest.id)
                .eq("user_id", userId)
                .eq("status", "pending")
                .select()
                .maybeSingle();

            if (error) {
                showError(error.message);
                return;
            }

            if (!data) {
                showError("Your pending request could not be cancelled.");
                return;
            }

            setAccountRequest(data as AccountTypeRequestRow);
            setToast({
                type: "success",
                message: "Your account type request was cancelled.",
            });
        } catch (error) {
            showError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.",
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleAvatarFileChange(
        event: ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];
        event.target.value = "";

        setAvatarFile(null);

        if (!file) return;

        const error = validateImage(file, MAX_AVATAR_SIZE);

        if (error) {
            showError(error);
            return;
        }

        setAvatarFile(file);
    }

    function handleIdFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";

        setIdFile(null);

        if (!file) return;

        const error = validateImage(file, MAX_ID_SIZE);

        if (error) {
            showError(error);
            return;
        }

        setIdFile(file);
    }

    async function updateProfile(fields: ProfileUpdate) {
        if (!userId) {
            showError("Please log in to edit your profile.");
            return false;
        }

        const { data, error } = await supabase
            .from("profiles")
            .update(fields)
            .eq("id", userId)
            .select("id");

        if (error) {
            showError(error.message);
            return false;
        }

        if (!data || data.length === 0) {
            showError("Your profile could not be found.");
            return false;
        }

        return true;
    }

    async function saveModal(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) return;

        setToast(null);

        if (modalType === "verification" && accountType === "Admin") {
            showError("Admin accounts do not need identity verification.");
            return;
        }

        if (modalType === "verification" && idStep === 1) {
            if (!idType) {
                showError("Please select the type of ID you want to add.");
                return;
            }

            setIdStep(2);
            return;
        }

        setIsSubmitting(true);

        try {
            if (modalType === "name") {
                const value = draftLegalName.trim();

                if (!value) {
                    showError("Please enter your legal name.");
                    return;
                }

                const updated = await updateProfile({ full_name: value });

                if (updated) {
                    setLegalName(value);
                    showSuccess("Your legal name was updated successfully.");
                }
                return;
            }

            if (modalType === "email") {
                const value = draftEmail.trim();
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailPattern.test(value)) {
                    showError("Please enter a valid email address.");
                    return;
                }

                const { data, error } = await supabase.auth.updateUser({
                    email: value,
                });

                if (error) {
                    showError(error.message);
                    return;
                }

                const updatedEmail = data.user?.email ?? email;
                setEmail(updatedEmail);
                setDraftEmail(updatedEmail);

                showSuccess(
                    updatedEmail === value
                        ? "Your email address was updated successfully."
                        : "Check your inbox to confirm your new email address.",
                );
                return;
            }

            if (modalType === "phone") {
                const value = draftPhone.trim();

                if (value.length < 7) {
                    showError("Please enter a valid phone number.");
                    return;
                }

                const updated = await updateProfile({ phone: value });

                if (updated) {
                    setPhone(value);
                    showSuccess("Your phone number was updated successfully.");
                }
                return;
            }

            if (modalType === "avatar") {
                const activeUserId = userId;

                if (!activeUserId) {
                    showError("Please log in to edit your profile.");
                    return;
                }

                const file = avatarFile;

                if (!file) {
                    showError("Please choose a picture.");
                    return;
                }

                const fileError = validateImage(file, MAX_AVATAR_SIZE);

                if (fileError) {
                    showError(fileError);
                    return;
                }

                const path = createStoragePath(activeUserId, file);

                const { error: uploadError } = await supabase.storage
                    .from("avatars")
                    .upload(path, file, {
                        contentType: file.type,
                        upsert: false,
                    });

                if (uploadError) {
                    showError(uploadError.message);
                    return;
                }

                const {
                    data: { publicUrl },
                } = supabase.storage.from("avatars").getPublicUrl(path);

                const { error: updateError } = await supabase
                    .from("profiles")
                    .update({ avatar_url: publicUrl })
                    .eq("id", activeUserId);

                if (updateError) {
                    showError(updateError.message);
                    return;
                }

                const {
                    data: refreshedProfile,
                    error: refreshError,
                } = await supabase
                    .from("profiles")
                    .select("avatar_url")
                    .eq("id", activeUserId)
                    .single();

                if (refreshError) {
                    showError(refreshError.message);
                    return;
                }

                if (refreshedProfile?.avatar_url !== publicUrl) {
                    showError("The profile picture could not be saved.");
                    return;
                }

                setAvatarUrl(publicUrl);
                showSuccess(
                    "Your profile picture was updated successfully.",
                );
                return;
            }

            if (modalType === "address") {
                if (!streetAddress.trim() || !city.trim()) {
                    showError("Please enter your street address and city.");
                    return;
                }

                const updated = await updateProfile({
                    country: country.trim() || null,
                    street_address: streetAddress.trim(),
                    apartment: apartment.trim() || null,
                    city: city.trim(),
                    province: province.trim() || null,
                    postal_code: postalCode.trim() || null,
                });

                if (updated) {
                    showSuccess(
                        "Your residential address was updated successfully.",
                    );
                }
                return;
            }

            if (modalType === "birthday") {
                if (!birthday) {
                    showError("Please select your birthday.");
                    return;
                }

                const updated = await updateProfile({ birthday });

                if (updated) {
                    showSuccess("Your birthday was updated successfully.");
                }
                return;
            }

            if (modalType === "gender") {
                if (!gender) {
                    showError("Please select your gender.");
                    return;
                }

                const updated = await updateProfile({ gender });

                if (updated) {
                    showSuccess("Your gender was updated successfully.");
                }
                return;
            }

            if (modalType === "password") {
                if (!currentPassword || !newPassword || !confirmPassword) {
                    showError("Please complete all password fields.");
                    return;
                }

                if (newPassword.length < 6) {
                    showError(
                        "Your new password must be at least 6 characters.",
                    );
                    return;
                }

                if (newPassword !== confirmPassword) {
                    showError("The new passwords do not match.");
                    return;
                }

                if (!email) {
                    showError("Your account email could not be found.");
                    return;
                }

                const { error: passwordError } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password: currentPassword,
                    });

                if (passwordError) {
                    showError("Your current password is incorrect.");
                    return;
                }

                const { error } = await supabase.auth.updateUser({
                    password: newPassword,
                });

                if (error) {
                    showError(error.message);
                    return;
                }

                showSuccess("Your password was updated successfully.");
                return;
            }

            if (modalType === "verification") {
                const activeUserId = userId;

                if (!activeUserId) {
                    showError("Please log in to submit your ID.");
                    return;
                }

                const selectedIdType = idType;
                const file = idFile;

                if (!selectedIdType) {
                    showError("Please select the type of ID you want to add.");
                    setIdStep(1);
                    return;
                }

                if (!file) {
                    showError("Please upload a picture of your ID.");
                    return;
                }

                const fileError = validateImage(file, MAX_ID_SIZE);

                if (fileError) {
                    showError(fileError);
                    return;
                }

                if (isEditingVerification) {
                    if (!verification || verification.status !== "pending") {
                        showError(
                            "You can only edit a pending verification picture.",
                        );
                        return;
                    }

                    const { error: uploadError } = await supabase.storage
                        .from("identity-documents")
                        .upload(verification.document_path, file, {
                            contentType: file.type,
                            upsert: true,
                        });

                    if (uploadError) {
                        showError(uploadError.message);
                        return;
                    }

                    const { data, error } = await supabase
                        .from("identity_verifications")
                        .update({ updated_at: new Date().toISOString() })
                        .eq("id", verification.id)
                        .eq("user_id", activeUserId)
                        .eq("status", "pending")
                        .select()
                        .maybeSingle();

                    if (error) {
                        showError(error.message);
                        return;
                    }

                    if (!data) {
                        showError(
                            "Your verification picture could not be updated.",
                        );
                        return;
                    }

                    setVerification(data as IdentityVerificationRow);
                    showSuccess("Your verification picture was updated.");
                    return;
                }

                if (verificationStatus === "pending") {
                    showError("Your ID is already pending review.");
                    return;
                }

                const path = createStoragePath(activeUserId, file);

                const { error: uploadError } = await supabase.storage
                    .from("identity-documents")
                    .upload(path, file, {
                        contentType: file.type,
                        upsert: false,
                    });

                if (uploadError) {
                    showError(uploadError.message);
                    return;
                }

                const { data, error } = await supabase
                    .from("identity_verifications")
                    .insert({
                        user_id: activeUserId,
                        id_type: selectedIdType,
                        document_path: path,
                        status: "pending",
                    })
                    .select()
                    .single();

                if (error) {
                    showError(error.message);
                    return;
                }

                setVerification(data as IdentityVerificationRow);
                showSuccess("Your ID was submitted for admin review.");
                return;
            }

            if (modalType === "accountType") {
                const activeUserId = userId;

                if (!activeUserId) {
                    showError("Please log in to request an account type change.");
                    return;
                }

                const target = toAccountTypeValue(pendingAccountType);

                if (!target) {
                    showError("Admin account types cannot be requested.");
                    return;
                }

                if (accountRequest?.status === "pending") {
                    showError("You already have a pending account type request.");
                    return;
                }

                if (accountType === pendingAccountType) {
                    showError("You already have this account type.");
                    return;
                }

                const { data, error } = await supabase
                    .from("account_type_requests")
                    .insert({
                        user_id: activeUserId,
                        target_account_type: target,
                        status: "pending",
                    })
                    .select()
                    .single();

                if (error) {
                    showError(error.message);
                    return;
                }

                setAccountRequest(data as AccountTypeRequestRow);
                showSuccess(
                    "Your account type request was submitted for admin review.",
                );
                return;
            }
        } catch (error) {
            showError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.",
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    function getAddressValue() {
        const parts = [
            streetAddress,
            apartment,
            city,
            province,
            postalCode,
            country,
        ].filter(Boolean);

        return parts.length > 0 ? parts.join(", ") : "Not provided";
    }

    function getBirthdayValue() {
        return birthday
            ? new Date(`${birthday}T00:00:00`).toLocaleDateString()
            : "Not provided";
    }

    function renderModalContent() {
        if (modalType === "avatar") {
            return (
                <>
                    {avatarUrl && (
                        <img
                            src={avatarUrl}
                            alt="Current profile"
                            className="mx-auto mb-4 h-24 w-24 rounded-full object-cover object-center"
                        />
                    )}

                    <h2 className="text-xl font-bold">
                        Upload profile picture
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Choose a JPG, PNG or WebP picture smaller than 5 MB.
                    </p>

                    <label
                        htmlFor="avatar-upload"
                        className="mt-5 flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-4 text-center text-sm hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                    >
                        <Upload size={28} />
                        <span className="break-all font-semibold">
                            {avatarFile
                                ? avatarFile.name
                                : "Click to choose a picture"}
                        </span>
                        <input
                            id="avatar-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarFileChange}
                            className="hidden"
                        />
                    </label>
                </>
            );
        }

        if (modalType === "verification") {
            if (idStep === 1) {
                return (
                    <>
                        <h2 className="text-xl font-bold">
                            Select your ID type
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Choose the type of government ID you want to add.
                        </p>

                        <div className="mt-5 space-y-3">
                            {idTypes.map((type) => (
                                <label
                                    key={type}
                                    className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                                        idType === type
                                            ? "border-gray-900 bg-gray-100 dark:border-white dark:bg-gray-800"
                                            : "border-gray-300 hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                                    }`}
                                >
                                    <span>{type}</span>
                                    <input
                                        type="radio"
                                        name="id-type"
                                        value={type}
                                        checked={idType === type}
                                        onChange={() => setIdType(type)}
                                        className="h-5 w-5 shrink-0 accent-gray-900"
                                    />
                                </label>
                            ))}
                        </div>
                    </>
                );
            }

            return (
                <>
                    <h2 className="text-xl font-bold">
                        {isEditingVerification
                            ? "Edit verification picture"
                            : "Upload your ID"}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Upload a clear picture of the {idType}. Make sure all
                        the details can be read.
                    </p>

                    <label
                        htmlFor="id-upload"
                        className="mt-5 flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-4 text-center text-sm hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                    >
                        <Upload size={28} />
                        <span className="break-all font-semibold">
                            {idFile
                                ? idFile.name
                                : "Click to upload a picture"}
                        </span>
                        <input
                            id="id-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleIdFileChange}
                            className="hidden"
                        />
                    </label>

                    <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
                        JPG, PNG or WebP. Maximum 10 MB.
                    </p>
                </>
            );
        }

        if (modalType === "accountType") {
            return (
                <>
                    <h2 className="text-xl font-bold">
                        Request to switch to {pendingAccountType}
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                        {pendingAccountType === "Advertiser"
                            ? "As an Advertiser you can list your places, manage tour bookings and chat with people looking for somewhere to stay."
                            : "As a Property seeker you can browse hostels and houses, save your favourites, book tours and message advertisers."}
                    </p>

                    <p className="mt-3 rounded-xl border border-gray-200 bg-gray-100 p-3 text-sm font-medium leading-6 text-gray-900 dark:border-gray-700 dark:bg-gray-700 dark:text-white">
                        {accountType === "Admin"
                            ? "Your account type will not change until another admin approves your request."
                            : "Your account type will not change until an admin approves your request."}
                    </p>
                </>
            );
        }

        if (modalType === "password") {
            return (
                <>
                    <h2 className="text-xl font-bold">Change password</h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Choose a strong password that you do not use elsewhere.
                    </p>

                    <div className="mt-5 space-y-4">
                        <PasswordInput
                            value={currentPassword}
                            onChange={setCurrentPassword}
                            visible={showCurrentPassword}
                            onToggle={() =>
                                setShowCurrentPassword((value) => !value)
                            }
                            placeholder="Current password"
                            ariaLabel={
                                showCurrentPassword
                                    ? "Hide current password"
                                    : "Show current password"
                            }
                        />

                        <PasswordInput
                            value={newPassword}
                            onChange={setNewPassword}
                            visible={showNewPassword}
                            onToggle={() =>
                                setShowNewPassword((value) => !value)
                            }
                            placeholder="New password"
                            ariaLabel={
                                showNewPassword
                                    ? "Hide new password"
                                    : "Show new password"
                            }
                        />

                        <PasswordInput
                            value={confirmPassword}
                            onChange={setConfirmPassword}
                            visible={showConfirmPassword}
                            onToggle={() =>
                                setShowConfirmPassword((value) => !value)
                            }
                            placeholder="Confirm new password"
                            ariaLabel={
                                showConfirmPassword
                                    ? "Hide password confirmation"
                                    : "Show password confirmation"
                            }
                        />
                    </div>
                </>
            );
        }

        if (modalType === "name") {
            return (
                <>
                    <h2 className="text-xl font-bold">Edit legal name</h2>

                    <input
                        value={draftLegalName}
                        onChange={(event) =>
                            setDraftLegalName(event.target.value)
                        }
                        autoFocus
                        placeholder="Legal name"
                        className="mt-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                </>
            );
        }

        if (modalType === "email") {
            return (
                <>
                    <h2 className="text-xl font-bold">
                        Edit email address
                    </h2>

                    <input
                        type="email"
                        value={draftEmail}
                        onChange={(event) =>
                            setDraftEmail(event.target.value)
                        }
                        autoFocus
                        placeholder="Email address"
                        className="mt-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />

                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                        Supabase may ask you to confirm the new email address.
                    </p>
                </>
            );
        }

        if (modalType === "phone") {
            return (
                <>
                    <h2 className="text-xl font-bold">
                        Edit phone number
                    </h2>

                    <input
                        type="tel"
                        value={draftPhone}
                        onChange={(event) =>
                            setDraftPhone(event.target.value)
                        }
                        autoFocus
                        placeholder="Phone number"
                        className="mt-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                </>
            );
        }

        if (modalType === "address") {
            return (
                <>
                    <h2 className="text-xl font-bold">
                        Edit residential address
                    </h2>

                    <div className="mt-5 space-y-3">
                        <input
                            value={country}
                            onChange={(event) =>
                                setCountry(event.target.value)
                            }
                            placeholder="Country"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                        />

                        <input
                            value={streetAddress}
                            onChange={(event) =>
                                setStreetAddress(event.target.value)
                            }
                            placeholder="Street address"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                        />

                        <input
                            value={apartment}
                            onChange={(event) =>
                                setApartment(event.target.value)
                            }
                            placeholder="Apt, floor, bldg (if applicable)"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                        />

                        <input
                            value={city}
                            onChange={(event) =>
                                setCity(event.target.value)
                            }
                            placeholder="City / town / village"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                        />

                        <input
                            value={province}
                            onChange={(event) =>
                                setProvince(event.target.value)
                            }
                            placeholder="Province / state / territory"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                        />

                        <input
                            value={postalCode}
                            onChange={(event) =>
                                setPostalCode(event.target.value)
                            }
                            placeholder="Postal code"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                        />
                    </div>
                </>
            );
        }

        if (modalType === "birthday") {
            return (
                <>
                    <h2 className="text-xl font-bold">Edit birthday</h2>

                    <input
                        type="date"
                        value={birthday}
                        onChange={(event) =>
                            setBirthday(event.target.value)
                        }
                        className="mt-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                </>
            );
        }

        if (modalType === "gender") {
            return (
                <>
                    <h2 className="text-xl font-bold">Edit gender</h2>

                    <select
                        value={gender}
                        onChange={(event) =>
                            setGender(event.target.value)
                        }
                        className="mt-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    >
                        <option value="">Select your gender</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Non-binary">Non-binary</option>
                        <option value="Prefer not to say">
                            Prefer not to say
                        </option>
                    </select>
                </>
            );
        }

        return null;
    }

    const saveDisabled =
        isSubmitting ||
        (modalType === "avatar" && !avatarFile) ||
        (modalType === "verification" &&
            (idStep === 1 ? !idType : !idType || !idFile)) ||
        (modalType === "accountType" &&
            (accountType === pendingAccountType ||
                accountRequest?.status === "pending"));

    let submitLabel = "Save";

    if (modalType === "avatar") submitLabel = "Upload";
    if (modalType === "accountType") submitLabel = "Send request";
    if (modalType === "verification") {
        submitLabel =
            idStep === 1
                ? "Next"
                : isEditingVerification
                    ? "Update"
                    : "Submit";
    }
    if (isSubmitting) submitLabel = "Saving...";

    return (
        <main className="min-h-screen bg-white px-4 text-gray-900 dark:bg-gray-950 dark:text-gray-100 sm:px-6 lg:px-12">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {modalType && userId && (
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4"
                    onClick={closeModal}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Close dialog"
                                className="cursor-pointer rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveModal}>
                            {renderModalContent()}

                            <div className="mt-6 flex justify-end gap-3">
                                {modalType === "verification" &&
                                idStep === 2 &&
                                !isEditingVerification ? (
                                    <button
                                        type="button"
                                        onClick={() => setIdStep(1)}
                                        className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        Back
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
                                    >
                                        Cancel
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    disabled={saveDisabled}
                                    className="cursor-pointer rounded-xl border border-gray-900 bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                >
                                    {submitLabel}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
                <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-end px-4 md:px-7">
                    {showMobileDetails ? (
                        <button
                            type="button"
                            onClick={() => setShowMobileDetails(false)}
                            aria-label="Go back"
                            className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-white md:hidden"
                        >
                            <ArrowLeft size={22} />
                        </button>
                    ) : (
                        <Link
                            href="/properties"
                            aria-label="Go back"
                            className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-white md:hidden"
                        >
                            <ArrowLeft size={22} />
                        </Link>
                    )}

                    <Link
                        href="/properties"
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-gray-100 px-5 py-2 text-sm font-semibold dark:bg-gray-700 dark:text-white"
                    >
                        Done
                    </Link>
                </div>
            </header>

            {isLoadingProfile ? (
                <div className="py-20 text-center">
                    <p className="text-sm text-gray-500">
                        Loading settings...
                    </p>
                </div>
            ) : !userId ? (
                <div className="py-20 text-center">
                    <h1 className="text-2xl font-bold">Log in required</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Please log in to edit your settings.
                    </p>
                    <Link
                        href="/login"
                        className="mt-5 inline-flex rounded-full bg-gray-900 px-6 py-2.5 text-sm font-bold text-white dark:bg-white dark:text-gray-900"
                    >
                        Log in
                    </Link>
                </div>
            ) : (
                <div className="mx-auto flex max-w-7xl">
                    <aside className="sticky top-20 hidden w-[390px] shrink-0 self-start border-r border-gray-200 py-6 pl-5 pr-10 dark:border-gray-800 md:block">
                        <h1 className="mb-6 text-2xl font-bold">
                            Account settings
                        </h1>

                        <nav className="space-y-3">
                            {settingsItems.map((item) => {
                                const Icon = item.icon;
                                const isActive =
                                    activeSetting === item.label;

                                return (
                                    <button
                                        key={item.label}
                                        type="button"
                                        onClick={() =>
                                            setActiveSetting(item.label)
                                        }
                                        className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl px-4 py-3.5 text-left text-base transition ${
                                            isActive
                                                ? "bg-gray-100 font-semibold dark:bg-gray-700 dark:text-white"
                                                : "hover:bg-gray-100 dark:hover:bg-gray-800"
                                        }`}
                                    >
                                        <Icon size={23} strokeWidth={1.7} />
                                        <span className="flex-1">
                                            {item.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>

                    <section className="w-full min-w-0 px-1 py-6 md:px-12 md:py-6 lg:px-20">
                        <div className="mx-auto w-full max-w-[760px]">
                            {!showMobileDetails && (
                                <div className="md:hidden">
                                    <h1 className="mb-10 text-2xl font-bold">
                                        Account settings
                                    </h1>

                                    <div className="space-y-3">
                                        {settingsItems.map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <button
                                                    key={item.label}
                                                    type="button"
                                                    onClick={() =>
                                                        openMobileSetting(
                                                            item.label,
                                                        )
                                                    }
                                                    className="flex min-h-[62px] w-full cursor-pointer items-center gap-4 rounded-2xl border border-gray-200 px-4 py-4 text-left hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
                                                >
                                                    <Icon size={22} />
                                                    <span className="flex-1 text-sm font-semibold">
                                                        {item.label}
                                                    </span>
                                                    <ChevronRight
                                                        size={21}
                                                        className="text-gray-400"
                                                    />
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div
                                className={
                                    showMobileDetails
                                        ? "block"
                                        : "hidden md:block"
                                }
                            >
                                <h2 className="mb-2 text-2xl font-bold">
                                    {activeSetting}
                                </h2>

                                {activeSetting ===
                                "Personal information" ? (
                                    <div>
                                        <div className="flex flex-col items-center border-b border-gray-200 py-8 dark:border-gray-800">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(
                                                        "Profile picture",
                                                    )
                                                }
                                                aria-label="Edit profile picture"
                                                className="group cursor-pointer bg-gray-200 dark:bg-gray-700"
                                                style={{
                                                    display: "block",
                                                    position: "relative",
                                                    width: 144,
                                                    height: 144,
                                                    minWidth: 144,
                                                    minHeight: 144,
                                                    flexShrink: 0,
                                                    borderRadius: "50%",
                                                    overflow: "hidden",
                                                }}
                                            >
                                                {avatarUrl ? (
                                                    <img
                                                        src={avatarUrl}
                                                        alt="Profile"
                                                        style={{
                                                            position: "absolute",
                                                            top: 0,
                                                            left: 0,
                                                            display: "block",
                                                            width: "100%",
                                                            height: "100%",
                                                            maxWidth: "none",
                                                            objectFit: "cover",
                                                            objectPosition:
                                                                "center",
                                                        }}
                                                    />
                                                ) : (
                                                    <span
                                                        style={{
                                                            display: "flex",
                                                            width: "100%",
                                                            height: "100%",
                                                            alignItems:
                                                                "center",
                                                            justifyContent:
                                                                "center",
                                                        }}
                                                    >
                                                        <UserRound
                                                            size={64}
                                                            strokeWidth={1.5}
                                                            className="text-gray-500"
                                                        />
                                                    </span>
                                                )}

                                                <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100 md:flex">
                                                    <Camera size={30} />
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(
                                                        "Profile picture",
                                                    )
                                                }
                                                className="mt-3 cursor-pointer text-sm font-medium underline underline-offset-2 hover:text-yellow-600 dark:hover:text-yellow-400"
                                            >
                                                {avatarUrl
                                                    ? "Change picture"
                                                    : "Add picture"}
                                            </button>
                                        </div>

                                        <PersonalInformationRow
                                            title="Legal name"
                                            value={
                                                legalName || "Not provided"
                                            }
                                            action="Edit"
                                            onAction={() =>
                                                openEditModal("Legal name")
                                            }
                                        />

                                        <PersonalInformationRow
                                            title="Email address"
                                            value={
                                                email
                                                    ? maskEmail(email)
                                                    : "Not provided"
                                            }
                                            action="Edit"
                                            onAction={() =>
                                                openEditModal(
                                                    "Email address",
                                                )
                                            }
                                        />

                                        <PersonalInformationRow
                                            title="Phone number"
                                            value={
                                                phone
                                                    ? maskPhone(phone)
                                                    : "Not provided"
                                            }
                                            action="Edit"
                                            onAction={() =>
                                                openEditModal("Phone number")
                                            }
                                        />

                                        <PersonalInformationRow
                                            title="Residential address"
                                            value={getAddressValue()}
                                            action={
                                                streetAddress
                                                    ? "Edit"
                                                    : "Add"
                                            }
                                            onAction={() =>
                                                openEditModal(
                                                    "Residential address",
                                                )
                                            }
                                        />

                                        <PersonalInformationRow
                                            title="Birthday"
                                            value={getBirthdayValue()}
                                            action={
                                                birthday ? "Edit" : "Add"
                                            }
                                            onAction={() =>
                                                openEditModal("Birthday")
                                            }
                                        />

                                        <PersonalInformationRow
                                            title="Gender"
                                            value={
                                                gender || "Not provided"
                                            }
                                            action={
                                                gender ? "Edit" : "Add"
                                            }
                                            onAction={() =>
                                                openEditModal("Gender")
                                            }
                                        />
                                    </div>
                                ) : activeSetting ===
                                "Login & security" ? (
                                    <div>
                                        <SecurityRow
                                            title="Email address"
                                            value={
                                                email
                                                    ? maskEmail(email)
                                                    : "Not provided"
                                            }
                                            action="Edit"
                                            onAction={() =>
                                                openEditModal(
                                                    "Email address",
                                                )
                                            }
                                        />

                                        <SecurityRow
                                            title="Phone number"
                                            value={
                                                phone
                                                    ? maskPhone(phone)
                                                    : "Not provided"
                                            }
                                            action="Edit"
                                            onAction={() =>
                                                openEditModal("Phone number")
                                            }
                                        />

                                        <SecurityRow
                                            title="Password"
                                            value="Change your account password"
                                            action="Change"
                                            onAction={() =>
                                                openModal("password")
                                            }
                                        />

                                        <SecurityRow
                                            title="Delete my account"
                                            value="Account deletion must be handled by support"
                                            action="Contact"
                                            onAction={() =>
                                                showError(
                                                    "Please contact support@stayfinder.com to delete your account.",
                                                )
                                            }
                                        />
                                    </div>
                                ) : activeSetting ===
                                "Identity verification" ? (
                                    <div>
                                        {accountType === "Admin" ? (
                                            <div className="flex min-h-[80px] items-start justify-between gap-5 border-b border-gray-200 py-4 dark:border-gray-800">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        Admin verification
                                                    </h3>
                                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                        You are an admin. Admin
                                                        accounts are automatically
                                                        verified, so no ID is
                                                        needed.
                                                    </p>
                                                </div>

                                                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                                                    <BadgeCheck size={14} />
                                                    Verified
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex min-h-[80px] items-start justify-between gap-5 border-b border-gray-200 py-4 dark:border-gray-800">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        Verification status
                                                    </h3>
                                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                        {
                                                            verificationBadges[
                                                                verificationStatus
                                                                ].description
                                                        }
                                                    </p>
                                                </div>

                                                <span
                                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${verificationBadges[verificationStatus].className}`}
                                                >
                                                    {verificationStatus ===
                                                        "verified" && (
                                                            <BadgeCheck size={14} />
                                                        )}
                                                    {
                                                        verificationBadges[
                                                            verificationStatus
                                                            ].label
                                                    }
                                                </span>
                                            </div>
                                        )}

                                        {accountType !== "Admin" &&
                                            verificationStatus === "none" && (
                                                <div className="py-6">
                                                    <h3 className="text-lg font-semibold">
                                                        Let’s add your government ID
                                                    </h3>
                                                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                        We’ll need you to add an
                                                        official government ID.
                                                        This step helps make sure
                                                        you’re really you.
                                                    </p>
                                                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                        You can add a driver’s
                                                        license, passport, Ghana
                                                        Card or voter ID card.
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={
                                                            openVerificationModal
                                                        }
                                                        className="mt-5 cursor-pointer rounded-full bg-gray-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                                    >
                                                        Start
                                                    </button>
                                                </div>
                                            )}

                                        {accountType !== "Admin" &&
                                            verificationStatus === "pending" && (
                                                <div className="py-6">
                                                    <h3 className="font-semibold">
                                                        Government ID
                                                    </h3>
                                                    <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                        Your{" "}
                                                        {verification?.id_type}{" "}
                                                        was submitted
                                                        {verification?.submitted_at
                                                            ? ` on ${formatTimestamp(verification.submitted_at)}`
                                                            : ""}
                                                        . An admin is reviewing it.
                                                    </p>

                                                    <div className="mt-5 flex flex-wrap gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={
                                                                openEditVerificationModal
                                                            }
                                                            disabled={isSubmitting}
                                                            className="cursor-pointer rounded-full bg-gray-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                                        >
                                                            Edit picture
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={
                                                                deleteVerificationPicture
                                                            }
                                                            disabled={isSubmitting}
                                                            className="cursor-pointer rounded-full border border-red-300 px-6 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                                                        >
                                                            {isSubmitting
                                                                ? "Deleting..."
                                                                : "Delete picture"}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                        {accountType !== "Admin" &&
                                            verificationStatus === "verified" && (
                                                <div className="flex min-h-[80px] items-start justify-between gap-5 border-b border-gray-200 py-4 dark:border-gray-800">
                                                    <div>
                                                        <h3 className="font-semibold">
                                                            Government ID
                                                        </h3>
                                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                            {verification?.id_type}{" "}
                                                            added
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={
                                                            openVerificationModal
                                                        }
                                                        className="cursor-pointer self-start text-sm font-medium underline underline-offset-2 hover:text-yellow-600 dark:hover:text-yellow-400"
                                                    >
                                                        Update ID
                                                    </button>
                                                </div>
                                            )}

                                        {accountType !== "Admin" &&
                                            verificationStatus === "rejected" && (
                                                <div className="py-6">
                                                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                                                        <p className="font-semibold">
                                                            Your{" "}
                                                            {
                                                                verification?.id_type
                                                            }{" "}
                                                            was rejected
                                                        </p>
                                                        {verification &&
                                                            verification.rejection_reason && (
                                                                <p className="mt-1">
                                                                    {
                                                                        verification.rejection_reason
                                                                    }
                                                                </p>
                                                            )}
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={
                                                            openVerificationModal
                                                        }
                                                        className="mt-5 cursor-pointer rounded-full bg-gray-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                                    >
                                                        Upload a new ID
                                                    </button>
                                                </div>
                                            )}
                                    </div>
                                ) : (
                                    <div>
                                        <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            Your current account type is{" "}
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                {accountType}
                                            </span>
                                            .
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            {accountType === "Admin"
                                                ? "You can request to switch to Property seeker or Advertiser. Another admin must approve your request."
                                                : "Account type changes require admin approval. Your current account type stays the same until an admin approves your request."}
                                        </p>

                                        {accountRequest &&
                                            accountRequest.status ===
                                            "pending" && (
                                                <>
                                                    <div className="mt-6 flex items-start gap-3 rounded-2xl bg-gray-100 p-4 text-sm leading-6 dark:bg-gray-700">
                                                        <Clock
                                                            size={20}
                                                            className="mt-0.5 shrink-0"
                                                        />
                                                        <div>
                                                            <p className="font-semibold">
                                                                Switch to{" "}
                                                                {toAccountTypeLabel(
                                                                    accountRequest.target_account_type,
                                                                )}{" "}
                                                                requested
                                                            </p>
                                                            <p className="text-gray-600 dark:text-gray-300">
                                                                Your request was
                                                                sent on{" "}
                                                                {formatTimestamp(
                                                                    accountRequest.requested_at,
                                                                )}{" "}
                                                                and is waiting for
                                                                admin review.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={
                                                            cancelAccountTypeRequest
                                                        }
                                                        disabled={isSubmitting}
                                                        className="mt-3 cursor-pointer text-sm font-medium text-red-600 underline underline-offset-2 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
                                                    >
                                                        {isSubmitting
                                                            ? "Cancelling..."
                                                            : "Cancel request"}
                                                    </button>
                                                </>
                                            )}

                                        {accountRequest &&
                                            accountRequest.status ===
                                            "rejected" && (
                                                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                                                    <p className="font-semibold">
                                                        Your previous account
                                                        type request was
                                                        rejected
                                                    </p>
                                                    {accountRequest.rejection_reason && (
                                                        <p className="mt-1">
                                                            {
                                                                accountRequest.rejection_reason
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                        <div className="mt-4 divide-y divide-gray-200 dark:divide-gray-700">
                                            {accountOptions.map((option) => {
                                                const OptionIcon = option.icon;
                                                const isCurrent =
                                                    accountType === option.value;
                                                const isRequested =
                                                    accountRequest !== null &&
                                                    accountRequest.status ===
                                                    "pending" &&
                                                    accountRequest.target_account_type ===
                                                    toAccountTypeValue(
                                                        option.value,
                                                    );

                                                return (
                                                    <div
                                                        key={option.value}
                                                        className="py-7"
                                                    >
                                                        <div className="flex flex-wrap items-center gap-3">
                                                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900">
                                                                <OptionIcon size={22} />
                                                            </span>
                                                            <h3 className="text-xl font-bold tracking-tight">
                                                                {option.value}
                                                            </h3>
                                                            {isCurrent && (
                                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold dark:bg-gray-700">
                                                                    Current
                                                                </span>
                                                            )}
                                                        </div>

                                                        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                                            {option.description}
                                                        </p>

                                                        <ul
                                                            className="mt-3 space-y-2 text-sm"
                                                            style={{
                                                                listStyleType: "disc",
                                                                paddingLeft: 20,
                                                            }}
                                                        >
                                                            {option.features.map(
                                                                (feature) => (
                                                                    <li key={feature}>
                                                                        {feature}
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>

                                                        {!isCurrent && (
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    accountRequest?.status ===
                                                                    "pending" ||
                                                                    isSubmitting
                                                                }
                                                                onClick={() =>
                                                                    openAccountTypeModal(
                                                                        option.value,
                                                                    )
                                                                }
                                                                className="mt-5 cursor-pointer rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                                            >
                                                                {isRequested
                                                                    ? "Request pending"
                                                                    : `Switch to ${option.value}`}
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}

function PasswordInput({
                           value,
                           onChange,
                           visible,
                           onToggle,
                           placeholder,
                           ariaLabel,
                       }: {
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    onToggle: () => void;
    placeholder: string;
    ariaLabel: string;
}) {
    return (
        <div className="relative">
            <input
                type={visible ? "text" : "password"}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                autoComplete={
                    placeholder === "Current password"
                        ? "current-password"
                        : "new-password"
                }
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-12 text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />

            <button
                type="button"
                onClick={onToggle}
                aria-label={ariaLabel}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
            >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
        </div>
    );
}

function SecurityRow({
                         title,
                         value,
                         action,
                         onAction,
                     }: {
    title: string;
    value: string;
    action: string;
    onAction: () => void;
}) {
    return (
        <div className="flex min-h-[80px] justify-between gap-5 border-b border-gray-200 py-4 dark:border-gray-800">
            <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {value}
                </p>
            </div>

            <button
                type="button"
                onClick={onAction}
                className="cursor-pointer self-start text-sm font-medium underline underline-offset-2 hover:text-yellow-600 dark:hover:text-yellow-400"
            >
                {action}
            </button>
        </div>
    );
}

function PersonalInformationRow({
                                    title,
                                    value,
                                    action,
                                    onAction,
                                }: {
    title: string;
    value: string;
    action?: string;
    onAction?: () => void;
}) {
    return (
        <div className="flex min-h-[68px] items-start justify-between gap-5 border-b border-gray-200 py-3 dark:border-gray-800">
            <div className="min-w-0">
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-0.5 truncate text-sm text-gray-500 dark:text-gray-400">
                    {value}
                </p>
            </div>

            {action && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    className="shrink-0 cursor-pointer text-sm font-medium underline underline-offset-2 hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                    {action}
                </button>
            )}
        </div>
    );
}