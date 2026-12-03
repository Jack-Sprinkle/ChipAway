"use client";

import { GOLF_CLUBS, type Hole } from "@/lib/types";
import { isMissedGreen, parseIntegerInput } from "@/lib/scoring";

interface HoleScoringFormProps {
    hole: Hole;
    disabled: boolean;
    onChange: (changes: Partial<Hole>) => void;
    onInputError: (message: string) => void;
}

export default function HoleScoringForm({
    hole,
    disabled,
    onChange,
    onInputError,
}: HoleScoringFormProps) {
    const hasOptionalDetails = Boolean(
        hole.teeClub || hole.fairway || hole.girMissDirection || hole.penaltyCount !== undefined,
    );

    const handleParChange = (value: string) => {
        const result = parseIntegerInput(value, 3, 6);
        if (result.kind === "valid") {
            onChange({ parValue: result.value });
        } else if (result.kind === "invalid") {
            onInputError(result.message);
        }
    };

    const handleScoreChange = (value: string) => {
        const result = parseIntegerInput(value, 1);
        if (result.kind === "empty") {
            onChange({ score: undefined });
        } else if (result.kind === "valid") {
            onChange({ score: result.value });
        } else {
            onInputError(result.message);
        }
    };

    const handlePuttsChange = (value: string) => {
        const result = parseIntegerInput(value, 0);
        if (result.kind === "empty") {
            onChange({ putts: undefined });
        } else if (result.kind === "valid") {
            onChange({ putts: result.value });
        } else {
            onInputError(result.message);
        }
    };

    const handlePenaltyCountChange = (value: string) => {
        const result = parseIntegerInput(value, 0);
        if (result.kind === "empty") {
            onChange({ penaltyCount: undefined });
        } else if (result.kind === "valid") {
            onChange({ penaltyCount: result.value });
        } else {
            onInputError(result.message);
        }
    };

    const handleFairwayChange = (value: string) => {
        if (value === "") {
            onChange({ fairway: undefined });
        } else if (value === "hit" || value === "left" || value === "right" || value === "bunker") {
            onChange({ fairway: value });
        }
    };

    const handleTeeClubChange = (value: string) => {
        if (value === "") {
            onChange({ teeClub: undefined });
            return;
        }

        const teeClub = GOLF_CLUBS.find((club) => club === value);
        if (teeClub) {
            onChange({ teeClub });
        }
    };

    const handleGIRMissDirectionChange = (value: string) => {
        if (value === "") {
            onChange({ girMissDirection: undefined });
        } else if (value === "left" || value === "right" || value === "short" || value === "long" || value === "bunker") {
            onChange({ girMissDirection: value });
        }
    };

    return (
        <form className="mb-8 space-y-5" onSubmit={(event) => event.preventDefault()}>
            <fieldset disabled={disabled}>
                <legend className="mb-2 block font-semibold text-fairway-green">Par</legend>
                <div className="grid grid-cols-3 gap-2">
                    {[3, 4, 5, 6].map((par) => (
                        <label key={par} className="cursor-pointer">
                            <input
                                type="radio"
                                name="par"
                                value={par}
                                checked={hole.parValue === par}
                                onChange={(event) => handleParChange(event.target.value)}
                                className="peer sr-only"
                            />
                            <span className="flex min-h-12 items-center justify-center rounded-lg border-2 border-gray-300 bg-white text-2xl font-bold text-fairway-green transition-colors peer-checked:border-vibrant-green peer-checked:bg-vibrant-green peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-vibrant-green">
                                {par}
                            </span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label htmlFor="score" className="mb-2 block font-semibold text-fairway-green">
                        Score
                    </label>
                    <input
                        id="score"
                        type="number"
                        inputMode="numeric"
                        value={hole.score ?? ""}
                        onChange={(event) => handleScoreChange(event.target.value)}
                        placeholder="Score"
                        disabled={disabled}
                        className="w-full rounded-lg border-2 border-gray-300 px-3 py-3 text-center text-2xl font-bold transition-colors focus:border-vibrant-green focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                        min={1}
                        step={1}
                    />
                </div>
                <div>
                    <label htmlFor="putts" className="mb-2 block font-semibold text-fairway-green">
                        Putts
                    </label>
                    <input
                        id="putts"
                        type="number"
                        inputMode="numeric"
                        value={hole.putts ?? ""}
                        onChange={(event) => handlePuttsChange(event.target.value)}
                        placeholder="Putts"
                        disabled={disabled}
                        className="w-full rounded-lg border-2 border-gray-300 px-3 py-3 text-center text-2xl font-bold transition-colors focus:border-vibrant-green focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                        min={0}
                        step={1}
                    />
                </div>
            </div>

            <details className="group rounded-xl border border-light-sand bg-cream">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 font-semibold text-fairway-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green [&::-webkit-details-marker]:hidden">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-vibrant-green transition-transform group-open:rotate-90"
                    >
                        <path d="m9 18 6-6-6-6" />
                    </svg>
                    <span>Optional details{hasOptionalDetails ? " · Details added" : ""}</span>
                </summary>
                <div className="space-y-5 border-t border-light-sand px-4 py-4">
                    <div>
                        <label htmlFor="teeClub" className="mb-2 block font-semibold text-fairway-green">
                            Tee club
                        </label>
                        <select
                            id="teeClub"
                            value={hole.teeClub ?? ""}
                            onChange={(event) => handleTeeClubChange(event.target.value)}
                            disabled={disabled}
                            className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 text-lg transition-colors focus:border-vibrant-green focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                        >
                            <option value="">Select club</option>
                            {GOLF_CLUBS.map((club) => (
                                <option key={club} value={club}>
                                    {club}
                                </option>
                            ))}
                        </select>
                    </div>
                    {(hole.parValue === 4 || hole.parValue === 5) && (
                        <fieldset disabled={disabled}>
                            <legend className="mb-2 block font-semibold text-fairway-green">Fairway</legend>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { value: "hit", label: "Hit" },
                                    { value: "left", label: "Missed left" },
                                    { value: "right", label: "Missed right" },
                                    { value: "bunker", label: "Fairway bunker" },
                                ].map((option) => (
                                    <label key={option.value} className="cursor-pointer">
                                        <input
                                            type="radio"
                                            name="fairway"
                                            value={option.value}
                                            checked={hole.fairway === option.value}
                                            onChange={(event) => handleFairwayChange(event.target.value)}
                                            className="peer sr-only"
                                        />
                                        <span className="flex min-h-12 items-center justify-center rounded-lg border-2 border-gray-300 bg-white px-2 text-center text-sm font-semibold text-fairway-green transition-colors peer-checked:border-vibrant-green peer-checked:bg-vibrant-green peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-vibrant-green">
                                            {option.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    )}
                    {isMissedGreen(hole) && (
                        <fieldset disabled={disabled}>
                            <legend className="mb-2 block font-semibold text-fairway-green">Green miss direction</legend>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { value: "left", label: "Left" },
                                    { value: "right", label: "Right" },
                                    { value: "short", label: "Short" },
                                    { value: "long", label: "Long" },
                                    { value: "bunker", label: "Greenside bunker" },
                                ].map((option) => (
                                    <label key={option.value} className="cursor-pointer">
                                        <input
                                            type="radio"
                                            name="girMissDirection"
                                            value={option.value}
                                            checked={hole.girMissDirection === option.value}
                                            onChange={(event) => handleGIRMissDirectionChange(event.target.value)}
                                            className="peer sr-only"
                                        />
                                        <span className="flex min-h-12 items-center justify-center rounded-lg border-2 border-gray-300 bg-white px-2 text-center text-sm font-semibold text-fairway-green transition-colors peer-checked:border-vibrant-green peer-checked:bg-vibrant-green peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-vibrant-green">
                                            {option.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    )}
                    <div>
                        <label htmlFor="penaltyCount" className="mb-2 block font-semibold text-fairway-green">
                            Penalties
                        </label>
                        <input
                            id="penaltyCount"
                            type="number"
                            inputMode="numeric"
                            value={hole.penaltyCount ?? ""}
                            onChange={(event) => handlePenaltyCountChange(event.target.value)}
                            placeholder="0"
                            disabled={disabled}
                            className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 text-lg transition-colors focus:border-vibrant-green focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                            min={0}
                            step={1}
                        />
                    </div>
                </div>
            </details>
        </form>
    );
}
