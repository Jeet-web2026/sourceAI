import { useEffect, useRef, useState } from "react";
import { FileSearch, GitCompare, Pause, Play, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useInView, useReducedMotion } from "motion/react";

type Kind = "answer" | "change" | "risk";

const kinds = {
    answer: { icon: FileSearch, label: "Cited answers" },
    change: { icon: GitCompare, label: "Document changes" },
    risk: { icon: TriangleAlert, label: "Risks to review" },
} as const;

const cases: { name: string; title: string; problem: string; events: { kind: Kind; title: string; text: string }[] }[] = [
    {
        name: "Legal",
        title: "Review a renewed contract without rereading it all.",
        problem: "Small wording changes between versions are easy to miss before signing.",
        events: [
            { kind: "change", title: "Payment terms changed", text: "30 days in the 2025 agreement, 45 days in the 2026 draft." },
            { kind: "risk", title: "Auto-renewal added", text: "The draft now renews every 12 months. Check the notice rules." },
            { kind: "answer", title: "When can we cancel?", text: "Answered with the termination clause cited for you to verify." },
        ],
    },
    {
        name: "HR",
        title: "Answer policy questions from the latest handbook.",
        problem: "The same questions reach HR repeatedly, and old copies cause confusion.",
        events: [
            { kind: "answer", title: "How much leave carries over?", text: "Answered from the leave policy, with the section attached." },
            { kind: "change", title: "Remote work policy updated", text: "The new version changes how many office days are expected." },
            { kind: "risk", title: "Two policies disagree", text: "The handbook and the travel guide give different claim deadlines." },
        ],
    },
    {
        name: "Finance",
        title: "Check invoices against the agreed terms.",
        problem: "Matching each invoice to its contract by hand takes time.",
        events: [
            { kind: "risk", title: "Due date mismatch", text: "Invoice asks for 15 days, but the contract allows 45." },
            { kind: "change", title: "Rate differs from last order", text: "The unit price is higher than on the earlier purchase order." },
            { kind: "answer", title: "Is a late fee allowed?", text: "Answered with the matching contract clause cited." },
        ],
    },
];

export function UseCases() {
    const reduceMotion = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const inView = useInView(ref, { amount: 0.3 });

    const [index, setIndex] = useState(0);
    const [step, setStep] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [hovered, setHovered] = useState(false);
    const [enabled, setEnabled] = useState<Record<Kind, boolean>>({ answer: true, change: true, risk: true });

    const current = cases[index];
    const total = current.events.length;
    const visible = reduceMotion ? total : step;
    const running = playing && inView && !reduceMotion;

    // Events arrive one by one, then the next use case starts. Hovering holds the current one.
    useEffect(() => {
        if (!running || (step >= total && hovered)) return;
        const timer = setTimeout(
            () => {
                if (step < total) {
                    setStep(step + 1);
                } else {
                    setIndex((index + 1) % cases.length);
                    setStep(0);
                }
            },
            step < total ? 1300 : 3500,
        );
        return () => clearTimeout(timer);
    }, [running, hovered, step, total, index]);

    const choose = (i: number) => {
        setIndex(i);
        setStep(0);
    };

    return (
        <MotionConfig reducedMotion="user">
            <section ref={ref} className="w-full px-6 md:pb-20 pb-15 md:pt-10 pt-15 scroll-mt-24" id="problem-to-solve">
                <div className="mx-auto max-w-6xl">
                    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                        <h2 className="font-serif text-4xl leading-[1.1] tracking-tight text-foreground sm:text-5xl">
                            Real document work.
                            <em className="block text-muted-foreground">Solved as you watch.</em>
                        </h2>
                        <p className="max-w-sm leading-7 text-muted-foreground">
                            Pick a team and see how SourceSense turns a pile of files into answers, changes and risks.
                        </p>
                    </div>

                    <div className="mt-10 flex flex-wrap items-center gap-2">
                        {cases.map((item, i) => (
                            <button
                                key={item.name}
                                type="button"
                                onClick={() => choose(i)}
                                aria-pressed={index === i}
                                className="rounded-sm cursor-pointer border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                            >
                                {item.name}
                            </button>
                        ))}
                        {!reduceMotion && (
                            <button
                                type="button"
                                onClick={() => setPlaying((p) => !p)}
                                aria-label={playing ? "Pause animation" : "Play animation"}
                                className="ml-auto grid size-9 place-items-center rounded-full border hover:bg-muted"
                            >
                                {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                            </button>
                        )}
                    </div>

                    <div
                        className="mt-5 grid gap-5 md:grid-cols-2"
                        onPointerEnter={() => setHovered(true)}
                        onPointerLeave={() => setHovered(false)}
                    >
                        {/* Live activity feed */}
                        <div className="min-h-[430px] rounded-sm border bg-card p-6 text-card-foreground">
                            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                <span className={`size-2 rounded-full ${visible < total && running ? "animate-pulse bg-yellow-400" : "bg-green-600"}`} />
                                {visible < total ? "Reading documents…" : "Review ready"}
                            </p>
                            <ul className="mt-4 space-y-3">
                                <AnimatePresence mode="popLayout">
                                    {current.events.slice(0, visible).map((event) => {
                                        const { icon: Icon } = kinds[event.kind];
                                        const on = enabled[event.kind];
                                        return (
                                            <motion.li
                                                key={`${current.name}-${event.title}`}
                                                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                                                animate={{ opacity: on ? 1 : 0.4, y: 0, scale: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="flex gap-4 rounded-sm border bg-background p-4"
                                            >
                                                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
                                                    <Icon className="size-5" aria-hidden="true" />
                                                </span>
                                                <div className="flex-1">
                                                    <p className="flex justify-between gap-3 text-sm font-semibold">
                                                        {event.title}
                                                        {!on && <span className="text-xs font-normal">muted</span>}
                                                    </p>
                                                    <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{event.text}</p>
                                                </div>
                                            </motion.li>
                                        );
                                    })}
                                </AnimatePresence>
                            </ul>
                            {visible < total && (
                                <div className="mt-3 space-y-2 rounded-sm border border-dashed p-4" aria-hidden="true">
                                    {["w-full", "w-2/3"].map((width) => (
                                        <div key={width} className={`h-2 animate-pulse rounded bg-muted ${width}`} />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* The problem and alert controls */}
                        <div className="flex flex-col rounded-sm border bg-card p-8 text-card-foreground">
                            <motion.div key={current.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{current.name} use case</p>
                                <h3 className="mt-4 font-serif text-3xl leading-tight">{current.title}</h3>
                                <p className="mt-4 leading-7 text-muted-foreground">
                                    <strong className="text-foreground">The problem: </strong>
                                    {current.problem}
                                </p>
                            </motion.div>

                            <div className="mt-auto space-y-2 pt-8">
                                {(Object.keys(kinds) as Kind[]).map((kind) => {
                                    const { icon: Icon, label } = kinds[kind];
                                    const on = enabled[kind];
                                    return (
                                        <button
                                            key={kind}
                                            type="button"
                                            role="switch"
                                            aria-checked={on}
                                            onClick={() => setEnabled((e) => ({ ...e, [kind]: !e[kind] }))}
                                            className={`flex w-full items-center gap-3 rounded-sm border p-3 text-sm transition-colors ${on ? "border-yellow-200" : "bg-muted/50"}`}
                                        >
                                            <Icon className="size-4" aria-hidden="true" />
                                            <span className="flex-1 text-left">{label}</span>
                                            <span className={`flex h-5 w-9 rounded-full p-0.5 ${on ? "justify-end bg-green-600" : "justify-start bg-muted-foreground/40"}`}>
                                                <motion.span layout className="size-4 rounded-full bg-white" />
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}