import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, FileWarning, LoaderCircle, RotateCcw, SearchX } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const items = [
    {
        icon: SearchX,
        problem: "Answers are buried",
        quote: "“Which file mentions the payment terms?”",
        pain: "You open files one by one and search for the right words.",
        result: "Found with its source",
        summary: "Net 45 days · Vendor 2026, section 1",
        gain: "Ask in plain English and open the cited passage to verify it.",
    },
    {
        icon: Clock,
        problem: "Changes slip through",
        quote: "“Is this the same as last year's version?”",
        pain: "Comparing two long documents by eye is slow and easy to get wrong.",
        result: "Differences highlighted",
        summary: "Payment moved from 30 to 45 days",
        gain: "The new file is read against earlier ones, so changes stand out.",
    },
    {
        icon: FileWarning,
        problem: "Risks surface late",
        quote: "“Nobody noticed that clause until now.”",
        pain: "A conflict with your policy can sit unseen inside a signed file.",
        result: "Risk flagged for review",
        summary: "72-hour notice vs your 24-hour policy",
        gain: "Conflicts are raised early, so your team can discuss them first.",
    },
];

const card = "flex min-h-24 w-full items-start gap-3.5 rounded-sm border bg-card p-4 text-left text-card-foreground transition-colors";

export function ProblemSolution() {
    const [solved, setSolved] = useState<number[]>([]);
    const [queue, setQueue] = useState<number[]>([]);
    const [active, setActive] = useState<number | null>(null);

    const current = queue[0];
    const busy = current !== undefined;
    const done = solved.length === items.length;

    // Solve queued problems one at a time
    useEffect(() => {
        if (current === undefined) return;
        const timer = setTimeout(() => {
            setSolved((s) => (s.includes(current) ? s : [...s, current]));
            setQueue((q) => q.slice(1));
        }, 900);
        return () => clearTimeout(timer);
    }, [current]);

    const select = (i: number) => {
        setActive(i);
        if (!solved.includes(i)) setQueue((q) => (q.includes(i) ? q : [...q, i]));
    };

    const runAll = () => {
        if (done) {
            setSolved([]);
            setActive(null);
            return;
        }
        setActive(null);
        setQueue(items.map((_, i) => i).filter((i) => !solved.includes(i)));
    };

    return (
        <MotionConfig reducedMotion="user">
            <section className="w-full px-6 md:py-20 pt-5 scroll-mt-24" id="how-it-works">
                <div className="mx-auto max-w-6xl">
                    <h2 className="text-center font-serif text-4xl tracking-tight text-foreground sm:text-5xl text-left md:text-center">
                        From document chaos <em className="text-muted-foreground">to clear answers.</em>
                    </h2>
                    <p className="mt-4 md:text-center text-left text-muted-foreground">
                        Pick a problem, or press the arrow to solve them all.
                    </p>

                    <div className="mt-12 grid items-center gap-3 md:grid-cols-[1fr_96px_1fr]">
                        <p className="text-sm font-medium text-red-600 md:col-start-1 md:row-start-1">Without SourceSense</p>
                        <p className="hidden text-sm font-medium text-green-700 md:col-start-3 md:row-start-1 md:block">With SourceSense</p>

                        {/* Problems */}
                        <div className="grid gap-3 md:col-start-1 md:row-start-2">
                            {items.map(({ icon: Icon, problem, quote, pain }, i) => (
                                <motion.button
                                    key={problem}
                                    type="button"
                                    onClick={() => select(i)}
                                    aria-pressed={active === i}
                                    whileHover={{ x: 6 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={`${card} ${active === i ? "border-red-400 bg-red-500/5" : "hover:border-red-300"}`}
                                >
                                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-red-500/10 text-red-600">
                                        <Icon className="size-4" aria-hidden="true" />
                                    </span>
                                    <span className="block">
                                        <span className="block text-sm font-semibold">{problem}</span>
                                        <span className="mt-1 block text-[13px] text-muted-foreground">{quote}</span>
                                        {active === i && (
                                            <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 block text-[13px]">
                                                {pain}
                                            </motion.span>
                                        )}
                                    </span>
                                </motion.button>
                            ))}
                        </div>

                        {/* Run button */}
                        <div className="flex justify-center py-3 md:col-start-2 md:row-start-2">
                            <motion.button
                                type="button"
                                onClick={runAll}
                                disabled={busy}
                                aria-label={done ? "Reset" : "Solve all with SourceSense"}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                animate={{ rotate: 45, boxShadow: busy || done ? "0 0 0 0px rgba(250,204,21,0)" : ["0 0 0 0px rgba(250,204,21,0.7)", "0 0 0 14px rgba(250,204,21,0)"] }}
                                transition={{ boxShadow: { duration: 1.4, repeat: busy || done ? 0 : Infinity } }}
                                className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"
                            >
                                <span className="-rotate-45">
                                    {busy ? (
                                        <LoaderCircle className="size-5 animate-spin" />
                                    ) : done ? (
                                        <RotateCcw className="size-5" />
                                    ) : (
                                        <ArrowRight className="size-5 rotate-90 md:rotate-0" />
                                    )}
                                </span>
                            </motion.button>
                        </div>

                        <p className="text-sm font-medium text-green-700 md:hidden">With SourceSense</p>

                        {/* Results */}
                        <div className="grid gap-3 md:col-start-3 md:row-start-2" aria-live="polite">
                            {items.map(({ problem, result, summary, gain }, i) => {
                                const isSolved = solved.includes(i);
                                const isRunning = current === i;

                                return (
                                    <motion.button
                                        key={problem}
                                        type="button"
                                        onClick={() => select(i)}
                                        whileHover={{ x: -6 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`${card} relative overflow-hidden ${!isSolved ? "border-dashed" : active === i ? "border-green-500 bg-green-500/5" : "hover:border-green-400"}`}
                                    >
                                        <span className={`grid size-9 shrink-0 place-items-center rounded-full ${isSolved ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"}`}>
                                            {isRunning ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}
                                        </span>
                                        <AnimatePresence mode="wait" initial={false}>
                                            <motion.span
                                                key={isSolved ? "solved" : "waiting"}
                                                initial={{ opacity: 0, x: -16 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0 }}
                                                className="block"
                                            >
                                                <span className="block text-sm font-semibold">
                                                    {isSolved ? result : isRunning ? "Reading documents…" : "Waiting"}
                                                </span>
                                                <span className="mt-1 block text-[13px] text-muted-foreground">
                                                    {isSolved ? summary : `See what changes for “${problem.toLowerCase()}”`}
                                                </span>
                                                {isSolved && active === i && <span className="mt-2 block text-[13px]">{gain}</span>}
                                            </motion.span>
                                        </AnimatePresence>
                                        {isRunning && (
                                            <motion.span
                                                className="absolute bottom-0 left-0 h-1 w-full origin-left bg-yellow-400"
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{ duration: 0.9, ease: "linear" }}
                                            />
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}