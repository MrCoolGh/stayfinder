"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    ChevronDown,
    CircleHelp,
    House,
    Mail,
    MessageSquare,
    Search,
    ShieldCheck,
} from "lucide-react";
import ThemeToggle from "../components/theme-toggle";

const helpTopics = [
    "All topics",
    "Getting started",
    "Listings",
    "Tours",
    "Account & safety",
] as const;

type HelpTopic = (typeof helpTopics)[number];
type FAQTopic = Exclude<HelpTopic, "All topics">;

type FAQ = {
    id: string;
    question: string;
    answer: string;
    topic: FAQTopic;
};

const faqs: FAQ[] = [
    {
        id: "what-can-i-find",
        question: "What kinds of accommodation can I find on StayFinder?",
        answer: "StayFinder focuses on hostels and houses in Ghana. You can browse listings, compare details, and contact advertisers about a property that interests you.",
        topic: "Getting started",
    },
    {
        id: "how-to-search",
        question: "How do I find a hostel or house?",
        answer: "Browse the property listings and use search and available filters to narrow your options. Check each listing’s location, price, facilities, photos, and availability before contacting the advertiser.",
        topic: "Getting started",
    },
    {
        id: "advertiser-verification",
        question: "Why do advertisers need to be verified?",
        answer: "Advertiser verification is intended to help build trust on the platform. An advertiser must be verified before their property listing is visible to users.",
        topic: "Listings",
    },
    {
        id: "listing-not-visible",
        question: "Why can’t I see a property listing yet?",
        answer: "A listing will not appear to users until its advertiser has completed verification. If you are an advertiser, check your account or contact support for help with the verification process.",
        topic: "Listings",
    },
    {
        id: "book-a-tour",
        question: "How can I arrange a tour of a property?",
        answer: "Contact the advertiser from the property listing to request a tour. You can arrange an online tour or an in-person visit with the advertiser, then coordinate a suitable time directly.",
        topic: "Tours",
    },
    {
        id: "tour-vs-reservation",
        question: "Does booking a tour reserve the property for me?",
        answer: "No. A tour is an opportunity to view a property, either online or in person. It does not reserve the accommodation. Discuss availability and any next steps directly with the advertiser.",
        topic: "Tours",
    },
    {
        id: "tour-fee",
        question: "Can an advertiser charge a fee for a tour?",
        answer: "Ask the advertiser whether a tour fee applies and confirm the amount before agreeing to a tour. Make sure you understand any terms before proceeding.",
        topic: "Tours",
    },
    {
        id: "report-listing",
        question: "What should I do if a listing seems misleading?",
        answer: "Contact StayFinder support and include the property details and what concerned you. Do not send money or sensitive personal information if you are unsure about a listing or advertiser.",
        topic: "Account & safety",
    },
    {
        id: "contact-support",
        question: "How do I contact StayFinder for help?",
        answer: "You can email the support team at support@stayfinder.com. Include enough detail about your question or the property so the team can understand how to help.",
        topic: "Account & safety",
    },
];

const topicDescriptions: Record<FAQTopic, string> = {
    "Getting started": "Learn your way around StayFinder.",
    Listings: "Find out how listings and verification work.",
    Tours: "Get help arranging property tours.",
    "Account & safety": "Stay informed and get support.",
};

export default function HelpPage() {
    const [activeTopic, setActiveTopic] =
        useState<HelpTopic>("All topics");
    const [searchQuery, setSearchQuery] = useState("");
    const [openQuestion, setOpenQuestion] = useState<string | null>(null);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const visibleFAQs = faqs.filter((faq) => {
        const matchesTopic =
            activeTopic === "All topics" || faq.topic === activeTopic;
        const matchesSearch =
            !normalizedQuery ||
            faq.question.toLowerCase().includes(normalizedQuery) ||
            faq.answer.toLowerCase().includes(normalizedQuery) ||
            faq.topic.toLowerCase().includes(normalizedQuery);

        return matchesTopic && matchesSearch;
    });

    return (
        <main className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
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

            <section className="bg-gradient-to-b from-yellow-50 to-white px-5 py-12 dark:from-yellow-400/5 dark:to-gray-950 sm:py-16">
                <div className="mx-auto max-w-3xl text-center">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-400">
                        <CircleHelp size={29} />
                    </div>

                    <p className="text-sm font-semibold uppercase tracking-wider text-yellow-700 dark:text-yellow-400">
                        StayFinder support
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                        How can we help?
                    </h1>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-400 sm:text-base">
                        Find answers about exploring hostels and houses,
                        advertiser verification, and arranging a property tour.
                    </p>

                    <label className="mx-auto mt-7 flex max-w-xl items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 shadow-sm transition focus-within:border-yellow-500 focus-within:ring-4 focus-within:ring-yellow-500/10 dark:border-gray-700 dark:bg-gray-900">
                        <Search
                            size={20}
                            className="shrink-0 text-gray-400"
                        />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="Search for an answer..."
                            aria-label="Search help articles"
                            className="h-14 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                        />
                        <span className="hidden text-xs text-gray-400 sm:inline">
                            Search
                        </span>
                    </label>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 md:px-6">
                <div className="mb-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden">
                    {helpTopics.map((topic) => {
                        const isActive = activeTopic === topic;

                        return (
                            <button
                                key={topic}
                                type="button"
                                onClick={() => setActiveTopic(topic)}
                                aria-pressed={isActive}
                                className={`shrink-0 cursor-pointer rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                                    isActive
                                        ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                                        : "border-gray-200 bg-white hover:border-gray-400 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-500"
                                }`}
                            >
                                {topic}
                            </button>
                        );
                    })}
                </div>

                <div className="grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-12">
                    <aside className="hidden lg:block">
                        <div className="sticky top-24">
                            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Help topics
                            </h2>

                            <nav
                                aria-label="Help topics"
                                className="space-y-1"
                            >
                                {helpTopics.map((topic) => {
                                    const isActive = activeTopic === topic;

                                    return (
                                        <button
                                            key={topic}
                                            type="button"
                                            onClick={() =>
                                                setActiveTopic(topic)
                                            }
                                            aria-pressed={isActive}
                                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                                                isActive
                                                    ? "bg-yellow-50 text-gray-900 dark:bg-yellow-400/10 dark:text-white"
                                                    : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-900"
                                            }`}
                                        >
                                            <span>{topic}</span>
                                            {isActive && (
                                                <ArrowRight
                                                    size={16}
                                                    className="text-yellow-600 dark:text-yellow-400"
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </nav>

                            <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-900">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-yellow-600 dark:bg-gray-800 dark:text-yellow-400">
                                    <MessageSquare size={20} />
                                </div>
                                <h3 className="mt-4 font-bold">
                                    Still need help?
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                    Send us a message and our support team will
                                    help you find an answer.
                                </p>
                                <Link
                                    href="/feedback"
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-yellow-700 hover:underline dark:text-yellow-400"
                                >
                                    Contact support
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </aside>

                    <div className="min-w-0">
                        {activeTopic === "All topics" &&
                            !normalizedQuery && (
                                <div className="mb-8 grid gap-3 sm:grid-cols-2">
                                    {helpTopics
                                        .filter(
                                            (
                                                topic,
                                            ): topic is FAQTopic =>
                                                topic !== "All topics",
                                        )
                                        .map((topic) => {
                                            const icon =
                                                topic === "Tours" ? (
                                                    <CalendarDays size={20} />
                                                ) : topic === "Listings" ? (
                                                    <ShieldCheck size={20} />
                                                ) : topic ===
                                                "Account & safety" ? (
                                                    <ShieldCheck size={20} />
                                                ) : (
                                                    <House size={20} />
                                                );

                                            return (
                                                <button
                                                    key={topic}
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveTopic(topic)
                                                    }
                                                    className="flex cursor-pointer items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-yellow-400 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-yellow-500"
                                                >
                                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-400">
                                                        {icon}
                                                    </span>
                                                    <span>
                                                        <span className="block font-semibold">
                                                            {topic}
                                                        </span>
                                                        <span className="mt-1 block text-sm leading-5 text-gray-500 dark:text-gray-400">
                                                            {
                                                                topicDescriptions[
                                                                    topic
                                                                    ]
                                                            }
                                                        </span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                </div>
                            )}

                        <div className="mb-5">
                            <h2 className="text-xl font-bold sm:text-2xl">
                                {normalizedQuery
                                    ? "Search results"
                                    : activeTopic === "All topics"
                                        ? "Frequently asked questions"
                                        : activeTopic}
                            </h2>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {visibleFAQs.length}{" "}
                                {visibleFAQs.length === 1
                                    ? "answer"
                                    : "answers"}
                                {normalizedQuery
                                    ? ` for “${searchQuery.trim()}”`
                                    : ""}
                            </p>
                        </div>

                        {visibleFAQs.length > 0 ? (
                            <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white px-5 dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900 sm:px-6">
                                {visibleFAQs.map((faq) => {
                                    const isOpen =
                                        openQuestion === faq.id;
                                    const answerId = `answer-${faq.id}`;

                                    return (
                                        <article
                                            key={faq.id}
                                            className="py-1"
                                        >
                                            <h3>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setOpenQuestion(
                                                            isOpen
                                                                ? null
                                                                : faq.id,
                                                        )
                                                    }
                                                    aria-expanded={isOpen}
                                                    aria-controls={answerId}
                                                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                                                >
                                                    <span className="font-semibold leading-6">
                                                        {faq.question}
                                                    </span>
                                                    <ChevronDown
                                                        size={19}
                                                        className={`shrink-0 text-gray-400 transition-transform ${
                                                            isOpen
                                                                ? "rotate-180"
                                                                : ""
                                                        }`}
                                                    />
                                                </button>
                                            </h3>

                                            {isOpen && (
                                                <div
                                                    id={answerId}
                                                    className="pb-5 pr-8 text-sm leading-6 text-gray-600 dark:text-gray-400"
                                                >
                                                    <p>{faq.answer}</p>
                                                    <span className="mt-3 inline-block rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                        {faq.topic}
                                                    </span>
                                                </div>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-14 text-center dark:border-gray-700">
                                <Search
                                    size={26}
                                    className="mx-auto text-gray-400"
                                />
                                <h3 className="mt-4 font-bold">
                                    No answers found
                                </h3>
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Try another search or choose a different
                                    topic.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setActiveTopic("All topics");
                                    }}
                                    className="mt-4 cursor-pointer text-sm font-semibold text-yellow-700 hover:underline dark:text-yellow-400"
                                >
                                    Clear search and filters
                                </button>
                            </div>
                        )}

                        <div className="mt-8 flex flex-col gap-5 rounded-2xl bg-gray-900 p-6 text-white dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                            <div>
                                <h2 className="text-lg font-bold">
                                    Didn’t find what you’re looking for?
                                </h2>
                                <p className="mt-1 text-sm text-gray-300">
                                    We’re happy to help with your question.
                                </p>
                            </div>
                            <a
                                href="mailto:support@stayfinder.com"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-300"
                            >
                                <Mail size={17} />
                                Email support
                            </a>
                        </div>
                    </div>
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