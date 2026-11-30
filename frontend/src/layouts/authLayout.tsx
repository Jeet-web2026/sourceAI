import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import Logo from "../components/base/header/logo";

export function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4-3.1Z" />
            <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.43-3.43C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.87 8.87 4.76 12 4.76Z" />
        </svg>
    );
}

export function OrDivider() {
    return (
        <div className="flex items-center gap-3 text-sm text-zinc-500" role="separator">
            <span className="h-px flex-1 bg-zinc-200" />
            or
            <span className="h-px flex-1 bg-zinc-200" />
        </div>
    );
}

const QUESTION = "What is our refund policy for annual plans?";
const ANSWER =
    "Annual plans can be refunded in full within 14 days of purchase. After that, refunds are prorated for unused full months.";
const WORDS = ANSWER.split(" ");
const SOURCES = ["Billing-policy-2026.pdf, page 4", "Support-handbook.docx, section 2.3"];

/** stage: 0 empty, 1 question, 2 thinking, 3 answering, 4 sources shown */
function ProductPanel() {
    const [stage, setStage] = useState(0);
    const [wordCount, setWordCount] = useState(0);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setStage(4);
            setWordCount(WORDS.length);
            return;
        }

        const timers: ReturnType<typeof setTimeout>[] = [];
        let interval: ReturnType<typeof setInterval> | undefined;
        const typingMs = WORDS.length * 60;

        const run = () => {
            setStage(0);
            setWordCount(0);
            timers.push(setTimeout(() => setStage(1), 500));
            timers.push(setTimeout(() => setStage(2), 1500));
            timers.push(
                setTimeout(() => {
                    setStage(3);
                    let n = 0;
                    interval = setInterval(() => {
                        n += 1;
                        setWordCount(n);
                        if (n >= WORDS.length && interval) clearInterval(interval);
                    }, 60);
                }, 2800)
            );
            timers.push(setTimeout(() => setStage(4), 2800 + typingMs + 300));
            timers.push(setTimeout(run, 2800 + typingMs + 6000)); // hold, then loop
        };

        run();
        return () => {
            timers.forEach(clearTimeout);
            if (interval) clearInterval(interval);
        };
    }, []);

    const show = (on: boolean) =>
        `transition-all duration-500 ease-out ${on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`;

    return (
        <aside
            className="relative hidden flex-1 items-center justify-center overflow-hidden bg-yellow-400 p-12 lg:flex"
            aria-hidden="true"
        >
            <div className="w-full max-w-md space-y-4">
                <div className={`ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-zinc-900 px-4 py-3 text-sm text-white ${show(stage >= 1)}`}>
                    {QUESTION}
                </div>

                {/* thinking bubble and answer share one slot, so the layout doesn't jump */}
                <div className="grid">
                    <div
                        className={`col-start-1 row-start-1 flex h-fit w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-4 py-3.5 shadow-lg transition-opacity duration-300 ${stage === 2 ? "opacity-100" : "opacity-0"
                            }`}
                    >
                        {[0, 1, 2].map((i) => (
                            <span
                                key={i}
                                className="size-2 animate-bounce rounded-full bg-zinc-400"
                                style={{ animationDelay: `${i * 150}ms` }}
                            />
                        ))}
                    </div>

                    <div className={`col-start-1 row-start-1 rounded-2xl rounded-bl-sm bg-white p-5 shadow-lg ${show(stage >= 3)}`}>
                        {/* invisible full text reserves the final height */}
                        <p className="relative text-sm leading-relaxed text-zinc-800">
                            <span className="invisible">{ANSWER}</span>
                            <span className="absolute inset-0">
                                {WORDS.slice(0, wordCount).join(" ")}
                                {stage === 3 && <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-zinc-800 align-middle" />}
                            </span>
                        </p>
                        <div className="mt-4 space-y-2 border-t pt-3">
                            {SOURCES.map((s, i) => (
                                <div
                                    key={s}
                                    className={`flex items-center gap-2 text-xs text-zinc-600 transition-all duration-500 ease-out ${stage >= 4 ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"
                                        }`}
                                    style={{ transitionDelay: stage >= 4 ? `${i * 200}ms` : "0ms" }}
                                >
                                    <i className="ri-file-text-line text-base text-yellow-700" />
                                    {s}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <p className="absolute bottom-10 left-12 right-12 max-w-md text-lg font-medium text-zinc-900">
                Every answer comes with the page it came from.
            </p>
        </aside>
    );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen bg-background">
            <main id="main" className="flex w-full flex-col px-6 py-8 sm:px-12 lg:w-[46%] lg:shrink-0">
                <div className="flex items-center justify-between">
                    <Link to="/" aria-label="Home">
                        <Logo />
                    </Link>
                    <Link
                        to="/"
                        className="flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900"
                    >
                        <i className="ri-arrow-left-line text-base" aria-hidden="true" />
                        Back to home
                    </Link>
                </div>
                <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
                    {children}
                </div>
            </main>
            <ProductPanel />
        </div>
    );
}