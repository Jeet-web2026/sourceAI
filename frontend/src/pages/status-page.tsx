import { useId, type ReactNode } from "react";

interface StatusPageProps {
    icon: ReactNode;
    eyebrow: string;
    display: string;
    title: string;
    description: string;
    children?: ReactNode;
}

export function StatusPage({
    icon,
    eyebrow,
    display,
    title,
    description,
    children,
}: StatusPageProps) {
    const patternId = useId();

    return (
        <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-center">
            {/* Faded grid backdrop */}
            <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full text-border [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
            >
                <defs>
                    <pattern id={patternId} width="48" height="48" patternUnits="userSpaceOnUse">
                        <path d="M48 0H0V48" fill="none" stroke="currentColor" strokeWidth="1" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            </svg>

            <div className="relative flex max-w-xl flex-col items-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
                <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border bg-card text-primary shadow-sm">
                    {icon}
                </div>

                <span className="rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium tracking-wide text-muted-foreground">
                    {eyebrow}
                </span>

                <p
                    aria-hidden="true"
                    className="mt-4 select-none bg-gradient-to-b from-foreground to-foreground/5 bg-clip-text text-[7rem] font-bold leading-none tracking-tighter text-transparent sm:text-[10rem]"
                >
                    {display}
                </p>

                <h1 className="-mt-4 text-2xl font-semibold tracking-tight sm:-mt-6 sm:text-3xl">
                    {title}
                </h1>
                <p className="mt-3 text-balance text-muted-foreground">{description}</p>

                {children ? <div className="mt-8 w-full">{children}</div> : null}
            </div>

            <p className="absolute bottom-6 text-xs text-muted-foreground">SourceSense.ai</p>
        </main>
    );
}