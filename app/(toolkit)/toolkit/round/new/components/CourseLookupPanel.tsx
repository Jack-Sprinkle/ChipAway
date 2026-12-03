"use client";

import { useRef, useState } from "react";
import {
    getCourseDisplayName,
    isCourseDetails,
    isCourseSearchResult,
    type CourseDetails,
    type CourseSearchResult,
    type CourseTee,
} from "@/lib/course-data";

interface CourseLookupPanelProps {
    disabled: boolean;
    selectedCourse: CourseDetails | null;
    selectedTee: CourseTee | null;
    onCourseSelected: (course: CourseDetails | null) => void;
    onTeeSelected: (tee: CourseTee | null) => void;
    onUseManualCourseData: () => void;
}

function getApiError(payload: unknown): string | null {
    if (typeof payload !== "object" || payload === null || !("error" in payload)) return null;
    return typeof payload.error === "string" ? payload.error : null;
}

export default function CourseLookupPanel({
    disabled,
    selectedCourse,
    selectedTee,
    onCourseSelected,
    onTeeSelected,
    onUseManualCourseData,
}: CourseLookupPanelProps) {
    const [query, setQuery] = useState("");
    const [searchResults, setSearchResults] = useState<CourseSearchResult[]>([]);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [loadingCourseId, setLoadingCourseId] = useState<string | null>(null);
    const searchCache = useRef(new Map<string, CourseSearchResult[]>());
    const detailsCache = useRef(new Map<string, CourseDetails>());
    const selectedTeeIndex =
        selectedCourse && selectedTee ? selectedCourse.tees.indexOf(selectedTee) : -1;

    const handleSearch = async () => {
        const searchQuery = query.trim();
        setSearchError(null);
        setSearchResults([]);
        setHasSearched(false);
        onCourseSelected(null);
        onTeeSelected(null);

        if (searchQuery.length < 2) {
            setSearchError("Enter at least 2 characters to search.");
            return;
        }

        const cachedResults = searchCache.current.get(searchQuery.toLowerCase());
        if (cachedResults) {
            setSearchResults(cachedResults);
            setHasSearched(true);
            return;
        }

        setIsSearching(true);
        try {
            const response = await fetch("/api/courses/search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query: searchQuery }),
            });
            const payload: unknown = await response.json();
            if (!response.ok) {
                throw new Error(getApiError(payload) ?? "Course data can't be fetched right now.");
            }

            if (
                typeof payload !== "object" ||
                payload === null ||
                !("courses" in payload) ||
                !Array.isArray(payload.courses) ||
                !payload.courses.every(isCourseSearchResult)
            ) {
                throw new Error("Course data can't be fetched right now.");
            }

            setSearchResults(payload.courses);
            searchCache.current.set(searchQuery.toLowerCase(), payload.courses);
            setHasSearched(true);
        } catch (error) {
            setSearchError(
                error instanceof Error ? error.message : "Course data can't be fetched right now.",
            );
        } finally {
            setIsSearching(false);
        }
    };

    const handleCourseSelection = async (course: CourseSearchResult) => {
        setSearchError(null);
        onCourseSelected(null);
        onTeeSelected(null);

        const cachedDetails = detailsCache.current.get(course.id);
        if (cachedDetails) {
            onCourseSelected(cachedDetails);
            return;
        }

        setLoadingCourseId(course.id);
        try {
            const response = await fetch(`/api/courses/${encodeURIComponent(course.id)}`);
            const payload: unknown = await response.json();
            if (!response.ok || !isCourseDetails(payload)) {
                throw new Error(getApiError(payload) ?? "Course data can't be fetched right now.");
            }

            detailsCache.current.set(course.id, payload);
            onCourseSelected(payload);
        } catch (error) {
            setSearchError(
                error instanceof Error ? error.message : "Course data can't be fetched right now.",
            );
        } finally {
            setLoadingCourseId(null);
        }
    };

    return (
        <section className="rounded-xl border border-light-sand bg-cream p-4">
            <h2 className="font-semibold text-fairway-green">Find course data (optional)</h2>
            <p className="mt-1 text-sm text-text-dark">
                Search to autofill tee ratings, par, and yardage. You can skip this and enter details yourself.
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <label htmlFor="courseSearch" className="sr-only">
                    Search courses
                </label>
                <input
                    id="courseSearch"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by course or club name"
                    disabled={isSearching || loadingCourseId !== null || disabled}
                    className="min-h-12 min-w-0 flex-1 rounded-lg border-2 border-gray-300 bg-white px-4 py-3 focus:border-vibrant-green focus:outline-none"
                />
                <button
                    type="button"
                    onClick={() => void handleSearch()}
                    disabled={isSearching || loadingCourseId !== null || disabled}
                    className="min-h-12 rounded-lg bg-fairway-green px-5 py-3 font-semibold text-white hover:bg-vibrant-green disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSearching ? "Searching..." : "Search"}
                </button>
            </div>
            {searchError && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                    {searchError} You can continue without course data and enter hole details as you play.
                </p>
            )}
            {hasSearched && searchResults.length === 0 && !searchError && (
                <p className="mt-3 text-sm text-text-dark">
                    No matching courses found. You can continue without course data and enter hole details as you play.
                </p>
            )}
            {searchResults.length > 0 && (
                <ul className="mt-3 space-y-2" aria-label="Course search results">
                    {searchResults.map((course) => {
                        const address = course.location
                            ? [
                                  course.location.address,
                                  course.location.city,
                                  course.location.state,
                                  course.location.country,
                              ]
                                  .filter(Boolean)
                                  .join(", ")
                            : "";

                        return (
                            <li key={course.id}>
                                <button
                                    type="button"
                                    onClick={() => void handleCourseSelection(course)}
                                    disabled={loadingCourseId !== null || disabled}
                                    className="min-h-12 w-full rounded-lg border border-light-sand bg-white px-4 py-3 text-left hover:border-vibrant-green disabled:opacity-50"
                                >
                                    <span className="block font-semibold text-fairway-green">
                                        {course.clubName} — {course.courseName}
                                    </span>
                                    {address && <span className="block text-sm text-text-dark">{address}</span>}
                                    {loadingCourseId === course.id && (
                                        <span className="block text-sm text-text-dark">Loading tees...</span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
            {selectedCourse && (
                <div className="mt-4 rounded-lg border border-light-sand bg-white p-3">
                    <label htmlFor="courseTee" className="block font-semibold text-fairway-green">
                        Select a tee set
                    </label>
                    {selectedCourse.tees.length > 0 ? (
                        <select
                            id="courseTee"
                            value={selectedTeeIndex >= 0 ? selectedTeeIndex : ""}
                            onChange={(event) => {
                                const value = event.target.value;
                                onTeeSelected(value ? selectedCourse.tees[Number(value)] ?? null : null);
                            }}
                            disabled={disabled}
                            className="mt-2 min-h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-3 focus:border-vibrant-green focus:outline-none"
                        >
                            <option value="">Choose a tee set</option>
                            {selectedCourse.tees.map((tee, index) => (
                                <option
                                    key={`${tee.group}-${tee.teeName}-${index}`}
                                    value={index}
                                    disabled={tee.numberOfHoles !== 18}
                                >
                                    {tee.group === "male" ? "Men's" : "Women's"} {tee.teeName}
                                    {tee.numberOfHoles !== 18
                                        ? ` (${tee.numberOfHoles} holes; 18-hole rounds only)`
                                        : ""}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <p className="mt-2 text-sm text-text-dark">
                            No tee sets are available for this course. You can enter course details manually.
                        </p>
                    )}
                    {selectedTee && (
                        <>
                            <p className="mt-2 text-sm text-text-dark">
                                {selectedTee.numberOfHoles} holes
                                {selectedTee.parTotal !== undefined ? ` · Par ${selectedTee.parTotal}` : ""}
                                {selectedTee.totalYards !== undefined ? ` · ${selectedTee.totalYards} yd` : ""}
                            </p>
                            {selectedTee.holes.length > 0 && (
                                <details className="mt-3 rounded-lg bg-cream px-3 py-2">
                                    <summary className="min-h-10 cursor-pointer py-2 font-semibold text-fairway-green">
                                        Preview hole pars and yardages
                                    </summary>
                                    <div className="grid grid-cols-3 gap-2 pb-2 text-sm sm:grid-cols-6">
                                        {selectedTee.holes.map((hole) => (
                                            <div
                                                key={hole.holeNumber}
                                                className="rounded border border-light-sand bg-white p-2 text-center"
                                            >
                                                <span className="block font-semibold text-fairway-green">
                                                    Hole {hole.holeNumber}
                                                </span>
                                                <span className="block text-text-dark">
                                                    Par {hole.par ?? "—"} · {hole.yardage ? `${hole.yardage} yd` : "—"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </details>
                            )}
                        </>
                    )}
                    <button
                        type="button"
                        onClick={onUseManualCourseData}
                        disabled={disabled}
                        className="mt-3 text-sm font-semibold text-vibrant-green underline"
                    >
                        Use manual course details instead
                    </button>
                    <p className="mt-1 text-sm text-text-dark">{getCourseDisplayName(selectedCourse)}</p>
                </div>
            )}
            <p className="mt-3 text-xs text-text-dark/75">
                Course data provided by{" "}
                <a
                    href="https://golfcourseapi.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                >
                    GolfCourseAPI
                </a>
                .
            </p>
        </section>
    );
}
