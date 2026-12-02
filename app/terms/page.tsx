"use client";

import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    CircleAlert,
    FileCheck2,
    House,
    Mail,
    ShieldCheck,
    Users,
} from "lucide-react";
import ThemeToggle from "../components/theme-toggle";

const sections = [
    { id: "agreement", label: "Using StayFinder" },
    { id: "accounts", label: "Accounts and eligibility" },
    { id: "listings", label: "Listings and verification" },
    { id: "tours", label: "Property tours" },
    { id: "content", label: "Reviews and user content" },
    { id: "safety", label: "Safety and prohibited use" },
    { id: "availability", label: "Service availability" },
    { id: "changes", label: "Changes to these terms" },
    { id: "contact", label: "Contact us" },
];

export default function TermsPage() {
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

            <section className="border-b border-gray-200 bg-gradient-to-br from-yellow-50 via-white to-white dark:border-gray-800 dark:from-yellow-400/5 dark:via-gray-950 dark:to-gray-950">
                <div className="mx-auto max-w-7xl px-5 py-12 md:px-6 md:py-16">
                    <div className="flex max-w-3xl items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-400">
                            <FileCheck2 size={25} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-wider text-yellow-700 dark:text-yellow-400">
                                Clear expectations
                            </p>
                            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                Terms of service
                            </h1>
                            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400 sm:text-base">
                                These terms explain the basic rules for using
                                StayFinder to discover hostels and houses and
                                connect with property advertisers.
                            </p>
                            <p className="mt-4 text-xs text-gray-500 dark:text-gray-500">
                                Last updated: December 2, 2026
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16 lg:py-14">
                <aside className="lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            On this page
                        </h2>
                        <nav
                            aria-label="Terms of service sections"
                            className="mt-4 space-y-1"
                        >
                            {sections.map((section) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="block rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                                >
                                    {section.label}
                                </a>
                            ))}
                        </nav>
                    </div>

                    <div className="mt-4 rounded-2xl border border-yellow-200 bg-yellow-50 p-5 dark:border-yellow-900/70 dark:bg-yellow-400/5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-yellow-700 dark:bg-gray-900 dark:text-yellow-400">
                            <CircleAlert size={20} />
                        </div>
                        <h2 className="mt-4 font-bold">Please note</h2>
                        <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                            StayFinder helps people discover listings and
                            arrange tours. A tour request is not a booking or
                            reservation.
                        </p>
                    </div>
                </aside>

                <article className="min-w-0">
                    <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                        <p className="text-sm leading-7 text-gray-600 dark:text-gray-400">
                            By accessing or using StayFinder, you agree to these
                            terms. If you do not agree, please do not use the
                            service. These terms are a general description of
                            platform use and should be reviewed and adapted to
                            your final business and legal requirements before
                            publication.
                        </p>
                    </div>

                    <div className="space-y-10">
                        <section
                            id="agreement"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <FileCheck2
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Using StayFinder
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                StayFinder is an accommodation discovery
                                platform focused on hostels and houses. It
                                provides property information and tools that
                                help accommodation seekers connect with
                                advertisers and arrange online or in-person
                                property tours.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                StayFinder is not itself the owner, landlord,
                                agent, or manager of every listed property.
                                Unless explicitly stated, listing information is
                                supplied by advertisers. Users should check
                                important details directly with the advertiser.
                            </p>
                        </section>

                        <section
                            id="accounts"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <Users
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Accounts and eligibility
                                </h2>
                            </div>
                            <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        Provide information that is accurate
                                        and keep your account details up to
                                        date.
                                    </span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        Keep your sign-in details secure and
                                        tell us if you believe someone else has
                                        accessed your account.
                                    </span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        Use the service only where you are
                                        legally able to do so and follow
                                        applicable laws.
                                    </span>
                                </li>
                            </ul>
                        </section>

                        <section
                            id="listings"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <ShieldCheck
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Listings and advertiser verification
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Only hostels and houses are within the current
                                listing scope. Advertisers must complete the
                                required verification before their listings can
                                be visible to users. StayFinder may request
                                information to review an advertiser or listing
                                and may delay, reject, hide, or remove content
                                that does not meet platform requirements.
                            </p>
                            <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm leading-6 text-yellow-950 dark:border-yellow-900/70 dark:bg-yellow-400/5 dark:text-yellow-100">
                                Verification is a platform review step. It
                                should not be understood as a guarantee of a
                                property&apos;s condition, ownership, legal
                                status, safety, availability, or advertiser
                                conduct.
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Advertisers are responsible for ensuring that
                                their listing details, prices, images,
                                availability, and statements are accurate and
                                that they have the right to publish the
                                information they submit.
                            </p>
                        </section>

                        <section
                            id="tours"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <CalendarDays
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Property tours
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Users may contact an advertiser to request an
                                online or in-person tour. The user and
                                advertiser are responsible for agreeing on the
                                tour format, time, location, and any relevant
                                conditions.
                            </p>
                            <div className="mt-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                                <h3 className="font-semibold">
                                    A tour is not a reservation
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                    Requesting, arranging, or attending a tour
                                    does not reserve a property or guarantee
                                    that it will remain available. Confirm
                                    availability and any next steps directly
                                    with the advertiser.
                                </p>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Ask the advertiser about any tour fee before
                                agreeing to a tour. Do not send money unless you
                                understand what it is for and have independently
                                considered whether the request is legitimate.
                            </p>
                        </section>

                        <section
                            id="content"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <h2 className="text-xl font-bold">
                                Reviews and user content
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                You are responsible for content you submit,
                                including reviews, ratings, reports, listing
                                descriptions, and images. Do not submit content
                                that is unlawful, misleading, abusive, invasive
                                of someone&apos;s privacy, or that you do not
                                have permission to share.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                By submitting content, you allow StayFinder to
                                display and use it as needed to operate and
                                improve the service. You retain responsibility
                                for the content and should avoid including
                                sensitive personal information in public
                                fields.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                StayFinder may review reports and moderate
                                content. Submitting a report does not guarantee
                                that a particular action will be taken.
                            </p>
                        </section>

                        <section
                            id="safety"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <h2 className="text-xl font-bold">
                                Safety and prohibited use
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Do not use StayFinder to misrepresent a
                                property, impersonate another person, harass
                                users, publish content without permission, or
                                interfere with the security or operation of the
                                service.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Use reasonable care when communicating with
                                advertisers or arranging an in-person tour.
                                Verify important details independently, meet in
                                a safe setting, and do not share passwords or
                                sensitive financial information through the
                                platform.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                We may restrict or suspend access to accounts
                                or content when we reasonably believe these
                                terms have been violated or the service is
                                being misused.
                            </p>
                        </section>

                        <section
                            id="availability"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <h2 className="text-xl font-bold">
                                Service availability
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                We aim to keep StayFinder useful and available,
                                but the service and its features may change or
                                be unavailable at times. We may update, pause,
                                or discontinue parts of the service as it
                                develops.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Property details and availability can change.
                                StayFinder does not guarantee that any listing
                                is current, complete, or suitable for a
                                particular user. Confirm details with the
                                advertiser before making decisions.
                            </p>
                        </section>

                        <section
                            id="changes"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <FileCheck2
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Changes to these terms
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                These terms may be updated as StayFinder
                                develops. We will update the date at the top of
                                this page when changes are made. Continued use
                                of the service after updated terms are published
                                means you accept the revised terms, to the
                                extent permitted by applicable law.
                            </p>
                        </section>

                        <section id="contact" className="scroll-mt-28">
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
                                <h2 className="text-xl font-bold">
                                    Contact us about these terms
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                    If you have a question about these terms or
                                    how StayFinder works, contact our support
                                    team.
                                </p>
                                <a
                                    href="mailto:support@stayfinder.com"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 dark:bg-yellow-400 dark:text-gray-950 dark:hover:bg-yellow-300"
                                >
                                    <Mail size={17} />
                                    support@stayfinder.com
                                </a>
                            </div>
                        </section>
                    </div>
                </article>
            </div>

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