import { NextResponse } from "next/server";

export const maxDuration = 20;

type ChatRole = "user" | "assistant";

type ChatMessage = {
    role: ChatRole;
    content: string;
};

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4000;
const REQUEST_TIMEOUT_MS = 15_000;

function getProviderError(body: unknown): string {
    if (
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof body.error === "object" &&
        body.error !== null &&
        "message" in body.error &&
        typeof body.error.message === "string"
    ) {
        return body.error.message;
    }

    return "No additional error details were provided.";
}

function getReply(body: unknown): string {
    if (
        typeof body !== "object" ||
        body === null ||
        !("candidates" in body) ||
        !Array.isArray(body.candidates)
    ) {
        return "";
    }

    const candidate = body.candidates[0];

    if (
        typeof candidate !== "object" ||
        candidate === null ||
        !("content" in candidate) ||
        typeof candidate.content !== "object" ||
        candidate.content === null ||
        !("parts" in candidate.content) ||
        !Array.isArray(candidate.content.parts)
    ) {
        return "";
    }

    return candidate.content.parts
        .map((part: unknown) =>
            typeof part === "object" &&
            part !== null &&
            "text" in part &&
            typeof part.text === "string"
                ? part.text
                : "",
        )
        .join("")
        .trim();
}

export async function POST(request: Request) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "Gemini is not configured. Add GEMINI_API_KEY to .env.local." },
            { status: 503 },
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "The request body must be valid JSON." },
            { status: 400 },
        );
    }

    if (
        typeof body !== "object" ||
        body === null ||
        !("messages" in body) ||
        !Array.isArray(body.messages)
    ) {
        return NextResponse.json(
            { error: "Please provide a list of chat messages." },
            { status: 400 },
        );
    }

    const messages: ChatMessage[] = [];

    for (const rawMessage of body.messages.slice(-MAX_MESSAGES)) {
        if (
            typeof rawMessage !== "object" ||
            rawMessage === null ||
            !("role" in rawMessage) ||
            !("content" in rawMessage) ||
            (rawMessage.role !== "user" && rawMessage.role !== "assistant") ||
            typeof rawMessage.content !== "string"
        ) {
            return NextResponse.json(
                { error: "One or more chat messages are invalid." },
                { status: 400 },
            );
        }

        const content = rawMessage.content.trim();

        if (!content || content.length > MAX_MESSAGE_LENGTH) {
            return NextResponse.json(
                { error: "A chat message is empty or too long." },
                { status: 400 },
            );
        }

        messages.push({ role: rawMessage.role, content });
    }

    if (!messages.some((message) => message.role === "user")) {
        return NextResponse.json(
            { error: "Send a message to start the conversation." },
            { status: 400 },
        );
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const controller = new AbortController();
    const timeout = setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS,
    );

    let geminiResponse: Response;

    try {
        geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey,
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [
                            {
                                text: "You are StayFinder's helpful 24/7 support assistant. Stay focused on helping users use StayFinder, a Ghana accommodation listing website. Explain how to browse hostels and houses, understand property listings, contact property managers, arrange tours, use messages, manage accounts, and report suspicious listings. Be warm, clear, and practical. Ask a short follow-up question if the request is unclear. Never claim that you have booked a property, contacted a person, changed an account, or completed an action. Do not invent listing availability, prices, policies, or account details; direct the user to the listing or a StayFinder admin when information is not available. Never ask for passwords, verification codes, or payment card details. For direct human support, tell users they can start a chat with Patrick Dwamena or Samuel Otabil from the Messages page.",
                            },
                        ],
                    },
                    contents: messages.map((message) => ({
                        role: message.role === "assistant" ? "model" : "user",
                        parts: [{ text: message.content }],
                    })),
                    generationConfig: {
                        temperature: 0.5,
                        maxOutputTokens: 500,
                    },
                }),
                signal: controller.signal,
            },
        );
    } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            console.error(`Gemini request timed out after ${REQUEST_TIMEOUT_MS}ms.`);
            return NextResponse.json(
                {
                    error: "The AI is taking too long to respond. Please try again.",
                },
                { status: 504 },
            );
        }

        console.error("Could not connect to Gemini:", error);
        return NextResponse.json(
            { error: "Could not connect to Gemini. Please try again." },
            { status: 502 },
        );
    } finally {
        clearTimeout(timeout);
    }

    let responseBody: unknown;

    try {
        responseBody = await geminiResponse.json();
    } catch (error) {
        console.error("Could not read the Gemini response:", error);
        return NextResponse.json(
            { error: "Gemini returned an invalid response." },
            { status: 502 },
        );
    }

    if (!geminiResponse.ok) {
        const providerError = getProviderError(responseBody);

        console.error("Gemini API error:", {
            status: geminiResponse.status,
            message: providerError,
        });

        const errorMessage =
            geminiResponse.status === 503
                ? "Gemini is busy right now. Please try again shortly."
                : geminiResponse.status === 429
                    ? "Gemini is temporarily rate-limited. Please try again shortly."
                    : "Gemini could not answer. Check the server terminal for details.";

        return NextResponse.json(
            { error: errorMessage },
            { status: 502 },
        );
    }

    const reply = getReply(responseBody);

    if (!reply) {
        return NextResponse.json(
            { error: "Gemini returned an empty reply. Please try again." },
            { status: 502 },
        );
    }

    return NextResponse.json({ reply });
}