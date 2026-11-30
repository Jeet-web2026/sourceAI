import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useInView, useReducedMotion } from "motion/react";
import { ArrowUp, Check, FileText, MousePointer2, Sparkles, Upload } from "lucide-react";

// The stage has a fixed size and is scaled to fit, so cursor positions stay exact.
const W = 960;
const H = 540;
const TOTAL = 21; // seconds

const QUESTION = "What changed from last year, and is anything risky?";
const ANSWER =
    "Payment terms moved from 30 to 45 days, and auto-renewal is new. The 72-hour breach notice also conflicts with your security policy, which requires 24 hours.";

// Where the cursor heads, and when it starts moving there
const CURSOR = [
    { at: 0, x: 430, y: 400 },
    { at: 0.8, x: 105, y: 80 }, // upload
    { at: 4, x: 536, y: 76 }, // analyze
    { at: 10, x: 700, y: 508 }, // chat input
    { at: 13.2, x: 927, y: 508 }, // send
    { at: 15, x: 912, y: 150 },
];
const CLICKS = [2, 5, 11, 14.1];

const CLAUSES = [
    { title: "1. Payment", text: "Invoices are payable within 45 days of receipt.", at: 5.8 },
    { title: "2. Renewal", text: "This agreement renews automatically every 12 months.", at: 6.6 },
    { title: "3. Security", text: "The vendor reports any data breach within 72 hours.", at: 7.4 },
];

const typed = (text: string, time: number, start: number, end: number) =>
    text.slice(0, Math.round(text.length * Math.min(1, Math.max(0, (time - start) / (end - start)))));

export function InteractiveDashboard() {
    const reduceMotion = useReducedMotion();
    const wrapper = useRef<HTMLDivElement>(null);
    const inView = useInView(wrapper, { amount: 0.4 });

    const [scale, setScale] = useState(1);
    const [time, setTime] = useState(reduceMotion ? TOTAL - 0.1 : 0);
    const [playing, setPlaying] = useState(!reduceMotion);

    useEffect(() => {
        const element = wrapper.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    // Collect frame time and re-render about 15 times a second, not on every frame
    const elapsed = useRef(0);

    useAnimationFrame((_, delta) => {
        // pause while off screen or while the mobile menu has locked page scroll
        if (!playing || !inView || document.body.style.overflow === "hidden") return;

        elapsed.current += Math.min(delta, 100);
        if (elapsed.current < 66) return;

        const seconds = elapsed.current / 1000;
        elapsed.current = 0;
        setTime((t) => (t + seconds) % TOTAL);
    });

    const cursor = [...CURSOR].reverse().find((step) => time >= step.at) ?? CURSOR[0];
    const click = CLICKS.find((at) => time >= at && time < at + 0.5);

    const uploaded = time >= 2;
    const progress = Math.min(1, Math.max(0, (time - 2) / 1.5));
    const ready = time >= 3.5;
    const scanning = time >= 5 && time < 8;
    const recalling = time >= 8 && time < 10;
    const recalled = time >= 8;
    const draft = time < 14.1 ? typed(QUESTION, time, 11.2, 13) : "";
    const asked = time >= 14.1;
    const thinking = time >= 14.3 && time < 15.2;
    const answer = typed(ANSWER, time, 15.2, 18.2);

    const status = !uploaded
        ? "Waiting for a document"
        : !ready
            ? "Uploading…"
            : time < 5
                ? "Ready to analyze"
                : scanning
                    ? "Analyzing clauses…"
                    : recalling
                        ? "Reading 2 earlier documents…"
                        : "Analysis complete";

    return (
        <section className="px-4 md:pt-16 pb-10" aria-label="Product demo">
            <div className="mx-auto max-w-6xl">
                <div
                    ref={wrapper}
                    className="relative w-full overflow-hidden rounded-sm border bg-card text-card-foreground shadow-2xl"
                    style={{ aspectRatio: `${W} / ${H}` }}
                >
                    <p className="sr-only">
                        Demo: a vendor agreement is uploaded, analyzed, compared with earlier documents and discussed. {ANSWER}
                    </p>

                    <div
                        aria-hidden="true"
                        className="absolute left-0 top-0 origin-top-left select-none text-[13px]"
                        style={{ width: W, height: H, transform: `scale(${scale})` }}
                        onClick={() => setPlaying((p) => !p)}
                    >
                        {/* Top bar */}
                        <header className="flex h-12 items-center justify-between border-b px-4">
                            <span className="flex items-center gap-2 font-semibold">
                                <Sparkles className="size-4 text-yellow-500" /> Document workspace
                            </span>
                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span
                                    className={`size-2 rounded-full ${scanning || recalling ? "animate-pulse bg-yellow-400" : "bg-green-600"}`}
                                />
                                {status}
                            </span>
                        </header>

                        {/* Library */}
                        <aside className="absolute bottom-0 left-0 top-12 w-[210px] border-r bg-muted/40">
                            <div className="absolute left-3.5 top-3.5 flex h-9 w-[182px] items-center justify-center gap-2 rounded-sm bg-primary font-medium text-primary-foreground">
                                <Upload className="size-4" /> Upload document
                            </div>

                            <div className="absolute inset-x-3.5 top-[66px] space-y-2">
                                <AnimatePresence initial={false}>
                                    {uploaded && (
                                        <motion.div
                                            key="new"
                                            initial={{ opacity: 0, y: -12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="rounded-sm border border-primary/40 bg-background p-2.5"
                                        >
                                            <FileRow name="Vendor 2026.pdf" note={ready ? "New" : `${Math.round(progress * 100)}%`} />
                                            <div className="mt-2 h-1 rounded-full bg-muted">
                                                <div className="h-full rounded-full bg-green-600" style={{ width: `${progress * 100}%` }} />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <p className="pt-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                                    Previous documents
                                </p>
                                {["Vendor 2025.pdf", "Security.docx"].map((name, i) => (
                                    <motion.div
                                        key={name}
                                        animate={{ scale: recalling ? [1, 1.04, 1] : 1 }}
                                        transition={{ duration: 0.9, delay: i * 0.3, repeat: recalling ? Infinity : 0 }}
                                        className={`rounded-sm border p-2.5 transition-colors ${recalling ? "border-yellow-400 bg-yellow-400/15" : "bg-background"}`}
                                    >
                                        <FileRow name={name} note={recalled && !recalling ? "Read" : ""} />
                                    </motion.div>
                                ))}
                            </div>
                        </aside>

                        {/* Document viewer */}
                        <main className="absolute bottom-0 left-[210px] top-12 w-[390px] border-r">
                            <p className="absolute left-4 top-[19px] font-medium">{uploaded ? "Agreement 2026" : "No document open"}</p>
                            <div
                                className={`absolute left-[276px] top-[13px] flex h-[30px] w-[100px] items-center justify-center rounded-sm border font-medium transition-colors ${ready ? "bg-background" : "opacity-40"} ${scanning ? "border-yellow-400" : ""}`}
                            >
                                Analyze
                            </div>

                            <div className="absolute inset-x-4 bottom-4 top-14 overflow-hidden rounded-sm border bg-background p-4">
                                {ready ? (
                                    <div className="space-y-5">
                                        {CLAUSES.map((clause) => (
                                            <div key={clause.title}>
                                                <p className="mb-1.5 font-semibold">{clause.title}</p>
                                                <p className="relative isolate leading-6">
                                                    <motion.span
                                                        className="absolute -inset-x-1.5 -inset-y-0.5 -z-10 origin-left rounded-sm bg-yellow-400/35"
                                                        initial={false}
                                                        animate={{ scaleX: time >= clause.at ? 1 : 0 }}
                                                        transition={{ duration: 0.5 }}
                                                    />
                                                    {clause.text}
                                                </p>
                                                <div className="mt-2.5 space-y-2">
                                                    <div className="h-2 rounded-sm bg-muted" />
                                                    <div className="h-2 w-4/5 rounded-sm bg-muted" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="grid h-full place-items-center text-muted-foreground">
                                        <FileText className={`size-10 ${uploaded ? "animate-pulse" : "opacity-40"}`} />
                                    </div>
                                )}

                                {scanning && (
                                    <div
                                        className="absolute inset-x-0 h-14 border-b-2 border-yellow-400 bg-gradient-to-b from-transparent to-yellow-400/25"
                                        style={{ top: `${((time - 5) / 3) * 100 - 12}%` }}
                                    />
                                )}
                            </div>
                        </main>

                        {/* Discussion */}
                        <div className="absolute bottom-0 left-[600px] right-0 top-12">
                            <p className="absolute left-4 top-[19px] font-medium">Discussion</p>

                            <div className="absolute inset-x-3.5 bottom-[66px] top-14 flex flex-col justify-end gap-3">
                                {!asked && (
                                    <p className="m-auto max-w-[220px] text-center text-muted-foreground">
                                        Ask about this document or anything you uploaded before.
                                    </p>
                                )}
                                {asked && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="ml-10 self-end rounded-sm rounded-br-sm bg-primary px-3.5 py-2.5 text-primary-foreground"
                                    >
                                        {QUESTION}
                                    </motion.div>
                                )}
                                {thinking && (
                                    <div className="flex gap-1.5 self-start rounded-sm bg-muted px-3.5 py-3">
                                        {[0, 1, 2].map((i) => (
                                            <motion.span
                                                key={i}
                                                className="size-1.5 rounded-full bg-muted-foreground"
                                                animate={{ y: [0, -4, 0] }}
                                                transition={{ duration: 0.6, delay: i * 0.12, repeat: Infinity }}
                                            />
                                        ))}
                                    </div>
                                )}
                                {answer && (
                                    <div className="mr-6 self-start rounded-sm rounded-bl-sm bg-muted px-3.5 py-2.5 leading-5">
                                        {answer}
                                    </div>
                                )}
                                {time >= 18.4 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {["2026 · §1–3", "2025 · §1", "Policy · §4"].map((source, i) => (
                                            <motion.span
                                                key={source}
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: i * 0.15 }}
                                                className="flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-[11px]"
                                            >
                                                <Check className="size-3 text-green-600" /> {source}
                                            </motion.span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div
                                className={`absolute left-3.5 top-[441px] flex h-[38px] w-[286px] items-center overflow-hidden whitespace-nowrap rounded-sm border bg-background px-3 ${time >= 11 && !asked ? "border-primary" : ""}`}
                            >
                                {/* justify-end keeps the newest letters visible */}
                                <span className={`flex w-full ${draft.length > 38 ? "justify-end" : ""}`}>
                                    {draft || <span className="text-muted-foreground">Ask a question…</span>}
                                </span>
                            </div>
                            <div className="absolute left-[308px] top-[441px] grid size-[38px] place-items-center rounded-sm bg-primary text-primary-foreground">
                                <ArrowUp className="size-4" />
                            </div>
                        </div>

                        {/* Animated cursor: the arrow tip sits on the target point */}
                        {!reduceMotion && (
                            <motion.div
                                className="pointer-events-none absolute left-0 top-0 z-20"
                                initial={false}
                                animate={{ x: cursor.x, y: cursor.y }}
                                transition={{ duration: 0.9, ease: [0.45, 0, 0.2, 1] }}
                            >
                                {click !== undefined && (
                                    <motion.span
                                        key={click}
                                        className="absolute -left-4 -top-4 size-8 rounded-full border-2 border-yellow-400"
                                        initial={{ scale: 0.2, opacity: 1 }}
                                        animate={{ scale: 1.8, opacity: 0 }}
                                        transition={{ duration: 0.5 }}
                                    />
                                )}
                                <motion.div animate={{ scale: click !== undefined ? 0.8 : 1 }}>
                                    <MousePointer2 className="-ml-1 -mt-1 size-6 fill-yellow-400 text-black drop-shadow" />
                                </motion.div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

function FileRow({ name, note }: { name: string; note: string }) {
    return (
        <div className="flex items-center gap-2">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="flex-1 truncate text-xs">{name}</span>
            <span className="text-[10px] text-muted-foreground">{note}</span>
        </div>
    );
}