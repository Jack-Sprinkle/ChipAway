"use client";

import Link from "next/link";
import { normalizeCourseName } from "@/lib/db";
import type { YardageBook } from "@/lib/types";

interface RoundCourseFieldsProps {
    courseName: string;
    courseRating: number | "";
    courseSlope: number | "";
    yardageBooks: YardageBook[];
    isLoadingYardageBooks: boolean;
    yardageBooksError: string | null;
    disabled: boolean;
    onCourseNameChange: (value: string) => void;
    onCourseRatingChange: (value: number | "") => void;
    onCourseSlopeChange: (value: number | "") => void;
}

export default function RoundCourseFields({
    courseName,
    courseRating,
    courseSlope,
    yardageBooks,
    isLoadingYardageBooks,
    yardageBooksError,
    disabled,
    onCourseNameChange,
    onCourseRatingChange,
    onCourseSlopeChange,
}: RoundCourseFieldsProps) {
    const selectedCourseKey = courseName.trim() ? normalizeCourseName(courseName) : "";
    const matchingYardageBook = yardageBooks.find((book) => book.courseKey === selectedCourseKey);

    return (
        <>
            <div>
                <label htmlFor="savedYardageBook" className="mb-2 block font-semibold text-fairway-green">
                    Use a saved yardage book (optional)
                </label>
                <select
                    id="savedYardageBook"
                    value={matchingYardageBook?.courseKey ?? ""}
                    onChange={(event) => {
                        const book = yardageBooks.find((yardageBook) => yardageBook.courseKey === event.target.value);
                        onCourseNameChange(book?.courseName ?? "");
                    }}
                    disabled={isLoadingYardageBooks || disabled}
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
                {yardageBooksError && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                        {yardageBooksError}
                    </p>
                )}
            </div>
            <div>
                <label htmlFor="courseName" className="mb-2 block font-semibold text-fairway-green">
                    Course Name
                </label>
                <input
                    id="courseName"
                    type="text"
                    value={courseName}
                    onChange={(event) => onCourseNameChange(event.target.value)}
                    placeholder="e.g., Pebble Beach Golf Links"
                    className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 text-lg transition-colors focus:border-vibrant-green focus:outline-none"
                    disabled={disabled}
                    autoFocus
                />
            </div>
            <div>
                <label htmlFor="courseRating" className="mb-2 block font-semibold text-fairway-green">
                    Course rating <span className="font-normal text-text-dark/70">(optional)</span>
                </label>
                <input
                    id="courseRating"
                    type="number"
                    step="any"
                    value={courseRating}
                    onChange={(event) => {
                        const value = event.target.value;
                        onCourseRatingChange(value === "" ? "" : Number(value));
                    }}
                    placeholder="73.4"
                    className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 text-lg transition-colors focus:border-vibrant-green focus:outline-none"
                    disabled={disabled}
                />
            </div>
            <div>
                <label htmlFor="courseSlope" className="mb-2 block font-semibold text-fairway-green">
                    Course slope <span className="font-normal text-text-dark/70">(optional)</span>
                </label>
                <input
                    id="courseSlope"
                    type="number"
                    step="1"
                    value={courseSlope}
                    onChange={(event) => {
                        const value = event.target.value;
                        onCourseSlopeChange(value === "" ? "" : Number(value));
                    }}
                    placeholder="137"
                    className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 text-lg transition-colors focus:border-vibrant-green focus:outline-none"
                    disabled={disabled}
                />
            </div>
        </>
    );
}
