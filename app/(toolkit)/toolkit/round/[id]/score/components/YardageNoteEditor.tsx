"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getYardageBookHoleNote, saveYardageBookHoleNote } from "@/lib/db";

interface YardageNoteEditorProps {
    courseName: string;
    holeNumber: number;
    onSavingChange: (isSaving: boolean) => void;
}

export default function YardageNoteEditor({
    courseName,
    holeNumber,
    onSavingChange,
}: YardageNoteEditorProps) {
    const [note, setNote] = useState("");
    const [savedNote, setSavedNote] = useState("");
    const [updatedAt, setUpdatedAt] = useState<number | undefined>();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const requestKey = useRef(0);

    useEffect(() => {
        requestKey.current += 1;
    }, [courseName, holeNumber, reloadKey]);

    useEffect(() => {
        let isCurrent = true;

        setIsLoading(true);
        setIsSaving(false);
        setLoadError(null);
        setSaveError(null);
        setStatus(null);
        setNote("");
        setSavedNote("");
        setUpdatedAt(undefined);

        async function loadNote() {
            try {
                const holeNote = await getYardageBookHoleNote(courseName, holeNumber);
                if (!isCurrent) return;

                const saved = holeNote?.note ?? "";
                setNote(saved);
                setSavedNote(saved);
                setUpdatedAt(holeNote?.updatedAt);
            } catch (error) {
                console.error(error);
                if (isCurrent) {
                    const message = "Could not load this course's yardage-book note.";
                    setLoadError(message);
                    setSaveError(message);
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        }

        void loadNote();
        return () => {
            isCurrent = false;
        };
    }, [courseName, holeNumber, reloadKey]);

    useEffect(() => {
        onSavingChange(isSaving);
    }, [isSaving, onSavingChange]);

    const handleSave = async () => {
        if (note === savedNote) return;

        const savingRequestKey = requestKey.current;
        setIsSaving(true);
        setSaveError(null);
        setStatus(null);

        try {
            const updatedBook = await saveYardageBookHoleNote(courseName, holeNumber, note);
            if (savingRequestKey !== requestKey.current) return;

            const updatedHoleNote = updatedBook.holes.find((hole) => hole.holeNumber === holeNumber);
            setSavedNote(updatedHoleNote?.note ?? note);
            setUpdatedAt(updatedHoleNote?.updatedAt);
            setStatus("Saved to this course's yardage book.");
        } catch (error) {
            console.error(error);
            if (savingRequestKey === requestKey.current) {
                setSaveError(error instanceof Error ? error.message : "Could not save this yardage-book note.");
            }
        } finally {
            if (savingRequestKey === requestKey.current) setIsSaving(false);
        }
    };

    return (
        <>
            {savedNote && (
                <aside className="mb-6 rounded-xl border border-light-sand bg-cream p-4" aria-label={`Saved course note for hole ${holeNumber}`}>
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-semibold text-fairway-green">Saved course note</h2>
                        <a href="#yardage-note-section" className="shrink-0 text-sm font-semibold text-vibrant-green underline">
                            Edit note
                        </a>
                    </div>
                    <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-text-dark">{savedNote}</p>
                </aside>
            )}
            <section
                id="yardage-note-section"
                className="mb-8 scroll-mt-4 rounded-xl border border-light-sand bg-cream p-5"
                aria-labelledby="yardage-note-heading"
            >
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h2 id="yardage-note-heading" className="font-semibold text-fairway-green">
                        Course note · Hole {holeNumber}
                    </h2>
                    <p className="mt-1 text-sm text-text-dark">
                        {isLoading
                            ? "Loading saved course note..."
                            : savedNote
                              ? `Saved yardage-book note for ${courseName}.`
                              : `No saved yardage-book note for this hole at ${courseName} yet.`}
                    </p>
                </div>
                <Link href="/toolkit/yardage-books" className="text-sm font-semibold text-vibrant-green underline">
                    All yardage books
                </Link>
            </div>
            <label htmlFor="yardageNote" className="sr-only">
                Yardage-book note for hole {holeNumber}
            </label>
            <textarea
                id="yardageNote"
                rows={3}
                value={note}
                onChange={(event) => {
                    setNote(event.target.value);
                    setSaveError(null);
                    setStatus(null);
                }}
                placeholder="Add a note about this hole..."
                disabled={isLoading || loadError !== null || isSaving}
                className="mt-4 w-full resize-y rounded-lg border-2 border-gray-300 bg-white px-3 py-2 text-text-dark focus:border-vibrant-green focus:outline-none disabled:bg-gray-100"
            />
            {updatedAt !== undefined && savedNote && (
                <p className="mt-2 text-xs text-text-dark/70">
                    Last updated {new Date(updatedAt).toLocaleString()}
                </p>
            )}
            {saveError && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                    {saveError}
                </p>
            )}
            {loadError && (
                <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="mt-3 text-sm font-semibold text-vibrant-green underline"
                >
                    Retry loading note
                </button>
            )}
            {status && (
                <p role="status" className="mt-3 text-sm text-green-800">
                    {status}
                </p>
            )}
            <button
                type="button"
                onClick={() => void handleSave()}
                disabled={isLoading || loadError !== null || isSaving || note === savedNote}
                className="mt-4 rounded-lg bg-vibrant-green px-5 py-3 font-semibold text-white transition-colors hover:bg-fairway-green disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isSaving ? "Saving note..." : "Save course note"}
            </button>
            </section>
        </>
    );
}
