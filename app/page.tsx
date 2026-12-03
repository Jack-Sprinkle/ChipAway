import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import LocalDataNotice from "./components/LocalDataNotice";

export const metadata: Metadata = {
    title: "Track Rounds, Practice, and Course Notes | Chip Away Golf",
    description:
        "Track golf rounds, notice practice patterns, and keep course notes with Chip Away Golf's local-first golf toolkit.",
    alternates: {
        canonical: "/",
    },
};

const toolkitFeatures = [
    {
        title: "Track your rounds",
        status: "Available",
        description: "Keep score hole by hole, record the details that matter, and pick up an in-progress round later.",
        href: "/toolkit/round/new",
        linkLabel: "Start a round",
    },
    {
        title: "See your tendencies",
        status: "Available",
        description: "Review scoring and practice patterns as you record more rounds and shots.",
        href: "/toolkit/stats",
        linkLabel: "Explore your stats",
    },
    {
        title: "Keep course notes",
        status: "Available",
        description: "Save your own hole-by-hole notes and revisit them the next time you play.",
        href: "/toolkit/yardage-books",
        linkLabel: "Open yardage books",
    },
    {
        title: "Build a plan before you play",
        status: "In development",
        description: "We’re working toward a pre-round plan informed by your recent rounds, practice tendencies, and course notes.",
    },
];

const principles = [
    {
        title: "Progress over perfection",
        description: "Use your history to notice patterns, not to judge yourself by one score or one swing.",
    },
    {
        title: "Learn from every course",
        description: "Keep the small details you discover so the next round at a familiar course feels a little less unfamiliar.",
    },
    {
        title: "Tools that stay out of the way",
        description: "Your round, practice, and course notes stay in this browser. No account or GPS tracking is required.",
    },
];

export default function HomePage() {
    return (
        <main className="min-h-screen bg-cream text-text-dark">
            <section className="px-6 pt-4 pb-20 md:pt-7 md:pb-28">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col items-center">
                        <Image
                            src="/brand/CAG_full_logo_simple.svg"
                            alt="Chip Away Golf"
                            width={750}
                            height={500}
                            className="mb-8 rounded-lg"
                            priority
                        />
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-vibrant-green">Rounds · practice · course notes</p>
                        <h1 className="mb-4 max-w-4xl text-center text-3xl font-bold text-fairway-green md:text-5xl">
                            Record rounds. Notice patterns. Learn the courses you play.
                        </h1>
                        <p className="mb-5 text-lg font-semibold text-fairway-green md:text-xl">Golf is hard. Enjoy it anyway.</p>
                        <p className="mb-8 max-w-2xl text-center text-lg leading-relaxed md:text-xl">
                            Keep score, record practice tendencies, and save notes for the courses you play. Start with one tool and use what helps.
                        </p>

                        <div className="flex flex-col gap-4 sm:flex-row">
                            <Link
                                href="/toolkit/round/new"
                                className="min-h-12 rounded-lg bg-fairway-green px-8 py-3 text-center font-semibold text-white transition-colors hover:bg-vibrant-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                            >
                                Start a round
                            </Link>
                            <Link
                                href="/toolkit"
                                className="min-h-12 rounded-lg border-2 border-fairway-green px-8 py-3 text-center font-semibold text-fairway-green transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fairway-green"
                            >
                                Browse the toolkit
                            </Link>
                        </div>
                        <div className="mt-6 w-full max-w-2xl">
                            <LocalDataNotice />
                        </div>
                    </div>
                </div>
            </section>

            <section id="toolkit" className="bg-white px-6 py-18 md:py-20">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-3xl mb-10">
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-vibrant-green">Tools available today</p>
                        <h2 className="mb-5 text-3xl font-bold text-fairway-green md:text-4xl">Useful on the course, between rounds, and at practice.</h2>
                        <p className="text-lg leading-relaxed">
                            Start with the tool you need today. Stats and patterns become more useful as you record rounds and practice shots.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {toolkitFeatures.map((feature) => (
                            <article key={feature.title} className="flex flex-col rounded-xl border border-light-sand bg-cream p-6">
                                <span
                                    className={`mb-4 self-start rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                                        feature.href ? "bg-white text-vibrant-green" : "bg-warm-gold/30 text-fairway-green"
                                    }`}
                                >
                                    {feature.status}
                                </span>
                                <h3 className="mb-3 text-xl font-bold text-fairway-green">{feature.title}</h3>
                                <p className="flex-1 leading-relaxed">{feature.description}</p>
                                {feature.href && (
                                    <Link href={feature.href} className="mt-5 inline-flex font-semibold text-vibrant-green underline underline-offset-4">
                                        {feature.linkLabel} →
                                    </Link>
                                )}
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="px-6 py-18 md:py-20">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.8fr_1fr] gap-10 items-start">
                    <div>
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-vibrant-green">The approach</p>
                        <h2 className="mb-5 text-3xl font-bold text-fairway-green md:text-4xl">Make the game easier to learn, not harder to enjoy.</h2>
                        <p className="text-lg leading-relaxed">
                            A score tells part of the story. Your practice and course notes add context. We believe good tools can help you connect
                            those pieces without adding noise to the game.
                        </p>
                    </div>

                    <div className="space-y-5">
                        {principles.map((principle) => (
                            <div key={principle.title} className="border-l-4 border-warm-gold py-1 pl-5">
                                <h3 className="text-xl font-bold text-fairway-green mb-2">{principle.title}</h3>
                                <p className="leading-relaxed">{principle.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-fairway-green px-6 py-16 text-text-light">
                <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_auto] gap-8 items-center">
                    <div>
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-warm-gold">Start with a round</p>
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">Build your game, one shot at a time.</h2>
                        <p className="max-w-2xl text-lg leading-relaxed">
                            Keep score, log practice shots, or save your own notes for a course you play.
                        </p>
                    </div>

                    <Link
                        href="/toolkit/round/new"
                        className="rounded-lg bg-warm-gold px-8 py-3 text-center font-bold text-text-dark transition-colors hover:bg-light-sand"
                    >
                        Start a round
                    </Link>
                </div>
            </section>
        </main>
    );
}
