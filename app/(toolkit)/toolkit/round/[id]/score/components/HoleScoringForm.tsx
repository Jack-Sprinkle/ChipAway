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
    const handleParChange = (value: string) => {
        const result = parseIntegerInput(value, 3, 5);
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
        <form className="space-y-6 mb-8" onSubmit={(event) => event.preventDefault()}>
            <fieldset disabled={disabled}>
                <legend className="block font-semibold text-fairway-green mb-2">Par</legend>
                <div className="grid grid-cols-3 gap-2">
                    {[3, 4, 5].map((par) => (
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
            <div>
                <label htmlFor="teeClub" className="block font-semibold text-fairway-green mb-2">
                    Tee Club
                </label>
                <select
                    id="teeClub"
                    value={hole.teeClub ?? ""}
                    onChange={(event) => handleTeeClubChange(event.target.value)}
                    disabled={disabled}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg focus:border-vibrant-green focus:outline-none transition-colors"
                >
                    <option value="">Select club</option>
                    {GOLF_CLUBS.map((club) => (
                        <option key={club} value={club}>
                            {club}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="score" className="block font-semibold text-fairway-green mb-2">
                    Score
                </label>
                <input
                    id="score"
                    type="number"
                    value={hole.score ?? ""}
                    onChange={(event) => handleScoreChange(event.target.value)}
                    placeholder="Enter score"
                    disabled={disabled}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-2xl text-center font-bold focus:border-vibrant-green focus:outline-none transition-colors"
                    min={1}
                    step={1}
                />
            </div>
            <div>
                <label htmlFor="putts" className="block font-semibold text-fairway-green mb-2">
                    Putts
                </label>
                <input
                    id="putts"
                    type="number"
                    value={hole.putts ?? ""}
                    onChange={(event) => handlePuttsChange(event.target.value)}
                    placeholder="Enter putts"
                    disabled={disabled}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-2xl text-center font-bold focus:border-vibrant-green focus:outline-none transition-colors"
                    min={0}
                    step={1}
                />
            </div>
            {(hole.parValue === 4 || hole.parValue === 5) && (
                <fieldset disabled={disabled}>
                    <legend className="block font-semibold text-fairway-green mb-2">Fairway</legend>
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
                    <legend className="block font-semibold text-fairway-green mb-2">Green miss direction</legend>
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
                <label htmlFor="penaltyCount" className="block font-semibold text-fairway-green mb-2">
                    Penalties
                </label>
                <input
                    id="penaltyCount"
                    type="number"
                    value={hole.penaltyCount ?? ""}
                    onChange={(event) => handlePenaltyCountChange(event.target.value)}
                    placeholder="0"
                    disabled={disabled}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg focus:border-vibrant-green focus:outline-none transition-colors"
                    min={0}
                    step={1}
                />
            </div>
        </form>
    );
}
