import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "./components/theme-provider";
import ThemeToggle from "./components/theme-toggle";
import ServiceWorkerRegistration from "./components/service-worker-registration";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "StayFinder",
    description: "Find your perfect accommodation with StayFinder",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <body className="flex min-h-full flex-col">
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
        >
            {children}
            <ThemeToggle />
            <ServiceWorkerRegistration />
        </ThemeProvider>
        </body>
        </html>
    );
}