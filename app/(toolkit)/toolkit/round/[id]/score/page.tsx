"use client";

import { useEffect, useState, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRound } from "@/app/(toolkit)/toolkit/context/RoundContext";
import { getRound } from "@/lib/db";
import {
    applyDependentScoringRules,
    getRunningRoundTotals,
    hasCompleteScoringData,
    parseIntegerInput,
} from "@/lib/scoring";
import HoleScoringForm from "./components/HoleScoringForm";
import RunningScoreSummary from "./components/RunningScoreSummary";
import ScoringNavigation from "./components/ScoringNavigation";
import YardageNoteEditor from "./components/YardageNoteEditor";

export default function ScoringPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Unwrap params promise
    const { id: roundId } = use(params);
    const { currentRound, setCurrentRound, updateHole, saveToDatabase } = useRound();

    const holeParamText = searchParams.get("hole") || "1";
    const holeParamResult = parseIntegerInput(holeParamText, 1, 18);
    const holeParam = holeParamResult.kind === "valid" ? holeParamResult.value : 1;
    const currentHoleNum = holeParam;
    const currentHoleIndex = currentHoleNum - 1;

    const [isLoading, setIsLoading] = useState(!currentRound || currentRound.id !== roundId);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSavingYardageNote, setIsSavingYardageNote] = useState(false);
    const [inputError, setInputError] = useState<string | null>(null);

    const yardageCourseName = currentRound?.id === roundId ? currentRound.courseName : null;

    // Load round from IndexedDB if not in context
    // This handles page refresh or direct URL access
    useEffect(() => {
        if (!currentRound || currentRound.id !== roundId) {
            setIsLoading(true);
            const loadRound = async () => {
                try {
                    const round = await getRound(roundId);
                    if (!round) {
                        setError("Round not found");
                        router.push("/");
                        return;
                    }
                    setCurrentRound(round);
                } catch (err) {
                    setError("Failed to load round");
                    console.error(err);
                } finally {
                    setIsLoading(false);
                }
            };

            loadRound();
        } else {
            setIsLoading(false);
        }
    }, [roundId, currentRound, setCurrentRound, router]);

    useEffect(() => {
        if (holeParamResult.kind !== "valid") {
            router.replace(`/toolkit/round/${roundId}/score?hole=1`);
        }
    }, [holeParamResult.kind, roundId, router]);

    if (isLoading) {
        return (
            <main className="min-h-screen bg-white flex items-center justify-center">
                <p className="text-text-dark">Loading round...</p>
            </main>
        );
    }

    if (!currentRound || error) {
        return (
            <main className="min-h-screen bg-white py-12 px-6 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-700 font-semibold mb-4">{error || "Round not found"}</p>
                    <button onClick={() => router.push("/")} className="px-4 py-2 bg-vibrant-green text-white rounded-lg hover:bg-fairway-green">
                        Return Home
                    </button>
                </div>
            </main>
        );
    }

    const currentHole = currentRound.holes[currentHoleIndex];
    const isFirstHole = currentHoleNum === 1;
    const isLastHole = currentHoleNum === 18;

    // Calculate running totals for the round
    const { runningScore, scoredHoles, vsPar } = getRunningRoundTotals(currentRound);
    // Validate that a hole has all required data before saving
    const isHoleComplete = (hole: typeof currentHole) => {
        return hasCompleteScoringData(hole);
    };

    // Keep dependent scoring details consistent when par, score, or putts change.
    const updateScoringFields = (holeData: Partial<typeof currentHole>) => {
        updateHole(
            currentHoleIndex,
            applyDependentScoringRules(currentHole, holeData),
        );
        setInputError(null);
    };

    // Save this hole before moving away so partial scoring details are retained.
    const handlePrevious = async () => {
        if (currentHoleNum > 1) {
            setIsSaving(true);
            setError(null);
            const targetHole = currentHoleNum - 1;
            try {
                await saveToDatabase({
                    holeIndex: currentHoleIndex,
                    holeData: { isComplete: isHoleComplete(currentHole) },
                });
                router.push(`/toolkit/round/${roundId}/score?hole=${targetHole}`);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to save round progress");
            } finally {
                setIsSaving(false);
            }
        }
    };

    // Save the current hole and move to the next one.
    const handleNext = async () => {
        if (!isHoleComplete(currentHole)) {
            setError("Please enter Par, Score, and Putts before moving to the next hole");
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            await saveToDatabase({
                holeIndex: currentHoleIndex,
                holeData: { isComplete: true },
            });
            router.push(`/toolkit/round/${roundId}/score?hole=${currentHoleNum + 1}`);
            setIsSaving(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save round progress");
            setIsSaving(false);
        }
    };

    // Handle complete round at hole 18
    const handleCompleteRound = async () => {
        if (!isHoleComplete(currentHole)) {
            setError("Please enter Par, Score, and Putts before completing the round");
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            await saveToDatabase({
                holeIndex: currentHoleIndex,
                holeData: { isComplete: true },
            });
            router.push(`/toolkit/round/${roundId}/review`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to complete round");
            setIsSaving(false);
        }
    };

    return (
        <main className="min-h-screen bg-white px-6 pt-12 pb-48">
            <div className="max-w-md mx-auto">
                <div className="mb-8 flex justify-between text-sm">
                    <button onClick={() => router.push("/")} className="text-fairway-green hover:text-vibrant-green font-medium transition-colors">
                        ← Home
                    </button>
                    <button
                        onClick={() => router.push("/toolkit/scores")}
                        className="text-fairway-green hover:text-vibrant-green font-medium transition-colors"
                    >
                        View Scores
                    </button>
                </div>
                <div className="mb-8 text-center">
                    <p className="text-text-dark mb-1">{currentRound.courseName}</p>
                    <h1 className="text-4xl font-bold text-fairway-green mb-2">Hole {currentHoleNum}</h1>
                    <p className="text-sm text-text-dark">Hole {currentHoleNum} of 18</p>
                    {currentRound.teeName && (
                        <p className="mt-1 text-sm text-text-dark">
                            {currentRound.teeName} tees{currentHole.yardage ? ` · ${currentHole.yardage} yd` : ""}
                        </p>
                    )}
                    <div
                        role="progressbar"
                        aria-label="Current hole"
                        aria-valuemin={1}
                        aria-valuemax={18}
                        aria-valuenow={currentHoleNum}
                        aria-valuetext={`Hole ${currentHoleNum} of 18`}
                        className="mx-auto mt-3 h-2 max-w-xs overflow-hidden rounded-full bg-light-sand"
                    >
                        <div
                            className="h-full rounded-full bg-vibrant-green transition-[width]"
                            style={{ width: `${(currentHoleNum / 18) * 100}%` }}
                        />
                    </div>
                </div>
                <RunningScoreSummary
                    runningScore={runningScore}
                    scoredHoles={scoredHoles}
                    vsPar={vsPar}
                />
                {error && (
                    <div role="alert" className="mb-6 border-l-4 border-red-500 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}
                {inputError && (
                    <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {inputError}
                    </p>
                )}
                <HoleScoringForm
                    hole={currentHole}
                    disabled={isSaving}
                    onChange={updateScoringFields}
                    onInputError={setInputError}
                />
                {yardageCourseName && (
                    <YardageNoteEditor
                        courseName={yardageCourseName}
                        holeNumber={currentHoleNum}
                        onSavingChange={setIsSavingYardageNote}
                    />
                )}
                <ScoringNavigation
                    isFirstHole={isFirstHole}
                    isLastHole={isLastHole}
                    isSaving={isSaving}
                    isSavingYardageNote={isSavingYardageNote}
                    isHoleComplete={isHoleComplete(currentHole)}
                    onPrevious={() => void handlePrevious()}
                    onNext={() => void handleNext()}
                    onComplete={() => void handleCompleteRound()}
                />
            </div>
        </main>
    );
}
