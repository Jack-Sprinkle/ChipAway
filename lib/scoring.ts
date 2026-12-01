import type { Hole, Round } from "./types";

export type IntegerInputResult =
    | { kind: "empty"; value: undefined }
    | { kind: "valid"; value: number }
    | { kind: "invalid"; value: undefined; message: string };

export function parseIntegerInput(
    value: string,
    minimum: number,
    maximum?: number,
): IntegerInputResult {
    const trimmedValue = value.trim();
    if (trimmedValue === "") {
        return { kind: "empty", value: undefined };
    }
    if (!/^[-+]?\d+$/.test(trimmedValue)) {
        return { kind: "invalid", value: undefined, message: "Enter a whole number." };
    }

    const parsed = Number(trimmedValue);
    if (!Number.isInteger(parsed)) {
        return { kind: "invalid", value: undefined, message: "Enter a whole number." };
    }
    if (parsed < minimum) {
        return { kind: "invalid", value: undefined, message: `Enter a number of ${minimum} or more.` };
    }
    if (maximum !== undefined && parsed > maximum) {
        return { kind: "invalid", value: undefined, message: `Enter a number no greater than ${maximum}.` };
    }

    return { kind: "valid", value: parsed };
}

export function hasCompleteScoringData(hole: Hole): boolean {
    return hole.parValue !== undefined && hole.score !== undefined && hole.putts !== undefined;
}

export function isGreenInRegulation(hole: Hole): boolean {
    if (hole.parValue === undefined || hole.score === undefined || hole.putts === undefined) {
        return false;
    }

    return hole.score - hole.putts <= hole.parValue - 2;
}

export function isMissedGreen(hole: Hole): boolean {
    return hasCompleteScoringData(hole) && !isGreenInRegulation(hole);
}

export function applyDependentScoringRules(hole: Hole, changes: Partial<Hole>): Hole {
    const updatedHole = { ...hole, ...changes };

    return {
        ...updatedHole,
        ...(updatedHole.parValue === 3 ? { fairway: undefined } : {}),
        ...(!isMissedGreen(updatedHole) ? { girMissDirection: undefined } : {}),
    };
}

export function getRunningRoundTotals(round: Round) {
    let runningScore = 0;
    let runningPar = 0;
    let scoredHoles = 0;

    for (const hole of round.holes) {
        if (!hole.isComplete) continue;

        scoredHoles++;
        runningScore += hole.score ?? 0;
        runningPar += hole.parValue ?? 0;
    }

    return {
        runningScore,
        runningPar,
        scoredHoles,
        vsPar: runningScore - runningPar,
    };
}
