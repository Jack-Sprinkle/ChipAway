"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRound } from "@/app/(toolkit)/toolkit/context/RoundContext";
import { createRound } from "@/lib/round";
import { getAllYardageBooks, saveRound } from "@/lib/db";
import { cacheUrls } from "@/lib/service-worker";
import {
    getCourseDisplayName,
    type CourseDetails,
    type CourseTee,
} from "@/lib/course-data";
import type { YardageBook } from "@/lib/types";
import LocalDataNotice from "@/app/components/LocalDataNotice";
import CourseLookupPanel from "./components/CourseLookupPanel";
import RoundCourseFields from "./components/RoundCourseFields";

export default function NewRoundPage() {
    const router = useRouter();
    const { setCurrentRound } = useRound();

    const [courseName, setCourseName] = useState("");
    const [courseRating, setCourseRating] = useState<number | "">("");
    const [courseSlope, setCourseSlope] = useState<number | "">("");
    const [yardageBooks, setYardageBooks] = useState<YardageBook[]>([]);
    const [isLoadingYardageBooks, setIsLoadingYardageBooks] = useState(true);
    const [yardageBooksError, setYardageBooksError] = useState<string | null>(null);
    const [selectedCourse, setSelectedCourse] = useState<CourseDetails | null>(null);
    const [selectedTee, setSelectedTee] = useState<CourseTee | null>(null);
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

    const handleCourseSelected = (course: CourseDetails | null) => {
        setSelectedCourse(course);
        setSelectedTee(null);
        if (course) {
            setCourseName(getCourseDisplayName(course));
            setCourseRating("");
            setCourseSlope("");
        }
    };

    const handleTeeSelected = (tee: CourseTee | null) => {
        setSelectedTee(tee);
        setCourseRating(tee?.courseRating ?? "");
        setCourseSlope(tee?.slopeRating ?? "");
    };

    const handleUseManualCourseData = () => {
        setSelectedCourse(null);
        setSelectedTee(null);
        setCourseRating("");
        setCourseSlope("");
    };

    const handleCourseNameChange = (nextCourseName: string) => {
        setCourseName(nextCourseName);
        if (selectedCourse && nextCourseName.trim() !== getCourseDisplayName(selectedCourse)) {
            handleUseManualCourseData();
        }
    };

    const handleStartRound = async (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);

        if (!courseName.trim()) {
            setError("Please enter a course name");
            return;
        }

        setIsLoading(true);

        try {
            const newRound = createRound(courseName.trim(), Number(courseRating), Number(courseSlope));
            if (selectedCourse) {
                newRound.courseId = selectedCourse.id;
            }
            if (selectedTee) {
                newRound.teeName = selectedTee.teeName;
                newRound.holes = newRound.holes.map((hole) => {
                    const teeHole = selectedTee.holes.find((courseHole) => courseHole.holeNumber === hole.holeNumber);
                    return {
                        ...hole,
                        ...(teeHole?.par !== undefined ? { parValue: teeHole.par } : {}),
                        ...(teeHole?.yardage !== undefined ? { yardage: teeHole.yardage } : {}),
                    };
                });
            }

            await saveRound(newRound);
            setCurrentRound(newRound);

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

            router.push(`/toolkit/round/${newRound.id}/score?hole=1`);
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Failed to create round");
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-white px-6 py-12">
            <div className="mx-auto max-w-lg">
                <div className="mb-8">
                    <Link href="/toolkit" className="font-semibold text-vibrant-green hover:underline">
                        ← Back to Home
                    </Link>
                    <h1 className="mb-2 mt-4 text-4xl font-bold text-fairway-green">New Round</h1>
                    <p className="text-text-dark">
                        Enter a course name to start. Add par, score, and putts as you play each hole.
                    </p>
                    <p className="mt-2 text-sm text-text-dark/75">
                        Course rating and slope are optional. Add them if you know them to get a basic handicap estimate.
                    </p>
                    <div className="mt-5">
                        <LocalDataNotice />
                    </div>
                </div>
                {error && (
                    <div className="mb-6 border-l-4 border-red-500 bg-red-50 p-4 text-red-700">
                        {error}
                    </div>
                )}
                <form onSubmit={handleStartRound} className="space-y-6">
                    <CourseLookupPanel
                        disabled={isLoading}
                        selectedCourse={selectedCourse}
                        selectedTee={selectedTee}
                        onCourseSelected={handleCourseSelected}
                        onTeeSelected={handleTeeSelected}
                        onUseManualCourseData={handleUseManualCourseData}
                    />
                    <div className="flex flex-col gap-4">
                        <RoundCourseFields
                            courseName={courseName}
                            courseRating={courseRating}
                            courseSlope={courseSlope}
                            yardageBooks={yardageBooks}
                            isLoadingYardageBooks={isLoadingYardageBooks}
                            yardageBooksError={yardageBooksError}
                            disabled={isLoading}
                            onCourseNameChange={handleCourseNameChange}
                            onCourseRatingChange={setCourseRating}
                            onCourseSlopeChange={setCourseSlope}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-vibrant-green px-6 py-3 font-semibold text-white transition-colors hover:bg-fairway-green disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isLoading ? "Starting Round..." : "Start Scoring"}
                    </button>
                </form>
            </div>
        </main>
    );
}
