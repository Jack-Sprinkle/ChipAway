"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { getAllYardageBooks, normalizeCourseName, saveYardageBookHoleNote } from "@/lib/db";
import type { YardageBook } from "@/lib/types";
import LocalDataNotice from "@/app/components/LocalDataNotice";

function getBookNotes(book?: YardageBook): Record<number, string> {
    const notes: Record<number, string> = {};
    for (let holeNumber = 1; holeNumber <= 18; holeNumber++) {
        notes[holeNumber] = book?.holes.find((hole) => hole.holeNumber === holeNumber)?.note ?? "";
    }
    return notes;
}

function sortYardageBooks(books: YardageBook[]) {
    return [...books].sort((a, b) => b.updatedAt - a.updatedAt);
}

export default function YardageBooksPage() {
    const [yardageBooks, setYardageBooks] = useState<YardageBook[]>([]);
    const [selectedCourseKey, setSelectedCourseKey] = useState<string | null>(null);
    const [selectedCourseName, setSelectedCourseName] = useState<string | null>(null);
    const [courseNameInput, setCourseNameInput] = useState("");
    const [notes, setNotes] = useState<Record<number, string>>({});
    const [savedNotes, setSavedNotes] = useState<Record<number, string>>({});
    const [activeHoleNumber, setActiveHoleNumber] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const noteEditorRef = useRef<HTMLTextAreaElement>(null);
    const holeButtonRefs = useRef<Record<number, HTMLButtonElement | null>>({});

    useEffect(() => {
        if (activeHoleNumber !== null) noteEditorRef.current?.focus();
    }, [activeHoleNumber]);

    useEffect(() => {
        async function loadYardageBooks() {
            try {
                setYardageBooks(await getAllYardageBooks());
            } catch (loadError) {
                console.error(loadError);
                setError("Could not load yardage books from this device.");
            } finally {
                setIsLoading(false);
            }
        }

        void loadYardageBooks();
    }, []);

    const changedHoleNumbers = selectedCourseName
        ? Array.from({ length: 18 }, (_, index) => index + 1).filter(
              (holeNumber) => (notes[holeNumber] ?? "") !== (savedNotes[holeNumber] ?? ""),
          )
        : [];

    function selectBook(book: YardageBook) {
        if (
            book.courseKey !== selectedCourseKey &&
            changedHoleNumbers.length > 0 &&
            !window.confirm("Discard unsaved changes to this yardage book?")
        ) {
            return;
        }

        const bookNotes = getBookNotes(book);
        setSelectedCourseKey(book.courseKey);
        setSelectedCourseName(book.courseName);
        setNotes(bookNotes);
        setSavedNotes(bookNotes);
        setActiveHoleNumber(null);
        setError(null);
        setNotice(null);
    }

    function handleOpenCourse(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setNotice(null);

        try {
            const courseKey = normalizeCourseName(courseNameInput);
            if (
                courseKey !== selectedCourseKey &&
                changedHoleNumbers.length > 0 &&
                !window.confirm("Discard unsaved changes to this yardage book?")
            ) {
                return;
            }

            const existingBook = yardageBooks.find((book) => book.courseKey === courseKey);
            if (existingBook) {
                selectBook(existingBook);
            } else {
                setSelectedCourseKey(courseKey);
                setSelectedCourseName(courseNameInput.trim().replace(/\s+/g, " "));
                setNotes({});
                setSavedNotes({});
                setActiveHoleNumber(null);
            }
            setCourseNameInput("");
        } catch (openError) {
            setError(openError instanceof Error ? openError.message : "Could not open that course.");
        }
    }

    function handleNoteChange(holeNumber: number, note: string) {
        setNotes((currentNotes) => ({ ...currentNotes, [holeNumber]: note }));
        setError(null);
        setNotice(null);
    }

    async function handleSaveChanges() {
        if (!selectedCourseName || changedHoleNumbers.length === 0) return;

        setIsSaving(true);
        setError(null);
        setNotice(null);

        try {
            for (const holeNumber of changedHoleNumbers) {
                const note = notes[holeNumber] ?? "";
                const updatedBook = await saveYardageBookHoleNote(selectedCourseName, holeNumber, note);
                setYardageBooks((currentBooks) =>
                    sortYardageBooks([
                        ...currentBooks.filter((book) => book.courseKey !== updatedBook.courseKey),
                        updatedBook,
                    ]),
                );
                setSelectedCourseKey(updatedBook.courseKey);
                setSelectedCourseName(updatedBook.courseName);
                setSavedNotes((currentNotes) => ({ ...currentNotes, [holeNumber]: note }));
            }
            setNotice("Yardage book saved.");
        } catch (saveError) {
            console.error(saveError);
            setError(saveError instanceof Error ? saveError.message : "Could not save your yardage book.");
        } finally {
            setIsSaving(false);
        }
    }

    const holesWithNotes = Object.values(notes).filter((note) => note.trim().length > 0).length;

    return (
        <main className="min-h-screen bg-white px-6 py-12">
            <div className="mx-auto max-w-6xl">
                <Link href="/toolkit" className="font-semibold text-vibrant-green hover:underline">
                    ← Back to Toolkit
                </Link>
                <div className="mt-4">
                    <h1 className="text-4xl font-bold text-fairway-green">Yardage Books</h1>
                    <p className="mt-2 max-w-2xl text-text-dark">
                        Save your own reminders for each hole—like a preferred miss, bailout area, or sightline—and revisit them the next time you
                        play. Course yardages are not imported.
                    </p>
                    <div className="mt-5 max-w-2xl">
                        <LocalDataNotice />
                    </div>
                </div>

                {error && (
                    <p role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
                        {error}
                    </p>
                )}
                {notice && (
                    <p role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 p-3 text-green-800">
                        {notice}
                    </p>
                )}

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.8fr)]">
                    <aside className="h-fit rounded-2xl border border-light-sand bg-cream p-5">
                        <h2 className="text-xl font-semibold text-fairway-green">Your courses</h2>
                        <form onSubmit={handleOpenCourse} className="mt-4 space-y-3">
                            <label htmlFor="courseName" className="block text-sm font-semibold text-fairway-green">
                                Open or add a course
                            </label>
                            <input
                                id="courseName"
                                type="text"
                                value={courseNameInput}
                                onChange={(event) => setCourseNameInput(event.target.value)}
                                placeholder="Course name"
                                disabled={isLoading || isSaving}
                                className="w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-3 focus:border-vibrant-green focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                            />
                            <button
                                type="submit"
                                disabled={isLoading || isSaving || !courseNameInput.trim()}
                                className="w-full rounded-lg bg-vibrant-green px-4 py-3 font-semibold text-white transition-colors hover:bg-fairway-green disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Open Course
                            </button>
                        </form>

                        <div className="mt-6 border-t border-light-sand pt-5">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-fairway-green">Saved yardage books</h3>
                            {isLoading ? (
                                <p className="mt-3 text-sm text-text-dark">Loading yardage books...</p>
                            ) : yardageBooks.length === 0 ? (
                                <p className="mt-3 text-sm text-text-dark">No saved yardage books yet. Open a course and add a hole note to create one.</p>
                            ) : (
                                <ul className="mt-3 space-y-2">
                                    {yardageBooks.map((book) => (
                                        <li key={book.courseKey}>
                                            <button
                                                type="button"
                                                onClick={() => selectBook(book)}
                                                aria-pressed={selectedCourseKey === book.courseKey}
                                                disabled={isSaving}
                                                className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                                                    selectedCourseKey === book.courseKey
                                                        ? "border-vibrant-green bg-white"
                                                        : "border-transparent bg-white/70 hover:border-vibrant-green/40"
                                                }`}
                                            >
                                                <span className="block font-semibold text-fairway-green">{book.courseName}</span>
                                                <span className="mt-1 block text-xs text-text-dark/70">
                                                    Updated {new Date(book.updatedAt).toLocaleDateString()}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>

                    <section className="min-w-0">
                        {selectedCourseName ? (
                            <>
                                <div className="mb-5">
                                    <h2 className="text-2xl font-bold text-fairway-green">{selectedCourseName}</h2>
                                    <p className="mt-1 text-sm text-text-dark">
                                        {holesWithNotes} of 18 holes have notes. Select a hole to view or edit its course note.
                                    </p>
                                </div>
                                {activeHoleNumber !== null && (
                                    <section
                                        className="mb-6 rounded-2xl border border-vibrant-green/30 bg-cream p-5"
                                        aria-labelledby="yardage-note-heading"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <h3 id="yardage-note-heading" className="text-lg font-semibold text-fairway-green">
                                                    Hole {activeHoleNumber}
                                                </h3>
                                                <p id="yardage-note-help" className="mt-1 text-sm text-text-dark">
                                                    Add a course note or update what you have saved.
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveHoleNumber(null);
                                                    holeButtonRefs.current[activeHoleNumber]?.focus();
                                                }}
                                                className="min-h-12 rounded-lg px-3 font-semibold text-vibrant-green hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                                            >
                                                Done
                                            </button>
                                        </div>
                                        <label htmlFor="hole-note-editor" className="sr-only">
                                            Course note for hole {activeHoleNumber}
                                        </label>
                                        <textarea
                                            ref={noteEditorRef}
                                            id="hole-note-editor"
                                            aria-describedby="yardage-note-help"
                                            rows={5}
                                            value={notes[activeHoleNumber] ?? ""}
                                            onChange={(event) => handleNoteChange(activeHoleNumber, event.target.value)}
                                            placeholder="Add a note about this hole..."
                                            disabled={isSaving}
                                            className="mt-4 w-full resize-y rounded-lg border-2 border-gray-300 bg-white px-4 py-3 text-text-dark focus:border-vibrant-green focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:bg-gray-100"
                                        />
                                        <div className="mt-3 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setActiveHoleNumber(activeHoleNumber - 1)}
                                                disabled={activeHoleNumber === 1 || isSaving}
                                                className="min-h-12 rounded-lg border-2 border-vibrant-green px-4 font-semibold text-vibrant-green hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                Previous hole
                                            </button>
                                            <span className="text-sm font-medium text-text-dark" aria-live="polite">
                                                {activeHoleNumber} of 18
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setActiveHoleNumber(activeHoleNumber + 1)}
                                                disabled={activeHoleNumber === 18 || isSaving}
                                                className="min-h-12 rounded-lg border-2 border-vibrant-green px-4 font-semibold text-vibrant-green hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                Next hole
                                            </button>
                                        </div>
                                    </section>
                                )}

                                <div className="space-y-7">
                                    {["Front 9", "Back 9"].map((sectionName, sectionIndex) => {
                                        const sectionHoles = Array.from(
                                            { length: 9 },
                                            (_, index) => sectionIndex * 9 + index + 1,
                                        );

                                        return (
                                            <section key={sectionName} aria-labelledby={`yardage-${sectionIndex}-heading`}>
                                                <h3
                                                    id={`yardage-${sectionIndex}-heading`}
                                                    className="mb-3 text-sm font-bold uppercase tracking-wider text-fairway-green"
                                                >
                                                    {sectionName}
                                                </h3>
                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    {sectionHoles.map((holeNumber) => {
                                                        const note = notes[holeNumber] ?? "";
                                                        const isChanged = note !== (savedNotes[holeNumber] ?? "");

                                                        return (
                                                            <button
                                                                key={holeNumber}
                                                                type="button"
                                                                ref={(element) => {
                                                                    holeButtonRefs.current[holeNumber] = element;
                                                                }}
                                                                onClick={() => setActiveHoleNumber(holeNumber)}
                                                                disabled={isSaving}
                                                                aria-pressed={activeHoleNumber === holeNumber}
                                                                aria-label={`Edit note for hole ${holeNumber}${isChanged ? ", unsaved changes" : ""}`}
                                                                className={`min-h-24 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-60 ${
                                                                    activeHoleNumber === holeNumber
                                                                        ? "border-vibrant-green bg-cream"
                                                                        : "border-light-sand bg-white hover:border-vibrant-green/60 hover:bg-cream/60"
                                                                }`}
                                                            >
                                                                <span className="flex items-center justify-between gap-3">
                                                                    <span className="font-semibold text-fairway-green">
                                                                        Hole {holeNumber}
                                                                    </span>
                                                                    <span className="flex items-center gap-2">
                                                                        {isChanged && (
                                                                            <span className="rounded-full bg-cream px-2 py-1 text-xs font-semibold text-fairway-green">
                                                                                Unsaved
                                                                            </span>
                                                                        )}
                                                                        <span className="text-sm font-semibold text-vibrant-green">
                                                                            {activeHoleNumber === holeNumber ? "Editing" : "Edit"}
                                                                        </span>
                                                                    </span>
                                                                </span>
                                                                <span className="mt-2 block text-sm text-text-dark">
                                                                    {note.trim()
                                                                        ? <span className="line-clamp-2 whitespace-pre-wrap">{note}</span>
                                                                        : isChanged
                                                                          ? "This note will be cleared when you save."
                                                                          : "No note yet"}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </section>
                                        );
                                    })}
                                </div>

                                {changedHoleNumbers.length > 0 && (
                                    <div className="sticky bottom-3 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-light-sand bg-white/95 p-3 shadow-lg backdrop-blur">
                                        <p className="text-sm font-medium text-text-dark" role="status">
                                            {changedHoleNumbers.length} unsaved{" "}
                                            {changedHoleNumbers.length === 1 ? "change" : "changes"}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => void handleSaveChanges()}
                                            disabled={isSaving}
                                            className="min-h-12 w-full rounded-lg bg-vibrant-green px-5 py-3 font-semibold text-white transition-colors hover:bg-fairway-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                        >
                                            {isSaving
                                                ? "Saving..."
                                                : `Save ${changedHoleNumbers.length === 1 ? "change" : "changes"}`}
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                                <h2 className="text-xl font-semibold text-fairway-green">Choose a course</h2>
                                <p className="mt-2 text-text-dark">
                                    Select a saved yardage book or open a course above to start adding hole notes.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}
