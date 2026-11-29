import { Fragment, useEffect, useRef, useState } from "react";
import { Binary, Database, FileUp, MessageSquare, Pause, Play, Quote, ScanText, Scissors, Search, Sparkles } from "lucide-react";
import { motion, MotionConfig, useInView, useReducedMotion } from "motion/react";

const flows = {
    Indexing: [
        { icon: FileUp, name: "Upload", text: "A file is received and queued for processing.", sample: { file: "vendor-2026.pdf", status: "queued" } },
        { icon: ScanText, name: "Parse", text: "Text is extracted along with page and section positions.", sample: { page: 3, section: "Payment", text: "Invoices are payable within 45 days…" } },
        { icon: Scissors, name: "Chunk", text: "Long text is split into overlapping passages to keep context.", sample: { chunk: 12, overlap: true, page: 3 } },
        { icon: Binary, name: "Embed", text: "Each passage becomes a vector that represents its meaning.", sample: { chunk: 12, vector: "[0.021, -0.443, 0.187, …]" } },
        { icon: Database, name: "Store", text: "Vectors are saved with their source details for later search.", sample: { chunk: 12, source: "vendor-2026.pdf", page: 3 } },
    ],
    Answering: [
        { icon: MessageSquare, name: "Ask", text: "A question arrives in plain language.", sample: { question: "When are invoices due?" } },
        { icon: Binary, name: "Embed", text: "The question is turned into a vector in the same way as the passages.", sample: { vector: "[0.019, -0.401, 0.202, …]" } },
        { icon: Search, name: "Retrieve", text: "The closest passages are found across new and earlier documents.", sample: { matches: ["vendor-2026.pdf p.3", "vendor-2025.pdf p.3"] } },
        { icon: Sparkles, name: "Generate", text: "A language model writes an answer using the retrieved passages.", sample: { context_passages: 2, task: "answer with citations" } },
        { icon: Quote, name: "Cite", text: "The reply is returned with links back to its sources.", sample: { answer: "Within 45 days of receipt.", sources: ["vendor-2026.pdf p.3"] } },
    ],
};

type Flow = keyof typeof flows;

const ease = [0.22, 1, 0.36, 1] as const;

export function TechPipeline() {
    const reduceMotion = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const inView = useInView(ref, { amount: 0.3 });

    const [flow, setFlow] = useState<Flow>("Indexing");
    const [step, setStep] = useState(0);
    const [autoplay, setAutoplay] = useState(true);
    const [hovered, setHovered] = useState(false);

    const steps = flows[flow];
    const running = autoplay && inView && !hovered && !reduceMotion;

    // Walk through each stage, then switch to the other flow
    useEffect(() => {
        if (!running) return;
        const timer = setTimeout(() => {
            if (step < steps.length - 1) {
                setStep(step + 1);
            } else {
                setFlow(flow === "Indexing" ? "Answering" : "Indexing");
                setStep(0);
            }
        }, 2800);
        return () => clearTimeout(timer);
    }, [running, step, steps.length, flow]);

    // A manual choice pauses the walkthrough so it can be read
    const inspect = (nextFlow: Flow, nextStep: number) => {
        setFlow(nextFlow);
        setStep(nextStep);
        setAutoplay(false);
    };

    return (
        <MotionConfig reducedMotion="user">
            <section ref={ref} className="w-full px-6 md:pb-20 pb-15 md:pt-10">
                <div className="mx-auto max-w-6xl">
                    <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Under the hood</p>
                    <h2 className="mt-3 font-serif text-4xl leading-[1.1] tracking-tight text-foreground sm:text-5xl">
                        How your files become <em className="text-muted-foreground">grounded answers.</em>
                    </h2>
                    <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
                        SourceSense uses retrieval-augmented generation (RAG). Select any stage to inspect it.
                    </p>

                    <div className="mt-10 flex flex-wrap items-center gap-2">
                        {(Object.keys(flows) as Flow[]).map((name) => (
                            <button
                                key={name}
                                type="button"
                                onClick={() => inspect(name, 0)}
                                aria-pressed={flow === name}
                                className="rounded-sm border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                            >
                                {name}
                            </button>
                        ))}
                        {!reduceMotion && (
                            <button
                                type="button"
                                onClick={() => setAutoplay((a) => !a)}
                                aria-label={autoplay ? "Pause walkthrough" : "Play walkthrough"}
                                className="ml-auto grid size-9 place-items-center rounded-full border hover:bg-muted"
                            >
                                {autoplay ? <Pause className="size-4" /> : <Play className="size-4" />}
                            </button>
                        )}
                    </div>

                    <div
                        className="mt-5 min-h-[420px] rounded-sm border bg-card p-6 text-card-foreground sm:p-8"
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
                        onPointerLeave={() => setHovered(false)}
                    >
                        {/* Pipeline: a row on desktop, a column on mobile */}
                        <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:gap-0">
                            {steps.map(({ icon: Icon, name }, i) => (
                                // keyed by position, so switching flows updates the nodes without remounting them
                                <Fragment key={i}>
                                    {i > 0 && (
                                        <div className="relative hidden h-0.5 flex-1 bg-muted md:block" aria-hidden="true">
                                            <span
                                                className={`absolute inset-0 origin-top bg-yellow-400 transition-transform duration-700 ease-in-out motion-reduce:transition-none md:origin-left ${i <= step ? "scale-100" : "scale-y-0 md:scale-x-0 md:scale-y-100"}`}
                                            />
                                            {i === step && !reduceMotion && (
                                                <motion.span
                                                    key={`${flow}-${step}`}
                                                    className="absolute -ml-[3px] -mt-[3px] size-2 rounded-sm bg-yellow-400"
                                                    initial={{ left: "0%", top: "0%", opacity: 0 }}
                                                    animate={{ left: "100%", top: "100%", opacity: [0, 1, 1, 0] }}
                                                    transition={{ duration: 0.7, ease: "easeInOut" }}
                                                />
                                            )}
                                        </div>
                                    )}
                                    <motion.button
                                        type="button"
                                        onClick={() => inspect(flow, i)}
                                        aria-current={i === step ? "step" : undefined}
                                        initial={false}
                                        animate={{ scale: i === step ? 1.08 : 1 }}
                                        whileHover={{ y: -4 }}
                                        whileTap={{ scale: 0.97 }}
                                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                        className={`flex w-full flex-col items-center rounded-sm border p-4 text-sm font-medium transition-[color,background-color,border-color,box-shadow] duration-500 last:col-span-2 md:w-28 md:shrink-0 ${i === step ? "border-yellow-400 bg-primary text-primary-foreground shadow-lg" : "bg-background hover:border-yellow-400"}`}
                                    >
                                        <motion.span
                                            key={`${flow}-${name}`}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: i * 0.04, ease }}
                                            className="flex flex-col items-center gap-2"
                                        >
                                            <Icon className="size-5" aria-hidden="true" />
                                            {name}
                                        </motion.span>
                                    </motion.button>
                                </Fragment>
                            ))}
                        </div>

                        {/* Inspector: all panels share one grid cell and cross-fade, so the height never jumps */}
                        <div className="mt-8 grid border-t pt-8">
                            {(Object.keys(flows) as Flow[]).flatMap((name) =>
                                flows[name].map((item, i) => {
                                    const shown = name === flow && i === step;
                                    return (
                                        <motion.div
                                            key={`${name}-${item.name}`}
                                            initial={false}
                                            animate={shown
                                                ? { opacity: 1, y: 0, visibility: "visible" }
                                                : { opacity: 0, y: 8, transitionEnd: { visibility: "hidden" } }}
                                            transition={{ duration: shown ? 0.45 : 0.2, delay: shown ? 0.15 : 0, ease }}
                                            aria-hidden={!shown}
                                            className="col-start-1 row-start-1 grid min-w-0 gap-6 md:grid-cols-2"
                                        >
                                            <div>
                                                <p className="font-mono text-xs text-muted-foreground">Step {i + 1} of {flows[name].length}</p>
                                                <h3 className="mt-2 font-serif text-2xl">{item.name}</h3>
                                                <p className="mt-2 leading-7 text-muted-foreground">{item.text}</p>
                                            </div>
                                            <pre className="min-h-48 min-w-0 overflow-x-auto rounded-sm bg-neutral-950 p-5 font-mono text-xs leading-6 text-green-300">
                                                {JSON.stringify(item.sample, null, 2)}
                                            </pre>
                                        </motion.div>
                                    );
                                }),
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}