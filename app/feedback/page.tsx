"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    CheckCircle2,
    House,
    Mail,
    MessageSquareText,
    Send,
    Star,
} from "lucide-react";
import ThemeToggle from "../components/theme-toggle";

const feedbackTypes = [
    "Website experience",
    "Finding a property",
    "Account or sign-in",
    "Something else",
] as const;

export default function FeedbackPage() {
    const [rating, setRating] = useState(0);
    const [isReadyToSend, setIsReadyToSend] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const type = String(formData.get("type") ?? "");
        const message = String(formData.get("message") ?? "").trim();

        const subject = encodeURIComponent(`StayFinder feedback: ${type}`);
        const body = encodeURIComponent(
            [
                `Feedback type: ${type}`,
                `Rating: ${rating} out of 5`,
                `Name: ${name || "Not provided"}`,
                `Email: ${email || "Not provided"}`,
                "",
                "Feedback:",
                message,
            ].join("\n"),
        );

        setIsReadyToSend(true);
        window.location.href = `mailto:support@stayfinder.com?subject=${subject}&body=${body}`;
    }

    return (
        <main className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <ThemeToggle />

            <header className="sticky top-0 z-40 bg-white backdrop-blur dark:bg-gray-950">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-24 md:px-6">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-2xl font-bold"
                    >
                        <House size={30} className="text-yellow-500" />
                        StayFinder
                    </Link>

                    <Link
                        href="/"
                        aria-label="Return to home"
                        className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <ArrowLeft size={22} />
                    </Link>
                </div>
            </header>

            <section className="px-4 py-10 sm:py-14">
                <div className="mx-auto max-w-3xl">
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-400">
                            <MessageSquareText size={27} />
                        </div>

                        <p className="text-sm font-semibold uppercase tracking-wider text-yellow-700 dark:text-yellow-400">
                            We value your opinion
                        </p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                            Help us make StayFinder better
                        </h1>

                        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-400 sm:text-base">
                            Tell us what is working well or what we could
                            improve. Your feedback helps us make finding a
                            place to stay easier for everyone.
                        </p>
                    </div>

                    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="border-b border-gray-100 bg-gradient-to-r from-yellow-50 to-white px-6 py-5 dark:border-gray-800 dark:from-yellow-400/5 dark:to-gray-900 sm:px-8">
                            <h2 className="text-lg font-bold">
                                Send us your feedback
                            </h2>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Fields marked with * are required.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 p-6 sm:p-8"
                        >
                            <fieldset>
                                <legend className="text-sm font-semibold">
                                    How was your experience? *
                                </legend>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    Choose a rating from 1 to 5 stars.
                                </p>

                                <div className="mt-3 flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setRating(value)}
                                            aria-label={`${value} ${
                                                value === 1 ? "star" : "stars"
                                            }`}
                                            aria-pressed={rating === value}
                                            className="rounded-lg p-1 text-yellow-500 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                                        >
                                            <Star
                                                size={30}
                                                fill={
                                                    value <= rating
                                                        ? "currentColor"
                                                        : "none"
                                                }
                                            />
                                        </button>
                                    ))}
                                    <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                                        {rating > 0
                                            ? `${rating} out of 5`
                                            : "Select a rating"}
                                    </span>
                                </div>

                                <input
                                    tabIndex={-1}
                                    aria-hidden="true"
                                    required
                                    value={rating || ""}
                                    onChange={() => undefined}
                                    className="pointer-events-none absolute h-px w-px opacity-0"
                                />
                            </fieldset>

                            <div>
                                <label
                                    htmlFor="feedback-type"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    What is your feedback about? *
                                </label>
                                <select
                                    id="feedback-type"
                                    name="type"
                                    required
                                    defaultValue=""
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                >
                                    <option value="" disabled>
                                        Select a topic
                                    </option>
                                    {feedbackTypes.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="feedback-message"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Tell us more *
                                </label>
                                <textarea
                                    id="feedback-message"
                                    name="message"
                                    required
                                    minLength={10}
                                    maxLength={2000}
                                    rows={6}
                                    placeholder="Share your thoughts, suggestions, or let us know if something did not work as expected..."
                                    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm leading-6 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                                />
                                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    Please enter at least 10 characters.
                                </p>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="feedback-name"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Your name{" "}
                                        <span className="font-normal text-gray-500">
                                            (optional)
                                        </span>
                                    </label>
                                    <input
                                        id="feedback-name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        maxLength={100}
                                        placeholder="How should we address you?"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="feedback-email"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Email address{" "}
                                        <span className="font-normal text-gray-500">
                                            (optional)
                                        </span>
                                    </label>
                                    <input
                                        id="feedback-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        maxLength={254}
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-5 dark:border-gray-800">
                                <button
                                    type="submit"
                                    disabled={rating === 0}
                                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-yellow-400 dark:text-gray-950 dark:hover:bg-yellow-300 sm:w-auto"
                                >
                                    <Send size={17} />
                                    Send feedback
                                </button>

                                <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                                    <Mail
                                        size={15}
                                        className="mt-0.5 shrink-0"
                                    />
                                    Submitting opens your email app with your
                                    feedback addressed to our support team.
                                </p>

                                {isReadyToSend && (
                                    <div
                                        role="status"
                                        className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300"
                                    >
                                        <CheckCircle2
                                            size={18}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <span>
                                            Your feedback is ready in your
                                            email app. If it did not open, email
                                            us at{" "}
                                            <a
                                                href="mailto:support@stayfinder.com"
                                                className="font-semibold underline"
                                            >
                                                support@stayfinder.com
                                            </a>
                                            .
                                        </span>
                                    </div>
                                )}
                            </div>
                        </form>
                    </div>

                    <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
                        Need help with something urgent?{" "}
                        <Link
                            href="/help"
                            className="font-semibold text-yellow-700 hover:underline dark:text-yellow-400"
                        >
                            Visit our Help Center
                        </Link>
                    </p>
                </div>
            </section>

            <footer className="border-t border-gray-200 bg-white text-gray-900 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100">
                <div className="mx-auto max-w-7xl px-5 md:px-6">
                    <div className="pb-4 pt-5">
                        <div className="flex flex-col items-center gap-2 text-center text-xs text-gray-500 dark:text-gray-400 sm:flex-row sm:justify-between sm:gap-4 sm:text-sm">
                            <p className="text-xs font-medium sm:text-sm">
                                © 2026 StayFinder. All rights reserved.
                            </p>
                            <div className="flex justify-center gap-4 text-xs font-medium sm:gap-6 sm:text-sm">
                                <Link
                                    href="/terms"
                                    className="hover:text-yellow-500"
                                >
                                    Terms
                                </Link>
                                <Link
                                    href="/privacy"
                                    className="hover:text-yellow-500"
                                >
                                    Privacy
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </main>
    );
}