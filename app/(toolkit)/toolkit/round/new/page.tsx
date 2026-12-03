"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRound } from "@/app/(toolkit)/toolkit/context/RoundContext";
import { createRound } from "@/lib/utils";
import { getAllYardageBooks, normalizeCourseName, saveRound } from "@/lib/db";
import { cacheUrls } from "@/lib/service-worker";
import type { YardageBook } from "@/lib/types";
import LocalDataNotice from "@/app/components/LocalDataNotice";

export default function NewRoundPage() {
    const router = useRouter();
    const { setCurrentRound } = useRound();

    const [courseName, setCourseName] = useState<string>("");
    const [courseRating, setCourseRating] = useState<number | "">("");
    const [courseSlope, setCourseSlope] = useState<number | "">("");
    const [yardageBooks, setYardageBooks] = useState<YardageBook[]>([]);
    const [isLoadingYardageBooks, setIsLoadingYardageBooks] = useState(true);
    const [yardageBooksError, setYardageBooksError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isCurrent = true;

        async function loadYardageBooks() {
            try {
                const books = await getAllYardageBooks();
                if (isCurrent) setYardageBooks(books);
            } catch (loadError) {
                console.error(loadError);
                if (isCurrent) setYardageBooksError("Could not load saved yardage books.");
            } finally {
                if (isCurrent) setIsLoadingYardageBooks(false);
            }
        }

        void loadYardageBooks();
        return () => {
            isCurrent = false;
        };
    }, []);

    const selectedYardageBookKey = courseName.trim() ? normalizeCourseName(courseName) : "";
    const matchingYardageBook = yardageBooks.find((book) => book.courseKey === selectedYardageBookKey);

    // Handle form submission to create and start a round
    const handleStartRound = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!courseName.trim()) {
            setError("Please enter a course name");
            return;
        }

        setIsLoading(true);

        try {
            // Create round with just course name
            // Par values will be entered hole-by-hole during scoring
            const newRound = createRound(courseName.trim(), Number(courseRating), Number(courseSlope));

            // Save to IndexedDB
            await saveRound(newRound);

            // Set in context for scoring
            setCurrentRound(newRound);

            // cache hole 1 while online before going offline
            await cacheUrls([
                [
                    `/toolkit/round/${newRound.id}/score?hole=1`,
                    {
                        headers: {
                            accept: "text/html",
                        },
                    },
                ],
                "/toolkit/scores",
            ]);

            // Navigate to scoring page
            router.push(`/toolkit/round/${newRound.id}/score?hole=1`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create round");
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-white py-12 px-6">
            <div className="max-w-lg mx-auto">
                <div className="mb-8">
                    <Link href="/toolkit" className="text-vibrant-green font-semibold hover:underline">
                        ← Back to Home
                    </Link>
                    <h1 className="text-4xl font-bold text-fairway-green mt-4 mb-2">New Round</h1>
                    <p className="text-text-dark">Enter a course name to start. Add par, score, and putts as you play each hole.</p>
                    <p className="mt-2 text-sm text-text-dark/75">
                        Course rating and slope are optional. Add them if you know them to get a basic handicap estimate.
                    </p>
                    <div className="mt-5">
                        <LocalDataNotice />
                    </div>
                </div>
                {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">{error}</div>}
                <form onSubmit={handleStartRound} className="space-y-6">
                    <div className="flex flex-col gap-4">
                        <div>
                            <label htmlFor="savedYardageBook" className="block font-semibold text-fairway-green mb-2">
                                Use a saved yardage book (optional)
                            </label>
                            <select
                                id="savedYardageBook"
                                value={matchingYardageBook?.courseKey ?? ""}
                                onChange={(event) => {
                                    const book = yardageBooks.find((yardageBook) => yardageBook.courseKey === event.target.value);
                                    if (book) {
                                        setCourseName(book.courseName);
                                    } else if (event.target.value === "") {
                                        setCourseName("");
                                    }
                                }}
                                disabled={isLoadingYardageBooks || isLoading}
                                className="w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-3 focus:border-vibrant-green focus:outline-none"
                            >
                                <option value="">
                                    {isLoadingYardageBooks ? "Loading saved courses..." : "Select a saved course"}
                                </option>
                                {yardageBooks.map((book) => (
                                    <option key={book.courseKey} value={book.courseKey}>
                                        {book.courseName}
                                    </option>
                                ))}
                            </select>
                            {matchingYardageBook ? (
                                <p className="mt-2 text-sm text-vibrant-green">
                                    This course&apos;s saved hole notes will be available while scoring.
                                </p>
                            ) : yardageBooks.length === 0 && !isLoadingYardageBooks ? (
                                <p className="mt-2 text-sm text-text-dark">
                                    No saved books yet. You can add course notes while scoring or in{" "}
                                    <Link href="/toolkit/yardage-books" className="font-semibold text-vibrant-green underline">
                                        Yardage Books
                                    </Link>
                                    .
                                </p>
                            ) : null}
                            {yardageBooksError && <p role="alert" className="mt-2 text-sm text-red-700">{yardageBooksError}</p>}
                        </div>
                        <div>
                            <label htmlFor="courseName" className="block font-semibold text-fairway-green mb-2">
                                Course Name
                            </label>
                            <input
                                id="courseName"
                                type="text"
                                value={courseName}
                                onChange={(e) => setCourseName(e.target.value)}
                                placeholder="e.g., Pebble Beach Golf Links"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-vibrant-green focus:outline-none transition-colors text-lg"
                                disabled={isLoading}
                                autoFocus
                            />
                        </div>
                        <div>
                            <label htmlFor="courseRating" className="block font-semibold text-fairway-green mb-2">
                                Course rating <span className="font-normal text-text-dark/70">(optional)</span>
                            </label>
                            <input
                                id="courseRating"
                                type="number"
                                step="any"
                                value={courseRating}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setCourseRating(value === "" ? "" : Number(value));
                                }}
                                placeholder="73.4"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-vibrant-green focus:outline-none transition-colors text-lg"
                                disabled={isLoading}
                            />
                        </div>
                        <div>
                            <label htmlFor="courseSlope" className="block font-semibold text-fairway-green mb-2">
                                Course slope <span className="font-normal text-text-dark/70">(optional)</span>
                            </label>
                            <input
                                id="courseSlope"
                                type="number"
                                step="1"
                                value={courseSlope}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setCourseSlope(value === "" ? "" : Number(value));
                                }}
                                placeholder="137"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-vibrant-green focus:outline-none transition-colors text-lg"
                                disabled={isLoading}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full px-6 py-3 bg-vibrant-green text-white font-semibold rounded-lg hover:bg-fairway-green transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? "Starting Round..." : "Start Scoring"}
                    </button>
                </form>
            </div>
        </main>
    );
}
