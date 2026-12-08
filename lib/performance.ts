type PerformanceMetric = "three-putt" | "gir" | "scrambling" | "fairways";
type ToneName = "pro" | "excellent" | "good" | "needsImprovement";

const PERFORMANCE_TONES: Record<ToneName | "needsData", { label: string; badgeClass: string; textClass: string }> = {
    needsData: {
        label: "Needs data",
        badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
        textClass: "text-slate-700",
    },
    pro: {
        label: "Pro",
        badgeClass: "border-emerald-300 bg-emerald-100 text-emerald-800",
        textClass: "text-emerald-800",
    },
    excellent: {
        label: "Excellent",
        badgeClass: "border-green-200 bg-green-50 text-green-700",
        textClass: "text-green-700",
    },
    good: {
        label: "Good",
        badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
        textClass: "text-amber-700",
    },
    needsImprovement: {
        label: "Needs Improvement",
        badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
        textClass: "text-rose-700",
    },
};

const PERFORMANCE_TONE_RULES: Record<
    PerformanceMetric,
    { higherIsBetter: boolean; thresholds: ReadonlyArray<{ value: number; tone: ToneName }> }
> = {
    "three-putt": {
        higherIsBetter: false,
        thresholds: [
            { value: 3, tone: "pro" },
            { value: 6, tone: "excellent" },
            { value: 11, tone: "good" },
        ],
    },
    gir: {
        higherIsBetter: true,
        thresholds: [
            { value: 65, tone: "pro" },
            { value: 50, tone: "excellent" },
            { value: 33, tone: "good" },
        ],
    },
    scrambling: {
        higherIsBetter: true,
        thresholds: [
            { value: 57, tone: "pro" },
            { value: 50, tone: "excellent" },
            { value: 35, tone: "good" },
        ],
    },
    fairways: {
        higherIsBetter: true,
        thresholds: [
            { value: 59, tone: "pro" },
            { value: 56, tone: "excellent" },
            { value: 49, tone: "good" },
        ],
    },
};

export function getPerformanceTone(value: number | null, metric: PerformanceMetric) {
    if (value === null) return PERFORMANCE_TONES.needsData;

    const rules = PERFORMANCE_TONE_RULES[metric];
    const matchingThreshold = rules.thresholds.find(({ value: threshold }) =>
        rules.higherIsBetter ? value >= threshold : value <= threshold,
    );

    return PERFORMANCE_TONES[matchingThreshold?.tone ?? "needsImprovement"];
}
