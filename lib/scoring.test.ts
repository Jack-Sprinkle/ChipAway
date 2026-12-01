import { describe, expect, it } from "vitest";
import type { Hole } from "./types";
import {
    applyDependentScoringRules,
    getRunningRoundTotals,
    hasCompleteScoringData,
    isGreenInRegulation,
    isMissedGreen,
    parseIntegerInput,
} from "./scoring";

function hole(overrides: Partial<Hole> = {}): Hole {
    return {
        holeNumber: 1,
        isComplete: false,
        ...overrides,
    };
}

describe("parseIntegerInput", () => {
    it("accepts empty input and valid integers", () => {
        expect(parseIntegerInput("", 0)).toEqual({ kind: "empty", value: undefined });
        expect(parseIntegerInput("4", 1, 5)).toEqual({ kind: "valid", value: 4 });
    });

    it("rejects fractional, negative, and out-of-range values", () => {
        expect(parseIntegerInput("4.5", 1, 5).kind).toBe("invalid");
        expect(parseIntegerInput("-1", 0).kind).toBe("invalid");
        expect(parseIntegerInput("6", 3, 5).kind).toBe("invalid");
    });
});

describe("scoring rules", () => {
    it("detects complete holes and GIR boundaries", () => {
        expect(hasCompleteScoringData(hole({ parValue: 4, score: 4, putts: 2 }))).toBe(true);
        expect(isGreenInRegulation(hole({ parValue: 4, score: 4, putts: 2 }))).toBe(true);
        expect(isGreenInRegulation(hole({ parValue: 4, score: 5, putts: 2 }))).toBe(false);
        expect(isMissedGreen(hole({ parValue: 4, score: 5, putts: 2 }))).toBe(true);
    });

    it("clears dependent fields when par or GIR changes", () => {
        const parThree = applyDependentScoringRules(
            hole({ parValue: 4, fairway: "hit", girMissDirection: "long" }),
            { parValue: 3, score: 3, putts: 2 },
        );
        expect(parThree.fairway).toBeUndefined();
        expect(parThree.girMissDirection).toBeUndefined();

        const madeGreen = applyDependentScoringRules(
            hole({ parValue: 5, score: 6, putts: 2, girMissDirection: "long" }),
            { score: 5 },
        );
        expect(madeGreen.girMissDirection).toBeUndefined();
    });

    it("sums only completed-hole running totals", () => {
        const totals = getRunningRoundTotals({
            id: "round-1",
            courseName: "Test Course",
            courseRating: 72,
            courseSlope: 113,
            date: 1,
            completed: false,
            holes: [
                hole({ isComplete: true, parValue: 4, score: 5 }),
                hole({ holeNumber: 2, isComplete: true, parValue: 3, score: 3 }),
                hole({ holeNumber: 3, isComplete: false, parValue: 5, score: 4 }),
            ],
        });

        expect(totals).toEqual({
            runningScore: 8,
            runningPar: 7,
            scoredHoles: 2,
            vsPar: 1,
        });
    });
});
