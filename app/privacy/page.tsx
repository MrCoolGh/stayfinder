"use client";

import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Database,
    Eye,
    FileText,
    House,
    LockKeyhole,
    Mail,
    ShieldCheck,
    UserRound,
} from "lucide-react";
import ThemeToggle from "../components/theme-toggle";

const sections = [
    { id: "information", label: "Information we collect" },
    { id: "use", label: "How we use information" },
    { id: "sharing", label: "When information is shared" },
    { id: "storage", label: "Storage and security" },
    { id: "choices", label: "Your choices" },
    { id: "children", label: "Children's privacy" },
    { id: "changes", label: "Policy changes" },
    { id: "contact", label: "Contact us" },
];

export default function PrivacyPage() {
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
                            <ShieldCheck size={25} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-wider text-yellow-700 dark:text-yellow-400">
                                Your information matters
                            </p>
                            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                Privacy policy
                            </h1>
                            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400 sm:text-base">
                                This page explains what information StayFinder
                                may collect, how it may be used, and the choices
                                available to you when using our accommodation
                                discovery service.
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
                            aria-label="Privacy policy sections"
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

                    <div className="mt-4 rounded-2xl bg-gray-900 p-5 text-white dark:bg-gray-900">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-yellow-300">
                            <Mail size={20} />
                        </div>
                        <h2 className="mt-4 font-bold">Questions?</h2>
                        <p className="mt-2 text-sm leading-6 text-gray-300">
                            Contact us if you have a question about this policy
                            or your information.
                        </p>
                        <a
                            href="mailto:support@stayfinder.com"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:underline"
                        >
                            Email support
                            <ArrowRight size={16} />
                        </a>
                    </div>
                </aside>

                <article className="min-w-0">
                    <div className="mb-8 rounded-2xl border border-yellow-200 bg-yellow-50 p-5 text-sm leading-6 text-yellow-950 dark:border-yellow-900/70 dark:bg-yellow-400/5 dark:text-yellow-100">
                        <p className="font-semibold">A note about this policy</p>
                        <p className="mt-1">
                            StayFinder is designed to help people discover
                            hostels and houses and connect with advertisers to
                            arrange online or in-person tours. This policy
                            should be updated if the service’s features,
                            providers, or data practices change.
                        </p>
                    </div>

                    <div className="space-y-10">
                        <section
                            id="information"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <Database
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Information we collect
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                The information we handle depends on how you
                                use StayFinder. It may include:
                            </p>
                            <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        <strong className="text-gray-900 dark:text-gray-100">
                                            Account information:
                                        </strong>{" "}
                                        details such as your name, email address,
                                        phone number, and sign-in information
                                        when you create or use an account.
                                    </span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        <strong className="text-gray-900 dark:text-gray-100">
                                            Property information:
                                        </strong>{" "}
                                        listing descriptions, prices,
                                        availability, location details, amenities,
                                        and images submitted by advertisers.
                                    </span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        <strong className="text-gray-900 dark:text-gray-100">
                                            Activity you choose to provide:
                                        </strong>{" "}
                                        saved properties, reviews, ratings,
                                        reports, and messages or details needed
                                        to arrange a property tour.
                                    </span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-500" />
                                    <span>
                                        <strong className="text-gray-900 dark:text-gray-100">
                                            Basic technical information:
                                        </strong>{" "}
                                        information your browser or device
                                        provides when accessing a website, such
                                        as device type, browser, and service
                                        activity, where collected.
                                    </span>
                                </li>
                            </ul>
                        </section>

                        <section
                            id="use"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <Eye
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    How we use information
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                StayFinder may use information to provide and
                                improve the service, including to:
                            </p>
                            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                {[
                                    "Create and manage user accounts.",
                                    "Display hostel and house listings.",
                                    "Support advertiser verification and listing review.",
                                    "Help users and advertisers coordinate property tours.",
                                    "Show saved properties, reviews, and reports.",
                                    "Respond to questions and support requests.",
                                    "Protect the platform and investigate suspected misuse.",
                                ].map((item) => (
                                    <li
                                        key={item}
                                        className="flex gap-3 rounded-xl bg-white p-4 text-sm leading-6 text-gray-600 dark:bg-gray-900 dark:text-gray-400"
                                    >
                                        <ShieldCheck
                                            size={17}
                                            className="mt-0.5 shrink-0 text-yellow-600 dark:text-yellow-400"
                                        />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section
                            id="sharing"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <UserRound
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    When information is shared
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Some information is shared as part of using the
                                service. For example, information you include in
                                a public review or property listing may be
                                visible to other users. Information needed to
                                arrange a tour may be shared with the relevant
                                advertiser.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                We may also use service providers to help operate
                                StayFinder, such as providers for hosting,
                                authentication, database services, file storage,
                                or customer support. These providers should
                                receive only the information needed for their
                                services and handle it under their applicable
                                terms.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                Information may also be disclosed where required
                                by law or where necessary to protect users, the
                                platform, or the public.
                            </p>
                        </section>

                        <section
                            id="storage"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <LockKeyhole
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Storage and security
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                We keep information for as long as it is needed
                                to operate the service, respond to requests,
                                resolve disputes, and meet applicable
                                requirements. Retention periods may differ
                                depending on the type of information and why it
                                was collected.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                We take reasonable steps intended to protect
                                information. However, no website or method of
                                electronic storage can be guaranteed to be
                                completely secure. Avoid sharing passwords or
                                sensitive information through public listing
                                fields or reviews.
                            </p>
                        </section>

                        <section
                            id="choices"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <div className="flex items-center gap-3">
                                <FileText
                                    size={21}
                                    className="text-yellow-600 dark:text-yellow-400"
                                />
                                <h2 className="text-xl font-bold">
                                    Your choices
                                </h2>
                            </div>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                You can choose what information you provide in
                                optional profile fields and public content. You
                                can also contact us to ask about accessing,
                                correcting, or deleting your information,
                                subject to applicable requirements and any
                                information we need to retain.
                            </p>
                            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                If you no longer want to use your account or
                                have a privacy-related request, email{" "}
                                <a
                                    href="mailto:support@stayfinder.com"
                                    className="font-semibold text-yellow-700 underline underline-offset-2 dark:text-yellow-400"
                                >
                                    support@stayfinder.com
                                </a>
                                .
                            </p>
                        </section>

                        <section
                            id="children"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <h2 className="text-xl font-bold">
                                Children&apos;s privacy
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                StayFinder is not designed to knowingly collect
                                personal information from children who are not
                                permitted to use the service under applicable
                                requirements. A parent or guardian who believes
                                a child has provided information may contact us
                                to discuss its removal.
                            </p>
                        </section>

                        <section
                            id="changes"
                            className="scroll-mt-28 border-b border-gray-200 pb-9 dark:border-gray-800"
                        >
                            <h2 className="text-xl font-bold">
                                Changes to this policy
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                We may update this policy as StayFinder
                                develops. When changes are made, we will update
                                the date at the top of this page. Please review
                                this page occasionally to see the current
                                version.
                            </p>
                        </section>

                        <section id="contact" className="scroll-mt-28">
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
                                <h2 className="text-xl font-bold">
                                    Contact us about privacy
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                    For questions or requests related to this
                                    Privacy Policy, contact the StayFinder
                                    support team.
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