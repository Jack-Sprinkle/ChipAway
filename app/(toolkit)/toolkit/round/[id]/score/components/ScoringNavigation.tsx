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
        <nav
            aria-label="Hole navigation"
            className="fixed inset-x-0 bottom-0 z-20 border-t border-light-sand bg-white/95 px-6 pt-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur"
        >
            <div className="mx-auto max-w-md space-y-3">
                {!isHoleComplete && (
                    <p role="status" className="text-center text-sm text-text-dark">
                        Enter par, score, and putts to continue.
                    </p>
                )}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onPrevious}
                        disabled={isFirstHole || isBusy}
                        className="min-h-12 flex-1 rounded-lg border-2 border-vibrant-green px-4 py-3 font-semibold text-vibrant-green transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        ← Previous
                    </button>
                    <button
                        type="button"
                        onClick={onNext}
                        disabled={isLastHole || isBusy || !isHoleComplete}
                        className="min-h-12 flex-1 rounded-lg border-2 border-vibrant-green px-4 py-3 font-semibold text-vibrant-green transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Next →
                    </button>
                </div>

                {isLastHole && (
                    <button
                        type="button"
                        onClick={onComplete}
                        disabled={isBusy || !isHoleComplete}
                        className="min-h-12 w-full rounded-lg bg-vibrant-green px-4 py-3 font-semibold text-white transition-colors hover:bg-fairway-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? "Completing..." : "Complete Round"}
                    </button>
                )}
            </div>
        </nav>
    );
}
