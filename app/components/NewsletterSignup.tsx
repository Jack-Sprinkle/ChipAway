"use client";

import { useState } from "react";
import Link from "next/link";

type NewsletterSignupProps = {
    pageType?: string;
};

export default function NewsletterSignup({ pageType }: NewsletterSignupProps) {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus("loading");

        try {
            const res = await fetch("https://buttondown.com/api/emails/embed-subscribe/sprinkle", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ email }),
            });

            if (res.ok) {
                setStatus("success");
                setEmail("");
            } else {
                setStatus("error");
            }
        } catch {
            setStatus("error");
        }
    }

    if (status === "success") {
        return (
            <div className="mt-8 rounded-2xl border border-light-sand bg-cream p-4 text-sm text-text-dark">
                <p className="font-semibold text-fairway-green">Thanks for subscribing.</p>
                <p className="mt-1">Check your inbox and confirm your email to receive occasional journal entries and updates on Chip Away Golf.</p>
                <p className="mt-2">
                    Newsletter signup is handled by Buttondown. See the{" "}
                    <Link href="/privacy-policy" className="font-semibold text-vibrant-green underline underline-offset-2">
                        Privacy Policy
                    </Link>
                    .
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-light-sand bg-cream p-4">
            <div className="mb-3 space-y-1">
                <p className="text-sm font-semibold text-fairway-green">From the Chip Away Journal</p>
                {pageType === "entry" ? (
                    <div>
                        <p className="text-sm text-text-dark">Enjoyed this entry?</p>
                    </div>
                ) : null}
                <p className="text-sm text-text-dark">
                    Get occasional stories from the course, lessons in progress, and updates on the tools I&apos;m building.
                </p>
                <p className="text-xs text-text-dark/70">
                    Signup is handled by Buttondown.{" "}
                    <Link href="/privacy-policy" className="font-semibold text-vibrant-green underline underline-offset-2">
                        Privacy Policy
                    </Link>
                    .
                </p>
            </div>

            <div className="flex flex-col gap-2 justify-between sm:flex-row">
                <input
                    id="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="on"
                    aria-label="Email address"
                    className="min-h-12 w-full rounded-full border border-light-sand bg-white px-4 py-2.5 text-sm text-text-dark outline-none transition focus:border-vibrant-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                />
                <button
                    type="submit"
                    disabled={status === "loading"}
                    className="min-h-12 rounded-full bg-fairway-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-vibrant-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                    {status === "loading" ? "Subscribing…" : "Subscribe"}
                </button>
            </div>

            {status === "error" && <p role="alert" className="mt-2 text-sm text-red-700">Something went wrong — try again.</p>}
        </form>
    );
}
