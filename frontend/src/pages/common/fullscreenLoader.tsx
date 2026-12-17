type PageLoaderProps = {
    label?: string;
};

export default function FullScreenLoader({ label = "Loading..." }: PageLoaderProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background"
        >
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-yellow-400/25 border-t-yellow-400" />
            <span className="sr-only">{label}</span>
        </div>
    );
}