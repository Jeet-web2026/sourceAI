import { motion, useReducedMotion } from "motion/react";

type Props = {
    text: string;
    delay?: number;
    className?: string;
};

export function RevealText({ text, delay = 0, className = "" }: Props) {
    const reduceMotion = useReducedMotion();

    return (
        <span className={`block ${className}`}>
            <span className="sr-only">{text} </span>

            <span aria-hidden="true">
                {text.split(" ").map((word, i) => (
                    <span key={`${word}-${i}`}>
                        <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-bottom">
                            <motion.span
                                className="inline-block"
                                initial={reduceMotion ? false : { y: "120%" }}
                                animate={{ y: "0%" }}
                                transition={{
                                    duration: 0.8,
                                    delay: delay + i * 0.08,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                            >
                                {word}
                            </motion.span>
                        </span>{" "}
                    </span>
                ))}
            </span>
        </span>
    );
}