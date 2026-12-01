interface RunningScoreSummaryProps {
    runningScore: number;
    scoredHoles: number;
    vsPar: number;
}

export default function RunningScoreSummary({
    runningScore,
    scoredHoles,
    vsPar,
}: RunningScoreSummaryProps) {
    if (scoredHoles === 0) {
        return null;
    }

    return (
        <div className="mb-8 p-6 bg-fairway-green text-white rounded-lg">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className="text-xs font-semibold opacity-90 mb-1">SCORE</p>
                    <p className="text-5xl font-bold">{runningScore}</p>
                </div>
                <div className="text-right">
                    <p className={`text-5xl font-bold ${vsPar > 0 ? "text-red-300" : vsPar < 0 ? "text-green-300" : "text-white"}`}>
                        {vsPar > 0 ? "+" : ""}
                        {vsPar === 0 ? "E" : vsPar}
                    </p>
                    <p className="text-xs font-semibold opacity-90 mt-2">THRU {scoredHoles}</p>
                </div>
            </div>
        </div>
    );
}
