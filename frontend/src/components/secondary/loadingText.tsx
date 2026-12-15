import { useEffect, useState } from "react";

interface LoadingTextProps {
    steps: string[];
    interval?: number;
}

export function LoadingText({ steps, interval = 1000 }: LoadingTextProps) {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setStep((s) => Math.min(s + 1, steps.length - 1));
        }, interval);
        return () => clearInterval(id);
    }, [steps.length, interval]);

    return <span key={step} className="animate-in fade-in duration-300">{steps[step]}…</span>;
}