interface ScoringNavigationProps {
    isFirstHole: boolean;
    isLastHole: boolean;
    isSaving: boolean;
    isSavingYardageNote: boolean;
    isHoleComplete: boolean;
    onPrevious: () => void;
    onNext: () => void;
    onComplete: () => void;
}

export default function ScoringNavigation({
    isFirstHole,
    isLastHole,
    isSaving,
    isSavingYardageNote,
    isHoleComplete,
    onPrevious,
    onNext,
    onComplete,
}: ScoringNavigationProps) {
    const isBusy = isSaving || isSavingYardageNote;

    return (
        <div className="space-y-3">
            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={onPrevious}
                    disabled={isFirstHole || isBusy}
                    className="flex-1 px-4 py-3 border-2 border-vibrant-green text-vibrant-green font-semibold rounded-lg hover:bg-cream transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    ← Previous
                </button>
                <button
                    type="button"
                    onClick={onNext}
                    disabled={isLastHole || isBusy || !isHoleComplete}
                    className="flex-1 px-4 py-3 border-2 border-vibrant-green text-vibrant-green font-semibold rounded-lg hover:bg-cream transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next →
                </button>
            </div>

            {isLastHole && (
                <button
                    type="button"
                    onClick={onComplete}
                    disabled={isBusy || !isHoleComplete}
                    className="w-full px-4 py-3 bg-vibrant-green text-white font-semibold rounded-lg hover:bg-fairway-green transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSaving ? "Completing..." : "Complete Round"}
                </button>
            )}
        </div>
    );
}
