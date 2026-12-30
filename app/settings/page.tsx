"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
    | "delete"
    | "verification"
    | "accountType"
    | null;

type ToastState = {
    type: ToastType;
    message: string;
} | null;

const idTypes = ["Driver’s license", "Passport", "Ghana Card", "Voter ID card"];

type VerificationStatus = "none" | "pending" | "verified" | "rejected";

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

type AccountType = "Property seeker" | "Advertiser";

// An account type change is not instant: it waits for an admin, or for this
// long at the most, before it takes effect.
const SWITCH_WAIT_MS = 48 * 60 * 60 * 1000;

type AccountSwitchRequest = {
    target: AccountType;
    requestedAt: number;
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

// Shows only part of the email / phone number on the page. The full value is
// shown when the user presses Edit.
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

export default function SettingsPage() {
    const router = useRouter();
    const [activeSetting, setActiveSetting] =
        useState("Personal information");
    const [showMobileDetails, setShowMobileDetails] = useState(false);
    const [modalType, setModalType] = useState<ModalType>(null);
    const [profilePicture, setProfilePicture] = useState<string | null>(null);

    const [legalName, setLegalName] = useState("Patrick Dwamena");
    const [draftLegalName, setDraftLegalName] = useState("Patrick Dwamena");

    const [email, setEmail] = useState("PD855000@GMAIL.COM");
    const [draftEmail, setDraftEmail] = useState("PD855000@GMAIL.COM");

    const [phone, setPhone] = useState("+233543877778");
    const [draftPhone, setDraftPhone] = useState("+233543877778");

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

    const [deleteConfirmText, setDeleteConfirmText] = useState("");

    const [verificationStatus, setVerificationStatus] =
        useState<VerificationStatus>("none");
    const [submittedIdType, setSubmittedIdType] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");

    const [accountType, setAccountType] =
        useState<AccountType>("Property seeker");
    const [pendingAccountType, setPendingAccountType] =
        useState<AccountType>("Advertiser");
    const [accountSwitchRequest, setAccountSwitchRequest] =
        useState<AccountSwitchRequest | null>(null);
    const [idStep, setIdStep] = useState<1 | 2>(1);
    const [idType, setIdType] = useState("");
    const [idPreview, setIdPreview] = useState<string | null>(null);

    const [toast, setToast] = useState<ToastState>(null);

    // If the admin has not answered, the switch happens by itself after 48 hours
    useEffect(() => {
        if (!accountSwitchRequest) return;

        const request = accountSwitchRequest;
        const timeLeft = request.requestedAt + SWITCH_WAIT_MS - Date.now();

        const timer = window.setTimeout(
            () => {
                setAccountType(request.target);
                setAccountSwitchRequest(null);
                setToast({
                    type: "success",
                    message: `Your account type was changed to ${request.target}.`,
                });
            },
            Math.max(timeLeft, 0),
        );

        return () => window.clearTimeout(timer);
    }, [accountSwitchRequest]);

    function handleProfilePictureChange(
        event: ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showError("Please choose a picture (JPG, PNG or similar).");
            return;
        }

        if (profilePicture) {
            URL.revokeObjectURL(profilePicture);
        }
        setProfilePicture(URL.createObjectURL(file));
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
        setDeleteConfirmText("");
        setIdStep(1);
        setIdType("");

        if (idPreview) {
            URL.revokeObjectURL(idPreview);
        }
        setIdPreview(null);
    }

    function openAccountTypeModal(target: AccountType) {
        setPendingAccountType(target);
        openModal("accountType");
    }

    function cancelSwitchRequest() {
        setAccountSwitchRequest(null);
        setToast({
            type: "success",
            message: "Your account type request was cancelled.",
        });
    }

    function openVerificationModal() {
        setIdStep(1);
        setIdType("");
        setIdPreview(null);
        openModal("verification");
    }

    function handleIdFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        // Only pictures are accepted (no PDF, DOCX or other files)
        if (!file.type.startsWith("image/")) {
            showError(
                "Only pictures are accepted. PDF, Word and other files are not allowed.",
            );
            return;
        }

        if (idPreview) {
            URL.revokeObjectURL(idPreview);
        }
        setIdPreview(URL.createObjectURL(file));
    }

    function openMobileSetting(setting: string) {
        setActiveSetting(setting);
        setShowMobileDetails(true);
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
        } else if (title === "Residential address") {
            openModal("address");
        } else if (title === "Birthday") {
            openModal("birthday");
        } else if (title === "Gender") {
            openModal("gender");
        }
    }

    function showError(message: string) {
        setToast({ type: "error", message });
    }

    function showSuccess(message: string) {
        closeModal();
        setToast({ type: "success", message });
    }

    function saveModal(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setToast(null);

        if (modalType === "name") {
            const value = draftLegalName.trim();

            if (!value) {
                showError("Please enter your legal name.");
                return;
            }

            setLegalName(value);
            showSuccess("Your legal name was updated successfully.");
            return;
        }

        if (modalType === "email") {
            const value = draftEmail.trim();
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(value)) {
                showError("Please enter a valid email address.");
                return;
            }

            setEmail(value);
            showSuccess("Your email address was updated successfully.");
            return;
        }

        if (modalType === "phone") {
            const value = draftPhone.trim();

            if (value.length < 7) {
                showError("Please enter a valid phone number.");
                return;
            }

            setPhone(value);
            showSuccess("Your phone number was updated successfully.");
            return;
        }

        if (modalType === "address") {
            if (!streetAddress.trim() || !city.trim()) {
                showError("Please enter your street address and city.");
                return;
            }

            showSuccess("Your residential address was updated successfully.");
            return;
        }

        if (modalType === "birthday") {
            if (!birthday) {
                showError("Please select your birthday.");
                return;
            }

            showSuccess("Your birthday was updated successfully.");
            return;
        }

        if (modalType === "gender") {
            if (!gender) {
                showError("Please select your gender.");
                return;
            }

            showSuccess("Your gender was updated successfully.");
            return;
        }

        if (modalType === "password") {
            if (!currentPassword || !newPassword || !confirmPassword) {
                showError("Please complete all password fields.");
                return;
            }

            if (newPassword.length < 6) {
                showError("Your new password must be at least 6 characters.");
                return;
            }

            if (newPassword !== confirmPassword) {
                showError("The new passwords do not match.");
                return;
            }

            showSuccess("Your password was updated successfully.");
            return;
        }

        if (modalType === "verification") {
            if (idStep === 1) {
                if (!idType) {
                    showError("Please select the type of ID you want to add.");
                    return;
                }

                setIdStep(2);
                return;
            }

            if (!idPreview) {
                showError("Please upload a picture of your ID.");
                return;
            }

            // Demo only: send the picture to your backend here. The status
            // stays "pending" until an admin approves or rejects it.
            setSubmittedIdType(idType);
            setVerificationStatus("pending");
            setRejectionReason("");
            showSuccess(
                "Your ID was submitted. It is now pending review by an admin.",
            );
            return;
        }

        if (modalType === "accountType") {
            setAccountSwitchRequest({
                target: pendingAccountType,
                requestedAt: Date.now(),
            });
            showSuccess(
                "Your request was sent. An admin will review it, and it takes effect within 48 hours.",
            );
            return;
        }

        if (modalType === "delete") {
            if (deleteConfirmText !== "DELETE") {
                showError("Please type DELETE to confirm.");
                return;
            }

            // Demo only: connect to your backend to really delete the account.
            showSuccess("Your account has been deleted.");
            window.setTimeout(() => router.push("/"), 1500);
        }
    }

    function getAddressValue() {
        return streetAddress || city
            ? [streetAddress, city].filter(Boolean).join(", ")
            : "Not provided";
    }

    function getBirthdayValue() {
        return birthday
            ? new Date(`${birthday}T00:00:00`).toLocaleDateString()
            : "Not provided";
    }

    function renderModalContent() {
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
                        The change is not instant. An admin has to approve your
                        request, or you can wait up to 48 hours for it to take
                        effect. Until then you keep your current account type.
                    </p>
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
                    <h2 className="text-xl font-bold">Upload your ID</h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Upload a clear picture of the ID you selected ({idType}).
                        Make sure all the details can be read.
                    </p>

                    <p className="mt-3 rounded-xl border border-gray-200 bg-gray-100 p-3 text-sm font-medium leading-6 text-gray-900 dark:border-gray-700 dark:bg-gray-700 dark:text-white">
                        We accept pictures only (for example JPG or PNG). Files
                        such as PDF or Word documents (DOCX) are not accepted.
                    </p>

                    <label
                        htmlFor="id-upload"
                        className="mt-5 flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-4 text-center text-sm hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-400"
                    >
                        {idPreview ? (
                            <img
                                src={idPreview}
                                alt="Your ID preview"
                                className="max-h-56 w-full rounded-lg object-contain"
                            />
                        ) : (
                            <>
                                <Upload size={28} />
                                <span className="font-semibold">
                                    Click to upload a picture
                                </span>
                            </>
                        )}

                        <input
                            id="id-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleIdFileChange}
                            className="hidden"
                        />
                    </label>

                    {idPreview && (
                        <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
                            Click the picture to choose a different one.
                        </p>
                    )}
                </>
            );
        }

        if (modalType === "delete") {
            return (
                <>
                    <h2 className="text-xl font-bold">Delete my account</h2>

                    <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                        This action is permanent and cannot be undone. Your
                        account and all your data will be deleted for good.
                    </p>

                    <label
                        htmlFor="delete-confirm"
                        className="mt-5 block text-sm font-semibold"
                    >
                        Type <span className="font-bold">DELETE</span> to
                        confirm
                    </label>
                    <input
                        id="delete-confirm"
                        value={deleteConfirmText}
                        onChange={(event) =>
                            setDeleteConfirmText(event.target.value)
                        }
                        autoFocus
                        autoComplete="off"
                        placeholder="DELETE"
                        className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-600 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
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
                        <select className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
                            <option>Ghana</option>
                            <option>Nigeria</option>
                            <option>United Kingdom</option>
                            <option>United States</option>
                        </select>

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
                            onChange={(event) => setCity(event.target.value)}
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
                        onChange={(event) => setGender(event.target.value)}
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

    return (
        <main className="min-h-screen bg-white px-4 text-gray-900 dark:bg-gray-950 dark:text-gray-100 sm:px-6 lg:px-12">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {modalType && (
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
                                {modalType === "verification" && idStep === 2 ? (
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

                                {modalType === "verification" ? (
                                    <button
                                        type="submit"
                                        disabled={
                                            idStep === 1 ? !idType : !idPreview
                                        }
                                        className="cursor-pointer rounded-xl border border-gray-900 bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                    >
                                        {idStep === 1 ? "Next" : "Submit"}
                                    </button>
                                ) : modalType === "delete" ? (
                                    <button
                                        type="submit"
                                        disabled={
                                            deleteConfirmText !== "DELETE"
                                        }
                                        className="cursor-pointer rounded-xl border border-red-600 bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-red-600"
                                    >
                                        Delete account
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        className="cursor-pointer rounded-xl border border-gray-900 bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-700 dark:border-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                    >
                                        {modalType === "accountType"
                                            ? "Send request"
                                            : "Save"}
                                    </button>
                                )}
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

            <div className="mx-auto flex max-w-7xl">
                <aside className="sticky top-20 hidden w-[390px] shrink-0 self-start border-r border-gray-200 py-6 pl-5 pr-10 dark:border-gray-800 md:block">
                    <h1 className="mb-6 text-2xl font-bold">
                        Account settings
                    </h1>

                    <nav className="space-y-3">
                        {settingsItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeSetting === item.label;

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
                                    <span className="flex-1">{item.label}</span>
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

                            {activeSetting === "Personal information" ? (
                                <div>
                                    <div className="flex flex-col items-center border-b border-gray-200 py-8 dark:border-gray-800">
                                        <label
                                            htmlFor="profile-picture"
                                            aria-label="Upload profile picture"
                                            className="group relative cursor-pointer bg-gray-200 dark:bg-gray-700"
                                            style={{
                                                display: "block",
                                                width: 144,
                                                height: 144,
                                                minWidth: 144,
                                                minHeight: 144,
                                                flexShrink: 0,
                                                borderRadius: "50%",
                                                overflow: "hidden",
                                            }}
                                        >
                                            {profilePicture ? (
                                                <img
                                                    src={profilePicture}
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
                                                        objectPosition: "center",
                                                    }}
                                                />
                                            ) : (
                                                <span className="flex h-full w-full items-center justify-center">
                                                    <UserRound
                                                        size={64}
                                                        strokeWidth={1.5}
                                                        className="text-gray-500"
                                                    />
                                                </span>
                                            )}

                                            {/* Computer: camera icon appears on hover */}
                                            <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100 md:flex">
                                                <Camera size={30} />
                                            </span>

                                            <input
                                                id="profile-picture"
                                                type="file"
                                                accept="image/*"
                                                onChange={
                                                    handleProfilePictureChange
                                                }
                                                className="hidden"
                                            />
                                        </label>

                                        <label
                                            htmlFor="profile-picture"
                                            className="mt-3 cursor-pointer text-sm font-medium underline underline-offset-2 hover:text-yellow-600 dark:hover:text-yellow-400"
                                        >
                                            {profilePicture
                                                ? "Change picture"
                                                : "Upload picture"}
                                        </label>
                                    </div>

                                    <PersonalInformationRow
                                        title="Legal name"
                                        value={legalName}
                                        action="Edit"
                                        onAction={() =>
                                            openEditModal("Legal name")
                                        }
                                    />

                                    <PersonalInformationRow
                                        title="Email address"
                                        value={maskEmail(email)}
                                    />

                                    <PersonalInformationRow
                                        title="Phone number"
                                        value={maskPhone(phone)}
                                    />

                                    <PersonalInformationRow
                                        title="Residential address"
                                        value={getAddressValue()}
                                        action={
                                            streetAddress ? "Edit" : "Add"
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
                                        action={birthday ? "Edit" : "Add"}
                                        onAction={() =>
                                            openEditModal("Birthday")
                                        }
                                    />

                                    <PersonalInformationRow
                                        title="Gender"
                                        value={gender || "Not provided"}
                                        action={gender ? "Edit" : "Add"}
                                        onAction={() =>
                                            openEditModal("Gender")
                                        }
                                    />
                                </div>
                            ) : activeSetting === "Login & security" ? (
                                <div>
                                    <SecurityRow
                                        title="Email address"
                                        value={maskEmail(email)}
                                        action="Edit"
                                        onAction={() =>
                                            openEditModal("Email address")
                                        }
                                    />

                                    <SecurityRow
                                        title="Phone number"
                                        value={maskPhone(phone)}
                                        action="Edit"
                                        onAction={() =>
                                            openEditModal("Phone number")
                                        }
                                    />

                                    <SecurityRow
                                        title="Password"
                                        value="Change your account password"
                                        action="Change"
                                        onAction={() => openModal("password")}
                                    />

                                    <SecurityRow
                                        title="Delete my account"
                                        value="Permanently delete your account and all your data"
                                        action="Delete"
                                        onAction={() => openModal("delete")}
                                    />
                                </div>
                            ) : activeSetting === "Identity verification" ? (
                                <div>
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

                                    {verificationStatus === "none" && (
                                        <div className="py-6">
                                            <h3 className="text-lg font-semibold">
                                                Let’s add your government ID
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                We’ll need you to add an
                                                official government ID. This
                                                step helps make sure you’re
                                                really you.
                                            </p>
                                            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                You can add a driver’s
                                                license, passport, Ghana Card
                                                or voter ID card.
                                            </p>

                                            <button
                                                type="button"
                                                onClick={openVerificationModal}
                                                className="mt-5 cursor-pointer rounded-full bg-gray-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                                            >
                                                Start
                                            </button>
                                        </div>
                                    )}

                                    {verificationStatus === "pending" && (
                                        <div className="py-6">
                                            <h3 className="font-semibold">
                                                Government ID
                                            </h3>
                                            <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                Your {submittedIdType} was
                                                submitted. An admin is
                                                reviewing it, and this page
                                                will show the result once the
                                                review is done.
                                            </p>

                                        </div>
                                    )}

                                    {verificationStatus === "verified" && (
                                        <div className="flex min-h-[80px] items-start justify-between gap-5 border-b border-gray-200 py-4 dark:border-gray-800">
                                            <div>
                                                <h3 className="font-semibold">
                                                    Government ID
                                                </h3>
                                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                    {submittedIdType} added
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={openVerificationModal}
                                                className="cursor-pointer self-start text-sm font-medium underline underline-offset-2 hover:text-yellow-600 dark:hover:text-yellow-400"
                                            >
                                                Change ID
                                            </button>
                                        </div>
                                    )}

                                    {verificationStatus === "rejected" && (
                                        <div className="py-6">
                                            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                                                <p className="font-semibold">
                                                    Your {submittedIdType} was
                                                    rejected
                                                </p>
                                                {rejectionReason && (
                                                    <p className="mt-1">
                                                        {rejectionReason}
                                                    </p>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={openVerificationModal}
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
                                        Choose how you use StayFinder. A change
                                        has to be approved by an admin, or
                                        takes effect after 48 hours.
                                    </p>

                                    {accountSwitchRequest && (
                                        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-gray-100 p-4 text-sm leading-6 dark:bg-gray-700">
                                            <Clock
                                                size={20}
                                                className="mt-0.5 shrink-0"
                                            />
                                            <div>
                                                <p className="font-semibold">
                                                    Switch to{" "}
                                                    {accountSwitchRequest.target}{" "}
                                                    requested
                                                </p>
                                                <p className="text-gray-600 dark:text-gray-300">
                                                    Your account will switch by{" "}
                                                    {new Date(
                                                        accountSwitchRequest.requestedAt +
                                                        SWITCH_WAIT_MS,
                                                    ).toLocaleString("en-GB", {
                                                        dateStyle: "medium",
                                                        timeStyle: "short",
                                                    })}
                                                    , or sooner if an admin
                                                    reviews it. Until then you
                                                    keep your {accountType}{" "}
                                                    account.
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={cancelSwitchRequest}
                                                    className="mt-2 cursor-pointer font-medium underline underline-offset-2"
                                                >
                                                    Cancel request
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-4 divide-y divide-gray-200 dark:divide-gray-700">
                                        {accountOptions.map((option) => {
                                            const isCurrent =
                                                accountType === option.value;
                                            const isRequested =
                                                accountSwitchRequest?.target ===
                                                option.value;

                                            return (
                                                <div
                                                    key={option.value}
                                                    className="py-7"
                                                >
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900">
                                                            <option.icon size={22} />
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
                                                                accountSwitchRequest !==
                                                                null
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