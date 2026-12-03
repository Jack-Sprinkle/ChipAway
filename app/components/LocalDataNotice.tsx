import Link from "next/link";

export default function LocalDataNotice() {
    return (
        <aside className="rounded-xl border border-light-sand bg-cream p-4 text-left text-sm text-text-dark" aria-label="Local data storage">
            <p>
                Your rounds, practice sessions, and course notes are stored in this browser only. They are not synced or backed up, and clearing
                browser storage may remove them.{" "}
                <Link href="/privacy-policy" className="font-semibold text-vibrant-green underline underline-offset-2">
                    Privacy details
                </Link>
            </p>
        </aside>
    );
}
