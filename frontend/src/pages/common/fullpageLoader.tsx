import { Sparkles } from "lucide-react";
import { LoadingText } from "../../components/secondary/loadingText";

const STEPS = ["Checking your session", "Loading your workspace", "Almost there"];

export function FullPageLoader() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-white px-6"
        >
            {/* grid background, fades toward the edges */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#f4f4f5_1px,transparent_1px),linear-gradient(to_bottom,#f4f4f5_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_70%)]"
            />

            <div className="relative flex flex-col items-center text-center">
                {/* logo tile */}
                <div className="relative">
                    <span
                        aria-hidden="true"
                        className="absolute -inset-2 rounded-3xl border border-zinc-200 animate-ping motion-reduce:animate-none [animation-duration:2s]"
                    />
                    <div className="relative flex size-14 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-sm">
                        <Sparkles className="size-6 text-zinc-900 animate-pulse motion-reduce:animate-none" />
                    </div>
                </div>

                {/* pill */}
                <span className="mt-8 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600">
                    Loading
                </span>

                {/* big gradient word */}
                <p
                    aria-hidden="true"
                    className="mt-6 select-none bg-gradient-to-b from-zinc-800 to-zinc-200 bg-clip-text text-8xl font-semibold leading-none tracking-tight text-transparent sm:text-9xl"
                >
                    Just a minute
                </p>

                <h1 className="-mt-3 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
                    Getting things ready
                </h1>

                <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-600">
                    <LoadingText steps={STEPS} />
                </p>
            </div>

            <span className="absolute bottom-10 text-xs text-zinc-500">SourceSense.ai</span>
        </div>
    );
}