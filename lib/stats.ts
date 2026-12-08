import { getRoundTotals } from "./round";
import { isGreenInRegulation } from "./scoring";
import type { Hole, Round, ScoringStats } from "./types";

export function calculateHandicap(rounds: Round[]): number | null {
    const usableRounds = rounds
        .filter((round) => {
            const hasScoredHoles = round.holes.some((hole) => hole.score !== undefined && hole.parValue !== undefined);
            return round.completed && hasScoredHoles && round.courseRating > 0 && round.courseSlope > 0;
        })
        .sort((a, b) => b.date - a.date)
        .slice(0, 19);

    if (usableRounds.length < 3) {
        return null;
    }

    const differentials = usableRounds
        .map((round) => {
            const totals = getRoundTotals(round);
            const grossScore = totals.totalScore;

            if (grossScore === 0 || round.courseRating <= 0 || round.courseSlope <= 0) {
                return null;
            }

            return Number((((grossScore - round.courseRating) * 113) / round.courseSlope).toFixed(1));
        })
        .filter((value): value is number => value !== null)
        .sort((a, b) => a - b);

    const bestDifferentials = differentials.slice(0, 8);
    const averageDifferential = bestDifferentials.reduce((sum, differential) => sum + differential, 0) / bestDifferentials.length;

    return Number(averageDifferential.toFixed(1));
}

function hasScoringData(hole: Hole): hole is Hole & Required<Pick<Hole, "putts" | "score" | "parValue">> {
    return hole.putts !== undefined && hole.score !== undefined && hole.parValue !== undefined;
}

function toPercentage(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null;
}

export function calculateScoringStats(rounds: Round[]): ScoringStats {
    const counts = {
        eligibleHoles: 0,
        threePuttHoles: 0,
        GIRHoles: 0,
        scramblingEligibleHoles: 0,
        scramblingHoles: 0,
        fairwayEligibleHoles: 0,
        fairwaysHit: 0,
    };

    for (const round of rounds) {
        if (!round.completed) continue;

        for (const hole of round.holes) {
            if (!hasScoringData(hole) || hole.parValue < 3) continue;

            counts.eligibleHoles++;

            if (hole.putts >= 3) counts.threePuttHoles++;

            if (isGreenInRegulation(hole)) {
                counts.GIRHoles++;
            } else {
                counts.scramblingEligibleHoles++;
                if (hole.score <= hole.parValue) counts.scramblingHoles++;
            }

            if (hole.parValue > 3 && hole.fairway !== undefined) {
                counts.fairwayEligibleHoles++;
                if (hole.fairway === "hit") counts.fairwaysHit++;
            }
        }
    }

    return {
        threePuttPercentage: toPercentage(counts.threePuttHoles, counts.eligibleHoles),
        GIRPercentage: toPercentage(counts.GIRHoles, counts.eligibleHoles),
        scramblingPercentage: toPercentage(counts.scramblingHoles, counts.scramblingEligibleHoles),
        fairwayPercentage: toPercentage(counts.fairwaysHit, counts.fairwayEligibleHoles),
        ...counts,
    };
}

