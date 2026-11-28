import { useEffect, useState } from "react";
import {
    animate,
    motion,
    useMotionValue,
    useReducedMotion,
    useTransform,
} from "motion/react";

export function Typewriter({ words }: { words: string[] }) {
    const reduceMotion = useReducedMotion();
    const [index, setIndex] = useState(0);
    const word = words[index % words.length];

    const count = useMotionValue(0);
    const text = useTransform(() => word.slice(0, Math.round(count.get())));

    useEffect(() => {
        if (reduceMotion) return;

        const controls = animate(count, word.length, {
            type: "tween",
            ease: "linear",
            duration: word.length * 0.09,
            repeat: 1,
            repeatType: "reverse", // erases the word
            repeatDelay: 1.5, // pause when fully typed
            onComplete: () => setIndex((i) => i + 1),
        });

        return () => controls.stop();
    }, [index, word, count, reduceMotion]);

    return (
        <>
            <span className="sr-only">{words.join(", ")}</span>
            <span aria-hidden="true" className="inline-flex min-w-[65px] items-center text-zinc-900">
                {reduceMotion ? words[0] : <motion.span>{text}</motion.span>}
                {!reduceMotion && (
                    <motion.span
                        className="ml-0.5 h-[1em] w-px bg-current"
                        animate={{ opacity: [1, 1, 0, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
                    />
                )}
            </span>
        </>
    );
}