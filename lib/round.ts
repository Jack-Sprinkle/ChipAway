import type { Round } from "./types";

export function createRound(courseName: string, courseRating: number, courseSlope: number, date: number = Date.now()): Round {
    return {
        id: `round-${date}`,
        courseName,
        courseRating,
        courseSlope,
        date,
        holes: Array.from({ length: 18 }, (_, index) => ({
            holeNumber: index + 1,
            isComplete: false,
        })),
        completed: false,
    };
}

export function getRoundTotals(round: Round) {
    const front9 = round.holes.slice(0, 9);
    const back9 = round.holes.slice(9, 18);

    const front9Score = front9.reduce((sum, hole) => sum + (hole.score !== undefined ? hole.score : 0), 0);
    const back9Score = back9.reduce((sum, hole) => sum + (hole.score !== undefined ? hole.score : 0), 0);
    const front9Par = front9.reduce((sum, hole) => sum + (hole.parValue !== undefined ? hole.parValue : 0), 0);
    const back9Par = back9.reduce((sum, hole) => sum + (hole.parValue !== undefined ? hole.parValue : 0), 0);

    return {
        front9Score,
        back9Score,
        totalScore: front9Score + back9Score,
        front9Par,
        back9Par,
        totalPar: front9Par + back9Par,
    };
}
