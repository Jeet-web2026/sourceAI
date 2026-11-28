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

export function TechPipeline() {
    const reduceMotion = useReducedMotion();
    const ref = useRef<HTMLElement>(null);
    const inView = useInView(ref, { amount: 0.3 });

    const [flow, setFlow] = useState<Flow>("Indexing");
    const [step, setStep] = useState(0);
    const [autoplay, setAutoplay] = useState(true);

    const steps = flows[flow];
    const active = steps[step];
    const running = autoplay && inView && !reduceMotion;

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
        }, 2400);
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
            <section ref={ref} className="w-full px-6 pb-20 pt-10">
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

                    <div className="mt-5 rounded-sm border bg-card p-6 text-card-foreground sm:p-8">
                        {/* Pipeline: a row on desktop, a column on mobile */}
                        <div className="flex flex-col items-center md:flex-row">
                            {steps.map(({ icon: Icon, name }, i) => (
                                <Fragment key={`${flow}-${name}`}>
                                    {i > 0 && (
                                        <div className={`relative h-8 w-0.5 transition-colors md:h-0.5 md:w-auto md:flex-1 ${i <= step ? "bg-yellow-400" : "bg-muted"}`} aria-hidden="true">
                                            {i === step && !reduceMotion && (
                                                <motion.span
                                                    className="absolute -ml-[3px] -mt-[3px] size-2 rounded-sm bg-yellow-400"
                                                    animate={{ left: ["0%", "100%"], top: ["0%", "100%"] }}
                                                    transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                                                />
                                            )}
                                        </div>
                                    )}
                                    <motion.button
                                        type="button"
                                        onClick={() => inspect(flow, i)}
                                        aria-current={i === step ? "step" : undefined}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0, scale: i === step ? 1.08 : 1 }}
                                        whileHover={{ y: -4 }}
                                        transition={{ delay: i * 0.05 }}
                                        className={`flex w-28 shrink-0 flex-col items-center gap-2 rounded-sm border p-4 text-sm font-medium transition-colors ${i === step ? "border-yellow-400 bg-primary text-primary-foreground shadow-lg" : "bg-background hover:border-yellow-400"}`}
                                    >
                                        <Icon className="size-5" aria-hidden="true" />
                                        {name}
                                    </motion.button>
                                </Fragment>
                            ))}
                        </div>

                        {/* Inspector */}
                        <motion.div
                            key={`${flow}-${step}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-8 grid gap-6 border-t pt-8 md:grid-cols-2"
                        >
                            <div>
                                <p className="font-mono text-xs text-muted-foreground">Step {step + 1} of {steps.length}</p>
                                <h3 className="mt-2 font-serif text-2xl">{active.name}</h3>
                                <p className="mt-2 leading-7 text-muted-foreground">{active.text}</p>
                            </div>
                            <pre className="min-h-36 overflow-x-auto rounded-sm bg-neutral-950 p-5 font-mono text-xs leading-6 text-green-300">
                                {JSON.stringify(active.sample, null, 2)}
                            </pre>
                        </motion.div>
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}